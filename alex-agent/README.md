# Alex Hermes Gateway

Alex is an isolated Hermes profile with a small authenticated HTTP gateway. The
gateway is the only interface used by `admin.famous.land` and
`famous.land/alex`.

## Runtime contract

- Install Hermes Agent and create an isolated profile with
  `hermes profile create alex`.
- Copy `profile/SOUL.md` into the Alex profile root.
- Mount `profile/skills/approved` into the profile's skills search path as
  read-only.
- Keep `profile/skills/staging` writable only by this gateway's review process.
- Set a model/provider on the Alex profile with `alex setup` or
  `hermes --profile alex setup`.
- Run this gateway with:
  - `ALEX_GATEWAY_TOKEN`: shared server-to-server bearer token.
  - `ALEX_DATA_DIR`: persistent volume for tasks, notifications, and proposals.
  - `ALEX_WORKSPACE_ROOT`: default working directory available to Alex.
  - `ALEX_APPROVED_SKILLS_WRITE_DIR`: approval-service view of the trusted skill
    library. Mount the same library read-only into Hermes.
  - `ALEX_HERMES_API_URL` and `ALEX_HERMES_API_KEY`: recommended production
    connection to a separately isolated Hermes API server. When omitted, the
    gateway uses a local `hermes --profile alex` process for development.
  - `PORT`: gateway port; defaults to `8788`.

The web applications call this gateway through their own authenticated
same-origin proxies. Never expose the bearer token to browser code.

## Learning boundary

Hermes can learn compact factual memory inside its profile. Trusted procedures
are different:

1. Approved skills are read-only to the Hermes process.
2. Alex submits structured candidates to the gateway's proposal endpoint.
3. The Alex UI shows the candidate, evidence, and diff.
4. Only an explicit approval request to this gateway writes the reviewed
   candidate through `ALEX_APPROVED_SKILLS_WRITE_DIR`.
5. Hermes sees that promoted library through a separate read-only mount.

Core persona instructions, permissions, credentials, and approval rules are not
eligible for self-modification.

For production, run Hermes and this approval gateway as separate services.
Hermes owns execution and memory and receives the trusted skill library through
a read-only mount. The gateway alone receives the writable approval-service
mount and calls Hermes through its bearer-authenticated OpenAI-compatible API.
`compose.example.yaml` records that boundary; supply the three referenced
secrets through the deployment platform rather than checking them into a file.
Initialize the persistent Hermes volume with `hermes profile create alex` and
the profile’s provider setup before starting the compose stack.
