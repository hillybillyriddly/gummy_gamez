# Gummy Games multiplayer server

This is the real-time server used by `gummy-games-multiplayer-test.html`.

## What it currently supports

- Real human players only. No bots are created.
- Up to 50 connected players in one room.
- Six-character room codes.
- Live player position and roster updates.
- Basic server-side validation and movement rate limiting.
- `/` and `/health` HTTP health endpoints.

## Run locally

Requires Node.js 20 or newer.

1. Open a terminal in this `server` folder.
2. Run `npm install`.
3. Run `npm start`.
4. The server listens on port `2567` by default.

For a browser test on the same computer, enter `http://localhost:2567` as the server address. For other people to connect over the internet, deploy this server to a host that supports persistent Node.js processes and WebSockets, then enter its public HTTPS address in the test page.

## Important

The browser page and this server are separate pieces. Hosting the HTML file alone does not provide multiplayer. Do not put passwords, API keys, or other private credentials in the HTML file or this repository.

The current test server does not yet include tournament accounts, private developer spectating, email alerts, persistence, or the full Gummy Games event system. Those should be added as separate features after this basic connection test is deployed and verified with two real people.
