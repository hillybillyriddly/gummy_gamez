const ROOM_CODE_PATTERN = /^[A-HJ-NP-Z2-9]{6}$/;

function normalizeRoomCode(value) {
  const code = String(value || "").trim().toUpperCase();
  if (!ROOM_CODE_PATTERN.test(code)) {
    throw new Error("Invalid room code.");
  }
  return code;
}

function sanitizePlayerName(value) {
  return String(value || "Gummy Player")
    .replace(/[<>\\u0000-\\u001F]/g, "")
    .trim()
    .slice(0, 16) || "Gummy Player";
}

function normalizePosition(data) {
  if (!data || typeof data !== "object") return null;
  const x = Number(data.x);
  const y = Number(data.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) return null;
  return {
    x: Math.max(3, Math.min(97, x)),
    y: Math.max(3, Math.min(97, y))
  };
}

module.exports = { normalizeRoomCode, sanitizePlayerName, normalizePosition };
