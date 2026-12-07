import handler from "./.open-next/worker.js";

const privateAssetHeaders = {
  "Cache-Control": "private, no-store, max-age=0",
  "Referrer-Policy": "no-referrer",
  "X-Robots-Tag": "noindex, nofollow, noarchive"
};

// Project images live in Workers static assets, which are normally served before the
// worker runs. wrangler.jsonc routes /projects-assets/* through the worker first so the
// same admin session check used by /projects (lib/adminAuth.ts) applies to the images.
async function serveSignedInProjectAsset(request, env, ctx, url) {
  const access = await handler.fetch(
    new Request(new URL("/api/projects/access", url), {
      method: "GET",
      headers: { cookie: request.headers.get("cookie") ?? "" }
    }),
    env,
    ctx
  );

  if (access.status !== 204) {
    return new Response("Sign-on required.", {
      status: 401,
      headers: { ...privateAssetHeaders, "Content-Type": "text/plain; charset=utf-8" }
    });
  }

  const asset = await env.ASSETS.fetch(request);
  const headers = new Headers(asset.headers);
  for (const [name, value] of Object.entries(privateAssetHeaders)) headers.set(name, value);
  return new Response(asset.body, { status: asset.status, statusText: asset.statusText, headers });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);

    if (url.pathname === "/July2026" || url.pathname.startsWith("/July2026/")) {
      url.pathname = url.pathname.replace("/July2026", "/july2026");
      return Response.redirect(url.toString(), 307);
    }

    if (url.pathname.startsWith("/projects-assets/")) {
      return serveSignedInProjectAsset(request, env, ctx, url);
    }

    const response = await handler.fetch(request, env, ctx);

    if (
      url.pathname === "/homes" ||
      url.pathname.startsWith("/homes/") ||
      url.pathname === "/july2026" ||
      url.pathname.startsWith("/july2026/")
    ) {
      const headers = new Headers(response.headers);
      headers.set("Cache-Control", "private, no-store, max-age=0");
      headers.set("Referrer-Policy", "no-referrer");
      headers.set("X-Robots-Tag", "noindex, nofollow, noarchive");

      return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers
      });
    }

    return response;
  },
  async scheduled(controller, env, ctx) {
    if (!env.HOMES_EERO_CRON_SECRET) return;
    const equipmentPoll = controller.cron === "7 * * * *";
    const url = equipmentPoll
      ? "https://famous.land/api/homes/internal/equipment/sync"
      : "https://famous.land/api/homes/internal/eero/sync";
    const header = equipmentPoll
      ? "x-homes-monitor-cron-secret"
      : "x-homes-eero-cron-secret";
    ctx.waitUntil(
      handler.fetch(
        new Request(url, {
          method: "POST",
          headers: { [header]: env.HOMES_EERO_CRON_SECRET }
        }),
        env,
        ctx
      )
    );
  }
};
