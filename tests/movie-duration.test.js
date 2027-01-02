import test from "node:test";
import assert from "node:assert/strict";

import { parseDurationMinutes } from "../js/movie-duration.js";

test("parses a valid minute runtime", () => {
  assert.equal(parseDurationMinutes("106 min"), 106);
});

test("parses zero minutes", () => {
  assert.equal(parseDurationMinutes("0 min"), 0);
});

test("rejects negative durations", () => {
  assert.equal(parseDurationMinutes("-1 min"), null);
  assert.equal(parseDurationMinutes("-106 min"), null);
});

test("rejects non-numeric and unsafe duration strings", () => {
  assert.equal(parseDurationMinutes("Infinity min"), null);
  assert.equal(parseDurationMinutes("NaN min"), null);
  assert.equal(parseDurationMinutes("999999999999999999999999 min"), null);
});

test("rejects partial or malformed runtime values", () => {
  assert.equal(parseDurationMinutes("106"), null);
  assert.equal(parseDurationMinutes("106 minutes"), null);
  assert.equal(parseDurationMinutes("106 min extra"), null);
  assert.equal(parseDurationMinutes("106.5 min"), null);
});

test("rejects missing or unsafe values", () => {
  assert.equal(parseDurationMinutes(null), null);
  assert.equal(parseDurationMinutes(106), null);
  assert.equal(parseDurationMinutes("999999999999999999999999 min"), null);
});
