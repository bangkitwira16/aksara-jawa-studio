import type { Vowel } from "./alphabet.js";

/**
 * Tokenizer for Latin-script Javanese.
 *
 * It turns text into consonant and vowel letters plus the things between
 * words (spaces, punctuation, numbers). Digraphs (dh, th, ny, ng, kh, dz, gh)
 * are read as one consonant, longest match first.
 */

export type LatinToken =
  | { kind: "cons"; value: string; src: string }
  | { kind: "vowel"; value: Vowel; src: string }
  | { kind: "space"; src: string }
  | { kind: "punct"; value: string; src: string }
  | { kind: "number"; value: string; src: string }
  | { kind: "other"; src: string };

export type PlainE = "pepet" | "taling";

const DIGRAPHS = ["kh", "dz", "gh", "dh", "th", "ny", "ng"];
const SINGLE_CONSONANTS = new Set("bcdfghjklmnpqrstvwxyz".split(""));

/** Map one lower-case Latin vowel letter to the vowel it stands for. */
function readVowel(ch: string, plainE: PlainE): Vowel | null {
  switch (ch) {
    case "a":
      return "a";
    case "i":
      return "i";
    case "u":
      return "u";
    case "o":
      return "o";
    case "é":
    case "è":
      return "é";
    case "ê":
    case "ě":
    case "ə":
      return "ê";
    case "e":
      return plainE === "pepet" ? "ê" : "é";
    default:
      return null;
  }
}

export function tokenizeLatin(input: string, plainE: PlainE = "pepet"): LatinToken[] {
  const text = input.normalize("NFC");
  const lower = text.toLowerCase();
  const tokens: LatinToken[] = [];
  let i = 0;

  while (i < lower.length) {
    const ch = lower[i];

    if (/\s/.test(ch)) {
      let j = i;
      while (j < lower.length && /\s/.test(lower[j])) j++;
      tokens.push({ kind: "space", src: text.slice(i, j) });
      i = j;
      continue;
    }

    if (/[0-9]/.test(ch)) {
      let j = i;
      while (j < lower.length && /[0-9]/.test(lower[j])) j++;
      tokens.push({ kind: "number", value: lower.slice(i, j), src: text.slice(i, j) });
      i = j;
      continue;
    }

    const vowel = readVowel(ch, plainE);
    if (vowel) {
      tokens.push({ kind: "vowel", value: vowel, src: text[i] });
      i++;
      continue;
    }

    const two = lower.slice(i, i + 2);
    if (DIGRAPHS.includes(two)) {
      tokens.push({ kind: "cons", value: two, src: text.slice(i, i + 2) });
      i += 2;
      continue;
    }

    if (SINGLE_CONSONANTS.has(ch)) {
      tokens.push({ kind: "cons", value: ch, src: text[i] });
      i++;
      continue;
    }

    // Apostrophes carry no sound of their own; skip them.
    if (ch === "'" || ch === "’") {
      i++;
      continue;
    }

    if (/[.,;:!?]/.test(ch)) {
      tokens.push({ kind: "punct", value: ch, src: text[i] });
      i++;
      continue;
    }

    tokens.push({ kind: "other", src: text[i] });
    i++;
  }

  return tokens;
}
