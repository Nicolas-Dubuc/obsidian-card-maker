"use strict";

/*
 * Card Maker, coquille plugin Obsidian (interface seulement).
 *
 * __MARQUEUR_INTEGRATION__ : en developpement, les quatre lignes
 * require ci-dessous lient le moteur et les modules partages de
 * src/shared/ (copie vendoree de obsidian-mobile-commun). Au build,
 * build.py les retire et concatene modules partages, moteur et
 * cette interface dans le main.js unique que BRAT installe.
 *
 * Navigation reprise de l'explorateur de lectures : quatre onglets
 * en pilule verre dans le dock bas, Revision a droite et vue
 * d'ouverture, rangee utilitaire filtres a gauche et pilule Git et
 * X a droite, panneau filtres vers le haut, tap vide qui bascule
 * le chrome, defilement qui le masque, fiche fixe et dock retire
 * fiche ouverte. Palette orange et vert foret sur anthracite,
 * zero degrade, titres complets, face pure sans zone tactile.
 *
 * Garanties : approbation depuis la fiche seulement, diff et
 * confirmation avant ecriture, empreinte SHA-256 anti ecrasement,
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

const VIEW_TYPE = "card-maker-view";

const DEFAULT_SETTINGS = {
  cardsFolder: "Cartes",
  assetsFolder: "Cartes/assets",
  writeEnabled: false,
};

const CLASSE_ACTIF = "card-maker-actif";

// ---------------------------------------------------------------------------
// Utilitaires purs (testables hors Obsidian)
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

async function sha256Hex(text) {
  const data = new TextEncoder().encode(String(text));
  if (typeof crypto !== "undefined" && crypto.subtle && crypto.subtle.digest) {
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");
  }
  // Repli Node, utile pour les tests hors Obsidian.
  const nodeCrypto = require("crypto");
  return nodeCrypto.createHash("sha256").update(String(text), "utf8").digest("hex");
}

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
    return "Assets pas encore chargés.";
  }
  const folder = state.folder || DEFAULT_SETTINGS.assetsFolder;
  if (state.status === "ok" || state.status === "partial") {
    let label =
      "Assets chargés depuis " + folder + " : " + state.fontCount +
      " polices, " + state.iconCount + " icônes.";
    if (state.status === "partial" && state.errors.length) {
      label += " Manquants : " + state.errors.join(" ; ") + ".";
    }
    return label;
  }
  return (
    "Assets en repli, rendu générique conservé. Manifeste absent ou " +
    "illisible dans " + folder + "."
  );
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
  return card;
}

// ---------------------------------------------------------------------------
// Vocabulaire reel des notes et familles de filtres.
// Aucun champ chantier, aucun champ titre dans les notes : le nom
// vit dans nom, le chantier se derive de quatre champs.
// ---------------------------------------------------------------------------

const STATUTS = [
  { value: "a_reviser", label: "À réviser" },
  { value: "approuvee", label: "Approuvée" },
  { value: "confirmee", label: "Confirmée" },
];
const STATUT_LABELS = { a_reviser: "À réviser", approuvee: "Approuvée", confirmee: "Confirmée" };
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
];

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
    confirmees: cards.filter((card) => card.statut === "confirmee").length,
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

// File de revision : d'abord les a_reviser, puis les cartes avec
// questions ouvertes pas encore dans la file, ordre id dans chaque
// groupe, sans doublon.
function fileRevision(cards) {
  const aReviser = trierCartes(
    cards.filter((card) => card.statut === "a_reviser"), "id");
  const deja = new Set(aReviser.map((card) => card.path));
  const avecQuestions = trierCartes(
    cards.filter((card) => card.questionsOuvertes.length > 0 && !deja.has(card.path)),
    "id");
  return aReviser.concat(avecQuestions);
}

// Agregations pour l'Apercu, calculees sur l'ensemble passe (les
// cartes filtrees) : compte et denominateur par valeur.
function agregations(cards) {
  const resultat = {};
  for (const famille of FAMILLES_FILTRES) {
    const lignes = [];
    for (const valeur of moteurFiltres.options(cards, famille.key)) {
      const compte = cards.filter((card) =>
        (famille.values(card) || []).map(String).includes(String(valeur))).length;
      lignes.push({ valeur, compte, denominateur: cards.length });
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

// Remplace (ou ajoute) une cle de frontmatter, en retirant ses anciennes
// lignes de liste en bloc. Les autres cles ne bougent pas.
function setFrontmatterKey(content, key, value) {
  const text = String(content);
  const match = text.match(/^---\r?\n([\s\S]*?)\r?\n---[ \t]*\r?\n?/);
  const newLines = yamlLinesFor(key, value);
  if (!match) {
    return "---\n" + newLines.join("\n") + "\n---\n\n" + text.replace(/^\n+/, "");
  }
  const lines = match[1].split(/\r?\n/);
  const out = [];
  let replaced = false;
  let skipping = false;
  for (const line of lines) {
    const keyMatch = line.match(/^([^:\s][^:]*):/);
    if (keyMatch && keyMatch[1].trim() === key) {
      if (!replaced) {
        out.push.apply(out, newLines);
        replaced = true;
      }
      skipping = true;
      continue;
    }
    if (skipping) {
      if (/^\s+/.test(line) || /^\s*-\s/.test(line)) continue;
      skipping = false;
    }
    out.push(line);
  }
  if (!replaced) out.push.apply(out, newLines);
  const rest = text.slice(match[0].length);
  return "---\n" + out.join("\n") + "\n---\n" + rest;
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
 *           texte, saveur, reponse }
 * Seules les cles presentes dans edits sont touchees. Aucun champ
 * titre n'est jamais ecrit : un edit titre est redirige vers nom.
 * Le statut doit etre une des trois valeurs reelles.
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
  if (demande.reponse && asText(demande.reponse.texte)) {
    const reponse = demande.reponse;
    const date = new Date().toISOString().slice(0, 10);
    const questionPart = reponse.question ? " à « " + reponse.question + " »" : "";
    const line =
      "- " + date + " Réponse" + questionPart +
      " (attribution : " + asText(reponse.attribution) + ") : " +
      asText(reponse.texte).replace(/\s*\n\s*/g, " ");
    content = appendDecision(content, line);
    if (reponse.fermer && reponse.question) {
      const fresh = parseCardContent(card.path, content);
      content = closeQuestion(content, fresh, { texte: reponse.question });
    }
  }
  return content;
}

// ---------------------------------------------------------------------------
// Diff ligne a ligne (LCS), affiche avant toute écriture.
// ---------------------------------------------------------------------------

function diffLines(before, after) {
  const a = String(before).split(/\r?\n/);
  const b = String(after).split(/\r?\n/);
  if (a.length > 1500 || b.length > 1500) {
    return [{ type: "info", text: "Diff trop grand pour être affiché ligne à ligne." }];
  }
  const dp = Array.from({ length: a.length + 1 }, () => new Uint32Array(b.length + 1));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const rows = [];
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      rows.push({ type: "same", text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      rows.push({ type: "del", text: a[i] });
      i++;
    } else {
      rows.push({ type: "add", text: b[j] });
      j++;
    }
  }
  while (i < a.length) rows.push({ type: "del", text: a[i++] });
  while (j < b.length) rows.push({ type: "add", text: b[j++] });
  // Ne garder que les changements et deux lignes de contexte autour.
  const keep = new Set();
  rows.forEach((row, index) => {
    if (row.type !== "same") {
      for (let k = Math.max(0, index - 2); k <= Math.min(rows.length - 1, index + 2); k++) {
        keep.add(k);
      }
    }
  });
  const out = [];
  let skipped = false;
  rows.forEach((row, index) => {
    if (keep.has(index)) {
      if (skipped) out.push({ type: "info", text: "Lignes inchangées masquées" });
      skipped = false;
      out.push(row);
    } else {
      skipped = true;
    }
  });
  return out;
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
    '<p class="cm-sheet-note">Planche générée depuis le même arbre que la fiche. ' +
      "Vérifier l'échelle réelle et les marges de l'imprimante avant tout tirage définitif : " +
      "ce fichier ne garantit ni le fond perdu ni la taille physique exacte.</p>",
    licenses.length
      ? '<details class="cm-sheet-licenses"><summary>Licences des polices embarquées</summary>' +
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

function createPlugin(CoreInput, obsidianInput) {
  const core = CoreInput || Core;
  if (!core || typeof core.buildTree !== "function" || typeof core.treeSvg !== "function") {
    throw new Error("Card Maker : Core doit fournir buildTree(card) et treeSvg(tree).");
  }
  const obsidian = obsidianInput || require("obsidian");
  const { Plugin, ItemView, PluginSettingTab, Setting, Notice } = obsidian;

  function h(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined && text !== null) node.textContent = text;
    return node;
  }

  // Icones SVG du module partage, currentColor, couleur du bouton.
  function icon(name, taille) {
    const span = h("span", "cm-icon");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = IconesPartagees.svg(name, taille || 20);
    return span;
  }

  function button(className, label, onClick, iconName) {
    const node = h("button", "cm-btn " + (className || ""));
    node.type = "button";
    if (iconName) node.appendChild(icon(iconName));
    if (label) node.appendChild(h("span", "cm-btn-label", label));
    node.addEventListener("click", onClick);
    return node;
  }

  const ONGLETS = [
    { key: "apercu", label: "Aperçu", icon: "apercu" },
    { key: "cartes", label: "Cartes", icon: "cartes" },
    { key: "sets", label: "Sets", icon: "sets" },
    { key: "revision", label: "Révision", icon: "revision" },
  ];

  function pastilleStatut(statut) {
    const label = STATUT_LABELS[statut] || statut || "Sans statut";
    return h("span", "cm-pastille cm-pastille-statut-" + (statut || "inconnu"), label);
  }

  function pastilleQuestions(card) {
    const n = card.questionsOuvertes.length;
    if (!n) return null;
    return h("span", "cm-pastille cm-pastille-questions",
      n + " question" + (n > 1 ? "s" : ""));
  }

  class CardMakerView extends ItemView {
    constructor(leaf, plugin) {
      super(leaf);
      this.plugin = plugin;
      this.cards = [];
      this.filters = emptyFilters();
      this.onglet = "revision"; // vue d'ouverture, a droite
      this.selectedPath = null;
      this.segment = "face";
      this.editing = false;
      this.contexte = null; // { type, liste: [paths] }
      this.panneauFiltres = false;
      this.scrollParOnglet = {};
      this.surlignePath = null;
      this.brouillon = {}; // champs du formulaire, survit aux segments
      this.pendingWrite = null;
      this.conflict = null;
      this.loading = false;
      this.chromeInterface = null;
      this.observateurFaces = null;
    }

    getViewType() { return VIEW_TYPE; }
    getDisplayText() { return "Card Maker"; }
    getIcon() { return "layers"; }

    async onOpen() {
      this.contentEl.classList.add("cm-view");
      const feuille = this.contentEl.closest(".workspace-leaf");
      if (feuille) feuille.classList.add("card-maker-feuille");
      const win = this.contentEl.ownerDocument.defaultView;
      if (win && this.registerDomEvent) {
        this.registerDomEvent(win, "resize", () => this.appliquerGeometrie());
      }
      this.chromeInterface = ChromeNatifPartage.createInterfaceChrome({
        root: this.contentEl,
        shell: () => this.contentEl.querySelector(".cm-shell"),
        hiddenClass: "cm-chrome-masque",
        interactiveSelector:
          "button, a, input, select, textarea, label, [role='button'], " +
          ".cm-panneau-filtres, .cm-fiche, .cm-overlay",
        isSheetOpen: () => Boolean(this.selectedPath),
        isPanelOpen: () => this.panneauFiltres,
        onTapOutsidePanel: () => {
          this.panneauFiltres = false;
          this.render();
        },
      });
      this.appliquerGeometrie();
      this.plugin.majChrome();
      this.plugin.chargerAssets("vue");
      await this.reload();
      this.appliquerGeometrie();
      this.plugin.majChrome();
    }

    async onClose() {
      if (this.chromeInterface) this.chromeInterface.destroy();
      if (this.observateurFaces) this.observateurFaces.disconnect();
      const feuille = this.contentEl.closest(".workspace-leaf");
      if (feuille) feuille.classList.remove("card-maker-feuille");
      this.plugin.restaurerNavigationNative();
      this.plugin.majChrome();
      if (this.contentEl.empty) this.contentEl.empty();
    }

    onPaneMenu(menu) {
      this.plugin.remplirMenuCardMaker(menu);
    }

    appliquerGeometrie() {
      const hautVue = this.contentEl.getBoundingClientRect().top;
      const reserve = Math.max(0, Math.min(120, 68 - hautVue));
      this.contentEl.style.setProperty("--cm-reserve-haut", reserve + "px");
      return reserve;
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
      try {
        this.cards = await this.plugin.loadCards();
        if (!keepSelection && this.selectedPath && !this.selectedCard()) {
          this.selectedPath = null;
        }
      } catch (error) {
        new Notice("Card Maker : lecture impossible. " + (error && error.message));
      }
      this.loading = false;
      this.render();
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
      root.innerHTML = "";
      const shell = h("div", "cm-shell");
      root.appendChild(shell);
      if (this.loading) {
        shell.appendChild(h("div", "cm-empty", "Lecture des cartes"));
        return;
      }
      const card = this.selectedCard();
      // La liste reste montee sous la fiche : retour a l'onglet, aux
      // filtres et au scroll exacts, dock retire pendant la fiche.
      this.renderOnglet(shell);
      if (card) this.renderFiche(shell, card);
      else this.renderNavigation(shell);
      if (this.pendingWrite) this.renderDiffConfirm(shell);
      if (this.conflict) this.renderConflict(shell);
      if (this.chromeInterface) this.chromeInterface.apply();
    }

    renderOnglet(shell) {
      if (this.onglet === "apercu") this.renderApercu(shell);
      else if (this.onglet === "cartes") this.renderCartes(shell);
      else if (this.onglet === "sets") this.renderSets(shell);
      else this.renderRevision(shell);
    }

    entete(shell, titre, sousTitre) {
      const header = h("header", "cm-header");
      header.appendChild(h("div", "cm-header-title", titre));
      if (sousTitre) header.appendChild(h("div", "cm-header-subtitle", sousTitre));
      shell.appendChild(header);
      return header;
    }

    // -- Navigation : pilule verre pleine largeur, rangee utilitaire
    // au-dessus, conteneur sans capture de toucher.
    renderNavigation(shell) {
      const counts = counters(this.cards);
      const filtrees = applyFilters(this.cards, this.filters).length;
      const famillesActives = moteurFiltres.activeFamilies(this.filters).length +
        (this.filters.search ? 1 : 0);

      const utilitaire = h("div", "cm-rangee-utilitaire");
      const gauche = h("div", "cm-utilitaire-gauche");
      if (this.onglet !== "revision") {
        const filtresBtn = button("cm-pilule-verre cm-btn-filtres", "Filtres", () => {
          this.panneauFiltres = !this.panneauFiltres;
          this.render();
        }, "filtres");
        filtresBtn.setAttribute("aria-expanded", this.panneauFiltres ? "true" : "false");
        if (famillesActives > 0) {
          filtresBtn.appendChild(h("span", "cm-badge-compteur", String(famillesActives)));
        }
        gauche.appendChild(filtresBtn);
        const reset = button("cm-pilule-verre cm-btn-rond", "", () => {
          this.filters = emptyFilters();
          this.render();
        }, "reinitialiser");
        reset.setAttribute("aria-label", "Réinitialiser les filtres");
        reset.title = "Réinitialiser les filtres";
        gauche.appendChild(reset);
      }
      utilitaire.appendChild(gauche);

      const pilule = h("div", "cm-pilule-git-x");
      pilule.setAttribute("role", "group");
      pilule.setAttribute("aria-label", "Panneau Git et fermeture");
      const git = button("cm-pilule-btn", "", () => this.plugin.ouvrirPanneauDroitGit(), "git");
      git.setAttribute("aria-label", "Panneau de droite, onglet Git");
      git.title = "Panneau de droite, onglet Git";
      const separateur = h("span", "cm-pilule-separateur");
      separateur.setAttribute("aria-hidden", "true");
      const fermer = button("cm-pilule-btn", "", () => this.plugin.fermerCardMaker(), "x");
      fermer.setAttribute("aria-label", "Fermer Card Maker");
      fermer.title = "Fermer Card Maker";
      pilule.appendChild(git);
      pilule.appendChild(separateur);
      pilule.appendChild(fermer);
      utilitaire.appendChild(pilule);
      shell.appendChild(utilitaire);

      if (this.panneauFiltres && this.onglet !== "revision") {
        shell.appendChild(this.renderPanneauFiltres());
      }

      const nav = h("nav", "cm-dock-onglets");
      nav.setAttribute("aria-label", "Vues Card Maker");
      for (const onglet of ONGLETS) {
        const btn = h("button", "cm-onglet" + (this.onglet === onglet.key ? " cm-onglet-actif" : ""));
        btn.type = "button";
        btn.setAttribute("aria-pressed", this.onglet === onglet.key ? "true" : "false");
        const icone = h("span", "cm-onglet-icone");
        icone.innerHTML = IconesPartagees.svg(onglet.icon, 20);
        btn.appendChild(icone);
        btn.appendChild(h("span", "cm-onglet-label", onglet.label));
        if (onglet.key === "revision" && counts.aReviser > 0) {
          btn.appendChild(h("span", "cm-badge-compteur cm-badge-revision",
            String(counts.aReviser)));
        }
        if (onglet.key === "cartes" && famillesActives > 0) {
          btn.appendChild(h("span", "cm-badge-compteur", String(filtrees)));
        }
        btn.addEventListener("click", () => this.changerOnglet(onglet.key));
        nav.appendChild(btn);
      }
      shell.appendChild(nav);
    }

    changerOnglet(key) {
      this.scrollParOnglet[this.onglet] = this.contentEl.scrollTop;
      this.onglet = key;
      this.panneauFiltres = false;
      if (this.chromeInterface) this.chromeInterface.show();
      this.render();
      const scroll = this.scrollParOnglet[key] || 0;
      if (this.chromeInterface) this.chromeInterface.ignoreScroll(400);
      this.contentEl.scrollTop = scroll;
    }

    // -- Panneau filtres : chips multi-choix, compte resultant par
    // essai, recherche en tete, rechargement et export ici.
    renderPanneauFiltres() {
      const panneau = h("section", "cm-panneau-filtres");
      panneau.setAttribute("aria-label", "Filtres");
      const tete = h("div", "cm-panneau-tete");
      const rechercheWrap = h("div", "cm-recherche");
      const iconeRecherche = h("span", "cm-recherche-icone");
      iconeRecherche.innerHTML = IconesPartagees.svg("recherche", 18);
      rechercheWrap.appendChild(iconeRecherche);
      const recherche = h("input", "cm-recherche-input");
      recherche.type = "search";
      recherche.placeholder = "Nom, id, texte, tag, questions";
      recherche.value = this.filters.search;
      recherche.setAttribute("aria-label", "Recherche");
      recherche.addEventListener("input", () => {
        this.filters.search = recherche.value;
        this.majPanneauEtListe();
      });
      rechercheWrap.appendChild(recherche);
      tete.appendChild(rechercheWrap);
      const fermer = button("cm-btn-rond cm-btn-ghost", "", () => {
        this.panneauFiltres = false;
        this.render();
      }, "x");
      fermer.setAttribute("aria-label", "Fermer les filtres");
      tete.appendChild(fermer);
      panneau.appendChild(tete);

      const corps = h("div", "cm-panneau-corps");
      corps.id = "cm-panneau-corps";
      panneau.appendChild(corps);
      this.remplirPanneauCorps(corps);

      const pied = h("div", "cm-panneau-pied");
      pied.appendChild(button("cm-btn-panneau", "Réinitialiser", () => {
        this.filters = emptyFilters();
        this.render();
      }, "reinitialiser"));
      pied.appendChild(button("cm-btn-panneau", "Recharger", () => {
        this.panneauFiltres = false;
        this.reload(true);
      }, "recharger"));
      pied.appendChild(button("cm-btn-panneau", "Planche HTML", () => {
        this.plugin.exportSheet(this.filteredCards());
      }, "exporter"));
      panneau.appendChild(pied);
      return panneau;
    }

    remplirPanneauCorps(corps) {
      corps.innerHTML = "";
      const filtrees = applyFilters(this.cards, this.filters).length;
      corps.appendChild(h("div", "cm-panneau-compte",
        filtrees + " sur " + this.cards.length + " cartes"));

      const triSection = h("div", "cm-famille");
      triSection.appendChild(h("div", "cm-famille-label", "Tri des cartes"));
      const triChips = h("div", "cm-chips");
      for (const tri of TRIS) {
        const chip = h("button", "cm-chip" + (this.filters.tri === tri.value ? " cm-chip-actif" : ""));
        chip.type = "button";
        chip.textContent = tri.label;
        chip.setAttribute("aria-pressed", this.filters.tri === tri.value ? "true" : "false");
        chip.addEventListener("click", () => {
          this.filters.tri = tri.value;
          this.majPanneauEtListe();
        });
        triChips.appendChild(chip);
      }
      triSection.appendChild(triChips);
      corps.appendChild(triSection);

      for (const famille of FAMILLES_FILTRES) {
        const section = h("div", "cm-famille");
        section.appendChild(h("div", "cm-famille-label", famille.label));
        const chips = h("div", "cm-chips");
        const comptes = filterOptionCounts(this.cards, this.filters, famille.key);
        for (const valeur of filterOptions(this.cards, famille.key)) {
          const actif = (this.filters[famille.key] || []).includes(valeur);
          const compte = comptes[valeur];
          const chip = h("button", "cm-chip" + (actif ? " cm-chip-actif" : "") +
            (compte === 0 && !actif ? " cm-chip-zero" : ""));
          chip.type = "button";
          chip.setAttribute("aria-pressed", actif ? "true" : "false");
          const label = (famille.labels && famille.labels[valeur]) || valeur;
          chip.appendChild(h("span", "cm-chip-label", label));
          chip.appendChild(h("span", "cm-chip-compte", String(compte)));
          chip.addEventListener("click", () => {
            const tri = this.filters.tri;
            this.filters = moteurFiltres.toggle(this.filters, famille.key, valeur);
            this.filters.tri = tri;
            this.majPanneauEtListe();
          });
          chips.appendChild(chip);
        }
        section.appendChild(chips);
        corps.appendChild(section);
      }
    }

    // Le panneau reste ouvert et garde son scroll pendant qu'on
    // bascule des chips, la liste derriere se recalcule.
    majPanneauEtListe() {
      const scrollPanneau = this.contentEl.querySelector(".cm-panneau-corps");
      const position = scrollPanneau ? scrollPanneau.scrollTop : 0;
      const recherche = this.contentEl.querySelector(".cm-recherche-input");
      const focusRecherche = recherche && this.contentEl.ownerDocument.activeElement === recherche;
      const selection = focusRecherche ? recherche.selectionStart : null;
      const scrollListe = this.contentEl.scrollTop;
      this.render();
      const nouveauCorps = this.contentEl.querySelector(".cm-panneau-corps");
      if (nouveauCorps) nouveauCorps.scrollTop = position;
      if (this.chromeInterface) this.chromeInterface.ignoreScroll(400);
      this.contentEl.scrollTop = scrollListe;
      if (focusRecherche) {
        const nouvelle = this.contentEl.querySelector(".cm-recherche-input");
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

    // -- Vue Revision : file a_reviser puis questions, sans doublon.
    renderRevision(shell) {
      const counts = counters(this.cards);
      const file = fileRevision(this.cards);
      this.entete(shell, "Révision",
        counts.aReviser + " sur " + counts.total + " à réviser · " +
        counts.questions + " questions sur " + counts.avecQuestions + " cartes");
      const body = h("div", "cm-liste");
      if (this.cards.length === 0) {
        body.appendChild(h("div", "cm-empty",
          "Aucune carte dans le dossier « " + this.plugin.settings.cardsFolder +
          " ». Vérifiez le dossier dans les réglages."));
      } else if (file.length === 0) {
        body.appendChild(h("div", "cm-empty",
          "Rien à réviser : aucune carte à réviser, aucune question ouverte."));
      }
      file.forEach((card, index) => {
        const row = h("button", "cm-rangee" +
          (card.path === this.surlignePath ? " cm-rangee-surlignee" : ""));
        row.type = "button";
        row.dataset.path = card.path;
        const texte = h("span", "cm-rangee-texte");
        texte.appendChild(h("span", "cm-rangee-id", card.id || card.path));
        texte.appendChild(h("span", "cm-rangee-titre", card.nom || card.titre || ""));
        const meta = h("span", "cm-rangee-meta",
          [card.set, card.age !== "" && card.age != null ? "âge " + card.age : null]
            .filter(Boolean).join(" · "));
        texte.appendChild(meta);
        row.appendChild(texte);
        const pastilles = h("span", "cm-rangee-pastilles");
        pastilles.appendChild(pastilleStatut(card.statut));
        const questions = pastilleQuestions(card);
        if (questions) pastilles.appendChild(questions);
        pastilles.appendChild(h("span", "cm-rangee-position",
          (index + 1) + " sur " + file.length));
        row.appendChild(pastilles);
        row.addEventListener("click", () =>
          this.ouvrirFiche(card.path, { type: "file", liste: file.map((c) => c.path) }));
        body.appendChild(row);
      });
      shell.appendChild(body);
    }

    // -- Vue Cartes : grille 2 colonnes, emplacement face uniforme,
    // rendu paresseux, legende complete, au plus 2 pastilles.
    renderCartes(shell) {
      const filtrees = this.filteredCards();
      this.entete(shell, "Cartes",
        filtrees.length + " sur " + this.cards.length + " cartes");
      const body = h("div", "cm-liste");
      if (this.cards.length === 0) {
        body.appendChild(h("div", "cm-empty",
          "Aucune carte dans le dossier « " + this.plugin.settings.cardsFolder +
          " ». Vérifiez le dossier dans les réglages."));
      } else if (filtrees.length === 0) {
        body.appendChild(h("div", "cm-empty", "Aucune carte ne correspond aux filtres."));
      }
      const grid = h("div", "cm-grid");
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
          }, { root: this.contentEl, rootMargin: "600px" })
        : null;
      this.observateurFaces = observateur;
      for (const card of filtrees) {
        const item = h("button", "cm-grid-item" +
          (card.path === this.surlignePath ? " cm-rangee-surlignee" : ""));
        item.type = "button";
        item.dataset.path = card.path;
        item.setAttribute("aria-label", "Ouvrir " + (card.nom || card.id || card.path));
        const slot = h("span", "cm-face-slot");
        slot.dataset.path = card.path;
        slot.appendChild(h("span", "cm-face-placeholder", card.id || ""));
        item.appendChild(slot);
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
          this.ouvrirFiche(card.path, { type: "filtre", liste: filtrees.map((c) => c.path) }));
        grid.appendChild(item);
        if (observateur) observateur.observe(slot);
        else {
          slot.dataset.rendu = "1";
          slot.innerHTML = "";
          slot.appendChild(this.renderFace(card));
        }
      }
      body.appendChild(grid);
      shell.appendChild(body);
    }

    // -- Vue Sets : progression et repartition par set derive.
    renderSets(shell) {
      const sets = setsResume(this.cards);
      this.entete(shell, "Sets", sets.length + " sets · " + this.cards.length + " cartes");
      const body = h("div", "cm-liste");
      if (!sets.length) body.appendChild(h("div", "cm-empty", "Aucun set dans les cartes lues."));
      for (const set of sets) {
        const carte = h("button", "cm-set-carte");
        carte.type = "button";
        const tete = h("span", "cm-set-tete");
        tete.appendChild(h("span", "cm-set-nom", set.nom));
        tete.appendChild(h("span", "cm-set-compte",
          set.approuvees + " sur " + set.total + " approuvées"));
        carte.appendChild(tete);
        const barre = h("span", "cm-barre");
        const remplissage = h("span", "cm-barre-remplissage cm-barre-verte");
        remplissage.style.width = (set.total ? Math.round(100 * set.approuvees / set.total) : 0) + "%";
        barre.appendChild(remplissage);
        carte.appendChild(barre);
        const formes = Object.entries(set.formes)
          .sort((a, b) => Object.keys(FORMES_LABELS).indexOf(a[0]) -
            Object.keys(FORMES_LABELS).indexOf(b[0]))
          .map(([forme, n]) => (FORMES_LABELS[forme] || forme) + " " + n)
          .join(" · ");
        carte.appendChild(h("span", "cm-set-meta",
          formes + (set.questions ? " · " + set.questions + " questions" : "") +
          (set.aReviser ? " · " + set.aReviser + " à réviser" : "")));
        carte.addEventListener("click", () => this.poserFiltreEtAllerCartes("set", set.nom));
        body.appendChild(carte);
      }
      shell.appendChild(body);
    }

    // -- Vue Apercu : compteurs drill-down selon les filtres actifs.
    renderApercu(shell) {
      const filtrees = applyFilters(this.cards, this.filters);
      this.entete(shell, "Aperçu",
        filtrees.length + " sur " + this.cards.length + " cartes selon les filtres");
      const body = h("div", "cm-liste");
      const agregats = agregations(filtrees);
      const sections = [
        ["statut", "Statut"], ["forme", "Forme"], ["age", "Âge"],
        ["chantier", "Chantier"], ["caracteristique", "Caractéristique"],
        ["questions", "Questions"],
      ];
      for (const [key, label] of sections) {
        const famille = FAMILLES_FILTRES.find((f) => f.key === key);
        const section = h("section", "cm-apercu-section");
        section.appendChild(h("h3", "cm-section-title", label));
        for (const ligne of agregats[key]) {
          const row = h("button", "cm-apercu-rangee");
          row.type = "button";
          const nom = (famille.labels && famille.labels[ligne.valeur]) || ligne.valeur;
          row.appendChild(h("span", "cm-apercu-nom", nom));
          const barre = h("span", "cm-barre cm-apercu-barre");
          const remplissage = h("span", "cm-barre-remplissage cm-barre-orange");
          const proportion = ligne.denominateur
            ? Math.min(100, Math.round(100 * ligne.compte / ligne.denominateur)) : 0;
          remplissage.style.width = proportion + "%";
          barre.appendChild(remplissage);
          row.appendChild(barre);
          row.appendChild(h("span", "cm-apercu-compte",
            ligne.compte + " sur " + ligne.denominateur));
          row.addEventListener("click", () => this.poserFiltreEtAllerCartes(key, ligne.valeur));
          section.appendChild(row);
        }
        body.appendChild(section);
      }
      shell.appendChild(body);
    }

    // -- Fiche fixe : feuille pleine hauteur, segmenté toujours
    // visible, dock retire, barre d'actions au pouce.
    ouvrirFiche(path, contexte) {
      this.scrollParOnglet[this.onglet] = this.contentEl.scrollTop;
      this.selectedPath = path;
      this.contexte = contexte || { type: "filtre", liste: [path] };
      this.segment = "face";
      this.editing = false;
      this.brouillon = {};
      this.panneauFiltres = false;
      this.render();
    }

    fermerFiche() {
      const path = this.selectedPath;
      this.selectedPath = null;
      this.segment = "face";
      this.editing = false;
      this.brouillon = {};
      this.surlignePath = path;
      this.render();
      const scroll = this.scrollParOnglet[this.onglet] || 0;
      if (this.chromeInterface) {
        this.chromeInterface.show();
        this.chromeInterface.ignoreScroll(400);
      }
      this.contentEl.scrollTop = scroll;
      const win = this.contentEl.ownerDocument.defaultView;
      if (win) {
        win.setTimeout(() => {
          if (this.surlignePath === path) {
            this.surlignePath = null;
            const element = this.contentEl.querySelector(
              '[data-path="' + path + '"]');
            if (element) element.classList.remove("cm-rangee-surlignee");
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
      this.segment = "face";
      this.editing = false;
      this.brouillon = {};
      this.render();
      const scrollFiche = this.contentEl.querySelector(".cm-fiche-scroll");
      if (scrollFiche) scrollFiche.scrollTop = 0;
    }

    renderFiche(shell, card) {
      const fiche = h("section", "cm-fiche");
      fiche.setAttribute("aria-label", "Fiche " + (card.nom || card.id || ""));

      const tete = h("header", "cm-fiche-tete");
      const titres = h("div", "cm-fiche-titres");
      titres.appendChild(h("div", "cm-fiche-id", card.id || card.path));
      titres.appendChild(h("div", "cm-fiche-titre", card.nom || card.titre || ""));
      tete.appendChild(titres);
      tete.appendChild(pastilleStatut(card.statut));
      const fermer = button("cm-btn-rond cm-btn-ghost cm-fiche-x", "",
        () => this.fermerFiche(), "x");
      fermer.setAttribute("aria-label", "Retour à la liste");
      tete.appendChild(fermer);
      fiche.appendChild(tete);

      const segmente = h("div", "cm-segmente");
      segmente.setAttribute("role", "tablist");
      for (const segment of [
        { key: "face", label: "Face" },
        { key: "modifier", label: "Modifier" },
        { key: "questions", label: "Questions" },
      ]) {
        const btn = h("button", "cm-segment" +
          (this.segment === segment.key ? " cm-segment-actif" : ""));
        btn.type = "button";
        btn.setAttribute("role", "tab");
        btn.setAttribute("aria-selected", this.segment === segment.key ? "true" : "false");
        btn.appendChild(h("span", "", segment.label));
        if (segment.key === "questions" && card.questionsOuvertes.length > 0) {
          btn.appendChild(h("span", "cm-badge-compteur",
            String(card.questionsOuvertes.length)));
        }
        btn.addEventListener("click", () => {
          this.capturerBrouillon();
          this.segment = segment.key;
          this.editing = segment.key === "modifier";
          this.render();
        });
        segmente.appendChild(btn);
      }
      fiche.appendChild(segmente);

      const scroll = h("div", "cm-fiche-scroll");
      if (!this.plugin.settings.writeEnabled) {
        scroll.appendChild(h("div", "cm-banner",
          "Écriture désactivée dans les réglages. Le brouillon et le diff restent " +
          "possibles, rien ne sera écrit tant qu'elle n'est pas activée."));
      }
      if (this.segment === "face") this.renderSegmentFace(scroll, card);
      else if (this.segment === "modifier") scroll.appendChild(this.renderForm(card));
      else this.renderSegmentQuestions(scroll, card);
      fiche.appendChild(scroll);

      fiche.appendChild(this.renderBarreActions(card));
      shell.appendChild(fiche);
    }

    renderSegmentFace(scroll, card) {
      scroll.appendChild(this.renderFace(card));
      const meta = h("dl", "cm-meta");
      const ouiNon = (valeur) => valeur === undefined ? "" : valeur ? "oui" : "non";
      const lignes = [
        ["Statut", STATUT_LABELS[card.statut] || card.statut],
        ["Set", card.set],
        ["Forme", FORMES_LABELS[card.forme] || card.forme],
        ["Âge", card.age !== "" && card.age != null ? String(card.age) : ""],
        ["Chantiers", chantiersDerives(card).join(", ")],
        ["Caractéristique", caracteristiques(card).join(", ")],
        ["Points d'action", asText(card.points_action)],
        ["Coût", asText(card.cout)],
        ["Déblocage", card.deblocage],
        ["Choix de chantier", asArray(card.choix_chantier).map(asText).join(", ")],
        ["Chemin de projet", asArray(card.projet_chemin).map(asText).join(", ")],
        ["Type de département", asText(card.departement_type)],
        ["Intérêts", asArray(card.interets).map(asText).join(", ")],
        ["Traits", asArray(card.traits).map(asText).join(", ")],
        ["Passif", asText(card.passif)],
        ["Ovales", asText(card.ovales)],
        ["Persistant", ouiNon(card.persistant)],
        ["Obligatoire", ouiNon(card.obligatoire)],
        ["Badge creux", ouiNon(card.badge_creux)],
        ["Déblocage dans la boîte", ouiNon(card.deblocage_dans_boite)],
        ["Nombre de base", asText(card.nombre_base)],
        ["Déclencheuse", asText(card.declencheuse)],
        ["Fichier", card.path],
      ];
      for (const [label, valeur] of lignes) {
        if (!valeur) continue;
        meta.appendChild(h("dt", "", label));
        meta.appendChild(h("dd", "", valeur));
      }
      scroll.appendChild(meta);
    }

    renderSegmentQuestions(scroll, card) {
      if (!card.questionsOuvertes.length) {
        scroll.appendChild(h("div", "cm-empty", "Aucune question ouverte sur cette carte."));
        return;
      }
      const liste = h("ul", "cm-question-list");
      for (const question of card.questionsOuvertes) {
        const item = h("li", "cm-question-item");
        item.appendChild(h("span", "cm-question-texte", question.texte));
        if (question.attribution) {
          item.appendChild(h("span", "cm-attribution", question.attribution));
        }
        liste.appendChild(item);
      }
      scroll.appendChild(liste);
      scroll.appendChild(h("p", "cm-dialog-text",
        "Répondre se fait dans Modifier, avec attribution explicite."));
    }

    renderBarreActions(card) {
      const barre = h("div", "cm-barre-actions");
      const position = this.positionFiche();
      const precedente = button("cm-btn-nav", "", () => this.allerCarteRelative(-1), "precedent");
      precedente.setAttribute("aria-label", "Carte précédente");
      precedente.disabled = !position || position.index === 0;
      barre.appendChild(precedente);

      if (this.segment === "modifier") {
        barre.appendChild(button("cm-btn-action cm-btn-diff", "Voir le diff",
          () => this.submitForm(card), "check"));
      } else if (card.statut === "a_reviser") {
        barre.appendChild(button("cm-btn-action cm-btn-approuver", "Approuver",
          () => this.proposerStatut(card, "approuvee"), "check"));
      } else if (card.statut === "approuvee") {
        barre.appendChild(button("cm-btn-action cm-btn-a-reviser", "À réviser",
          () => this.proposerStatut(card, "a_reviser"), "revision"));
      } else {
        const neutre = button("cm-btn-action", STATUT_LABELS[card.statut] || "Statut",
          () => {}, "check");
        neutre.disabled = true;
        barre.appendChild(neutre);
      }

      const suivante = button("cm-btn-nav", "", () => this.allerCarteRelative(1), "suivant");
      suivante.setAttribute("aria-label", "Carte suivante");
      suivante.disabled = !position || position.index >= position.total - 1;
      barre.appendChild(suivante);

      if (position) {
        barre.appendChild(h("span", "cm-position",
          (position.index + 1) + " sur " + position.total));
      }
      return barre;
    }

    proposerStatut(card, statut) {
      const label = statut === "approuvee"
        ? "Approbation de " + (card.nom || card.id || card.path)
        : "Retour à réviser de " + (card.nom || card.id || card.path);
      this.proposeWrite(card, { statut }, label, statut === "approuvee");
    }

    // -- Formulaire Modifier : champs selon la forme seulement.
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
      input.addEventListener("input", () => { this.brouillon[field] = input.value; });
      return input;
    }

    champZone(field, valeur, rows) {
      const input = h("textarea", "cm-textarea");
      const brouillon = this.brouillon[field];
      input.value = brouillon !== undefined ? brouillon : valeur || "";
      input.rows = rows || 4;
      input.dataset.field = field;
      input.addEventListener("input", () => { this.brouillon[field] = input.value; });
      return input;
    }

    // Chips de formulaire, choix unique ou multiple, etat dans le
    // brouillon pour survivre aux changements de segment.
    champChips(field, options, valeurInitiale, multiple) {
      const wrap = h("div", "cm-chips cm-chips-formulaire");
      wrap.dataset.field = field;
      const courant = this.brouillon[field] !== undefined
        ? this.brouillon[field]
        : multiple ? asArray(valeurInitiale).map(asText) : asText(valeurInitiale);
      this.brouillon[field] = courant;
      for (const option of options) {
        const valeur = typeof option === "string" ? option : option.value;
        const label = typeof option === "string" ? option : option.label;
        const actif = multiple ? courant.includes(valeur) : courant === valeur;
        const chip = h("button", "cm-chip" + (actif ? " cm-chip-actif" : "") +
          (field === "statut" ? " cm-chip-statut-" + valeur : ""));
        chip.type = "button";
        chip.textContent = label;
        chip.dataset.valeur = valeur;
        chip.setAttribute("aria-pressed", actif ? "true" : "false");
        chip.addEventListener("click", () => {
          if (multiple) {
            const liste = this.brouillon[field].slice();
            const index = liste.indexOf(valeur);
            if (index === -1) liste.push(valeur);
            else liste.splice(index, 1);
            // Ordre fixe du vocabulaire, pas ordre de toucher.
            const ordre = options.map((o) => typeof o === "string" ? o : o.value);
            liste.sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));
            this.brouillon[field] = liste;
          } else {
            this.brouillon[field] = this.brouillon[field] === valeur && field === "age"
              ? "" : valeur;
          }
          this.render();
        });
        wrap.appendChild(chip);
      }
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
        this.render();
      });
      return row;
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
      form.appendChild(this.fieldRow("Déblocage",
        this.champTexte("deblocage", card.deblocage)));

      if (compagnie) {
        form.appendChild(this.fieldRow("Points d'action",
          this.champTexte("points_action", card.points_action, "number")));
        if (card.forme !== "departement") {
          form.appendChild(this.fieldRow("Choix de chantier",
            this.champChips("choix_chantier", CHANTIERS, card.choix_chantier, true)));
        }
        form.appendChild(this.fieldRow("Caractéristique",
          this.champChips("tag", CARACTERISTIQUES, caracteristiques(card), true)));
        form.appendChild(this.champBascule("persistant", "Persistant", card.persistant));
        form.appendChild(this.champBascule("obligatoire", "Obligatoire", card.obligatoire));
        form.appendChild(this.champBascule("badge_creux", "Badge creux", card.badge_creux));
      }
      if (card.forme === "projet") {
        form.appendChild(this.fieldRow("Chemin de projet, séparé par des virgules",
          this.champTexte("projet_chemin",
            asArray(card.projet_chemin).map(asText).join(", "))));
      }
      if (card.forme === "departement") {
        form.appendChild(this.fieldRow("Type de département",
          this.champChips("departement_type", CHANTIERS, card.departement_type, false)));
        form.appendChild(this.champBascule("deblocage_dans_boite",
          "Déblocage dans la boîte", card.deblocage_dans_boite));
      }
      if (card.forme === "employe") {
        form.appendChild(this.fieldRow("Coût", this.champTexte("cout", card.cout, "number")));
        form.appendChild(this.fieldRow("Intérêts",
          this.champChips("interets", CHANTIERS, card.interets, true)));
        form.appendChild(this.fieldRow("Traits, un par ligne",
          this.champZone("traits", asArray(card.traits).map(asText).join("\n"), 3)));
        form.appendChild(this.fieldRow("Passif",
          this.champChips("passif", ["ap", "ep", "activer", "bureau"], card.passif, false)));
        form.appendChild(this.fieldRow("Ovales",
          this.champTexte("ovales", card.ovales, "number")));
      }
      if (card.forme === "type") {
        const stats = card.stats_depart || {};
        for (const caracteristique of CARACTERISTIQUES) {
          form.appendChild(this.fieldRow("Stat de départ, " + caracteristique,
            this.champTexte("stats_depart." + caracteristique,
              stats[caracteristique], "number")));
        }
        const porte = card.porte || {};
        form.appendChild(this.fieldRow("Porte, caractéristique",
          this.champChips("porte.caracteristique", CARACTERISTIQUES,
            porte.caracteristique, false)));
        form.appendChild(this.fieldRow("Porte, minimum",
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
      form.appendChild(this.fieldRow("Saveur", this.champZone("saveur", card.saveur, 3)));

      if (card.questionsOuvertes.length > 0) {
        const box = h("section", "cm-answer");
        box.appendChild(h("h4", "cm-section-title", "Répondre à une question ouverte"));
        const select = h("select", "cm-input");
        select.dataset.field = "reponse_question";
        const none = h("option", "", "Choisir une question");
        none.value = "";
        select.appendChild(none);
        for (const question of card.questionsOuvertes) {
          const option = h("option", "", question.texte);
          option.value = question.texte;
          option.selected = this.brouillon.reponse_question === question.texte;
          select.appendChild(option);
        }
        select.addEventListener("change", () => {
          this.brouillon.reponse_question = select.value;
        });
        box.appendChild(this.fieldRow("Question", select));
        box.appendChild(this.fieldRow("Réponse", this.champZone("reponse_texte", "", 3)));
        box.appendChild(this.fieldRow(
          "Attribution explicite, ajoutée dans Décisions",
          this.champTexte("reponse_attribution", "")));
        const closeRow = h("label", "cm-check");
        const closeBox = h("input");
        closeBox.type = "checkbox";
        closeBox.dataset.field = "reponse_fermer";
        closeBox.checked = Boolean(this.brouillon.reponse_fermer);
        closeBox.addEventListener("change", () => {
          this.brouillon.reponse_fermer = closeBox.checked;
        });
        closeRow.appendChild(closeBox);
        closeRow.appendChild(h("span", "",
          "Fermer cette question avec cette réponse, sinon elle reste ouverte"));
        box.appendChild(closeRow);
        form.appendChild(box);
      }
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

    submitForm(card) {
      this.capturerBrouillon();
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
        if (b.age !== actuel && b.age !== "") edits.age = b.age;
      }
      texte("deblocage", card.deblocage);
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
      bascule("badge_creux", card.badge_creux);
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
      const reponseTexte = asText(b.reponse_texte);
      if (reponseTexte) {
        const question = asText(b.reponse_question);
        const attribution = asText(b.reponse_attribution);
        if (!question) {
          new Notice("Choisissez la question à laquelle cette réponse se rattache.");
          return;
        }
        if (!attribution) {
          new Notice("Attribution explicite requise pour ajouter une réponse.");
          return;
        }
        edits.reponse = {
          question, texte: reponseTexte, attribution,
          fermer: Boolean(b.reponse_fermer),
        };
      }
      if (Object.keys(edits).length === 0) {
        new Notice("Aucun changement à écrire.");
        return;
      }
      this.proposeWrite(card, edits,
        "Modification de " + (card.nom || card.id || card.path), false);
    }

    // Diff et confirmation dans le meme dialogue : depuis la file,
    // approuver prend trois touchers, rangée, Approuver, Écrire.
    proposeWrite(card, edits, label, approbation) {
      let newContent;
      try {
        newContent = buildUpdatedContent(card, edits);
      } catch (error) {
        new Notice("Card Maker : " + (error && error.message));
        return;
      }
      if (newContent === card.rawContent) {
        new Notice("Aucun changement à écrire.");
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
      };
      this.render();
    }

    renderDiffConfirm(shell) {
      const pending = this.pendingWrite;
      const overlay = h("div", "cm-overlay");
      const dialog = h("div", "cm-dialog cm-dialog-wide");
      dialog.setAttribute("role", "dialog");
      dialog.setAttribute("aria-modal", "true");
      dialog.appendChild(h("h3", "cm-section-title", pending.label));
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
      dialog.appendChild(h("p", "cm-dialog-text",
        "Vérifiez le diff avant écriture dans " + pending.path + "."));
      const diff = h("div", "cm-diff");
      for (const row of diffLines(pending.baseContent, pending.newContent)) {
        const sign = row.type === "add" ? "+ " : row.type === "del" ? "- " : "  ";
        diff.appendChild(h("div", "cm-diff-line cm-diff-" + row.type, sign + row.text));
      }
      dialog.appendChild(diff);
      if (!this.plugin.settings.writeEnabled) {
        dialog.appendChild(h("p", "cm-banner",
          "Écriture désactivée dans les réglages : le bouton Écrire reste " +
          "désactivé tant qu'elle n'est pas activée."));
      }
      const actions = h("div", "cm-dialog-actions");
      actions.appendChild(button("", "Annuler", () => {
        this.pendingWrite = null;
        this.render();
      }));
      const confirm = button("cm-btn-approuver", "Écrire", () => this.confirmWrite());
      confirm.disabled = !this.plugin.settings.writeEnabled;
      if (confirm.disabled) {
        confirm.title = "Écriture désactivée dans les réglages";
        confirm.setAttribute("aria-label", "Écrire, désactivé, écriture désactivée dans les réglages");
      }
      actions.appendChild(confirm);
      dialog.appendChild(actions);
      overlay.appendChild(dialog);
      shell.appendChild(overlay);
    }

    async confirmWrite() {
      const pending = this.pendingWrite;
      if (!pending) return;
      if (!this.plugin.settings.writeEnabled) {
        new Notice("Écriture désactivée dans les réglages Card Maker.");
        return;
      }
      const file = this.app.vault.getAbstractFileByPath(pending.path);
      if (!file) {
        this.conflict = {
          path: pending.path,
          draftContent: pending.newContent,
          message: "Le fichier n'existe plus dans le vault. Brouillon conservé ci-dessous.",
        };
        this.plugin.drafts[pending.path] = pending;
        this.pendingWrite = null;
        this.render();
        return;
      }
      const current = await this.app.vault.read(file);
      const currentHash = await sha256Hex(current);
      const baseHash = pending.baseHash || (await sha256Hex(pending.baseContent));
      if (currentHash !== baseHash) {
        this.conflict = {
          path: pending.path,
          draftContent: pending.newContent,
          message:
            "Le fichier a changé depuis sa lecture, empreinte différente. " +
            "Rien n'a été écrit. Votre brouillon est conservé ci-dessous.",
        };
        this.plugin.drafts[pending.path] = pending;
        this.pendingWrite = null;
        this.render();
        return;
      }
      await this.app.vault.modify(file, pending.newContent);
      delete this.plugin.drafts[pending.path];
      this.pendingWrite = null;
      this.editing = false;
      this.brouillon = {};
      new Notice("Écrit dans " + pending.path + ".");
      // Compteurs recalcules dans la meme session, avancement
      // automatique a la suivante en mode file.
      const position = this.positionFiche();
      const enFile = this.contexte && this.contexte.type === "file";
      await this.reload(true);
      if (enFile && position && position.index + 1 < position.total) {
        this.selectedPath = this.contexte.liste[position.index + 1];
        this.segment = "face";
        this.render();
      } else if (enFile) {
        this.fermerFiche();
      } else {
        this.segment = "face";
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
      actions.appendChild(button("", "Copier le brouillon", async () => {
        try {
          await navigator.clipboard.writeText(this.conflict.draftContent);
          new Notice("Brouillon copié.");
        } catch (error) {
          draft.select();
          new Notice("Sélectionnez puis copiez le brouillon manuellement.");
        }
      }));
      actions.appendChild(button("cm-btn-approuver", "Recharger la carte", async () => {
        this.conflict = null;
        this.editing = false;
        await this.reload(true);
      }));
      dialog.appendChild(actions);
      overlay.appendChild(dialog);
      shell.appendChild(overlay);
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
        .setDesc("Dossier du vault qui contient les notes .md des cartes, sous-dossiers compris.")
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
        .setDesc(
          "Dossier du vault qui contient assets.json, les polices et les " +
            "logos de design. Sans manifeste, le rendu générique de repli " +
            "est conservé."
        )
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
        .setDesc(
          "Désactivée par défaut. Quand elle est activée, approbations et modifications " +
            "écrivent dans les notes apres diff et confirmation, avec contrôle d'empreinte."
        )
        .addToggle((toggle) =>
          toggle.setValue(this.plugin.settings.writeEnabled).onChange(async (value) => {
            this.plugin.settings.writeEnabled = value;
            await this.plugin.saveSettings();
            this.plugin.refreshViews();
          })
        );

      new Setting(containerEl)
        .setName("Quitter et panneau Git")
        .setDesc(
          "Deux commandes a ajouter a la barre de navigation native, " +
            "Reglages, Interface, Navigation, Ajouter une commande : " +
            "Fermer Card Maker, qui ferme proprement la vue et restaure " +
            "les boutons natifs, et Panneau de droite, onglet Git. Elles " +
            "sont aussi dans le menu Plus d'options de la vue. Git et X " +
            "ont en plus leur pilule visible dans le dock bas."
        );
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
        name: "Exporter la planche HTML des cartes filtrées",
        callback: async () => {
          const view = this.activeView();
          const cards = view ? view.filteredCards() : await this.loadCards();
          await this.exportSheet(cards);
        },
      });
      this.addCommand({
        id: "recharger-assets",
        name: "Recharger les assets de design",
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
          if (view && (view.editing || view.pendingWrite || view.conflict)) return;
          if (file && this.isCardPath(file.path)) refresh();
        })
      );
      this.registerEvent(this.app.workspace.on("active-leaf-change",
        () => this.majChrome()));
      this.registerEvent(this.app.workspace.on("layout-change", () => {
        for (const feuille of
            this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
          if (feuille.view && feuille.view.appliquerGeometrie) {
            feuille.view.appliquerGeometrie();
          }
        }
        this.majChrome();
      }));
      this.restaurerNavigationNative();
      this.app.workspace.onLayoutReady(() => this.majChrome());
    }

    onunload() {
      if (this.assetsTimer) clearTimeout(this.assetsTimer);
      this.retirerPolicesAssets();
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
      };
    }

    async saveSettings() {
      await this.saveData(this.settings);
    }

    isCardPath(path) {
      const folder = String(this.settings.cardsFolder || "Cartes").replace(/^\/+|\/+$/g, "");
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
        const view = leaf.view;
        if (view && !view.editing && !view.pendingWrite && !view.conflict) {
          view.reload(true);
        }
      }
    }

    // Re-rendu seul, sans relire les notes : apres un chargement
    // d'assets, polices et logos s'appliquent sans redemarrage.
    renderViews() {
      for (const leaf of this.app.workspace.getLeavesOfType(VIEW_TYPE)) {
        const view = leaf.view;
        if (view && !view.editing && !view.pendingWrite && !view.conflict) {
          view.render();
        }
      }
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

    retirerPolicesAssets() {
      const doc = this.documentPrincipal();
      if (doc && doc.fonts && typeof doc.fonts.delete === "function") {
        for (const face of this.assetFontFaces) {
          try { doc.fonts.delete(face); } catch (error) { /* deja retiree. */ }
        }
      }
      this.assetFontFaces = [];
      if (this.assetFontStyleEl) {
        try { this.assetFontStyleEl.remove(); } catch (error) { /* parti. */ }
        this.assetFontStyleEl = null;
      }
    }

    // Charge le bundle d'assets du dossier regle : polices au document,
    // icones au moteur si Core.setAssets existe (feature-detection,
    // aucun crash sinon). Repli propre et Notice unique par session
    // si le manifeste est absent ou illisible a l'ouverture de la vue.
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
      this.retirerPolicesAssets();
      let fontsLoaded = 0;
      if (bundle.fonts.length) {
        const doc = this.documentPrincipal();
        const win = doc && doc.defaultView;
        const applied = await applyAssetFonts(bundle.fonts, {
          document: doc,
          FontFace: win && win.FontFace,
        });
        if (seq !== this.assetsLoadSeq) {
          // Chargement supplante pendant l'application des polices :
          // retirer ce qui vient d'etre ajoute, l'autre chargement
          // fait foi.
          this.assetFontFaces = applied.faces;
          this.assetFontStyleEl = applied.styleEl;
          this.retirerPolicesAssets();
          return this.assetsState;
        }
        fontsLoaded = applied.loaded;
        this.assetFontFaces = applied.faces;
        this.assetFontStyleEl = applied.styleEl;
        bundle.errors.push.apply(bundle.errors, applied.errors);
        if (fontsLoaded < bundle.fonts.length &&
            bundle.status === "ok") {
          bundle.status = "partial";
        }
      }
      bundle.fontCount = fontsLoaded;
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
        // Icones lues mais moteur sans setAssets : polices quand meme
        // appliquees, logos generiques conserves, etat signale.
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
        if (feuille.view && feuille.view.selectedPath) return true;
      }
      return false;
    }

    majChrome() {
      const actif = this.vueActiveEstCardMaker();
      const doc = this.documentPrincipal();
      if (doc && doc.body) doc.body.classList.toggle(CLASSE_ACTIF, actif);
      if (actif) this.chromeNatif().hide();
      else if (this.chromeNatifInstance) this.chromeNatifInstance.restore();
    }

    chromeNatif() {
      if (!this.chromeNatifInstance) {
        this.chromeNatifInstance = ChromeNatifPartage.createNativeChrome({
          app: this.app,
          getDocument: () => this.documentPrincipal(),
          isActive: () => this.vueActiveEstCardMaker(),
          isSheetOpen: () => this.ficheOuverte(),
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
        .setTitle("Recharger les cartes")
        .setIcon("refresh-cw")
        .onClick(() => {
          const view = this.activeView();
          if (view) view.reload(true);
        }));
      menu.addItem((item) => item
        .setTitle("Exporter la planche HTML des cartes filtrées")
        .setIcon("download")
        .onClick(async () => {
          const view = this.activeView();
          const cards = view ? view.filteredCards() : await this.loadCards();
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
      const doc = this.documentPrincipal();
      if (doc && doc.body) doc.body.classList.remove(CLASSE_ACTIF);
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
        new Notice("Aucune carte à exporter avec les filtres actuels.");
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
  diffLines,
  sha256Hex,
  buildSheetHtml,
  chantiersDerives,
  fileRevision,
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
};
