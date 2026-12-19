import type { Rule } from "./toJawa.js";

/** Short English explanations of each orthography rule, for tools and teaching. */
export const RULE_LABELS: Readonly<Record<Rule, string>> = {
  nglegena: "base letter (aksara nglegena); without a vowel sign it reads with a",
  wulu: "wulu: vowel i",
  suku: "suku: vowel u",
  taling: "taling: vowel é / è",
  pepet: "pepet: vowel ê",
  "taling-tarung": "taling tarung: vowel o",
  "ha-initial": "a word that starts with a vowel is written with ha",
  glide: "a vowel after another vowel gets a y, w or h onset (siyapa, buwah)",
  cecak: "cecak: final ng",
  layar: "layar: final r",
  wignyan: "wignyan: final h",
  pangkon: "pangkon: a dead consonant at the end of a sentence or word",
  pasangan: "pasangan: this consonant follows a dead consonant, so it is written as a pasangan",
  cakra: "cakra: consonant + r cluster",
  keret: "keret: consonant + rê cluster",
  pengkal: "pengkal: consonant + y cluster",
  "pa-cerek": "pa cerek: rê has its own letter",
  "nga-lelet": "nga lelet: lê has its own letter",
  rekan: "aksara rekan: a borrowed sound, marked with cecak telu",
  substitute: "no aksara for this Latin letter; written with the closest sound",
  pada: "pada: Javanese punctuation",
  angka: "digits are written between two pada pangkat",
  space: "space kept between words",
};
