export const audienceScores = {
  nosferatu: 82,
  "his-girl-friday": 91,
  "the-general": 94,
  "the-cabinet-of-dr-caligari": 86,
  "sherlock-jr": 93,
  charade: 89,
  "the-little-shop-of-horrors": 78,
  "a-trip-to-the-moon": 88,
  "plan-9-from-outer-space": 67,
  "night-of-the-living-dead": 92,
  sintel: 87,
  "past-lives": 96,
  arrival: 95,
  parasite: 97,
};

export function isValidAudienceScore(score) {
  return Number.isInteger(score) && score >= 0 && score <= 100;
}

export function getAudienceScore(movieId) {
  const score = audienceScores[movieId];

  if (!isValidAudienceScore(score)) {
    return null;
  }

  return score;
}
