# Gummy Games multiplayer server

This is the real-time server used by `gummy-games-multiplayer-test.html`.

## What it currently supports

- Real human players only. No bots are created.
- Up to 50 connected players in one room.
- Six-character room codes.
- Live player position and roster updates.
- Basic server-side validation and movement rate limiting.
- `/` and `/health` HTTP health endpoints.

## Deploy with Render

A deployment blueprint is included at the repository root as `render.yaml`.

1. Sign in to Render and choose **New → Blueprint**.
2. Connect the `hillybillyriddly/gummy_gamez` GitHub repository.
3. Review the service settings from `render.yaml` and create the service.
4. Wait for the first deployment to finish.
5. Open the service's public URL. The root page should return a small JSON status response.
6. Copy that public HTTPS URL into the multiplayer test page's **Multiplayer Server Address** field.

Check `https://YOUR-SERVICE-URL/health` for a simple health response. The server must remain running and support WebSockets. Hosting the HTML file alone does not provide multiplayer.

Render may ask you to choose a service plan. Review any costs before creating a paid service; do not select a paid plan unless you intend to use it.

## Run locally

Requires Node.js 20 or newer.

1. Open a terminal in this `server` folder.
2. Run `npm install`.
3. Run `npm start`.
4. The server listens on port `2567` by default.

For a browser test on the same computer, enter `http://localhost:2567` as the server address.

## Important

The browser page uses the Colyseus 0.16 JavaScript client (`colyseus.js`), matching this server's 0.16 API. Keep the browser SDK and server on compatible major/minor versions when updating either side.

The browser page uses the Colyseus 0.16 JavaScript client (`colyseus.js`), matching this server's 0.16 API. Keep the browser SDK and server on compatible versions when updating either side.

The browser page and this server are separate pieces. Do not put passwords, API keys, or other private credentials in the HTML file or this repository.

The current test server does not yet include tournament accounts, developer spectating, email alerts, persistence, or the full Gummy Games event system. Any future developer observation must be disclosed in the public game rules; this test build has no hidden spectator access. Those features should be added separately after this basic connection test is deployed and verified with two real people.

## Automated check

Run `npm test` from this folder to start the server on a temporary test port and verify its health endpoints and advertised configuration. GitHub Actions runs this check when server files change. This is a startup/HTTP smoke test; it does not replace a real two-browser WebSocket multiplayer test.
