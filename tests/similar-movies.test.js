import test from "node:test";
import assert from "node:assert/strict";

import { getSimilarMovies } from "../js/similar-movies.js";

test("scores shared genres", () => {
  const selected = { id: "a", title: "A", genre: "Drama" };
  const candidate = { id: "b", title: "B", genre: "Drama" };

  assert.deepEqual(getSimilarMovies(selected, [selected, candidate]), [candidate]);
});

test("scores shared plot themes", () => {
  const selected = { id: "a", title: "A", plotThemes: ["friendship"] };
  const candidate = { id: "b", title: "B", plotThemes: ["friendship"] };

  assert.deepEqual(getSimilarMovies(selected, [selected, candidate]), [candidate]);
});

test("scores shared actors", () => {
  const selected = { id: "a", title: "A", actors: ["Alex"] };
  const candidate = { id: "b", title: "B", actors: ["Alex"] };

  assert.deepEqual(getSimilarMovies(selected, [selected, candidate]), [candidate]);
});

test("ranks combined matches by their combined score", () => {
  const selected = {
    id: "a",
    title: "A",
    genre: "Drama",
    plotThemes: ["friendship"],
    actors: ["Alex"],
  };
  const candidate = {
    id: "b",
    title: "B",
    genre: "Drama",
    plotThemes: ["friendship"],
    actors: ["Alex"],
  };
  const lowerScore = {
    id: "c",
    title: "C",
    genre: "Drama",
  };

  assert.deepEqual(
    getSimilarMovies(selected, [selected, lowerScore, candidate]),
    [candidate, lowerScore],
  );
});

test("calculates exact weighted scores", () => {
  const selected = {
    id: "selected",
    title: "Selected",
    genre: "Drama",
    plotThemes: ["friendship"],
    actors: ["Alex"],
  };
  const genreMatch = {
    id: "genre",
    title: "Genre",
    genre: "Drama",
  };
  const themeMatch = {
    id: "theme",
    title: "Theme",
    plotThemes: ["friendship"],
  };
  const actorMatch = {
    id: "actor",
    title: "Actor",
    actors: ["Alex"],
  };
  const combinedMatch = {
    id: "combined",
    title: "Combined",
    genre: "Drama",
    plotThemes: ["friendship"],
    actors: ["Alex"],
  };

  assert.deepEqual(
    getSimilarMovies(selected, [
      selected,
      genreMatch,
      themeMatch,
      actorMatch,
      combinedMatch,
    ]),
    [combinedMatch, themeMatch, genreMatch, actorMatch],
  );
});

test("excludes zero-score recommendations", () => {
  const selected = { id: "a", title: "A", genre: "Drama" };
  const unrelated = { id: "b", title: "B", genre: "Comedy" };

  assert.deepEqual(getSimilarMovies(selected, [selected, unrelated]), []);
});

test("sorts equal-score recommendations alphabetically", () => {
  const selected = { id: "a", title: "A", genre: "Drama" };
  const zulu = { id: "z", title: "Zulu", genre: "Drama" };
  const alpha = { id: "b", title: "Alpha", genre: "Drama" };

  assert.deepEqual(
    getSimilarMovies(selected, [selected, zulu, alpha]),
    [alpha, zulu],
  );
});

test("excludes the selected movie", () => {
  const selected = { id: "a", title: "A", genre: "Drama" };

  assert.deepEqual(getSimilarMovies(selected, [selected]), []);
});

test("returns at most five recommendations", () => {
  const selected = { id: "a", title: "A", genre: "Drama" };
  const candidates = "bcdefg".split("").map((id) => ({
    id,
    title: id.toUpperCase(),
    genre: "Drama",
  }));

  assert.equal(getSimilarMovies(selected, [selected, ...candidates]).length, 5);
});

test("handles missing data", () => {
  assert.deepEqual(getSimilarMovies(null, []), []);
  assert.deepEqual(
    getSimilarMovies({ id: "a", title: "A" }, [{ id: "b", title: "B" }]),
    [],
  );
});

test("handles invalid movie lists", () => {
  assert.deepEqual(
    getSimilarMovies({ id: "a", title: "A" }, null),
    [],
  );
});
