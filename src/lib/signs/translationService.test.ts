import { describe, expect, it } from "vitest";
import { existsSync, statSync } from "node:fs";
import { resolve } from "node:path";
import { normalizeText, textToSignSequence, WORD_PAUSE_MS } from "./translationService";
import { alphabet, ALPHABET_LETTERS, type SignEntry } from "./signDictionary";

const letters = (text: string, dict?: SignEntry[]) =>
  textToSignSequence(text, dict)
    .sequence.map((s) => s.expression)
    .join("");

describe("alphabet resources", () => {
  it("ships one real image per available letter", () => {
    expect(ALPHABET_LETTERS).toHaveLength(24);
    for (const l of ALPHABET_LETTERS) {
      const file = resolve("public", alphabet[l]!.mediaUrl.slice(1));
      expect(existsSync(file), file).toBe(true);
      expect(statSync(file).size).toBeGreaterThan(500);
    }
  });
});

describe("textToSignSequence", () => {
  it("normalizes accents but keeps Ñ", () =>
    expect(normalizeText("  perú   año ")).toBe("PERU AÑO"));
  it("spells HOLA", () => {
    const r = textToSignSequence("hola");
    expect(letters("hola")).toBe("HOLA");
    expect(r.representation).toBe("fingerspelling");
    expect(r.sequence[0]?.mediaUrl).toBe("/signs/alphabet/h.webp");
  });
  it("spells CASA with unique ids", () => {
    const r = textToSignSequence("CASA");
    expect(letters("CASA")).toBe("CASA");
    expect(new Set(r.sequence.map((s) => s.id)).size).toBe(4);
  });
  it("orders HOLA CASA with a pause between words", () => {
    const r = textToSignSequence("HOLA CASA");
    expect(letters("HOLA CASA")).toBe("HOLACASA");
    expect(r.sequence[3]?.pauseAfterMs).toBe(WORD_PAUSE_MS);
    expect(r.sequence[7]?.pauseAfterMs).toBeUndefined();
  });
  it("reports missing letters without blocking the rest", () => {
    const r = textToSignSequence("Zapato, jamón!");
    expect(letters("Zapato, jamón!")).toBe("APATOAMON");
    expect(r.unavailable).toEqual(["Z", "J"]);
  });
  it("handles empty input", () => expect(textToSignSequence("  ").representation).toBe("none"));
  it("prefers verified vocabulary over spelling, longest first", () => {
    const base = {
      language: "LSP" as const,
      mediaUrl: "/v.mp4",
      kind: "video" as const,
      source: { name: "s", url: "https://x" },
      verification: "verified" as const,
    };
    const dict: SignEntry[] = [
      { ...base, id: "bd", expression: "Buenos días" },
      { ...base, id: "b", expression: "Buenos" },
      { ...base, id: "p", expression: "Pendiente", verification: "pending" },
    ];
    const r = textToSignSequence("buenos dias casa", dict);
    expect(r.sequence.map((s) => s.expression)).toEqual(["Buenos días", "C", "A", "S", "A"]);
    expect(r.representation).toBe("mixed");
    expect(letters("pendiente", dict)).toBe("PENDIENTE");
  });
});
