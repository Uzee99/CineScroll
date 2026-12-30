import test from "node:test";
import assert from "node:assert/strict";

import {
  normalizeLanguage,
  translate,
  translations,
} from "../js/i18n.js";

test("normalizes supported browser language codes", () => {
  assert.equal(normalizeLanguage("nl-BE"), "nl");
  assert.equal(normalizeLanguage("fr-FR"), "fr");
  assert.equal(normalizeLanguage("de-DE"), "en");
});

test("translates values and replaces placeholders", () => {
  assert.equal(
    translate("nl", "moviePosition", { current: 2, total: 3 }),
    "Film 2 van 3",
  );
  assert.equal(
    translate("fr", "savedMovie", { title: "Arrival" }),
    "Arrival ajouté",
  );
});

test("keeps the same translation keys in every language", () => {
  const englishKeys = Object.keys(translations.en).sort();

  for (const language of Object.keys(translations)) {
    assert.deepEqual(Object.keys(translations[language]).sort(), englishKeys);
  }
});
