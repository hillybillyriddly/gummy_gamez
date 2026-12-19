const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");

test("browser test uses the Colyseus 0.16 SDK and callback API", () => {
  const html = fs.readFileSync(
    path.join(__dirname, "..", "..", "gummy-games-multiplayer-test.html"),
    "utf8"
  );

  assert.match(html, /colyseus\.js@0\.16\.22/);
  assert.match(html, /import \{ Client, getStateCallbacks \}/);
  assert.match(html, /getStateCallbacks\(joined\)/);
  assert.match(html, /callbacks\(joined\.state\)\.players\.onAdd/);
  assert.doesNotMatch(html, /Callbacks\.get\(joined\)/);
  assert.match(html, /client\.create\('gummy_test'/);
  assert.match(html, /client\.joinOrCreate\('gummy_test'/);
});
