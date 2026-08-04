import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import moods from "../../app/mock/moods.json";
import { MOOD_KEYS } from "../../app/utils/moods";
import en from "../../i18n/locales/en.json";
import pt from "../../i18n/locales/pt.json";

describe("mood keys", () => {
  it("moods.json stays in sync with MOOD_KEYS (same keys, same order)", () => {
    expect(moods.map((m) => m.key)).toEqual([...MOOD_KEYS]);
  });

  it("every mood has non-empty tags in both languages", () => {
    for (const m of moods) {
      expect(m.tags.length, `${m.key}.tags`).toBeGreaterThan(0);
      expect(m.tagsPt.length, `${m.key}.tagsPt`).toBeGreaterThan(0);
      expect(m.tags.length, `${m.key} tags/tagsPt length mismatch`).toBe(m.tagsPt.length);
    }
  });
});

describe("mood i18n", () => {
  const locales = { pt, en } as const;

  it.each(Object.keys(locales))("%s.json has label, Name and Text for every mood", (loc) => {
    const mood = locales[loc as keyof typeof locales].mood as Record<string, string>;
    for (const key of MOOD_KEYS) {
      expect(mood[key], `mood.${key}`).toBeTruthy();
      expect(mood[`${key}Name`], `mood.${key}Name`).toBeTruthy();
      expect(mood[`${key}Text`], `mood.${key}Text`).toBeTruthy();
    }
  });
});

describe("moods.css", () => {
  const css = readFileSync(new URL("../../app/assets/css/moods.css", import.meta.url), "utf-8");

  it("defines a [data-mood] block for every mood key", () => {
    for (const key of MOOD_KEYS) {
      expect(css, `bloco [data-mood='${key}']`).toContain(`[data-mood='${key}'] {`);
    }
  });

  it("every mood block defines the full --m-* contract", () => {
    const contract = [
      "--m-font",
      "--m-font-display",
      "--m-ink",
      "--m-ink-soft",
      "--m-line",
      "--m-glow",
      "--m-link",
      "--m-surface",
      "--m-surface-img",
      "--m-border",
      "--m-radius",
      "--m-shadow",
      "--m-backdrop",
      "--m-scene-bg",
      "--m-btn-bg",
      "--m-btn-ink",
      "--m-btn-border",
      "--m-btn-radius",
      "--m-btn-shadow",
      "--m-input-bg",
      "--m-input-border",
      "--m-input-radius",
      "--m-input-shadow",
      "--m-badge-bg",
      "--m-badge-ink",
      "--m-badge-border",
      "--m-badge-radius",
      "--m-badge-shadow",
    ];
    for (const key of MOOD_KEYS) {
      // captures only the mood's base block (no dark/@supports variants)
      const match = css.match(new RegExp(`^\\[data-mood='${key}'\\] \\{([^}]*)\\}`, "m"));
      expect(match, `bloco [data-mood='${key}']`).toBeTruthy();
      const block = match![1]!;
      for (const token of contract) {
        expect(block, `${key}: ${token}`).toMatch(new RegExp(`${token}:`));
      }
    }
  });
});
