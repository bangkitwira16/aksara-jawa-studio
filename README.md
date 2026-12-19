# Aksara Jawa Studio

Tools for writing Javanese in its own script (Aksara Jawa / hanacaraka): a rule-based
Latin ↔ Javanese transliteration engine that explains every choice it makes, a CLI,
and a browser typing tool for students, teachers and sign-makers.

Requires Node 22+.

```bash
npm install
npm test          # build and run the tests
npm run demo      # transliterate a sample sentence with explanations
npm run web       # browser typing tool at http://127.0.0.1:5173
```

CLI:

```bash
node apps/cli/dist/index.js "sugeng enjing" --explain
node apps/cli/dist/index.js "ꦲꦏꦸ" --reverse
```

## Layout

- `packages/core`: alphabet tables, Latin tokenizer, `toJawa` (Latin → aksara, with a
  per-syllable list of the rules applied) and `toLatin` (aksara → Latin), with tests
- `apps/cli`: command-line tool
- `apps/web`: Vite + TypeScript typing tool: live output, an on-screen aksara keyboard,
  reverse mode and a "How it was written" table

## What the engine handles today

- the 20 aksara nglegena, aksara rekan (f, v, z, kh, dz, gh) and substitutes for q and x
- sandhangan swara: wulu, suku, taling, pepet, taling tarung
- sandhangan panyigeg: cecak (ng), layar (r), wignyan (h)
- pangkon and pasangan, including across words when spaces are dropped, as in
  traditional writing (`anak lanang`)
- cakra, keret, pengkal; pa cerek (rê) and nga lelet (lê)
- vowel-initial words written with ha; y/w/h glides between vowels (`siapa` → siyapa)
- pada lingsa, pada lungsi, numbers between pada pangkat
- warnings for a pasangan stacked under a pasangan

## Known gaps (planned work)

- Aksara murda (honorific capitals for names and places) and aksara swara for names
- Ambiguous spellings: plain "e" (pepet or taling), word-initial ha on the way back,
  and words written with h between vowels
- Rendering: correct output depends on the operating system's Javanese font;
  pasangan shapes vary between fonts
- Spelling checks against a word list, and a teaching mode with exercises

All example text is made up. Licensed under MIT.
