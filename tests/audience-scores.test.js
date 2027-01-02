import test from "node:test";
import assert from "node:assert/strict";

import {
  getAudienceScore,
  isValidAudienceScore,
} from "../js/audience-scores.js";

test("accepts zero percent", () => {
  assert.equal(isValidAudienceScore(0), true);
});

test("accepts fifty percent", () => {
  assert.equal(isValidAudienceScore(50), true);
});

test("accepts one hundred percent", () => {
  assert.equal(isValidAudienceScore(100), true);
});

test("rejects negative scores", () => {
  assert.equal(isValidAudienceScore(-1), false);
});

test("rejects scores above 100", () => {
  assert.equal(isValidAudienceScore(101), false);
});

test("returns null for a missing score", () => {
  assert.equal(getAudienceScore("missing-movie"), null);
});
