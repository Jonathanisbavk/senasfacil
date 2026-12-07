export type SignLanguage = "LSP";
export type MediaKind = "image" | "video";
/** expression: complete phrase; vocabulary: a word sign; letter: manual alphabet (fingerspelling). */
export type SignItemType = "expression" | "vocabulary" | "letter";

export interface SignEntry {
  id: string;
  language: SignLanguage;
  expression: string;
  aliases?: string[];
  type?: SignItemType;
  /** Images advance on a timer; videos play until they end. Defaults to image. */
  kind?: MediaKind;
  mediaUrl: string;
  /** Display time for images, in milliseconds. Defaults to 1200. */
  durationMs?: number;
  /** Extra pause after this item (e.g. between words). */
  pauseAfterMs?: number;
  alt?: string;
  source: { name: string; url: string };
  license?: string;
  /** Only 'verified' entries play. */
  verification: "verified" | "pending";
  /** Original word this item belongs to, for fingerspelled letters. */
  word?: string;
  /** Position in the playback sequence. */
  index?: number;
}

export const ALPHABET_SOURCE = {
  name: "Static Hand Gestures of the Peruvian Sign Language Alphabet (Expo99)",
  url: "https://github.com/Expo99/Static-Hand-Gestures-of-the-Peruvian-Sign-Language-Alphabet",
};
export const ALPHABET_LICENSE = "CC BY-SA 4.0";
/** Label used when the whole manual alphabet is loaded for practice. */
export const ALPHABET_TITLE = "Alfabeto manual LSP";

/** The 24 static LSP letters present in the source. J, Ñ and Z require movement and are not included. */
export const ALPHABET_LETTERS = "ABCDEFGHIKLMNOPQRSTUVWXY".split("");
export const MISSING_LETTERS = ["J", "Ñ", "Z"];

export const alphabet: Record<string, SignEntry> = Object.fromEntries(
  ALPHABET_LETTERS.map((letter) => [
    letter,
    {
      id: `letter-${letter}`,
      language: "LSP",
      expression: letter,
      type: "letter",
      kind: "image",
      mediaUrl: `/signs/alphabet/${letter.toLowerCase()}.webp`,
      alt: `Configuración manual de la letra ${letter} en Lengua de Señas Peruana`,
      source: ALPHABET_SOURCE,
      license: ALPHABET_LICENSE,
      verification: "verified",
    } satisfies SignEntry,
  ]),
);

// Vocabulary/expression signs: intentionally empty until a sign's meaning and license are verified.
export const signDictionary: SignEntry[] = [];
export const suggestedExpressions = ["HOLA", "CASA", "HOLA CASA", "PERÚ"];
