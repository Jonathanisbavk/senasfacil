import { alphabet, signDictionary, type SignEntry, type SignLanguage } from "./signDictionary";

export type RepresentationType = "expression" | "vocabulary" | "fingerspelling" | "mixed" | "none";

export interface TranslationResult {
  original: string;
  language: SignLanguage;
  representation: RepresentationType;
  sequence: SignEntry[];
  /** Letters or characters without an available resource, in order. */
  unavailable: string[];
}

export const BASE_IMAGE_MS = 1200;
export const WORD_PAUSE_MS = 400;

/** Uppercase, collapse spaces, strip accents from vowels but keep Ñ. */
export function normalizeText(text: string): string {
  return (
    text
      .toLocaleUpperCase("es")
      .replace(/Ñ/g, "\u0000")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      // eslint-disable-next-line no-control-regex -- \u0000 is a placeholder that protects Ñ from NFD
      .replace(/\u0000/g, "Ñ")
      .replace(/\s+/g, " ")
      .trim()
  );
}

function words(text: string): string[] {
  return normalizeText(text)
    .split(/[\s.,;:!?¡¿"'()\-–—]+/)
    .filter(Boolean);
}

function isPlayable(entry: SignEntry) {
  return (
    entry.verification === "verified" &&
    Boolean(entry.mediaUrl.trim() && entry.source.url.trim() && entry.source.name.trim())
  );
}

/**
 * Converts Spanish text into an ordered visual sequence: complete phrase first, then the
 * longest verified multi-word expressions, then word signs and finally LSP fingerspelling.
 */
export function textToSignSequence(
  text: string,
  dictionary: SignEntry[] = signDictionary,
  language: SignLanguage = "LSP",
): TranslationResult {
  const original = text.trim();
  const tokens = words(original);
  if (!tokens.length)
    return { original, language, representation: "none", sequence: [], unavailable: [] };

  const lookup = new Map<string, SignEntry>();
  for (const entry of dictionary) {
    if (entry.language !== language || !isPlayable(entry)) continue;
    for (const alias of [entry.expression, ...(entry.aliases ?? [])])
      lookup.set(words(alias).join(" "), entry);
  }
  const maxLen = Math.max(1, ...[...lookup.keys()].map((key) => key.split(" ").length));

  const sequence: SignEntry[] = [];
  const unavailable: string[] = [];
  let usedSigns = false;
  let usedLetters = false;
  const push = (entry: SignEntry, extra: Partial<SignEntry>) => {
    sequence.push({
      ...entry,
      ...extra,
      id: `${sequence.length}-${entry.id}`,
      index: sequence.length,
      durationMs: entry.durationMs ?? BASE_IMAGE_MS,
    });
  };

  let i = 0;
  while (i < tokens.length) {
    let matched = false;
    for (let len = Math.min(maxLen, tokens.length - i); len >= 1; len--) {
      const key = tokens.slice(i, i + len).join(" ");
      const entry = lookup.get(key);
      if (entry) {
        push(entry, {
          word: key,
          type: entry.type ?? (len === tokens.length ? "expression" : "vocabulary"),
        });
        usedSigns = true;
        i += len;
        matched = true;
        break;
      }
    }
    if (!matched) {
      const word = tokens[i] ?? "";
      for (const char of word) {
        const letter = alphabet[char];
        if (letter) {
          push(letter, { word });
          usedLetters = true;
        } else unavailable.push(char);
      }
      i += 1;
    }
    const last = sequence[sequence.length - 1];
    if (last && i < tokens.length) last.pauseAfterMs = WORD_PAUSE_MS;
  }

  const representation: RepresentationType = !sequence.length
    ? "none"
    : usedSigns && usedLetters
      ? "mixed"
      : usedLetters
        ? "fingerspelling"
        : sequence.length === 1 && sequence[0]?.type === "expression"
          ? "expression"
          : "vocabulary";
  return { original, language, representation, sequence, unavailable: [...new Set(unavailable)] };
}

/** Back-compat alias. */
export const translateText = (
  text: string,
  _language: SignLanguage = "LSP",
  dictionary: SignEntry[] = signDictionary,
) => textToSignSequence(text, dictionary);
