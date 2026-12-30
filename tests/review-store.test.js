import test from "node:test";
import assert from "node:assert/strict";

import {
  readReviews,
  REVIEW_STORAGE_KEY,
  saveReview,
} from "../js/review-store.js";

function createStorage(initialValue = null) {
  const values = new Map();

  if (initialValue !== null) {
    values.set(REVIEW_STORAGE_KEY, initialValue);
  }

  return {
    getItem(key) {
      return values.get(key) ?? null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
  };
}

test("saves and reads a rating and review", () => {
  const storage = createStorage();

  saveReview(storage, "arrival", 4, "  Excellent slow-burn science fiction.  ");

  assert.deepEqual(readReviews(storage), {
    arrival: {
      rating: 4,
      text: "Excellent slow-burn science fiction.",
    },
  });
});

test("rejects ratings outside the 1 to 5 range", () => {
  const storage = createStorage();

  assert.throws(
    () => saveReview(storage, "arrival", 6, "Too high"),
    TypeError,
  );
});

test("returns an empty object for malformed storage", () => {
  assert.deepEqual(readReviews(createStorage("{bad json")), {});
});
