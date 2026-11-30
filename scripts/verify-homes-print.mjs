#!/usr/bin/env node

import { spawnSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import path from "node:path";
import { chromium } from "playwright-core";
import QRCode from "qrcode";

const LETTER_WIDTH_POINTS = 612;
const LETTER_HEIGHT_POINTS = 792;
const CSS_PIXELS_PER_INCH = 96;
const POINTS_PER_INCH = 72;
const DEFAULT_BASE_URL = "http://127.0.0.1:8787";
const DEFAULT_OUTPUT_DIR = "output/pdf/homes-print-verification";
const LOCK_VIDEO_URL = "https://www.youtube.com/watch?v=FnqhGuyrRAM";

function usage() {
  return `Verify every published Famous Land Homes guide against the print contract.

Usage:
  npm run verify:homes-print
  npm run verify:homes-print -- --base-url http://127.0.0.1:8787 --slug 63-pine-eden

Options:
  --base-url <url>     Worker or site base URL (default: ${DEFAULT_BASE_URL})
  --slug <slug>        Verify one slug; repeat for multiple guides
  --slugs <a,b>        Verify a comma-separated slug list
  --output-dir <path>  PDF/PNG artifact directory (default: ${DEFAULT_OUTPUT_DIR})
  --help               Show this help

Discovery:
  With no --slug option, set HOMES_PRINT_ADMIN_PASSWORD (preferred) or
  FAMOUS_LAND_ADMIN_PASSWORD. The verifier signs in, reads /api/homes, and checks
  every active published guide. HOMES_PRINT_GUIDE_SLUGS may supply a comma-separated
  list without an admin login.

Browser:
  The verifier uses an installed Google Chrome by default. Set
  PLAYWRIGHT_EXECUTABLE_PATH or PLAYWRIGHT_BROWSER_CHANNEL when needed.
`;
}

function parseArgs(argv) {
  const options = {
    baseUrl: process.env.HOMES_PRINT_BASE_URL ?? DEFAULT_BASE_URL,
    outputDir: process.env.HOMES_PRINT_OUTPUT_DIR ?? DEFAULT_OUTPUT_DIR,
    slugs: splitSlugs(process.env.HOMES_PRINT_GUIDE_SLUGS ?? "")
  };

  for (let index = 0; index < argv.length; index += 1) {
    const argument = argv[index];
    if (argument === "--help" || argument === "-h") {
      options.help = true;
      continue;
    }

    const value = argv[index + 1];
    if (!value || value.startsWith("--")) {
      throw new Error(`${argument} requires a value.`);
    }

    if (argument === "--base-url") options.baseUrl = value;
    else if (argument === "--output-dir") options.outputDir = value;
    else if (argument === "--slug") options.slugs.push(value);
    else if (argument === "--slugs") options.slugs.push(...splitSlugs(value));
    else throw new Error(`Unknown option: ${argument}`);
    index += 1;
  }

  const baseUrl = new URL(options.baseUrl);
  baseUrl.pathname = baseUrl.pathname.replace(/\/+$/, "") || "/";
  baseUrl.search = "";
  baseUrl.hash = "";

  return {
    ...options,
    baseUrl: baseUrl.toString().replace(/\/$/, ""),
    outputDir: path.resolve(process.cwd(), options.outputDir),
    slugs: Array.from(new Set(options.slugs.map(validateSlug)))
  };
}

function splitSlugs(value) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

function validateSlug(value) {
  const slug = value.trim().toLowerCase();
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)) {
    throw new Error(`Invalid guide slug: ${value}`);
  }
  return slug;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function responseError(response, fallback) {
  const body = await response.json().catch(() => undefined);
  const message = body?.error?.message ?? body?.error;
  return typeof message === "string" ? message : fallback;
}

function cookieHeader(response) {
  const values =
    typeof response.headers.getSetCookie === "function"
      ? response.headers.getSetCookie()
      : [response.headers.get("set-cookie")].filter(Boolean);
  return values.map((value) => value.split(";", 1)[0]).join("; ");
}

async function discoverPublishedSlugs(baseUrl) {
  const suppliedCookie = process.env.HOMES_PRINT_ADMIN_COOKIE?.trim();
  let cookie = suppliedCookie;
  let createdSession = false;

  if (!cookie) {
    const password =
      process.env.HOMES_PRINT_ADMIN_PASSWORD ?? process.env.FAMOUS_LAND_ADMIN_PASSWORD;
    if (!password) {
      throw new Error(
        "Guide discovery requires HOMES_PRINT_ADMIN_PASSWORD, " +
          "FAMOUS_LAND_ADMIN_PASSWORD, HOMES_PRINT_ADMIN_COOKIE, or explicit --slug values."
      );
    }

    const origin = new URL(baseUrl).origin;
    const response = await fetch(new URL("/api/admin/session", baseUrl), {
      method: "POST",
      redirect: "manual",
      headers: {
        "content-type": "application/json",
        origin
      },
      body: JSON.stringify({ password, next: "/homes" })
    });
    if (!response.ok) {
      throw new Error(
        `Admin sign-in failed (${response.status}): ${await responseError(
          response,
          "Unable to discover published guides."
        )}`
      );
    }
    cookie = cookieHeader(response);
    assert(cookie, "Admin sign-in did not return a session cookie.");
    createdSession = true;
  }

  try {
    const response = await fetch(new URL("/api/homes", baseUrl), {
      headers: { cookie }
    });
    if (!response.ok) {
      throw new Error(
        `Homes discovery failed (${response.status}): ${await responseError(
          response,
          "Unable to list published guides."
        )}`
      );
    }

    const payload = await response.json();
    assert(Array.isArray(payload?.data), "The Homes API returned an invalid home list.");
    return payload.data
      .filter(
        (home) =>
          home?.isPublic === true &&
          home?.rentalState === "active" &&
          typeof home?.slug === "string"
      )
      .map((home) => validateSlug(home.slug));
  } finally {
    if (createdSession) {
      const response = await fetch(new URL("/api/admin/session", baseUrl), {
        method: "DELETE",
        headers: {
          cookie,
          origin: new URL(baseUrl).origin
        }
      }).catch(() => undefined);
      if (response && !response.ok) {
        console.warn(`Warning: temporary print-verification session logout returned ${response.status}.`);
      }
    }
  }
}

function requireCommand(command, installHint) {
  const result = spawnSync(command, ["-v"], { encoding: "utf8" });
  if (result.error?.code === "ENOENT") {
    throw new Error(`${command} is required. ${installHint}`);
  }
}

async function launchBrowser() {
  const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH?.trim();
  if (executablePath) return chromium.launch({ executablePath, headless: true });

  const requestedChannel = process.env.PLAYWRIGHT_BROWSER_CHANNEL?.trim();
  if (requestedChannel && requestedChannel !== "bundled") {
    return chromium.launch({ channel: requestedChannel, headless: true });
  }

  if (requestedChannel === "bundled") return chromium.launch({ headless: true });

  try {
    return await chromium.launch({ channel: "chrome", headless: true });
  } catch (chromeError) {
    try {
      return await chromium.launch({ headless: true });
    } catch (bundledError) {
      throw new Error(
        "No compatible browser is installed. Install Google Chrome, set " +
          "PLAYWRIGHT_EXECUTABLE_PATH, or run `npx playwright-core install chromium`.\n" +
          `Chrome error: ${chromeError.message}\nBundled Chromium error: ${bundledError.message}`
      );
    }
  }
}

function normalizePathData(value) {
  return value.replace(/\s+/g, " ").trim();
}

function svgAttribute(tag, name) {
  return tag.match(new RegExp(`\\b${name}=["']([^"']+)["']`, "i"))?.[1];
}

function darkQrPath(svg) {
  for (const match of svg.matchAll(/<path\b[^>]*>/gi)) {
    const color =
      svgAttribute(match[0], "fill")?.toLowerCase() ??
      svgAttribute(match[0], "stroke")?.toLowerCase();
    if (color !== "#000000") continue;
    const data = svgAttribute(match[0], "d");
    if (data) return normalizePathData(data);
  }
  throw new Error("QR SVG has no black module path.");
}

function inspectPdf(pdfPath) {
  const result = spawnSync("pdfinfo", [pdfPath], { encoding: "utf8" });
  if (result.status !== 0) {
    throw new Error(`pdfinfo failed for ${pdfPath}: ${result.stderr || result.stdout}`);
  }

  const pages = Number(result.stdout.match(/^Pages:\s+(\d+)$/m)?.[1]);
  const size = result.stdout.match(/^Page size:\s+([\d.]+) x ([\d.]+) pts/m);
  assert(Number.isSafeInteger(pages), `Unable to read the PDF page count for ${pdfPath}.`);
  assert(size, `Unable to read the PDF page size for ${pdfPath}.`);

  const width = Number(size[1]);
  const height = Number(size[2]);
  assert(pages === 2, `${path.basename(pdfPath)} rendered as ${pages} pages instead of two Letter sides.`);
  assert(
    Math.abs(width - LETTER_WIDTH_POINTS) <= 0.5 &&
      Math.abs(height - LETTER_HEIGHT_POINTS) <= 0.5,
    `${path.basename(pdfPath)} is ${width} x ${height} pt instead of US Letter portrait.`
  );
  return { pages, width, height };
}

function renderPdfPng(pdfPath, pngPrefix) {
  const result = spawnSync(
    "pdftoppm",
    ["-png", "-r", "144", pdfPath, pngPrefix],
    { encoding: "utf8" }
  );
  if (result.status !== 0) {
    throw new Error(`pdftoppm failed for ${pdfPath}: ${result.stderr || result.stdout}`);
  }
  return [`${pngPrefix}-1.png`, `${pngPrefix}-2.png`];
}

async function inspectPrintDom(page) {
  return page.evaluate(
    ({ cssPixelsPerInch, pointsPerInch }) => {
      const sheets = Array.from(document.querySelectorAll("[data-guide-sheet]"));
      if (sheets.length === 0) throw new Error("The guide sheets are missing.");
      const tolerance = 1;
      const inspectedSheets = sheets.map((sheet, index) => {
        if (!(sheet instanceof HTMLElement)) throw new Error(`Guide sheet ${index + 1} is invalid.`);
        const sheetBounds = sheet.getBoundingClientRect();
        const visible = Array.from(sheet.querySelectorAll("*")).filter((element) => {
          if (!(element instanceof HTMLElement)) return false;
          const computed = getComputedStyle(element);
          const bounds = element.getBoundingClientRect();
          return computed.display !== "none" && computed.visibility !== "hidden" && bounds.width > 0 && bounds.height > 0;
        });
        const clipped = visible
          .filter((element) => {
            const bounds = element.getBoundingClientRect();
            return bounds.left < sheetBounds.left - tolerance || bounds.right > sheetBounds.right + tolerance || bounds.top < sheetBounds.top - tolerance || bounds.bottom > sheetBounds.bottom + tolerance;
          })
          .map((element) => ({
            side: index + 1,
            element: element.tagName.toLowerCase(),
            text: element.textContent?.trim().replace(/\s+/g, " ").slice(0, 100) ?? ""
          }));
        const textSizes = visible.flatMap((element) => {
          const ownsVisibleText = Array.from(element.childNodes).some(
            (node) => node.nodeType === Node.TEXT_NODE && node.textContent?.trim()
          );
          if (!ownsVisibleText) return [];
          const pixels = Number.parseFloat(getComputedStyle(element).fontSize);
          return Number.isFinite(pixels) ? [(pixels * pointsPerInch) / cssPixelsPerInch] : [];
        });
        return {
          clipped,
          hasOverflow: sheet.scrollWidth > sheet.clientWidth + tolerance || sheet.scrollHeight > sheet.clientHeight + tolerance,
          sheetHeight: sheetBounds.height,
          sheetWidth: sheetBounds.width,
          textSizes,
          visible
        };
      });
      const textSizes = inspectedSheets.flatMap((sheet) => sheet.textSizes);
      if (textSizes.length === 0) throw new Error("The print guide has no measurable text.");

      const fallbackUrls = sheets.flatMap((sheet) => Array.from(sheet.querySelectorAll("a, span")))
        .map((element) => element.textContent?.trim() ?? "")
        .filter((value) => /^https:\/\/[^\s]+\/homes\/[a-z0-9-]+$/.test(value));
      const qrImage = Array.from(sheets[0].querySelectorAll("img")).find((image) =>
        image.getAttribute("src")?.includes("/qr.svg")
      );
      const lockVideoQrImage = Array.from(sheets[0].querySelectorAll("img")).find((image) =>
        image.getAttribute("src")?.includes("/lock-video-qr.svg")
      );
      const printButton = Array.from(document.querySelectorAll("button")).find(
        (button) => button.textContent?.trim() === "Print or save PDF"
      );
      const visibleNonQrImages = sheets.flatMap((sheet) => Array.from(sheet.querySelectorAll("img")))
        .filter((image) => image !== qrImage && image !== lockVideoQrImage)
        .filter((image) => {
          const computed = getComputedStyle(image);
          const bounds = image.getBoundingClientRect();
          return computed.display !== "none" && bounds.width > 0 && bounds.height > 0;
        }).length;

      return {
        sheetCount: sheets.length,
        clipped: inspectedSheets.flatMap((sheet) => sheet.clipped),
        fallbackUrls,
        hasOverflow: inspectedSheets.some((sheet) => sheet.hasOverflow),
        minimumFontPt: Math.min(...textSizes),
        printButtonHidden: !printButton || getComputedStyle(printButton).display === "none",
        qrSrc: qrImage?.currentSrc || qrImage?.src || "",
        lockVideoQrSrc: lockVideoQrImage?.currentSrc || lockVideoQrImage?.src || "",
        sheetHeights: inspectedSheets.map((sheet) => sheet.sheetHeight),
        sheetWidths: inspectedSheets.map((sheet) => sheet.sheetWidth),
        visibleNonQrImages
      };
    },
    { cssPixelsPerInch: CSS_PIXELS_PER_INCH, pointsPerInch: POINTS_PER_INCH }
  );
}

async function verifyQr(qrUrl, fallbackUrl) {
  const response = await fetch(qrUrl);
  assert(response.status === 200, `QR route returned ${response.status}: ${qrUrl}`);
  assert(
    response.headers.get("content-type")?.includes("image/svg+xml"),
    `QR route did not return SVG: ${qrUrl}`
  );
  const actualSvg = await response.text();
  const expectedSvg = await QRCode.toString(fallbackUrl, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 2,
    color: { dark: "#000000", light: "#ffffff" }
  });
  assert(
    darkQrPath(actualSvg) === darkQrPath(expectedSvg),
    `QR modules do not encode the printed fallback URL: ${fallbackUrl}`
  );
}

async function verifyGuide(browser, { baseUrl, outputDir, slug }) {
  const context = await browser.newContext({
    viewport: { width: 816, height: 1056 },
    deviceScaleFactor: 1
  });
  const page = await context.newPage();
  const guideUrl = new URL(`/homes/${slug}`, baseUrl).toString();

  try {
    const response = await page.goto(guideUrl, { waitUntil: "networkidle" });
    assert(response, `No response received for ${guideUrl}.`);
    assert(response.status() === 200, `${guideUrl} returned ${response.status()} instead of 200.`);
    await page.locator("[data-guide-sheet]").first().waitFor({ state: "visible" });
    await page.emulateMedia({ media: "print" });
    await page.evaluate(async () => {
      if (document.fonts) await document.fonts.ready;
      await Promise.all(Array.from(document.images).filter((image) => !image.complete).map((image) =>
        new Promise((resolve, reject) => {
          image.addEventListener("load", resolve, { once: true });
          image.addEventListener("error", reject, { once: true });
        })
      ));
    });

    const metrics = await inspectPrintDom(page);
    assert(metrics.sheetCount === 2, `${slug} must render a front and back Letter side.`);
    assert(!metrics.hasOverflow, `${slug} overflows a Letter side.`);
    assert(
      metrics.clipped.length === 0,
      `${slug} has clipped print elements: ${JSON.stringify(metrics.clipped.slice(0, 5))}`
    );
    assert(
      metrics.minimumFontPt >= 8.99,
      `${slug} has ${metrics.minimumFontPt.toFixed(2)} pt print text; minimum is 9 pt.`
    );
    assert(metrics.printButtonHidden, `${slug} leaves the print action visible on paper.`);
    assert(
      metrics.visibleNonQrImages === 0,
      `${slug} prints house photography; only the QR image may be visible.`
    );
    assert(
      metrics.sheetWidths.every((width) => Math.abs(width - 816) <= 1) &&
        metrics.sheetHeights.every((height) => Math.abs(height - 1056) <= 1),
      `${slug} guide sheets are not all Letter-sized in CSS pixels.`
    );
    assert(
      metrics.fallbackUrls.length === 2,
      `${slug} must print one human-readable fallback URL on each Letter side.`
    );

    const fallbackUrl = metrics.fallbackUrls[0];
    const expectedFallbackUrl = `https://famous.land/homes/${slug}`;
    assert(
      fallbackUrl === expectedFallbackUrl,
      `${slug} fallback URL is ${fallbackUrl}; expected ${expectedFallbackUrl}.`
    );
    assert(
      metrics.fallbackUrls.every((url) => url === fallbackUrl),
      `${slug} prints inconsistent fallback URLs across its two sides.`
    );
    assert(metrics.qrSrc, `${slug} has no QR image in the print guide.`);
    await verifyQr(new URL(metrics.qrSrc, guideUrl), fallbackUrl);
    if (metrics.lockVideoQrSrc) {
      await verifyQr(new URL(metrics.lockVideoQrSrc, guideUrl), LOCK_VIDEO_URL);
    }

    const pdfPath = path.join(outputDir, `${slug}.pdf`);
    await page.pdf({
      path: pdfPath,
      format: "Letter",
      landscape: false,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      preferCSSPageSize: true,
      printBackground: true
    });
    const pdf = inspectPdf(pdfPath);
    const pngPath = renderPdfPng(pdfPath, path.join(outputDir, slug));
    return { fallbackUrl, metrics, pdf, pdfPath, pngPath, slug };
  } finally {
    await context.close();
  }
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.help) {
    process.stdout.write(usage());
    return;
  }

  requireCommand("pdfinfo", "Install Poppler (`brew install poppler` or `apt install poppler-utils`).");
  requireCommand("pdftoppm", "Install Poppler (`brew install poppler` or `apt install poppler-utils`).");

  const slugs =
    options.slugs.length > 0 ? options.slugs : await discoverPublishedSlugs(options.baseUrl);
  assert(slugs.length > 0, "There are no active published Homes guides to verify.");
  await mkdir(options.outputDir, { recursive: true });

  const browser = await launchBrowser();
  const results = [];
  try {
    for (const slug of slugs) {
      const result = await verifyGuide(browser, { ...options, slug });
      results.push(result);
      process.stdout.write(
        `PASS ${slug}: ${result.pdf.pages} Letter sides, ` +
          `${result.metrics.minimumFontPt.toFixed(2)} pt minimum, QR -> ${result.fallbackUrl}\n`
      );
    }
  } finally {
    await browser.close();
  }

  process.stdout.write(
    `Verified ${results.length} published Homes guide${results.length === 1 ? "" : "s"}.\n` +
      `Artifacts: ${options.outputDir}\n`
  );
}

main().catch((error) => {
  console.error(`Homes print verification failed: ${error instanceof Error ? error.message : error}`);
  process.exitCode = 1;
});
