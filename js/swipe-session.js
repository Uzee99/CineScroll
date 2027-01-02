export function getSwipeCandidates(movies, savedMovieIds, skippedMovieIds) {
  return movies.filter(
    (movie) =>
      !savedMovieIds.has(movie.id) && !skippedMovieIds.has(movie.id),
  );
}
