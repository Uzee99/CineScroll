export const REVIEW_STORAGE_KEY = "cinescroll-reviews";

export function readReviews(storage) {
  try {
    const reviews = JSON.parse(
      storage.getItem(REVIEW_STORAGE_KEY) || "{}",
    );

    if (!reviews || Array.isArray(reviews) || typeof reviews !== "object") {
      return {};
    }

    return Object.fromEntries(
      Object.entries(reviews).filter(
        ([, review]) =>
          review &&
          Number.isInteger(review.rating) &&
          review.rating >= 1 &&
          review.rating <= 5 &&
          typeof review.text === "string" &&
          review.text.length <= 500,
      ),
    );
  } catch {
    return {};
  }
}

export function saveReview(storage, movieId, rating, text) {
  const numericRating = Number(rating);

  if (
    !movieId ||
    !Number.isInteger(numericRating) ||
    numericRating < 1 ||
    numericRating > 5 ||
    typeof text !== "string" ||
    text.trim().length > 500
  ) {
    throw new TypeError(
      "A valid movie ID, rating from 1 to 5, and text up to 500 characters are required.",
    );
  }

  const cleanText = text.trim();
  const reviews = readReviews(storage);
  reviews[movieId] = { rating: numericRating, text: cleanText };
  storage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews));
}

export function deleteReview(storage, movieId) {
  if (!movieId) {
    throw new TypeError("A movie ID is required.");
  }

  const reviews = readReviews(storage);
  delete reviews[movieId];
  storage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews));
}
