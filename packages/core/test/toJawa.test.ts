import { test } from "node:test";
import assert from "node:assert/strict";
import { toJawa, toLatin } from "../src/index.js";

// Expected spellings, built from code points so the test reads clearly.
const A = {
  ha: "ꦲ", na: "ꦤ", ca: "ꦕ", ra: "ꦫ", ka: "ꦏ", da: "ꦢ", ta: "ꦠ", sa: "ꦱ", wa: "ꦮ", la: "ꦭ",
  pa: "ꦥ", ja: "ꦗ", ya: "ꦪ", ma: "ꦩ", ga: "ꦒ", ba: "ꦧ", tha: "ꦛ", nga: "ꦔ",
  wulu: "ꦶ", suku: "ꦸ", taling: "ꦺ", tarung: "ꦴ", pepet: "ꦼ",
  cecak: "ꦁ", layar: "ꦂ", wignyan: "ꦃ", pangkon: "꧀", cakra: "ꦿ", keret: "ꦽ", pengkal: "ꦾ",
  paCerek: "ꦉ", ngaLelet: "ꦊ", lingsa: "꧈", lungsi: "꧉", pangkat: "꧇",
};

const cases: Array<[string, string]> = [
  ["hanacaraka", A.ha + A.na + A.ca + A.ra + A.ka],
  ["aku", A.ha + A.ka + A.suku],
  ["kabar", A.ka + A.ba + A.layar],
  ["bang", A.ba + A.cecak],
  ["omah", A.ha + A.taling + A.tarung + A.ma + A.wignyan],
  ["tangga", A.ta + A.cecak + A.ga],
  ["putra", A.pa + A.suku + A.ta + A.cakra],
  ["kréta", A.ka + A.cakra + A.taling + A.ta],
  ["krêtêg", A.ka + A.keret + A.ta + A.pepet + A.ga + A.pangkon],
  ["rêmbulan", A.paCerek + A.ma + A.pangkon + A.ba + A.suku + A.la + A.na + A.pangkon],
  ["lêmah", A.ngaLelet + A.ma + A.wignyan],
  ["kyai", A.ka + A.pengkal + A.ha + A.wulu],
  ["siapa", A.sa + A.wulu + A.ya + A.pa],
  ["buah", A.ba + A.suku + A.wa + A.wignyan],
  ["sega", A.sa + A.pepet + A.ga],
];

for (const [latin, aksara] of cases) {
  test(`toJawa: ${latin}`, () => {
    assert.equal(toJawa(latin).text, aksara);
  });
}

test("a final consonant before another word becomes pasangan when spaces are dropped", () => {
  assert.equal(toJawa("anak lanang").text, A.ha + A.na + A.ka + A.pangkon + A.la + A.na + A.cecak);
  const rules = toJawa("anak lanang").segments.map((s) => s.rules);
  assert.ok(rules.some((r) => r.includes("pasangan")));
});

test("spaces: keep writes each word on its own, ending with pangkon", () => {
  assert.equal(
    toJawa("anak lanang", { spaces: "keep" }).text,
    A.ha + A.na + A.ka + A.pangkon + " " + A.la + A.na + A.cecak,
  );
});

test("plainE: taling makes a plain e read as é", () => {
  assert.equal(toJawa("sega", { plainE: "taling" }).text, A.sa + A.taling + A.ga);
});

test("punctuation and numbers", () => {
  assert.equal(toJawa("pasar, kutha.").text, A.pa + A.sa + A.layar + A.lingsa + A.ka + A.suku + A.tha + A.lungsi);
  assert.equal(toJawa("2026").text, A.pangkat + "꧒꧐꧒꧖" + A.pangkat);
});

test("a pasangan under a pasangan is reported", () => {
  const r = toJawa("ekstra");
  assert.equal(r.warnings.length, 1);
});

test("every segment explains itself", () => {
  const r = toJawa("aku tresna basa jawa");
  for (const s of r.segments) assert.ok(s.rules.length > 0, `no rule for "${s.latin}"`);
  assert.equal(r.segments.map((s) => s.aksara).join(""), r.text);
});

test("round trip: Latin -> aksara -> Latin", () => {
  const words = ["aku", "kabar", "tangga", "putra", "kréta", "rembulan", "lemah", "sega", "toko", "nggih", "buwah", "siyapa"];
  for (const w of words) assert.equal(toLatin(toJawa(w).text), w, w);
});

test("toLatin reads pada and digits", () => {
  assert.equal(toLatin(A.pa + A.sa + A.layar + A.lingsa + A.pangkat + "꧑꧒" + A.pangkat + A.lungsi), "pasar,12.");
});

test("toLatin keeps a word-initial h when asked", () => {
  assert.equal(toLatin(A.ha + A.ka + A.suku, { keepInitialH: true }), "haku");
});
