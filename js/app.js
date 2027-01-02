import { movies } from "./movies.js?v=7";
import { normalizeLanguage, translate } from "./i18n.js?v=2";
import {
  deleteReview,
  readReviews,
  saveReview,
} from "./review-store.js";
import { getSimilarMovies } from "./similar-movies.js";
import { parseDurationMinutes } from "./movie-duration.js";
import { getSwipeCandidates as selectSwipeCandidates } from "./swipe-session.js";
import { getAudienceScore } from "./audience-scores.js";

const feed = document.querySelector("#discover");
const languageSelect = document.querySelector("#language-select");
const feedStatus = document.querySelector("#feed-status");
const homeFeaturedGrid = document.querySelector("#home-featured-grid");
const homeAllGrid = document.querySelector("#home-all-grid");
const homeSearch = document.querySelector("#home-search");
const reviewDialog = document.querySelector("#review-dialog");
const reviewForm = document.querySelector("#review-form");
const reviewTitle = document.querySelector("#review-title");
const reviewText = document.querySelector("#review-text");
const closeReviewButton = document.querySelector("#close-review");
const deleteReviewButton = document.querySelector("#delete-review");
const communityReviewList = document.querySelector("#community-review-list");
const watchlistView = document.querySelector("#watchlist");
const watchlistGrid = document.querySelector("#watchlist-grid");
const watchlistCount = document.querySelector("#watchlist-count");
const swipeDeck = document.querySelector("#swipe-deck");
const skipMovieButton = document.querySelector("#skip-movie");
const saveMovieButton = document.querySelector("#save-movie");
const movieInfoDialog = document.querySelector("#movie-info-dialog");
const closeMovieInfoButton = document.querySelector("#close-movie-info");
const movieInfoTitle = document.querySelector("#movie-info-title");
const movieInfoPoster = document.querySelector("#movie-info-poster");
const movieInfoDescription = document.querySelector("#movie-info-description");
const movieInfoYear = document.querySelector("#movie-info-year");
const movieInfoGenres = document.querySelector("#movie-info-genres");
const movieInfoActors = document.querySelector("#movie-info-actors");
const movieInfoDuration = document.querySelector("#movie-info-duration");
const movieInfoSimilar = document.querySelector("#movie-info-similar");

const savedMovieIds = new Set(readSavedMovies());
const reviews = readReviews(localStorage);
let activeReviewMovie = null;
let language = normalizeLanguage(
  localStorage.getItem("cinescroll-language") || navigator.language,
);
let swipeQueue = [];
let swipeCard = null;
let dragState = null;
let swipeAnimating = false;
let activeInfoMovie = null;
const skippedMovieIds = new Set();

function readSavedMovies() {
  try {
    const storedMovies = JSON.parse(
      localStorage.getItem("cinescroll-watchlist") || "[]",
    );
    return Array.isArray(storedMovies) ? storedMovies : [];
  } catch {
    return [];
  }
}

function writeSavedMovies() {
  localStorage.setItem(
    "cinescroll-watchlist",
    JSON.stringify([...savedMovieIds]),
  );
}

function findMovieById(movieId) {
  return movies.find((movie) => movie.id === movieId);
}

function createHomeMovieCard(movie) {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "home-movie-card";
  card.style.setProperty("--glow", movie.color);
  card.setAttribute("aria-label", movie.title);

  const artwork = document.createElement("span");
  artwork.className = "home-movie-art";
  artwork.setAttribute("aria-hidden", "true");

  if (movie.poster) {
    const poster = document.createElement("img");
    poster.src = `${movie.poster}?v=2`;
    poster.alt = "";
    artwork.append(poster);

    const posterTitle = document.createElement("span");
    posterTitle.className = "home-poster-title";
    posterTitle.textContent = movie.title;
    artwork.append(posterTitle);
  } else {
    artwork.dataset.fallbackPoster = "true";
  }

  const details = document.createElement("span");
  details.className = "home-movie-details";

  const title = document.createElement("strong");
  title.textContent = movie.title;

  const meta = document.createElement("span");
  meta.textContent = `${movie.year} · ${movie.genre}`;

  details.append(title, meta);
  card.append(artwork, details);
  card.addEventListener("click", () => openMovieInformation(movie));
  return card;
}

function renderHomeMovies(query = "") {
  const normalizedQuery = query.trim().toLowerCase();
  const matchingMovies = movies.filter((movie) =>
    `${movie.title} ${movie.genre} ${movie.year}`
      .toLowerCase()
      .includes(normalizedQuery),
  );

  homeAllGrid.replaceChildren();
  homeFeaturedGrid.replaceChildren();

  if (matchingMovies.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "home-empty";
    emptyMessage.textContent = translate(language, "noSearchResults");
    homeAllGrid.append(emptyMessage);
    homeFeaturedGrid.hidden = true;
    return;
  }

  homeFeaturedGrid.hidden = false;
  matchingMovies.slice(0, 6).forEach((movie) => {
    homeFeaturedGrid.append(createHomeMovieCard(movie));
  });
  matchingMovies.forEach((movie) => {
    homeAllGrid.append(createHomeMovieCard(movie));
  });
}

function createInformationButton(movie) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "information-button";
  button.textContent = "ⓘ";
  button.setAttribute(
    "aria-label",
    translate(language, "movieInformation", { title: movie.title }),
  );
  button.addEventListener("pointerdown", (event) => event.stopPropagation());
  button.addEventListener("click", (event) => {
    event.stopPropagation();
    openMovieInformation(movie);
  });
  return button;
}

function createDiscoverFloatingButton(movie, labelKey, symbol) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "discover-action-button";
  button.textContent = symbol;
  button.setAttribute(
    "aria-label",
    translate(language, labelKey, { title: movie.title }),
  );
  return button;
}

function openSimilarMovies(movie) {
  openMovieInformation(movie);
  window.requestAnimationFrame(() => {
    document.querySelector("#similar-movies-title")?.scrollIntoView({
      block: "center",
      behavior: "smooth",
    });
  });
}

function formatDuration(runtime) {
  const minutes = parseDurationMinutes(runtime);
  if (minutes === null) {
    return translate(language, "informationUnavailable");
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;
  return hours > 0
    ? translate(language, "durationHoursMinutes", {
        hours,
        minutes: remainingMinutes,
      })
    : translate(language, "durationMinutes", { minutes });
}

function renderMovieInformation(movie) {
  movieInfoTitle.textContent = movie.title;
  movieInfoPoster.replaceChildren();

  if (movie.poster) {
    const poster = document.createElement("img");
    poster.src = movie.poster;
    poster.alt = movie.title;
    movieInfoPoster.append(poster);
  } else {
    const placeholder = document.createElement("span");
    placeholder.textContent = translate(language, "informationUnavailable");
    movieInfoPoster.append(placeholder);
  }

  movieInfoDescription.textContent =
    movie.description?.[language] ||
    translate(language, "informationUnavailable");
  movieInfoYear.textContent =
    movie.year?.toString() || translate(language, "informationUnavailable");
  movieInfoGenres.textContent =
    movie.genre || translate(language, "informationUnavailable");
  movieInfoActors.textContent =
    movie.actors?.join(", ") || translate(language, "informationUnavailable");
  movieInfoDuration.textContent = formatDuration(movie.runtime);

  movieInfoSimilar.replaceChildren();
  const similarMovies = getSimilarMovies(movie, movies);
  if (similarMovies.length === 0) {
    const item = document.createElement("li");
    item.textContent = translate(language, "informationUnavailable");
    movieInfoSimilar.append(item);
  } else {
    similarMovies.forEach((similarMovie) => {
      const item = document.createElement("li");
      const button = document.createElement("button");
      button.type = "button";
      button.className = "similar-movie-button";
      button.textContent = similarMovie.title;
      button.addEventListener("click", () => {
        activeInfoMovie = similarMovie;
        renderMovieInformation(similarMovie);
      });
      item.append(button);
      movieInfoSimilar.append(item);
    });
  }
}

function openMovieInformation(movie) {
  activeInfoMovie = movie;
  renderMovieInformation(movie);
  movieInfoDialog.showModal();
  closeMovieInfoButton.focus();
}

function closeMovieInformation() {
  movieInfoDialog.close();
  activeInfoMovie = null;
}

function getSwipeCandidates() {
  return selectSwipeCandidates(movies, savedMovieIds, skippedMovieIds);
}

function createSwipeCard(movie) {
  const card = document.createElement("article");
  card.className = "swipe-card";
  card.dataset.movieId = movie.id;
  card.style.setProperty("--glow", movie.color);
  card.setAttribute("aria-label", movie.title);

  const art = document.createElement("div");
  art.className = "swipe-card-art";
  art.setAttribute("aria-hidden", "true");

  if (movie.poster) {
    const poster = document.createElement("img");
    poster.src = `${movie.poster}?v=2`;
    poster.alt = "";
    art.append(poster);
  } else {
    art.textContent = movie.initials;
  }

  card.append(createInformationButton(movie));

  const title = document.createElement("h2");
  title.textContent = movie.title;

  const meta = document.createElement("p");
  meta.textContent = `${movie.year} · ${movie.genre} · ${movie.runtime}`;

  card.append(art, title, meta);
  return card;
}

function renderNextSwipeCard() {
  swipeDeck.replaceChildren();
  swipeCard = null;

  if (swipeQueue.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "swipe-empty";
    emptyMessage.textContent = translate(language, "noMoreMovies");
    swipeDeck.append(emptyMessage);
    skipMovieButton.disabled = true;
    saveMovieButton.disabled = true;
    return;
  }

  skipMovieButton.disabled = false;
  saveMovieButton.disabled = false;
  swipeCard = createSwipeCard(swipeQueue[0]);
  swipeDeck.append(swipeCard);
  attachSwipePointerEvents(swipeCard);
}

function resetSwipeQueue() {
  if (swipeAnimating) {
    return;
  }

  swipeQueue = getSwipeCandidates();
  renderNextSwipeCard();
}

function animateSwipe(direction) {
  if (!swipeCard || swipeAnimating) {
    return;
  }

  swipeAnimating = true;
  skipMovieButton.disabled = true;
  saveMovieButton.disabled = true;
  const exitingCard = swipeCard;
  const movie = swipeQueue.shift();
  const horizontalOffset = direction === "right" ? 120 : -120;

  exitingCard.classList.add("is-exiting");
  exitingCard.style.setProperty("--swipe-x", `${horizontalOffset}%`);

  window.setTimeout(() => {
    if (direction === "right") {
      savedMovieIds.add(movie.id);
      writeSavedMovies();
      updateSavedButtons();
      renderWatchlist();
      showStatus(translate(language, "swipeSaved", { title: movie.title }));
    } else {
      skippedMovieIds.add(movie.id);
      showStatus(translate(language, "swipeSkipped", { title: movie.title }));
    }

    renderNextSwipeCard();
    swipeAnimating = false;
  }, 220);
}

function attachSwipePointerEvents(card) {
  card.addEventListener("pointerdown", (event) => {
    if (event.button !== 0) {
      return;
    }

    dragState = {
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
    };
    card.setPointerCapture(event.pointerId);
  });

  card.addEventListener("pointermove", (event) => {
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - dragState.startX;
    const deltaY = event.clientY - dragState.startY;

    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      card.style.setProperty("--drag-x", `${deltaX}px`);
      card.style.setProperty("--drag-rotate", `${deltaX / 18}deg`);
    }
  });

  card.addEventListener("pointerup", (event) => {
    if (!dragState || dragState.pointerId !== event.pointerId) {
      return;
    }

    const deltaX = event.clientX - dragState.startX;
    dragState = null;

    if (Math.abs(deltaX) > 90) {
      animateSwipe(deltaX > 0 ? "right" : "left");
    } else {
      card.style.removeProperty("--drag-x");
      card.style.removeProperty("--drag-rotate");
    }
  });

  card.addEventListener("pointercancel", () => {
    dragState = null;
    card.style.removeProperty("--drag-x");
    card.style.removeProperty("--drag-rotate");
  });
}

function renderWatchlist() {
  watchlistGrid.replaceChildren();
  const savedMovies = movies.filter((movie) => savedMovieIds.has(movie.id));

  watchlistCount.textContent = translate(language, "watchlistCount", {
    count: savedMovies.length,
  });

  if (savedMovies.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "watchlist-empty";
    emptyMessage.textContent = translate(language, "watchlistEmpty");
    watchlistGrid.append(emptyMessage);
    return;
  }

  savedMovies.forEach((movie) => {
    const card = document.createElement("article");
    card.className = "watchlist-card";
    card.style.setProperty("--glow", movie.color);

    const art = document.createElement("div");
    art.className = "watchlist-art";
    art.setAttribute("aria-hidden", "true");

    if (movie.poster) {
      const poster = document.createElement("img");
      poster.src = `${movie.poster}?v=2`;
      poster.alt = "";
      art.append(poster);
    } else {
      art.textContent = movie.initials;
    }

    const title = document.createElement("h2");
    title.textContent = movie.title;

    const meta = document.createElement("p");
    meta.textContent = `${movie.year} · ${movie.runtime}`;

    const removeButton = document.createElement("button");
    removeButton.type = "button";
    removeButton.className = "watchlist-remove";
    removeButton.textContent = "×";
    removeButton.setAttribute(
      "aria-label",
      translate(language, "removeFromWatchlist", { title: movie.title }),
    );
    removeButton.addEventListener("click", () => {
      savedMovieIds.delete(movie.id);
      writeSavedMovies();
      updateSavedButtons();
      renderWatchlist();
    });

    card.append(art, title, meta, createInformationButton(movie), removeButton);
    watchlistGrid.append(card);
  });
}

function createCard(movie, index) {
  const card = document.createElement("article");
  card.className = "movie-card movie-slide";
  card.dataset.movieId = movie.id;
  card.style.setProperty("--glow", movie.color);
  card.setAttribute("aria-label", movie.title);

  const art = document.createElement("div");
  art.className = "movie-art";
  art.setAttribute("aria-hidden", movie.clip ? "false" : "true");
  const initials = document.createElement("span");
  initials.textContent = movie.initials;
  art.append(initials);

  function showVideoFallback() {
    art.querySelectorAll(".movie-clip, .video-play-button, .clip-credit")
      .forEach((element) => element.remove());
    art.replaceChildren(initials);
  }

  if (movie.clip) {
    const video = document.createElement("video");
    video.className = "movie-clip";
    video.src = movie.clip.src;
    video.poster = "";
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.controls = false;
    video.setAttribute("aria-label", movie.clip.title);
    art.replaceChildren(video);

    const credit = document.createElement("a");
    credit.className = "clip-credit";
    credit.dataset.clipCredit = movie.id;
    credit.href = movie.clip.sourceUrl || movie.clip.licenseUrl;
    credit.target = "_blank";
    credit.rel="noreferrer";
    credit.textContent = translate(language, "clipCredit", {
      title: movie.clip.title,
      credit: movie.clip.credit,
      license: movie.clip.license,
    });
    art.append(credit);

    const playButton = document.createElement("button");
    playButton.type = "button";
    playButton.className = "video-play-button";
    playButton.setAttribute("aria-label", translate(language, "pauseVideo"));
    playButton.textContent = "Ⅱ";
    playButton.addEventListener("click", () => {
      if (video.paused) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
    video.addEventListener("error", showVideoFallback);
    video.addEventListener("play", () => {
      playButton.textContent = "Ⅱ";
      playButton.setAttribute("aria-label", translate(language, "pauseVideo"));
    });
    video.addEventListener("pause", () => {
      playButton.textContent = "▶";
      playButton.setAttribute("aria-label", translate(language, "playVideo"));
    });
    art.append(playButton);
  } else {
    card.dataset.fallback = "cinematic-background";
  }

  const overlay = document.createElement("div");
  overlay.className = "movie-overlay";

  const content = document.createElement("div");
  content.className = "movie-content";

  const meta = document.createElement("p");
  meta.className = "movie-meta";

  [movie.year, movie.genre, movie.runtime].forEach((value) => {
    const detail = document.createElement("span");
    detail.textContent = value;
    meta.append(detail);
  });

  const title = document.createElement("h1");
  title.className = "movie-title";
  title.textContent = movie.title;

  const description = document.createElement("p");
  description.className = "movie-description";
  description.dataset.description = movie.id;

  const actions = document.createElement("div");
  actions.className = "movie-actions";

  const saveButton = document.createElement("button");
  saveButton.className = "action-button";
  saveButton.type = "button";
  saveButton.dataset.saveMovie = movie.id;
  saveButton.innerHTML = `
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 4h12v16l-6-4-6 4V4Z"></path>
    </svg>
  `;
  saveButton.addEventListener("click", () => toggleSavedMovie(movie));

  const reviewButton = document.createElement("button");
  reviewButton.className = "review-button";
  reviewButton.type = "button";
  reviewButton.dataset.reviewMovie = movie.id;
  reviewButton.textContent = translate(language, "rateAndReview");
  reviewButton.addEventListener("click", () => openReview(movie));

  const audienceScore = document.createElement("span");
  audienceScore.className = "audience-score";
  audienceScore.dataset.audienceScore = movie.id;
  const score = getAudienceScore(movie.id);
  audienceScore.textContent = score === null
    ? translate(language, "notRated")
    : `${translate(language, "demoAudienceScore")} ${score}%`;

  const ratingSummary = document.createElement("span");
  ratingSummary.className = "rating-summary";
  ratingSummary.dataset.ratingSummary = movie.id;

  actions.append(saveButton, reviewButton, audienceScore);
  content.append(meta, title, description, actions);
  content.append(ratingSummary);

  const position = document.createElement("span");
  position.className = "movie-index";
  position.textContent = translate(language, "moviePosition", {
    current: index + 1,
    total: movies.length,
  });

  card.append(art, content, position);

  const floatingActions = document.createElement("div");
  floatingActions.className = "discover-floating-actions";

  const informationButton = createDiscoverFloatingButton(
    movie,
    "movieInformation",
    "ⓘ",
  );
  informationButton.addEventListener("click", () => openMovieInformation(movie));

  const saveActionButton = createDiscoverFloatingButton(
    movie,
    "saveMovie",
    "♥",
  );
  saveActionButton.addEventListener("click", () => toggleSavedMovie(movie));

  const similarButton = createDiscoverFloatingButton(
    movie,
    "showSimilarMovies",
    "≋",
  );
  similarButton.addEventListener("click", () => openSimilarMovies(movie));

  floatingActions.append(
    informationButton,
    saveActionButton,
    similarButton,
  );
  card.append(overlay, floatingActions);
  return card;
}

const feedClipObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      const video = entry.target.querySelector(".movie-clip");
      if (!video) {
        return;
      }

      if (entry.isIntersecting) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  },
  { threshold: 0.65 },
);

function toggleSavedMovie(movie) {
  const wasSaved = savedMovieIds.has(movie.id);

  if (wasSaved) {
    savedMovieIds.delete(movie.id);
  } else {
    savedMovieIds.add(movie.id);
  }

  writeSavedMovies();
  updateSavedButtons();
  renderWatchlist();
  showStatus(
    translate(
      language,
      wasSaved ? "removedMovie" : "savedMovie",
      { title: movie.title },
    ),
  );
}

function updateSavedButtons() {
  feed.querySelectorAll("[data-save-movie]").forEach((button) => {
    const movie = findMovieById(button.dataset.saveMovie);
    const isSaved = savedMovieIds.has(movie.id);

    button.classList.toggle("is-saved", isSaved);
    button.setAttribute(
      "aria-label",
      translate(
        language,
        isSaved ? "removeMovie" : "saveMovie",
        { title: movie.title },
      ),
    );
  });
}

function updateReviewUi() {
  feed.querySelectorAll("[data-review-movie]").forEach((button) => {
    const movie = findMovieById(button.dataset.reviewMovie);
    button.textContent = translate(language, "rateAndReview");
    button.setAttribute(
      "aria-label",
      translate(language, "reviewFor", { title: movie.title }),
    );
  });

  feed.querySelectorAll("[data-rating-summary]").forEach((summary) => {
    const review = reviews[summary.dataset.ratingSummary];
    summary.textContent = review
      ? `★ ${translate(language, "ratingValue", { rating: review.rating })}`
      : "";
  });
}

function updateAudienceScores() {
  feed.querySelectorAll("[data-audience-score]").forEach((badge) => {
    const score = getAudienceScore(badge.dataset.audienceScore);
    badge.textContent = score === null
      ? translate(language, "notRated")
      : `${translate(language, "demoAudienceScore")} ${score}%`;
  });
}

function openReview(movie) {
  activeReviewMovie = movie;
  const existingReview = reviews[movie.id];

  reviewTitle.textContent = translate(language, "reviewFor", {
    title: movie.title,
  });
  reviewText.value = existingReview?.text || "";

  reviewForm.querySelectorAll('input[name="rating"]').forEach((radio) => {
    radio.checked = Number(radio.value) === existingReview?.rating;
  });

  deleteReviewButton.hidden = !existingReview;

  renderCommunityReviews(movie);
  reviewDialog.showModal();
  reviewDialog.querySelector(
    existingReview ? `#rating-${existingReview.rating}` : "#rating-1",
  ).focus();
}

function renderCommunityReviews(movie) {
  communityReviewList.replaceChildren();

  movie.communityReviews.forEach((communityReview) => {
    const article = document.createElement("article");
    article.className = "community-review";

    const heading = document.createElement("h4");
    heading.textContent = `${communityReview.name} · ${"★".repeat(
      communityReview.rating,
    )}`;

    const text = document.createElement("p");
    text.textContent = communityReview.text[language];

    article.append(heading, text);
    communityReviewList.append(article);
  });
}

function closeReview() {
  reviewDialog.close();
  activeReviewMovie = null;
}

reviewForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const rating = new FormData(reviewForm).get("rating");

  saveReview(localStorage, activeReviewMovie.id, rating, reviewText.value);
  reviews[activeReviewMovie.id] = {
    rating: Number(rating),
    text: reviewText.value.trim(),
  };

  updateReviewUi();
  showStatus(
    translate(language, "reviewSaved", {
      title: activeReviewMovie.title,
    }),
  );
  closeReview();
});

deleteReviewButton.addEventListener("click", () => {
  if (!activeReviewMovie) {
    return;
  }

  deleteReview(localStorage, activeReviewMovie.id);
  delete reviews[activeReviewMovie.id];
  updateReviewUi();
  showStatus(
    translate(language, "reviewDeleted", {
      title: activeReviewMovie.title,
    }),
  );
  closeReview();
});

reviewDialog.addEventListener("close", () => {
  deleteReviewButton.hidden = true;
});

closeReviewButton.addEventListener("click", closeReview);

reviewDialog.addEventListener("click", (event) => {
  if (event.target === reviewDialog) {
    closeReview();
  }
});

closeMovieInfoButton.addEventListener("click", closeMovieInformation);

movieInfoDialog.addEventListener("close", () => {
  activeInfoMovie = null;
});

movieInfoDialog.addEventListener("click", (event) => {
  if (event.target === movieInfoDialog) {
    closeMovieInformation();
  }
});

function showStatus(message) {
  feedStatus.textContent = message;
  feedStatus.classList.add("is-visible");
  window.clearTimeout(showStatus.timeout);
  showStatus.timeout = window.setTimeout(() => {
    feedStatus.classList.remove("is-visible");
  }, 1800);
}

function applyLanguage() {
  document.documentElement.lang = language;
  languageSelect.value = language;

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    element.textContent = translate(language, element.dataset.i18n);
  });

  document.querySelectorAll("[data-i18n-aria]").forEach((element) => {
    element.setAttribute(
      "aria-label",
      translate(language, element.dataset.i18nAria),
    );
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    element.placeholder = translate(
      language,
      element.dataset.i18nPlaceholder,
    );
  });

  document.querySelectorAll(".rating-field label").forEach((label) => {
    const value = Number(label.htmlFor.replace("rating-", ""));
    label.setAttribute(
      "aria-label",
      translate(language, value === 1 ? "oneStar" : "stars", {
        count: value,
      }),
    );
  });

  if (activeReviewMovie) {
    reviewTitle.textContent = translate(language, "reviewFor", {
      title: activeReviewMovie.title,
    });
    renderCommunityReviews(activeReviewMovie);
  }

  if (activeInfoMovie) {
    renderMovieInformation(activeInfoMovie);
  }

  feed.setAttribute(
    "aria-label",
    translate(language, "discoverLabel"),
  );

  feed.querySelectorAll("[data-description]").forEach((element) => {
    const movie = movies.find(
      (candidate) => candidate.id === element.dataset.description,
    );
    element.textContent = movie.description[language];
  });

  feed.querySelectorAll("[data-clip-credit]").forEach((element) => {
    const movie = movies.find(
      (candidate) => candidate.id === element.dataset.clipCredit,
    );
    element.textContent = translate(language, "clipCredit", {
      title: movie.clip.title,
      credit: movie.clip.credit,
      license: movie.clip.license,
    });
  });

  feed.querySelectorAll(".movie-index").forEach((element, index) => {
    element.textContent = translate(language, "moviePosition", {
      current: index + 1,
      total: movies.length,
    });
  });

  updateSavedButtons();
  updateReviewUi();
  updateAudienceScores();
  renderWatchlist();
  renderHomeMovies(homeSearch.value);
  document.querySelectorAll("[data-i18n]").forEach((element) => {
    if (element.dataset.i18n === "swipeInstructions") {
      element.textContent = translate(language, "swipeInstructions");
    }
  });
  resetSwipeQueue();
}

languageSelect.addEventListener("change", (event) => {
  if (swipeAnimating) {
    event.target.value = language;
    return;
  }

  language = normalizeLanguage(event.target.value);
  localStorage.setItem("cinescroll-language", language);
  applyLanguage();
});

homeSearch.addEventListener("input", (event) => {
  renderHomeMovies(event.target.value);
});

document.querySelectorAll("[data-view-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    event.preventDefault();
    const targetView = link.dataset.viewLink;

    if (swipeAnimating) {
      return;
    }

    document.querySelectorAll(".app-view").forEach((view) => {
      view.hidden = view.id !== targetView;
    });

    document.querySelectorAll("[data-view-link]").forEach((viewLink) => {
      viewLink.classList.toggle(
        "is-active",
        viewLink.dataset.viewLink === targetView,
      );
    });

    if (targetView === "swipe") {
      resetSwipeQueue();
    }
  });
});

skipMovieButton.addEventListener("click", () => animateSwipe("left"));
saveMovieButton.addEventListener("click", () => animateSwipe("right"));

movies.forEach((movie, index) => {
  const card = createCard(movie, index);
  feed.append(card);
  feedClipObserver.observe(card);
});

applyLanguage();
renderHomeMovies();
