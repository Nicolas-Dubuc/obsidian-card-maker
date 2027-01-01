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

// Couverture des fixtures : 5 formes, 2 statuts lus, 2 sets, ages 1 a
// 4 et absent, questions avec et sans.
ok(new Set(cards.map((c) => c.forme)).size === 5, "five formes");
ok(new Set(cards.map((c) => c.statut)).size === 2, "deux statuts lus");
ok(cards.every((c) => c.statut !== "confirmee"), "aucun statut confirmee lu");
const confirmeeFixture = cards.find((c) => c.statutBrut === "confirmee");
ok(confirmeeFixture && confirmeeFixture.statut === "approuvee",
  "confirmee lue approuvee, note intacte");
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
const stylesParent = fs.readFileSync(path.join(__dirname, "..", "styles.css"), "utf8");
const documentIframe = fs.readFileSync(path.join(__dirname, "simulation", "document-iframe.gen.html"), "utf8");
// Styles de l'interface : dans le document iframe bundle, plus
// les styles parent. Les controles de palette et de composants
// visent l'ensemble livre.
const stylesSource = stylesParent + "\n" + documentIframe;
const readmeSource = fs.readFileSync(path.join(__dirname, "..", "README.md"), "utf8");
for (const [label, source] of [["main", mainSource], ["styles", stylesSource], ["readme", readmeSource]]) {
  ok(!new RegExp("X0" + "[16]").test(source), label + " no retired method names");
  ok(!source.includes("\u2014"), label + " no em dash");
}
ok(!mainSource.includes("cm-zone"), "no touch zones in code");
ok(!stylesSource.includes(".cm-zone"), "no touch zones in styles");
ok(!stylesSource.includes("text-overflow: ellipsis"), "titles never truncated");
ok(!stylesSource.includes("gradient"), "no gradients in chrome");
// commun.css porte les deux palettes en variables, seule la
// palette cartes est posee sur la racine de la vue.
ok(mainSource.includes('data-omc-palette') &&
  mainSource.includes('"cartes"'), "palette cartes posee");
ok(stylesSource.includes('[data-omc-palette="cartes"]'),
  "palette cartes dans commun.css");
for (const hex of ["#232629", "#c2510a", "#f07d1a", "#ff9e45", "#ffb877",
    "#563e2f", "#1e4d2e", "#2e7d4f", "#5fbf7f", "#8fd6a4", "#2d483e"]) {
  ok(stylesSource.toLowerCase().includes(hex), "palette " + hex);
}
ok(stylesSource.includes("--marge-coin: 18px"), "dock corner margin 18px");
ok(stylesSource.includes(".omc-dock"), "tab dock styles partages");
ok(stylesSource.includes("bottom: 92px"), "utility row at 92px");
ok(stylesSource.includes("min-height: 52px"), "tab buttons 52px");
ok(stylesSource.includes("253px"), "uniform face slot 253px");
ok(stylesSource.includes("padding: 8px 14px 172px"), "list bottom padding 172");
ok(mainSource.includes("hideNavigation"), "native navigation hiding attempted");
ok(mainSource.includes("restoreNavigation"), "native navigation restored");
ok(mainSource.includes('stroke="currentColor"'), "svg icons in currentColor");
ok(mainSource.includes("IntersectionObserver"), "lazy face rendering");
ok(mainSource.includes("En cours"), "en cours tab label");
ok(!mainSource.includes('"Révision"'), "revision tab renamed");
ok(stylesSource.includes(".cm-miniature"), "row miniature styles");
// 0.5.3 : plus de section diff, shell fixe plein ecran, fiche
// page unique, Sets compact, apercu actif, boutons centres.
ok(!mainSource.includes("cm-diff") && !stylesSource.includes(".cm-diff") &&
  !mainSource.includes("Voir le diff") && !mainSource.includes("diffLines"),
  "aucune section diff dans le code");
ok(mainSource.includes("Enregistrer") &&
  mainSource.includes("Question ") && !mainSource.includes("Question la plus récente") &&
  mainSource.includes("cm-bas-fiche") &&
  mainSource.includes("cm-hero"),
  "fiche page unique, chat plus recente, enregistrer");
// 0.6.3 : commun corrige selon audit explorateur, couche
// cascade, nav bloquante, geometrie pont, garde source,
// handshake clavier, compression des textes explicatifs.
ok(stylesSource.includes("@layer omc") &&
  mainSource.includes("@layer omc"),
  "commun.css en couche cascade parent et iframe");
ok(mainSource.includes("navNativeBloquante") &&
  mainSource.includes("appliquerGeometrieIframe") &&
  mainSource.includes("gardeSource") &&
  mainSource.includes("signalerClavier") &&
  mainSource.includes("setPanneauOuvert") &&
  mainSource.includes("setPleinEcran") &&
  mainSource.includes("majDocument") &&
  mainSource.includes("brancherWorkspace") &&
  mainSource.includes("diagnosticClavier") &&
  mainSource.includes("clavier-actif"),
  "mecanismes audit presents dans le bundle");
ok(!mainSource.includes("Entrée envoie, Maj+Entrée") &&
  !mainSource.includes("Tu peux préparer tes modifications") &&
  !mainSource.includes("sans doublon\")") &&
  !mainSource.includes("questions pending sur") &&
  !mainSource.includes("Quitter et panneau Git"),
  "textes explicatifs compresses absents");
ok(mainSource.includes("questions ouvertes comprises") &&
  mainSource.includes("Écriture désactivée, brouillon gardé"),
  "decision et blocage conserves apres compression");
ok(stylesSource.includes("position: fixed;") &&
  stylesSource.includes("inset: 0;") &&
  stylesSource.includes(".cm-set-rangee") &&
  stylesSource.includes(".omc-stat-rangee-active") &&
  !stylesSource.includes(".cm-apercu-rangee"),
  "shell fixe, sets compact, apercu carte commune");
ok(!stylesSource.includes("text-align: inherit") &&
  !stylesSource.includes("justify-content: inherit"),
  "reset hote sans alignement inherit, boutons centres");
// 0.5.4 : aucun bouton Approuver, statut par chip dans la
// carte, chat sans anticipation en DOM direct, reserve du
// haut inline sur le shell.
ok(!mainSource.includes('"Approuver"') &&
  !mainSource.includes("proposerStatut") &&
  mainSource.includes("cm-barre-compacte"),
  "aucun bouton Approuver, barre compacte sans brouillon");
ok(!mainSource.includes("anticipation: false") &&
  mainSource.includes("hauteurApprise") &&
  mainSource.includes("clavier.anticipation !== false"),
  "chat anticipation hauteur apprise en iframe, modele explorateur");
ok(mainSource.includes('"allow-scripts"') &&
  mainSource.includes('prefixe: "card-maker"') &&
  mainSource.includes('":intention"') &&
  mainSource.includes('":etat"') &&
  mainSource.includes("omc-cadre") &&
  mainSource.includes("cm-cadre"),
  "iframe srcdoc sandbox, pont intentions typees partage");
ok(!mainSource.includes("poserIsolationHote"),
  "isolation DOM direct retiree, iframe seule");
ok(documentIframe.includes('shell.style.setProperty("--omc-reserve-haut", "68px")'),
  "reserve 68 inline sur le shell au rendu");
ok(stylesSource.includes(".cm-barre-compacte .omc-position"),
  "position centree barre compacte");
ok(stylesSource.includes(".omc-chat-envoyer"), "chat send styles partages");
ok(stylesSource.includes(".omc-clavier-natif") &&
  stylesSource.includes("width: 38px"),
  "send 38 stacked above native X slot");
ok(stylesSource.includes(".omc-panneau-filtres") &&
  stylesSource.includes(".omc-segmente-pastille") &&
  stylesSource.includes(".omc-rangee"),
  "composants partages dans styles.css");
ok(mainSource.includes("pointerdown"), "focus guard pointerdown");
// Neuf modules partages vendores et consommes, pas reimplementes.
const partages = internals.modulesPartages;
ok(partages && partages.ComposantsPartages &&
  typeof partages.ComposantsPartages.dock === "function" &&
  typeof partages.ComposantsPartages.panneauFiltres === "function" &&
  typeof partages.ComposantsPartages.rangeeListe === "function" &&
  typeof partages.ComposantsPartages.fiche === "function",
  "composants partages consommes");
// 0.6.4 convergence explorateur : combo, carte statistiques,
// tri pur, meta segmentees consommes du commun, aucun local.
ok(typeof partages.ComposantsPartages.carteStatistiques ===
  "function" && mainSource.includes("carteStatistiques") &&
  mainSource.includes("combo: true") &&
  mainSource.includes("compteResultant") &&
  mainSource.includes("metaLignesCarte") &&
  !mainSource.includes("cm-btn-vue-cartes") &&
  !mainSource.includes("cm-apercu-rangee"),
  "combo carte stats meta segmentees du commun, zero local");
ok(typeof partages.FiltresPartages.trierAgregats === "function" &&
  typeof partages.FiltresPartages.basculerCritere === "function" &&
  mainSource.includes("trisApercu"),
  "tri sections logique pure commune, etat session");
ok(stylesSource.includes(".omc-combo-cellule") &&
  stylesSource.includes(".omc-carte-stats") &&
  stylesSource.includes(".omc-rangee-meta-lignes") &&
  stylesSource.includes("width: 44px") &&
  !stylesSource.includes(".cm-apercu-section"),
  "styles combo carte stats meta dans commun.css");
ok(!mainSource.includes("coût moyen") &&
  !mainSource.includes('" cartes"') &&
  !mainSource.includes("+ \" cartes\""),
  "aucun mot cout moyen ni cartes en resume dans le bundle");
ok(typeof partages.ChatPartage.createBarreChat === "function" &&
  partages.ChatPartage.decisionEntree({ value: "x", mode: null }) === "envoi",
  "chat partage consomme");
ok(typeof partages.AutocompletePartage.installerAutocomplete === "function" &&
  typeof partages.EcriturePartagee.ecrireSiInchange === "function" &&
  typeof partages.EcriturePartagee.appliquerEditionFrontmatter === "function",
  "autocomplete et ecriture partages consommes");
ok(typeof partages.ChromeNatifPartage.geometrieHaut === "function" &&
  partages.ChromeNatifPartage.geometrieHaut({}).reserveContenu === 68,
  "chrome natif geste complet et geometrie partages");
ok(partages.HoteIframePartage &&
  typeof partages.HoteIframePartage.creerHoteIframe === "function" &&
  typeof partages.HoteIframePartage.creerPontIframe === "function" &&
  partages.HoteIframePartage.calculerGeometrieClavier(
    { innerHeight: 874, vvHeight: 546, iframeTop: 0,
      iframeBottom: 874 }).leveeIframe === 328,
  "hote iframe et pont partages consommes");
ok(fs.existsSync(path.join(__dirname, "..", "scripts",
    "bundle_iframe.py")),
  "helper bundling iframe vendore dans scripts");
for (const nom of ["icones.js", "filtres.js", "chrome-natif.js",
    "hote-iframe.js", "composants.js", "chat.js",
    "autocomplete.js", "ecriture.js", "commun.css"]) {
  ok(fs.existsSync(path.join(__dirname, "..", "src", "shared", nom)),
    "module vendore " + nom);
}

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

// File En cours : a_reviser puis questions pending, sans doublon,
// alias fileRevision identique.
ok(internals.fileEnCours(cards).map((c) => c.id).join(",") === idsFile.join(","),
  "fileEnCours equals former revision queue");
ok(file.every((c) => c.statut === "a_reviser" || c.questionsOuvertes.length > 0),
  "en cours, a reviser ou questions pending");
ok(cards.filter((c) => c.statut === "a_reviser" || c.questionsOuvertes.length > 0)
  .length === file.length, "en cours union complete");

// Filtres : chaque famille bout en bout, compte affiche egale
// compte resultant par bascule, multi-choix et recherche inclus.
const familles = internals.FAMILLES_FILTRES.map((f) => f.key);
ok(familles.join(",") ===
  "statut,set,forme,age,chantier,caracteristique,questions,obligatoire,persistant,departement,points_action,cout,passif",
  "thirteen filter families, real fields only");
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
  Object.assign(internals.emptyFilters(), { statut: ["approuvee", "a_reviser"] }));
ok(ou.length === cards.length, "OR inside family");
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
// Cout moyen Apercu en points d'action, demande 31 dec. 2026 :
// moyenne du champ points_action sur les cartes qui en ont,
// jamais le champ cout des employes, aucun signe de dollar,
// denominateur honnete.
const employes = cards.filter((c) => c.forme === "employe");
ok(employes.every((c) => internals.coutCarte(c) !== null), "employes ont un cout");
ok(cards.filter((c) => c.forme !== "employe")
  .every((c) => internals.coutCarte(c) === null), "autres formes sans cout");
ok(employes.every((c) => internals.pointsCarte(c) === null),
  "employes sans points d'action");
const avecPoints = cards.filter((c) => internals.pointsCarte(c) !== null);
const statsGlobales = internals.statsPoints(cards);
ok(statsGlobales.n === avecPoints.length, "points n equals cartes avec points");
ok(Math.abs(statsGlobales.moyenne -
  avecPoints.reduce((somme, c) => somme + Number(c.points_action), 0) /
    avecPoints.length) < 1e-9,
  "points moyenne exacte");
ok(internals.formatResumeCout(cards.length, statsGlobales) ===
  "14 | 2,22 (9)",
  "resume global compresse exact, denominateur honnete");
ok(internals.formatResumeCout(16, { n: 16, moyenne: 2.08 }) ===
  "16 | 2,08", "resume complet sans denominateur");
ok(internals.formatResumeCout(78, { n: 65, moyenne: 2.03 }) ===
  "78 | 2,03 (65)", "resume exemple Nicolas 1er janv. 2027");
ok(internals.formatResumeCout(16, { n: 12, moyenne: 2.08 }) ===
  "16 | 2,08 (12)", "resume sous-ensemble denominateur petit");
ok(internals.formatResumeCout(24, { n: 0, moyenne: null }) ===
  "24 | aucun", "resume aucun point dit sans zero invente");
ok(internals.formatResumeCout(1, { n: 1, moyenne: 3 }) ===
  "1 | 3,00", "resume singulier compresse");
ok(internals.moyenneApercu(78, { n: 65, moyenne: 2.03 }).suffixe ===
  "(65)" && internals.moyenneApercu(78, { n: 78, moyenne: 2.03 })
  .suffixe === "", "moyenne suffixe denominateur sous-ensemble seul");
ok(internals.pointsCarte({ points_action: 0 }) === 0,
  "zero point est une vraie valeur");
ok(internals.pointsCarte({}) === null &&
  internals.pointsCarte({ points_action: "abc" }) === null,
  "points absents ou illisibles null");
for (const key of familles) {
  for (const ligne of agregats[key]) {
    const membres = cards.filter((c) =>
      internals.FAMILLES_FILTRES.find((f) => f.key === key)
        .values(c).map(String).includes(String(ligne.valeur)));
    ok(ligne.compte === membres.length, "stats compte " + key + " " + ligne.valeur);
    ok(ligne.pointsN === membres.filter((c) => internals.pointsCarte(c) !== null).length,
      "stats pointsN " + key + " " + ligne.valeur);
    if (ligne.pointsN === 0) ok(ligne.coutMoyen === null,
      "stats coutMoyen null sans points " + key);
    else ok(Math.abs(ligne.coutMoyen - ligne.pointsSomme / ligne.pointsN) < 1e-9,
      "stats coutMoyen points " + key + " " + ligne.valeur);
    const resume = internals.formatResumeCout(ligne.compte,
      { n: ligne.pointsN, moyenne: ligne.coutMoyen });
    ok(!resume.includes("$"), "apercu sans dollar " + key + " " + ligne.valeur);
    ok(resume.startsWith(ligne.compte + " | ") &&
      !/cartes|coût moyen|filtre/.test(resume),
      "apercu nombre compresse sans mot en trop " + key + " " +
      ligne.valeur);
  }
}
const ligneEmploye = agregats.forme.find((l) => l.valeur === "employe");
ok(ligneEmploye.pointsN === 0 && ligneEmploye.coutMoyen === null,
  "forme employe aucun point, cout employe ignore");
ok(internals.formatResumeCout(ligneEmploye.compte,
  { n: ligneEmploye.pointsN, moyenne: ligneEmploye.coutMoyen }) ===
  "3 | aucun", "employes resume aucun point");
const ligneEvenement = agregats.forme.find((l) => l.valeur === "evenement");
ok(ligneEvenement.pointsN === ligneEvenement.compte,
  "forme evenement points complets");
ok(internals.formatResumeCout(ligneEvenement.compte,
  { n: ligneEvenement.pointsN, moyenne: ligneEvenement.coutMoyen }) ===
  "4 | 2,00", "evenements resume exact");
const ligneCout = agregats.cout.find((l) => l.valeur === "3");
ok(ligneCout && ligneCout.pointsN === 0,
  "famille cout affiche aussi les points, aucun point ici");
ok(agregats.set.length === 2, "apercu par set");
ok(agregats.departement.some((l) => l.valeur === "Demande" && l.compte === 1),
  "apercu par departement reel");
ok(agregats.chantier.length >= 4, "apercu par chantier derive");

const sets = internals.setsResume(cards);
ok(sets.length === 2 && sets.reduce((s, x) => s + x.total, 0) === cards.length,
  "sets resume totals");

// Ecriture chirurgicale : round trip identique, nom seul, aucun
// champ titre cree, statut parmi les trois valeurs reelles.
const original = fs.readFileSync(path.join(dir, "evenement-synthetique.md"), "utf8");
const parsed = internals.parseCardContent("Cartes/evenement-synthetique.md", original);
ok(internals.buildUpdatedContent(parsed, {}) === original, "no change round trip");
const renomme = internals.buildUpdatedContent(parsed, { nom: "La réunion des parapluies rouges" });
// Lignes differentes entre deux contenus, comptees ici dans le
// test : le plugin n'affiche plus de diff, la chirurgie se
// prouve sur les fonctions de construction de contenu.
function lignesDifferent(avant, apres) {
  const a = avant.split("\n");
  const b = apres.split("\n");
  const compte = (lignes) => {
    const map = new Map();
    for (const ligne of lignes) map.set(ligne, (map.get(ligne) || 0) + 1);
    return map;
  };
  const ca = compte(a);
  const cb = compte(b);
  const different = [];
  for (const [ligne, n] of ca) {
    for (let i = (cb.get(ligne) || 0); i < n; i++) different.push(ligne);
  }
  for (const [ligne, n] of cb) {
    for (let i = (ca.get(ligne) || 0); i < n; i++) different.push(ligne);
  }
  return different;
}
const lignesChangees = lignesDifferent(original, renomme);
ok(lignesChangees.length === 2, "nom change, one line");
ok(lignesChangees.every((ligne) => ligne.startsWith("nom:")), "only nom line");
ok(!/^titre:/m.test(renomme), "no titre field created");
const viaTitre = internals.buildUpdatedContent(parsed, { titre: "Autre nom" });
ok(!/^titre:/m.test(viaTitre) && /^nom: Autre nom/m.test(viaTitre),
  "titre edit redirected to nom");
let statutRejete = false;
try {
  internals.buildUpdatedContent(parsed, { statut: "à réviser" });
} catch (e) { statutRejete = true; }
ok(statutRejete, "accented statut rejected");
for (const statut of ["approuvee", "a_reviser"]) {
  const contenu = internals.buildUpdatedContent(parsed, { statut });
  ok(new RegExp("^statut: " + statut + "$", "m").test(contenu), "statut " + statut);
}
ok(!renomme.includes("\u2026"), "contenu jamais de points de suspension");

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

// Reponse chat : bloc question reel, Statut ferme, puce Reponse,
// bloc Decisions attribue, reste identique, annulation exacte.
const chat = internals.buildReponseQuestion(original, parsed,
  parsed.questionsOuvertes[0], "Oui, ils comptent.\nMême fermés.", "2026-12-30");
ok(/- Statut : fermée/.test(chat.content), "chat closes statut");
ok(chat.content.includes("- Réponse : Oui, ils comptent. Même fermés. (Nicolas, 2026-12-30)"),
  "chat reponse line in question block");
ok(chat.content.includes("- Attribution : reponse_nicolas"), "chat attribution");
ok(chat.content.includes(chat.bloc), "chat bloc present");
const reluChat = internals.parseCardContent(parsed.path, chat.content);
ok(reluChat.questionsOuvertes.length === parsed.questionsOuvertes.length - 1,
  "chat question no longer pending");
const lignesChat = lignesDifferent(original, chat.content);
ok(lignesChat.every((ligne) => !ligne.startsWith("nom:") &&
  !ligne.startsWith("statut: a")), "chat surgical, frontmatter intact");
const annule = internals.annulerReponseQuestion(chat.content,
  parsed.questionsOuvertes[0], chat.bloc);
ok(annule !== null && !annule.includes("reponse_nicolas"), "undo removes bloc");
ok(/- Statut : ouverte/.test(annule), "undo reopens statut");
ok(annule.includes("- Réponse : aucune pour l'instant"), "undo reponse reset");
const reluAnnule = internals.parseCardContent(parsed.path, annule);
ok(reluAnnule.questionsOuvertes.length === parsed.questionsOuvertes.length,
  "undo question pending again");
ok(internals.retirerBlocExact(chat.content, "bloc absent") === null,
  "undo refuses missing bloc");
ok(internals.annulerReponseQuestion(chat.content,
  parsed.questionsOuvertes[0], chat.bloc + " modifié") === null,
  "undo refuses modified bloc");
ok(!("diffLines" in internals), "diffLines retire des exports");

// Autocomplete wikiliens : cartes seulement, sans accents.
const suggestions = internals.suggestionsLiens(cards, "reunion parapluies");
ok(suggestions.some((x) => x.id === "SYN-E01"),
  "lien suggestion sans accents");
ok(suggestions.every((x) => x.lien.startsWith("[[Cartes/") &&
  x.lien.includes("|")), "lien vers chemin reel avec alias");
ok(internals.declencheurLien("voir [[reunion", 14).requete === "reunion",
  "declencheur [[");
ok(internals.declencheurLien("voir @syn", 9).requete === "syn",
  "declencheur @");
ok(internals.declencheurLien("texte simple", 12) === null, "aucun declencheur");

// @ icones, 30 dec. 2026 : jetons moteur, apercu, repli.
const iconesRepli = internals.suggestionsIcones(null);
ok(iconesRepli.length === 13, "13 icones moteur en repli");
ok(iconesRepli.find((x) => x.titre === "Éclair").cible === "[icône éclair]",
  "jeton eclair existant");
ok(iconesRepli.find((x) => x.titre === "Social").cible === "[logo Social]",
  "jeton logo existant");
ok(iconesRepli.find((x) => x.titre === "Sablier").cible === "[icône Sablier]",
  "jeton generique sablier");
const iconesChargees = internals.suggestionsIcones({
  icons: { "logo:Test": '<circle cx="50" cy="50" r="40"/>' },
});
ok(iconesChargees.length === 1 &&
  iconesChargees[0].apercuHtml.includes("<svg"),
  "apercu svg icone chargee");
ok(internals.jetonIcone("employe", "Employé") === "[picto employé]",
  "jeton employe existant");

// Layout iPhone 30 dec. 2026 : reset hote et rangee grille.
ok(stylesSource.includes("height: auto;") &&
  stylesSource.includes("white-space: normal;"),
  "reset bouton hote dans commun.css");
ok(stylesSource.includes("grid-template-columns: auto minmax(0, 1fr) auto"),
  "rangee grille comme Livres");
ok(stylesSource.includes("min-height: 132px"), "rangee min-height 132");
ok(mainSource.includes("assetsFolder") &&
  mainSource.includes("non enregistrée"),
  "creation icone gardee par ecriture");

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
    ok(ui.assetsStateLabel(absent).includes("Repli"), "label repli");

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
    ok(avecPolices.includes("Licences polices"), "export licences jointes");
    ok(avecPolices.includes("Licence &lt;test&gt; &amp; avis"), "export licence echappee");
    ok(avecPolices.length > sansPolices.length, "export avec polices plus gros");
    const bundleLicences = await ui.loadAssetsBundle(async (path) => ({
      "Dossier/assets.json": JSON.stringify({
        fonts: [], icons: {}, licenses: ["LICENSE-a.txt", "../secret.txt"] }),
      "Dossier/LICENSE-a.txt": "Texte de licence",
    })[path] || null, "Dossier");
    ok(bundleLicences.licenses.length === 1, "licences lues, chemin refuse ignore");
  }
  // 0.6.5, retours Nicolas 1er janv. 2027.
  ok(internals.STATUTS.length === 2 &&
    !internals.STATUTS.some((s) => s.value === "confirmee"),
    "statuts sans confirmee");
  let confirmeeRejetee = false;
  try {
    internals.buildUpdatedContent(parsed, { statut: "confirmee" });
  } catch (e) { confirmeeRejetee = true; }
  ok(confirmeeRejetee, "ecriture confirmee rejetee");
  ok(internals.counters(cards).approuvees ===
    cards.filter((c) => c.statut === "approuvee").length &&
    !("confirmees" in internals.counters(cards)),
    "compteurs sans confirmees");
  // Obligatoire fusionne badge creux, lecture OU des deux sens.
  const e03 = cards.find((c) => c.id === "SYN-E03");
  ok(e03.obligatoire === true && e03.badge_creux === true,
    "obligatoire seul lu badge creux");
  const e01 = cards.find((c) => c.id === "SYN-E01");
  ok(e01.obligatoire === true && e01.badge_creux === true,
    "obligatoire et badge ensemble");
  const arbreE03 = Core.buildTree(Core.parseNote(
    fs.readFileSync(path.join(dir, "evenement-questions-synthetique.md"),
      "utf8")));
  ok(arbreE03.nodes.some((n) => n.role === "onglet_Projets" &&
    n.fill !== undefined), "face obligatoire onglet present");
  // Age requis evenement, texte Age N oracle, remonte si
  // Finances occupee.
  const ageNode = arbreE03.nodes.find((n) => n.role === "age");
  ok(!ageNode || ageNode.text.startsWith("Âge "),
    "age requis texte complet si present");
  const arbreE01 = Core.buildTree(Core.parseNote(
    fs.readFileSync(path.join(dir, "evenement-synthetique.md"), "utf8")));
  const ageE01 = arbreE01.nodes.find((n) => n.role === "age");
  ok(ageE01 && ageE01.text === "Âge 2", "age requis visible face");
  const carteFinances = Object.assign({}, Core.parseNote(
    fs.readFileSync(path.join(dir, "evenement-synthetique.md"), "utf8")),
    { choix_chantier: ["Finances"], deblocage: "âge 2" });
  const ageRemonte = Core.buildTree(carteFinances).nodes
    .find((n) => n.role === "age");
  ok(ageRemonte && ageRemonte.box_mm[1] < 81,
    "age requis remonte si Finances occupee");
  // Projet : aucun niveau requis dans la boite, face sans
  // deblocage meme avec requis chantier et age.
  const projetRequis = Object.assign({}, Core.parseNote(
    fs.readFileSync(path.join(dir, "projet-synthetique.md"), "utf8")),
    { deblocage: "Demande 3 ou âge 2" });
  const arbreProjet = Core.buildTree(projetRequis);
  ok(!arbreProjet.nodes.some((n) => n.role === "age" ||
    /_numero$/.test(n.role)), "projet sans niveau dans boite");
  // Composition deblocage, round trip et editions.
  for (const carte of cards) {
    ok(internals.composerDeblocage(carte,
      internals.requisChantiers(carte), internals.ageRequis(carte)) ===
      String(carte.deblocage || "").trim(),
      "deblocage round trip " + carte.id);
  }
  ok(internals.composerDeblocage(e01, { RH: "3" }, "2") ===
    "âge 2 ou RH 3", "requis modifie ordre preserve");
  ok(internals.composerDeblocage(e01, { RH: "" }, "") === "",
    "requis et age vides, aucun deblocage");
  ok(internals.composerDeblocage(e01, { RH: "2", Offre: "1" }, "2") ===
    "âge 2 ou RH 2 ou Offre 1", "requis ajoute en fin");
  // Panneau listes et HTML absent, source livree.
  ok(mainSource.includes("omc-filtres-grille") &&
    mainSource.includes("cm-chantier-requis"),
    "listes filtres et requis livres");
  ok(!mainSource.includes('label: "Planche HTML"'),
    "planche HTML absente du panneau filtre");
  ok(mainSource.includes('setTitle("Exporter la planche HTML")'),
    "export planche par commande conserve");
  ok(!mainSource.includes('"Badge creux"'),
    "badge creux absent de l interface");
  ok(stylesSource.includes(".cm-textarea-saveur") &&
    stylesSource.includes("min-height: 152px"), "saveur grossie");
  console.log("OK", checks, "checks");
})().catch((error) => { console.error(error); process.exit(1); });
