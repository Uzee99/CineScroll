import test from "node:test";
import assert from "node:assert/strict";

import {
  deleteReview,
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

test("accepts every integer rating from 1 through 5", () => {
  const storage = createStorage();

  for (let rating = 1; rating <= 5; rating += 1) {
    saveReview(storage, `movie-${rating}`, rating, "");
  }

  assert.deepEqual(
    Object.values(readReviews(storage)).map((review) => review.rating),
    [1, 2, 3, 4, 5],
  );
});

test("rejects ratings at both sides of the allowed range", () => {
  const storage = createStorage();

  assert.throws(() => saveReview(storage, "arrival", 0, ""), TypeError);
  assert.throws(() => saveReview(storage, "arrival", 6, ""), TypeError);
});

test("rejects ratings outside the 1 to 5 range", () => {
  const storage = createStorage();

  assert.throws(
    () => saveReview(storage, "arrival", 6, "Too high"),
    TypeError,
  );
});

test("rejects fractional and non-numeric ratings", () => {
  const storage = createStorage();

  assert.throws(() => saveReview(storage, "arrival", 4.5, ""), TypeError);
  assert.throws(() => saveReview(storage, "arrival", "four", ""), TypeError);
});

test("returns an empty object for malformed storage", () => {
  assert.deepEqual(readReviews(createStorage("{bad json")), {});
});

test("regression: ignores a persisted review whose text exceeds 500 characters", () => {
  const storage = createStorage(JSON.stringify({
    arrival: {
      rating: 4,
      text: "a".repeat(501),
    },
  }));

  assert.deepEqual(readReviews(storage), {});
});

test("allows an empty text for a star-only rating", () => {
  const storage = createStorage();

  saveReview(storage, "arrival", 5, "");

  assert.deepEqual(readReviews(storage).arrival, {
    rating: 5,
    text: "",
  });
});

test("rejects text longer than 500 characters", () => {
  const storage = createStorage();

  assert.throws(
    () => saveReview(storage, "arrival", 4, "a".repeat(501)),
    TypeError,
  );
});

test("rejects non-string review text", () => {
  const storage = createStorage();

  assert.throws(() => saveReview(storage, "arrival", 4, null), TypeError);
});

test("accepts text exactly 500 characters", () => {
  const storage = createStorage();

  saveReview(storage, "arrival", 4, "a".repeat(500));

  assert.equal(readReviews(storage).arrival.text.length, 500);
});

test("deletes a saved review", () => {
  const storage = createStorage();
  saveReview(storage, "arrival", 4, "Excellent");

  deleteReview(storage, "arrival");

  assert.deepEqual(readReviews(storage), {});
});

test("deleting one review preserves other reviews", () => {
  const storage = createStorage();
  saveReview(storage, "arrival", 4, "Excellent");
  saveReview(storage, "parasite", 5, "Great");

  deleteReview(storage, "arrival");

  assert.deepEqual(readReviews(storage), {
    parasite: {
      rating: 5,
      text: "Great",
    },
  });
});

test("updating a review replaces its previous value", () => {
  const storage = createStorage();
  saveReview(storage, "arrival", 2, "Initial");

  saveReview(storage, "arrival", 5, "Updated");

  assert.deepEqual(readReviews(storage).arrival, {
    rating: 5,
    text: "Updated",
  });
});

test("saved reviews persist when storage is read again", () => {
  const storage = createStorage();
  saveReview(storage, "arrival", 4, "Persistent");

  assert.deepEqual(readReviews(storage).arrival, {
    rating: 4,
    text: "Persistent",
  });
});

test("deletion persists when storage is read again", () => {
  const storage = createStorage();
  saveReview(storage, "arrival", 4, "Delete me");

  deleteReview(storage, "arrival");

  assert.deepEqual(readReviews(storage), {});
});
