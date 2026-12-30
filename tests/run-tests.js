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
const internals = plugin.internals;
let checks = 0;
function ok(cond, label) { checks++; if (!cond) throw new Error(label); }
const dir = path.join(__dirname, "fixtures");
const files = fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort();
ok(files.length >= 12, "at least twelve synthetic fixtures");
const cards = files.map((f) =>
  internals.parseCardContent("Cartes/" + f, fs.readFileSync(path.join(dir, f), "utf8")));

// Couverture des fixtures : 5 formes, 3 statuts, 2 sets, ages 1 a
// 4 et absent, questions avec et sans.
ok(new Set(cards.map((c) => c.forme)).size === 5, "five formes");
ok(new Set(cards.map((c) => c.statut)).size === 3, "three statuts");
ok(new Set(cards.map((c) => c.set)).size === 2, "two sets");
for (const age of ["1", "2", "3", "4"]) {
  ok(cards.some((c) => String(c.age) === age), "age " + age + " present");
}
ok(cards.some((c) => c.age === "" || c.age == null), "age absent present");
ok(cards.some((c) => c.questionsOuvertes.length > 0), "questions present");
ok(cards.some((c) => c.questionsOuvertes.length === 0), "sans question present");

// Face pure, validation, aucun warning, par fixture.
for (const f of files) {
  const card = Core.parseNote(fs.readFileSync(path.join(dir, f), "utf8"));
  const man = Core.buildManifest(card);
  const tree = Core.buildTree(card);
  const svg = Core.treeSvg(tree);
  ok(svg.startsWith("<svg"), f + " svg");
  ok(!svg.includes("Obligatoire"), f + " face pure");
  ok(Core.validateManifest(card, man, tree).length === 0, f + " validation");
  ok(tree.warnings.length === 0, f + " warnings");
}
const card0 = Core.parseNote(fs.readFileSync(path.join(dir, files[0]), "utf8"));
const man0 = Core.buildManifest(card0);
function mutated(label, fn) {
  const tree = Core.buildTree(card0);
  fn(tree);
  ok(Core.validateManifest(card0, man0, tree).length > 0, label);
}
mutated("question counter on face", (t) => t.nodes.push({ kind: "text", role: "compteur_questions", text: "1 question", box_mm: [1,1,10,4], box_px: [0,0,10,10] }));
mutated("obligatoire word on face", (t) => t.nodes.push({ kind: "text", role: "libelle", text: "Obligatoire", box_mm: [1,1,10,4], box_px: [0,0,10,10] }));

// Reglages et garde-fous de source.
ok(internals.DEFAULT_SETTINGS.writeEnabled === false, "writing off by default");
ok(!("mode" in internals.DEFAULT_SETTINGS), "no editing mode setting");
const mainSource = fs.readFileSync(path.join(__dirname, "..", "main.js"), "utf8");
const stylesSource = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
const readmeSource = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
for (const [label, source] of [["main", mainSource], ["styles", stylesSource], ["readme", readmeSource]]) {
  ok(!new RegExp("X0" + "[16]").test(source), label + " no retired method names");
  ok(!source.includes("\u2014"), label + " no em dash");
}
ok(!mainSource.includes("cm-zone"), "no touch zones in code");
ok(!stylesSource.includes(".cm-zone"), "no touch zones in styles");
ok(!stylesSource.includes("text-overflow: ellipsis"), "titles never truncated");
ok(!stylesSource.includes("gradient"), "no gradients in chrome");
ok(!mainSource.toLowerCase().includes("bordeaux"), "no bordeaux left");
ok(!stylesSource.toLowerCase().includes("turquoise"), "no turquoise left");
for (const hex of ["#232629", "#c2510a", "#f07d1a", "#ff9e45", "#ffb877",
    "#563e2f", "#1e4d2e", "#2e7d4f", "#5fbf7f", "#8fd6a4", "#2d483e"]) {
  ok(stylesSource.toLowerCase().includes(hex), "palette " + hex);
}
ok(stylesSource.includes("--marge-coin: 18px"), "dock corner margin 18px");
ok(stylesSource.includes(".cm-dock-onglets"), "tab dock styles");
ok(stylesSource.includes("bottom: 92px"), "utility row at 92px");
ok(stylesSource.includes("min-height: 52px"), "tab buttons 52px");
ok(stylesSource.includes("253px"), "uniform face slot 253px");
ok(stylesSource.includes("padding: 8px 14px 172px"), "list bottom padding 172");
ok(mainSource.includes("hideNavigation"), "native navigation hiding attempted");
ok(mainSource.includes("restoreNavigation"), "native navigation restored");
ok(mainSource.includes('stroke="currentColor"'), "svg icons in currentColor");
ok(mainSource.includes("IntersectionObserver"), "lazy face rendering");

// Chantiers derives des quatre champs, ordre fixe.
const parId = {};
for (const c of cards) parId[c.id] = c;
ok(internals.chantiersDerives(parId["SYN-P01"]).join(",") === "Demande,IT",
  "chantier from projet_chemin and choix");
ok(internals.chantiersDerives(parId["SYN-D01"]).join(",") === "Demande",
  "chantier from departement_type");
ok(internals.chantiersDerives(parId["SYN-F01"]).join(",") === "Offre,IT",
  "chantier from interets");
ok(internals.chantiersDerives(parId["SYN-E04"]).join(",") === "Offre,Demande",
  "chantier order fixed");

// File de revision : a_reviser d'abord, puis questions, sans doublon.
const file = internals.fileRevision(cards);
const idsFile = file.map((c) => c.id);
ok(new Set(idsFile).size === idsFile.length, "revision queue no duplicates");
const dernierAReviser = Math.max(...file.map((c, i) => c.statut === "a_reviser" ? i : -1));
ok(file.slice(0, dernierAReviser + 1).every((c) => c.statut === "a_reviser"),
  "revision queue a_reviser first");
ok(file.every((c) => c.statut === "a_reviser" || c.questionsOuvertes.length > 0),
  "revision queue content");

// Filtres : chaque famille bout en bout, compte affiche egale
// compte resultant par bascule, multi-choix et recherche inclus.
const familles = internals.FAMILLES_FILTRES.map((f) => f.key);
ok(familles.join(",") ===
  "statut,set,forme,age,chantier,caracteristique,questions,obligatoire,persistant",
  "nine filter families");
for (const key of familles) {
  const bases = [
    internals.emptyFilters(),
    Object.assign(internals.emptyFilters(), { statut: ["a_reviser"], search: "syn" }),
    Object.assign(internals.emptyFilters(), { forme: ["evenement", "projet"], age: ["2"] }),
  ];
  for (const base of bases) {
    const counts = internals.filterOptionCounts(cards, base, key);
    for (const value of internals.filterOptions(cards, key)) {
      const trial = JSON.parse(JSON.stringify(base));
      trial[key] = trial[key].includes(value)
        ? trial[key].filter((v) => v !== value)
        : trial[key].concat([value]);
      ok(counts[value] === internals.applyFilters(cards, trial).length,
        "count equals result for " + key + " " + value);
    }
  }
}
// OU dans la famille, ET entre familles.
const ou = internals.applyFilters(cards,
  Object.assign(internals.emptyFilters(), { statut: ["approuvee", "confirmee"] }));
ok(ou.length === cards.filter((c) => c.statut !== "a_reviser").length, "OR inside family");
const et = internals.applyFilters(cards,
  Object.assign(internals.emptyFilters(), { statut: ["a_reviser"], forme: ["type"] }));
ok(et.length === 1 && et[0].id === "SYN-T02", "AND between families");
// Recherche sans accents ni casse, sur nom, texte, saveur, tag, questions.
for (const [requete, idAttendu] of [
  ["reunion des parapluies", "SYN-E01"],
  ["PARAPLUIES FERMES", "SYN-E01"],
  ["tresorier compte les miettes", "SYN-E02"],
  ["criminel", "SYN-E03"],
  ["simultanee", "SYN-E03"],
]) {
  const trouvees = internals.applyFilters(cards,
    Object.assign(internals.emptyFilters(), { search: requete }));
  ok(trouvees.some((c) => c.id === idAttendu), "search " + requete);
}

// Tris.
ok(internals.trierCartes(cards, "id")[0].id === "SYN-D01", "sort id");
const parAge = internals.trierCartes(cards, "age");
ok(String(parAge[parAge.length - 1].age || "") === "", "sort age absent last");
const parStatut = internals.trierCartes(cards, "statut");
ok(parStatut[0].statut === "a_reviser", "sort statut a_reviser first");

// Agregations et sets, denominateurs.
const agregats = internals.agregations(cards);
for (const key of ["statut", "forme", "age", "chantier", "caracteristique", "questions"]) {
  ok(agregats[key].every((l) => l.denominateur === cards.length),
    "denominator " + key);
}
ok(agregats.statut.reduce((s, l) => s + l.compte, 0) === cards.length,
  "statut aggregation sums to total");
const sets = internals.setsResume(cards);
ok(sets.length === 2 && sets.reduce((s, x) => s + x.total, 0) === cards.length,
  "sets resume totals");

// Ecriture chirurgicale : round trip identique, nom seul, aucun
// champ titre cree, statut parmi les trois valeurs reelles.
const original = fs.readFileSync(path.join(dir, "evenement-synthetique.md"), "utf8");
const parsed = internals.parseCardContent("Cartes/evenement-synthetique.md", original);
ok(internals.buildUpdatedContent(parsed, {}) === original, "no change round trip");
const renomme = internals.buildUpdatedContent(parsed, { nom: "La réunion des parapluies rouges" });
const lignesChangees = internals.diffLines(original, renomme)
  .filter((row) => row.type === "add" || row.type === "del");
ok(lignesChangees.length === 2, "nom change, one line");
ok(lignesChangees.every((row) => row.text.startsWith("nom:")), "only nom line");
ok(!/^titre:/m.test(renomme), "no titre field created");
const viaTitre = internals.buildUpdatedContent(parsed, { titre: "Autre nom" });
ok(!/^titre:/m.test(viaTitre) && /^nom: Autre nom/m.test(viaTitre),
  "titre edit redirected to nom");
let statutRejete = false;
try {
  internals.buildUpdatedContent(parsed, { statut: "à réviser" });
} catch (e) { statutRejete = true; }
ok(statutRejete, "accented statut rejected");
for (const statut of ["approuvee", "a_reviser", "confirmee"]) {
  const contenu = internals.buildUpdatedContent(parsed, { statut });
  ok(new RegExp("^statut: " + statut + "$", "m").test(contenu), "statut " + statut);
}
ok(!internals.diffLines(original, renomme).some((row) => row.text.includes("\u2026")),
  "diff never uses an ellipsis sign");

// Champs selon la forme, ecriture chirurgicale imbriquee.
const typeOriginal = fs.readFileSync(path.join(dir, "type-synthetique-2.md"), "utf8");
const typeParsed = internals.parseCardContent("Cartes/type-synthetique-2.md", typeOriginal);
const typeModifie = internals.buildUpdatedContent(typeParsed, {
  stats_depart: { Social: 5 },
  porte: { caracteristique: "Social", minimum: 2 },
  piste: [
    { moment: "Avant", eclairs: 3 },
    { moment: "Été", eclairs: 1 },
    { moment: "Après", eclairs: 2 },
  ],
});
ok(/^  Social: 5$/m.test(typeModifie), "stats_depart nested write");
ok(/^  Environnemental: 3$/m.test(typeModifie), "stats_depart other keys kept");
ok(/^  caracteristique: Social$/m.test(typeModifie), "porte nested write");
ok(/- moment: Avant\n    eclairs: 3/.test(typeModifie), "piste block write");
ok(internals.buildUpdatedContent(typeParsed, {}) === typeOriginal,
  "type round trip identity");

// Reponse a une question : attribution ajoutee, fermeture explicite.
const repondu = internals.buildUpdatedContent(parsed, {
  reponse: {
    question: parsed.questionsOuvertes[0].texte,
    texte: "Oui, ils comptent.",
    attribution: "fixture",
    fermer: true,
  },
});
ok(repondu.includes("(attribution : fixture)"), "answer attribution written");
ok(/- Statut : fermée/.test(repondu), "question closed explicitly");
const relu = internals.parseCardContent("Cartes/evenement-synthetique.md", repondu);
ok(relu.questionsOuvertes.length === parsed.questionsOuvertes.length - 1,
  "closed question no longer open");

// Chargeur d'assets generique, faux vault et manifeste fixture
// synthetiques, aucune vraie donnee. Les fonctions pures vivent
// dans src/ui.js, publie avec le plugin.
(async () => {
  let ui = null;
  try {
    ui = require("../src/ui.js");
  } catch (error) {
    ui = null;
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
