#!/usr/bin/env node
import { RULE_LABELS, toJawa, toLatin } from "@aksara/core";

const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const text = args.filter((a) => !a.startsWith("--")).join(" ");

if (!text || flags.has("--help")) {
  console.log(`Usage: aksara "<text>" [--reverse] [--keep-spaces] [--taling] [--explain]

  --reverse       read Javanese script back into Latin
  --keep-spaces   keep spaces between words (default: traditional, no spaces)
  --taling        read a plain "e" as é instead of ê
  --explain       list every syllable with the rules applied`);
  process.exit(text ? 0 : 1);
}

if (flags.has("--reverse")) {
  console.log(toLatin(text));
} else {
  const result = toJawa(text, {
    spaces: flags.has("--keep-spaces") ? "keep" : "drop",
    plainE: flags.has("--taling") ? "taling" : "pepet",
  });
  console.log(result.text);
  if (flags.has("--explain")) {
    for (const s of result.segments) {
      console.log(`  ${s.latin.padEnd(8)} ${s.aksara.padEnd(6)} ${s.rules.map((r) => RULE_LABELS[r]).join("; ")}`);
    }
  }
  for (const w of result.warnings) console.error(`warning: ${w}`);
}
