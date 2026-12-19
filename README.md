# Gummy Games 2027

Gummy Games is an annual multiplayer competition project.

## Current development

The repository contains an early browser-based multiplayer connection test and its Colyseus server:

- `gummy-games-multiplayer-test.html` — browser client for creating and joining test rooms.
- `server/` — Node.js + Colyseus real-time multiplayer server.
- `render.yaml` — deployment blueprint for the server.
- `.github/workflows/server-check.yml` — automated server checks.

The multiplayer test is designed for real human players only, with a maximum of 50 players per room. It does not generate bots.

## Development status

The initial room server, six-character room codes, player roster, live movement messages, health endpoints, and deployment configuration are in place. Automated checks verify server startup and health endpoints, plus a two-client WebSocket integration test.

The online multiplayer test is not considered ready until the server is deployed and two separate human clients have successfully connected.

See [server/README.md](server/README.md) for setup, deployment, and test instructions.

This is an early technical foundation, not the finished Gummy Games tournament.
