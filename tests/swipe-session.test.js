import test from "node:test";
import assert from "node:assert/strict";

import { getSwipeCandidates } from "../js/swipe-session.js";

test("excludes saved and skipped movies", () => {
  const movies = [
    { id: "saved" },
    { id: "skipped" },
    { id: "available" },
  ];

  assert.deepEqual(
    getSwipeCandidates(
      movies,
      new Set(["saved"]),
      new Set(["skipped"]),
    ),
    [{ id: "available" }],
  );
});

test("returns all unsaved, unskipped movies", () => {
  const movies = [{ id: "one" }, { id: "two" }];

  assert.deepEqual(getSwipeCandidates(movies, new Set(), new Set()), movies);
});

test("returns an empty list when there are no candidates", () => {
  const movies = [{ id: "saved" }, { id: "skipped" }];

  assert.deepEqual(
    getSwipeCandidates(
      movies,
      new Set(["saved"]),
      new Set(["skipped"]),
    ),
    [],
  );
});

test("returns an empty list for an empty movie list", () => {
  assert.deepEqual(getSwipeCandidates([], new Set(), new Set()), []);
});
