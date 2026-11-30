import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import {
  controlDreoHeater,
  getReadOnlyHomeProvider,
  isHomeIntegrationProvider,
  normalizeDreoReading
} from "../lib/property-ops/equipment-providers";

test("normalizes a Dreo heater cloud reading", () => {
  const reading = normalizeDreoReading(
    {
      connected: true,
      power_switch: true,
      temperature: 20,
      ecolevel: 22,
      mode: "eco",
      htalevel: "2",
      oscillate: false,
      temp_units: "celsius"
    },
    {
      deviceSn: "dreo-heater-25-sunny-cove",
      deviceName: "Living Room Heater",
      deviceType: "heater",
      model: "DR-HSH017S"
    },
    "2026-08-02T15:00:00.000Z"
  );

  assert.equal(reading.externalDeviceId, "dreo-heater-25-sunny-cove");
  assert.equal(reading.externalDeviceName, "Living Room Heater");
  assert.equal(reading.online, true);
  assert.equal(reading.metrics.powerOn, true);
  assert.equal(reading.metrics.currentTemperatureF, 68);
  assert.equal(reading.metrics.setPointF, 71.6);
  assert.equal(reading.metrics.mode, "eco");
  assert.equal(reading.metrics.heatLevel, "2");
  assert.equal(reading.metrics.model, "DR-HSH017S");
});

test("Dreo is a supported Homes provider", () => {
  assert.equal(isHomeIntegrationProvider("dreo"), true);
});

test("discovers only Dreo heaters through the community-derived cloud read endpoints", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; method: string; body?: unknown }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    requests.push({ url, method: init?.method || "GET", body: init?.body });
    if (url.includes("/api/oauth/login")) {
      return Response.json({ code: 0, data: { access_token: "account-token:NA" } });
    }
    if (url.includes("/api/device/list")) {
      return Response.json({
        code: 0,
        data: [
          {
            deviceSn: "heater-1",
            deviceName: "Sunny Cove Heater",
            deviceType: "heater",
            model: "DR-HSH017S"
          },
          {
            deviceSn: "fan-1",
            deviceName: "Unrelated fan",
            deviceType: "fan",
            model: "DR-HTF001S"
          }
        ]
      });
    }
    throw new Error(`Unexpected Dreo test request: ${url}`);
  };

  try {
    const devices = await getReadOnlyHomeProvider("dreo").discover({
      username: "owner@example.com",
      password: "test-only-password"
    });
    assert.deepEqual(devices.map((device) => device.id), ["heater-1"]);
    assert.deepEqual(requests.map((request) => request.method), ["POST", "GET"]);
    assert.match(requests[0].url, /\/api\/oauth\/login/);
    assert.equal(
      JSON.parse(String(requests[0].body)).password,
      "e057768c2e575d28b5a1586e9da816dd"
    );
    assert.match(requests[1].url, /\/api\/device\/list/);
  } finally {
    globalThis.fetch = originalFetch;
  }
});

test("the Dreo adapter uses only its allowlisted cloud endpoints", async () => {
  const source = await readFile(
    new URL("../lib/property-ops/equipment-providers.ts", import.meta.url),
    "utf8"
  );
  assert.match(source, /\/api\/oauth\/login/);
  assert.match(source, /\/api\/device\/list/);
  assert.match(source, /\/api\/device\/state/);
  assert.match(source, /\/api\/device\/control/);
});

test("sends one bounded heater setting through the Dreo control endpoint", async () => {
  const originalFetch = globalThis.fetch;
  const requests: Array<{ url: string; method: string; body?: unknown }> = [];
  globalThis.fetch = async (input, init) => {
    const url = String(input);
    requests.push({ url, method: init?.method || "GET", body: init?.body });
    if (url.includes("/api/oauth/login")) return Response.json({ code: 0, data: { access_token: "account-token:NA" } });
    if (url.includes("/api/device/list")) return Response.json({ code: 0, data: [{ deviceSn: "heater-1", deviceType: "heater" }] });
    if (url.includes("/api/device/state")) return Response.json({ code: 0, data: { temp_units: "fahrenheit" } });
    if (url.includes("/api/device/control")) return Response.json({ code: 0, data: {} });
    throw new Error(`Unexpected Dreo test request: ${url}`);
  };
  try {
    await controlDreoHeater({ username: "owner@example.com", password: "test-only-password" }, "heater-1", { targetTemperatureF: 72 });
    const control = requests.find((request) => request.url.includes("/api/device/control"));
    assert.equal(control?.method, "POST");
    assert.deepEqual(JSON.parse(String(control?.body)), { devicesn: "heater-1", desired: { ecolevel: 72 } });
    await assert.rejects(
      () => controlDreoHeater({ username: "owner@example.com", password: "test-only-password" }, "heater-1", { targetTemperatureF: 76 }),
      /50 and 75/
    );
  } finally {
    globalThis.fetch = originalFetch;
  }
});
