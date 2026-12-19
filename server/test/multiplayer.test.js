const { test } = require("node:test");
const assert = require("node:assert/strict");
const { spawn } = require("node:child_process");
const path = require("node:path");
const { Client } = require("colyseus.js");

function waitFor(predicate, timeoutMs = 6000) {
  return new Promise((resolve, reject) => {
    const deadline = Date.now() + timeoutMs;
    const check = () => {
      try {
        if (predicate()) return resolve();
      } catch (error) {
        return reject(error);
      }
      if (Date.now() >= deadline) return reject(new Error("Timed out waiting for multiplayer state."));
      setTimeout(check, 40);
    };
    check();
  });
}

test("two real Colyseus clients share a room and receive movement updates", async () => {
  const port = 27658;
  const server = spawn(process.execPath, ["index.js"], {
    cwd: path.join(__dirname, ".."),
    env: { ...process.env, PORT: String(port) },
    stdio: ["ignore", "pipe", "pipe"]
  });
  const baseUrl = `http://127.0.0.1:${port}`;
  const client = new Client(`ws://127.0.0.1:${port}`);
  let first;
  let second;

  try {
    const deadline = Date.now() + 12000;
    let healthy = false;
    while (Date.now() < deadline) {
      if (server.exitCode !== null) throw new Error("Server exited before the multiplayer test began.");
      try {
        const response = await fetch(`${baseUrl}/health`);
        if (response.ok) {
          healthy = true;
          break;
        }
      } catch {}
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    assert.equal(healthy, true, "Server did not become healthy.");

    first = await client.create("gummy_test", {
      roomCode: "TEST42",
      name: "Test Player One"
    });
    second = await client.joinOrCreate("gummy_test", {
      roomCode: "TEST42",
      name: "Test Player Two"
    });

    await waitFor(() =>
      first.state.players.size === 2 &&
      second.state.players.size === 2
    );

    assert.notEqual(first.sessionId, second.sessionId);
    assert.ok(first.state.players.get(first.sessionId));
    assert.ok(first.state.players.get(second.sessionId));
    assert.ok(second.state.players.get(first.sessionId));
    assert.ok(second.state.players.get(second.sessionId));

    first.send("move", { x: 23, y: 71 });
    await waitFor(() => {
      const remotePlayer = second.state.players.get(first.sessionId);
      return remotePlayer && remotePlayer.x === 23 && remotePlayer.y === 71;
    });

    await second.leave();
    second = null;
    await waitFor(() => first.state.players.size === 1);
    assert.equal(first.state.players.has(first.sessionId), true);
  } finally {
    if (second) await second.leave().catch(() => {});
    if (first) await first.leave().catch(() => {});
    server.kill("SIGTERM");
    await new Promise(resolve => {
      if (server.exitCode !== null) return resolve();
      server.once("exit", resolve);
      setTimeout(() => {
        if (server.exitCode === null) server.kill("SIGKILL");
      }, 3000).unref();
    });
  }
});
