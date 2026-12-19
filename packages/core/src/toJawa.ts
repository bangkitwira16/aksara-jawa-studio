import {
  DIGITS,
  NGA_LELET,
  NGLEGENA,
  PADA,
  PANGKON,
  PA_CEREK,
  REKAN,
  SANDHANGAN,
  SUBSTITUTE,
  VOWEL_SIGN,
  type Vowel,
} from "./alphabet.js";
import { tokenizeLatin, type LatinToken, type PlainE } from "./latin.js";

/** Why a piece of output was written the way it was. */
export type Rule =
  | "nglegena" // a base consonant with its inherent vowel
  | "wulu" // vowel sign i
  | "suku" // vowel sign u
  | "taling" // vowel sign é / è
  | "pepet" // vowel sign ê
  | "taling-tarung" // vowel sign o
  | "ha-initial" // a word starting with a vowel is written with ha
  | "glide" // a vowel after i/u/a gets a y/w/h onset (siyapa, buwah)
  | "cecak" // final ng
  | "layar" // final r
  | "wignyan" // final h
  | "pangkon" // a dead consonant with nothing after it
  | "pasangan" // a consonant written under the dead consonant before it
  | "cakra" // consonant + r cluster
  | "keret" // consonant + rê cluster
  | "pengkal" // consonant + y cluster
  | "pa-cerek" // rê written with ꦉ
  | "nga-lelet" // lê written with ꦊ
  | "rekan" // a borrowed sound (f, z, kh, dz, gh)
  | "substitute" // a Latin letter with no aksara (q, x)
  | "pada" // punctuation
  | "angka" // digits, enclosed in pada pangkat
  | "space"; // a space kept in the output

export interface Segment {
  /** The Latin text this piece came from. */
  latin: string;
  /** The aksara written for it. */
  aksara: string;
  rules: Rule[];
}

export interface ToJawaOptions {
  /** What a plain "e" means. Default "pepet" (ê); "é"/"è" are always taling. */
  plainE?: PlainE;
  /**
   * "drop" (default) writes words without spaces, as traditional Javanese
   * script does, so a word-final consonant joins the next word as pasangan.
   * "keep" writes a space between words and ends each word on its own.
   */
  spaces?: "drop" | "keep";
}

export interface ToJawaResult {
  text: string;
  segments: Segment[];
  warnings: string[];
}

const VOWEL_RULE: Record<Exclude<Vowel, "a">, Rule> = {
  i: "wulu",
  u: "suku",
  é: "taling",
  ê: "pepet",
  o: "taling-tarung",
};

type Letter =
  | { kind: "cons"; value: string; src: string }
  | { kind: "vowel"; value: Vowel; src: string }
  | { kind: "break"; src: string };

function consonantAksara(value: string): { aksara: string; rules: Rule[] } {
  if (value in NGLEGENA) return { aksara: NGLEGENA[value], rules: ["nglegena"] };
  if (value in REKAN) return { aksara: REKAN[value], rules: ["rekan"] };
  throw new Error(`no aksara for consonant "${value}"`);
}

/** Expand q and x into the consonants that stand in for them. */
function expandSubstitutes(tokens: LatinToken[]): { tokens: LatinToken[]; substituted: Set<LatinToken> } {
  const out: LatinToken[] = [];
  const substituted = new Set<LatinToken>();
  for (const t of tokens) {
    if (t.kind === "cons" && t.value in SUBSTITUTE) {
      const letters = SUBSTITUTE[t.value].split("");
      letters.forEach((c, idx) => {
        const tok: LatinToken = { kind: "cons", value: c, src: idx === 0 ? t.src : "" };
        substituted.add(tok);
        out.push(tok);
      });
    } else {
      out.push(t);
    }
  }
  return { tokens: out, substituted };
}

/**
 * Transliterate Latin-script Javanese into Javanese script.
 *
 * The result lists, for every syllable, the Latin it came from, the aksara
 * written and the orthography rules applied, so a tool can explain itself.
 */
export function toJawa(input: string, options: ToJawaOptions = {}): ToJawaResult {
  const plainE = options.plainE ?? "pepet";
  const spaces = options.spaces ?? "drop";
  const { tokens, substituted } = expandSubstitutes(tokenizeLatin(input, plainE));

  const segments: Segment[] = [];
  const warnings: string[] = [];

  // Split the token stream into runs of letters. In "drop" mode a space is a
  // soft break inside a run; anything else (and spaces in "keep" mode) ends it.
  let run: Letter[] = [];
  const flush = () => {
    if (run.length) writeRun(run, segments, warnings, substituted);
    run = [];
  };

  for (const t of tokens) {
    if (t.kind === "cons" || t.kind === "vowel") {
      run.push(t);
    } else if (t.kind === "space") {
      if (spaces === "drop") {
        if (run.length) run.push({ kind: "break", src: t.src });
      } else {
        flush();
        segments.push({ latin: t.src, aksara: " ", rules: ["space"] });
      }
    } else if (t.kind === "punct") {
      flush();
      const aksara = t.value === "," || t.value === ";" ? PADA.lingsa : t.value === ":" ? PADA.pangkat : PADA.lungsi;
      segments.push({ latin: t.src, aksara, rules: ["pada"] });
    } else if (t.kind === "number") {
      flush();
      const digits = t.value
        .split("")
        .map((d) => DIGITS[Number(d)])
        .join("");
      segments.push({ latin: t.src, aksara: PADA.pangkat + digits + PADA.pangkat, rules: ["angka"] });
    } else {
      flush();
      segments.push({ latin: t.src, aksara: t.src, rules: [] });
    }
  }
  flush();

  return { text: segments.map((s) => s.aksara).join(""), segments, warnings };
}

function writeRun(letters: Letter[], segments: Segment[], warnings: string[], substituted: Set<LatinToken>) {
  // Drop a trailing break (space at the end of the run).
  while (letters.length && letters[letters.length - 1].kind === "break") letters.pop();

  const at = (k: number): Letter | undefined => letters[k];
  const isCons = (k: number, values?: string[]) => {
    const l = at(k);
    return l?.kind === "cons" && (!values || values.includes(l.value));
  };
  const isVowel = (k: number) => at(k)?.kind === "vowel";

  // Was the last thing written a dead consonant (pangkon)? Then the next
  // consonant is a pasangan.
  let afterDead = false;
  let lastDeadSegment: Segment | null = null;

  const markDead = (seg: Segment) => {
    seg.aksara += PANGKON;
    seg.rules.push("pangkon");
    if (seg.rules.includes("pasangan")) warnings.push(`stacked pasangan at "${seg.latin}": Javanese script avoids a pasangan under a pasangan`);
    afterDead = true;
    lastDeadSegment = seg;
  };

  const startSyllable = (seg: Segment) => {
    if (afterDead) {
      seg.rules.unshift("pasangan");
      // The pangkon before a pasangan is not seen as a pangkon.
      if (lastDeadSegment) {
        const rules = lastDeadSegment.rules;
        const idx = rules.lastIndexOf("pangkon");
        if (idx >= 0) rules.splice(idx, 1);
      }
    }
    afterDead = false;
    lastDeadSegment = null;
  };

  let k = 0;
  let prevVowel: Vowel | null = null; // vowel of the previous letter, if it was a vowel in the same word

  while (k < letters.length) {
    const letter = letters[k];

    if (letter.kind === "break") {
      prevVowel = null;
      k++;
      continue;
    }

    const seg: Segment = { latin: "", aksara: "", rules: [] };
    let vowel: Vowel | null = null;

    if (letter.kind === "vowel") {
      // A syllable with no written consonant.
      seg.latin = letter.src;
      vowel = letter.value;
      if (prevVowel) {
        const onset = prevVowel === "i" ? "y" : prevVowel === "u" ? "w" : "h";
        seg.aksara = NGLEGENA[onset];
        seg.rules.push("glide");
      } else {
        seg.aksara = NGLEGENA.h;
        seg.rules.push("ha-initial");
      }
      startSyllable(seg);
      k++;
    } else {
      // A syllable starting with a consonant, maybe a cluster (C + r/y).
      const c = letter;
      const clusterR = isCons(k + 1, ["r"]) && isVowel(k + 2) && c.value !== "r";
      const clusterY = isCons(k + 1, ["y"]) && isVowel(k + 2) && c.value !== "y";
      seg.latin = c.src;
      if (substituted.has(c as LatinToken)) seg.rules.push("substitute");

      if (!clusterR && !clusterY && isVowel(k + 1) && (at(k + 1) as { value: Vowel }).value === "ê" && (c.value === "r" || c.value === "l")) {
        // rê and lê have their own aksara.
        seg.aksara = c.value === "r" ? PA_CEREK : NGA_LELET;
        seg.rules.push(c.value === "r" ? "pa-cerek" : "nga-lelet");
        seg.latin += (at(k + 1) as { src: string }).src;
        startSyllable(seg);
        vowel = "ê";
        k += 2;
        prevVowel = vowel;
        writeCoda();
        continue;
      }

      const base = consonantAksara(c.value);
      seg.aksara = base.aksara;
      seg.rules.push(...base.rules);
      startSyllable(seg);

      if (clusterR || clusterY) {
        const second = at(k + 1) as { src: string };
        const v = at(k + 2) as { value: Vowel; src: string };
        seg.latin += second.src;
        if (clusterR && v.value === "ê") {
          seg.aksara += SANDHANGAN.keret;
          seg.rules.push("keret");
          seg.latin += v.src;
          vowel = "ê";
          k += 3;
          prevVowel = vowel;
          writeCoda();
          continue;
        }
        seg.aksara += clusterR ? SANDHANGAN.cakra : SANDHANGAN.pengkal;
        seg.rules.push(clusterR ? "cakra" : "pengkal");
        k += 2;
      } else {
        k += 1;
      }

      if (isVowel(k)) {
        const v = at(k) as { value: Vowel; src: string };
        seg.latin += v.src;
        vowel = v.value;
        k++;
      } else {
        // No vowel follows: a dead consonant (e.g. the s in "ekstra").
        segments.push(seg);
        markDead(seg);
        prevVowel = null;
        continue;
      }
    }

    // Vowel sign.
    if (vowel && vowel !== "a") {
      seg.aksara += VOWEL_SIGN[vowel];
      seg.rules.push(VOWEL_RULE[vowel]);
    }
    prevVowel = vowel;
    writeCoda();

    /** Write the syllable, plus its final consonant if it has one. */
    function writeCoda() {
      segments.push(seg);
      const j = k;
      const coda = at(j);
      if (coda?.kind !== "cons") return;
      // The consonant starts the next syllable if a vowel follows it in the
      // same word, or if it opens a C + r/y cluster.
      if (isVowel(j + 1)) return;
      if (isCons(j + 1, ["r", "y"]) && isVowel(j + 2) && coda.value !== "r" && coda.value !== "y") return;

      prevVowel = null;
      if (coda.value === "ng" || coda.value === "r" || coda.value === "h") {
        const sign = coda.value === "ng" ? SANDHANGAN.cecak : coda.value === "r" ? SANDHANGAN.layar : SANDHANGAN.wignyan;
        seg.aksara += sign;
        seg.rules.push(coda.value === "ng" ? "cecak" : coda.value === "r" ? "layar" : "wignyan");
        seg.latin += coda.src;
        k = j + 1;
        return;
      }

      // Any other final consonant is written dead; if a consonant comes next
      // (even across a dropped space) it becomes a pasangan.
      const dead: Segment = { latin: coda.src, aksara: "", rules: [] };
      if (substituted.has(coda as LatinToken)) dead.rules.push("substitute");
      const base = consonantAksara(coda.value);
      dead.aksara = base.aksara;
      dead.rules.push(...base.rules);
      startSyllable(dead);
      segments.push(dead);
      markDead(dead);
      k = j + 1;
    }
  }
}
