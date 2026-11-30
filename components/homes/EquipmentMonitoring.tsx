"use client";

import { useMemo, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { CaretDownIcon, CheckIcon } from "@phosphor-icons/react";
import type {
  DiscoveredHomeDevice,
  HomeAlert,
  HomeEquipmentReading,
  HomeIntegration,
  HomeIntegrationProvider
} from "@/lib/property-ops";
import styles from "./homes.module.css";

type ApiResult<T = unknown> = {
  ok?: boolean;
  data?: T;
  error?: { message?: string };
};

type ConnectResult = {
  integration: HomeIntegration;
  devices: DiscoveredHomeDevice[];
};

const PROVIDERS: HomeIntegrationProvider[] = ["mopeka", "econet", "cielo", "dreo"];

export function EquipmentMonitoring({
  homeId,
  timezone,
  integrations,
  readings,
  alerts
}: {
  homeId: string;
  timezone: string;
  integrations: HomeIntegration[];
  readings: HomeEquipmentReading[];
  alerts: HomeAlert[];
}) {
  const router = useRouter();
  const configuredProviders = new Set(integrations.map((integration) => integration.provider));
  const firstAvailable =
    PROVIDERS.find((candidate) => !configuredProviders.has(candidate)) || "cielo";
  const [provider, setProvider] = useState<HomeIntegrationProvider>(firstAvailable);
  const [showConnection, setShowConnection] = useState(integrations.length === 0);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [deviceChoices, setDeviceChoices] = useState<DiscoveredHomeDevice[]>([]);
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<string[]>([]);
  const [selectionIntegrationId, setSelectionIntegrationId] = useState("");
  const [selectionProvider, setSelectionProvider] = useState<HomeIntegrationProvider | null>(null);
  const [pending, setPending] = useState<string | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const readingsByIntegration = useMemo(
    () => new Map(readings.map((reading) => [reading.integrationId, reading])),
    [readings]
  );

  async function request<T>(key: string, path: string, body: Record<string, unknown>) {
    setPending(key);
    setNotice("");
    setError("");
    try {
      const response = await fetch(path, {
        method: "POST",
        credentials: "same-origin",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(body)
      });
      const result = (await response.json().catch(() => null)) as ApiResult<T> | null;
      if (!response.ok || !result?.ok) {
        throw new Error(result?.error?.message || "The equipment request could not be completed.");
      }
      return result.data;
    } catch (caught) {
      setError(
        caught instanceof Error ? caught.message : "The equipment request could not be completed."
      );
      return undefined;
    } finally {
      setPending(null);
    }
  }

  async function connectProvider(reuseExisting = false) {
    const data = await request<ConnectResult>(
      `connect:${provider}`,
      `/api/homes/${encodeURIComponent(homeId)}/equipment/connect`,
      provider === "cielo" && reuseExisting
        ? { provider, reuseExisting: true }
        : { provider, username, password }
    );
    if (!data) return;
    setUsername("");
    setPassword("");
    if (data.devices.length > 1 && !data.integration.externalDeviceId) {
      setDeviceChoices(data.devices);
      setSelectedDeviceIds([]);
      setSelectionIntegrationId(data.integration.id);
      setSelectionProvider(provider);
      setNotice(
        provider === "cielo"
          ? "Choose every Cielo controller that belongs to this home."
          : "Choose the device that belongs to this home."
      );
      return;
    }
    setDeviceChoices([]);
    setSelectedDeviceIds([]);
    setSelectionIntegrationId("");
    setSelectionProvider(null);
    setShowConnection(false);
    setNotice(`${providerLabel(provider)} monitoring connected and checked.`);
    router.refresh();
  }

  async function connect(event: FormEvent) {
    event.preventDefault();
    await connectProvider(false);
  }

  async function selectDevice(deviceId: string) {
    const data = await request(
      `select:${deviceId}`,
      `/api/homes/${encodeURIComponent(homeId)}/equipment/select`,
      { integrationId: selectionIntegrationId, externalDeviceId: deviceId }
    );
    if (!data) return;
    setDeviceChoices([]);
    setSelectedDeviceIds([]);
    setSelectionIntegrationId("");
    setSelectionProvider(null);
    setShowConnection(false);
    setNotice("The selected device is connected and checked.");
    router.refresh();
  }

  async function selectCieloDevices() {
    const data = await request(
      "select:cielo",
      `/api/homes/${encodeURIComponent(homeId)}/equipment/select`,
      { integrationId: selectionIntegrationId, externalDeviceIds: selectedDeviceIds }
    );
    if (!data) return;
    setDeviceChoices([]);
    setSelectedDeviceIds([]);
    setSelectionIntegrationId("");
    setSelectionProvider(null);
    setShowConnection(false);
    setNotice(
      selectedDeviceIds.length === 1
        ? "The selected climate controller is connected and checked."
        : `${selectedDeviceIds.length} climate zones are connected and checked.`
    );
    router.refresh();
  }

  async function refresh(integration: HomeIntegration) {
    const data = await request(
      `sync:${integration.id}`,
      `/api/homes/${encodeURIComponent(homeId)}/equipment/sync`,
      { integrationId: integration.id }
    );
    if (!data) return;
    setNotice(`${providerLabel(integration.provider)} status refreshed.`);
    router.refresh();
  }

  async function controlDreo(integration: HomeIntegration, command: Record<string, unknown>) {
    const data = await request(
      `dreo-control:${integration.id}`,
      `/api/homes/${encodeURIComponent(homeId)}/equipment/dreo-control`,
      { integrationId: integration.id, ...command }
    );
    if (!data) return;
    setNotice("Dreo heater command sent and status refreshed.");
    router.refresh();
  }

  async function disconnect(integration: HomeIntegration) {
    if (!window.confirm(`Disconnect ${providerLabel(integration.provider)} monitoring from this home?`)) {
      return;
    }
    const data = await request(
      `disconnect:${integration.id}`,
      `/api/homes/${encodeURIComponent(homeId)}/equipment/disconnect`,
      { integrationId: integration.id }
    );
    if (!data) return;
    setNotice(`${providerLabel(integration.provider)} monitoring disconnected.`);
    router.refresh();
  }

  function reconnect(integration: HomeIntegration) {
    setProvider(integration.provider);
    setUsername("");
    setPassword("");
    setDeviceChoices([]);
    setSelectedDeviceIds([]);
    setSelectionIntegrationId("");
    setSelectionProvider(null);
    setNotice("");
    setError("");
    setShowConnection(true);
  }

  return (
    <div className={styles.equipmentMonitoring}>
      <div className={styles.equipmentHeader}>
        <div>
          <p className={styles.operatorEyebrow}>Equipment monitoring</p>
          <h3>Current home status</h3>
          <p>Cloud checks run once an hour. Dreo changes require an explicit confirmation; vendor apps remain the source of truth.</p>
        </div>
        {configuredProviders.size < PROVIDERS.length ? (
          <button
            className={styles.secondaryLink}
            onClick={() => {
              setProvider(
                PROVIDERS.find((candidate) => !configuredProviders.has(candidate)) || "cielo"
              );
              setShowConnection((current) => !current);
            }}
            type="button"
          >
            {showConnection ? "Close setup" : "Connect equipment"}
          </button>
        ) : null}
      </div>

      {notice ? <p className={styles.successNotice} role="status">{notice}</p> : null}
      {error ? <p className={styles.errorNotice} role="alert">{error}</p> : null}

      {integrations.length ? (
        <div className={styles.equipmentGrid}>
          {integrations.map((integration) => (
            <EquipmentStatusCard
              alerts={alerts.filter((alert) => alert.integrationId === integration.id)}
              integration={integration}
              key={integration.id}
              onDisconnect={() => disconnect(integration)}
              onDreoControl={(command) => controlDreo(integration, command)}
              onReconnect={() => reconnect(integration)}
              onRefresh={() => refresh(integration)}
              pending={pending}
              reading={readingsByIntegration.get(integration.id)}
              timezone={timezone}
            />
          ))}
        </div>
      ) : (
        <div className={styles.equipmentEmpty}>
          <strong>No equipment connected</strong>
          <span>Connect Tank Check, EcoNet, Cielo/MRCOOL, or Dreo to begin hourly checks.</span>
        </div>
      )}

      {showConnection ? (
        <form className={styles.equipmentConnectForm} onSubmit={connect}>
          <div>
            <p className={styles.operatorEyebrow}>Private connection</p>
            <h3>
              {configuredProviders.has(provider) ? "Reconnect " : "Connect "}
              <ProviderBrand provider={provider} />
            </h3>
            <p>
              {provider === "cielo"
                ? "Unofficial read-only BREEZ-I connection. Use the email and password from Cielo Home or MRCOOL SmartHVAC. The password is encrypted immediately and is never displayed again."
                : provider === "dreo"
                  ? "Community-derived Dreo cloud connection. It can read and send guarded heater settings using the email and password from the Dreo app. The password is encrypted immediately and is never displayed again."
                  : "The app password is encrypted immediately and is never displayed again."}
            </p>
          </div>
          <label>
            Provider
            <span className={styles.providerSelect}>
              <select
                disabled={pending !== null}
                onChange={(event) => setProvider(event.target.value as HomeIntegrationProvider)}
                value={provider}
              >
                <option disabled={configuredProviders.has("mopeka") && provider !== "mopeka"} value="mopeka">
                  Tank Check
                </option>
                <option disabled={configuredProviders.has("econet") && provider !== "econet"} value="econet">
                  Rheem EcoNet
                </option>
                <option disabled={configuredProviders.has("cielo") && provider !== "cielo"} value="cielo">
                  Cielo / MRCOOL
                </option>
                <option disabled={configuredProviders.has("dreo") && provider !== "dreo"} value="dreo">
                  Dreo
                </option>
              </select>
              <span aria-hidden="true" className={styles.providerSelectValue}>
                <ProviderBrand provider={provider} />
              </span>
              <CaretDownIcon aria-hidden="true" className={styles.providerSelectCaret} weight="bold" />
            </span>
          </label>
          <>
            <label>
              App email
              <input
                autoComplete="username"
                disabled={pending !== null}
                onChange={(event) => setUsername(event.target.value)}
                required
                type="email"
                value={username}
              />
            </label>
            <label>
              App password
              <input
                autoComplete="current-password"
                disabled={pending !== null}
                onChange={(event) => setPassword(event.target.value)}
                required
                type="password"
                value={password}
              />
            </label>
          </>
          <button className={styles.primaryLink} disabled={pending !== null} type="submit">
            {pending === `connect:${provider}` ? "Connecting…" : "Connect and check"}
          </button>
          {provider === "cielo" ? (
            <button
              className={styles.secondaryLink}
              disabled={pending !== null}
              onClick={() => connectProvider(true)}
              type="button"
            >
              Use Cielo/MRCOOL account already connected to another home
            </button>
          ) : null}
        </form>
      ) : null}

      {deviceChoices.length ? (
        <div className={styles.deviceChooser}>
          <div>
            <p className={styles.operatorEyebrow}>Choose this home’s device</p>
            <h3>More than one device was found</h3>
          </div>
          {deviceChoices.map((device) =>
            selectionProvider === "cielo" ? (
              <label className={styles.deviceChoice} key={device.id}>
                <input
                  checked={selectedDeviceIds.includes(device.id)}
                  disabled={pending !== null}
                  onChange={(event) =>
                    setSelectedDeviceIds((current) =>
                      event.target.checked
                        ? [...current, device.id]
                        : current.filter((id) => id !== device.id)
                    )
                  }
                  type="checkbox"
                />
                <span>
                  <strong>{device.name}</strong>
                  <small>{device.locationName || "Cielo/MRCOOL climate controller"}</small>
                </span>
              </label>
            ) : (
              <button
                className={styles.deviceChoice}
                disabled={pending !== null}
                key={device.id}
                onClick={() => selectDevice(device.id)}
                type="button"
              >
                <strong>{device.name}</strong>
                <span>{device.locationName || device.id}</span>
              </button>
            )
          )}
          {selectionProvider === "cielo" ? (
            <button
              className={styles.primaryLink}
              disabled={pending !== null || selectedDeviceIds.length === 0}
              onClick={selectCieloDevices}
              type="button"
            >
              {pending === "select:cielo"
                ? "Connecting…"
                : `Use ${selectedDeviceIds.length || ""} selected ${
                    selectedDeviceIds.length === 1 ? "controller" : "controllers"
                  }`.trim()}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function EquipmentStatusCard({
  integration,
  reading,
  alerts,
  timezone,
  pending,
  onRefresh,
  onReconnect,
  onDisconnect,
  onDreoControl
}: {
  integration: HomeIntegration;
  reading?: HomeEquipmentReading;
  alerts: HomeAlert[];
  timezone: string;
  pending: string | null;
  onRefresh: () => void;
  onReconnect: () => void;
  onDisconnect: () => void;
  onDreoControl: (command: Record<string, unknown>) => void;
}) {
  const status = equipmentStatus(integration, reading, alerts);
  const metrics =
    integration.provider === "mopeka"
      ? mopekaMetrics(reading)
      : integration.provider === "econet"
        ? econetMetrics(reading)
        : integration.provider === "dreo"
          ? dreoMetrics(reading)
          : [];

  return (
    <article className={styles.equipmentCard}>
      <header>
        <div>
          <span className={styles.equipmentProvider}>
            <ProviderBrand provider={integration.provider} />
          </span>
          <h4>{integration.externalDeviceName || providerEquipmentLabel(integration.provider)}</h4>
          <p>{integration.externalLocationName || integration.accountHint || "Connected account"}</p>
        </div>
        <span className={`${styles.equipmentState} ${styles[`equipmentState_${status.tone}`]}`}>
          {status.label}
        </span>
      </header>

      <div className={styles.equipmentPrimaryMetric}>
        <strong>{primaryMetric(integration.provider, reading)}</strong>
        <span>
          {integration.provider === "mopeka"
            ? "Propane remaining"
            : integration.provider === "econet"
              ? "Water-heater status"
              : integration.provider === "dreo"
                ? "Room temperature"
                : numeric(reading, "zoneCount") === 1
                  ? "Room temperature"
                  : "Climate zones"}
        </span>
      </div>

      {integration.provider === "cielo" ? (
        <CieloZones reading={reading} />
      ) : (
        <dl className={styles.equipmentFacts}>
          {metrics.map((metric) => (
            <div key={metric.label}>
              <dt>{metric.label}</dt>
              <dd>{metric.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {integration.provider === "dreo" ? (
        <DreoControls
          pending={pending !== null}
          reading={reading}
          onControl={onDreoControl}
        />
      ) : null}

      {alerts.length ? (
        <div className={styles.equipmentAlertSummary}>
          <strong>{alerts[0].title}</strong>
          <span>{alerts[0].description}</span>
        </div>
      ) : null}

      {integration.lastError ? (
        <p className={styles.equipmentError}>{integration.lastError}</p>
      ) : null}

      <footer>
        <span>
          {integration.lastSuccessAt
            ? `Checked ${formatDateTime(integration.lastSuccessAt, timezone)}`
            : "Waiting for first successful check"}
        </span>
        <div>
          <button
            className={styles.secondaryLink}
            disabled={pending !== null || !integration.externalDeviceId}
            onClick={onRefresh}
            type="button"
          >
            {pending === `sync:${integration.id}` ? "Refreshing…" : "Refresh now"}
          </button>
          <button className={styles.textButton} disabled={pending !== null} onClick={onReconnect} type="button">
            Reconnect
          </button>
          <button className={styles.textDanger} disabled={pending !== null} onClick={onDisconnect} type="button">
            Disconnect
          </button>
        </div>
      </footer>
    </article>
  );
}

function DreoControls({
  reading,
  pending,
  onControl
}: {
  reading?: HomeEquipmentReading;
  pending: boolean;
  onControl: (command: Record<string, unknown>) => void;
}) {
  const [target, setTarget] = useState(String(Math.round(numeric(reading, "setPointF") || 68)));
  const powerOn = metric(reading, "powerOn") === true;
  const send = (command: Record<string, unknown>, warning?: string) => {
    if (warning && !window.confirm(warning)) return;
    onControl(command);
  };
  return (
    <section className={styles.dreoControls} aria-label="Dreo heater controls">
      <strong>Heater controls</strong>
      <div>
        <button
          className={styles.secondaryLink}
          disabled={pending}
          onClick={() => send({ powerOn: !powerOn }, !powerOn ? "Turn on this heater remotely? Check the room is clear first." : undefined)}
          type="button"
        >
          {powerOn ? "Turn off" : "Turn on"}
        </button>
        <label>
          Set °F
          <input disabled={pending} max="75" min="50" onChange={(event) => setTarget(event.target.value)} type="number" value={target} />
        </label>
        <button className={styles.secondaryLink} disabled={pending} onClick={() => send({ targetTemperatureF: Number(target) })} type="button">
          Set temperature
        </button>
      </div>
      <div>
        {(["eco", "hotair", "coolair", "off"] as const).map((mode) => (
          <button
            className={styles.textButton}
            disabled={pending}
            key={mode}
            onClick={() => send({ mode }, mode !== "off" ? `Set heater mode to ${mode}? This may start heating.` : undefined)}
            type="button"
          >
            {mode === "hotair" ? "Heat" : mode === "coolair" ? "Fan" : mode}
          </button>
        ))}
      </div>
      <small>One command at a time. Temperature targets are capped at 75°F.</small>
    </section>
  );
}

function ProviderBrand({ provider }: { provider: HomeIntegrationProvider }) {
  if (provider === "econet") return <>Rheem EcoNet</>;
  if (provider === "cielo") return <>Cielo / MRCOOL</>;
  if (provider === "dreo") return <>Dreo</>;
  return (
    <span className={styles.tankCheckBrand}>
      <span>Tank</span>
      <CheckIcon aria-hidden="true" weight="bold" />
      <span className={styles.srOnly}> Check</span>
    </span>
  );
}

function providerLabel(provider: HomeIntegrationProvider) {
  if (provider === "mopeka") return "Tank Check";
  if (provider === "econet") return "Rheem EcoNet";
  if (provider === "cielo") return "Cielo / MRCOOL";
  return "Dreo";
}

function providerEquipmentLabel(provider: HomeIntegrationProvider) {
  if (provider === "mopeka") return "Propane monitor";
  if (provider === "econet") return "Water heater";
  if (provider === "cielo") return "Climate controller";
  return "Space heater";
}

function equipmentStatus(
  integration: HomeIntegration,
  reading: HomeEquipmentReading | undefined,
  alerts: HomeAlert[]
) {
  if (alerts.some((alert) => alert.severity === "critical")) {
    return { label: "Needs attention", tone: "critical" };
  }
  if (alerts.length || integration.status !== "connected") {
    return { label: "Check", tone: "warning" };
  }
  if (!reading) return { label: "Waiting", tone: "muted" };
  return { label: "All clear", tone: "clear" };
}

function metric(reading: HomeEquipmentReading | undefined, key: string) {
  return reading?.metrics[key];
}

function numeric(reading: HomeEquipmentReading | undefined, key: string) {
  const value = metric(reading, key);
  return typeof value === "number" && Number.isFinite(value) ? value : undefined;
}

function primaryMetric(
  provider: HomeIntegrationProvider,
  reading: HomeEquipmentReading | undefined
) {
  if (!reading) return "—";
  if (provider === "mopeka") {
    const fill = numeric(reading, "fillPercent");
    return fill === undefined ? "—" : `${Math.round(fill)}%`;
  }
  if (provider === "cielo") {
    const zoneCount = numeric(reading, "zoneCount");
    if (zoneCount === 1) {
      const roomTemperature = numeric(reading, "zone1RoomTemperatureF");
      return roomTemperature === undefined ? "—" : `${Math.round(roomTemperature)}°F`;
    }
    return zoneCount === undefined ? "—" : `${zoneCount} zones`;
  }
  if (provider === "dreo") {
    const temperature = numeric(reading, "currentTemperatureF");
    return temperature === undefined
      ? reading.online ? "Online" : "Offline"
      : `${Math.round(temperature)}°F`;
  }
  return reading.online ? "Online" : "Offline";
}

function CieloZones({ reading }: { reading?: HomeEquipmentReading }) {
  const zoneCount = numeric(reading, "zoneCount") || 0;
  if (!zoneCount) {
    return <p className={styles.equipmentWaiting}>Waiting for the first Cielo reading.</p>;
  }
  return (
    <div className={styles.cieloZoneGrid}>
      {Array.from({ length: zoneCount }, (_, index) => {
        const zone = index + 1;
        const name = String(metric(reading, `zone${zone}Name`) || `Zone ${zone}`);
        const online = metric(reading, `zone${zone}Online`) === true;
        const roomTemperature = numeric(reading, `zone${zone}RoomTemperatureF`);
        const setPoint = numeric(reading, `zone${zone}SetPointF`);
        const humidity = numeric(reading, `zone${zone}Humidity`);
        const mode = String(metric(reading, `zone${zone}Mode`) || "Unknown");
        const fan = String(metric(reading, `zone${zone}Fan`) || "Unknown");
        const power = String(metric(reading, `zone${zone}Power`) || "Unknown");
        return (
          <section className={styles.cieloZone} key={`${zone}:${name}`}>
            <header>
              <strong>{name}</strong>
              <span className={online ? styles.cieloOnline : styles.cieloOffline}>
                {online ? "Online" : "Offline"}
              </span>
            </header>
            <dl>
              <div>
                <dt>Room</dt>
                <dd>{roomTemperature === undefined ? "—" : `${Math.round(roomTemperature)}°F`}</dd>
              </div>
              <div>
                <dt>Set</dt>
                <dd>{setPoint === undefined ? "—" : `${Math.round(setPoint)}°F`}</dd>
              </div>
              <div>
                <dt>Humidity</dt>
                <dd>{humidity === undefined ? "—" : `${Math.round(humidity)}%`}</dd>
              </div>
              <div>
                <dt>Mode</dt>
                <dd>{mode}</dd>
              </div>
              <div>
                <dt>Fan</dt>
                <dd>{fan}</dd>
              </div>
              <div>
                <dt>Power</dt>
                <dd>{power}</dd>
              </div>
            </dl>
          </section>
        );
      })}
    </div>
  );
}

function mopekaMetrics(reading: HomeEquipmentReading | undefined) {
  const gallons = numeric(reading, "estimatedGallons");
  const battery = numeric(reading, "batteryVoltage");
  const signal = numeric(reading, "signalQuality");
  const temperature = numeric(reading, "temperatureF");
  return [
    { label: "Estimated fuel", value: gallons === undefined ? "Unknown" : `${gallons.toFixed(1)} gal` },
    { label: "Sensor battery", value: battery === undefined ? "Unknown" : `${battery.toFixed(2)} V` },
    { label: "Signal", value: signal === undefined ? "Unknown" : `${Math.round(signal)}` },
    { label: "Tank temperature", value: temperature === undefined ? "Unknown" : `${Math.round(temperature)}°F` },
    { label: "Source update", value: reading?.sourceUpdatedAt ? formatShort(reading.sourceUpdatedAt) : "Unknown" }
  ];
}

function econetMetrics(reading: HomeEquipmentReading | undefined) {
  const setPoint = numeric(reading, "setPointF");
  const hotWater = numeric(reading, "hotWaterPercent");
  const tankHealth = numeric(reading, "tankHealth");
  const combustionHealth = numeric(reading, "combustionHealth");
  const alertCount = numeric(reading, "alertCount");
  return [
    { label: "Mode", value: String(metric(reading, "mode") || "Unknown") },
    { label: "Set temperature", value: setPoint === undefined ? "Unknown" : `${Math.round(setPoint)}°F` },
    { label: "Hot water", value: hotWater === undefined ? "Unknown" : `${Math.round(hotWater)}%` },
    { label: "Tank health", value: tankHealth === undefined ? "Unknown" : `${Math.round(tankHealth)}%` },
    { label: "Combustion health", value: combustionHealth === undefined ? "Not reported" : `${Math.round(combustionHealth)}%` },
    { label: "Active alerts", value: alertCount === undefined ? "Unknown" : `${Math.round(alertCount)}` }
  ];
}

function dreoMetrics(reading: HomeEquipmentReading | undefined) {
  const setPoint = numeric(reading, "setPointF");
  return [
    { label: "Power", value: metric(reading, "powerOn") === true ? "On" : "Off" },
    { label: "Set temperature", value: setPoint === undefined ? "Unknown" : `${Math.round(setPoint)}°F` },
    { label: "Mode", value: String(metric(reading, "mode") || "Unknown") },
    { label: "Heat level", value: String(metric(reading, "heatLevel") || "Not reported") },
    { label: "Model", value: String(metric(reading, "model") || "Unknown") },
    { label: "Cloud", value: reading?.online ? "Online" : "Offline" }
  ];
}

function formatShort(value: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.valueOf())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "America/New_York"
  }).format(parsed);
}

function formatDateTime(value: string, timezone: string) {
  const parsed = new Date(value);
  if (Number.isNaN(parsed.valueOf())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: timezone
  }).format(parsed);
}
