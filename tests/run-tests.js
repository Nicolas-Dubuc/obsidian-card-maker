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
console.log("OK", checks, "checks");
