/**
 * Javanese script (Unicode block U+A980–U+A9DF) tables.
 *
 * Consonant keys are the Latin spellings used in modern Javanese orthography
 * (Ejaan Bahasa Jawa): "dh", "th", "ny", "ng" are single consonants.
 */

/** The 20 aksara nglegena (base consonants), in hanacaraka order. */
export const NGLEGENA: Readonly<Record<string, string>> = {
  h: "\uA9B2", // ꦲ ha
  n: "\uA9A4", // ꦤ na
  c: "\uA995", // ꦕ ca
  r: "\uA9AB", // ꦫ ra
  k: "\uA98F", // ꦏ ka
  d: "\uA9A2", // ꦢ da
  t: "\uA9A0", // ꦠ ta
  s: "\uA9B1", // ꦱ sa
  w: "\uA9AE", // ꦮ wa
  l: "\uA9AD", // ꦭ la
  p: "\uA9A5", // ꦥ pa
  dh: "\uA99D", // ꦝ dha
  j: "\uA997", // ꦗ ja
  y: "\uA9AA", // ꦪ ya
  ny: "\uA99A", // ꦚ nya
  m: "\uA9A9", // ꦩ ma
  g: "\uA992", // ꦒ ga
  b: "\uA9A7", // ꦧ ba
  th: "\uA99B", // ꦛ tha
  ng: "\uA994", // ꦔ nga
};

/** Cecak telu (U+A9B3), the dot sign that turns a letter into an aksara rekan. */
export const CECAK_TELU = "\uA9B3";

/**
 * Aksara rekan: letters for sounds borrowed from Arabic and other languages,
 * written as a nglegena letter plus cecak telu.
 */
export const REKAN: Readonly<Record<string, string>> = {
  kh: NGLEGENA.k + CECAK_TELU,
  dz: NGLEGENA.d + CECAK_TELU,
  gh: NGLEGENA.g + CECAK_TELU,
  f: NGLEGENA.p + CECAK_TELU,
  v: NGLEGENA.p + CECAK_TELU,
  z: NGLEGENA.j + CECAK_TELU,
};

/** Latin letters with no own aksara, written with the closest nglegena. */
export const SUBSTITUTE: Readonly<Record<string, string>> = {
  q: "k",
  x: "ks",
};

export const PANGKON = "\uA9C0"; // ꧀  virama: kills the inherent vowel, or forms pasangan

export const SANDHANGAN = {
  wulu: "\uA9B6", // ꦶ  i
  suku: "\uA9B8", // ꦸ  u
  taling: "\uA9BA", // ꦺ  é / è
  tarung: "\uA9B4", // ꦴ  second half of taling tarung (o)
  pepet: "\uA9BC", // ꦼ  ê (schwa)
  cecak: "\uA981", // ꦁ  final ng
  layar: "\uA982", // ꦂ  final r
  wignyan: "\uA983", // ꦃ  final h
  cakra: "\uA9BF", // ꦿ  consonant + r cluster
  keret: "\uA9BD", // ꦽ  consonant + rê
  pengkal: "\uA9BE", // ꦾ  consonant + y cluster
} as const;

/** Aksara that replace ra + pepet and la + pepet. */
export const PA_CEREK = "\uA989"; // ꦉ  rê
export const NGA_LELET = "\uA98A"; // ꦊ  lê

/** Aksara swara (independent vowels), used for emphasis or names. */
export const SWARA: Readonly<Record<string, string>> = {
  a: "\uA984", // ꦄ
  i: "\uA986", // ꦆ
  u: "\uA988", // ꦈ
  é: "\uA98C", // ꦌ
  o: "\uA98E", // ꦎ
};

export const PADA = {
  lingsa: "\uA9C8", // ꧈  comma
  lungsi: "\uA9C9", // ꧉  full stop
  pangkat: "\uA9C7", // ꧇  encloses numerals
  adegadeg: "\uA9CB", // ꧋  paragraph opener
} as const;

/** Javanese digits ꧐–꧙. */
export const DIGITS: readonly string[] = Array.from({ length: 10 }, (_, i) =>
  String.fromCharCode(0xa9d0 + i),
);

/** Vowels the Latin side understands, with the sign each one maps to. */
export type Vowel = "a" | "i" | "u" | "é" | "ê" | "o";

export const VOWEL_SIGN: Readonly<Record<Vowel, string>> = {
  a: "",
  i: SANDHANGAN.wulu,
  u: SANDHANGAN.suku,
  é: SANDHANGAN.taling,
  ê: SANDHANGAN.pepet,
  o: SANDHANGAN.taling + SANDHANGAN.tarung,
};

/** Reverse lookup: aksara -> Latin consonant. */
export const CONSONANT_OF: ReadonlyMap<string, string> = new Map(
  Object.entries(NGLEGENA).map(([latin, aksara]) => [aksara, latin]),
);

/** Reverse lookup for rekan: base aksara -> Latin, used when cecak telu follows. */
export const REKAN_OF: ReadonlyMap<string, string> = new Map([
  [NGLEGENA.k, "kh"],
  [NGLEGENA.d, "dz"],
  [NGLEGENA.g, "gh"],
  [NGLEGENA.p, "f"],
  [NGLEGENA.j, "z"],
]);
