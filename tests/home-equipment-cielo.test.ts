import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import {
  isHomeIntegrationProvider,
  normalizeCieloReading
} from "../lib/property-ops/equipment-providers";

const officialDevices = [
  {
    mac_address: "AA11",
    device_name: "26 Sunny Cove",
    device_type: "Breez Max",
    temperature_unit: "F",
    connection_status: { is_alive: true },
    sensor_readings: { temperature: 69, humidity: 47 },
    current_state: {
      power: "off",
      mode: "cool",
      set_point: 72,
      fan_speed: "auto",
      swing_position: "pos3"
    }
  },
  {
    mac_address: "BB22",
    device_name: "Downstairs LH2",
    device_type: "BREEZ-I",
    temperature_unit: "F",
    connection_status: { is_alive: true },
    sensor_readings: { temperature: 71, humidity: 52 },
    current_state: {
      power: "on",
      mode: "cool",
      set_point: 70,
      fan_speed: "medium",
      swing_position: "auto"
    }
  },
  {
    mac_address: "CC33",
    device_name: "Upstairs LH2",
    device_type: "BREEZ-I",
    temperature_unit: "C",
    connection_status: { is_alive: false },
    sensor_readings: { temperature: 22, humidity: 49 },
    current_state: {
      power: "off",
      mode: "heat",
      set_point: 21,
      fan_speed: "low",
      swing_position: "stop"
    }
  }
];

const legacyDevices = [
  {
    macAddress: "C45BBED33D15",
    deviceName: "26 Sunny Cove",
    deviceType: "BREEZ-I",
    deviceTypeVersion: "BI03",
    isFaren: 1,
    deviceStatus: 1,
    latEnv: { temp: "69", humidity: "47" },
    latestAction: {
      power: "off",
      mode: "cool",
      temp: "72",
      fanspeed: "auto",
      swing: "auto"
    }
  },
  {
    macAddress: "D45BBED33D16",
    deviceName: "Downstairs LH2",
    deviceType: "BREEZ-I",
    deviceTypeVersion: "BI03",
    isFaren: 1,
    deviceStatus: "on",
    latEnv: { temp: "71", humidity: "52" },
    latestAction: {
      power: "on",
      mode: "cool",
      temp: "70",
      fanspeed: "medium",
      swing: "auto"
    }
  },
  {
    macAddress: "E45BBED33D17",
    deviceName: "Upstairs LH2",
    deviceType: "BREEZ-I",
    deviceTypeVersion: "BI03",
    isFaren: 0,
    deviceStatus: 0,
    latEnv: { temp: "22", humidity: "49" },
    latestAction: {
      power: "off",
      mode: "heat",
      temp: "21",
      fanspeed: "low",
      swing: "stop"
    }
  }
];

test("normalizes one official Cielo device for the 26 Sunny Cove dashboard", () => {
  const reading = normalizeCieloReading(
    officialDevices,
    "AA11",
    "2026-07-27T04:00:00.000Z"
  );
  assert.equal(reading.externalDeviceName, "26 Sunny Cove");
  assert.equal(reading.online, true);
  assert.equal(reading.metrics.zoneCount, 1);
  assert.equal(reading.metrics.zone1RoomTemperatureF, 69);
  assert.equal(reading.metrics.zone1SetPointF, 72);
  assert.equal(reading.metrics.zone1Mode, "cool");
});

test("combines both 63 Pine Eden controllers into a two-zone reading", () => {
  const reading = normalizeCieloReading(
    officialDevices,
    "BB22,CC33",
    "2026-07-27T04:00:00.000Z"
  );
  assert.equal(reading.externalDeviceName, "2 climate zones");
  assert.equal(reading.online, false);
  assert.equal(reading.metrics.zoneCount, 2);
  assert.equal(reading.metrics.offlineZoneCount, 1);
  assert.equal(reading.metrics.zone1Name, "Downstairs LH2");
  assert.equal(reading.metrics.zone2Name, "Upstairs LH2");
  assert.equal(reading.metrics.zone2RoomTemperatureF, 71.6);
  assert.equal(reading.metrics.zone2SetPointF, 69.8);
});

test("normalizes legacy BREEZ-I devices returned by the MRCOOL cloud API", () => {
  const reading = normalizeCieloReading(
    legacyDevices,
    "D45BBED33D16,E45BBED33D17",
    "2026-07-27T04:00:00.000Z"
  );
  assert.equal(reading.externalDeviceName, "2 climate zones");
  assert.equal(reading.online, false);
  assert.equal(reading.metrics.zoneCount, 2);
  assert.equal(reading.metrics.offlineZoneCount, 1);
  assert.equal(reading.metrics.zone1RoomTemperatureF, 71);
  assert.equal(reading.metrics.zone1SetPointF, 70);
  assert.equal(reading.metrics.zone1Fan, "medium");
  assert.equal(reading.metrics.zone2RoomTemperatureF, 71.6);
  assert.equal(reading.metrics.zone2SetPointF, 69.8);
  assert.equal(reading.metrics.zone2DeviceType, "BREEZ-I");
});

test("rejects a selected Cielo controller that is no longer returned", () => {
  assert.throws(
    () => normalizeCieloReading(officialDevices, "AA11,missing"),
    /no longer available/
  );
});

test("recognizes Cielo as read-only and contains no Cielo control endpoint", () => {
  assert.equal(isHomeIntegrationProvider("cielo"), true);
  const source = readFileSync(
    new URL("../lib/property-ops/equipment-providers.ts", import.meta.url),
    "utf8"
  );
  assert.match(source, /user\/smarthvac\/login\/1/);
  assert.match(source, /web\/devices\?limit=420/);
  assert.doesNotMatch(source, /openapi\/v1\/action/);
  assert.doesNotMatch(source, /web\/trigger/);
  assert.doesNotMatch(source, /wss\.smartcielo/);
});
