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
          typeof review.text === "string",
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
    numericRating > 5
  ) {
    throw new TypeError("A movie ID and a whole-number rating from 1 to 5 are required.");
  }

  const reviews = readReviews(storage);
  const cleanText = String(text || "").trim().slice(0, 500);
  reviews[movieId] = { rating: numericRating, text: cleanText };
  storage.setItem(REVIEW_STORAGE_KEY, JSON.stringify(reviews));
}
