# Dreo heater connector

Famous Land connects to Dreo as a read-only cloud monitor. The connector is intended for the smart space heater at 25 Sunny Cove and does not expose equipment controls.

## Protocol provenance

The request flow follows Dreo's official Home Assistant integration and its MIT-licensed `pydreo-cloud` 1.0.0 dependency:

- <https://github.com/dreo-team/hass-dreoverse>
- <https://pypi.org/project/pydreo-cloud/1.0.0/>

The connector uses only the official client's read path:

1. `POST /api/oauth/login`
2. `GET /api/device/list`
3. `GET /api/device/state?deviceSn=...`

`POST /api/device/control` is deliberately not implemented.

## Credentials and storage

The operator enters the same email and password used by the Dreo mobile app in the private Homes workspace. Famous Land encrypts those credentials with the existing Homes AES-GCM secret store before persistence. Passwords and access tokens are never rendered back to the browser or written to application logs.

## Monitored fields

When Dreo returns them, Famous Land records:

- cloud connectivity
- power state
- room temperature
- target temperature
- operating mode
- heat level
- oscillation state
- device model

The hourly monitor opens a warning if Dreo reports the selected heater offline. The Dreo mobile app remains the source of truth for control and vendor-specific safety alerts.
