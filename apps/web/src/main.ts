import { NGLEGENA, PADA, PANGKON, RULE_LABELS, SANDHANGAN, toJawa, toLatin } from "@aksara/core";

type Mode = "jawa" | "latin";
let mode: Mode = "jawa";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const input = $<HTMLTextAreaElement>("input");
const output = $<HTMLDivElement>("output");
const warnings = $<HTMLUListElement>("warnings");
const explainBody = document.querySelector<HTMLTableSectionElement>("#explain tbody")!;
const explainWrap = $<HTMLElement>("explain-wrap");
const keyboard = $<HTMLDivElement>("keyboard");
const optSpaces = $<HTMLInputElement>("opt-spaces");
const optTaling = $<HTMLInputElement>("opt-taling");

function render() {
  const text = input.value;
  warnings.replaceChildren();
  explainBody.replaceChildren();

  if (mode === "latin") {
    output.textContent = toLatin(text);
    output.lang = "jv";
    return;
  }

  const result = toJawa(text, {
    spaces: optSpaces.checked ? "keep" : "drop",
    plainE: optTaling.checked ? "taling" : "pepet",
  });
  output.textContent = result.text;
  output.lang = "jv-Java";

  for (const w of result.warnings) {
    const li = document.createElement("li");
    li.textContent = w;
    warnings.append(li);
  }

  for (const s of result.segments) {
    if (s.rules.includes("space")) continue;
    const tr = document.createElement("tr");
    const latin = document.createElement("td");
    latin.textContent = s.latin;
    const aksara = document.createElement("td");
    aksara.className = "aksara";
    aksara.textContent = s.aksara;
    const rules = document.createElement("td");
    rules.textContent = s.rules.map((r) => RULE_LABELS[r]).join(" · ");
    tr.append(latin, aksara, rules);
    explainBody.append(tr);
  }
}

function setMode(next: Mode) {
  if (next === mode) return;
  // Carry the current output over as the new input.
  const carried = output.textContent ?? "";
  mode = next;
  $("mode-jawa").classList.toggle("active", mode === "jawa");
  $("mode-latin").classList.toggle("active", mode === "latin");
  $("input-label").textContent = mode === "jawa" ? "Latin" : "Aksara Jawa";
  $("output-label").textContent = mode === "jawa" ? "Aksara Jawa" : "Latin";
  input.classList.toggle("aksara", mode === "latin");
  keyboard.hidden = mode === "jawa";
  explainWrap.hidden = mode === "latin";
  $("opt-spaces-wrap").hidden = mode === "latin";
  $("opt-taling-wrap").hidden = mode === "latin";
  input.value = carried;
  render();
}

/** On-screen keys for typing Javanese script directly. */
function buildKeyboard() {
  const keys: Array<[string, string]> = [
    ...Object.entries(NGLEGENA).map(([latin, a]) => [a, latin] as [string, string]),
    [SANDHANGAN.wulu, "i"],
    [SANDHANGAN.suku, "u"],
    [SANDHANGAN.taling, "é"],
    [SANDHANGAN.tarung, "tarung"],
    [SANDHANGAN.pepet, "ê"],
    [SANDHANGAN.cecak, "-ng"],
    [SANDHANGAN.layar, "-r"],
    [SANDHANGAN.wignyan, "-h"],
    [SANDHANGAN.cakra, "+r"],
    [SANDHANGAN.pengkal, "+y"],
    [PANGKON, "pangkon"],
    [PADA.lingsa, ","],
    [PADA.lungsi, "."],
  ];
  for (const [aksara, hint] of keys) {
    const b = document.createElement("button");
    b.type = "button";
    b.innerHTML = `<span class="aksara"></span><small></small>`;
        // Signs attach to a letter, so show them on a dotted circle.
    const isLetter = Object.values(NGLEGENA).includes(aksara) || aksara === PADA.lingsa || aksara === PADA.lungsi;
    b.querySelector(".aksara")!.textContent = isLetter ? aksara : "\u25CC" + aksara;
    b.querySelector("small")!.textContent = hint;
    b.addEventListener("click", () => {
      const { selectionStart: s, selectionEnd: e, value } = input;
      input.value = value.slice(0, s) + aksara + value.slice(e);
      input.selectionStart = input.selectionEnd = s + aksara.length;
      input.focus();
      render();
    });
    keyboard.append(b);
  }
}

$("mode-jawa").addEventListener("click", () => setMode("jawa"));
$("mode-latin").addEventListener("click", () => setMode("latin"));
$("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(output.textContent ?? "");
    $("copy").textContent = "Copied";
    setTimeout(() => ($("copy").textContent = "Copy"), 1200);
  } catch {
    $("copy").textContent = "Copy failed";
  }
});
input.addEventListener("input", render);
optSpaces.addEventListener("change", render);
optTaling.addEventListener("change", render);

buildKeyboard();
render();
