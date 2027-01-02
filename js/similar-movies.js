function normalizeValues(value) {
  const values = Array.isArray(value)
    ? value
    : value === null || value === undefined
      ? []
      : [value];

  return values
    .filter((item) => typeof item === "string")
    .map((item) => item.trim().toLowerCase())
    .filter(Boolean);
}

function countSharedValues(selectedValues, candidateValues) {
  const selectedSet = new Set(selectedValues);
  return candidateValues.filter((value) => selectedSet.has(value)).length;
}

export function getSimilarMovies(selectedMovie, movieList = []) {
  if (!selectedMovie || !Array.isArray(movieList)) {
    return [];
  }

  const selectedGenres = normalizeValues(selectedMovie.genre);
  const selectedThemes = normalizeValues(selectedMovie.plotThemes);
  const selectedActors = normalizeValues(selectedMovie.actors);
  const selectedId = selectedMovie.id;

  return movieList
    .filter((candidate) => {
      if (!candidate) {
        return false;
      }

      if (selectedId !== undefined) {
        return candidate.id !== selectedId;
      }

      return candidate !== selectedMovie;
    })
    .map((candidate) => {
      const sharedGenres = countSharedValues(
        selectedGenres,
        normalizeValues(candidate.genre),
      );
      const sharedThemes = countSharedValues(
        selectedThemes,
        normalizeValues(candidate.plotThemes),
      );
      const sharedActors = countSharedValues(
        selectedActors,
        normalizeValues(candidate.actors),
      );
      const score =
        sharedGenres * 3 +
        sharedThemes * 5 +
        sharedActors * 2;

      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((left, right) => {
      const scoreDifference = right.score - left.score;
      if (scoreDifference !== 0) {
        return scoreDifference;
      }

      return String(left.candidate.title || "").localeCompare(
        String(right.candidate.title || ""),
      );
    })
    .slice(0, 5)
    .map(({ candidate }) => candidate);
}
