"use strict";

/*
 * Card Maker, coquille plugin Obsidian (interface seulement).
 *
 * __MARQUEUR_INTEGRATION__ : en developpement, les neuf lignes
 * require ci-dessous lient le moteur et les modules partages de
 * src/shared/ (copie vendoree de obsidian-iphone-utils, neuf
 * modules, voir src/shared/VERSION). Au build, build.py les
 * retire et concatene modules partages, moteur et cette
 * interface dans le main.js unique que BRAT installe, et
 * commun.css avant les styles propres du plugin.
 *
 * Les composants d'interface viennent des modules partages
 * debugues dans l'explorateur de lectures, jamais reimplementes
 * ici : dock onglets et rangee utilitaire, panneau filtres a
 * chips, rangees liste, fiche fixe, barre chat au pouce,
 * autocomplete wikiliens,
 * ecriture chirurgicale et garde d'empreinte, chrome natif au
 * geste complet, icones et moteur de filtres. Ce fichier ne
 * garde que le metier cartes : vues Apercu, Cartes, Sets et En
 * cours (a droite, vue d'ouverture, aucune barre Filtres),
 * champs selon la forme, vocabulaire, questions pending,
 * confirmation et approbation, chargeur d'assets du vault.
 * Palette
 * orange et vert foret sur anthracite par les variables --omc-*
 * de commun.css, data-omc-palette="cartes" sur la racine de la
 * vue, zero degrade, titres complets, face pure sans zone
 * tactile.
 *
 * Garanties : approbation depuis la fiche seulement,
 * confirmation simple avant ecriture (le diff se voit dans
 * GitHub, demande 31 dec. 2026), empreinte SHA-256 anti
 * ecrasement,
 * brouillon conserve en conflit, ecriture chirurgicale des seuls
 * champs modifies, attribution jamais reecrite, ecriture
 * desactivee par defaut. Aucun champ titre, aucun champ chantier :
 * le nom vit dans nom, le chantier se derive de choix_chantier,
 * projet_chemin, departement_type et interets.
 */

const Core = require("./core.js");
const IconesPartagees = require("./shared/icones.js");
const FiltresPartages = require("./shared/filtres.js");
const ChromeNatifPartage = require("./shared/chrome-natif.js");
const HoteIframePartage = require("./shared/hote-iframe.js");
const ComposantsPartages = require("./shared/composants.js");
const ChatPartage = require("./shared/chat.js");
const AutocompletePartage = require("./shared/autocomplete.js");
const EcriturePartagee = require("./shared/ecriture.js");

const VIEW_TYPE = "card-maker-view";

const DEFAULT_SETTINGS = {
  cardsFolder: "Cartes",
  assetsFolder: "Cartes/assets",
  writeEnabled: false,
  hauteurClavier: 0,
};

const CLASSE_ACTIF = "card-maker-actif";

// __DEBUT_PUR__
// ---------------------------------------------------------------------------
// Utilitaires purs (testables hors Obsidian, partages parent et iframe)
// ---------------------------------------------------------------------------

function asArray(value) {
  if (value === null || value === undefined || value === "") return [];
  return Array.isArray(value) ? value.slice() : [value];
}

function asText(value) {
  if (value === null || value === undefined) return "";
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(", ");
  return String(value).trim();
}

function firstText(obj, keys) {
  for (const key of keys) {
    if (obj && obj[key] !== undefined && obj[key] !== null && asText(obj[key]) !== "") {
      return asText(obj[key]);
    }
  }
  return "";
}

function normalizeKey(key) {
  return String(key || "")
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

function escapeHtml(value) {
  return String(value === null || value === undefined ? "" : value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

// Le SVG vient du moteur local de confiance. On retire quand meme tout
// script ou gestionnaire d'evenement, par defense en profondeur.
function sanitizeSvg(svg) {
  return String(svg || "")
    .replace(/<script[\s\S]*?<\/script\s*>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/javascript:/gi, "");
}

// Empreinte SHA-256 du module partage ecriture.js, garde anti
// ecrasement unifiee avec l'explorateur de lectures.
const sha256Hex = EcriturePartagee.sha256Hex;

// ---------------------------------------------------------------------------
// Chargeur d'assets generique. Les assets de design (polices, logos)
// vivent dans le vault, jamais dans ce code : un manifeste assets.json
// dans le dossier regle decrit les polices et les icones a charger.
// Format du manifeste :
//   { "fonts": [ { "family": "...", "weight": 400, "style": "normal",
//                  "file": "fonts/exemple.woff2.b64" } ],
//     "icons": { "cle:exemple": "icons/exemple.svg",
//                "autre-cle": { "file": "icons/autre.svg",
//                               "color": "#rrggbb" } } }
// Les fichiers de police sont du woff2 encode en base64 texte, pour
// passer par la lecture texte du vault. Avec "color", le jeton
// currentColor du SVG est substitue au chargement ; sans "color", le
// jeton est conserve et le moteur applique la couleur du noeud.
// Tout echec (manifeste absent ou illisible, fichier manquant) laisse
// le rendu de repli en place, rien ne casse.
// ---------------------------------------------------------------------------

function normalizeVaultPath(path) {
  const parts = String(path || "")
    .replace(/\\/g, "/")
    .split("/")
    .map((part) => part.trim())
    .filter((part) => part !== "" && part !== ".");
  if (parts.some((part) => part === "..")) return null;
  return parts.join("/");
}

// Joint un chemin relatif du manifeste au dossier des assets.
// Refuse chemins absolus, schemas et segments "..".
function joinVaultPath(folder, relative) {
  const rel = String(relative || "").trim().replace(/\\/g, "/");
  if (!rel || rel.startsWith("/") || /^[a-z][a-z0-9+.-]*:/i.test(rel)) {
    return null;
  }
  const base = normalizeVaultPath(folder);
  const tail = normalizeVaultPath(rel);
  if (base === null || !tail) return null;
  return base ? base + "/" + tail : tail;
}

function parseAssetsManifest(text) {
  let data;
  try {
    data = JSON.parse(String(text || ""));
  } catch (error) {
    return null;
  }
  if (!data || typeof data !== "object" || Array.isArray(data)) return null;
  const fonts = [];
  if (Array.isArray(data.fonts)) {
    for (const entry of data.fonts) {
      if (!entry || typeof entry !== "object") continue;
      const family = String(entry.family || "").trim();
      const file = String(entry.file || "").trim();
      if (!family || !file || joinVaultPath("", file) === null) continue;
      let weight = parseInt(entry.weight, 10);
      if (!isFinite(weight)) weight = 400;
      weight = Math.max(100, Math.min(900, weight));
      const style = ["normal", "italic", "oblique"].includes(entry.style)
        ? entry.style
        : "normal";
      fonts.push({ family, weight, style, file });
    }
  }
  const icons = {};
  if (data.icons && typeof data.icons === "object" && !Array.isArray(data.icons)) {
    for (const key of Object.keys(data.icons)) {
      const value = data.icons[key];
      let file = "";
      let color = null;
      if (typeof value === "string") {
        file = value.trim();
      } else if (value && typeof value === "object") {
        file = String(value.file || "").trim();
        if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(value.color || ""))) {
          color = String(value.color);
        }
      }
      if (!key.trim() || !file || joinVaultPath("", file) === null) continue;
      icons[key] = { file, color };
    }
  }
  const licenses = [];
  if (Array.isArray(data.licenses)) {
    for (const entry of data.licenses) {
      const file = String(entry || "").trim();
      if (file && joinVaultPath("", file) !== null) licenses.push(file);
    }
  }
  return { fonts, icons, licenses };
}

// Contenu interne d'un SVG (sans la balise svg externe), nettoye des
// scripts et gestionnaires d'evenement. Retourne null si illisible.
function extractSvgInner(svgText, color) {
  const text = String(svgText || "")
    .replace(/<\?xml[\s\S]*?\?>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "");
  const match = text.match(/<svg\b[^>]*>([\s\S]*?)<\/svg\s*>/i);
  if (!match) return null;
  let inner = match[1].trim();
  if (!inner) return null;
  inner = inner
    .replace(/<script[\s\S]*?<\/script\s*>/gi, "")
    .replace(/\son\w+\s*=\s*"[^"]*"/gi, "")
    .replace(/\son\w+\s*=\s*'[^']*'/gi, "")
    .replace(/javascript:/gi, "");
  if (color) inner = inner.split("currentColor").join(color);
  return inner || null;
}

function base64ToArrayBuffer(base64) {
  const clean = String(base64 || "").replace(/\s+/g, "");
  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) return null;
  try {
    if (typeof atob === "function") {
      const binary = atob(clean);
      const bytes = new Uint8Array(binary.length);
      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
      return bytes.buffer;
    }
    if (typeof Buffer !== "undefined") {
      const buf = Buffer.from(clean, "base64");
      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);
    }
  } catch (error) {
    return null;
  }
  return null;
}

// Lit le manifeste et tous les fichiers references, via readText
// (chemin normalise -> texte ou null). Ne leve jamais : l'etat
// retourne dit ok, partial, absent ou error, avec les erreurs par
// fichier. Les polices reviennent en base64 texte, a appliquer par
// applyAssetFonts ; les icones en contenu SVG interne, pret pour le
// moteur.
async function loadAssetsBundle(readText, folder) {
  const base = normalizeVaultPath(folder) || "";
  const state = {
    status: "absent",
    folder: base,
    fonts: [],
    icons: {},
    licenses: [],
    fontCount: 0,
    iconCount: 0,
    errors: [],
  };
  let manifestText = null;
  try {
    manifestText = await readText(joinVaultPath(base, "assets.json"));
  } catch (error) {
    manifestText = null;
  }
  if (manifestText === null || manifestText === undefined) {
    state.errors.push("manifeste introuvable");
    return state;
  }
  const manifest = parseAssetsManifest(manifestText);
  if (!manifest) {
    state.status = "error";
    state.errors.push("manifeste illisible");
    return state;
  }
  for (const font of manifest.fonts) {
    let text = null;
    try {
      text = await readText(joinVaultPath(base, font.file));
    } catch (error) {
      text = null;
    }
    if (text === null || text === undefined || !base64ToArrayBuffer(text)) {
      state.errors.push("police manquante ou illisible : " + font.file);
      continue;
    }
    state.fonts.push(Object.assign({}, font, { base64: String(text).trim() }));
  }
  for (const key of Object.keys(manifest.icons)) {
    const entry = manifest.icons[key];
    let text = null;
    try {
      text = await readText(joinVaultPath(base, entry.file));
    } catch (error) {
      text = null;
    }
    const inner =
      text === null || text === undefined
        ? null
        : extractSvgInner(text, entry.color);
    if (!inner) {
      state.errors.push("icône manquante ou illisible : " + entry.file);
      continue;
    }
    state.icons[key] = inner;
  }
  for (const file of manifest.licenses || []) {
    try {
      const text = await readText(joinVaultPath(base, file));
      if (text) state.licenses.push({ file, text: String(text) });
    } catch (error) { /* licence illisible, export sans elle. */ }
  }
  state.fontCount = state.fonts.length;
  state.iconCount = Object.keys(state.icons).length;
  const wanted = manifest.fonts.length + Object.keys(manifest.icons).length;
  if (wanted === 0) {
    state.status = "error";
    state.errors.push("manifeste vide");
  } else if (state.errors.length === 0) {
    state.status = "ok";
  } else if (state.fontCount + state.iconCount > 0) {
    state.status = "partial";
  } else {
    state.status = "error";
  }
  return state;
}

function fontFaceCss(font) {
  if (!font || !font.family || !font.base64) return "";
  const clean = String(font.base64).replace(/\s+/g, "");
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) return "";
  return '@font-face { font-family: "' + escapeCssString(font.family) +
    '"; font-weight: ' + (font.weight || 400) + "; font-style: " +
    (font.style || "normal") + '; src: url(data:font/woff2;base64,' +
    clean + ') format("woff2"); }';
}

function escapeCssString(value) {
  return String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}

// Applique les polices du bundle au document : FontFace d'abord,
// repli @font-face en data URI dans un element style si FontFace
// echoue ou tarde trop. env est injectable pour les tests :
// { document, FontFace, timeoutMs }. Retourne { loaded, faces,
// styleEl, errors }, faces et styleEl a retirer au rechargement.
async function applyAssetFonts(fonts, env) {
  const doc =
    (env && env.document) ||
    (typeof document !== "undefined" ? document : null);
  const FontFaceCtor =
    (env && env.FontFace) ||
    (typeof FontFace !== "undefined" ? FontFace : null);
  const timeoutMs = (env && env.timeoutMs) || 2500;
  const result = { loaded: 0, faces: [], styleEl: null, errors: [] };
  if (!doc || !fonts || fonts.length === 0) return result;
  const fallbackRules = [];
  await Promise.all(
    fonts.map(async (font) => {
      const buffer = base64ToArrayBuffer(font.base64);
      let ok = false;
      if (buffer && FontFaceCtor && doc.fonts && doc.fonts.add) {
        try {
          const face = new FontFaceCtor(font.family, buffer, {
            weight: String(font.weight),
            style: font.style,
          });
          await Promise.race([
            face.load(),
            new Promise((resolve, reject) =>
              setTimeout(() => reject(new Error("delai depasse")), timeoutMs)
            ),
          ]);
          doc.fonts.add(face);
          result.faces.push(face);
          ok = true;
        } catch (error) {
          ok = false;
        }
      }
      if (!ok && font.base64) {
        const rule = fontFaceCss(font);
        if (rule) fallbackRules.push(rule);
        ok = true;
      }
      if (ok) result.loaded++;
      else result.errors.push("police non chargee : " + font.family);
    })
  );
  if (fallbackRules.length && doc.createElement && doc.head) {
    const styleEl = doc.createElement("style");
    styleEl.id = "cm-assets-fonts";
    styleEl.textContent = fallbackRules.join("\n");
    doc.head.appendChild(styleEl);
    result.styleEl = styleEl;
  }
  return result;
}

function assetsStateLabel(state) {
  if (!state || state.status === "inconnu") {
    return "Non chargés";
  }
  const folder = state.folder || DEFAULT_SETTINGS.assetsFolder;
  if (state.status === "ok" || state.status === "partial") {
    let label = folder + " : " + state.fontCount +
      " polices, " + state.iconCount + " icônes";
    if (state.status === "partial" && state.errors.length) {
      label += ". Manquants : " + state.errors.join(" ; ");
    }
    return label;
  }
  return "Repli générique, manifeste absent ou illisible : " + folder;
}

// ---------------------------------------------------------------------------
// Lecture d'une note carte : frontmatter YAML simple et sections markdown.
// Le parseur couvre le sous-ensemble utile ici : scalaires, listes en ligne
// [a, b], listes en bloc "- item", et listes de petits objets "- cle: valeur".
// Tout le reste est conserve tel quel dans le contenu brut, jamais reformate.
// ---------------------------------------------------------------------------

function parseScalar(raw) {
  const value = String(raw).trim();
  if (value === "") return "";
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  if (value.startsWith("[") && value.endsWith("]")) {
    const inner = value.slice(1, -1).trim();
    if (!inner) return [];
    return inner.split(",").map((part) => parseScalar(part));
  }
  if (/^(true|false)$/i.test(value)) return value.toLowerCase() === "true";
  if (/^-?\d+(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

function splitFrontmatter(content) {
  const text = String(content || "");
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  if (!match) return { frontmatterRaw: "", body: text, hasFrontmatter: false };
  return {
    frontmatterRaw: match[1],
    body: text.slice(match[0].length),
    hasFrontmatter: true,
  };
}

function parseFrontmatter(raw) {
  const data = {};
  const lines = String(raw || "").split(/\r?\n/);
  let currentKey = null;
  let currentItem = null;
  for (const line of lines) {
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const itemMatch = line.match(/^(\s*)-\s+(.*)$/);
    if (itemMatch && currentKey) {
      if (!Array.isArray(data[currentKey])) data[currentKey] = [];
      const rest = itemMatch[2];
      const kv = rest.match(/^([^:\s][^:]*):\s*(.*)$/);
      if (kv) {
        currentItem = {};
        currentItem[kv[1].trim()] = parseScalar(kv[2]);
        data[currentKey].push(currentItem);
      } else {
        currentItem = null;
        data[currentKey].push(parseScalar(rest));
      }
      continue;
    }
    const nestedMatch = line.match(/^\s+([^:\s][^:]*):\s*(.*)$/);
    if (nestedMatch && currentItem) {
      currentItem[nestedMatch[1].trim()] = parseScalar(nestedMatch[2]);
      continue;
    }
    const keyMatch = line.match(/^([^:\s][^:]*):\s*(.*)$/);
    if (keyMatch) {
      currentKey = keyMatch[1].trim();
      currentItem = null;
      const value = keyMatch[2];
      data[currentKey] = value.trim() === "" ? "" : parseScalar(value);
    }
  }
  return data;
}

function splitSections(body) {
  const sections = [];
  const lines = String(body || "").split(/\r?\n/);
  let current = { heading: "", level: 0, lines: [] };
  sections.push(current);
  for (const line of lines) {
    const match = line.match(/^(#{1,6})\s+(.*)$/);
    if (match) {
      current = { heading: match[2].trim(), level: match[1].length, lines: [] };
      sections.push(current);
    } else {
      current.lines.push(line);
    }
  }
  return sections.map((section) => ({
    heading: section.heading,
    level: section.level,
    text: section.lines.join("\n").replace(/^\n+|\n+$/g, ""),
  }));
}

function findSection(sections, names) {
  const wanted = names.map(normalizeKey);
  return sections.find((section) => wanted.includes(normalizeKey(section.heading))) || null;
}

const TEXT_HEADINGS = ["Texte", "Text", "Effet", "Effect", "Description"];
const FLAVOR_HEADINGS = ["Saveur", "Flavor", "Flavour", "Citation"];
const DECISION_HEADINGS = ["Décisions", "Decisions", "Decision", "Historique"];
const QUESTION_HEADINGS = ["Questions", "Questions ouvertes", "Open questions"];

function questionText(item) {
  if (item === null || item === undefined) return "";
  if (typeof item === "object") {
    return firstText(item, ["texte", "text", "question", "libelle", "label", "titre", "title"]);
  }
  return asText(item);
}

function extractOpenQuestions(frontmatter, sections) {
  const questions = [];
  const seen = new Set();
  const add = (item, source, attributionForcee) => {
    const text = questionText(item);
    if (!text) return;
    const key = normalizeKey(text);
    if (seen.has(key)) return;
    seen.add(key);
    const attribution = attributionForcee ||
      (item && typeof item === "object"
        ? firstText(item, ["attribution", "auteur", "author", "par", "by", "source"])
        : "");
    questions.push({ texte: text, attribution, source });
  };
  for (const key of ["questions_ouvertes", "open_questions", "questions"]) {
    for (const item of asArray(frontmatter[key])) add(item, "frontmatter");
  }
  const section = findSection(sections, QUESTION_HEADINGS);
  if (section) {
    // Format reel des notes : un sous-titre par question, avec des
    // puces Statut et Source. splitSections a deja separe chaque
    // sous-titre en section propre, on lit les sections suivantes.
    const indexSection = sections.indexOf(section);
    let blocs = 0;
    for (let i = indexSection + 1; i < sections.length; i++) {
      const sous = sections[i];
      if (sous.level <= section.level) break;
      blocs += 1;
      if (!/Statut\s*:\s*ouverte/i.test(sous.text)) continue;
      const sourceMatch = sous.text.match(/^\s*-\s*Source\s*:\s*(.+)$/im);
      add(sous.heading, "body", sourceMatch ? sourceMatch[1].trim() : "");
    }
    if (!blocs) {
      for (const line of section.text.split(/\r?\n/)) {
        const open = line.match(/^\s*-\s*\[\s\]\s*(.+)$/);
        if (open) {
          add(open[1], "body");
          continue;
        }
        if (/^\s*-\s*\[[xX]\]/.test(line)) continue;
        const plain = line.match(/^\s*-\s+(.+)$/);
        if (plain && !section.text.includes("[ ]")) add(plain[1], "body");
      }
    }
  }
  return questions;
}

function parseCardContent(path, content) {
  const { frontmatterRaw, body, hasFrontmatter } = splitFrontmatter(content);
  const frontmatter = parseFrontmatter(frontmatterRaw);
  const sections = splitSections(body);
  const textSection = findSection(sections, TEXT_HEADINGS);
  const flavorSection = findSection(sections, FLAVOR_HEADINGS);
  let texte = textSection ? textSection.text : firstText(frontmatter, ["texte", "text", "effet"]);
  if (!texte && !textSection) {
    const intro = sections.find((section) => section.level === 0);
    texte = intro ? intro.text : "";
  }
  const saveur = flavorSection
    ? flavorSection.text
    : firstText(frontmatter, ["saveur", "flavor", "flavour"]);
  const titre = firstText(frontmatter, ["nom", "name", "titre", "title"]);
  const statut = firstText(frontmatter, ["statut", "status", "etat"]);
  const questionsOuvertes = extractOpenQuestions(frontmatter, sections);
  const card = {
    path,
    id: firstText(frontmatter, ["id", "code", "ref"]),
    titre,
    title: titre,
    statut,
    status: statut,
    set: firstText(frontmatter, ["set", "collection", "serie"]),
    forme: firstText(frontmatter, ["forme", "shape", "type", "format"]),
    projet_chemin: asArray(frontmatter.projet_chemin),
    departement_type: frontmatter.departement_type,
    interets: asArray(frontmatter.interets),
    traits: asArray(frontmatter.traits),
    passif: frontmatter.passif,
    ovales: frontmatter.ovales,
    stats_depart: frontmatter.stats_depart,
    porte: frontmatter.porte,
    piste: frontmatter.piste,
    nombre_base: frontmatter.nombre_base,
    declencheuse: frontmatter.declencheuse,
    persistant: frontmatter.persistant,
    obligatoire: frontmatter.obligatoire,
    badge_creux: frontmatter.badge_creux,
    deblocage_dans_boite: frontmatter.deblocage_dans_boite,
    age: firstText(frontmatter, ["age", "âge", "tranche_age"]),
    points_action: frontmatter.points_action,
    cout: frontmatter.cout !== undefined ? frontmatter.cout : frontmatter["coût"],
    tag: frontmatter.tag !== undefined ? frontmatter.tag : frontmatter.tags,
    deblocage: firstText(frontmatter, ["deblocage", "déblocage", "unlock", "condition"]),
    choix_chantier: asArray(frontmatter.choix_chantier),
    texte,
    text: texte,
    saveur,
    flavor: saveur,
    questionsOuvertes,
    openQuestions: questionsOuvertes,
    frontmatter,
    data: frontmatter,
    body,
    sections,
    hasFrontmatter,
    rawContent: String(content || ""),
  };
  if (typeof Core !== "undefined" && Core && Core.parseNote) {
    try {
      const parsed = Core.parseNote(String(content || ""));
      const keep = { path: card.path, titre: card.titre, title: card.title,
        statut: card.statut, status: card.status, texte: card.texte,
        text: card.text, saveur: card.saveur, flavor: card.flavor,
        questionsOuvertes: card.questionsOuvertes,
        openQuestions: card.openQuestions, frontmatter: card.frontmatter,
        data: card.data, body: card.body, sections: card.sections,
        hasFrontmatter: card.hasFrontmatter, rawContent: card.rawContent };
      Object.assign(card, parsed, keep);
      card.nom = parsed.nom || card.titre;
      card.titre = card.nom; card.title = card.nom;
      if (!card.texte && parsed._texte) { card.texte = parsed._texte; card.text = parsed._texte; }
      if (!card.saveur && parsed._saveur) { card.saveur = parsed._saveur; card.flavor = parsed._saveur; }
    } catch (e) { card.coreParseError = String(e && e.message || e); }
  }
  card.statutBrut = statut;
  if (card.statut === "confirmee") {
    card.statut = "approuvee";
    card.status = "approuvee";
  }
  // Obligatoire et badge creux, meme sens prouve : 7 cartes,
  // toujours les deux ensemble, regles 22 nov. 2026, badge
  // creux marque des obligatoires. Lecture tolerante OU,
  // un seul controle, ecriture des deux champs en accord.
  const obligatoire = Boolean(frontmatter.obligatoire ||
    frontmatter.badge_creux);
  card.obligatoire = obligatoire;
  card.badge_creux = obligatoire;
  return card;
}

// ---------------------------------------------------------------------------
// Vocabulaire reel des notes et familles de filtres.
// Aucun champ chantier, aucun champ titre dans les notes : le nom
// vit dans nom, le chantier se derive de quatre champs.
// ---------------------------------------------------------------------------

// 1er janv. 2027, Nicolas : juste approuvee existe. Une note
// confirmee se lit approuvee, jamais reecrite sans feu vert.
const STATUTS = [
  { value: "a_reviser", label: "À réviser" },
  { value: "approuvee", label: "Approuvée" },
];
const STATUT_LABELS = { a_reviser: "À réviser", approuvee: "Approuvée" };
const FORMES_LABELS = {
  evenement: "Événement", projet: "Projet", departement: "Département",
  employe: "Employé", type: "Type",
};
const CHANTIERS = (typeof Core !== "undefined" && Core && Core.CHANTIERS) ||
  ["Projets", "Offre", "Demande", "RH", "IT", "Finances"];
const CARACTERISTIQUES = (typeof Core !== "undefined" && Core && Core.CARAC_NAMES) ||
  ["Social", "Environnemental", "Gouvernance", "Légal", "Criminel", "Performance"];

// Union ordonnee des quatre champs qui portent un chantier.
function chantiersDerives(card) {
  const vus = new Set();
  const ajouter = (valeur) => {
    for (const item of asArray(valeur)) {
      const texte = asText(item);
      if (CHANTIERS.includes(texte)) vus.add(texte);
    }
  };
  ajouter(card.choix_chantier);
  ajouter(card.projet_chemin);
  ajouter(card.departement_type);
  ajouter(card.interets);
  return CHANTIERS.filter((chantier) => vus.has(chantier));
}

function caracteristiques(card) {
  return asArray(card.tag).map(asText).filter(Boolean);
}

function texteRechercheCarte(card) {
  return [
    card.nom, card.titre, card.id, card.texte, card.saveur,
    caracteristiques(card).join(" "),
    (card.questionsOuvertes || []).map((q) => q.texte).join(" "),
  ].join(" ");
}

const FAMILLES_FILTRES = [
  { key: "statut", label: "Statut", options: STATUTS.map((s) => s.value),
    labels: STATUT_LABELS, values: (card) => (card.statut ? [card.statut] : []) },
  { key: "set", label: "Set", values: (card) => (card.set ? [card.set] : []) },
  { key: "forme", label: "Forme", options: Object.keys(FORMES_LABELS),
    labels: FORMES_LABELS, values: (card) => (card.forme ? [card.forme] : []) },
  { key: "age", label: "Âge", options: ["1", "2", "3", "4", "sans"],
    labels: { sans: "Sans âge" },
    values: (card) => [card.age === "" || card.age === null || card.age === undefined
      ? "sans" : String(card.age)] },
  { key: "chantier", label: "Chantier", options: CHANTIERS.slice(),
    values: (card) => chantiersDerives(card) },
  { key: "caracteristique", label: "Caractéristique",
    options: CARACTERISTIQUES.slice(), values: (card) => caracteristiques(card) },
  { key: "questions", label: "Questions", options: ["avec", "sans"],
    labels: { avec: "Avec questions", sans: "Sans question" },
    values: (card) => [card.questionsOuvertes.length > 0 ? "avec" : "sans"] },
  { key: "obligatoire", label: "Obligatoire", options: ["oui", "non"],
    labels: { oui: "Obligatoire", non: "Non obligatoire" },
    values: (card) => [card.obligatoire ? "oui" : "non"] },
  { key: "persistant", label: "Persistant", options: ["oui", "non"],
    labels: { oui: "Persistant", non: "Non persistant" },
    values: (card) => [card.persistant ? "oui" : "non"] },
  { key: "departement", label: "Département",
    options: CHANTIERS.concat(["sans"]),
    labels: { sans: "Sans département" },
    values: (card) => [asText(card.departement_type) || "sans"] },
  { key: "points_action", label: "Points d'action",
    options: ["0", "1", "2", "3", "4", "sans"],
    labels: { sans: "Sans points" },
    values: (card) => [card.points_action === undefined ||
      card.points_action === null || card.points_action === ""
      ? "sans" : String(card.points_action)] },
  { key: "cout", label: "Coût",
    options: (cards) => Array.from(new Set(cards.map((card) =>
      coutCarte(card) === null ? "sans" : String(coutCarte(card)))))
      .sort((a, b) => a === "sans" ? 1 : b === "sans" ? -1 :
        Number(a) - Number(b)),
    labels: { sans: "Sans coût" },
    values: (card) => [coutCarte(card) === null
      ? "sans" : String(coutCarte(card))] },
  { key: "passif", label: "Passif",
    options: ["ap", "ep", "activer", "bureau", "sans"],
    labels: { sans: "Sans passif" },
    values: (card) => [asText(card.passif) || "sans"] },
];

// Le champ cout reel du frontmatter, porte par les employes.
// Il sert a la famille de filtre Cout et a la fiche, jamais a
// l'Apercu : le cout moyen de l'Apercu, ce sont des points
// d'action, rappel de Nicolas le 31 dec. 2026.
function coutCarte(card) {
  if (!card || card.cout === undefined || card.cout === null ||
      card.cout === "") return null;
  const nombre = Number(card.cout);
  return Number.isFinite(nombre) ? nombre : null;
}

// Points d'action d'une carte, champ points_action. Zero est
// une vraie valeur, absent ou illisible vaut null, jamais zero
// invente.
// Deblocage compose depuis la conception : bouton par chantier,
// champ requis facultatif a cote, age requis separe. Ordre des
// branches d'origine preserve, round trip sans changement
// identique, branches inconnues conservees telles quelles.
function branchesDeblocage(card) {
  if (typeof Core !== "undefined" && Core && Core.parseDeblocage) {
    return Core.parseDeblocage(card && card.deblocage);
  }
  return [];
}
function requisChantiers(card) {
  const requis = {};
  for (const [nom, niveau] of branchesDeblocage(card)) {
    if (CHANTIERS.includes(nom)) requis[nom] = niveau;
  }
  return requis;
}
function ageRequis(card) {
  for (const [nom, niveau] of branchesDeblocage(card)) {
    if (nom.toLowerCase().indexOf("âge") === 0) return niveau;
  }
  const brut = String((card && card.deblocage) || "").trim();
  return /^\d+$/.test(brut) ? Number(brut) : null;
}
function composerDeblocage(card, requis, ageReq) {
  const brut = String((card && card.deblocage) || "").trim();
  if (/^\d+$/.test(brut) && !Object.keys(requis || {}).length) {
    return ageReq === "" || ageReq === null || ageReq === undefined
      ? "" : String(ageReq);
  }
  const branches = [];
  const vus = new Set();
  for (const [nom, niveau] of branchesDeblocage(card)) {
    if (CHANTIERS.includes(nom)) {
      vus.add(nom);
      const valeur = requis ? requis[nom] : niveau;
      if (valeur !== "" && valeur !== null && valeur !== undefined) {
        branches.push(nom + " " + valeur);
      }
    } else if (nom.toLowerCase().indexOf("âge") === 0) {
      vus.add("âge");
      if (ageReq !== "" && ageReq !== null && ageReq !== undefined) {
        branches.push("âge " + ageReq);
      }
    } else {
      branches.push(nom + " " + niveau);
    }
  }
  for (const chantier of CHANTIERS) {
    const valeur = requis ? requis[chantier] : undefined;
    if (!vus.has(chantier) && valeur !== "" && valeur !== null &&
        valeur !== undefined) {
      branches.push(chantier + " " + valeur);
    }
  }
  if (!vus.has("âge") && ageReq !== "" && ageReq !== null &&
      ageReq !== undefined) {
    branches.push("âge " + ageReq);
  }
  return branches.join(" ou ");
}

function pointsCarte(card) {
  if (!card || card.points_action === undefined ||
      card.points_action === null || card.points_action === "") return null;
  const nombre = Number(card.points_action);
  return Number.isFinite(nombre) ? nombre : null;
}

function statsPoints(cards) {
  const avec = cards.map(pointsCarte).filter((points) => points !== null);
  const somme = avec.reduce((total, points) => total + points, 0);
  return {
    n: avec.length,
    somme,
    moyenne: avec.length ? somme / avec.length : null,
  };
}

// Resume Apercu compresse, demande 1er janv. 2027 : nombre,
// barre verticale, moyenne en points d'action, virgule
// francaise, aucun signe de dollar, aucun mot en trop.
// Denominateur en petit entre parentheses quand seul un
// sous-ensemble a des points, sans lui la moyenne trompe.
// Aucun point dit "aucun", jamais zero invente.
function moyenneApercu(total, stats) {
  if (!stats || !stats.n || stats.moyenne === null ||
      stats.moyenne === undefined) {
    return { texte: "aucun", suffixe: "" };
  }
  return {
    texte: stats.moyenne.toFixed(2).replace(".", ","),
    suffixe: stats.n === total ? "" : "(" + stats.n + ")",
  };
}

function formatResumeCout(total, stats) {
  const moyenne = moyenneApercu(total, stats);
  return total + " | " + moyenne.texte +
    (moyenne.suffixe ? " " + moyenne.suffixe : "");
}

const moteurFiltres = FiltresPartages.createEngine(FAMILLES_FILTRES, texteRechercheCarte);
const TRIS = [
  { value: "id", label: "Id" },
  { value: "titre", label: "Titre" },
  { value: "age", label: "Âge" },
  { value: "statut", label: "Statut" },
];

function emptyFilters() {
  const filtres = moteurFiltres.empty();
  filtres.tri = "id";
  return filtres;
}

function normaliserFiltres(filters) {
  const filtres = moteurFiltres.normaliser(filters);
  filtres.tri = TRIS.some((tri) => tri.value === (filters && filters.tri))
    ? filters.tri : "id";
  return filtres;
}

function filterOptions(cards, key) {
  return moteurFiltres.options(cards, key);
}

function applyFilters(cards, filters) {
  return moteurFiltres.apply(cards, normaliserFiltres(filters));
}

// Compte affiche sur un chip egale compte resultant si on bascule
// ce chip, multi-choix et recherche inclus.
function filterOptionCounts(cards, filters, key) {
  return moteurFiltres.counts(cards, normaliserFiltres(filters), key);
}

function questionOptionCounts(cards, filters) {
  return filterOptionCounts(cards, filters, "questions");
}

function counters(cards) {
  return {
    total: cards.length,
    aReviser: cards.filter((card) => card.statut === "a_reviser").length,
    approuvees: cards.filter((card) => card.statut === "approuvee").length,
    questions: cards.reduce((sum, card) => sum + card.questionsOuvertes.length, 0),
    avecQuestions: cards.filter((card) => card.questionsOuvertes.length > 0).length,
  };
}

function comparerId(a, b) {
  return String(a.id || a.path).localeCompare(String(b.id || b.path), "fr",
    { numeric: true });
}

function trierCartes(cards, tri) {
  const copie = cards.slice();
  if (tri === "titre") {
    copie.sort((a, b) => String(a.nom || a.titre || "").localeCompare(
      String(b.nom || b.titre || ""), "fr") || comparerId(a, b));
  } else if (tri === "age") {
    const rang = (card) => {
      const age = Number(card.age);
      return Number.isFinite(age) && card.age !== "" && card.age != null ? age : 99;
    };
    copie.sort((a, b) => rang(a) - rang(b) || comparerId(a, b));
  } else if (tri === "statut") {
    const rang = (card) => {
      const index = STATUTS.findIndex((s) => s.value === card.statut);
      return index === -1 ? 99 : index;
    };
    copie.sort((a, b) => rang(a) - rang(b) || comparerId(a, b));
  } else {
    copie.sort(comparerId);
  }
  return copie;
}

// File En cours : les cartes a_reviser, puis les cartes avec
// questions pending (Statut ouverte dans le format reel) pas
// encore dans la file, ordre id dans chaque groupe, sans doublon.
// Deux categories, une seule file, comme la file de revision de
// la 0.4.0 renommee En cours.
function fileEnCours(cards) {
  const aReviser = trierCartes(
    cards.filter((card) => card.statut === "a_reviser"), "id");
  const deja = new Set(aReviser.map((card) => card.path));
  const avecQuestions = trierCartes(
    cards.filter((card) => card.questionsOuvertes.length > 0 && !deja.has(card.path)),
    "id");
  return aReviser.concat(avecQuestions);
}

// Alias garde pour les tests et appels existants.
function fileRevision(cards) { return fileEnCours(cards); }

// Agregations pour l'Apercu, calculees sur l'ensemble passe (les
// cartes filtrees) : par valeur, nombre de cartes, denominateur
// et cout moyen en points d'action sur les seules cartes qui
// ont des points, avec leur nombre. Analogue livres : nombre
// et moyenne.
function agregations(cards) {
  const resultat = {};
  for (const famille of FAMILLES_FILTRES) {
    const lignes = [];
    for (const valeur of moteurFiltres.options(cards, famille.key)) {
      const membres = cards.filter((card) =>
        (famille.values(card) || []).map(String).includes(String(valeur)));
      const points = statsPoints(membres);
      lignes.push({
        valeur,
        compte: membres.length,
        denominateur: cards.length,
        pointsN: points.n,
        pointsSomme: points.somme,
        coutMoyen: points.moyenne,
      });
    }
    resultat[famille.key] = lignes;
  }
  return resultat;
}

function setsResume(cards) {
  const parSet = new Map();
  for (const card of cards) {
    const nom = card.set || "Sans set";
    if (!parSet.has(nom)) parSet.set(nom, []);
    parSet.get(nom).push(card);
  }
  return Array.from(parSet.entries())
    .sort((a, b) => a[0].localeCompare(b[0], "fr"))
    .map(([nom, cartes]) => {
      const formes = {};
      for (const card of cartes) formes[card.forme] = (formes[card.forme] || 0) + 1;
      return {
        nom,
        total: cartes.length,
        approuvees: cartes.filter((card) => card.statut === "approuvee").length,
        aReviser: cartes.filter((card) => card.statut === "a_reviser").length,
        questions: cartes.reduce((sum, card) => sum + card.questionsOuvertes.length, 0),
        formes,
      };
    });
}

// ---------------------------------------------------------------------------
// Écriture chirurgicale : on ne touche que les lignes des champs modifies
// et le corps des sections modifiees. Tout le reste, attribution comprise,
// est recopie a l'identique.
// ---------------------------------------------------------------------------

function yamlScalar(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "number" || typeof value === "boolean") return String(value);
  const text = String(value);
  if (text === "") return '""';
  if (/[:#\[\]{},&*!|>'"%@`]/.test(text) || /^\s|\s$/.test(text) || /^-/.test(text)) {
    return '"' + text.replace(/\\/g, "\\\\").replace(/"/g, '\\"') + '"';
  }
  return text;
}

function yamlLinesFor(key, value) {
  if (Array.isArray(value)) {
    if (value.length === 0) return [key + ": []"];
    return [key + ":"].concat(value.map((item) => "  - " + yamlScalar(questionText(item) || item)));
  }
  return [key + ": " + yamlScalar(value)];
}

// Remplace (ou ajoute) une cle de frontmatter par l'ecriture
// chirurgicale du module partage : seuls les champs modifies
// sont reecrits, toutes les autres lignes preservees octet pour
// octet, cle en double refusee proprement au lieu d'etre
// devinee. Sans frontmatter du tout, on en cree un, seul cas
// que le module partage ne couvre pas. Les sous-cles imbriquees
// (stats_depart, porte, piste) restent locales plus bas, le
// module partage ne connait que les champs de premier niveau.
function setFrontmatterKey(content, key, value) {
  const text = String(content);
  const propre = Array.isArray(value)
    ? value.map((item) => questionText(item) || item)
    : value;
  if (!/^---\r?\n/.test(text)) {
    return "---\n" + yamlLinesFor(key, propre).join("\n") +
      "\n---\n\n" + text.replace(/^\n+/, "");
  }
  const champs = {};
  champs[key] = propre;
  return EcriturePartagee.appliquerEditionFrontmatter(text, champs);
}

// Remplace le corps d'une section titree, en gardant le titre et tout le
// reste du document. Cree la section a la fin si elle est absente.
function setSectionText(content, headings, newText, defaultHeading) {
  const lines = String(content).split(/\r?\n/);
  const wanted = headings.map(normalizeKey);
  let start = -1;
  let end = lines.length;
  let level = 2;
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(#{1,6})\s+(.*)$/);
    if (!match) continue;
    if (start === -1 && wanted.includes(normalizeKey(match[2]))) {
      start = i;
      level = match[1].length;
    } else if (start !== -1 && match[1].length <= level) {
      end = i;
      break;
    }
  }
  const bodyLines = String(newText || "").replace(/\r\n/g, "\n").split("\n");
  if (start === -1) {
    const base = String(content).replace(/\s+$/, "");
    return base + "\n\n## " + defaultHeading + "\n\n" + bodyLines.join("\n") + "\n";
  }
  const before = lines.slice(0, start + 1);
  const after = lines.slice(end);
  const middle = [""].concat(bodyLines, [""]);
  return before.concat(middle, after).join("\n").replace(/\n{3,}/g, "\n\n");
}

// Ajoute une ligne a la section Decisions, sans jamais reecrire les
// lignes existantes (attribution preservee).
function appendDecision(content, line) {
  const lines = String(content).split(/\r?\n/);
  const wanted = DECISION_HEADINGS.map(normalizeKey);
  let start = -1;
  let end = lines.length;
  let level = 2;
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^(#{1,6})\s+(.*)$/);
    if (!match) continue;
    if (start === -1 && wanted.includes(normalizeKey(match[2]))) {
      start = i;
      level = match[1].length;
    } else if (start !== -1 && match[1].length <= level) {
      end = i;
      break;
    }
  }
  if (start === -1) {
    const base = String(content).replace(/\s+$/, "");
    return base + "\n\n## Décisions\n\n" + line + "\n";
  }
  let insertAt = end;
  while (insertAt > start + 1 && lines[insertAt - 1].trim() === "") insertAt--;
  const out = lines.slice(0, insertAt).concat([line], lines.slice(insertAt));
  return out.join("\n");
}

// Ferme une question seulement sur demande explicite.
function closeQuestion(content, card, question) {
  let text = String(content);
  const escaped = question.texte.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const checkbox = new RegExp("^(\\s*-\\s*)\\[\\s\\](\\s*" + escaped + "\\s*)$", "m");
  if (checkbox.test(text)) {
    return text.replace(checkbox, "$1[x]$2");
  }
  // Format reel : sous-titre de la question, puce Statut ouverte
  // passee a fermee dans ce bloc seulement.
  const lignes = text.split(/\r?\n/);
  let dansBloc = false;
  for (let i = 0; i < lignes.length; i++) {
    if (/^###\s+/.test(lignes[i])) {
      dansBloc = normalizeKey(lignes[i].replace(/^###\s+/, "")) ===
        normalizeKey(question.texte);
      continue;
    }
    if (/^#{1,2}\s+/.test(lignes[i])) dansBloc = false;
    if (dansBloc && /^\s*-\s*Statut\s*:\s*ouverte\s*$/i.test(lignes[i])) {
      lignes[i] = lignes[i].replace(/ouverte/i, "fermée");
      return lignes.join("\n");
    }
  }
  for (const key of ["questions_ouvertes", "open_questions", "questions"]) {
    const items = asArray(card.frontmatter[key]);
    if (items.some((item) => normalizeKey(questionText(item)) === normalizeKey(question.texte))) {
      const remaining = items
        .filter((item) => normalizeKey(questionText(item)) !== normalizeKey(question.texte))
        .map((item) => questionText(item) || item);
      text = setFrontmatterKey(text, key, remaining);
      break;
    }
  }
  return text;
}

// Reponse chat a une question pending, ecrite au bon endroit du
// format reel : dans le bloc sous-titre de la question, la puce
// Statut passe a fermee et la puce Reponse recoit le texte date,
// puis un bloc Decisions attribue reponse_nicolas garde le texte
// exact. Chirurgical : seules ces lignes bougent, tout le reste,
// attribution comprise, est recopie a l'identique. Sans bloc
// sous-titre (checkbox ou frontmatter), repli appendDecision et
// closeQuestion existants. Renvoie { content, bloc } ou bloc est
// le texte exact ajoute dans Decisions, pour l'annulation.
function buildReponseQuestion(content, card, question, texte, date) {
  const jour = date || new Date().toISOString().slice(0, 10);
  const reponse = String(texte || "").trim();
  if (!reponse) throw new Error("Réponse vide.");
  const lignes = String(content).split(/\r?\n/);
  let dansBloc = false;
  let statutFerme = false;
  let reponseEcrite = false;
  const aplati = reponse.replace(/\s*\n\s*/g, " ");
  for (let i = 0; i < lignes.length; i++) {
    if (/^###\s+/.test(lignes[i])) {
      dansBloc = normalizeKey(lignes[i].replace(/^###\s+/, "")) ===
        normalizeKey(question.texte);
      continue;
    }
    if (/^#{1,2}\s+/.test(lignes[i])) dansBloc = false;
    if (!dansBloc) continue;
    if (!statutFerme && /^\s*-\s*Statut\s*:\s*ouverte\s*$/i.test(lignes[i])) {
      lignes[i] = lignes[i].replace(/ouverte/i, "fermée");
      statutFerme = true;
    } else if (!reponseEcrite &&
        /^\s*-\s*Réponse\s*:/i.test(lignes[i])) {
      lignes[i] = "- Réponse : " + aplati +
        " (Nicolas, " + jour + ")";
      reponseEcrite = true;
    }
  }
  let texte2 = lignes.join("\n");
  if (statutFerme && !reponseEcrite) {
    // Bloc sans puce Reponse : on l'ajoute a la fin du bloc.
    const lignes2 = texte2.split(/\r?\n/);
    let debut = -1;
    let fin = lignes2.length;
    for (let i = 0; i < lignes2.length; i++) {
      if (/^###\s+/.test(lignes2[i]) &&
          normalizeKey(lignes2[i].replace(/^###\s+/, "")) ===
            normalizeKey(question.texte)) debut = i;
      else if (debut !== -1 && /^#{1,3}\s+/.test(lignes2[i])) { fin = i; break; }
    }
    if (debut !== -1) {
      let insertAt = fin;
      while (insertAt > debut + 1 && lignes2[insertAt - 1].trim() === "") insertAt--;
      lignes2.splice(insertAt, 0,
        "- Réponse : " + aplati + " (Nicolas, " + jour + ")");
      texte2 = lignes2.join("\n");
      reponseEcrite = true;
    }
  }
  const bloc = [
    "### Réponse du " + jour,
    "",
    "- Attribution : reponse_nicolas",
    "- Date : " + jour,
    "- Question : " + question.texte,
    "- Texte exact : " + aplati,
  ].join("\n");
  if (statutFerme || reponseEcrite) {
    return { content: appendDecision(texte2, bloc), bloc };
  }
  // Repli formats checkbox et frontmatter.
  let repli = appendDecision(String(content), bloc);
  const fresh = parseCardContent(card.path, repli);
  repli = closeQuestion(repli, fresh, question);
  return { content: repli, bloc };
}

// Annulation du bloc exact insere : retire le bloc Decisions
// seulement s'il est present une seule fois, mot pour mot.
// Sinon refuse et ne change rien, comme l'explorateur.
function retirerBlocExact(content, bloc) {
  const texte = String(content);
  const premier = texte.indexOf(bloc);
  if (premier === -1 || texte.indexOf(bloc, premier + 1) !== -1) return null;
  let avant = texte.slice(0, premier);
  let apres = texte.slice(premier + bloc.length);
  if (avant.endsWith("\n\n")) avant = avant.slice(0, -1);
  if (apres.startsWith("\n")) apres = apres.slice(1);
  return avant + apres;
}

// Annulation complete d'une reponse chat : retire le bloc
// Decisions exact, rouvre le Statut du bloc question et remet la
// puce Reponse a aucune. Chaque etape doit reussir exactement,
// sinon null et rien ne change.
function annulerReponseQuestion(content, question, bloc) {
  const sansBloc = retirerBlocExact(content, bloc);
  if (sansBloc === null) return null;
  const lignes = sansBloc.split(/\r?\n/);
  let dansBloc = false;
  let statut = false;
  let reponse = false;
  for (let i = 0; i < lignes.length; i++) {
    if (/^###\s+/.test(lignes[i])) {
      dansBloc = normalizeKey(lignes[i].replace(/^###\s+/, "")) ===
        normalizeKey(question.texte);
      continue;
    }
    if (/^#{1,2}\s+/.test(lignes[i])) dansBloc = false;
    if (!dansBloc) continue;
    if (!statut && /^\s*-\s*Statut\s*:\s*fermée\s*$/i.test(lignes[i])) {
      lignes[i] = lignes[i].replace(/fermée/i, "ouverte");
      statut = true;
    } else if (!reponse && /^\s*-\s*Réponse\s*:/i.test(lignes[i]) &&
        /\(Nicolas, \d{4}-\d{2}-\d{2}\)\s*$/.test(lignes[i])) {
      lignes[i] = "- Réponse : aucune pour l'instant";
      reponse = true;
    }
  }
  if (!statut && !reponse) return sansBloc;
  return lignes.join("\n");
}

// Sources de l'autocomplete partage : les cartes du vault
// seulement, rien de code en dur. La cible porte le chemin reel
// de la note et le nom en alias, l'insertion du module partage
// donne donc [[chemin|nom]] tel quel.
function suggestionsCartes(cards) {
  return cards.map((card, index) => ({
    type: card.id || "Carte",
    // Bonus infime decroissant : a score egal, l'ordre des
    // cartes est garde comme avant, pas l'ordre alphabetique.
    bonus: (cards.length - index) / 1000,
    cible: String(card.path || "").replace(/\.md$/i, "") +
      "|" + (card.nom || card.titre || card.id || ""),
    titre: card.nom || card.titre || "",
    detail: "",
  }));
}

// Suggestions classees par le module partage, recherche sans
// accents ni casse sur id et nom, quatre resultats comme avant.
function suggestionsLiens(cards, requete) {
  return AutocompletePartage.classerSuggestions(
    suggestionsCartes(cards), requete || "", { limite: 4 })
    .map((suggestion) => ({
      id: suggestion.type,
      nom: suggestion.titre,
      lien: "[[" + suggestion.cible + "]]",
    }));
}

// Icones du @, demande Nicolas 30 dec. 2026 : @ renvoie vers
// des icones plutot que des cartes, [[ reste les cartes.
// Source : les cles du bundle assets charge, sinon les cles du
// moteur connues, repli generique. Insertion : les jetons que
// le moteur lit deja dans le texte riche, [logo X],
// [icône éclair], [picto employé], [icône Nom] pour le reste.
const ICONES_MOTEUR = [
  ["logo:Social", "Social"], ["logo:Environnemental", "Environnemental"],
  ["logo:Gouvernance", "Gouvernance"], ["logo:Légal", "Légal"],
  ["logo:Criminel", "Criminel"], ["logo:Performance", "Performance"],
  ["eclair", "Éclair"], ["employe", "Employé"], ["sablier", "Sablier"],
  ["passif:ap", "Passif AP"], ["passif:ep", "Passif EP"],
  ["passif:activer", "Passif activer"], ["passif:bureau", "Passif bureau"],
];
function jetonIcone(cle, nom) {
  if (cle === "eclair") return "[icône éclair]";
  if (cle === "employe") return "[picto employé]";
  if (cle && cle.indexOf("logo:") === 0) return "[logo " + cle.slice(5) + "]";
  return "[icône " + nom + "]";
}
function nomIcone(cle) {
  const connu = ICONES_MOTEUR.find(([k]) => k === cle);
  if (connu) return connu[1];
  if (cle && cle.indexOf("logo:") === 0) return cle.slice(5);
  return String(cle || "").replace(/[:_-]+/g, " ");
}
function suggestionsIcones(assetsState) {
  const chargees = (assetsState && assetsState.icons) || {};
  const cles = Object.keys(chargees);
  const liste = cles.length ? cles : ICONES_MOTEUR.map(([k]) => k);
  return liste.map((cle, index) => {
    const nom = nomIcone(cle);
    const inner = chargees[cle];
    return {
      type: "Icône",
      bonus: (liste.length - index) / 1000,
      cible: jetonIcone(cle, nom),
      titre: nom,
      detail: jetonIcone(cle, nom) +
        (inner ? "" : ", repli"),
      cle: AutocompletePartage.normaliserRecherche(nom + " " + cle),
      apercuHtml: inner
        ? '<svg viewBox="0 0 100 100" aria-hidden="true">' +
          sanitizeSvg(inner) + "</svg>"
        : "",
    };
  });
}
function slugIcone(nom) {
  return AutocompletePartage.normaliserRecherche(nom)
    .replace(/\s+/g, "-") || "icone";
}

// Declencheur autocomplete au curseur, module partage : dernier
// [[ ou @ avant le curseur, le @ exige un blanc avant lui pour
// ne pas declencher dans un courriel.
const declencheurLien = AutocompletePartage.declencheurLien;

// Remplace des sous-cles indentees sous une cle de frontmatter
// (stats_depart, porte), en gardant les autres sous-cles et tout le
// reste du document. Ajoute la cle et ses sous-cles si absente.
function setFrontmatterNested(content, key, entries) {
  const text = String(content);
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  const nouvelles = Object.entries(entries)
    .filter(([, value]) => value !== undefined)
    .map(([sousCle, value]) => "  " + sousCle + ": " + yamlScalar(value));
  if (!match) {
    return "---\n" + key + ":\n" + nouvelles.join("\n") + "\n---\n\n" +
      text.replace(/^\n+/, "");
  }
  const lines = match[1].split(/\r?\n/);
  const out = [];
  let i = 0;
  let replaced = false;
  while (i < lines.length) {
    const keyMatch = lines[i].match(/^([^:\s][^:]*):/);
    if (keyMatch && keyMatch[1].trim() === key && !replaced) {
      replaced = true;
      out.push(key + ":");
      i += 1;
      const restantes = new Map(Object.entries(entries)
        .filter(([, value]) => value !== undefined));
      while (i < lines.length && /^\s+\S/.test(lines[i])) {
        const sous = lines[i].match(/^\s+([^:]+):/);
        const sousCle = sous && sous[1].trim();
        if (sousCle && restantes.has(sousCle)) {
          out.push("  " + sousCle + ": " + yamlScalar(restantes.get(sousCle)));
          restantes.delete(sousCle);
        } else {
          out.push(lines[i]);
        }
        i += 1;
      }
      for (const [sousCle, value] of restantes) {
        out.push("  " + sousCle + ": " + yamlScalar(value));
      }
      continue;
    }
    out.push(lines[i]);
    i += 1;
  }
  if (!replaced) {
    out.push(key + ":");
    out.push.apply(out, nouvelles);
  }
  const rest = text.slice(match[0].length);
  return "---\n" + out.join("\n") + "\n---\n" + rest;
}

// Remplace le bloc piste (liste de moments et eclairs) en gardant
// la forme exacte des lignes d'origine.
function setFrontmatterPiste(content, piste) {
  const lignes = [];
  for (const etape of piste) {
    lignes.push("  - moment: " + yamlScalar(etape.moment));
    lignes.push("    eclairs: " + yamlScalar(Number(etape.eclairs)));
  }
  const text = String(content);
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  if (!match) {
    return "---\npiste:\n" + lignes.join("\n") + "\n---\n\n" + text.replace(/^\n+/, "");
  }
  const lines = match[1].split(/\r?\n/);
  const out = [];
  let i = 0;
  let replaced = false;
  while (i < lines.length) {
    const keyMatch = lines[i].match(/^([^:\s][^:]*):/);
    if (keyMatch && keyMatch[1].trim() === "piste" && !replaced) {
      replaced = true;
      out.push("piste:");
      out.push.apply(out, lignes);
      i += 1;
      while (i < lines.length && /^\s+\S/.test(lines[i])) i += 1;
      continue;
    }
    out.push(lines[i]);
    i += 1;
  }
  if (!replaced) {
    out.push("piste:");
    out.push.apply(out, lignes);
  }
  const rest = text.slice(match[0].length);
  return "---\n" + out.join("\n") + "\n---\n" + rest;
}

/*
 * Construit le nouveau contenu a partir des modifications demandees.
 * edits : { nom, statut, points_action, cout, age, tag, deblocage,
 *           departement_type, passif, ovales, nombre_base,
 *           declencheuse, persistant, obligatoire, badge_creux,
 *           deblocage_dans_boite, choix_chantier, interets,
 *           projet_chemin, traits, stats_depart, porte, piste,
 *           texte, saveur }
 * Seules les cles presentes dans edits sont touchees. Aucun champ
 * titre n'est jamais ecrit : un edit titre est redirige vers nom.
 * Le statut doit etre a_reviser ou approuvee.
 */
function buildUpdatedContent(card, edits) {
  let content = card.rawContent;
  const demande = Object.assign({}, edits);
  if (demande.titre !== undefined && demande.nom === undefined) {
    demande.nom = demande.titre;
  }
  delete demande.titre;
  if (demande.statut !== undefined &&
      !STATUTS.some((s) => s.value === demande.statut)) {
    throw new Error("Statut inconnu : " + demande.statut);
  }
  const scalarKeys = ["nom", "statut", "points_action", "cout", "age", "tag",
    "deblocage", "departement_type", "passif", "ovales", "nombre_base",
    "declencheuse", "persistant", "obligatoire", "badge_creux",
    "deblocage_dans_boite"];
  for (const key of scalarKeys) {
    if (demande[key] === undefined) continue;
    let value = demande[key];
    if (key === "tag" && Array.isArray(card.tag)) {
      value = asArray(value).map(asText).filter(Boolean);
      if (value.length === 1) value = value[0];
    }
    if (["points_action", "cout", "ovales", "nombre_base", "age"].includes(key) &&
        value !== "" && value !== null && !Number.isNaN(Number(value))) {
      value = Number(value);
    }
    content = setFrontmatterKey(content, key, value);
  }
  for (const key of ["choix_chantier", "interets", "projet_chemin", "traits"]) {
    if (demande[key] !== undefined) {
      content = setFrontmatterKey(content, key, asArray(demande[key]));
    }
  }
  if (demande.stats_depart !== undefined) {
    const stats = {};
    for (const [cle, value] of Object.entries(demande.stats_depart)) {
      if (value !== "" && value !== null && value !== undefined) {
        stats[cle] = Number(value);
      }
    }
    content = setFrontmatterNested(content, "stats_depart", stats);
  }
  if (demande.porte !== undefined) {
    const porte = {};
    if (demande.porte.caracteristique) porte.caracteristique = demande.porte.caracteristique;
    if (demande.porte.minimum !== "" && demande.porte.minimum != null) {
      porte.minimum = Number(demande.porte.minimum);
    }
    content = setFrontmatterNested(content, "porte", porte);
  }
  if (demande.piste !== undefined) {
    content = setFrontmatterPiste(content, demande.piste);
  }
  if (demande.texte !== undefined) {
    content = setSectionText(content, TEXT_HEADINGS, demande.texte, "Texte");
  }
  if (demande.saveur !== undefined) {
    content = setSectionText(content, FLAVOR_HEADINGS, demande.saveur, "Saveur");
  }
  return content;
}

// ---------------------------------------------------------------------------
// Planche HTML d'export : meme arbre, meme SVG que la fiche.
// ---------------------------------------------------------------------------

// assets optionnel : { fonts: [{family, weight, style, base64}],
// licenses: [{file, text}] } lu depuis le bundle du vault. Les
// polices sont embarquees en data URI pour un export autonome et
// fidele sur n'importe quelle machine, licences jointes en pied de
// planche. Sans assets, export inchange, repli polices systeme.
function buildSheetHtml(core, cards, title, assets) {
  const fonts = (assets && assets.fonts) || [];
  const fontRules = fonts.map(fontFaceCss).filter(Boolean);
  const licenses = ((assets && assets.licenses) || [])
    .filter((entry) => entry && entry.text);
  const firstFamily = fontRules.length && fonts[0] && fonts[0].family
    ? '"' + escapeCssString(fonts[0].family) + '",'
    : "";
  const faces = cards
    .map((card) => {
      let svg = "";
      try {
        svg = sanitizeSvg(core.treeSvg(core.buildTree(card)));
      } catch (error) {
        svg = "<p>Erreur de rendu : " + escapeHtml(error && error.message) + "</p>";
      }
      return (
        '<figure class="cm-sheet-card"><div class="cm-sheet-face">' + svg + "</div>" +
        "<figcaption>" + escapeHtml(card.id) +
        (card.id && card.titre ? " · " : "") + escapeHtml(card.titre) +
        "</figcaption></figure>"
      );
    })
    .join("\n");
  return [
    "<!DOCTYPE html>",
    '<html lang="fr"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    "<title>" + escapeHtml(title) + "</title>",
    "<style>",
    fontRules.join("\n"),
    "*{box-sizing:border-box}body{font-family:" + firstFamily +
      "system-ui,sans-serif;margin:12mm;color:#111}",
    "h1{font-size:16pt;margin:0 0 6mm}.cm-sheet-grid{display:grid;",
    "grid-template-columns:repeat(auto-fill,minmax(58mm,1fr));gap:6mm}",
    ".cm-sheet-card{margin:0;break-inside:avoid}.cm-sheet-face svg{width:100%;height:auto;display:block}",
    "figcaption{font-size:9pt;color:#444;margin-top:2mm;text-align:center}",
    ".cm-sheet-note{font-size:9pt;color:#555;margin-top:8mm}",
    ".cm-sheet-licenses{font-size:8pt;color:#555;margin-top:6mm}",
    ".cm-sheet-licenses pre{white-space:pre-wrap;font-family:inherit}",
    "@page{margin:10mm}@media print{body{margin:0}}",
    "</style></head><body>",
    "<h1>" + escapeHtml(title) + "</h1>",
    '<div class="cm-sheet-grid">',
    faces,
    "</div>",
    '<p class="cm-sheet-note">Vérifier échelle et marges avant ' +
      "tirage : taille physique non garantie.</p>",
    licenses.length
      ? '<details class="cm-sheet-licenses"><summary>Licences polices</summary>' +
        licenses.map((entry) =>
          "<h2>" + escapeHtml(entry.file) + "</h2><pre>" +
          escapeHtml(entry.text) + "</pre>").join("\n") + "</details>"
      : "",
    "</body></html>",
  ].join("\n");
}

// ---------------------------------------------------------------------------
// Fabrique du plugin. Core et le module obsidian sont injectables pour les
// tests ; en production, Core vient du placeholder et obsidian du require.
// ---------------------------------------------------------------------------

// __FIN_PUR__

function createPlugin(CoreInput, obsidianInput) {
  const core = CoreInput || Core;
  if (!core || typeof core.buildTree !== "function" || typeof core.treeSvg !== "function") {
    throw new Error("Card Maker : Core doit fournir buildTree(card) et treeSvg(tree).");
  }
  const obsidian = obsidianInput || require("obsidian");
  const { Plugin, ItemView, PluginSettingTab, Setting, Notice } = obsidian;

  // __DEBUT_INTERFACE__
  function h(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // Icones du module partage, passees en option aux composants :
  // en developpement chaque module est un fichier Node separe,
  // le composant ne voit pas la constante globale du bundle.
  function iconePartagee(nom, taille) {
    return IconesPartagees.svg(nom, taille || 20);
  }

  // Bouton du module composants, classes metier en supplement.
  function button(className, label, onClick, iconName) {
    return ComposantsPartages.bouton(document,
      { icone: iconePartagee },
      { classe: className || "", label: label || "",
        icone: iconName, onClick });
  }

  const ONGLETS = [
    { key: "apercu", label: "Aperçu", icon: "apercu" },
    { key: "cartes", label: "Cartes", icon: "cartes" },
    { key: "sets", label: "Sets", icon: "sets" },
    { key: "en-cours", label: "En cours", icon: "revision" },
  ];

  // Pastilles du module composants, variantes metier statut et
  // questions colorees par les styles propres du plugin.
  function pastilleStatut(statut) {
    const label = STATUT_LABELS[statut] || statut || "Sans statut";
    return ComposantsPartages.pastille(document, label,
      "statut-" + (statut || "inconnu"));
  }

  function pastilleQuestions(card) {
    const n = card.questionsOuvertes.length;
    if (!n) return null;
    return ComposantsPartages.pastille(document,
      n + " question" + (n > 1 ? "s" : ""), "questions");
  }

  class CardMakerInterface {
    constructor(root, env) {
      this.contentEl = root;
      this.env = env;
      this.cards = env.cards || [];
      this.filters = emptyFilters();
      this.onglet = "en-cours"; // vue d'ouverture, a droite
      this.selectedPath = null;
      this.editing = false; // brouillon de fiche different de la carte
      this.contexte = null; // { type, liste: [paths] }
      this.panneauFiltres = false;
      this.scrollParOnglet = {};
      this.surlignePath = null;
      this.brouillon = {}; // champs du formulaire de la page unique
      this.vueCartes = "liste"; // rangees par defaut, grille secondaire
      // Tri des sections Apercu, par section, memoire de session
      // seulement, aucune persistance : criteres dans l'ordre
      // touche, priorite 1 2 3, patron explorateur.
      this.trisApercu = {};
      this.animerVue = true; // entree de vue au premier affichage
      // Question dans le chat : null vaut la plus recente pas
      // repondue, derniere ouverte dans l'ordre de la note.
      this.questionChoisie = null;
      // Face du hero en pleine largeur, etat par fiche : toute
      // autre carte ouverte repart en miniature.
      this.facePleineLargeur = false;
      this.brouillonChat = {}; // reponses en cours, par carte et question
      this.derniereReponse = null; // pour l'annulation du bloc exact
      this.pendingWrite = null;
      this.conflict = null;
      this.loading = false;
      this.chromeInterface = null;
      this.observateurFaces = null;
    }

    demarrer() {
      this.contentEl.classList.add("cm-view");
      const win = this.contentEl.ownerDocument.defaultView;
      if (win) {
        win.addEventListener("resize", () => this.appliquerGeometrie());
      }
      // Chrome d'interface au geste complet du module partage :
      // pointer suivi, deplacement lu comme defilement qui
      // masque, tap vide qui bascule, momentum et selection
      // respectes, second doigt annule, panneau ferme au tap
      // dehors sans basculer, aria-hidden et inert quand masque.
      this.chromeInterface = ChromeNatifPartage.createInterfaceChrome({
        root: this.contentEl,
        shell: () => this.contentEl.querySelector(".cm-shell"),
        hiddenClass: "omc-chrome-masque",
        interactiveSelector:
          "button, a, input, select, textarea, label, [role='button'], " +
          ".omc-panneau-filtres, .omc-fiche, .cm-overlay, .omc-chat, " +
          ".omc-autocomplete",
        scrollIgnoreSelector:
          ".omc-panneau-filtres, .omc-fiche-scroll, .omc-autocomplete",
        isSheetOpen: () => Boolean(this.selectedPath),
        isPanelOpen: () => this.panneauFiltres,
        onTapOutsidePanel: () => {
          this.panneauFiltres = false;
          this.render();
        },
        containers: () => [
          this.contentEl.querySelector(".omc-dock"),
          this.contentEl.querySelector(".omc-utilitaire"),
        ],
        scrollTop: () => this.scrollListe(),
        isBlocked: () => Boolean(this.pendingWrite || this.conflict ||
          (this.contentEl.ownerDocument.activeElement &&
            /^(INPUT|TEXTAREA|SELECT)$/.test(
              this.contentEl.ownerDocument.activeElement.tagName || ""))),
        onHide: () => {
          if (!this.panneauFiltres) return;
          this.panneauFiltres = false;
          const panneau = this.contentEl.querySelector(
            ".omc-panneau-filtres");
          if (panneau) panneau.remove();
        },
      });
      this.appliquerGeometrie();
      this.render();
    }

    detruire() {
      if (this.chromeInterface) this.chromeInterface.destroy();
      if (this.observateurFaces) this.observateurFaces.disconnect();
      this.contentEl.innerHTML = "";
    }

    // Etat envoye par le parent : cartes, reglages, assets,
    // hauteur clavier apprise. Garde anti-ecrasement : un
    // formulaire, une confirmation ou un conflit en cours ne
    // sont jamais remplaces par un etat entrant, sauf force
    // apres une intention de cette interface.
    appliquerEtat(etat, options) {
      if (!etat) return;
      this.dernierEtat = etat;
      const occupe = this.editing || this.pendingWrite || this.conflict;
      if (occupe && !(options && options.force)) return;
      this.env.settings = etat.settings || this.env.settings;
      this.env.assetsState = etat.assetsState || this.env.assetsState;
      if (etat.hauteurClavier) this.env.hauteurClavier = etat.hauteurClavier;
      this.cards = etat.cards || [];
      if (this.selectedPath && !this.selectedCard()) {
        this.selectedPath = null;
      }
      this.appliquerAssetsIframe();
      this.render();
    }

    async appliquerAssetsIframe() {
      const bundle = this.env.assetsState;
      if (!bundle) return;
      try {
        if (typeof core.setAssets === "function") {
          core.setAssets(bundle.iconCount ? { icons: bundle.icons } : null);
        }
      } catch (error) { /* repli generique. */ }
      if (bundle.fonts && bundle.fonts.length) {
        const doc = this.contentEl.ownerDocument;
        const win = doc && doc.defaultView;
        await applyAssetFonts(bundle.fonts, {
          document: doc, FontFace: win && win.FontFace });
        if (!this.editing && !this.pendingWrite && !this.conflict) {
          this.render();
        }
      }
    }

    surGeometrieClavier(geometrie) {
      /* Reference clavier du handshake pret conservee, la
         barre chat la recoit a sa creation. */
      this.env.geometrieClavier = geometrie;
      if (this.barreChat && this.barreChat.surGeometrie) {
        this.barreChat.surGeometrie(geometrie);
      }
    }

    signalerEtat() {
      if (this.env.signalerEtat) {
        this.env.signalerEtat({
          editing: Boolean(this.editing),
          pendingWrite: Boolean(this.pendingWrite),
          conflict: Boolean(this.conflict),
          selectedPath: this.selectedPath,
          cheminsFiltres: this.filteredCards().map((c) => c.path),
        });
      }
    }

    appliquerGeometrie() {
      // Shell fixe inset 0, comme la fiche : la vue liste occupe
      // tout l'ecran, elle ne commence plus sous la feuille
      // Obsidian avec un grand vide gris au-dessus du contenu,
      // captures iPhone 31 dec. 2026. Reserve du haut a y68,
      // sous la Dynamic Island, aucun controle essentiel dans
      // la zone native, en-tete compacte des la reserve.
      const geo = ChromeNatifPartage.geometrieHaut(
        this.env.geometrie || { telephone: true });
      const reserve = geo.reserveContenu;
      this.contentEl.style.setProperty("--cm-reserve-haut", reserve + "px");
      this.contentEl.style.setProperty("--omc-reserve-haut",
        reserve + "px");
      this.contentEl.style.setProperty("--omc-marge-coin",
        geo.margeCoin + "px");
      const shell = this.shellEl();
      if (shell) {
        shell.style.setProperty("--omc-reserve-haut", reserve + "px");
        shell.style.setProperty("--cm-reserve-haut", reserve + "px");
      }
      return reserve;
    }

    shellEl() {
      return this.contentEl.querySelector(".cm-shell");
    }

    scrollListe() {
      const shell = this.shellEl();
      return shell ? shell.scrollTop : 0;
    }

    poserScrollListe(position) {
      const shell = this.shellEl();
      if (!shell) return;
      if (this.chromeInterface) this.chromeInterface.ignoreScroll(400);
      shell.scrollTop = position || 0;
    }

    appliquerGeometrieApresLayout() {
      const win = this.contentEl.ownerDocument.defaultView;
      if (!win || !win.requestAnimationFrame) {
        this.appliquerGeometrie();
        return;
      }
      win.requestAnimationFrame(() => {
        win.requestAnimationFrame(() => this.appliquerGeometrie());
      });
    }

    selectedCard() {
      return this.cards.find((card) => card.path === this.selectedPath) || null;
    }

    filteredCards() {
      return trierCartes(applyFilters(this.cards, this.filters), this.filters.tri);
    }

    async reload(keepSelection) {
      this.loading = true;
      this.render();
      const resultat = await this.env.intention("recharger", {});
      this.loading = false;
      if (resultat && resultat.ok) {
        this.appliquerEtat(resultat.etat, { force: true });
        if (!keepSelection && this.selectedPath &&
            !this.selectedCard()) {
          this.selectedPath = null;
          this.render();
        }
      } else {
        this.env.notice("Lecture impossible : " +
          ((resultat && resultat.message) || ""));
        this.render();
      }
    }

    renderFace(card) {
      const wrap = h("div", "cm-face-wrap");
      const face = h("div", "cm-face");
      try {
        face.innerHTML = sanitizeSvg(core.treeSvg(core.buildTree(card)));
      } catch (error) {
        face.appendChild(
          h("div", "cm-face-error", "Erreur de rendu : " + (error && error.message)));
      }
      wrap.appendChild(face);
      return wrap;
    }

    render() {
      const root = this.contentEl;
      if (this.observateurFaces) {
        this.observateurFaces.disconnect();
        this.observateurFaces = null;
      }
      // Le shell fixe est recree a chaque rendu : garder le
      // scroll de la liste et celui de la fiche, sinon chaque
      // chip ou filtre ramene en haut. Les changements de carte
      // ou d'onglet posent leur scroll apres le rendu.
      const scrollListeAvant = this.scrollListe();
      const ficheAvant = root.querySelector(".omc-fiche-scroll");
      const scrollFicheAvant = ficheAvant ? ficheAvant.scrollTop : 0;
      root.innerHTML = "";
      const shell = h("div", "cm-shell omc" +
        (this.animerVue && !this.selectedPath ? " omc-vue-entre" : ""));
      this.animerVue = false;
      shell.setAttribute("data-omc-palette", "cartes");
      // Reserve du haut posee en inline sur le shell lui-meme,
      // pas seulement sur contentEl : aucune valeur heritee ou
      // par defaut ne la reduit, statut et X de fiche sous la
      // Dynamic Island, en-tete des vues liste a y68, aucun
      // controle essentiel en zone native, video 31 dec. 2026.
      shell.style.setProperty("--omc-reserve-haut", "68px");
      shell.style.setProperty("--cm-reserve-haut", "68px");
      root.appendChild(shell);
      if (this.loading) {
        shell.appendChild(h("div", "omc-vide", "Lecture des cartes"));
        return;
      }
      const card = this.selectedCard();
      // La liste reste montee sous la fiche : retour a l'onglet, aux
      // filtres et au scroll exacts, dock retire pendant la fiche.
      this.renderOnglet(shell);
      if (card) shell.classList.add("omc-fiche-ouverte");
      if (card) this.renderFiche(shell, card);
      else this.renderNavigation(shell);
      // Champ chat deja actif apres un re-rendu clavier ouvert :
      // aucun evenement focus ne repart, la composition avec le
      // X natif doit quand meme etre posee.
      const actif = root.ownerDocument.activeElement;
      if (actif && actif.classList &&
          actif.classList.contains("omc-chat-champ")) {
        shell.classList.add("omc-clavier-natif");
      }
      if (this.pendingWrite) this.renderConfirmation(shell);
      if (this.conflict) this.renderConflict(shell);
      if (this.chromeInterface) this.chromeInterface.apply();
      if (scrollListeAvant) {
        if (this.chromeInterface) this.chromeInterface.ignoreScroll(400);
        shell.scrollTop = scrollListeAvant;
      }
      if (scrollFicheAvant) {
        const ficheScroll = shell.querySelector(".omc-fiche-scroll");
        if (ficheScroll) ficheScroll.scrollTop = scrollFicheAvant;
      }
      this.majHauteurBasFiche(shell);
      this.appliquerGeometrieApresLayout();
      this.signalerEtat();
    }

    renderOnglet(shell) {
      if (this.onglet === "apercu") this.renderApercu(shell);
      else if (this.onglet === "cartes") this.renderCartes(shell);
      else if (this.onglet === "sets") this.renderSets(shell);
      else this.renderEnCours(shell);
    }

    entete(shell, titre, sousTitre) {
      shell.appendChild(ComposantsPartages.entete({
        document, icone: iconePartagee,
        titre, sous: sousTitre,
      }));
    }

    // -- Navigation : dock onglets et rangee utilitaire du
    // module composants, pilule verre pleine largeur bottom 18,
    // utilitaire bottom 92, conteneur sans capture de toucher.
    // En cours a droite et vue d'ouverture, aucune barre Filtres
    // dans cette vue, pastille compteur masquee a zero.
    renderNavigation(shell) {
      const filtrees = applyFilters(this.cards, this.filters).length;
      const famillesActives = moteurFiltres.activeFamilies(this.filters).length +
        (this.filters.search ? 1 : 0);

      // Combo explorateur partout sauf En cours, aucune barre
      // la : curseurs, icone cartes et compte resultant au
      // centre, fleche de reinitialisation. En Cartes, cellule
      // extra grille et liste dans la meme pilule, Git et X
      // inchanges a droite.
      const utilitaire = ComposantsPartages.rangeeUtilitaire({
        document, icone: iconePartagee,
        filtres: this.onglet === "en-cours" ? null : {
          combo: true,
          ouvert: this.panneauFiltres,
          badge: famillesActives,
          compteResultant: filtrees,
          iconeDomaine: "cartes",
          resetActif: famillesActives > 0,
          onToggle: () => {
            this.panneauFiltres = !this.panneauFiltres;
            this.render();
          },
          onReset: () => {
            this.filters = emptyFilters();
            this.render();
          },
          extra: this.onglet === "cartes" ? {
            icone: this.vueCartes === "liste" ? "grille" : "liste",
            ariaLabel: this.vueCartes === "liste" ? "Grille" : "Liste",
            actif: this.vueCartes === "grille",
            onClick: () => {
              this.vueCartes =
                this.vueCartes === "liste" ? "grille" : "liste";
              this.render();
            },
          } : null,
        },
        git: { onClick: () => this.env.intention("panneau-git", {}) },
        fermer: {
          label: "Fermer",
          onClick: () => this.env.intention("fermer", {}),
        },
      });
      shell.appendChild(utilitaire);

      if (this.panneauFiltres && this.onglet !== "en-cours") {
        shell.appendChild(this.renderPanneauFiltres());
      }

      shell.appendChild(ComposantsPartages.dock({
        document, icone: iconePartagee,
        ariaLabel: "Vues",
        actif: this.onglet,
        onglets: ONGLETS.map((onglet) => ({
          key: onglet.key,
          label: onglet.label,
          icon: onglet.icon,
          badge: onglet.key === "en-cours"
            ? fileEnCours(this.cards).length : 0,
        })),
        onChange: (key) => this.changerOnglet(key),
      }));
    }

    changerOnglet(key) {
      this.scrollParOnglet[this.onglet] = this.scrollListe();
      if (key !== this.onglet) this.animerVue = true;
      this.onglet = key;
      this.panneauFiltres = false;
      if (this.chromeInterface) this.chromeInterface.show();
      this.render();
      this.poserScrollListe(this.scrollParOnglet[key] || 0);
    }

    // -- Panneau filtres du module composants : listes en
    // grille comme l'explorateur, compte affiche egal compte
    // resultant du choix, recherche en tete. Export planche
    // par la commande Obsidian, pas dans cet ecran.
    renderPanneauFiltres() {
      const filtrees = applyFilters(this.cards, this.filters).length;
      // Listes deroulantes en grille, comme l'explorateur de
      // lectures, demande Nicolas 1er janv. 2027 : toutes les
      // familles visibles dans l'ecran, choix unique par
      // famille, compte affiche egal compte resultant du choix.
      const familles = [{
        key: "tri",
        label: "Tri",
        type: "liste",
        sansVide: true,
        valeurs: TRIS.map((tri) => ({
          valeur: tri.value,
          label: tri.label,
          actif: this.filters.tri === tri.value,
        })),
        onChoix: (key, valeur) => {
          this.filters.tri = valeur;
          this.majPanneauEtListe();
        },
      }];
      const videLabels = { statut: "Tous", set: "Tous", age: "Tous",
        chantier: "Tous", questions: "Toutes", obligatoire: "Toutes",
        persistant: "Toutes", departement: "Tous" };
      for (const famille of FAMILLES_FILTRES) {
        familles.push({
          key: famille.key,
          label: famille.label,
          type: "liste",
          videLabel: videLabels[famille.key] || "Toutes",
          valeurs: filterOptions(this.cards, famille.key).map((valeur) => ({
            valeur,
            label: (famille.labels && famille.labels[valeur]) || valeur,
            compte: applyFilters(this.cards, Object.assign({},
              this.filters, { [famille.key]: [valeur] })).length,
            actif: (this.filters[famille.key] || []).includes(valeur),
          })),
          onChoix: (key, valeur) => {
            this.filters[key] = valeur === "" ? [] : [valeur];
            this.majPanneauEtListe();
          },
        });
      }
      return ComposantsPartages.panneauFiltres({
        document, icone: iconePartagee,
        recherche: {
          valeur: this.filters.search,
          placeholder: "Rechercher",
          onInput: (valeur) => {
            this.filters.search = valeur;
            this.majPanneauEtListe();
          },
        },
        compte: filtrees + "/" + this.cards.length,
        familles,
        actions: [
          { label: "Réinitialiser", icone: "reinitialiser",
            onClick: () => {
              this.filters = emptyFilters();
              this.render();
            } },
          { label: "Recharger", icone: "recharger",
            onClick: () => {
              this.panneauFiltres = false;
              this.reload(true);
            } },
        ],
        onFermer: () => {
          this.panneauFiltres = false;
          this.render();
        },
      });
    }

    // Le panneau reste ouvert et garde son scroll pendant qu'on
    // bascule des chips, la liste derriere se recalcule.
    majPanneauEtListe() {
      const scrollPanneau = this.contentEl.querySelector(".omc-panneau-corps");
      const position = scrollPanneau ? scrollPanneau.scrollTop : 0;
      const recherche = this.contentEl.querySelector(".omc-recherche-input");
      const focusRecherche = recherche && this.contentEl.ownerDocument.activeElement === recherche;
      const selection = focusRecherche ? recherche.selectionStart : null;
      const scrollListe = this.scrollListe();
      this.render();
      const nouveauCorps = this.contentEl.querySelector(".omc-panneau-corps");
      if (nouveauCorps) nouveauCorps.scrollTop = position;
      this.poserScrollListe(scrollListe);
      if (focusRecherche) {
        const nouvelle = this.contentEl.querySelector(".omc-recherche-input");
        if (nouvelle) {
          nouvelle.focus();
          if (selection !== null && nouvelle.setSelectionRange) {
            try { nouvelle.setSelectionRange(selection, selection); } catch (e) { /* type search. */ }
          }
        }
      }
    }

    poserFiltreEtAllerCartes(key, valeur) {
      this.filters[key] = [String(valeur)];
      this.changerOnglet("cartes");
    }

    // Clic Apercu, demande 31 dec. 2026 : appliquer le filtre
    // sans changer d'onglet. La valeur remplace celle de sa
    // famille, second clic sur la meme rangee retire le filtre
    // de la famille, statistiques recalculees, scroll garde
    // par le rendu. Le panneau Filtres lit le meme etat.
    basculerFiltreApercu(key, valeur) {
      const actuel = this.filters[key] || [];
      this.filters[key] = actuel.length === 1 &&
        String(actuel[0]) === String(valeur) ? [] : [String(valeur)];
      this.render();
    }

    // Observateur de rendu paresseux des faces, partage par les
    // rangees et la grille : 132 cartes et plus sans tout dessiner.
    creerObservateurFaces() {
      const win = this.contentEl.ownerDocument.defaultView;
      const observateur = win && typeof win.IntersectionObserver === "function"
        ? new win.IntersectionObserver((entrees) => {
            for (const entree of entrees) {
              if (!entree.isIntersecting) continue;
              const slot = entree.target;
              observateur.unobserve(slot);
              const card = this.cards.find((c) => c.path === slot.dataset.path);
              if (card && !slot.dataset.rendu) {
                slot.dataset.rendu = "1";
                slot.innerHTML = "";
                slot.appendChild(this.renderFace(card));
              }
            }
          }, { root: this.shellEl(), rootMargin: "600px" })
        : null;
      this.observateurFaces = observateur;
      return observateur;
    }

    slotFace(card, classe, observateur) {
      const slot = h("span", classe);
      slot.dataset.path = card.path;
      slot.appendChild(h("span", "cm-face-placeholder", card.id || ""));
      if (observateur) observateur.observe(slot);
      else {
        slot.dataset.rendu = "1";
        slot.innerHTML = "";
        slot.appendChild(this.renderFace(card));
      }
      return slot;
    }

    // Metadonnees d'une rangee en lignes fixes ordonnees,
    // segments DOM du commun, jamais de point median en debut
    // de ligne, captures 1er janv. 2027. Ligne 1 set, forme,
    // age. Ligne 2 chantier, cout dollar si present, PA en
    // accent, caracteristique. Champs reels seulement.
    metaLignesCarte(card) {
      const cout = coutCarte(card);
      const pa = card.points_action !== undefined &&
        card.points_action !== null && card.points_action !== ""
        ? { texte: card.points_action + " PA", variante: "accent" }
        : null;
      return [
        [card.set, FORMES_LABELS[card.forme] || card.forme,
          card.age !== "" && card.age != null
            ? "âge " + card.age : null],
        [chantiersDerives(card).join(", ") || null,
          cout !== null ? cout + " $" : null, pa,
          caracteristiques(card).join(", ") || null],
      ].map((ligne) => ligne.filter(Boolean))
        .filter((ligne) => ligne.length);
    }

    // Une ligne par carte, rangee liste du module composants
    // comme l'onglet Livres : miniature egale face de la carte a
    // gauche (emplacement uniforme 84 par 112, rendu paresseux),
    // id, titre complet jamais tronque, metadonnees, pastilles
    // statut et questions, position si demandee.
    rangeeCarte(card, observateur, position, liste) {
      const pastilles = [{
        label: STATUT_LABELS[card.statut] || card.statut || "Sans statut",
        variante: "statut-" + (card.statut || "inconnu"),
      }];
      if (card.questionsOuvertes.length > 0) {
        pastilles.push({
          label: card.questionsOuvertes.length + " question" +
            (card.questionsOuvertes.length > 1 ? "s" : ""),
          variante: "questions",
        });
      }
      const row = ComposantsPartages.rangeeListe({
        document, icone: iconePartagee,
        classe: "cm-rangee-carte",
        surlignee: card.path === this.surlignePath,
        media: this.slotFace(card, "cm-miniature", observateur),
        mediaLargeur: "84px",
        mediaHauteur: "112px",
        sur: card.id || card.path,
        titre: card.nom || card.titre || "",
        metaLignes: this.metaLignesCarte(card),
        pastilles,
        position: position || null,
        ariaLabel: card.nom || card.id || card.path,
        onClick: () => this.ouvrirFiche(card.path, liste),
      });
      row.dataset.path = card.path;
      if (position) {
        const rang = parseInt(position, 10);
        if (rang) row.style.setProperty("--omc-i",
          String(Math.min(rang - 1, 12)));
      }
      return row;
    }

    // -- Vue En cours : a_reviser puis questions pending, sans
    // doublon, aucune barre Filtres, vue d'ouverture a droite.
    renderEnCours(shell) {
      const counts = counters(this.cards);
      const file = fileEnCours(this.cards);
      this.entete(shell, "En cours",
        counts.aReviser + " à réviser · " + counts.questions +
        " questions · " + file.length + "/" + counts.total);
      const body = h("div", "omc-liste");
      if (this.cards.length === 0) {
        body.appendChild(h("div", "omc-vide",
          "Aucune carte : " + this.env.settings.cardsFolder));
      } else if (file.length === 0) {
        body.appendChild(h("div", "omc-vide",
          "Rien en cours"));
      }
      const observateur = this.creerObservateurFaces();
      const contexte = { type: "file", liste: file.map((c) => c.path) };
      file.forEach((card, index) => {
        body.appendChild(this.rangeeCarte(card, observateur,
          (index + 1) + "/" + file.length, contexte));
      });
      shell.appendChild(body);
    }

    // -- Vue Cartes : rangees pleine largeur par defaut, grille
    // 2 colonnes en vue secondaire, rendu paresseux dans les deux.
    renderCartes(shell) {
      const filtrees = this.filteredCards();
      this.entete(shell, "Cartes",
        filtrees.length + "/" + this.cards.length);
      const body = h("div", "omc-liste");
      if (this.cards.length === 0) {
        body.appendChild(h("div", "omc-vide",
          "Aucune carte : " + this.env.settings.cardsFolder));
      } else if (filtrees.length === 0) {
        body.appendChild(h("div", "omc-vide", "Aucune carte"));
      }
      const observateur = this.creerObservateurFaces();
      const contexte = { type: "filtre", liste: filtrees.map((c) => c.path) };
      if (this.vueCartes === "liste") {
        for (const card of filtrees) {
          body.appendChild(this.rangeeCarte(card, observateur, null, contexte));
        }
        shell.appendChild(body);
        return;
      }
      const grid = h("div", "cm-grid");
      for (const card of filtrees) {
        const item = h("button", "cm-grid-item" +
          (card.path === this.surlignePath ? " cm-rangee-surlignee" : ""));
        item.type = "button";
        item.dataset.path = card.path;
        item.setAttribute("aria-label", card.nom || card.id || card.path);
        item.appendChild(this.slotFace(card, "cm-face-slot", observateur));
        const caption = h("span", "cm-caption");
        caption.appendChild(h("span", "cm-caption-id", card.id || ""));
        caption.appendChild(h("span", "cm-caption-titre", card.nom || card.titre || ""));
        const pastilles = h("span", "cm-caption-pastilles");
        pastilles.appendChild(pastilleStatut(card.statut));
        const questions = pastilleQuestions(card);
        if (questions) pastilles.appendChild(questions);
        caption.appendChild(pastilles);
        item.appendChild(caption);
        item.addEventListener("click", () =>
          this.ouvrirFiche(card.path, contexte));
        grid.appendChild(item);
      }
      body.appendChild(grid);
      shell.appendChild(body);
    }

    // -- Vue Sets : rangees compactes propres au metier cartes.
    // La rangee liste partagee sans media ecrasait la pastille
    // approuvees lettre par lettre et gonflait les rangees,
    // capture 31 dec. 2026 : ici nom, repartition, barre de
    // progression horizontale et compte approuvees lisible.
    // Le clic continue d'aller en Cartes filtre, ce n'est pas
    // l'Apercu.
    renderSets(shell) {
      const sets = setsResume(this.cards);
      this.entete(shell, "Sets",
        sets.length + " sets · " + this.cards.length);
      const body = h("div", "omc-liste");
      if (!sets.length) body.appendChild(h("div", "omc-vide", "Aucun set"));
      for (const set of sets) {
        const formes = Object.entries(set.formes)
          .sort((a, b) => Object.keys(FORMES_LABELS).indexOf(a[0]) -
            Object.keys(FORMES_LABELS).indexOf(b[0]))
          .map(([forme, n]) => (FORMES_LABELS[forme] || forme) + " " + n)
          .join(" · ");
        const rangee = h("button", "cm-set-rangee");
        rangee.type = "button";
        rangee.dataset.set = set.nom;
        rangee.setAttribute("aria-label", set.nom);
        const tete = h("span", "cm-set-tete");
        tete.appendChild(h("span", "cm-set-nom", set.nom));
        tete.appendChild(ComposantsPartages.pastille(document,
          set.approuvees + "/" + set.total + " approuvées", "accent2"));
        rangee.appendChild(tete);
        rangee.appendChild(h("span", "cm-set-detail",
          formes +
          (set.questions ? " · " + set.questions + " questions" : "") +
          (set.aReviser ? " · " + set.aReviser + " à réviser" : "")));
        const barre = h("span", "cm-barre cm-set-barre");
        const remplissage = h("span", "cm-barre-remplissage cm-barre-verte");
        remplissage.style.width =
          (set.total ? Math.round(100 * set.approuvees / set.total) : 0) + "%";
        barre.appendChild(remplissage);
        rangee.appendChild(barre);
        rangee.addEventListener("click", () =>
          this.poserFiltreEtAllerCartes("set", set.nom));
        body.appendChild(rangee);
      }
      shell.appendChild(body);
    }

    // -- Vue Apercu : carte statistiques commune par
    // regroupement, nombre et moyenne en points d'action,
    // tri combinable par section comme l'explorateur,
    // recalcules selon les filtres actifs. Toucher une rangee
    // pose ou retire le filtre de sa famille sans changer
    // d'onglet, rangee active visible en vert foret.
    renderApercu(shell) {
      const filtrees = applyFilters(this.cards, this.filters);
      const counts = counters(filtrees);
      this.entete(shell, "Aperçu",
        filtrees.length + "/" + this.cards.length);
      const body = h("div", "omc-liste");
      const resume = h("section", "cm-apercu-resume");
      const tuiles = [
        [String(counts.total), ""],
        [String(counts.aReviser), "à réviser"],
        [String(counts.approuvees), "approuvées"],
        [String(counts.questions),
          "questions · " + counts.avecQuestions],
      ];
      for (const [valeur, label] of tuiles) {
        const tuile = h("div", "cm-apercu-tuile");
        tuile.appendChild(h("span", "cm-apercu-tuile-valeur", valeur));
        tuile.appendChild(h("span", "cm-apercu-tuile-label", label));
        resume.appendChild(tuile);
      }
      resume.appendChild(h("div", "cm-apercu-global",
        formatResumeCout(filtrees.length, statsPoints(filtrees))));
      body.appendChild(resume);
      const agregats = agregations(filtrees);
      const sections = [
        ["statut", "Statut"], ["set", "Set"], ["forme", "Forme"],
        ["age", "Âge"], ["chantier", "Chantier"],
        ["departement", "Département"],
        ["caracteristique", "Caractéristique"],
        ["questions", "Questions"],
        ["points_action", "Points d'action"], ["cout", "Coût"],
        ["passif", "Passif"], ["obligatoire", "Obligatoire"],
        ["persistant", "Persistant"],
      ];
      for (const [key, label] of sections) {
        const famille = FAMILLES_FILTRES.find((f) => f.key === key);
        const criteres = this.trisApercu[key] || [];
        const lignes = agregats[key]
          .filter((ligne) => ligne.compte > 0)
          .map((ligne) => {
            const nom = (famille.labels &&
              famille.labels[ligne.valeur]) ||
              (key === "age" && ligne.valeur !== "sans"
                ? "Âge " + ligne.valeur : ligne.valeur);
            const moyenne = moyenneApercu(ligne.compte,
              { n: ligne.pointsN, moyenne: ligne.coutMoyen });
            return {
              valeur: ligne.valeur,
              label: nom,
              compte: ligne.compte,
              moyenne: ligne.coutMoyen,
              moyenneTexte: moyenne.texte,
              suffixe: moyenne.suffixe,
              actif: (this.filters[key] || []).length === 1 &&
                String(this.filters[key][0]) === String(ligne.valeur),
              dataset: { famille: key, valeur: String(ligne.valeur) },
              onClick: () => this.basculerFiltreApercu(key, ligne.valeur),
            };
          });
        body.appendChild(ComposantsPartages.carteStatistiques({
          document, icone: iconePartagee,
          titre: label,
          iconeCompte: "cartes",
          criteres,
          onBasculerCritere: (critere) => {
            this.trisApercu[key] =
              FiltresPartages.basculerCritere(criteres, critere);
            this.render();
          },
          onReinitialiserTri: () => {
            this.trisApercu[key] = [];
            this.render();
          },
          lignes: FiltresPartages.trierAgregats(lignes, criteres),
        }));
      }
      shell.appendChild(body);
    }

    // -- Fiche fixe, page unique comme une page de livre,
    // demande 31 dec. 2026 : plus de segments Face, Modifier,
    // Questions. Hero face et identite, champs modifiables
    // dessous dans la meme page, questions restantes dessous,
    // chat en bas sur la question la plus recente pas
    // repondue, barre d'actions au pouce au-dessus du chat.
    ouvrirFiche(path, contexte) {
      this.scrollParOnglet[this.onglet] = this.scrollListe();
      this.selectedPath = path;
      this.contexte = contexte || { type: "filtre", liste: [path] };
      this.facePleineLargeur = false;
      this.editing = false;
      this.brouillon = {};
      this.questionChoisie = null;
      this.panneauFiltres = false;
      this.render();
      const ficheScroll = this.contentEl.querySelector(".omc-fiche-scroll");
      if (ficheScroll) ficheScroll.scrollTop = 0;
    }

    fermerFiche() {
      const path = this.selectedPath;
      this.selectedPath = null;
      this.facePleineLargeur = false;
      this.editing = false;
      this.brouillon = {};
      this.questionChoisie = null;
      this.surlignePath = path;
      this.render();
      if (this.chromeInterface) this.chromeInterface.show();
      this.poserScrollListe(this.scrollParOnglet[this.onglet] || 0);
      const win = this.contentEl.ownerDocument.defaultView;
      if (win) {
        win.setTimeout(() => {
          if (this.surlignePath === path) {
            this.surlignePath = null;
            const element = this.contentEl.querySelector(
              '[data-path="' + path + '"]');
            if (element) element.classList.remove("omc-rangee-surlignee");
          }
        }, 1600);
      }
    }

    positionFiche() {
      if (!this.contexte || !this.contexte.liste.length) return null;
      const index = this.contexte.liste.indexOf(this.selectedPath);
      if (index === -1) return null;
      return { index, total: this.contexte.liste.length };
    }

    allerCarteRelative(delta) {
      const position = this.positionFiche();
      if (!position) return;
      const cible = position.index + delta;
      if (cible < 0 || cible >= position.total) return;
      this.selectedPath = this.contexte.liste[cible];
      this.facePleineLargeur = false;
      this.editing = false;
      this.brouillon = {};
      this.questionChoisie = null;
      // Remplacement de la seule fiche en place, retour
      // Nicolas 31 dec. 2026 : un render complet remontait la
      // liste sous la fiche et la fiche recreee rejouait son
      // animation d'entree, la liste se voyait pendant
      // l'entree. Ici la liste montee dessous n'est pas
      // touchee, la nouvelle fiche entre sans animation,
      // scroll en haut, dock reste retire, brouillons de chat
      // par carte et question conserves, face miniature.
      // L'ouverture depuis la liste garde son animation.
      const shell = this.shellEl();
      const ancienne = shell && shell.querySelector(".omc-fiche");
      const card = this.selectedCard();
      if (!shell || !ancienne || !card) {
        this.render();
        return;
      }
      const nouvelle = this.renderFiche(null, card,
        { sansAnimation: true });
      ancienne.replaceWith(nouvelle);
      shell.classList.add("omc-fiche-ouverte");
      const scrollFiche = nouvelle.querySelector(".omc-fiche-scroll");
      if (scrollFiche) scrollFiche.scrollTop = 0;
      this.majHauteurBasFiche(shell);
      if (this.chromeInterface) this.chromeInterface.apply();
    }

    renderFiche(shell, card, options) {
      // Fiche fixe du module composants sans segments : en-tete
      // statut et X comme la page de livre, dock retire par
      // omc-fiche-ouverte sur la racine, une seule page
      // defilante, pile basse barre d'actions plus chat.
      // Shell null : fiche construite detachee et retournee,
      // pour le remplacement en place par les fleches.
      const statutBrouillon = this.brouillon.statut || card.statut;
      const fiche = ComposantsPartages.fiche({
        document, icone: iconePartagee,
        classe: "cm-fiche-livre" +
          (options && options.sansAnimation
            ? " cm-fiche-sans-entree" : ""),
        ariaLabel: card.nom || card.id || "",
        sur: STATUT_LABELS[statutBrouillon] || statutBrouillon ||
          "Sans statut",
        titre: "",
        onFermer: () => this.fermerFiche(),
        fermerLabel: "Retour",
      });
      const sur = fiche.querySelector(".omc-fiche-sur");
      if (sur) sur.classList.add("cm-fiche-statut",
        "cm-fiche-statut-" + (statutBrouillon || "inconnu"));
      const scroll = fiche.scroll;
      scroll.appendChild(this.renderHero(card));
      if (this.derniereReponse && this.derniereReponse.path === card.path) {
        const bandeau = h("div", "cm-banner cm-banner-annuler");
        bandeau.appendChild(h("span", "",
          "Réponse enregistrée"));
        const annuler = button("cm-btn-annuler-reponse", "Annuler", () =>
          this.annulerDerniereReponse(card));
        annuler.disabled = !this.env.settings.writeEnabled;
        if (annuler.disabled) {
          annuler.title = "Écriture désactivée";
        }
        bandeau.appendChild(annuler);
        scroll.appendChild(bandeau);
      }
      scroll.appendChild(this.renderForm(card));
      this.renderQuestionsRestantes(scroll, card);

      const bas = h("div", "cm-bas-fiche");
      bas.appendChild(this.renderBarreActions(card));
      if (card.questionsOuvertes.length > 0) {
        bas.appendChild(this.renderChatQuestion(card));
      }
      fiche.appendChild(bas);
      if (shell) shell.appendChild(fiche);
      return fiche;
    }

    // Hauteur reelle de la pile basse, barre d'actions plus
    // chat, posee en variable pour que le bas de la fiche ne
    // passe jamais derriere le chat ni son envoi.
    majHauteurBasFiche(racine) {
      const fiche = (racine || this.contentEl)
        .querySelector(".omc-fiche");
      const bas = (racine || this.contentEl)
        .querySelector(".cm-bas-fiche");
      if (fiche && bas && bas.offsetHeight) {
        fiche.style.setProperty("--cm-hauteur-bas",
          bas.offsetHeight + "px");
      }
    }

    // Hero comme la page de livre : face a gauche, nom, id,
    // set, forme, age et points ou cout a droite. La face et
    // les lignes se mettent a jour en direct depuis le
    // brouillon, sans re-rendu qui perdrait focus ou scroll.
    // Toucher la face l'agrandit en pleine largeur dans la
    // meme page pour lire le texte avant d'approuver, second
    // toucher la remet en miniature : bascule en place, aucun
    // re-rendu, scroll et brouillon de formulaire intacts.
    renderHero(card) {
      const hero = h("section", "cm-hero" +
        (this.facePleineLargeur ? " cm-hero-face-pleine" : ""));
      const face = h("button", "cm-hero-face");
      face.type = "button";
      const visuel = h("span", "cm-hero-face-visuel");
      visuel.appendChild(this.renderFace(this.carteBrouillon(card)));
      face.appendChild(visuel);
      const pastille = h("span", "cm-hero-face-pastille");
      const pastilleLabel = h("span", "cm-hero-face-pastille-label");
      pastille.appendChild(pastilleLabel);
      face.appendChild(pastille);
      const poserEtatFace = () => {
        const pleine = this.facePleineLargeur;
        hero.classList.toggle("cm-hero-face-pleine", pleine);
        pastilleLabel.textContent = pleine ? "Réduire" : "Agrandir";
        face.setAttribute("aria-pressed", pleine ? "true" : "false");
        face.setAttribute("aria-label", pleine
          ? "Réduire" : "Agrandir");
      };
      poserEtatFace();
      face.addEventListener("click", () => {
        this.facePleineLargeur = !this.facePleineLargeur;
        poserEtatFace();
      });
      hero.appendChild(face);
      const infos = h("div", "cm-hero-infos");
      const nom = h("div", "cm-hero-nom",
        this.brouillon.nom !== undefined ? this.brouillon.nom
          : card.nom || card.titre || "");
      nom.dataset.hero = "nom";
      infos.appendChild(nom);
      const ligne = (cle, texte, classe) => {
        const element = h("div", "cm-hero-ligne" +
          (classe ? " " + classe : ""), texte || "");
        element.dataset.hero = cle;
        if (!texte) element.style.display = "none";
        infos.appendChild(element);
        return element;
      };
      ligne("id-set", [card.id, card.set].filter(Boolean).join(" · "),
        "cm-hero-accent");
      ligne("forme", FORMES_LABELS[card.forme] || card.forme);
      ligne("age", this.texteHeroAge(card));
      ligne("points-cout", this.texteHeroPointsCout(card));
      ligne("chantiers", chantiersDerives(card).join(", "));
      ligne("caracteristique", caracteristiques(card).join(", "));
      ligne("fichier", card.path, "cm-hero-fichier");
      hero.appendChild(infos);
      return hero;
    }

    texteHeroAge(card) {
      const age = this.brouillon.age !== undefined
        ? this.brouillon.age : card.age;
      return age === "" || age === null || age === undefined
        ? "" : "Âge " + age;
    }

    texteHeroPointsCout(card) {
      const points = this.brouillon.points_action !== undefined
        ? this.brouillon.points_action : card.points_action;
      if (points !== undefined && points !== null && points !== "") {
        return points + " points d'action";
      }
      const cout = this.brouillon.cout !== undefined
        ? this.brouillon.cout : card.cout;
      if (cout !== undefined && cout !== null && cout !== "") {
        return "Coût " + cout + " $";
      }
      return "";
    }

    // Carte d'apercu du brouillon, pour la face en direct :
    // seuls les champs du formulaire sont appliques sur une
    // copie, la carte lue n'est jamais touchee.
    carteBrouillon(card) {
      const copie = Object.assign({}, card);
      const b = this.brouillon;
      const nombre = (field) => {
        if (b[field] === undefined) return;
        copie[field] = b[field] === "" ? "" : Number(b[field]);
      };
      if (b.nom !== undefined) { copie.nom = b.nom; copie.titre = b.nom; }
      if (b.statut !== undefined) copie.statut = b.statut;
      if (b.age !== undefined) copie.age = b.age;
      if (b.deblocage !== undefined) copie.deblocage = b.deblocage;
      if (Object.keys(b).some((k) => k.indexOf("requis.") === 0) ||
          b.age_requis !== undefined) {
        const requis = {};
        for (const chantier of CHANTIERS) {
          if (b["requis." + chantier] !== undefined) {
            requis[chantier] = b["requis." + chantier];
          }
        }
        copie.deblocage = composerDeblocage(card,
          Object.assign({}, requisChantiers(card), requis),
          b.age_requis !== undefined ? b.age_requis : ageRequis(card));
      }
      nombre("points_action");
      nombre("cout");
      nombre("ovales");
      nombre("nombre_base");
      if (b.choix_chantier !== undefined) {
        copie.choix_chantier = asArray(b.choix_chantier).slice();
      }
      if (b.tag !== undefined) {
        const valeur = asArray(b.tag).map(asText).filter(Boolean);
        copie.tag = valeur.length === 1 ? valeur[0] : valeur;
      }
      for (const field of ["persistant", "obligatoire",
          "deblocage_dans_boite"]) {
        if (b[field] !== undefined) copie[field] = Boolean(b[field]);
      }
      if (b.obligatoire !== undefined) {
        copie.badge_creux = Boolean(b.obligatoire);
      }
      if (b.projet_chemin !== undefined) {
        copie.projet_chemin = String(b.projet_chemin).split(",")
          .map((part) => part.trim()).filter(Boolean);
      }
      if (b.departement_type !== undefined) {
        copie.departement_type = b.departement_type;
      }
      if (b.interets !== undefined) {
        copie.interets = asArray(b.interets).slice();
      }
      if (b.traits !== undefined) {
        copie.traits = String(b.traits).split(/\r?\n/)
          .map((part) => part.trim()).filter(Boolean);
      }
      if (b.passif !== undefined) copie.passif = b.passif;
      const stats = Object.assign({}, card.stats_depart || {});
      let statsChangees = false;
      for (const caracteristique of CARACTERISTIQUES) {
        const field = "stats_depart." + caracteristique;
        if (b[field] !== undefined) {
          stats[caracteristique] = b[field] === "" ? "" : Number(b[field]);
          statsChangees = true;
        }
      }
      if (statsChangees) copie.stats_depart = stats;
      if (b["porte.caracteristique"] !== undefined ||
          b["porte.minimum"] !== undefined) {
        copie.porte = {
          caracteristique: b["porte.caracteristique"],
          minimum: b["porte.minimum"] === "" ? ""
            : Number(b["porte.minimum"]),
        };
      }
      const pisteActuelle = asArray(card.piste);
      if (pisteActuelle.length) {
        copie.piste = pisteActuelle.map((etape, index) => ({
          moment: b["piste." + index + ".moment"] !== undefined
            ? b["piste." + index + ".moment"] : etape.moment,
          eclairs: b["piste." + index + ".eclairs"] !== undefined
            ? Number(b["piste." + index + ".eclairs"]) : etape.eclairs,
        }));
      }
      if (b.declencheuse !== undefined) copie.declencheuse = b.declencheuse;
      if (b.texte !== undefined) { copie.texte = b.texte; copie._texte = b.texte; }
      if (b.saveur !== undefined) {
        copie.saveur = b.saveur; copie._saveur = b.saveur;
      }
      return copie;
    }

    // Mise a jour en direct apres saisie texte : face du hero,
    // lignes du hero et action principale, sans re-rendu de la
    // page, focus et scroll intacts.
    majBrouillonFiche() {
      const card = this.selectedCard();
      if (!card) return;
      this.editing = Object.keys(this.extraireEdits(card)).length > 0;
      // Seul le visuel est remplace, la pastille Agrandir ou
      // Reduire survit a la saisie, dans les deux tailles.
      const visuel = this.contentEl.querySelector(".cm-hero-face-visuel");
      if (visuel) {
        visuel.innerHTML = "";
        visuel.appendChild(this.renderFace(this.carteBrouillon(card)));
      }
      const majLigne = (cle, texte) => {
        const element = this.contentEl.querySelector(
          '[data-hero="' + cle + '"]');
        if (!element) return;
        element.textContent = texte || "";
        element.style.display = texte ? "" : "none";
      };
      majLigne("nom", this.brouillon.nom !== undefined
        ? this.brouillon.nom : card.nom || card.titre || "");
      majLigne("age", this.texteHeroAge(card));
      majLigne("points-cout", this.texteHeroPointsCout(card));
      const bas = this.contentEl.querySelector(".cm-bas-fiche");
      const ancienne = bas && bas.querySelector(".omc-barre-actions");
      if (bas && ancienne) {
        bas.replaceChild(this.renderBarreActions(card), ancienne);
        this.majHauteurBasFiche();
      }
    }

    // Question dans le chat : la plus recente pas repondue,
    // derniere ouverte dans l'ordre de la note, sauf choix
    // explicite en touchant une autre question de la liste.
    questionCourante(card) {
      const questions = card.questionsOuvertes;
      if (!questions.length) return null;
      if (this.questionChoisie) {
        const choisie = questions.find((q) =>
          q.texte === this.questionChoisie);
        if (choisie) return choisie;
      }
      return questions[questions.length - 1];
    }

    cleBrouillonChat(card, question) {
      return card.path + "|" + question.texte;
    }

    // Questions restantes listees sous les champs : toucher
    // une question la met dans le chat, celle du chat est
    // visiblement active.
    renderQuestionsRestantes(scroll, card) {
      if (!card.questionsOuvertes.length) return;
      const courante = this.questionCourante(card);
      const section = h("section", "cm-questions-restantes");
      section.appendChild(h("h3", "cm-section-title",
        "Questions · " + card.questionsOuvertes.length));
      card.questionsOuvertes.forEach((question, index) => {
        const active = courante && question.texte === courante.texte;
        const row = h("button", "cm-question-item cm-question-bouton" +
          (active ? " cm-question-active" : ""));
        row.type = "button";
        row.dataset.question = question.texte;
        row.setAttribute("aria-pressed", active ? "true" : "false");
        row.appendChild(h("span", "cm-question-texte",
          (index + 1) + ". " + question.texte));
        if (question.attribution) {
          row.appendChild(h("span", "cm-attribution",
            question.attribution));
        }
        row.addEventListener("click", () => {
          this.capturerBrouillon();
          this.questionChoisie = question.texte;
          this.render();
        });
        section.appendChild(row);
      });
      scroll.appendChild(section);
    }

    // Boite de chat au pouce du module partage, pleine largeur,
    // question la plus recente pas repondue dans la fenetre,
    // envoi qui ne vole jamais le focus, Entrée envoie et
    // Maj+Entrée garde le saut de ligne, brouillon par question
    // conserve si l'envoi echoue ou si la confirmation est
    // annulee, autocomplete wikiliens du module partage sur
    // [[ et @. L'envoi propose la confirmation seulement, rien
    // n'est ecrit sans elle, et il reste desactive avec sa
    // raison ecrite tant que l'ecriture est desactivee par
    // defaut. Le X natif du clavier compose avec le chat par
    // la classe omc-clavier-natif posee au focus, envoi 38
    // empile au-dessus du X, aligne sur son centre, comme
    // l'explorateur.
    renderChatQuestion(card) {
      const question = this.questionCourante(card);
      const index = card.questionsOuvertes.indexOf(question);
      const total = card.questionsOuvertes.length;
      const plusRecente = index === total - 1;
      const cle = this.cleBrouillonChat(card, question);
      const writeEnabled = this.env.settings.writeEnabled;
      const barre = ChatPartage.createBarreChat({
        document,
        classe: "cm-chat-question",
        question: {
          label: "Question " + (index + 1) + "/" + total,
          texte: question.texte,
        },
        placeholder: "Réponse",
        disabled: !writeEnabled,
        labels: { envoyer: "Envoyer" },
        clavier: {
          // Iframe comme l'explorateur : anticipation de la
          // hauteur apprise au focus, le parent transmet la
          // geometrie et le transform se relache quand
          // l'iframe retrecit. Hauteur persistee par le parent.
          hauteurApprise: this.env.hauteurClavier || 0,
          onHauteurApprise: (hauteur, diagnostic) => {
            this.env.hauteurClavier = hauteur;
            this.env.intention("hauteur-clavier",
              { hauteur, diagnostic });
          },
          onFocus: () => {
            const shell = this.contentEl.querySelector(".cm-shell");
            if (shell) shell.classList.add("omc-clavier-natif");
            if (this.env.signalerClavier) {
              this.env.signalerClavier("focus");
            }
          },
          onBlur: () => {
            if (this.env.signalerClavier) {
              this.env.signalerClavier("blur");
            }
            const win = this.contentEl.ownerDocument.defaultView;
            const retirer = () => {
              if (this.contentEl.ownerDocument.activeElement ===
                  barre.champ) return;
              const shell = this.contentEl.querySelector(".cm-shell");
              if (shell) shell.classList.remove("omc-clavier-natif");
            };
            if (win && win.setTimeout) win.setTimeout(retirer, 0);
            else retirer();
          },
        },
        onSend: (texte) => {
          if (!writeEnabled) {
            return { ok: false,
              message: "Écriture désactivée" };
          }
          this.brouillonChat[cle] = barre.champ.value;
          let resultat;
          try {
            resultat = buildReponseQuestion(card.rawContent, card,
              question, texte);
          } catch (error) {
            this.env.notice(error && error.message);
            return { ok: false,
              message: (error && error.message) || "Réponse refusée." };
          }
          this.proposeWriteContenu(card, resultat.content,
            "Répondre · " + (card.nom || card.id || card.path),
            false, {
              type: "reponse",
              question: question.texte,
              bloc: resultat.bloc,
              brouillonCle: cle,
            });
          return { ok: true, message: "" };
        },
      });
      barre.setAttribute("aria-label", "Réponse");
      this.barreChat = barre;
      if (this.env.geometrieClavier) {
        barre.surGeometrie(this.env.geometrieClavier);
      }

      if (!writeEnabled) {
        barre.appendChild(h("p", "cm-chat-raison",
          "Écriture désactivée, brouillon gardé"));
      }

      // Brouillon de cette question, restaure sans declencher
      // l'autocomplete, envoi recalcule a la main.
      barre.champ.value = this.brouillonChat[cle] || "";
      barre.champ.setAttribute("aria-label",
        "Réponse");
      barre.envoyer.disabled = !barre.champ.value.trim() || !writeEnabled;
      barre.envoyer.title = writeEnabled
        ? "Envoyer" : "Écriture désactivée";
      barre.champ.addEventListener("input", () => {
        this.brouillonChat[cle] = barre.champ.value;
        const shell = this.contentEl.querySelector(".cm-shell");
        if (shell) shell.classList.add("omc-clavier-natif");
        this.majHauteurBasFiche();
      });
      barre.champ.addEventListener("pointerdown", () => {
        const shell = this.contentEl.querySelector(".cm-shell");
        if (shell) shell.classList.add("omc-clavier-natif");
      });

      const autocomplete = this.installerAutocompleteCartesIcones(
        barre.champ, barre);
      // Le handler Entrée du chat partage est installe avant
      // celui de l'autocomplete, qui ne peut donc pas passer
      // avant sur le champ lui-meme : capture sur la barre,
      // Entrée choisit la suggestion ouverte sans envoyer.
      barre.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" || !autocomplete ||
            autocomplete.panneau.hidden) return;
        const choix = autocomplete.panneau.querySelector(
          ".omc-autocomplete-choix.actif") ||
          autocomplete.panneau.querySelector(".omc-autocomplete-choix");
        if (!choix) return;
        event.preventDefault();
        event.stopPropagation();
        choix.click();
      }, true);
      return barre;
    }

    // Autocomplete partage parametre par declencheur : [[ les
    // cartes en wikilien, @ les icones en jeton moteur, creation
    // d'icone sur le fly avec confirmation, jamais d'ecriture
    // silencieuse.
    installerAutocompleteCartesIcones(champ, conteneur, typesAutorises) {
      return AutocompletePartage.installerAutocomplete({
        champ,
        conteneur,
        typesAutorises: typesAutorises || null,
        suggestionsPour: (type) => type === "@"
          ? suggestionsIcones(this.env.assetsState)
          : suggestionsCartes(this.cards),
        insertionPour: (suggestion, declencheur) =>
          declencheur.type === "@"
            ? suggestion.cible
            : "[[" + suggestion.cible + "]]",
        onCreerPour: (type, nom) => type === "@"
          ? this.creerIcone(nom)
          : null,
        labelsPour: (type) => type === "@"
          ? {
              typeNouveau: "Icône",
              creerAvecTexte: (texte) =>
                "Créer l'icône « " + texte + " »",
              detailNouveau: "Repli générique",
              echecCreation: "Création d'icône impossible.",
            }
          : null,
        limite: 6,
      });
    }

    // Creation d'icone sur le fly : jeton insere tout de suite,
    // enregistrement au manifeste seulement apres confirmation
    // et ecriture activee. SVG absent : entree nommee plus
    // fichier placeholder generique visible, a remplacer.
    async creerIcone(nom) {
      const propre = String(nom || "").replace(/\s+/g, " ").trim();
      if (!propre) return null;
      const existante = suggestionsIcones(this.env.assetsState)
        .find((s) => AutocompletePartage.normaliserRecherche(s.titre) ===
          AutocompletePartage.normaliserRecherche(propre));
      if (existante) return existante;
      const resultat = await this.env.intention("creer-icone",
        { nom: propre });
      if (resultat && resultat.pendingWrite) {
        this.pendingWrite = resultat.pendingWrite;
        this.render();
      }
      return (resultat && resultat.suggestion) ||
        { cible: "[icône " + propre + "]", titre: propre };
    }

    async annulerDerniereReponse(card) {
      const derniere = this.derniereReponse;
      if (!derniere || derniere.path !== card.path) return;
      const resultat = await this.env.intention("annuler-reponse", {
        path: derniere.path, question: derniere.question,
        bloc: derniere.bloc,
      });
      if (!resultat || !resultat.ok) {
        this.env.notice((resultat && resultat.message) ||
          "Annulation impossible.");
        return;
      }
      this.derniereReponse = null;
      this.env.notice("Réponse annulée");
      this.appliquerEtat(resultat.etat, { force: true });
      this.questionChoisie = derniere.question;
      this.render();
    }

    // Barre d'actions au pouce : precedent, Enregistrer
    // seulement si le brouillon differe de la carte, suivant,
    // position. Aucun bouton Approuver, demande 31 dec. 2026 :
    // Nicolas clique le chip Statut Approuvee directement dans
    // la carte, le brouillon differe alors et Enregistrer
    // apparait, confirmation simple avec avertissement
    // questions ouvertes si le statut passe a approuvee. Sans
    // brouillon different, barre compacte precedent, position,
    // suivant, aucun bouton d'action.
    renderBarreActions(card) {
      const position = this.positionFiche();
      const modifie = Object.keys(this.extraireEdits(card)).length > 0;
      return ComposantsPartages.barreActions({
        document, icone: iconePartagee,
        classe: modifie ? "" : "cm-barre-compacte",
        precedent: {
          label: "Précédente",
          disabled: !position || position.index === 0,
          onClick: () => this.allerCarteRelative(-1),
        },
        action: modifie ? { label: "Enregistrer", icone: "check",
          classe: "cm-btn-enregistrer",
          onClick: () => this.submitForm(card) } : null,
        suivant: {
          label: "Suivante",
          disabled: !position || position.index >= position.total - 1,
          onClick: () => this.allerCarteRelative(1),
        },
        position: position
          ? (position.index + 1) + "/" + position.total : null,
      });
    }

    // -- Champs modifiables de la page unique, selon la forme
    // seulement. Saisie texte : face du hero et action
    // principale mises a jour en direct, aucun re-rendu.
    // Chips et bascules re-rendent, scroll de fiche preserve
    // par render.
    fieldRow(label, input) {
      const row = h("label", "cm-field");
      row.appendChild(h("span", "cm-field-label", label));
      row.appendChild(input);
      return row;
    }

    champTexte(field, valeur, type) {
      const input = h("input", "cm-input");
      input.type = type || "text";
      const brouillon = this.brouillon[field];
      input.value = brouillon !== undefined ? brouillon
        : valeur === null || valeur === undefined ? "" : String(valeur);
      input.dataset.field = field;
      input.addEventListener("input", () => {
        this.brouillon[field] = input.value;
        this.majBrouillonFiche();
      });
      return input;
    }

    champZone(field, valeur, rows, classe) {
      const input = h("textarea",
        "cm-textarea" + (classe ? " " + classe : ""));
      const brouillon = this.brouillon[field];
      input.value = brouillon !== undefined ? brouillon : valeur || "";
      input.rows = rows || 4;
      input.dataset.field = field;
      input.addEventListener("input", () => {
        this.brouillon[field] = input.value;
        this.majBrouillonFiche();
      });
      const wrap = h("span", "cm-champ-wrap");
      wrap.appendChild(input);
      // @ icones seulement dans le Texte, seul champ rendu en
      // texte riche. Saveur et traits sont en texte plain, un
      // jeton y resterait litteral, aucun autocomplete la.
      if (field === "texte") {
        this.installerAutocompleteCartesIcones(input, wrap, ["@"]);
      }
      return wrap;
    }

    // Chips de formulaire du module composants, choix unique ou
    // multiple, etat dans le brouillon de la page unique.
    champChips(field, options, valeurInitiale, multiple) {
      const courant = this.brouillon[field] !== undefined
        ? this.brouillon[field]
        : multiple ? asArray(valeurInitiale).map(asText) : asText(valeurInitiale);
      this.brouillon[field] = courant;
      const wrap = ComposantsPartages.chips({
        document, icone: iconePartagee,
        classe: "cm-chips-formulaire",
        valeurs: options.map((option) => {
          const valeur = typeof option === "string" ? option : option.value;
          const label = typeof option === "string" ? option : option.label;
          return {
            valeur,
            label,
            actif: multiple ? courant.includes(valeur) : courant === valeur,
            classe: field === "statut" ? "cm-chip-statut-" + valeur : "",
          };
        }),
        onToggle: (valeur) => {
          if (multiple) {
            const liste = this.brouillon[field].slice();
            const index = liste.indexOf(valeur);
            if (index === -1) liste.push(valeur);
            else liste.splice(index, 1);
            // Ordre fixe du vocabulaire, pas ordre de toucher.
            const ordre = options.map((o) =>
              typeof o === "string" ? o : o.value);
            liste.sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));
            this.brouillon[field] = liste;
          } else {
            this.brouillon[field] =
              this.brouillon[field] === valeur && field === "age"
                ? "" : valeur;
          }
          this.capturerBrouillon();
          this.render();
        },
      });
      wrap.dataset.field = field;
      return wrap;
    }

    champBascule(field, label, valeurInitiale) {
      const courant = this.brouillon[field] !== undefined
        ? this.brouillon[field] : Boolean(valeurInitiale);
      this.brouillon[field] = courant;
      const row = h("button", "cm-bascule" + (courant ? " cm-bascule-active" : ""));
      row.type = "button";
      row.dataset.field = field;
      row.setAttribute("aria-pressed", courant ? "true" : "false");
      row.appendChild(h("span", "cm-bascule-label", label));
      row.appendChild(h("span", "cm-bascule-etat", courant ? "oui" : "non"));
      row.addEventListener("click", () => {
        this.brouillon[field] = !this.brouillon[field];
        this.capturerBrouillon();
        this.render();
      });
      return row;
    }

    // Conception chantiers, Nicolas 1er janv. 2027 : un bouton
    // par chantier, champ requis facultatif a cote. Bouton =
    // chantier d'execution, requis rempli = niveau dans la
    // boite de la face, vide = aucun niveau. Projet : le
    // niveau requis reste une donnee, jamais dans sa boite,
    // face projet sans deblocage comme l'oracle.
    champChantiers(card) {
      const courant = this.brouillon.choix_chantier !== undefined
        ? asArray(this.brouillon.choix_chantier).map(asText)
        : asArray(card.choix_chantier).map(asText);
      this.brouillon.choix_chantier = courant;
      const requis = requisChantiers(card);
      const wrap = h("div", "cm-chantiers");
      for (const chantier of CHANTIERS) {
        const rangee = h("div", "cm-chantier-rangee");
        const actif = courant.includes(chantier);
        const bouton = h("button",
          "cm-chantier-bouton" + (actif ? " cm-chantier-actif" : ""));
        bouton.type = "button";
        bouton.dataset.chantier = chantier;
        bouton.setAttribute("aria-pressed", actif ? "true" : "false");
        const pastille = h("span", "cm-chantier-pastille");
        pastille.style.background =
          (typeof Core !== "undefined" && Core.CHANTIER_COLORS &&
            Core.CHANTIER_COLORS[chantier]) || "";
        bouton.appendChild(pastille);
        bouton.appendChild(h("span", "cm-chantier-nom", chantier));
        bouton.addEventListener("click", () => {
          const liste = asArray(this.brouillon.choix_chantier)
            .map(asText);
          const index = liste.indexOf(chantier);
          if (index === -1) liste.push(chantier);
          else liste.splice(index, 1);
          liste.sort((a, b) =>
            CHANTIERS.indexOf(a) - CHANTIERS.indexOf(b));
          this.brouillon.choix_chantier = liste;
          this.capturerBrouillon();
          this.render();
        });
        rangee.appendChild(bouton);
        const champ = h("input", "cm-input cm-chantier-requis");
        champ.type = "number";
        champ.inputMode = "numeric";
        champ.min = "0";
        champ.placeholder = "requis";
        champ.dataset.field = "requis." + chantier;
        champ.setAttribute("aria-label", chantier + " requis");
        const brouillonRequis = this.brouillon["requis." + chantier];
        champ.value = brouillonRequis !== undefined ? brouillonRequis
          : requis[chantier] === undefined ? "" : String(requis[chantier]);
        if (brouillonRequis === undefined) {
          this.brouillon["requis." + chantier] = champ.value;
        }
        champ.addEventListener("input", () => {
          this.brouillon["requis." + chantier] = champ.value;
          this.majBrouillonFiche();
        });
        rangee.appendChild(champ);
        wrap.appendChild(rangee);
      }
      return wrap;
    }

    renderForm(card) {
      const form = h("form", "cm-form");
      form.addEventListener("submit", (event) => event.preventDefault());
      const compagnie = ["evenement", "projet", "departement"].includes(card.forme);

      form.appendChild(this.fieldRow("Nom", this.champTexte("nom", card.nom || card.titre)));
      form.appendChild(this.fieldRow("Statut",
        this.champChips("statut", STATUTS, card.statut, false)));
      form.appendChild(this.fieldRow("Âge",
        this.champChips("age", ["1", "2", "3", "4"],
          card.age === "" || card.age == null ? "" : String(card.age), false)));
      if (this.brouillon.age_requis === undefined) {
        const actuel = ageRequis(card);
        this.brouillon.age_requis = actuel === null ? "" : String(actuel);
      }
      form.appendChild(this.fieldRow("Âge requis",
        this.champTexte("age_requis", this.brouillon.age_requis,
          "number")));

      if (compagnie) {
        form.appendChild(this.fieldRow("Points d'action",
          this.champTexte("points_action", card.points_action, "number")));
        if (card.forme !== "departement") {
          form.appendChild(this.fieldRow("Chantiers",
            this.champChantiers(card)));
        }
        form.appendChild(this.fieldRow("Caractéristique",
          this.champChips("tag", CARACTERISTIQUES, caracteristiques(card), true)));
        form.appendChild(this.champBascule("persistant", "Persistant", card.persistant));
        form.appendChild(this.champBascule("obligatoire", "Obligatoire", card.obligatoire));
      }
      if (card.forme === "projet") {
        form.appendChild(this.fieldRow("Chemin de projet",
          this.champTexte("projet_chemin",
            asArray(card.projet_chemin).map(asText).join(", "))));
      }
      if (card.forme === "departement") {
        form.appendChild(this.fieldRow("Département",
          this.champChips("departement_type", CHANTIERS, card.departement_type, false)));
        form.appendChild(this.champBascule("deblocage_dans_boite",
          "Déblocage dans la boîte", card.deblocage_dans_boite));
      }
      if (card.forme === "employe") {
        form.appendChild(this.fieldRow("Coût", this.champTexte("cout", card.cout, "number")));
        form.appendChild(this.fieldRow("Intérêts",
          this.champChips("interets", CHANTIERS, card.interets, true)));
        form.appendChild(this.fieldRow("Traits",
          this.champZone("traits", asArray(card.traits).map(asText).join("\n"), 3)));
        form.appendChild(this.fieldRow("Passif",
          this.champChips("passif", ["ap", "ep", "activer", "bureau"], card.passif, false)));
        form.appendChild(this.fieldRow("Ovales",
          this.champTexte("ovales", card.ovales, "number")));
      }
      if (card.forme === "type") {
        const stats = card.stats_depart || {};
        for (const caracteristique of CARACTERISTIQUES) {
          form.appendChild(this.fieldRow("Départ · " + caracteristique,
            this.champTexte("stats_depart." + caracteristique,
              stats[caracteristique], "number")));
        }
        const porte = card.porte || {};
        form.appendChild(this.fieldRow("Porte",
          this.champChips("porte.caracteristique", CARACTERISTIQUES,
            porte.caracteristique, false)));
        form.appendChild(this.fieldRow("Minimum",
          this.champTexte("porte.minimum", porte.minimum, "number")));
        const piste = asArray(card.piste);
        piste.forEach((etape, index) => {
          form.appendChild(this.fieldRow("Piste " + (index + 1) + ", moment",
            this.champTexte("piste." + index + ".moment", etape && etape.moment)));
          form.appendChild(this.fieldRow("Piste " + (index + 1) + ", éclairs",
            this.champTexte("piste." + index + ".eclairs",
              etape && etape.eclairs, "number")));
        });
        form.appendChild(this.fieldRow("Nombre de base",
          this.champTexte("nombre_base", card.nombre_base, "number")));
        form.appendChild(this.fieldRow("Déclencheuse",
          this.champTexte("declencheuse", card.declencheuse)));
      }

      form.appendChild(this.fieldRow("Texte", this.champZone("texte", card.texte, 6)));
      form.appendChild(this.fieldRow("Saveur",
        this.champZone("saveur", card.saveur, 7, "cm-textarea-saveur")));

      return form;
    }

    capturerBrouillon() {
      for (const input of this.contentEl.querySelectorAll("[data-field]")) {
        if (input.tagName === "INPUT" || input.tagName === "TEXTAREA" ||
            input.tagName === "SELECT") {
          this.brouillon[input.dataset.field] =
            input.type === "checkbox" ? input.checked : input.value;
        }
      }
    }

    // Edits reels du brouillon contre la carte lue, seuls
    // champs differents. Sert a l'action principale
    // Enregistrer et a l'envoi du formulaire, meme calcul.
    extraireEdits(card) {
      const b = this.brouillon;
      const edits = {};
      const texte = (field, actuel) => {
        if (b[field] === undefined) return;
        if (String(b[field]).trim() !== asText(actuel)) edits[field] = String(b[field]).trim();
      };
      const nombre = (field, actuel) => {
        if (b[field] === undefined) return;
        if (String(b[field]).trim() !== asText(actuel)) edits[field] = b[field];
      };
      const liste = (field, actuel) => {
        if (b[field] === undefined) return;
        const valeur = asArray(b[field]).map(asText).filter(Boolean);
        if (valeur.join("\n") !== asArray(actuel).map(asText).join("\n")) edits[field] = valeur;
      };
      const bascule = (field, actuel) => {
        if (b[field] === undefined) return;
        if (Boolean(b[field]) !== Boolean(actuel)) edits[field] = Boolean(b[field]);
      };

      texte("nom", card.nom || card.titre);
      if (b.statut !== undefined && b.statut !== card.statut) edits.statut = b.statut;
      if (b.age !== undefined) {
        const actuel = card.age === "" || card.age == null ? "" : String(card.age);
        if (b.age !== actuel) edits.age = b.age;
      }
      if (Object.keys(b).some((k) => k.indexOf("requis.") === 0) ||
          b.age_requis !== undefined) {
        const requis = {};
        for (const chantier of CHANTIERS) {
          requis[chantier] = b["requis." + chantier] !== undefined
            ? b["requis." + chantier]
            : requisChantiers(card)[chantier];
        }
        const compose = composerDeblocage(card, requis,
          b.age_requis !== undefined ? b.age_requis : ageRequis(card));
        if (compose !== String(card.deblocage || "").trim()) {
          edits.deblocage = compose;
        }
      }
      nombre("points_action", card.points_action);
      liste("choix_chantier", card.choix_chantier);
      if (b.tag !== undefined) {
        const valeur = asArray(b.tag).map(asText).filter(Boolean);
        if (valeur.join("\n") !== caracteristiques(card).join("\n")) {
          edits.tag = valeur.length === 1 ? valeur[0] : valeur;
        }
      }
      bascule("persistant", card.persistant);
      bascule("obligatoire", card.obligatoire);
      if (edits.obligatoire !== undefined) {
        edits.badge_creux = edits.obligatoire;
      }
      if (b.projet_chemin !== undefined) {
        const valeur = String(b.projet_chemin).split(",")
          .map((part) => part.trim()).filter(Boolean);
        if (valeur.join("\n") !== asArray(card.projet_chemin).map(asText).join("\n")) {
          edits.projet_chemin = valeur;
        }
      }
      if (b.departement_type !== undefined &&
          b.departement_type !== asText(card.departement_type)) {
        edits.departement_type = b.departement_type;
      }
      bascule("deblocage_dans_boite", card.deblocage_dans_boite);
      nombre("cout", card.cout);
      liste("interets", card.interets);
      if (b.traits !== undefined) {
        const valeur = String(b.traits).split(/\r?\n/)
          .map((part) => part.trim()).filter(Boolean);
        if (valeur.join("\n") !== asArray(card.traits).map(asText).join("\n")) {
          edits.traits = valeur;
        }
      }
      if (b.passif !== undefined && b.passif !== asText(card.passif)) {
        edits.passif = b.passif;
      }
      nombre("ovales", card.ovales);
      const stats = {};
      let statsChangees = false;
      for (const caracteristique of CARACTERISTIQUES) {
        const field = "stats_depart." + caracteristique;
        if (b[field] === undefined) continue;
        const actuel = card.stats_depart ? card.stats_depart[caracteristique] : undefined;
        if (String(b[field]).trim() !== asText(actuel)) {
          stats[caracteristique] = b[field];
          statsChangees = true;
        }
      }
      if (statsChangees) edits.stats_depart = stats;
      const porteActuelle = card.porte || {};
      if ((b["porte.caracteristique"] !== undefined &&
           b["porte.caracteristique"] !== asText(porteActuelle.caracteristique)) ||
          (b["porte.minimum"] !== undefined &&
           String(b["porte.minimum"]).trim() !== asText(porteActuelle.minimum))) {
        edits.porte = {
          caracteristique: b["porte.caracteristique"],
          minimum: b["porte.minimum"],
        };
      }
      const pisteActuelle = asArray(card.piste);
      if (pisteActuelle.length) {
        const piste = pisteActuelle.map((etape, index) => ({
          moment: b["piste." + index + ".moment"] !== undefined
            ? b["piste." + index + ".moment"] : etape.moment,
          eclairs: b["piste." + index + ".eclairs"] !== undefined
            ? b["piste." + index + ".eclairs"] : etape.eclairs,
        }));
        const avant = pisteActuelle.map((e) => e.moment + ":" + e.eclairs).join("|");
        const apres = piste.map((e) => e.moment + ":" + e.eclairs).join("|");
        if (avant !== apres) edits.piste = piste;
      }
      nombre("nombre_base", card.nombre_base);
      texte("declencheuse", card.declencheuse);
      if (b.texte !== undefined && b.texte.trim() !== (card.texte || "").trim()) {
        edits.texte = b.texte.trim();
      }
      if (b.saveur !== undefined && b.saveur.trim() !== (card.saveur || "").trim()) {
        edits.saveur = b.saveur.trim();
      }
      return edits;
    }

    submitForm(card) {
      this.capturerBrouillon();
      const edits = this.extraireEdits(card);
      if (Object.keys(edits).length === 0) {
        this.env.notice("Aucun changement");
        return;
      }
      this.proposeWrite(card, edits,
        "Modifier · " + (card.nom || card.id || card.path),
        edits.statut === "approuvee");
    }

    // Confirmation simple, sans section diff, demande
    // 31 dec. 2026 : il la voit dans GitHub. Approuver passe
    // par le chip Statut Approuvee dans la carte, puis
    // Enregistrer, puis Écrire, aucun bouton Approuver.
    proposeWrite(card, edits, label, approbation) {
      let newContent;
      try {
        newContent = buildUpdatedContent(card, edits);
      } catch (error) {
        this.env.notice(error && error.message);
        return;
      }
      this.proposeWriteContenu(card, newContent, label, approbation, null);
    }

    // Meme confirmation et meme garde hash, contenu deja
    // construit, par exemple la reponse chat avec son bloc
    // exact a annuler.
    proposeWriteContenu(card, newContent, label, approbation, options) {
      if (newContent === card.rawContent) {
        this.env.notice("Aucun changement");
        this.render();
        return;
      }
      this.pendingWrite = {
        path: card.path,
        baseHash: card.hash || null,
        baseContent: card.rawContent,
        newContent,
        label,
        approbation: Boolean(approbation),
        questions: approbation ? card.questionsOuvertes.slice() : [],
        options: options || null,
      };
      this.render();
    }

    renderConfirmation(shell) {
      const pending = this.pendingWrite;
      const overlay = h("div", "cm-overlay");
      const dialog = h("div", "cm-dialog cm-dialog-confirmation");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.appendChild(h("h3", "cm-section-title", pending.label));
      dialog.appendChild(h("p", "cm-dialog-text cm-dialog-fichier",
        pending.path));
      if (pending.approbation && pending.questions.length > 0) {
        dialog.appendChild(h("p", "cm-dialog-text",
          "Cette carte a encore " + pending.questions.length +
          " question" + (pending.questions.length > 1 ? "s" : "") +
          " ouverte" + (pending.questions.length > 1 ? "s" : "") +
          ". Approuver quand même, questions ouvertes comprises ?"));
        const liste = h("ul", "cm-question-list");
        for (const question of pending.questions) {
          liste.appendChild(h("li", "cm-question-item", question.texte));
        }
        dialog.appendChild(liste);
      }
      if (!this.env.settings.writeEnabled) {
        dialog.appendChild(h("p", "cm-banner",
          "Écriture désactivée"));
      }
      const actions = h("div", "cm-dialog-actions");
      actions.appendChild(button("", "Annuler", () => {
        this.pendingWrite = null;
        this.render();
      }));
      const confirm = button("cm-btn-ecrire", "Écrire", () => this.confirmWrite());
      confirm.disabled = !this.env.settings.writeEnabled;
      if (confirm.disabled) {
        confirm.title = "Écriture désactivée";
        confirm.setAttribute("aria-label", "Écrire, désactivée");
      }
      actions.appendChild(confirm);
      dialog.appendChild(actions);
      overlay.appendChild(dialog);
      shell.appendChild(overlay);
    }

    async confirmWrite() {
      const pending = this.pendingWrite;
      if (!pending) return;
      if (!this.env.settings.writeEnabled) {
        this.env.notice("Écriture désactivée");
        return;
      }
      const resultat = await this.env.intention("ecrire", {
        path: pending.path,
        baseHash: pending.baseHash,
        baseContent: pending.baseContent,
        newContent: pending.newContent,
        options: pending.options || null,
      });
      if (!resultat || !resultat.ok) {
        this.conflict = {
          path: pending.path,
          draftContent: pending.newContent,
          message: (resultat && resultat.message) ||
            "Écriture refusée. Brouillon conservé ci-dessous.",
        };
        this.pendingWrite = null;
        this.render();
        return;
      }
      this.pendingWrite = null;
      if (pending.options && pending.options.type === "icone") {
        this.env.notice("Icône enregistrée, repli générique");
        this.appliquerEtat(resultat.etat, { force: true });
        return;
      }
      this.env.notice("Écrit : " + pending.path);
      if (pending.options && pending.options.type === "reponse") {
        this.derniereReponse = {
          path: pending.path,
          question: pending.options.question,
          bloc: pending.options.bloc,
        };
        delete this.brouillonChat[pending.options.brouillonCle];
        this.questionChoisie = null;
        this.appliquerEtat(resultat.etat, { force: true });
        return;
      }
      this.editing = false;
      this.brouillon = {};
      const position = this.positionFiche();
      const enFile = this.contexte && this.contexte.type === "file";
      this.appliquerEtat(resultat.etat, { force: true });
      if (enFile && position && position.index + 1 < position.total) {
        this.selectedPath = this.contexte.liste[position.index + 1];
        this.facePleineLargeur = false;
        this.questionChoisie = null;
        this.render();
        const ficheScroll = this.contentEl.querySelector(
          ".omc-fiche-scroll");
        if (ficheScroll) ficheScroll.scrollTop = 0;
      } else if (enFile) {
        this.fermerFiche();
      } else {
        this.render();
      }
    }

    renderConflict(shell) {
      const overlay = h("div", "cm-overlay");
      const dialog = h("div", "cm-dialog cm-dialog-wide");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.appendChild(h("h3", "cm-section-title", "Conflit, brouillon conservé"));
      dialog.appendChild(h("p", "cm-dialog-text", this.conflict.message));
      const draft = h("textarea", "cm-textarea cm-draft");
      draft.readOnly = true;
      draft.rows = 12;
      draft.value = this.conflict.draftContent;
      dialog.appendChild(draft);
      const actions = h("div", "cm-dialog-actions");
      actions.appendChild(button("", "Copier", async () => {
        try {
          await navigator.clipboard.writeText(this.conflict.draftContent);
          this.env.notice("Copié");
        } catch (error) {
          draft.select();
          this.env.notice("Copie manuelle du brouillon");
        }
      }));
      actions.appendChild(button("cm-btn-ecrire", "Recharger", async () => {
        this.conflict = null;
        this.editing = false;
        await this.reload(true);
      }));
      dialog.appendChild(actions);
      overlay.appendChild(dialog);
      shell.appendChild(overlay);
    }
  }


  // __FIN_INTERFACE__

  // Document iframe bundle par build.py, marqueur remplace
  // exactement une fois, comme le gabarit de l'explorateur.
  const DOCUMENT_IFRAME = __DOCUMENT_IFRAME_JSON__;

  // Vue hote parente : le mecanisme iframe complet, creation
  // srcdoc sandbox, decalage haut mesure, pont intentions,
  // geometries haut et clavier, sondage borne et nettoyage,
  // vit dans le module partage hote-iframe.js, extrait le
  // 31 dec. 2026 apres la migration 0.6.0. Ici seulement la
  // configuration metier : titre, classes, etat et intentions
  // du plugin. L'explorateur migrera sur le meme module apres
  // confirmation au doigt sur Card Maker, un plugin a la fois.
  class CardMakerView extends ItemView {
    constructor(leaf, plugin) {
      super(leaf);
      this.plugin = plugin;
      this.hote = null;
    }

    getViewType() { return VIEW_TYPE; }
    getDisplayText() { return "Card Maker"; }
    getIcon() { return "layers"; }
    onPaneMenu(menu) { this.plugin.remplirMenuCardMaker(menu, this.leaf); }

    get iframe() { return this.hote ? this.hote.iframe : null; }

    get etatInterface() {
      return this.hote ? this.hote.etatInterface
        : { editing: false, pendingWrite: false, conflict: false,
            selectedPath: null, cheminsFiltres: [] };
    }

    async onOpen() {
      this.hote = HoteIframePartage.creerHoteIframe({
        conteneur: this.contentEl,
        documentIframe: DOCUMENT_IFRAME,
        titre: "Card Maker",
        prefixe: "card-maker", palette: "cartes",
        classes: { vue: "cm-vue-hote", cadre: "cm-cadre",
          feuille: "card-maker-feuille", actif: CLASSE_ACTIF },
        etatInterfaceInitial: { editing: false,
          pendingWrite: false, conflict: false,
          selectedPath: null, cheminsFiltres: [] },
        etatPourIframe: () => this.plugin.etatPourIframe(),
        surEtatInterface: (etat) => {
          if (this.hote) {
            this.hote.setPanneauOuvert(
              Boolean(etat && etat.selectedPath));
          }
        },
        vueActive: () => this.plugin.vueActiveEstCardMaker(),
        surIntention: (intention, payload) =>
          this.plugin.executerIntention(this, intention, payload),
        avantDocument: () => this.plugin.majChrome(),
        apresDocument: () => {
          this.plugin.chargerAssets("vue");
          this.plugin.majChrome();
        },
        navigationNativeMasquee: () =>
          this.plugin.navigationNativeMasquee(),
        navigationNativeBloquante: () =>
          this.plugin.navigationNativeBloquante(),
        geometrieHautBase: ChromeNatifPartage.geometrieHaut,
        enregistrerEcouteur: (cible, type, fn) =>
          this.registerDomEvent(cible, type, fn),
      });
      this.hote.ouvrir();
    }

    async onClose() {
      if (this.hote) this.hote.detruire();
      this.hote = null;
      this.plugin.restaurerNavigationNative();
      this.plugin.majChrome();
    }

    appliquerGeometrieHaut() {
      return this.hote ? this.hote.appliquerGeometrieHaut() : null;
    }

    envoyerGeometrie() {
      if (this.hote) this.hote.envoyerGeometrie();
    }

    sonderGeometrieClavier() {
      if (this.hote) this.hote.sonderGeometrieClavier();
    }

    envoyerGeometrieClavier(raison) {
      if (this.hote) this.hote.envoyerGeometrieClavier(raison);
    }

    async envoyerEtat() {
      return this.hote ? this.hote.envoyerEtat() : null;
    }
  }

  class CardMakerSettingTab extends PluginSettingTab {
    constructor(app, plugin) {
      super(app, plugin);
      this.plugin = plugin;
    }

    display() {
      const { containerEl } = this;
      containerEl.empty();
      containerEl.createEl("h2", { text: "Card Maker" });

      new Setting(containerEl)
        .setName("Dossier des cartes")
        .setDesc("Notes .md, sous-dossiers compris")
        .addText((text) =>
          text
            .setPlaceholder("Cartes")
            .setValue(this.plugin.settings.cardsFolder)
            .onChange(async (value) => {
              this.plugin.settings.cardsFolder = value.trim() || "Cartes";
              await this.plugin.saveSettings();
              this.plugin.refreshViews();
            })
        );

      new Setting(containerEl)
        .setName("Dossier des assets")
        .setDesc("assets.json, polices, logos")
        .addText((text) =>
          text
            .setPlaceholder(DEFAULT_SETTINGS.assetsFolder)
            .setValue(this.plugin.settings.assetsFolder)
            .onChange(async (value) => {
              this.plugin.settings.assetsFolder =
                normalizeVaultPath(value) || DEFAULT_SETTINGS.assetsFolder;
              await this.plugin.saveSettings();
              this.plugin.planifierChargementAssets("reglages");
            })
        );

      new Setting(containerEl)
        .setName("État des assets")
        .setDesc(assetsStateLabel(this.plugin.assetsState))
        .addButton((button) =>
          button.setButtonText("Recharger").onClick(async () => {
            await this.plugin.chargerAssets("reglages");
            this.display();
          })
        );

      new Setting(containerEl)
        .setName("Écriture activée")
        .setDesc("Après confirmation, avec contrôle d'empreinte")
        .addToggle((toggle) =>
          toggle.setValue(this.plugin.settings.writeEnabled).onChange(async (value) => {
            this.plugin.settings.writeEnabled = value;
            await this.plugin.saveSettings();
            this.plugin.refreshViews();
          })
        );

      new Setting(containerEl)
        .setName("Clavier")
        .setDesc((this.plugin.settings.hauteurClavier
          ? this.plugin.settings.hauteurClavier + " px"
          : "Non appris") +
          (this.plugin.settings.diagnosticClavier
            ? "\n" + this.plugin.settings.diagnosticClavier : ""));
    }
  }

  class CardMakerPlugin extends Plugin {
    constructor(app, manifest) {
      super(app, manifest);
      this.settings = Object.assign({}, DEFAULT_SETTINGS);
      this.drafts = {}; // brouillons conserves en cas de conflit, par chemin
      this.assetsState = { status: "inconnu", fontCount: 0, iconCount: 0,
        folder: DEFAULT_SETTINGS.assetsFolder, errors: [] };
      this.assetsNoticeShown = false; // une seule Notice par session
      this.assetsLoadSeq = 0;
      this.assetsTimer = null;
      this.assetFontFaces = [];
      this.assetFontStyleEl = null;
    }

    async onload() {
      await this.loadSettings();
      this.registerView(VIEW_TYPE, (leaf) => new CardMakerView(leaf, this));
      this.addRibbonIcon("layers", "Ouvrir Card Maker", () => this.activateView());
      this.addCommand({
        id: "open-card-maker",
        name: "Ouvrir Card Maker",
        callback: () => this.activateView(),
      });
      this.addCommand({
        id: "fermer-card-maker",
        name: "Fermer Card Maker",
        callback: () => this.fermerCardMaker(),
      });
      this.addCommand({
        id: "panneau-droit-git",
        name: "Panneau de droite, onglet Git",
        callback: () => this.ouvrirPanneauDroitGit(),
      });
      this.addCommand({
        id: "export-card-sheet",
        name: "Exporter la planche HTML",
        callback: async () => {
          const view = this.activeView();
          const chemins = view && view.etatInterface
            ? view.etatInterface.cheminsFiltres : null;
          const toutes = await this.loadCards();
          const cards = chemins && chemins.length
            ? toutes.filter((c) => chemins.includes(c.path)) : toutes;
          await this.exportSheet(cards);
        },
      });
      this.addCommand({
        id: "recharger-assets",
        name: "Recharger les assets",
        callback: async () => {
          await this.chargerAssets("commande");
          new Notice(assetsStateLabel(this.assetsState));
        },
      });
      this.addSettingTab(new CardMakerSettingTab(this.app, this));
      const refresh = () => this.refreshViews();
      const surFichierVault = (file) => {
        refresh();
        if (file && this.isAssetsPath(file.path)) {
          this.planifierChargementAssets("vault");
        }
      };
      this.registerEvent(this.app.vault.on("create", surFichierVault));
      this.registerEvent(this.app.vault.on("delete", surFichierVault));
      this.registerEvent(this.app.vault.on("rename", surFichierVault));
      this.registerEvent(
        this.app.vault.on("modify", (file) => {
          if (file && this.isAssetsPath(file.path)) {
            this.planifierChargementAssets("vault");
          }
          // Ne pas ecraser un formulaire en cours de saisie.
          const view = this.activeView();
          const etat = view && view.etatInterface;
          if (etat && (etat.editing || etat.pendingWrite ||
              etat.conflict)) return;
          if (file && this.isCardPath(file.path)) refresh();
        })
      );
      /* Branchement workspace du commun, explorateur onload :
         feuille active, layout, pret, restauration initiale. */
      HoteIframePartage.brancherWorkspace({
        app: this.app, vueType: VIEW_TYPE,
        registerEvent: (ev) => this.registerEvent(ev),
        surChrome: () => this.majChrome(),
        surGeometrieToutesVues: () =>
          this.envoyerGeometrieToutesVues(),
        surRestaurationInitiale: () =>
          this.restaurerNavigationNative(),
      });
    }

    onunload() {
      if (this.assetsTimer) clearTimeout(this.assetsTimer);
      if (typeof core.setAssets === "function") {
        try { core.setAssets(null); } catch (error) { /* repli. */ }
      }
      this.retirerChrome();
    }

    async loadSettings() {
      const saved = (await this.loadData()) || {};
      // Seuls les reglages actuels sont gardes : un ancien champ
      // obsolete dans data.json est ignore, puis retire a la
      // prochaine sauvegarde.
      this.settings = {
        cardsFolder: saved.cardsFolder || DEFAULT_SETTINGS.cardsFolder,
        assetsFolder:
          normalizeVaultPath(saved.assetsFolder) ||
          DEFAULT_SETTINGS.assetsFolder,
        writeEnabled: saved.writeEnabled === true,
        hauteurClavier: Math.max(0, Math.min(430,
          Math.round(Number(saved.hauteurClavier) || 0))),
        diagnosticClavier: String(saved.diagnosticClavier || "")
          .slice(0, 2000),
      };
    }

    async saveSettings() {
      await this.saveData(this.settings);
    }

    isCardPath(path) {
      const folder = String(this.settings.cardsFolder || "Cartes").replace(/^\/+|\/+$/g, "");
      const assets = String(this.settings.assetsFolder || "Cartes/assets")
        .replace(/^\/+|\/+$/g, "");
      // Le README du bundle assets vit sous Cartes/assets et
      // etait parse comme une carte : 133 sur iPhone contre 132
      // cartes reelles, constate le 30 dec. 2026.
      if (assets && (path === assets || path.startsWith(assets + "/"))) {
        return false;
      }
      return path === folder || path.startsWith(folder + "/");
    }

    async loadCards() {
      const files = this.app.vault
        .getMarkdownFiles()
        .filter((file) => this.isCardPath(file.path));
      const cards = [];
      for (const file of files) {
        const content = await this.app.vault.cachedRead(file);
        const card = parseCardContent(file.path, content);
        if (!card.id) continue; // pas une carte, aucun id
        card.hash = await sha256Hex(content);
        cards.push(card);
      }
      cards.sort((a, b) =>
        (a.id + " " + a.titre).localeCompare(b.id + " " + b.titre, "fr", { numeric: true })
      );
      return cards;
    }

    activeView() {
      const leaves = this.app.workspace.getLeavesOfType(VIEW_TYPE);
      return leaves.length ? leaves[0].view : null;
    }

    refreshViews() {
      for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
        if (leaf.view && leaf.view.envoyerEtat) leaf.view.envoyerEtat();
      }
    }

    renderViews() { this.refreshViews(); }

    async etatPourIframe() {
      return {
        cards: await this.loadCards(),
        settings: Object.assign({}, this.settings),
        assetsState: this.assetsState,
        hauteurClavier: this.settings.hauteurClavier || 0,
      };
    }

    cheminEcritureValide(path) {
      const clean = normalizeVaultPath(path);
      if (!clean) return false;
      const folderAssets =
        normalizeVaultPath(this.settings.assetsFolder) ||
        DEFAULT_SETTINGS.assetsFolder;
      if (clean === folderAssets + "/assets.json") return true;
      return this.isCardPath(clean) && clean.endsWith(".md");
    }

    async executerIntention(view, intention, payload) {
      try {
        switch (intention) {
          case "recharger":
            return { ok: true, etat: await this.etatPourIframe() };
          case "notice":
            new Notice(String(payload.message || ""));
            return { ok: true };
          case "fermer":
            this.fermerCardMaker(view.leaf);
            return { ok: true };
          case "panneau-git":
            this.ouvrirPanneauDroitGit();
            return { ok: true };
          case "hauteur-clavier": {
            const hauteur = Math.max(0, Math.min(430,
              Math.round(Number(payload.hauteur) || 0)));
            const diagnostic = String(payload.diagnostic || "")
              .slice(0, 2000);
            let change = false;
            if (hauteur && hauteur !== this.settings.hauteurClavier) {
              this.settings.hauteurClavier = hauteur;
              change = true;
            }
            if (diagnostic &&
                diagnostic !== this.settings.diagnosticClavier) {
              this.settings.diagnosticClavier = diagnostic;
              change = true;
            }
            if (change) await this.saveSettings();
            return { ok: true };
          }
          case "exporter": {
            const toutes = await this.loadCards();
            const chemins = payload.chemins || [];
            const cards = chemins.length
              ? toutes.filter((c) => chemins.includes(c.path)) : toutes;
            await this.exportSheet(cards);
            return { ok: true };
          }
          case "ecrire":
            return await this.executerEcriture(payload);
          case "creer-icone":
            return await this.preparerIcone(payload.nom);
          case "annuler-reponse":
            return await this.annulerReponseParent(payload);
          default:
            return { ok: false, message: "Intention inconnue." };
        }
      } catch (error) {
        return { ok: false,
          message: (error && error.message) || "Échec." };
      }
    }

    async executerEcriture(payload) {
      if (!this.settings.writeEnabled) {
        return { ok: false,
          message: "Écriture désactivée" };
      }
      if (!this.cheminEcritureValide(payload.path)) {
        return { ok: false,
          message: "Chemin hors du dossier réglé, écriture refusée. " +
            "Brouillon conservé ci-dessous." };
      }
      const file = this.app.vault.getAbstractFileByPath(payload.path);
      if (!file) {
        this.drafts[payload.path] = payload;
        return { ok: false,
          message: "Le fichier n'existe plus dans le vault. " +
            "Brouillon conservé ci-dessous." };
      }
      const resultat = await EcriturePartagee.ecrireSiInchange({
        lire: async () => {
          const current = await this.app.vault.read(file);
          const baseHash = payload.baseHash ||
            (await sha256Hex(payload.baseContent));
          if ((await sha256Hex(current)) !== baseHash) return current;
          return this.app.vault.read(file);
        },
        ecrire: (contenu) => this.app.vault.modify(file, contenu),
        baseHash: payload.baseHash || null,
        baseContent: payload.baseContent,
        newContent: payload.newContent,
      });
      if (!resultat.ok) {
        this.drafts[payload.path] = payload;
        return { ok: false,
          message: "Le fichier a changé depuis sa lecture, empreinte " +
            "différente. Rien n'a été écrit. Votre brouillon est " +
            "conservé ci-dessous." };
      }
      delete this.drafts[payload.path];
      const options = payload.options || {};
      if (options.type === "icone") {
        const folderAssets =
          normalizeVaultPath(this.settings.assetsFolder) ||
          DEFAULT_SETTINGS.assetsFolder;
        for (const extra of options.extraFiles || []) {
          const clean = normalizeVaultPath(extra.path);
          if (clean && clean.startsWith(folderAssets + "/") &&
              !this.app.vault.getAbstractFileByPath(clean) &&
              this.app.vault.create) {
            await this.app.vault.create(clean, extra.content);
          }
        }
        await this.chargerAssets("icone");
      }
      return { ok: true, etat: await this.etatPourIframe() };
    }

    async preparerIcone(nom) {
      const propre = String(nom || "").replace(/\s+/g, " ").trim();
      const jeton = "[icône " + propre + "]";
      const suggestion = { cible: jeton, titre: propre };
      if (!this.settings.writeEnabled) {
        new Notice("Icône « " + propre + " » en jeton, " +
          "non enregistrée, écriture désactivée");
        return { ok: true, suggestion };
      }
      const folder = normalizeVaultPath(this.settings.assetsFolder) ||
        "Cartes/assets";
      const manifestPath = folder + "/assets.json";
      const file = this.app.vault.getAbstractFileByPath(manifestPath);
      if (!file) {
        new Notice("Manifeste assets introuvable, icône non enregistrée.");
        return { ok: true, suggestion };
      }
      const actuel = await this.app.vault.read(file);
      let data;
      try { data = JSON.parse(actuel); } catch (error) { data = null; }
      if (!data || typeof data !== "object") {
        new Notice("Manifeste assets illisible, icône non enregistrée.");
        return { ok: true, suggestion };
      }
      data.icons = data.icons || {};
      const fichierIcone = "icons/" + slugIcone(propre) + ".svg";
      data.icons["logo:" + propre] =
        { file: fichierIcone, color: "#f07d1a" };
      const placeholder =
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">' +
        '<circle cx="50" cy="50" r="38" fill="none" ' +
        'stroke="currentColor" stroke-width="7"/>' +
        '<text x="50" y="63" text-anchor="middle" font-size="42" ' +
        'font-weight="700" fill="currentColor">?</text></svg>\n';
      return { ok: true, suggestion, pendingWrite: {
        path: manifestPath,
        baseHash: await sha256Hex(actuel),
        baseContent: actuel,
        newContent: JSON.stringify(data, null, 2) + "\n",
        label: "Créer l'icône « " + propre + " », repli générique",
        approbation: false,
        questions: [],
        options: { type: "icone", extraFiles: [{
          path: folder + "/" + fichierIcone, content: placeholder }] },
      } };
    }

    async annulerReponseParent(payload) {
      if (!this.settings.writeEnabled) {
        return { ok: false,
          message: "Écriture désactivée" };
      }
      if (!this.cheminEcritureValide(payload.path)) {
        return { ok: false, message: "Chemin hors du dossier réglé." };
      }
      const file = this.app.vault.getAbstractFileByPath(payload.path);
      if (!file) {
        return { ok: false,
          message: "Le fichier n'existe plus, annulation impossible." };
      }
      const current = await this.app.vault.read(file);
      const restaure = annulerReponseQuestion(current,
        { texte: payload.question }, payload.bloc);
      if (restaure === null) {
        return { ok: false,
          message: "Annulation refusée : le bloc enregistré a changé " +
            "ou est introuvable. Rien n'a été écrit." };
      }
      await this.app.vault.modify(file, restaure);
      return { ok: true, etat: await this.etatPourIframe() };
    }

    isAssetsPath(path) {
      const folder =
        normalizeVaultPath(this.settings.assetsFolder) ||
        DEFAULT_SETTINGS.assetsFolder;
      const clean = normalizeVaultPath(path);
      return Boolean(clean) &&
        (clean === folder || clean.startsWith(folder + "/"));
    }

    // Lecture texte d'un chemin du vault, feature-detectee : adapter
    // d'abord (fichiers non markdown compris), sinon fichier abstrait
    // plus vault.read. Null si absent ou illisible, jamais d'exception.
    async readVaultText(path) {
      if (!path) return null;
      const vault = this.app && this.app.vault;
      if (!vault) return null;
      if (vault.adapter && typeof vault.adapter.read === "function") {
        try {
          return await vault.adapter.read(path);
        } catch (error) {
          return null;
        }
      }
      if (typeof vault.getAbstractFileByPath === "function" &&
          typeof vault.read === "function") {
        try {
          const file = vault.getAbstractFileByPath(path);
          if (!file) return null;
          return await vault.read(file);
        } catch (error) {
          return null;
        }
      }
      return null;
    }

    planifierChargementAssets(raison) {
      if (this.assetsTimer) clearTimeout(this.assetsTimer);
      this.assetsTimer = setTimeout(() => {
        this.assetsTimer = null;
        this.chargerAssets(raison);
      }, 600);
    }

    async chargerAssets(raison) {
      const seq = ++this.assetsLoadSeq;
      const folder =
        normalizeVaultPath(this.settings.assetsFolder) ||
        DEFAULT_SETTINGS.assetsFolder;
      let bundle;
      try {
        bundle = await loadAssetsBundle(
          (path) => this.readVaultText(path), folder);
      } catch (error) {
        bundle = { status: "error", folder, fonts: [], icons: {},
          fontCount: 0, iconCount: 0,
          errors: ["lecture impossible : " + (error && error.message)] };
      }
      if (seq !== this.assetsLoadSeq) return this.assetsState;
      let moteurOk = typeof core.setAssets === "function";
      if (moteurOk) {
        try {
          core.setAssets(bundle.iconCount ? { icons: bundle.icons } : null);
        } catch (error) {
          moteurOk = false;
          bundle.errors.push("moteur : " + (error && error.message));
        }
      }
      if (!moteurOk && bundle.iconCount) {
        if (bundle.status === "ok") bundle.status = "partial";
        bundle.errors.push("moteur sans chargeur d'icones");
      }
      this.assetsState = bundle;
      if (raison === "vue" && !this.assetsNoticeShown &&
          (bundle.status === "absent" || bundle.status === "error")) {
        this.assetsNoticeShown = true;
        new Notice(assetsStateLabel(bundle));
      }
      this.renderViews();
      return bundle;
    }

    // ---------------------------------------------------------------
    // Chrome Obsidian, patterns de l'explorateur de lectures.
    // Quand Card Maker est la feuille active, une classe sur body
    // masque le titre de l'en-tete et la barre du bas web, styles.css,
    // et la navigation native 1.16 est masquee en meilleur effort.
    // Aucun controle essentiel ne depend de ce masquage : le dock bas
    // a marge de coin 18 px et l'en-tete de la vue vivent hors des
    // zones natives. Tout est restaure des que la feuille active
    // change, que la vue se ferme ou que le plugin se decharge.
    // L'heure et la batterie, barre de statut native, ne sont jamais
    // touchees.
    // ---------------------------------------------------------------

    vueActiveEstCardMaker() {
      const feuille = this.app.workspace.activeLeaf;
      return Boolean(feuille && feuille.view &&
        feuille.view.getViewType &&
        feuille.view.getViewType() === VIEW_TYPE);
    }

    documentPrincipal() {
      const feuille = this.app.workspace.activeLeaf;
      const element = feuille && feuille.view && feuille.view.contentEl;
      const conteneur = element || this.app.workspace.containerEl;
      return (conteneur && conteneur.ownerDocument) ||
        (typeof document !== "undefined" ? document : null);
    }

    ficheOuverte() {
      for (const feuille of
          this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
        if (feuille.view && feuille.view.etatInterface &&
            feuille.view.etatInterface.selectedPath) return true;
      }
      return false;
    }

    navigationNativeMasquee() {
      const doc = this.documentPrincipal();
      return Boolean(doc && doc.body &&
        doc.body.classList.contains("is-hidden-nav"));
    }

    navigationNativeBloquante() {
      return Boolean(this.chromeNatifInstance &&
        this.chromeNatifInstance.isBloquante());
    }

    envoyerGeometrieToutesVues() {
      for (const feuille of
          this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
        if (feuille.view && feuille.view.appliquerGeometrieHaut) {
          feuille.view.appliquerGeometrieHaut();
          feuille.view.envoyerGeometrie();
        }
      }
    }

    majPanneauOuvert() {
      const actif = this.vueActiveEstCardMaker() &&
        this.ficheOuverte();
      for (const feuille of
          this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
        if (feuille.view && feuille.view.hote) {
          feuille.view.hote.setPanneauOuvert(actif);
        }
      }
    }

    majChrome() {
      const actif = this.vueActiveEstCardMaker();
      const doc = this.documentPrincipal();
      if (doc && doc.body) {
        doc.body.classList.toggle(CLASSE_ACTIF, actif);
        doc.body.classList.toggle("omc-actif", actif);
      }
      this.majPanneauOuvert();
      if (actif) this.chromeNatif().hide();
      else if (this.chromeNatifInstance) this.chromeNatifInstance.restore();
      /* Changement de chrome : geometrie haut rappelee sur
         toutes les vues, comme envoyerGeometrieToutesVues de
         l'explorateur, le decalage suit l'en-tete reel.
         L'etat bloquante repousse aussi par onEtat. */
      if (actif) this.envoyerGeometrieToutesVues();
    }

    chromeNatif() {
      if (!this.chromeNatifInstance) {
        this.chromeNatifInstance = ChromeNatifPartage.createNativeChrome({
          app: this.app,
          getDocument: () => this.documentPrincipal(),
          isActive: () => this.vueActiveEstCardMaker(),
          isSheetOpen: () => this.ficheOuverte(),
          isPanelOpen: () => this.ficheOuverte(),
          /* Etat bloquante publie : geometrie repoussee a
             chaque changement de chrome, sans repasser par
             majChrome, aucun cycle. */
          onEtat: () => this.envoyerGeometrieToutesVues(),
        });
      }
      return this.chromeNatifInstance;
    }

    restaurerNavigationNative() {
      if (this.chromeNatifInstance) this.chromeNatifInstance.restore();
    }

    // Quitter proprement : detach de la feuille, onClose fait le
    // menage et restaure la navigation native.
    fermerCardMaker(feuille) {
      const cible = feuille ||
        this.app.workspace.getLeavesOfType(VIEW_TYPE)[0];
      this.restaurerNavigationNative();
      if (cible && typeof cible.detach === "function") cible.detach();
      this.majChrome();
    }

    remplirMenuCardMaker(menu, feuille) {
      menu.addItem((item) => item
        .setTitle("Recharger")
        .setIcon("refresh-cw")
        .onClick(() => {
          const view = this.activeView();
          if (view) view.envoyerEtat();
        }));
      menu.addItem((item) => item
        .setTitle("Exporter la planche HTML")
        .setIcon("download")
        .onClick(async () => {
          const view = this.activeView();
          const chemins = view && view.etatInterface
            ? view.etatInterface.cheminsFiltres : null;
          const toutes = await this.loadCards();
          const cards = chemins && chemins.length
            ? toutes.filter((c) => chemins.includes(c.path)) : toutes;
          await this.exportSheet(cards);
        }));
      menu.addItem((item) => item
        .setTitle("Fermer Card Maker")
        .setIcon("x")
        .onClick(() => this.fermerCardMaker(feuille)));
      menu.addItem((item) => item
        .setTitle("Panneau de droite, onglet Git")
        .setIcon("git-branch")
        .onClick(() => this.ouvrirPanneauDroitGit()));
    }

    executerCommande(id) {
      try {
        const commandes = this.app.commands;
        if (commandes &&
            typeof commandes.executeCommandById === "function") {
          return Boolean(commandes.executeCommandById(id));
        }
      } catch (e) { /* commande absente ou renommee. */ }
      return false;
    }

    // Panneau de droite sur l'onglet Git : feuille Git existante
    // revelee si detectable, sinon commande du plugin Git si
    // presente, sinon bascule du panneau de droite. Tout est
    // feature detecte, aucun identifiant suppose obligatoire.
    ouvrirPanneauDroitGit() {
      const espace = this.app.workspace;
      for (const type of ["git-view", "source-control",
          "obsidian-git-view"]) {
        const feuilles = espace.getLeavesOfType(type);
        if (feuilles.length) {
          const droite = espace.rightSplit;
          if (droite && typeof droite.expand === "function") {
            try { droite.expand(); } catch (e) { /* deja ouvert. */ }
          }
          espace.revealLeaf(feuilles[0]);
          return;
        }
      }
      for (const id of ["obsidian-git:open-git-view",
          "obsidian-git:open-view", "git:open-view"]) {
        if (this.executerCommande(id)) return;
      }
      const droite = espace.rightSplit;
      if (droite && typeof droite.expand === "function" &&
          droite.collapsed) {
        try { droite.expand(); return; } catch (e) { /* repli. */ }
      }
      if (this.executerCommande("app:toggle-right-sidebar")) return;
      if (droite && typeof droite.toggle === "function") {
        try { droite.toggle(); } catch (e) { /* rien de plus. */ }
      }
    }

    retirerChrome() {
      if (this.chromeNatifInstance) {
        this.chromeNatifInstance.destroy();
        this.chromeNatifInstance = null;
      }
      HoteIframePartage.nettoyerChromePlugin({
        document: this.documentPrincipal(),
        classes: [CLASSE_ACTIF] });
    }

    async activateView() {
      const existing = this.app.workspace.getLeavesOfType(VIEW_TYPE);
      if (existing.length) {
        this.app.workspace.revealLeaf(existing[0]);
        return;
      }
      const leaf = this.app.workspace.getLeaf(true);
      await leaf.setViewState({ type: VIEW_TYPE, active: true });
      this.app.workspace.revealLeaf(leaf);
    }

    async exportSheet(cards) {
      if (!cards || cards.length === 0) {
        new Notice("Aucune carte à exporter");
        return null;
      }
      const stamp = new Date().toISOString().slice(0, 16).replace(/[:T]/g, "-");
      const folder = String(this.settings.cardsFolder || "Cartes").replace(/^\/+|\/+$/g, "");
      let path = folder + "/planche-" + stamp + ".html";
      let suffix = 2;
      while (this.app.vault.getAbstractFileByPath(path)) {
        path = folder + "/planche-" + stamp + "-" + suffix + ".html";
        suffix++;
      }
      let assets = null;
      try {
        const folderAssets =
          normalizeVaultPath(this.settings.assetsFolder) ||
          DEFAULT_SETTINGS.assetsFolder;
        assets = await loadAssetsBundle(
          (path) => this.readVaultText(path), folderAssets);
        if (!assets.fonts.length && this.assetsState &&
            this.assetsState.fonts && this.assetsState.fonts.length) {
          assets = this.assetsState;
        }
      } catch (error) {
        assets = this.assetsState || null;
      }
      const html = buildSheetHtml(core, cards,
        "Planche de cartes (" + cards.length + ")", assets);
      await this.app.vault.create(path, html);
      new Notice("Planche créée : " + path + " (" + cards.length + " cartes).");
      return path;
    }
  }

  CardMakerPlugin.View = CardMakerView;
  CardMakerPlugin.Interface = CardMakerInterface;
  CardMakerPlugin.SettingTab = CardMakerSettingTab;
  return CardMakerPlugin;
}

module.exports = {
  createPlugin,
  VIEW_TYPE,
  DEFAULT_SETTINGS,
  parseCardContent,
  applyFilters,
  filterOptions,
  filterOptionCounts,
  questionOptionCounts,
  counters,
  emptyFilters,
  buildUpdatedContent,
  sha256Hex,
  buildSheetHtml,
  chantiersDerives,
  requisChantiers, ageRequis, composerDeblocage,
  fileRevision,
  fileEnCours,
  coutCarte,
  pointsCarte,
  statsPoints,
  formatResumeCout, moyenneApercu,
  buildReponseQuestion,
  retirerBlocExact,
  annulerReponseQuestion,
  suggestionsLiens,
  suggestionsIcones,
  jetonIcone,
  declencheurLien,
  trierCartes,
  agregations,
  setsResume,
  FAMILLES_FILTRES,
  STATUTS,
  FORMES_LABELS,
  sanitizeSvg,
  normalizeVaultPath,
  joinVaultPath,
  parseAssetsManifest,
  extractSvgInner,
  base64ToArrayBuffer,
  loadAssetsBundle,
  applyAssetFonts,
  fontFaceCss,
  assetsStateLabel,
  modulesPartages: { IconesPartagees, FiltresPartages,
    ChromeNatifPartage, HoteIframePartage, ComposantsPartages,
    ChatPartage, AutocompletePartage, EcriturePartagee },
};
