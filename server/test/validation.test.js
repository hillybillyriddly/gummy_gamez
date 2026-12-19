const { test } = require("node:test");
const assert = require("node:assert/strict");
const {
  normalizeRoomCode,
  sanitizePlayerName,
  normalizePosition
} = require("../lib/validation");

test("room codes are normalized and reject ambiguous or invalid characters", () => {
  assert.equal(normalizeRoomCode("  abcd23 "), "ABCD23");
  assert.throws(() => normalizeRoomCode("ABC012"), /Invalid room code/);
  assert.throws(() => normalizeRoomCode("TOO-LONG"), /Invalid room code/);
});

test("player names are cleaned and limited to 16 characters", () => {
  assert.equal(sanitizePlayerName("  Goo<3>\n "), "Goo3");
  assert.equal(sanitizePlayerName("12345678901234567890"), "1234567890123456");
  assert.equal(sanitizePlayerName("   "), "Gummy Player");
});

test("positions reject invalid numbers and stay inside arena bounds", () => {
  assert.deepEqual(normalizePosition({ x: 120, y: -5 }), { x: 97, y: 3 });
  assert.deepEqual(normalizePosition({ x: 50, y: 40 }), { x: 50, y: 40 });
  assert.equal(normalizePosition({ x: "nope", y: 20 }), null);
  assert.equal(normalizePosition(null), null);
});
