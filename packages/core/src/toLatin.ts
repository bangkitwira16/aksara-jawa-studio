import {
  CECAK_TELU,
  CONSONANT_OF,
  DIGITS,
  NGA_LELET,
  PADA,
  PANGKON,
  PA_CEREK,
  REKAN_OF,
  SANDHANGAN,
  SWARA,
} from "./alphabet.js";

export interface ToLatinOptions {
  /** How to spell pepet. Default "e" (so "e" means pepet on the way back). */
  pepet?: "e" | "ê";
  /** How to spell taling. Default "é". */
  taling?: "é" | "è" | "e";
  /** Keep the h of a word-initial ha ("haku"). Default false ("aku"). */
  keepInitialH?: boolean;
}

const SWARA_OF = new Map(Object.entries(SWARA).map(([latin, aksara]) => [aksara, latin]));
const DIGIT_OF = new Map(DIGITS.map((d, i) => [d, String(i)]));

/**
 * Read Javanese script back into Latin.
 *
 * Javanese script does not mark word boundaries, so a word-initial vowel
 * (written with ha) can only be told apart at the start of the text or after
 * a space or pada. Inside running text, ha is read as "h".
 */
export function toLatin(input: string, options: ToLatinOptions = {}): string {
  const pepet = options.pepet ?? "e";
  const taling = options.taling ?? "é";
  const keepInitialH = options.keepInitialH ?? false;

  const chars = Array.from(input.normalize("NFC"));
  let out = "";
  let i = 0;
  let inNumber = false;

  const atWordStart = () => out.length === 0 || /[\s.,:;!?]$/.test(out);

  while (i < chars.length) {
    const ch = chars[i];

    if (ch === PADA.pangkat) {
      inNumber = !inNumber;
      // A pada pangkat that does not open a number is a colon.
      if (inNumber && !DIGIT_OF.has(chars[i + 1] ?? "")) {
        out += ":";
        inNumber = false;
      }
      i++;
      continue;
    }
    if (DIGIT_OF.has(ch)) {
      out += DIGIT_OF.get(ch);
      i++;
      continue;
    }
    if (ch === PADA.lingsa) {
      out += ",";
      i++;
      continue;
    }
    if (ch === PADA.lungsi) {
      out += ".";
      i++;
      continue;
    }
    if (ch === PADA.adegadeg) {
      i++;
      continue;
    }
    if (SWARA_OF.has(ch)) {
      const v = SWARA_OF.get(ch)!;
      out += v === "é" ? taling : v;
      i++;
      continue;
    }

    let onset: string | null = null;
    let vowel = "a";
    let dead = false;

    if (ch === PA_CEREK || ch === NGA_LELET) {
      onset = ch === PA_CEREK ? "r" : "l";
      vowel = pepet;
      i++;
    } else if (CONSONANT_OF.has(ch)) {
      onset = CONSONANT_OF.get(ch)!;
      i++;
      if (chars[i] === CECAK_TELU && REKAN_OF.has(ch)) {
        onset = REKAN_OF.get(ch)!;
        i++;
      }
      // Cluster signs, then the vowel sign or pangkon.
      if (chars[i] === SANDHANGAN.cakra) {
        onset += "r";
        i++;
      } else if (chars[i] === SANDHANGAN.pengkal) {
        onset += "y";
        i++;
      } else if (chars[i] === SANDHANGAN.keret) {
        onset += "r";
        vowel = pepet;
        i++;
      }
      const sign = chars[i];
      if (sign === SANDHANGAN.wulu) {
        vowel = "i";
        i++;
      } else if (sign === SANDHANGAN.suku) {
        vowel = "u";
        i++;
      } else if (sign === SANDHANGAN.pepet) {
        vowel = pepet;
        i++;
      } else if (sign === SANDHANGAN.taling) {
        i++;
        if (chars[i] === SANDHANGAN.tarung) {
          vowel = "o";
          i++;
        } else {
          vowel = taling;
        }
      } else if (sign === PANGKON) {
        dead = true;
        i++;
      }
    } else {
      out += ch;
      i++;
      continue;
    }

    if (onset === "h" && !dead && !keepInitialH && atWordStart()) onset = "";
    out += onset + (dead ? "" : vowel);

    if (!dead) {
      // Final-consonant signs.
      const coda = chars[i];
      if (coda === SANDHANGAN.cecak) {
        out += "ng";
        i++;
      } else if (coda === SANDHANGAN.layar) {
        out += "r";
        i++;
      } else if (coda === SANDHANGAN.wignyan) {
        out += "h";
        i++;
      }
    }
  }

  return out;
}
