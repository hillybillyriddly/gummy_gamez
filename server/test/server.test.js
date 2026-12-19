const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");

test("server starts and exposes healthy status endpoints", async () => {
  const port = 27657;
  const server = spawn(process.execPath, ["index.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"]
  });

  let output = "";
  server.stdout.on("data", chunk => { output += chunk.toString(); });
  server.stderr.on("data", chunk => { output += chunk.toString(); });

  const baseUrl = `http://127.0.0.1:${port}`;
  const deadline = Date.now() + 12000;

  try {
    let response;
    while (Date.now() < deadline) {
      if (server.exitCode !== null) {
        throw new Error(`Server exited early. Output: ${output}`);
      }
      try {
        response = await fetch(`${baseUrl}/health`);
        if (response.ok) break;
      } catch {
        await new Promise(resolve => setTimeout(resolve, 200));
      }
    }

    assert.ok(response && response.ok, `Server did not become healthy. Output: ${output}`);
    assert.deepEqual(await response.json(), { ok: true });

    const root = await fetch(baseUrl);
    assert.equal(root.status, 200);
    const info = await root.json();
    assert.equal(info.name, "Gummy Games Multiplayer Server");
    assert.equal(info.status, "online");
    assert.equal(info.maxPlayersPerRoom, 50);
    assert.equal(info.bots, false);
  } finally {
    server.kill("SIGTERM");
    await new Promise(resolve => {
      if (server.exitCode !== null) return resolve();
      server.once("exit", resolve);
      setTimeout(() => {
        if (server.exitCode === null) server.kill("SIGKILL");
      }, 2500).unref();
    });
  }
});
