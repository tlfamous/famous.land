# Cielo BREEZ-I / MRCOOL read-only connector

The Cielo Home OpenAPI does not expose BREEZ-I controllers. Famous Land therefore
uses the legacy cloud interface used by the Cielo Home and MRCOOL SmartHVAC apps.

## Provenance

The endpoint contract and embedded client application keys were validated against:

- Cielo Home's production web bundle at `https://home.cielowigle.com/`.
- [`bodyscape/cielo_home`](https://github.com/bodyscape/cielo_home), tag `1.9.5`,
  commit `1b0aaaaaf4a7af5ac2fb679bc0aa2b495929a359`, licensed under Apache-2.0.

## Security and scope

- The app password is SHA-256 hashed before it is sent to Cielo.
- Famous Land encrypts the submitted credentials at rest using the existing home
  integration secret store.
- Login tokens are held only for the duration of one status check and are not
  persisted.
- The connector calls only `POST /user/smarthvac/login/1` and
  `GET /web/devices?limit=420`.
- No WebSocket, device action, trigger, temperature, power, mode, or other control
  endpoint is implemented.

This is an unofficial integration and may require maintenance if Cielo changes its
private app interface.
