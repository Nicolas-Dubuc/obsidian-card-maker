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
// Chargeur d'assets generique, faux vault et manifeste fixture
// synthetiques, aucune vraie donnee. Les fonctions pures vivent dans
// work/ui/ui.js en developpement ; dans le paquet publie sans work/,
// cette section est sautee proprement.
(async () => {
  let ui = null;
  const origLoadAssets = Module._load;
  Module._load = function (request, parent, isMain) {
    if (request === "./core.js" && parent && /ui\.js$/.test(parent.filename)) {
      return Core;
    }
    return origLoadAssets.apply(this, arguments);
  };
  try {
    ui = require("../../work/ui/ui.js");
  } catch (error) {
    ui = null;
  } finally {
    Module._load = origLoadAssets;
  }
  if (ui && typeof ui.loadAssetsBundle === "function") {
    ok(ui.DEFAULT_SETTINGS.assetsFolder === "Cartes/assets", "assets folder default");
    ok(ui.normalizeVaultPath("/Cartes//assets/") === "Cartes/assets", "normalize path");
    ok(ui.normalizeVaultPath("Cartes/../secret") === null, "normalize rejects dotdot");
    ok(ui.joinVaultPath("Cartes/assets", "icons/a.svg") === "Cartes/assets/icons/a.svg", "join path");
    ok(ui.joinVaultPath("Cartes/assets", "../a.svg") === null, "join rejects dotdot");
    ok(ui.joinVaultPath("Cartes/assets", "/etc/a.svg") === null, "join rejects absolute");
    ok(ui.joinVaultPath("Cartes/assets", "https://x/a.svg") === null, "join rejects scheme");

    const manifest = ui.parseAssetsManifest(JSON.stringify({
      fonts: [
        { family: "Famille Test", weight: 600, style: "italic", file: "fonts/test.woff2.b64" },
        { family: "", weight: 400, style: "normal", file: "fonts/x.woff2.b64" },
        { family: "Famille Test", weight: 9999, style: "bizarre", file: "../x.woff2.b64" },
      ],
      icons: {
        "cle:une": { file: "icons/une.svg", color: "#aabbcc" },
        "cle:deux": "icons/deux.svg",
        "cle:trois": { file: "icons/trois.svg", color: "rouge" },
      },
    }));
    ok(manifest.fonts.length === 1, "manifest keeps valid font only");
    ok(manifest.fonts[0].weight === 600 && manifest.fonts[0].style === "italic", "manifest font fields");
    ok(Object.keys(manifest.icons).length === 3, "manifest icons kept");
    ok(manifest.icons["cle:une"].color === "#aabbcc", "manifest icon color");
    ok(manifest.icons["cle:trois"].color === null, "manifest bad color dropped");
    ok(ui.parseAssetsManifest("{ pas json") === null, "manifest illisible");
    ok(ui.parseAssetsManifest("[1,2]") === null, "manifest non objet");

    const inner = ui.extractSvgInner(
      '<?xml version="1.0"?><svg viewBox="0 0 100 100" color="#222222">' +
      '<script>alert(1)</script><circle cx="50" cy="50" r="10" ' +
      'stroke="currentColor" onclick="x()"/></svg>', "#112233");
    ok(inner.includes('stroke="#112233"'), "svg color substituted");
    ok(!inner.includes("script") && !inner.includes("onclick"), "svg sanitized");
    ok(!inner.includes("<svg"), "svg outer removed");
    const innerKeep = ui.extractSvgInner(
      '<svg viewBox="0 0 100 100"><path d="M0 0" fill="currentColor"/></svg>', null);
    ok(innerKeep.includes("currentColor"), "svg currentColor kept without color");
    ok(ui.extractSvgInner("pas un svg", null) === null, "svg illisible");

    const buf = ui.base64ToArrayBuffer(Buffer.from("abc").toString("base64"));
    ok(Buffer.from(buf).toString() === "abc", "base64 round trip");
    ok(ui.base64ToArrayBuffer("!!!") === null, "base64 invalide");

    const fauxVault = {
      "Dossier/assets.json": JSON.stringify({
        fonts: [{ family: "Famille Test", weight: 400, style: "normal", file: "fonts/test.woff2.b64" }],
        icons: {
          "cle:une": { file: "icons/une.svg", color: "#aabbcc" },
          "cle:absente": "icons/absente.svg",
        },
      }),
      "Dossier/fonts/test.woff2.b64": Buffer.from("fausse-police").toString("base64"),
      "Dossier/icons/une.svg": '<svg viewBox="0 0 100 100"><circle r="5" fill="currentColor"/></svg>',
    };
    const readText = async (path) =>
      Object.prototype.hasOwnProperty.call(fauxVault, path) ? fauxVault[path] : null;
    const bundle = await ui.loadAssetsBundle(readText, "Dossier");
    ok(bundle.status === "partial", "bundle partial when icon missing");
    ok(bundle.fontCount === 1 && bundle.iconCount === 1, "bundle counts");
    ok(bundle.icons["cle:une"].includes("#aabbcc"), "bundle icon colored");
    ok(bundle.errors.length === 1, "bundle one error");
    const absent = await ui.loadAssetsBundle(async () => null, "Dossier");
    ok(absent.status === "absent" && absent.iconCount === 0, "bundle absent");
    const illisible = await ui.loadAssetsBundle(async () => "{ non", "Dossier");
    ok(illisible.status === "error", "bundle illisible");
    ok(ui.assetsStateLabel(bundle).includes("1 polices"), "label counts");
    ok(ui.assetsStateLabel(absent).includes("repli"), "label repli");

    // FontFace qui reussit, puis FontFace qui echoue et repli style.
    const added = [];
    class FausseFontFace {
      constructor(family, buffer, desc) { this.family = family; this.desc = desc; }
      async load() { return this; }
    }
    const fauxDoc = {
      fonts: { add: (face) => added.push(face), delete: () => {} },
      head: { appendChild: () => {} },
      createElement: () => ({}),
    };
    const applied = await ui.applyAssetFonts(bundle.fonts, {
      document: fauxDoc, FontFace: FausseFontFace, timeoutMs: 100,
    });
    ok(applied.loaded === 1 && added.length === 1, "fontface applied");
    ok(added[0].family === "Famille Test" && added[0].desc.weight === "400", "fontface descriptor");
    class FontFaceCassee { async load() { throw new Error("non"); } }
    let styleEl = null;
    const fauxDoc2 = {
      fonts: { add: () => {}, delete: () => {} },
      head: { appendChild: (el) => { styleEl = el; } },
      createElement: () => ({}),
    };
    const applied2 = await ui.applyAssetFonts(bundle.fonts, {
      document: fauxDoc2, FontFace: FontFaceCassee, timeoutMs: 100,
    });
    ok(applied2.loaded === 1 && styleEl && styleEl.textContent.includes("@font-face"), "font-face fallback");
    ok(styleEl.textContent.includes("data:font/woff2;base64,"), "font-face data uri");
    // Export planche : polices embarquees si bundle present, repli sinon.
    const fauxCore = { buildTree: () => ({}),
      treeSvg: () => '<svg viewBox="0 0 10 10"><text font-family="Famille Test">X</text></svg>' };
    const carteTest = [{ id: "T-01", titre: "Carte test" }];
    const sansPolices = ui.buildSheetHtml(fauxCore, carteTest, "Planche test", null);
    ok(!sansPolices.includes("@font-face"), "export sans assets, aucun font-face");
    const avecPolices = ui.buildSheetHtml(fauxCore, carteTest, "Planche test", {
      fonts: bundle.fonts,
      licenses: [{ file: "LICENSE-test.txt", text: "Licence <test> & avis" }],
    });
    ok(avecPolices.includes("@font-face"), "export avec assets, font-face present");
    ok(avecPolices.includes("data:font/woff2;base64,"), "export police en data uri");
    ok(avecPolices.includes("Licences des polices"), "export licences jointes");
    ok(avecPolices.includes("Licence &lt;test&gt; &amp; avis"), "export licence echappee");
    ok(avecPolices.length > sansPolices.length, "export avec polices plus gros");
    const bundleLicences = await ui.loadAssetsBundle(async (path) => ({
      "Dossier/assets.json": JSON.stringify({
        fonts: [], icons: {}, licenses: ["LICENSE-a.txt", "../secret.txt"] }),
      "Dossier/LICENSE-a.txt": "Texte de licence",
    })[path] || null, "Dossier");
    ok(bundleLicences.licenses.length === 1, "licences lues, chemin refuse ignore");
  }
  console.log("OK", checks, "checks");
})().catch((error) => { console.error(error); process.exit(1); });
