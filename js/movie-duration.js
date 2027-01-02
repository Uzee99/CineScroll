export function parseDurationMinutes(runtime) {
  if (typeof runtime !== "string") {
    return null;
  }

  const match = runtime.trim().match(/^(\d+) min$/);
  if (!match) {
    return null;
  }

  const minutes = Number(match[1]);
  return Number.isSafeInteger(minutes) && minutes >= 0 ? minutes : null;
}
