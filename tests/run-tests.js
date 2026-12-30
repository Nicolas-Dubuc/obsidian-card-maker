"use strict";
const fs = require("fs");
const path = require("path");
const Module = require("module");
const origLoad = Module._load;
Module._load = function (request, parent, isMain) {
  if (request === "obsidian") {
    return {
      Plugin: class {}, ItemView: class {}, Notice: class {},
      PluginSettingTab: class {}, Setting: class {}, Modal: class {},
    };
  }
  return origLoad.apply(this, arguments);
};
const plugin = require("../main.js");
const Core = plugin.Core;
let checks = 0;
function ok(cond, label) { checks++; if (!cond) throw new Error(label); }
const dir = path.join(__dirname, "fixtures");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
ok(files.length === 5, "five synthetic fixtures");
const formes = new Set();
for (const f of files) {
  const card = Core.parseNote(fs.readFileSync(path.join(dir, f), "utf8"));
  formes.add(card.forme);
  const man = Core.buildManifest(card);
  const tree = Core.buildTree(card);
  const svg = Core.treeSvg(tree);
  ok(svg.startsWith("<svg"), f + " svg");
  ok(!svg.includes("Obligatoire"), f + " face pure");
  ok(Core.validateManifest(card, man, tree).length === 0, f + " validation");
  ok(tree.warnings.length === 0, f + " warnings");
}
ok(formes.size === 5, "five formes");
// Mutations must be rejected.
const card = Core.parseNote(fs.readFileSync(path.join(dir, files[0]), "utf8"));
const man = Core.buildManifest(card);
function mutated(label, fn) {
  const tree = Core.buildTree(card);
  fn(tree);
  ok(Core.validateManifest(card, man, tree).length > 0, label);
}
mutated("question counter on face", (t) => t.nodes.push({ kind: "text", role: "compteur_questions", text: "1 question", box_mm: [1,1,10,4], box_px: [0,0,10,10] }));
mutated("obligatoire word on face", (t) => t.nodes.push({ kind: "text", role: "libelle", text: "Obligatoire", box_mm: [1,1,10,4], box_px: [0,0,10,10] }));
// Forms first is the only editing method: no mode setting, no touch
// zones, writing still off by default.
const internals = plugin.internals;
ok(internals.DEFAULT_SETTINGS.writeEnabled === false, "writing off by default");
ok(!("mode" in internals.DEFAULT_SETTINGS), "no editing mode setting");
const mainSource = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
const stylesSource = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
const readmeSource = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
for (const [label, source] of [["main", mainSource], ["styles", stylesSource], ["readme", readmeSource]]) {
  ok(!new RegExp("X0" + "[16]").test(source), label + " no retired method names");
}
ok(!mainSource.includes("cm-zone"), "no touch zones in code");
ok(!stylesSource.includes(".cm-zone"), "no touch zones in styles");
ok(!stylesSource.includes("text-overflow: ellipsis"), "titles never truncated");
ok(!stylesSource.includes("gradient"), "no gradients in chrome");
ok(stylesSource.includes("--marge-coin: 18px"), "dock corner margin 18px");
ok(stylesSource.includes(".cm-pilule-git-x"), "git and close pill styles");
ok(mainSource.includes("hideNavigation"), "native navigation hiding attempted");
ok(mainSource.includes("restoreNavigation"), "native navigation restored");
ok(mainSource.includes('stroke="currentColor"'), "svg icons in currentColor");

// Filter counts: displayed count equals resulting count, every family,
// with another filter and a search already active.
const cards = files.map((f) =>
  internals.parseCardContent("Cartes/" + f, fs.readFileSync(path.join(dir, f), "utf8")));
ok(cards.length === 5, "five parsed cards");
for (const key of ["set", "statut", "forme", "chantier", "age"]) {
  const base = Object.assign(internals.emptyFilters(), { statut: "approuvee", search: "syn" });
  const counts = internals.filterOptionCounts(cards, base, key);
  for (const value of internals.filterOptions(cards, key)) {
    const trial = Object.assign({}, base, { [key]: value });
    ok(counts[value] === internals.applyFilters(cards, trial).length,
      "count equals result for " + key + " " + value);
  }
}
const qBase = Object.assign(internals.emptyFilters(), { age: "1" });
const qCounts = internals.questionOptionCounts(cards, qBase);
for (const value of ["avec", "sans"]) {
  const trial = Object.assign({}, qBase, { questions: value });
  ok(qCounts[value] === internals.applyFilters(cards, trial).length,
    "count equals result for questions " + value);
}

// Surgical writing on a synthetic copy: no change is identity, one
// changed field touches only its line.
const original = fs.readFileSync(path.join(dir, files[0]), "utf8");
const parsed = internals.parseCardContent("Cartes/" + files[0], original);
ok(internals.buildUpdatedContent(parsed, {}) === original, "no change round trip");
const updated = internals.buildUpdatedContent(parsed, { statut: "a_reviser" });
const changedLines = internals.diffLines(original, updated)
  .filter((row) => row.type === "add" || row.type === "del");
ok(changedLines.length === 2, "one field, one line changed");
ok(changedLines.every((row) => row.text.startsWith("statut:")), "only statut line");
ok(!internals.diffLines(original, updated).some((row) => row.text.includes("…")),
  "diff never uses an ellipsis sign");
console.log("OK", checks, "checks");
