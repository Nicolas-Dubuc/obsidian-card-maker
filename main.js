"use strict";
/* Card Maker. Modules partages, moteur de rendu et interface,
   un seul fichier pour BRAT, genere par build.py depuis src/. */
/*
 * Module partage obsidian-mobile-commun : icones SVG inline.
 * Une seule famille : viewBox 0 0 24 24, fill none, stroke
 * currentColor, trait 2, bouts et jointures arrondis. La couleur
 * vient du bouton, jamais codee dans l'icone. Copie vendoree,
 * voir src/shared/VERSION et le script de synchronisation.
 */
const IconesPartagees = (() => {
  const PATHS = {
    apercu:
      '<path d="M4 20V10"/><path d="M10 20V4"/><path d="M16 20v-7"/>' +
      '<path d="M22 20H2"/>',
    cartes:
      '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
    sets:
      '<rect x="3" y="7" width="13" height="13" rx="2"/>' +
      '<path d="M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2"/>',
    revision:
      '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>',
    filtres: '<path d="M4 5h16l-6 7v5l-4 2v-7z"/>',
    // Arc antihoraire ouvert aux trois quarts, pointe detachee de la
    // base : le modele de reinitialisation retenu dans l'explorateur.
    reinitialiser:
      '<path d="M19.5 9.5A8 8 0 1 0 20 13"/>' +
      '<path d="M20.5 3.5v5h-5"/>',
    git:
      '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/>' +
      '<circle cx="18" cy="8" r="3"/>' +
      '<path d="M6 9v6M18 11c0 4-5 3-8 5"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    precedent: '<path d="M15 5l-7 7 7 7"/>',
    suivant: '<path d="M9 5l7 7-7 7"/>',
    retour: '<path d="M19 12H5"/><path d="M11 18l-6-6 6-6"/>',
    recherche: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    recharger:
      '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><path d="M21 3v6h-6"/>',
    exporter:
      '<path d="M12 3v12"/><path d="M6 11l6 6 6-6"/><path d="M4 21h16"/>',
    modifier: '<path d="M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5z"/>',
    check: '<path d="M4 12.5l5 5L20 6.5"/>',
    question:
      '<path d="M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.8.3-.9 1-.9 1.7"/>' +
      '<circle cx="12" cy="17.5" r="0.5" fill="currentColor"/>',
    face: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 8h6M9 12h6"/>',
  };

  function svg(name, taille) {
    const t = taille || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + t + '" height="' + t +
      '" fill="none" stroke="currentColor" stroke-width="2" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      (PATHS[name] || "") + "</svg>"
    );
  }

  return { PATHS, svg };
})();


/*
 * Module partage obsidian-mobile-commun : moteur de filtres a chips.
 * Multi-choix OU dans une famille, ET entre familles, recherche
 * sans accents ni casse. Le compte affiche sur un chip egale le
 * compte resultant si on bascule ce chip, les autres familles et
 * la recherche gardees : c'est la regle prouvee dans l'explorateur
 * de lectures, testee famille par famille.
 *
 * Une famille : { key, label, values(item) -> [valeurs], options }
 * options est la liste ordonnee des valeurs proposees, ou une
 * fonction (items) -> liste. Les valeurs sont des chaines.
 * Copie vendoree, voir src/shared/VERSION.
 */
const FiltresPartages = (() => {
  function sansAccents(texte) {
    return String(texte == null ? "" : texte)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .trim();
  }

  function createEngine(familles, texteRecherche) {
    const parCle = {};
    for (const famille of familles) parCle[famille.key] = famille;

    function empty(search) {
      const filtres = { search: search || "" };
      for (const famille of familles) filtres[famille.key] = [];
      return filtres;
    }

    function normaliser(filtres) {
      const f = empty(filtres && filtres.search);
      for (const famille of familles) {
        const brut = filtres && filtres[famille.key];
        if (Array.isArray(brut)) f[famille.key] = brut.map(String);
        else if (brut) f[famille.key] = [String(brut)];
      }
      return f;
    }

    function options(items, key) {
      const famille = parCle[key];
      if (!famille) return [];
      if (typeof famille.options === "function") return famille.options(items);
      if (Array.isArray(famille.options)) return famille.options.slice();
      const vues = new Set();
      for (const item of items) {
        for (const valeur of famille.values(item) || []) vues.add(String(valeur));
      }
      return Array.from(vues).sort((a, b) => a.localeCompare(b, "fr"));
    }

    function apply(items, filtres) {
      const f = normaliser(filtres);
      const aiguille = sansAccents(f.search);
      return items.filter((item) => {
        for (const famille of familles) {
          const choisies = f[famille.key];
          if (!choisies.length) continue;
          const valeurs = (famille.values(item) || []).map(String);
          if (!choisies.some((choix) => valeurs.includes(choix))) return false;
        }
        if (aiguille && texteRecherche) {
          const foin = sansAccents(texteRecherche(item));
          const mots = aiguille.split(/\s+/).filter(Boolean);
          if (!mots.every((mot) => foin.includes(mot))) return false;
        }
        return true;
      });
    }

    // Bascule un chip : ajoute la valeur si absente, la retire si
    // presente. Renvoie un nouvel objet filtres, sans muter l'entree.
    function toggle(filtres, key, valeur) {
      const f = normaliser(filtres);
      const v = String(valeur);
      const liste = f[key] || [];
      f[key] = liste.includes(v)
        ? liste.filter((x) => x !== v)
        : liste.concat([v]);
      return f;
    }

    // Pour chaque option d'une famille, le nombre d'items obtenus si
    // on bascule ce chip. Compte affiche egale compte resultant,
    // multi-choix inclus.
    function counts(items, filtres, key) {
      const resultat = {};
      for (const valeur of options(items, key)) {
        resultat[valeur] = apply(items, toggle(filtres, key, valeur)).length;
      }
      return resultat;
    }

    function activeFamilies(filtres) {
      const f = normaliser(filtres);
      return familles.filter((famille) => f[famille.key].length > 0)
        .map((famille) => famille.key);
    }

    function isActive(filtres) {
      const f = normaliser(filtres);
      return Boolean(sansAccents(f.search)) || activeFamilies(f).length > 0;
    }

    return { familles, empty, normaliser, options, apply, toggle, counts,
      activeFamilies, isActive, sansAccents };
  }

  return { createEngine, sansAccents };
})();


/*
 * Module partage obsidian-mobile-commun : chrome natif Obsidian
 * 1.16 et chrome d'interface au pouce.
 *
 * Fait de plateforme : Obsidian 1.16 rend ses boutons natifs hors
 * webview, le CSS du plugin ne peut ni les masquer ni les
 * restyler. La seule route est l'interne non documente
 * mobileNavbar.hideNavigation, en meilleur effort seulement :
 * feature-detection, deux frames d'attente, verification par la
 * classe is-hidden-nav, reprises bornees 250, 600, 1200 ms,
 * plafond anti-boucle, restauration des que la vue n'est plus
 * active. Aucun controle essentiel ne depend du masquage.
 *
 * Le gestionnaire de chrome d'interface couvre le tap dans le vide
 * qui bascule dock et rangee utilitaire, et le defilement qui les
 * masque en fondu. Cartes, boutons, champs, panneaux et fiche ne
 * declenchent jamais le basculement.
 *
 * Parametres : tout ce qui est propre au plugin arrive en options,
 * aucun identifiant de plugin n'est code ici. Copie vendoree, voir
 * src/shared/VERSION.
 */
const ChromeNatifPartage = (() => {
  function createNativeChrome(options) {
    const app = options.app;
    const getDocument = options.getDocument;
    const isActive = options.isActive;
    const isSheetOpen = options.isSheetOpen || (() => false);
    let observer = null;
    let timers = [];
    let generation = 0;
    let hiddenByUs = false;
    let revealedByUser = false;
    let attempts = [];

    function doc() {
      return getDocument() || null;
    }
    function win() {
      const d = doc();
      return (d && d.defaultView) || null;
    }
    function isHidden() {
      const d = doc();
      return Boolean(d && d.body && d.body.classList.contains("is-hidden-nav"));
    }
    function hasNativeChrome() {
      const d = doc();
      return Boolean(d && d.body && d.body.classList.contains("has-native-chrome"));
    }

    function cancelScheduled() {
      generation += 1;
      const w = win();
      for (const timer of timers) if (w) w.clearTimeout(timer);
      timers = [];
    }

    function schedule(delay, attempt) {
      const gen = generation;
      const w = win();
      if (!w) return;
      const timer = w.setTimeout(() => {
        timers = timers.filter((t) => t !== timer);
        if (gen !== generation) return;
        execute(attempt || 0);
      }, Math.max(0, delay || 0));
      timers.push(timer);
    }

    // Deux frames avant hideNavigation : appeler pendant le toucher
    // ou le changement de classe peut etre ignore par Obsidian.
    function scheduleTwoFrames(attempt) {
      const gen = generation;
      const w = win();
      const go = () => {
        if (gen !== generation) return;
        execute(attempt || 0);
      };
      if (w && typeof w.requestAnimationFrame === "function") {
        w.requestAnimationFrame(() => w.requestAnimationFrame(go));
      } else {
        schedule(32, attempt);
      }
    }

    // Interruptions a ne pas combattre : modale, menu, tiroir
    // lateral, clavier ouvert hors fiche.
    function interruption() {
      const d = doc();
      if (d && d.querySelector &&
          d.querySelector(".modal-container, .menu, .workspace-drawer.is-open")) {
        return true;
      }
      const w = win();
      const vv = w && w.visualViewport;
      const keyboard = Boolean(vv && w.innerHeight && w.innerHeight - vv.height > 120);
      return keyboard && !isSheetOpen();
    }

    function execute(attempt) {
      if (!isActive() || !hasNativeChrome()) return;
      if (isHidden()) {
        hiddenByUs = true;
        revealedByUser = false;
        return;
      }
      if (interruption()) {
        schedule(700, attempt);
        return;
      }
      const now = Date.now();
      attempts = attempts.filter((x) => now - x < 10000);
      if (attempts.length >= 12) {
        schedule(Math.max(250, 10000 - (now - attempts[0])), 0);
        return;
      }
      const navbar = app && app.mobileNavbar;
      if (!navbar || typeof navbar.hideNavigation !== "function") return;
      attempts.push(now);
      try {
        navbar.hideNavigation();
      } catch (e) { /* API interne absente ou changee. */ }
      const gen = generation;
      const w = win();
      if (!w) return;
      const timer = w.setTimeout(() => {
        timers = timers.filter((t) => t !== timer);
        if (gen !== generation || !isActive()) return;
        if (isHidden()) {
          hiddenByUs = true;
          revealedByUser = false;
        } else {
          const delays = [250, 600, 1200];
          if (attempt < delays.length) schedule(delays[attempt], attempt + 1);
        }
      }, 180);
      timers.push(timer);
    }

    function installObserver() {
      if (observer) return;
      const d = doc();
      const w = win();
      if (!d || !d.body || !w || typeof w.MutationObserver !== "function") return;
      observer = new w.MutationObserver(() => {
        if (!isActive()) return;
        if (isHidden()) {
          hiddenByUs = true;
          revealedByUser = false;
          cancelScheduled();
        } else if (hiddenByUs || revealedByUser) {
          // Tap qui revele les boutons Obsidian : remasquer apres
          // deux frames, reprises bornees.
          revealedByUser = true;
          scheduleTwoFrames(0);
        }
      });
      observer.observe(d.body, { attributes: true, attributeFilter: ["class"] });
    }

    function hide() {
      installObserver();
      if (!isActive() || !hasNativeChrome()) return;
      if (isHidden()) {
        hiddenByUs = true;
        revealedByUser = false;
        cancelScheduled();
        return;
      }
      scheduleTwoFrames(0);
    }

    function restore() {
      cancelScheduled();
      attempts = [];
      revealedByUser = false;
      if (!hiddenByUs && !isHidden()) return;
      hiddenByUs = false;
      const navbar = app && app.mobileNavbar;
      try {
        if (navbar && typeof navbar.restoreNavigation === "function") {
          navbar.restoreNavigation();
        }
      } catch (e) { /* API interne absente ou changee. */ }
    }

    function destroy() {
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      restore();
    }

    return { hide, restore, destroy, isHidden };
  }

  /*
   * Chrome d'interface : tap vide bascule, defilement masque.
   * options : root (element qui defile), shell() -> element portant
   * la classe de masquage, hiddenClass, interactiveSelector,
   * isSheetOpen(), onChange(visible).
   */
  function createInterfaceChrome(options) {
    const root = options.root;
    const hiddenClass = options.hiddenClass || "chrome-masque";
    const interactive = options.interactiveSelector ||
      "button, a, input, select, textarea, label, [role='button']";
    let visible = true;
    let lastScrollTop = 0;
    let ignoreScrollUntil = 0;

    function apply() {
      const shell = options.shell && options.shell();
      if (shell) shell.classList.toggle(hiddenClass, !visible);
      if (options.onChange) options.onChange(visible);
    }
    function show() {
      if (!visible) { visible = true; apply(); }
    }
    function hide() {
      if (visible) { visible = false; apply(); }
    }
    function toggle() {
      visible = !visible;
      apply();
    }
    function isVisible() { return visible; }
    // Restauration de position apres retour de fiche : ne pas lire
    // ce saut comme un defilement de l'utilisateur.
    function ignoreScroll(ms) {
      ignoreScrollUntil = Date.now() + (ms || 400);
      lastScrollTop = root.scrollTop;
    }

    function onClick(event) {
      if (options.isSheetOpen && options.isSheetOpen()) return;
      const target = event.target;
      if (target && target.closest && target.closest(interactive)) return;
      if (options.isPanelOpen && options.isPanelOpen()) {
        if (options.onTapOutsidePanel) options.onTapOutsidePanel();
        return;
      }
      toggle();
    }
    function onScroll() {
      const top = root.scrollTop;
      const delta = top - lastScrollTop;
      lastScrollTop = top;
      if (Date.now() < ignoreScrollUntil) return;
      if (options.isSheetOpen && options.isSheetOpen()) return;
      if (Math.abs(delta) > 4) hide();
    }

    root.addEventListener("click", onClick);
    root.addEventListener("scroll", onScroll, { passive: true });
    apply();

    function destroy() {
      root.removeEventListener("click", onClick);
      root.removeEventListener("scroll", onScroll);
    }
    return { show, hide, toggle, isVisible, ignoreScroll, apply, destroy };
  }

  return { createNativeChrome, createInterfaceChrome };
})();


const Core = (() => {
/*
 * Card Maker, moteur de rendu autonome.
 *
 * Note .md vers manifeste de sens, arbre de boîtes sémantique en
 * millimètres (avec pixels à 300 dpi), puis SVG. La face est pure :
 * aucun statut, aucun compteur, aucun bouton, aucun libellé
 * d'interface ne doit y apparaître. L'approbation et l'édition
 * vivent hors face, dans le plugin.
 *
 * Aucune dépendance, aucun accès fichier, aucun texte de carte codé
 * en dur : tout le contenu vient de la note passée en entrée.
 *
 * Mesure du texte sans canvas : table de largeurs par caractère
 * (unités par cadratin, mesurées sur les polices de référence du
 * générateur d'impression, styles r, m, sb, b, db, i et dvb).
 * Le crénage entre paires de caractères vient d'une table mesurée
 * sur les mêmes polices, comme le générateur d'impression le fait
 * en mesurant la chaîne entière.
 * Conséquence connue : une ligne limite peut basculer d'un mot
 * par rapport au générateur d'impression. Les lignes retenues sont
 * stockées dans tree.lines et tout débordement part en warning,
 * jamais en troncature silencieuse.
 */

var PX_MM = 300.0 / 25.4;
/* mm arrondi au pixel, comme le générateur d'impression : les
   positions et les largeurs de colonne tombent sur les mêmes
   pixels que l'oracle, ce qui décide les wraps limites. Les
   boîtes mm dérivées des pixels s'écartent donc d'au plus
   0,05 mm de la valeur nominale. */
function mm(v) { return Math.round(Number(v) * PX_MM); }
function pxToMm(v) { return Math.round((Number(v) / PX_MM) * 10000) / 10000; }
function mmBox(x, y, w, h) {
  return [r4(x), r4(y), r4(w), r4(h)];
}
function r4(v) { return Math.round(Number(v) * 10000) / 10000; }
function pxBox(x, y, w, h) {
  return mmBox(pxToMm(x), pxToMm(y), pxToMm(w), pxToMm(h));
}

/* Dimensions oracle à 300 dpi, arrondies au pixel. */
var W_COMP = Math.round(63.0 * PX_MM), H_COMP = Math.round(88.0 * PX_MM);
var W_EMP = Math.round(88.0 * PX_MM), H_EMP = Math.round(44.0 * PX_MM);
var W_TYPE = Math.round(88.0 * PX_MM), H_TYPE = Math.round(63.0 * PX_MM);

var CREAM = "#f7ebcf", WHITE = "#ffffff", INK = "#2b2118", BODY = "#1f1812";
var MUTED = "#6b5f4f", FLAVOR = "#4f3525", BROWN = "#5d4634", RED = "#7f0000";
var GREEN_D = "#2e9e4f", RULE = "#d9d2bd";
var GREEN_SEGMENT = "#70ad47";
var POSTIT_PINK = "#FB9A99", POSTIT_FOLD = "#ef8a8a", JIRA_GREY = "#f4f5f7";

var CHANTIERS = ["Projets", "Offre", "Demande", "RH", "IT", "Finances"];
var CHANTIER_COLORS = {
  "RH": "#FB9A99", "IT": "#CAB2D6", "Offre": "#A6CEE3",
  "Projets": "#FDBF6F", "Finances": "#FFFF99", "Demande": "#B2DF8A",
  "Neutre": "#FFFFFF"
};
var FORMES = ["evenement", "projet", "departement", "employe", "type"];
var CARAC_NAMES = ["Social", "Environnemental", "Gouvernance",
  "Légal", "Criminel", "Performance"];
var CARAC_COLORS = {
  "Social": "#c96f4a", "Environnemental": "#4a7c59",
  "Gouvernance": "#3d5a80", "Légal": "#7b5ea7",
  "Criminel": "#8d0801", "Performance": "#b58900"
};
var TAILLES_MM = {
  evenement: [63.0, 88.0], projet: [63.0, 88.0],
  departement: [63.0, 88.0], employe: [88.0, 44.0], type: [88.0, 63.0]
};

/* ------------------------------------------------------------------ */
/* Mesure du texte : largeurs par caractère, unités par cadratin.     */
/* ------------------------------------------------------------------ */
var WIDTH_CHARS = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!\"#$%&'()*+,-./:;<=>?@[\\]^_`{|}~àâäéèêëîïôöùûüçÿæœÀÂÄÉÈÊËÎÏÔÖÙÛÜÇÆŒ«»’‘“”\u2013≥−·•€°§‰†\u2014º× ";
var WIDTHS = {"r": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 561, 615, 480, 615, 564, 344, 615, 618, 258, 258, 534, 258, 935, 618, 605, 615, 615, 413, 479, 361, 618, 508, 786, 529, 510, 470, 639, 650, 632, 730, 556, 519, 728, 741, 339, 273, 619, 524, 907, 760, 781, 605, 781, 622, 549, 556, 731, 600, 930, 586, 566, 572, 269, 408, 646, 572, 831, 732, 225, 300, 300, 551, 572, 268, 322, 268, 372, 268, 268, 572, 572, 572, 434, 899, 329, 372, 329, 572, 444, 281, 380, 551, 380, 572, 561, 561, 561, 564, 564, 564, 564, 258, 258, 605, 605, 618, 618, 618, 480, 510, 864, 946, 639, 639, 639, 556, 556, 556, 556, 339, 339, 781, 781, 731, 731, 731, 632, 881, 928, 509, 509, 175, 175, 359, 359, 500, 600, 600, 268, 376, 572, 428, 513, 1177, 512, 1000, 376, 572, 260], "sb": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 588, 626, 501, 626, 581, 371, 626, 642, 287, 287, 588, 287, 964, 642, 614, 626, 626, 439, 490, 406, 642, 546, 830, 560, 547, 481, 671, 664, 635, 736, 558, 538, 726, 756, 370, 309, 647, 550, 929, 793, 790, 619, 790, 646, 550, 570, 747, 631, 953, 636, 602, 576, 280, 448, 646, 572, 875, 743, 251, 324, 324, 547, 572, 279, 322, 279, 398, 279, 279, 572, 572, 572, 461, 898, 330, 398, 330, 572, 423, 331, 389, 551, 389, 572, 588, 588, 588, 581, 581, 581, 581, 287, 287, 614, 614, 642, 642, 642, 501, 547, 897, 966, 671, 671, 671, 558, 558, 558, 558, 370, 370, 790, 790, 747, 747, 747, 635, 925, 956, 575, 575, 201, 201, 413, 413, 500, 600, 600, 279, 376, 572, 428, 496, 1242, 514, 1000, 383, 572, 260], "b": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 604, 633, 514, 633, 591, 387, 633, 657, 305, 305, 620, 305, 982, 657, 619, 633, 633, 454, 497, 434, 657, 569, 856, 578, 569, 488, 690, 672, 637, 740, 560, 549, 724, 765, 389, 331, 664, 565, 943, 813, 796, 628, 796, 660, 551, 579, 756, 650, 967, 667, 624, 579, 286, 472, 646, 572, 901, 750, 266, 339, 339, 545, 572, 285, 322, 285, 413, 285, 285, 572, 572, 572, 477, 897, 331, 413, 331, 572, 411, 362, 394, 551, 394, 572, 604, 604, 604, 591, 591, 591, 591, 305, 305, 619, 619, 657, 657, 657, 514, 569, 917, 978, 690, 690, 690, 560, 560, 560, 560, 389, 389, 796, 796, 756, 756, 756, 637, 952, 973, 615, 615, 217, 217, 445, 445, 500, 600, 600, 285, 376, 572, 428, 486, 1281, 516, 1000, 388, 572, 260], "db": [544, 544, 544, 544, 544, 544, 544, 544, 544, 544, 577, 600, 495, 600, 568, 376, 600, 624, 296, 296, 601, 296, 931, 624, 590, 600, 600, 434, 477, 420, 624, 555, 829, 568, 554, 468, 665, 633, 604, 693, 521, 512, 688, 721, 389, 321, 635, 539, 899, 775, 749, 593, 748, 628, 529, 550, 711, 632, 943, 653, 605, 559, 272, 467, 615, 544, 869, 728, 262, 328, 328, 508, 536, 270, 301, 270, 402, 270, 270, 535, 535, 535, 461, 843, 309, 402, 309, 516, 428, 371, 389, 498, 389, 536, 577, 577, 577, 568, 568, 568, 568, 296, 296, 590, 590, 624, 624, 624, 495, 554, 871, 920, 665, 665, 665, 521, 521, 521, 521, 389, 389, 749, 749, 711, 711, 711, 604, 892, 907, 609, 609, 219, 219, 443, 443, 471, 555, 555, 285, 362, 545, 400, 463, 1234, 484, 941, 366, 534, 244], "i": [551, 551, 551, 551, 551, 551, 551, 551, 551, 551, 568, 579, 453, 579, 499, 318, 579, 579, 258, 258, 495, 258, 875, 579, 563, 579, 579, 398, 432, 332, 579, 467, 723, 483, 467, 445, 562, 600, 587, 667, 514, 477, 678, 680, 324, 273, 562, 478, 841, 707, 721, 567, 721, 573, 505, 501, 677, 552, 856, 527, 509, 531, 261, 392, 646, 551, 799, 673, 220, 290, 290, 551, 572, 256, 313, 256, 356, 256, 256, 572, 572, 572, 430, 848, 290, 356, 290, 572, 395, 278, 350, 551, 350, 572, 568, 568, 568, 499, 499, 499, 499, 258, 258, 563, 563, 579, 579, 579, 453, 467, 820, 866, 562, 562, 562, 514, 514, 514, 514, 324, 324, 721, 721, 677, 677, 677, 587, 824, 859, 477, 477, 174, 174, 358, 358, 480, 600, 600, 256, 376, 551, 428, 486, 1126, 470, 960, 339, 572, 260], "m": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 574, 620, 490, 620, 572, 357, 620, 630, 272, 272, 559, 272, 949, 630, 609, 620, 620, 425, 484, 383, 630, 526, 807, 543, 527, 475, 654, 656, 633, 733, 557, 528, 727, 748, 354, 290, 632, 536, 918, 776, 785, 612, 785, 633, 550, 563, 738, 615, 941, 610, 583, 574, 274, 427, 646, 572, 852, 737, 237, 312, 312, 549, 572, 273, 322, 273, 384, 273, 273, 572, 572, 572, 447, 898, 330, 384, 330, 572, 434, 305, 384, 551, 384, 572, 574, 574, 574, 572, 572, 572, 572, 272, 272, 609, 609, 630, 630, 630, 490, 527, 880, 955, 654, 654, 654, 557, 557, 557, 557, 354, 354, 785, 785, 738, 738, 738, 633, 902, 941, 540, 540, 187, 187, 384, 384, 500, 600, 600, 273, 376, 572, 428, 505, 1208, 513, 1000, 380, 572, 260], "dvb": [696, 696, 696, 696, 696, 696, 696, 696, 696, 696, 675, 716, 593, 716, 678, 435, 716, 712, 343, 343, 665, 343, 1042, 712, 687, 716, 716, 493, 595, 478, 712, 652, 924, 645, 652, 582, 774, 762, 734, 830, 683, 683, 821, 837, 372, 372, 775, 637, 995, 837, 850, 733, 850, 770, 720, 682, 812, 774, 1103, 771, 724, 725, 456, 521, 838, 696, 1002, 872, 306, 457, 457, 523, 838, 380, 415, 380, 365, 400, 400, 838, 838, 838, 580, 1000, 457, 365, 457, 838, 500, 500, 712, 365, 712, 838, 675, 675, 675, 678, 678, 678, 678, 343, 343, 687, 687, 712, 712, 712, 593, 652, 1048, 1094, 774, 774, 774, 683, 683, 683, 683, 372, 372, 850, 850, 812, 812, 812, 734, 1085, 1167, 646, 646, 380, 380, 657, 657, 500, 838, 838, 380, 639, 696, 500, 500, 1440, 500, 1000, 564, 838, 348]};
var WIDTH_INDEX = {};
for (var wi = 0; wi < WIDTH_CHARS.length; wi++) {
  WIDTH_INDEX[WIDTH_CHARS[wi]] = wi;
}
/* Crenage par paires, unites par cadratin, groupe par valeur :
   chaque chaine est une suite de paires de caracteres. Table du
   style r pour les styles Noto, table dvb pour DejaVu. Mesure sur
   les polices de reference, comme les largeurs ci-dessus. */
var KERN_GROUPED = {"r": {"-160": "r,r.", "-130": "P,P.", "-80": "\"Æ'ÆL\"L'L’L”TaTâTäTæY«»Y‘Æ’Æ“Æ”Æ", "-70": "\"A\"À\"Â\"Ä'A'À'Â'Ä,T.TA\"A'ATA’A”TATcTdTeTgToTqTÀTÂTÄTàTçTèTéTêTëTôTöTœÀ\"À'ÀTÀ’À”Â\"Â'ÂTÂ’Â”Ä\"Ä'ÄTÄ’Ä”‘A‘À‘Â‘Ä’A’À’Â’Ä“A“À“Â“Ä”A”À”Â”Ä", "-60": "\"c\"d\"e\"o\"q\"à\"ç\"è\"é\"ê\"ë\"ô\"ö\"œ&T'c'd'e'o'q'à'ç'è'é'ê'ë'ô'ö'œ,V,W,Y.V.W.YAYF,F.T,T.TsT«Y,Y.YAYÀYÂYÄ»TÀYÂYÄY‘c‘d‘e‘o‘q‘à‘ç‘è‘é‘ê‘ë‘ô‘ö‘œ’c’d’e’o’q’à’ç’è’é’ê’ë’ô’ö’œ“c“d“e“o“q“à“ç“è“é“ê“ë“ô“ö“œ”c”d”e”o”q”à”ç”è”é”ê”ë”ô”ö”œ", "-50": ",C,G,O,Q,Ç,Ô,Ö,Œ.C.G.O.Q.Ç.Ô.Ö.ŒPAPÀPÂPÄTmTnTpTrTuTùTûTüV,V.W,W.YaYcYdYeYgYoYqYàYâYäYæYçYèYéYêYëYôYöYœ", "-40": "\"a\"â\"ä\"æ'a'â'ä'æ-TAVAWD,D.O,O.Q,Q.T-TzT\u2013T\u2014VAVÀVÂVÄWAWÀWÂWÄYsv,v.w,w.y,y.ÀVÀWÂVÂWÄVÄWÔ,Ô.Ö,Ö.ÿ,ÿ.\u2013T\u2014T‘a‘â‘ä‘æ’a’â’ä’æ“a“â“ä“æ”a”â”ä”æ", "-30": "\"g\"m\"n\"p\"r\"s\"u\"ù\"û\"ü&Y'g'm'n'p'r's'u'ù'û'üDTLYOTPÆQTT»V«W«Y&YmYnYpYrYuY»YùYûYü«T«Y»V»WÔTÖT‘g‘m‘n‘p‘r‘s‘u‘ù‘û‘ü’g’m’n’p’r’s’u’ù’û’ü“g“m“n“p“r“s“u“ù“û“ü”g”m”n”p”r”s”u”ù”û”ü", "-20": "&V&W,U,Ù,Û,Ü.U.Ù.Û.ÜACAGAOAQAÇAÔAÖAŒCCCGCOCQC«CÇCÔCÖCŒDADXDÀDÂDÄFAFÀFÂFÄKCKGKOKQK«KÇKÔKÖKŒLCLGLOLQLTLVLWLÇLÔLÖLŒOAOXOÀOÂOÄPXP«QAQXQÀQÂQÄT&TCTGTOTQTvTwTxTyTÇTÔTÖTÿTŒU,U.VaVcVdVeVoVqVàVâVäVæVçVèVéVêVëVôVöVœWaWcWdWeWoWqWàWâWäWæWçWèWéWêWëWôWöWœXCXGXOXQX«XÇXÔXÖXŒYCYGYOYQYzYÇYÔYÖYŒZ«bvbwbxbybÿevewexeyeÿf,f.ovowoxoyoÿpvpwpxpypÿrarcrdrerorqràrârärærçrèrérêrërôrörœxcxdxexoxqxàxçxèxéxêxëxôxöxœ»XÀCÀGÀOÀQÀÇÀÔÀÖÀŒÂCÂGÂOÂQÂÇÂÔÂÖÂŒÄCÄGÄOÄQÄÇÄÔÄÖÄŒÇCÇGÇOÇQÇ«ÇÇÇÔÇÖÇŒÔAÔXÔÀÔÂÔÄÖAÖXÖÀÖÂÖÄÙ,Ù.Û,Û.Ü,Ü.ævæwæxæyæÿèvèwèxèyèÿévéwéxéyéÿêvêwêxêyêÿëvëwëxëyëÿôvôwôxôyôÿövöwöxöyöÿœvœwœxœyœÿ", "-10": "B,B.DVDWDYDZLULÙLÛLÜOVOWOYOZP&PZQVQWQYQZR«UAUÀUÂUÄVCVGVOVQVgVmVnVpVrVsVuV»VÇVÔVÖVùVûVüVŒWCWGWOWQWgWmWnWpWrWsWuW»WÇWÔWÖWùWûWüWŒZCZGZOZQZÇZÔZÖZŒa\"a'a’a”b\"b'bzb’b”e\"e'eze’e”h\"h'h’h”m\"m'm’m”n\"n'n’n”o\"o'ozo’o”p\"p'pzp’p”rg«V«WÔVÔWÔYÔZÖVÖWÖYÖZÙAÙÀÙÂÙÄÛAÛÀÛÂÛÄÜAÜÀÜÂÜÄà\"à'à’à”â\"â'â’â”ä\"ä'ä’ä”æ\"æ'æzæ’æ”è\"è'èzè’è”é\"é'ézé’é”ê\"ê'êzê’ê”ë\"ë'ëzë’ë”ô\"ô'ôzô’ô”ö\"ö'özö’ö”œ\"œ'œzœ’œ”", "10": "\"Y'Y‘Y’Y“Y”Y", "20": "\"T\"V\"W'T'V'WF)F?F]F}T?TTV?W?Y?c\"c'c’c”t\"t't’t”v?w?y?ÿ?‘T‘V‘W’T’V’W“T“V“W”T”V”W", "40": "(j[jf)f]f}r\"r'r’r”v\"v'v’v”w\"w'w’w”y\"y'y’y”{jÿ\"ÿ'ÿ’ÿ”", "50": "AJÀJÂJÄJî)î]î}ï)ï]ï}", "60": "EJf\"f'f’f”ÆJÈJÉJÊJËJŒJ", "90": "(J[J{J", "95": "_J"}, "dvb": {"-240": "L”", "-230": "L’", "-184": "P,P.", "-166": "LTY,Y.", "-161": "F,", "-156": "LY", "-152": "T.", "-147": "-T-YF.T-Y-r,“Æ", "-143": "T,r.", "-138": "LV", "-133": "TcTeToTsTçTé", "-129": "TaV,V.‘Æ“A“À“Â“Ä", "-119": "TyTÿ", "-115": "FAFÀFÂFÄ‘A‘À‘Â‘Ä", "-110": "TrTuTw", "-104": "TèTêTë", "-96": "AYTæYAYÀYÂYÄÀYÂYÄY", "-95": "TùTûTü", "-94": "TôTö", "-92": "A’A”PAPÀPÂPÄYaYeYoYàYâYäYæYèYéYêYëYôYöYœy.À’À”Â’Â”Ä’Ä”ÿ.", "-87": "K-Y:Y;", "-82": "-XW,W.X-v,v.", "-80": "TàTâTä", "-78": "ATLWTATÀTÂTÄTœy,ÀTÂTÄTÿ,", "-73": "-VDYV-YuYùYûYü", "-68": "AVLyLÿVAVÀVÂVÄÀVÂVÄV", "-64": "FrKyKÿw,w.", "-60": "ff", "-59": "FaFàFâFäFæ", "-55": "BWBYF:F;FyFÿRYT:T;VaVeVoVàVâVäVæVèVéVêVëVôVöVœf,f.", "-50": "FuFùFûFüKŒ", "-45": "-WAWKCKOKÇKÔKÖRTRyRÿSSV:V;W-WAWÀWÂWÄYŒÀWÂWÄW‘J“J", "-41": "BVFeFoFèFéFêFëFôFöFœ", "-37": "fifl", "-36": "AvAyAÿLOLULÔLÖLÙLÛLÜLŒOXOYVuVùVûVüWaWeWoWàWâWäWæWèWéWêWëWôWöWœXCXOXÇXÔXÖXŒYCYOYÇYÔYÖÀvÀyÀÿÂvÂyÂÿÄvÄyÄÿÔXÔYÖXÖY", "-31": "AUAÙAÛAÜF-UAUÀUÂUÄW:W;ayaÿÀUÀÙÀÛÀÜÂUÂÙÂÛÂÜÄUÄÙÄÛÄÜÙAÙÀÙÂÙÄÛAÛÀÛÂÛÄÜAÜÀÜÂÜÄàyàÿâyâÿäyäÿ", "-27": "OAOVOÀOÂOÄPaPàPâPäPæXeXèXéXêXëkekokèkékêkëkôkökœÔAÔVÔÀÔÂÔÄÖAÖVÖÀÖÂÖÄ", "-22": "GYO,O.Ô,Ô.Ö,Ö.", "-18": "GTKUKeKoKuKÙKÛKÜKèKéKêKëKôKöKùKûKüKœP-PsVOViVÔVÖVŒWrZ-f-Æ-", "19": "A,A.A:A;CSD-F’O-PyPÿP”Q-R,R.r”À,À.À:À;Â,Â.Â:Â;Ä,Ä.Ä:Ä;ÇSÔ-Ö-‘V“Y", "23": "C-TTÇ-", "28": "P’", "37": "C’C”Ç’Ç”‘Y", "42": "f”r’", "69": "f’"}};
var KERN = {};
Object.keys(KERN_GROUPED).forEach(function (style) {
  var table = {};
  Object.keys(KERN_GROUPED[style]).forEach(function (val) {
    var pairs = KERN_GROUPED[style][val];
    for (var i = 0; i + 1 < pairs.length; i += 2) {
      table[pairs[i] + pairs[i + 1]] = Number(val);
    }
  });
  KERN[style] = table;
});
function textWidth(text, style, size) {
  var table = WIDTHS[style] || WIDTHS.r;
  var fallback = table[WIDTH_INDEX["n"]] || 560;
  var sum = 0;
  var s = String(text == null ? "" : text);
  for (var i = 0; i < s.length; i++) {
    var idx = WIDTH_INDEX[s[i]];
    sum += idx === undefined ? fallback : table[idx];
  }
  var kern = KERN[style] || KERN.r;
  for (var j = 0; j + 1 < s.length; j++) {
    sum += kern[s[j] + s[j + 1]] || 0;
  }
  return (sum / 1000) * size;
}

/* ------------------------------------------------------------------ */
/* Frontmatter YAML, sous-ensemble du schéma des notes de cartes :    */
/* scalaires, booléens, nombres, null, chaînes quotées, listes        */
/* inline, listes bloc, objets imbriqués, listes d'objets.            */
/* ------------------------------------------------------------------ */
function splitInline(s) {
  var out = [], cur = "", quote = null, depth = 0;
  for (var i = 0; i < s.length; i++) {
    var c = s[i];
    if (quote) {
      cur += c;
      if (c === quote && s[i - 1] !== "\\") quote = null;
    } else if (c === '"' || c === "'") { quote = c; cur += c; }
    else if (c === "[" || c === "{") { depth++; cur += c; }
    else if (c === "]" || c === "}") { depth--; cur += c; }
    else if (c === "," && depth === 0) { out.push(cur); cur = ""; }
    else cur += c;
  }
  if (cur.trim() !== "" || out.length) out.push(cur);
  return out;
}

function parseScalar(raw) {
  var s = String(raw).trim();
  if (s === "") return null;
  if (s[0] === "[" && s[s.length - 1] === "]") {
    var inner = s.slice(1, -1).trim();
    if (!inner) return [];
    return splitInline(inner).map(parseScalar);
  }
  if (s[0] === "{" && s[s.length - 1] === "}") {
    var obj = {}, parts = splitInline(s.slice(1, -1).trim());
    parts.forEach(function (p) {
      var m = p.match(/^\s*([^:]+?)\s*:\s*([\s\S]*)$/);
      if (m) obj[unquoteKey(m[1])] = parseScalar(m[2]);
    });
    return obj;
  }
  if (s[0] === '"' && s[s.length - 1] === '"' && s.length >= 2) {
    try { return JSON.parse(s); } catch (e) { return s.slice(1, -1); }
  }
  if (s[0] === "'" && s[s.length - 1] === "'" && s.length >= 2) {
    return s.slice(1, -1).replace(/''/g, "'");
  }
  if (s === "true" || s === "True") return true;
  if (s === "false" || s === "False") return false;
  if (s === "null" || s === "Null" || s === "~") return null;
  if (/^-?\d+$/.test(s)) return parseInt(s, 10);
  if (/^-?\d+\.\d+$/.test(s)) return parseFloat(s);
  return s;
}
function unquoteKey(k) {
  var s = String(k).trim();
  if ((s[0] === '"' || s[0] === "'") && s[s.length - 1] === s[0]) {
    return String(parseScalar(s));
  }
  return s;
}

function nextBlockIndent(lines, i, parentIndent) {
  /* Une liste bloc peut vivre au même niveau que sa clé parente. */
  var j = i;
  while (j < lines.length && lines[j].trim() === "") j++;
  if (j < lines.length && /^\s*-($|\s)/.test(lines[j])) {
    return parentIndent;
  }
  return parentIndent + 1;
}

function parseYamlBlock(lines, start, indent) {
  var i = start;
  function skipBlank() {
    while (i < lines.length &&
           (lines[i].trim() === "" || lines[i].trim()[0] === "#")) i++;
  }
  skipBlank();
  if (i >= lines.length) return [null, i];
  var firstIndent = lines[i].match(/^ */)[0].length;
  if (firstIndent < indent) return [null, i];
  var isList = /^\s*-\s/.test(lines[i]) || /^\s*-\s*$/.test(lines[i]);
  if (isList) {
    var list = [];
    while (i < lines.length) {
      skipBlank();
      if (i >= lines.length) break;
      var ind = lines[i].match(/^ */)[0].length;
      if (ind !== firstIndent || !/^\s*-(\s|$)/.test(lines[i])) break;
      var rest = lines[i].slice(ind + 1).replace(/^ /, "");
      var restIndent = ind + 2;
      var kv = rest.match(/^([^:\s][^:]*?):(\s+([\s\S]*))?$/);
      if (kv && rest[0] !== '"' && rest[0] !== "'" && rest[0] !== "[") {
        /* Élément objet : première clé sur la ligne du tiret. */
        var obj = {};
        var firstVal = kv[3] === undefined ? "" : kv[3];
        i++;
        if (firstVal.trim() === "") {
          var sub = parseYamlBlock(lines, i, nextBlockIndent(lines, i, restIndent));
          obj[unquoteKey(kv[1])] = sub[0]; i = sub[1];
        } else {
          obj[unquoteKey(kv[1])] = parseScalar(firstVal);
        }
        while (i < lines.length) {
          skipBlank();
          if (i >= lines.length) break;
          var ind2 = lines[i].match(/^ */)[0].length;
          if (ind2 < restIndent) break;
          var m2 = lines[i].slice(ind2).match(/^([^:]+?):(\s+([\s\S]*))?$/);
          if (!m2) break;
          i++;
          var v2 = m2[3] === undefined ? "" : m2[3];
          if (v2.trim() === "") {
            var sub2 = parseYamlBlock(lines, i, nextBlockIndent(lines, i, ind2));
            obj[unquoteKey(m2[1])] = sub2[0]; i = sub2[1];
          } else {
            obj[unquoteKey(m2[1])] = parseScalar(v2);
          }
        }
        list.push(obj);
      } else if (rest.trim() === "") {
        i++;
        var sub3 = parseYamlBlock(lines, i, ind + 1);
        list.push(sub3[0]); i = sub3[1];
      } else {
        list.push(parseScalar(rest));
        i++;
      }
    }
    return [list, i];
  }
  var map = {};
  while (i < lines.length) {
    skipBlank();
    if (i >= lines.length) break;
    var ind3 = lines[i].match(/^ */)[0].length;
    if (ind3 !== firstIndent) break;
    var m = lines[i].slice(ind3).match(/^([^:]+?):(\s+([\s\S]*))?$/);
    if (!m) break;
    i++;
    var val = m[3] === undefined ? "" : m[3];
    if (val.trim() === "") {
      var sub4 = parseYamlBlock(lines, i, nextBlockIndent(lines, i, ind3));
      map[unquoteKey(m[1])] = sub4[0] === null ? null : sub4[0];
      i = sub4[1];
    } else {
      map[unquoteKey(m[1])] = parseScalar(val);
    }
  }
  return [map, i];
}

function parseNote(text) {
  var src = String(text == null ? "" : text).replace(/\r\n/g, "\n");
  if (src.indexOf("---\n") !== 0) {
    throw new Error("frontmatter absent");
  }
  var end = src.indexOf("\n---\n", 4);
  var fmText, body;
  if (end === -1) {
    if (src.slice(-4) === "\n---") {
      fmText = src.slice(4, -4); body = "";
    } else {
      throw new Error("frontmatter non fermé");
    }
  } else {
    fmText = src.slice(4, end);
    body = src.slice(end + 5);
  }
  var parsed = parseYamlBlock(fmText.split("\n"), 0, 0);
  var card = parsed[0] && typeof parsed[0] === "object" ? parsed[0] : {};
  var sections = {}, current = null, buf = [];
  body.split("\n").forEach(function (line) {
    var m = line.match(/^##\s+(.+?)\s*$/);
    if (m) {
      if (current !== null) sections[current] = buf.join("\n").trim();
      current = m[1]; buf = [];
    } else if (current !== null) {
      buf.push(line);
    }
  });
  if (current !== null) sections[current] = buf.join("\n").trim();
  card._texte = sections["Texte de la carte"] || "";
  card._saveur = sections["Saveur"] || "";
  card._sections = sections;
  card.texte = card._texte;
  card.saveur = card._saveur;
  card.sections = sections;
  return card;
}

/* ------------------------------------------------------------------ */
/* Déblocage, questions ouvertes, manifeste de sens.                  */
/* ------------------------------------------------------------------ */
function parseDeblocage(value) {
  var branches = [];
  String(value == null ? "" : value).split(" ou ").forEach(function (part) {
    part = part.trim();
    if (!part) return;
    var m = part.match(/^(.*\S)\s+(\d+)$/);
    if (m) branches.push([m[1].trim(), parseInt(m[2], 10)]);
  });
  return branches;
}

function openQuestions(card) {
  var raw = (card._sections || {})["Questions ouvertes"] || "";
  var out = [];
  raw.split(/^###\s+/m).slice(1).forEach(function (block) {
    var title = block.split("\n")[0].trim();
    if (/Statut\s*:\s*ouverte/.test(block)) out.push(title);
  });
  return out;
}

function buildManifest(card) {
  var branches = parseDeblocage(card.deblocage);
  var stats = card.stats_depart || {};
  var presentes = {};
  CARAC_NAMES.forEach(function (k) {
    if (Object.prototype.hasOwnProperty.call(stats, k)) {
      presentes[k] = stats[k];
    }
  });
  var face = {
    id: card.id == null ? null : card.id,
    forme: card.forme == null ? null : card.forme,
    nom: card.nom == null ? null : card.nom,
    valeur: card.points_action == null ? null : card.points_action,
    cout: card.cout == null ? null : card.cout,
    choix_chantier: (card.choix_chantier || []).slice(),
    departement_type: card.departement_type == null
      ? null : card.departement_type,
    projet_chemin: (card.projet_chemin || []).slice(),
    interets: (card.interets || []).slice(),
    traits: (card.traits || []).slice(),
    passif: card.passif == null ? null : card.passif,
    ovales: card.ovales == null ? null : card.ovales,
    tag: card.tag == null ? null : card.tag,
    persistant: !!card.persistant,
    obligatoire: !!card.obligatoire,
    badge_creux: !!card.badge_creux,
    deblocage: String(card.deblocage == null ? "" : card.deblocage),
    branches_deblocage: branches.map(function (b) { return [b[0], b[1]]; }),
    deblocage_dans_boite: !!card.deblocage_dans_boite,
    niveaux_ouverts: card.niveaux_ouverts || [],
    maturation: !!card.maturation,
    texte: card._texte || "",
    saveur: card._saveur || "",
    stats_presentes: presentes,
    stats_absentes: card.forme === "type"
      ? CARAC_NAMES.filter(function (k) {
          return !Object.prototype.hasOwnProperty.call(stats, k);
        })
      : [],
    porte: card.porte == null ? null : card.porte,
    piste: card.piste == null ? null : card.piste,
    nombre_base: card.nombre_base == null ? null : card.nombre_base,
    condition_non_affichee: card.condition_non_affichee == null
      ? null : card.condition_non_affichee,
    exception_nommee: card.exception_nommee == null
      ? null : card.exception_nommee
  };
  return {
    face: face,
    hors_face: {
      statut: card.statut == null ? null : card.statut,
      questions_ouvertes: openQuestions(card),
      decisions: (card._sections || {})["Décisions"] || ""
    },
    regles_face: {
      aucun_statut: true,
      aucun_compteur_questions: true,
      aucun_bouton: true,
      aucun_mot_obligatoire: true,
      aucun_libelle_interface: true
    }
  };
}

/* ------------------------------------------------------------------ */
/* Texte riche : jetons [logo X], [icône éclair], [picto employé],    */
/* [barre horizontale], glyphes spéciaux.                             */
/* ------------------------------------------------------------------ */
var SPECIAL_GLYPHS = "≥−";
function richParas(text) {
  var paras = [];
  String(text || "").split("\n").forEach(function (para) {
    if (para.trim() === "[barre horizontale]") { paras.push("BARRE"); return; }
    if (!para.trim()) { paras.push([]); return; }
    var s = para
      .replace(/\[icône éclair\]/g, " \u0001E\u0001 ")
      .replace(/\[picto employé\]/g, " \u0001P\u0001 ")
      .replace(/\[logo ([^\]]+)\]/g, " \u0001L:$1\u0001 ");
    var toks = [];
    s.split(/\s+/).filter(Boolean).forEach(function (w) {
      if (w[0] === "\u0001" && w[w.length - 1] === "\u0001") {
        var inner = w.slice(1, -1);
        if (inner === "E") toks.push(["eclair", null]);
        else if (inner === "P") toks.push(["employe", null]);
        else if (inner.indexOf("L:") === 0) toks.push(["logo", inner.slice(2)]);
        return;
      }
      var buf = "";
      for (var i = 0; i < w.length; i++) {
        if (SPECIAL_GLYPHS.indexOf(w[i]) !== -1) {
          if (buf) { toks.push(["txt", buf]); buf = ""; }
          toks.push(["glyph", w[i]]);
        } else buf += w[i];
      }
      if (buf) toks.push(["txt", buf]);
    });
    var merged = [];
    toks.forEach(function (tok) {
      if (tok[0] === "txt" &&
          ["$.", "$,", "$;", "$", "$)"].indexOf(tok[1]) !== -1 &&
          merged.length && merged[merged.length - 1][0] === "txt") {
        merged[merged.length - 1] =
          ["txt", merged[merged.length - 1][1] + " " + tok[1]];
      } else merged.push(tok);
    });
    paras.push(merged);
  });
  return paras;
}

function tokWidth(tok, style, size, lineH) {
  if (tok[0] === "txt") return textWidth(tok[1], style, size);
  if (tok[0] === "glyph") return textWidth(tok[1], "dvb", size);
  return lineH;
}

function richLayout(paras, style, size, lineH, maxW) {
  var spaceW = textWidth(" ", style, size);
  var lines = [];
  paras.forEach(function (para) {
    if (para === "BARRE") { lines.push("BARRE"); return; }
    if (!para.length) { lines.push("BLANK"); return; }
    var cur = [], cx = 0, prevIcon = false;
    para.forEach(function (tok) {
      var w = tokWidth(tok, style, size, lineH);
      if (cur.length && cx + w > maxW) {
        lines.push(cur); cur = []; cx = 0; prevIcon = false;
      }
      if (tok[0] === "txt" && /^[.,;:!?)]+$/.test(tok[1]) && prevIcon) {
        cx -= spaceW;
      }
      cur.push([tok, cx]);
      var adv = w + spaceW;
      if (tok[0] === "logo" || tok[0] === "eclair" || tok[0] === "employe") {
        adv -= 6;
      }
      cx += adv;
      prevIcon = tok[0] === "logo" || tok[0] === "eclair" ||
        tok[0] === "employe";
    });
    if (cur.length) lines.push(cur);
  });
  return lines;
}

function wrapText(text, style, size, maxW) {
  var lines = [], cur = "";
  String(text || "").split(/\s+/).filter(Boolean).forEach(function (w) {
    var t = (cur + " " + w).trim();
    if (textWidth(t, style, size) <= maxW || !cur) cur = t;
    else { lines.push(cur); cur = w; }
  });
  if (cur) lines.push(cur);
  return lines;
}

function fitText(text, maxW, maxLines, startSize, style) {
  var size = startSize, lines;
  while (size > 18) {
    lines = wrapText(text, style, size, maxW);
    if (lines.length <= maxLines) return { size: size, lines: lines };
    size -= 2;
  }
  return { size: size, lines: wrapText(text, style, size, maxW) };
}

/* ------------------------------------------------------------------ */
/* Arbre de boîtes. Coordonnées px 300 dpi dans box_px, mm dans       */
/* box_mm. Aucune décision de mise en page dans le SVG.               */
/* ------------------------------------------------------------------ */
function Tree(card, wPx, hPx) {
  this.card = card;
  this.w_px = wPx;
  this.h_px = hPx;
  var taille = TAILLES_MM[card.forme] || [63.0, 88.0];
  this.w_mm = taille[0];
  this.h_mm = taille[1];
  this.nodes = [];
  this.lines = {};
  this.semantic_boxes = {};
  this.warnings = [];
}
Tree.prototype.add = function (kind, boxPx, role, semantic, safe, extra) {
  var node = {
    kind: kind,
    box_mm: pxBox(boxPx[0], boxPx[1], boxPx[2], boxPx[3]),
    box_px: boxPx.map(function (v) { return Math.round(Number(v) * 100) / 100; }),
    role: role,
    semantic: !!semantic,
    safe: safe !== false
  };
  if (extra) {
    for (var k in extra) node[k] = extra[k];
  }
  this.nodes.push(node);
  if (semantic) this.semantic_boxes[role] = node.box_mm;
  return node;
};
Tree.prototype.rect = function (box, role, fill, stroke, width, radius,
                                semantic, safe, dash) {
  return this.add("rect", box, role, semantic, safe, {
    fill: fill, stroke: stroke || null, stroke_width: width || 1,
    radius: radius || 0, dash: dash || null
  });
};
Tree.prototype.line = function (x0, y0, x1, y1, role, stroke, width, safe) {
  var box = [Math.min(x0, x1), Math.min(y0, y1),
    Math.abs(x1 - x0) || width || 2, Math.abs(y1 - y0) || width || 2];
  return this.add("line", box, role, false, safe, {
    points_px: [[x0, y0], [x1, y1]], stroke: stroke || INK,
    stroke_width: width || 2
  });
};
Tree.prototype.polygon = function (points, role, fill, stroke, width,
                                   semantic, safe) {
  var xs = points.map(function (p) { return p[0]; });
  var ys = points.map(function (p) { return p[1]; });
  var box = [Math.min.apply(null, xs), Math.min.apply(null, ys),
    Math.max.apply(null, xs) - Math.min.apply(null, xs),
    Math.max.apply(null, ys) - Math.min.apply(null, ys)];
  return this.add("polygon", box, role, semantic, safe, {
    points_px: points, fill: fill, stroke: stroke || null,
    stroke_width: width || 1
  });
};
Tree.prototype.ellipse = function (box, role, fill, stroke, width,
                                   semantic, safe) {
  return this.add("ellipse", box, role, semantic, safe, {
    fill: fill, stroke: stroke || null, stroke_width: width || 1
  });
};
Tree.prototype.text = function (x, y, text, size, role, style, color,
                                anchor, semantic, safe, rotate) {
  style = style || "r"; color = color || INK; anchor = anchor || "start";
  var w = textWidth(text, style, size);
  var bx = anchor === "middle" ? x - w / 2 : anchor === "end" ? x - w : x;
  return this.add("text", [bx, y, w, size], role,
    semantic !== false, safe, {
      text: String(text == null ? "" : text), x_px: x, y_px: y,
      size_px: size, style: style, color: color, anchor: anchor,
      rotate: rotate || 0
    });
};
Tree.prototype.icon = function (x, y, size, role, icon, color, semantic,
                                safe, rotate) {
  if (icon.indexOf("logo:") === 0 &&
      CARAC_NAMES.indexOf(icon.slice(5)) === -1) {
    this.warnings.push("logo inconnu : " + icon.slice(5));
  }
  return this.add("icon", [x, y, size, size], role,
    semantic !== false, safe, {
      icon: icon, color: color || null, rotate: rotate || 0
    });
};
Tree.prototype.richLines = function (key, text, x, y, maxW, size, lineH,
                                     rolePrefix, style, color) {
  style = style || "r"; color = color || BODY;
  var self = this;
  var lines = richLayout(richParas(text), style, size, lineH, maxW);
  var plain = [];
  lines.forEach(function (line, i) {
    if (line === "BARRE" || line === "BLANK") { plain.push(line); return; }
    var words = [];
    line.forEach(function (pair) {
      var tok = pair[0], tx = pair[1];
      if (tokWidth(tok, style, size, lineH) > maxW) {
        self.warnings.push(key + " : jeton plus large que la colonne");
      }
      if (tok[0] === "txt") {
        words.push(tok[1]);
        self.text(x + tx, y + i * lineH, tok[1], size,
          rolePrefix + "_ligne_" + (i + 1), style, color);
      } else if (tok[0] === "glyph") {
        words.push(tok[1]);
        self.text(x + tx, y + i * lineH, tok[1], size,
          rolePrefix + "_ligne_" + (i + 1), "dvb", color);
      } else if (tok[0] === "logo") {
        words.push("[logo " + tok[1] + "]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_logo_" + tok[1], "logo:" + tok[1]);
      } else if (tok[0] === "eclair") {
        words.push("[icône éclair]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_eclair", "eclair");
      } else if (tok[0] === "employe") {
        words.push("[picto employé]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_employe", "employe");
      }
    });
    plain.push(words.join(" "));
  });
  this.lines[key] = plain;
  return { lines: lines, endY: y + lines.length * lineH };
};
Tree.prototype.wrapped = function (key, text, x, y, maxW, size, lineH,
                                   rolePrefix, style, color, anchor) {
  style = style || "i"; color = color || FLAVOR; anchor = anchor || "start";
  var self = this;
  var lines = text ? wrapText(text, style, size, maxW) : [];
  lines.forEach(function (line, i) {
    if (textWidth(line, style, size) > maxW) {
      self.warnings.push(key + " : ligne plus large que la colonne");
    }
    var tx = anchor === "middle" ? x + maxW / 2 : x;
    self.text(tx, y + i * lineH, line, size,
      rolePrefix + "_ligne_" + (i + 1), style, color, anchor);
  });
  this.lines[key] = lines;
  return { lines: lines, endY: y + lines.length * lineH };
};
Tree.prototype.flavorFit = function (key, text, x, y, maxW, size, lineH,
                                     limitY, rolePrefix) {
  rolePrefix = rolePrefix || "saveur";
  var self = this;
  var paliers = [[size, lineH], [size - 2, lineH - 2],
    [size - 4, lineH - 4]];
  for (var p = 0; p < paliers.length; p++) {
    var sz = paliers[p][0], lh = paliers[p][1];
    var lines = text ? wrapText(text, "i", sz, maxW) : [];
    if (!lines.length || y + (lines.length - 1) * lh + sz <= limitY) {
      lines.forEach(function (line, i) {
        self.text(x, y + i * lh, line, sz,
          rolePrefix + "_ligne_" + (i + 1), "i", FLAVOR);
      });
      this.lines[key] = lines;
      return { lines: lines, endY: y + lines.length * lh, size: sz };
    }
  }
  var last = wrapText(text, "i", size - 4, maxW);
  this.warnings.push(key + " ne rentre pas au dernier palier");
  last.forEach(function (line, i) {
    self.text(x, y + i * (lineH - 4), line, size - 4,
      rolePrefix + "_ligne_" + (i + 1), "i", FLAVOR);
  });
  this.lines[key] = last;
  return { lines: last, endY: y + last.length * (lineH - 4), size: size - 4 };
};
Tree.prototype.toDict = function () {
  return {
    id: this.card.id == null ? null : this.card.id,
    forme: this.card.forme,
    taille_mm: [this.w_mm, this.h_mm],
    taille_px: [this.w_px, this.h_px],
    taille_px_oracle: [this.w_px, this.h_px],
    lines: this.lines,
    lignes: this.lines,
    semantic_boxes: this.semantic_boxes,
    boites_semantiques_mm: this.semantic_boxes,
    nodes: this.nodes,
    noeuds: this.nodes,
    warnings: this.warnings,
    alertes_hors_carte: this.warnings
  };
};

function darken(hex, f) {
  f = f == null ? 0.55 : f;
  var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
  return "#" + c.map(function (v) {
    return ("0" + Math.round(v * f).toString(16)).slice(-2);
  }).join("");
}
function tint(hex, f) {
  f = f == null ? 0.62 : f;
  var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });
  return "#" + c.map(function (v) {
    return ("0" + Math.round(v + (255 - v) * f).toString(16)).slice(-2);
  }).join("");
}

function valueBox(tree, x, y, value, sizeMm, role) {
  sizeMm = sizeMm || 10; role = role || "valeur";
  var s = mm(sizeMm);
  tree.rect([x, y, s, s], role + "_boite", WHITE, RED, 3, 8, true);
  tree.text(x + s / 2, y + (s - 44) / 2 - 2, value, 44, role,
    "db", RED, "middle");
}

function shieldPostit(tree, cx, cy, sizeMm) {
  sizeMm = sizeMm || 8;
  var s = mm(sizeMm), x = cx - s / 2, y = cy - s / 2;
  var base = tree.rect([x, y, s, s], "badge_persistant", POSTIT_PINK,
    BROWN, 2, 8, true, false);
  base.shadow = { dx: 6, dy: 8, blur: 5, color: "rgba(60,45,20,0.27)" };
  base.rotate = 6; base.rotate_cx = cx; base.rotate_cy = cy;
  var f = Math.floor(s / 4);
  var coin = tree.polygon([[x + s - f, y + s], [x + s, y + s - f],
    [x + s, y + s]], "badge_persistant_coin", POSTIT_FOLD, null, 1);
  coin.rotate = 6; coin.rotate_cx = cx; coin.rotate_cy = cy;
  var pli = tree.line(x + s - f, y + s, x + s, y + s - f,
    "badge_persistant_pli", BROWN, 2);
  pli.rotate = 6; pli.rotate_cx = cx; pli.rotate_cy = cy;
  var bx0 = x + 16, by0 = y + 12, bx1 = x + s - 16, by1 = y + s - 12;
  var bxc = (bx0 + bx1) / 2;
  var bouclier = tree.polygon([[bx0, by0], [bx1, by0],
    [bx1, by0 + (by1 - by0) * 0.55], [bxc, by1],
    [bx0, by0 + (by1 - by0) * 0.55]],
    "badge_persistant_bouclier", WHITE, BROWN, 3, true);
  bouclier.rotate = 6; bouclier.rotate_cx = cx; bouclier.rotate_cy = cy;
}

function stamp(tree, cx, cy, tag, sizeMm) {
  sizeMm = sizeMm || 9;
  var s = mm(sizeMm), r = s / 2 - 4;
  var color = CARAC_COLORS[tag] || INK;
  var ombre = tree.ellipse([cx - r + 3, cy - r + 2, 2 * r, 2 * r],
    "tampon_tag_ombre", "none", color, 3, true);
  var cercle = tree.ellipse([cx - r, cy - r, 2 * r, 2 * r],
    "tampon_tag", "none", color, 5, true);
  cercle.dash = "64 10 42 8 78 12 36 7 55 9";
  var r2 = r - 14;
  var interieur = tree.ellipse([cx - r2, cy - r2, 2 * r2, 2 * r2],
    "tampon_tag_interieur", "none", color, 2);
  var logo = tree.icon(cx - r2 * 0.75, cy - r2 * 0.75, r2 * 1.5,
    "tag_logo", "logo:" + tag);
  [ombre, cercle, interieur, logo].forEach(function (node) {
    node.rotate = -8; node.rotate_cx = cx; node.rotate_cy = cy;
  });
}

function buildEvent(card) {
  var t = new Tree(card, W_COMP, H_COMP);
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", CREAM,
    null, 1, 0, false, false);
  var inset = mm(3.175);
  t.rect([inset, inset, W_COMP - 2 * inset, H_COMP - 2 * inset],
    "cadre", "none", BROWN, 2, 0, false, false, "14 8");
  t.rect([mm(7), mm(11), mm(13), mm(73)], "bande_dossier", WHITE,
    BROWN, 2, 0, false, false);
  var branches = parseDeblocage(card.deblocage);
  var present = {};
  (card.choix_chantier || []).forEach(function (c) { present[c] = true; });
  var tabNum = {};
  branches.forEach(function (b) {
    if (CHANTIER_COLORS[b[0]]) tabNum[b[0]] = b[1];
  });
  (card.niveaux_ouverts || []).forEach(function (item) {
    if (item && typeof item === "object" && !Array.isArray(item)) {
      if (!(item.chantier in tabNum)) tabNum[item.chantier] = item.niveau;
    } else if (Array.isArray(item) && item.length === 2) {
      if (!(item[0] in tabNum)) tabNum[item[0]] = item[1];
    }
  });
  var badgeCreux = !!card.badge_creux;
  var tabY = mm(14);
  CHANTIERS.forEach(function (chant) {
    var y = tabY;
    tabY += mm(12);
    var num = tabNum[chant];
    if (present[chant] || num != null) {
      var role = "onglet_" + chant;
      if (badgeCreux && num != null && !present[chant]) {
        t.rect([0, y, mm(11), mm(10)], role, CREAM,
          CHANTIER_COLORS[chant], 8, 6, true, false);
        t.text(mm(11) / 2, y + (mm(10) - 56) / 2 - 6, num, 56,
          role + "_numero", "b", darken(CHANTIER_COLORS[chant]), "middle");
      } else {
        t.rect([0, y, mm(11), mm(10)], role,
          CHANTIER_COLORS[chant], BROWN, 2, 6, true, false);
        if (num != null) {
          t.text(mm(11) / 2, y + (mm(10) - 56) / 2 - 6, num, 56,
            role + "_numero", "b", INK, "middle");
        }
      }
    }
  });
  t.polygon([[mm(5), mm(11)], [mm(20), mm(14)], [mm(20), mm(11)]],
    "pli", CREAM, null, 1, false, false);
  t.line(mm(5), 0, mm(5), mm(11), "pli_ligne_1", "#333333", 2, false);
  t.line(mm(20), mm(14), mm(5), mm(11), "pli_ligne_2", "#333333", 2, false);
  t.line(mm(20), mm(14), mm(20), mm(88), "pli_ligne_3", "#333333", 2, false);
  [61, 61.6, 62.3].forEach(function (rx, i) {
    t.line(mm(rx), 0, mm(rx), mm(88), "ligne_droite_" + i, "#333333", 2, false);
  });
  var age = null;
  branches.forEach(function (b) {
    if (age === null && b[0].toLowerCase().indexOf("âge") === 0) age = b[1];
  });
  if (age !== null) {
    var twAge = textWidth(age, "b", 28);
    t.text(mm(19) - twAge, mm(81), age, 28, "age", "b", INK);
  }
  if (card.tag) {
    t.text(mm(6.5), mm(3), card.points_action, 56, "valeur", "db", RED);
    stamp(t, mm(16.5), mm(6.5), card.tag);
  } else {
    t.text(mm(8), mm(3.5), card.points_action, 64, "valeur", "db", RED);
  }
  if (card.persistant) {
    shieldPostit(t, W_COMP - mm(7), mm(6.5), 8);
  }
  var maxW = W_COMP - mm(3) - mm(8) - mm(3) - mm(22);
  var fit = fitText(card.nom, maxW, 2, 44, "db");
  t.lines.titre = fit.lines;
  var ty = mm(3.5);
  fit.lines.forEach(function (line, i) {
    var lw = textWidth(line, "db", fit.size);
    t.text(mm(22) + (maxW - lw) / 2, ty, line, fit.size,
      "titre_ligne_" + (i + 1), "db", INK);
    ty += fit.size + 2;
  });
  var tx = mm(24), tw = W_COMP - mm(24) - mm(5);
  var rich = t.richLines("texte", card._texte || "", tx, mm(22), tw,
    34, 48, "texte");
  var ySav = Math.max(mm(64), rich.endY + mm(4));
  var fl = wrapText(card._saveur || "", "i", 26, tw);
  if (ySav + Math.max(0, fl.length - 1) * 34 + 26 > H_COMP - mm(4)) {
    ySav = rich.endY + mm(4);
  }
  t.flavorFit("saveur", card._saveur || "", tx, ySav, tw, 26, 34,
    H_COMP - mm(4));
  return t;
}

function drawSwitch(tree, x, y, w, h, color, on, role) {
  tree.rect([x, y, w, h], role, on ? color : "#d8d8d8", BROWN, 2,
    h / 2, true);
  var knobR = h / 2 - 3;
  var kx = on ? x + h / 2 : x + w - h / 2;
  tree.ellipse([kx - knobR, y + h / 2 - knobR, 2 * knobR, 2 * knobR],
    role + "_bouton", WHITE, BROWN, 2, true);
}

function buildProject(card) {
  var t = new Tree(card, W_COMP, H_COMP);
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", CREAM,
    null, 1, 0, false, false);
  var panel = [mm(3), mm(3), W_COMP - mm(6), H_COMP - mm(6)];
  var panneau = t.rect(panel, "panneau", WHITE, null, 1, 12, false, false);
  panneau.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  var colX1 = mm(22);
  var cxCol = (mm(3) + colX1) / 2;
  t.line(colX1, panel[1] + 6, colX1, panel[1] + panel[3] - 6,
    "colonne_ligne", RULE, 2, false);
  valueBox(t, cxCol - mm(5), mm(6), card.points_action);
  var onSet = {};
  (card.choix_chantier || []).forEach(function (c) { onSet[c] = true; });
  var rowY = mm(22);
  CHANTIERS.forEach(function (chant) {
    var cy = rowY + mm(4);
    t.rect([mm(5), cy - mm(2.5), mm(5), mm(5)], "declencheur_" + chant,
      CHANTIER_COLORS[chant], BROWN, 2, 5, true);
    drawSwitch(t, mm(12.5), cy - mm(2.5), mm(8), mm(5),
      CHANTIER_COLORS[chant], !!onSet[chant], "switch_" + chant);
    rowY += mm(8);
  });
  var x0 = mm(24), x1 = W_COMP - mm(6);
  var fit = fitText(card.nom, x1 - x0, 2, 40, "db");
  t.lines.titre = fit.lines;
  var ty = mm(5);
  fit.lines.forEach(function (line, i) {
    t.text(x0, ty, line, fit.size, "titre_ligne_" + (i + 1), "db", INK);
    ty += fit.size + 2;
  });
  var chemin = (card.projet_chemin || []).slice();
  var n = chemin.length;
  var subH = mm(7) + Math.max(0, n - 1) * mm(6.5) + mm(5) + mm(2);
  var sub = [x0, ty + mm(4), x1 - x0, subH];
  t.rect(sub, "sous_taches_boite", JIRA_GREY, RULE, 2, 10, true);
  t.text(sub[0] + mm(3), sub[1] + mm(2), "SOUS-TÂCHES · " + n, 20,
    "sous_taches_libelle", "sb", MUTED);
  chemin.forEach(function (key, j) {
    var ry = sub[1] + mm(7) + j * mm(6.5);
    t.rect([sub[0] + mm(3), ry, mm(5), mm(5)],
      "etape_" + (j + 1) + "_" + key,
      CHANTIER_COLORS[key] || WHITE, INK, 2, 4, true);
    t.line(sub[0] + mm(11), ry + mm(2.5), sub[0] + sub[2] - mm(4),
      ry + mm(2.5), "etape_" + (j + 1) + "_ligne", "#d0d0d0", 3);
  });
  var descW = x1 - x0 - mm(6);
  var dlines = richLayout(richParas(card._texte || ""), "r", 32, 44, descW);
  var descH = Math.max(mm(13), mm(6) + dlines.length * 44 + mm(4));
  var desc = [x0, sub[1] + sub[3] + mm(4), x1 - x0, descH];
  var descBoite = t.rect(desc, "description_boite", WHITE, null, 1, 10, true);
  descBoite.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  t.text(desc[0] + mm(3), desc[1] + mm(2), "DESCRIPTION", 20,
    "description_libelle", "sb", MUTED);
  t.richLines("texte", card._texte || "", desc[0] + mm(3),
    desc[1] + mm(6), descW, 32, 44, "texte");
  if (card._saveur) {
    t.flavorFit("saveur", card._saveur, x0,
      desc[1] + desc[3] + mm(3), x1 - x0, 24, 31, H_COMP - mm(4));
  } else {
    t.lines.saveur = [];
  }
  return t;
}

function buildDepartment(card) {
  var t = new Tree(card, W_COMP, H_COMP);
  var dept = card.departement_type;
  var deptC = CHANTIER_COLORS[dept] || WHITE;
  var tintC = tint(deptC);
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", CREAM,
    null, 1, 0, false, false);
  var rail = [mm(3), mm(3), mm(15), mm(47)];
  var railNode = t.rect(rail, "rail", WHITE, null, 1, 12, false, false);
  railNode.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  var railCx = rail[0] + rail[2] / 2;
  valueBox(t, railCx - mm(5), mm(6), card.points_action);
  t.line(railCx, mm(16), railCx, mm(35), "rail_ligne", INK, 2, false);
  var chips = dept !== "Projets" ? [dept, "Projets"] : ["Projets"];
  chips.forEach(function (c, j) {
    var y0 = mm(20) + j * mm(9);
    t.rect([railCx - mm(6.5), y0, mm(13), mm(7)],
      "gestionnaire_possible_" + c, CHANTIER_COLORS[c], BROWN, 2, 5, true);
  });
  var branches = parseDeblocage(card.deblocage);
  var chantierBranch = null;
  branches.forEach(function (b) {
    if (!chantierBranch && CHANTIER_COLORS[b[0]]) chantierBranch = b;
  });
  if (chantierBranch) {
    var dchant = chantierBranch[0], dniveau = chantierBranch[1];
    if (card.deblocage_dans_boite && chips.indexOf(dchant) !== -1) {
      var j = chips.indexOf(dchant);
      var y0b = mm(20) + j * mm(9);
      t.text(railCx, y0b + (mm(7) - 40) / 2 - 2, dniveau, 40,
        "deblocage_numero", "b", INK, "middle");
    } else {
      t.rect([railCx - mm(5), mm(38), mm(10), mm(10)],
        "deblocage_carre", CHANTIER_COLORS[dchant], BROWN, 2, 6, true);
      t.text(railCx, mm(38) + (mm(10) - 56) / 2 - 6, dniveau, 56,
        "deblocage_numero", "b", INK, "middle");
    }
  }
  var tag = card.tag;
  var nameX1 = W_COMP - mm(4) - (tag ? mm(11) : 0);
  var nameBox = [mm(20), mm(3), nameX1 - mm(20), mm(10)];
  t.rect(nameBox, "nom_boite", deptC, BROWN, 3, 10, true, false);
  var fit = fitText(card.nom, nameBox[2] - mm(6), 1, 34, "db");
  t.lines.titre = fit.lines;
  t.text(mm(23), mm(3) + (mm(10) - fit.size) / 2 - 2, fit.lines[0],
    fit.size, "titre_ligne_1", "db", INK);
  if (tag) {
    t.icon(W_COMP - mm(13), mm(4), mm(8), "tag_logo", "logo:" + tag);
  }
  t.line(rail[0] + rail[2], mm(10.5), mm(20), mm(10.5),
    "connecteur_nom", INK, 3, false);
  t.ellipse([rail[0] + rail[2] - 5, mm(10.5) - 5, 10, 10],
    "connecteur_nom_point", INK, null, 1, false, false);
  var teamY = mm(42);
  t.line(rail[0] + rail[2], teamY, W_COMP - mm(1), teamY,
    "ligne_equipe", INK, 3, false);
  t.polygon([[W_COMP - mm(1), teamY - 6],
    [W_COMP - mm(1), teamY + 6], [W_COMP - mm(1) + 12, teamY]],
    "fleche_equipe", INK, null, 1, false, false);
  t.ellipse([rail[0] + rail[2] - 5, teamY - 5, 10, 10],
    "ligne_equipe_point", INK, null, 1, false, false);
  [mm(26), mm(44)].forEach(function (sx0, i) {
    var slot = [sx0, teamY - mm(6), mm(12), mm(12)];
    t.rect(slot, "emplacement_" + (i + 1), tintC, deptC, 3, 8, true);
    var slotIcon = t.icon(sx0 + mm(2.5), teamY - mm(3.5), mm(7),
      "emplacement_" + (i + 1) + "_icone", "employe");
    slotIcon.opacity = 90 / 255;
  });
  if (card.maturation) {
    var zone = [mm(38), mm(19), mm(18), mm(13)];
    t.rect(zone, "zone_maturation", "none", BROWN, 3, 0, true, true,
      "14 8");
    t.icon(mm(43), mm(21.5), mm(8), "maturation_sablier", "sablier");
  }
  t.line(railCx, mm(50), railCx, mm(56), "coude_action", INK, 3, false);
  t.ellipse([railCx - 5, mm(50) - 5, 10, 10], "coude_action_point",
    INK, null, 1, false, false);
  var act = [mm(3), mm(56), W_COMP - mm(7), mm(10)];
  t.rect(act, "action_boite", tintC, deptC, 4, 12, true, false);
  var lines = wrapText(card._texte || "", "sb", 32, act[2] - mm(8));
  t.lines.texte = lines;
  var ay = act[1] + (act[3] - lines.length * 42) / 2;
  lines.forEach(function (line, i) {
    t.text(act[0] + act[2] / 2, ay, line, 32,
      "texte_ligne_" + (i + 1), "sb", INK, "middle");
    ay += 42;
  });
  if (card._saveur) {
    var fl = wrapText(card._saveur, "i", 24, W_COMP - mm(7));
    if (fl.length > 4) {
      t.warnings.push("saveur département plus de 4 lignes");
    }
    t.lines.saveur = fl;
    var fy = mm(68);
    fl.forEach(function (line, i) {
      t.text(mm(3), fy, line, 24, "saveur_ligne_" + (i + 1), "i", FLAVOR);
      fy += 31;
    });
  } else {
    t.lines.saveur = [];
  }
  var ageBranch = null;
  branches.forEach(function (b) {
    if (ageBranch === null && b[0].toLowerCase().indexOf("âge") === 0) {
      ageBranch = b[1];
    }
  });
  if (ageBranch !== null) {
    var twAge = textWidth(ageBranch, "b", 28);
    t.text(W_COMP - mm(4) - twAge, H_COMP - mm(6), ageBranch, 28,
      "age", "b", INK);
  }
  return t;
}

function buildEmployee(card) {
  var t = new Tree(card, W_EMP, H_EMP);
  var interests = (card.interets && card.interets.length)
    ? card.interets.slice() : ["Neutre"];
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", WHITE,
    null, 1, 0, false, false);
  var n = interests.length, slant = 200;
  if (n === 1) {
    t.rect([0, 0, W_EMP, H_EMP / 2], "banniere_1",
      CHANTIER_COLORS[interests[0]], null, 1, 0, false, false);
  } else if (n === 2) {
    t.polygon([[0, 0], [660, 0], [380, H_EMP / 2], [0, H_EMP / 2]],
      "banniere_1_" + interests[0], CHANTIER_COLORS[interests[0]],
      null, 1, false, false);
    t.polygon([[660, 0], [W_EMP, 0], [W_EMP, H_EMP / 2],
      [380, H_EMP / 2]], "banniere_2_" + interests[1],
      CHANTIER_COLORS[interests[1]], null, 1, false, false);
  } else {
    interests.forEach(function (name, i) {
      var xTop0 = Math.floor(i * W_EMP / n);
      var xTop1 = Math.floor((i + 1) * W_EMP / n);
      var xBot1 = i === n - 1 ? W_EMP : xTop1 - slant;
      t.polygon([[xTop0, 0], [xTop1, 0],
        [xBot1, Math.floor(H_EMP / 2)],
        [xTop0 - slant, Math.floor(H_EMP / 2)]],
        "banniere_" + (i + 1) + "_" + name, CHANTIER_COLORS[name],
        null, 1, false, false);
    });
  }
  for (var gi = 0; gi < 5; gi++) {
    var bande = t.rect([0, H_EMP / 2 - 10 + gi * 2, W_EMP, 10],
      "banniere_transition_" + (gi + 1), WHITE, null, 1, 0, false, false);
    bande.opacity = (26 - gi * 5) / 255;
  }
  t.line(0, H_EMP / 2, W_EMP, H_EMP / 2, "banniere_ligne", WHITE, 3, false);
  var fit = fitText(card.nom, W_EMP - 72, 1, 62, "db");
  t.lines.titre = fit.lines;
  t.text(36, 26, fit.lines[0], fit.size, "titre_ligne_1", "db", INK);
  var ovalW = 236, ovalH = 277;
  var oy = Math.floor((H_EMP - ovalH) / 2);
  var nOvales = parseInt(card.ovales || 1, 10);
  for (var i = 0; i < nOvales; i++) {
    var x = 36 + i * (ovalW + 16);
    var ring = CHANTIER_COLORS[interests[i % n]];
    t.ellipse([x - 6, oy - 6, ovalW + 12, ovalH + 12],
      "ovale_" + (i + 1) + "_anneau", ring, INK, 3, true);
    t.ellipse([x, oy, ovalW, ovalH], "ovale_" + (i + 1), WHITE, INK,
      4, true);
  }
  var dw = textWidth("$", "b", 56);
  var nCout = parseInt(card.cout || 0, 10);
  for (var d = 0; d < nCout; d++) {
    t.text(36 + d * (dw + 14), 428, "$", 56, "cout_dollar_" + (d + 1),
      "b", GREEN_D);
  }
  var chips = (card.traits || []).slice();
  var boxes = chips.length === 2
    ? [[770, 275, 230, 58], [770, 352, 230, 58]]
    : chips.length === 1 ? [[770, 300, 230, 50]] : [];
  chips.forEach(function (trait, j) {
    var box = boxes[j];
    if (!box) {
      t.warnings.push("trait sans boîte prévue : rang " + (j + 1));
      return;
    }
    var fill = CHANTIER_COLORS[interests[j % n]];
    t.rect(box, "trait_" + (j + 1) + "_boite", fill, INK, 3, 16, true);
    var tf = fitText(trait, box[2] - 24, 1, 30, "b");
    t.text(box[0] + box[2] / 2, box[1] + (box[3] - tf.size) / 2 - 2,
      tf.lines[0], tf.size, "trait_" + (j + 1), "b", INK, "middle");
  });
  var tile = chips.length ? [506, 300, 152, 190] : [640, 300, 190, 190];
  var tileNode = t.rect(tile, "passif_tuile", WHITE, null, 1, 16, true);
  tileNode.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  if (card.passif) {
    t.icon(tile[0] + tile[2] / 2 - 75, tile[1] + 18, 150,
      "passif_icone", "passif:" + card.passif);
  }
  var barC = n > 1 ? CHANTIER_COLORS[interests[1]]
    : CHANTIER_COLORS[interests[0]];
  t.rect([tile[0] + 30, tile[1] + tile[3] - 26, tile[2] - 60, 10],
    "passif_barre", barC, null, 1, 5, true);
  var deb = String(card.deblocage == null ? "" : card.deblocage);
  if (deb) {
    var twDeb = textWidth(deb, "b", 26);
    t.text(W_EMP - 34 - twDeb, H_EMP - 40, deb, 26, "age",
      "b", INK);
  }
  t.lines.texte = [];
  t.lines.saveur = [];
  return t;
}

function buildType(card) {
  var t = new Tree(card, W_TYPE, H_TYPE);
  var stats = card.stats_depart || {};
  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], "fond", "#f2efe8",
    null, 1, 0, false, false);
  t.rect([0, 0, W_TYPE, mm(11)], "entete", INK, null, 1, 0, false, false);
  t.text(mm(4), mm(1.5), card.nom, 54, "titre_ligne_1", "db", WHITE);
  t.lines.titre = [card.nom];
  var porte = card.porte || {};
  var pname = porte.caracteristique;
  var pseuil = porte.minimum;
  var pcolor = CARAC_COLORS[pname] || INK;
  var ptxt = "≥ " + pseuil;
  var pw = textWidth(ptxt, "dvb", 26);
  var px1 = W_TYPE - mm(4);
  var px0 = px1 - (pw + 62 + 16);
  var py0 = mm(2.5);
  t.rect([px0, py0, px1 - px0, mm(6.5)], "porte_boite", "#3a2f24",
    pcolor, 3, 10, true);
  if (pname) {
    t.icon(px0 + 8, py0 + 6, mm(4.5), "porte_logo", "logo:" + pname);
  }
  t.text(px0 + 62, py0 + mm(1.4), ptxt, 26, "porte_seuil", "dvb", WHITE);
  var ay = mm(12.5);
  var acc = t.wrapped("saveur", card._saveur || "", mm(4), ay,
    W_TYPE - mm(8), 22, 28, "saveur");
  ay = ay + acc.lines.length * 28;
  var ruleLines = wrapText(card._texte || "", "r", 26, W_TYPE - mm(16));
  var by0 = ay + mm(1);
  var bannerH = mm(12);
  var tileH = mm(10), gap = mm(1.5);
  var segY1 = H_TYPE - mm(2.5);
  var by1 = by0 + bannerH;
  var ty0 = by1 + mm(2);
  var segY0 = ty0 + 2 * tileH + gap + mm(2);
  if (segY1 - segY0 < mm(4)) {
    bannerH = Math.min(mm(12), ruleLines.length * 34 + mm(4));
    by1 = by0 + bannerH;
    ty0 = by1 + mm(2);
    segY0 = ty0 + 2 * tileH + gap + mm(2);
  }
  if (segY1 - segY0 < mm(4)) {
    tileH = mm(9);
    segY0 = ty0 + 2 * tileH + gap + mm(2);
  }
  var regleBoite = t.rect([mm(4), by0, W_TYPE - mm(8), bannerH],
    "regle_boite", WHITE, null, 1, 10, true);
  regleBoite.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
  t.rect([mm(4), by0 + 6, 8, bannerH - 12], "regle_barre", pcolor,
    null, 1, 0, false, false);
  t.lines.texte = ruleLines;
  var ry = by0 + mm(1.5);
  ruleLines.forEach(function (line, i) {
    t.text(mm(8.5), ry, line, 26, "texte_ligne_" + (i + 1), "r", INK);
    ry += 34;
  });
  if (ry - 34 + 26 > by0 + bannerH) {
    t.warnings.push("texte : règle plus haute que sa bannière");
  }
  var tx0 = mm(4), tx1 = W_TYPE - mm(4);
  var tileW = (tx1 - tx0 - 2 * gap) / 3;
  for (var row = 0; row < 2; row++) {
    for (var col = 0; col < 3; col++) {
      var i = row * 3 + col;
      var name = CARAC_NAMES[i];
      var present = Object.prototype.hasOwnProperty.call(stats, name);
      var val = stats[name];
      var color = CARAC_COLORS[name];
      var x0 = tx0 + col * (tileW + gap);
      var y0 = ty0 + row * (tileH + gap);
      var box = [x0, y0, tileW, tileH];
      /* Tuile oracle : blanche avec ombre, valeur ou tiret. Une
         stat absente se rend comme un zéro sur la face, comme le
         générateur d'impression ; le manifeste garde la
         distinction absente contre zéro. */
      var tuile = t.rect(box, "stat_" + name + "_tuile", WHITE, null,
        1, 10, true);
      tuile.shadow = { dx: 2, dy: 3, blur: 8, color: "rgba(0,0,0,0.24)" };
      t.icon(x0 + 10, y0 + 8, tileH * 0.42, "stat_" + name + "_logo",
        "logo:" + name, val ? null : "#b5b0a4");
      var txt = val ? String(val) : String.fromCharCode(8211);
      t.text(x0 + tileH * 0.42 + 20, y0 + 6, txt, 46,
        "stat_" + name + "_valeur", "db", val ? INK : "#9a9a9a");
      t.text(x0 + 10, y0 + tileH - 40, name, 20,
        "stat_" + name + "_nom", "sb", val ? MUTED : "#b5b0a4");
      if (present && val) {
        var bw = (tileW - 20) * val / 4;
        t.rect([x0 + 10, y0 + tileH - 9, bw, 5],
          "stat_" + name + "_barre", color, null, 1, 3, true);
      }
    }
  }
  var segX0 = mm(4), segX1 = W_TYPE - mm(4);
  var segW = (segX1 - segX0) / 3;
  t.rect([segX0, segY0, segX1 - segX0, segY1 - segY0],
    "piste_boite", WHITE, INK, 2, 12, true, false);
  (card.piste || []).forEach(function (item, i) {
    var label = item.moment;
    var nEcl = parseInt(item.eclairs || 0, 10);
    var x0 = segX0 + i * segW;
    var active = label === "Été";
    if (active) {
      t.rect([x0 + 2, segY0 + 2, segW - 4, segY1 - segY0 - 4],
        "piste_active", GREEN_SEGMENT, null, 1, 10, true, false);
    }
    var txtC = active ? WHITE : INK;
    var total = nEcl * 32 + Math.max(0, nEcl - 1) * 4 + 4 +
      textWidth(label, "b", 24);
    var cx = x0 + (segW - total) / 2;
    for (var j = 0; j < nEcl; j++) {
      t.icon(cx, segY0 + 8, 32, "piste_" + label + "_eclair_" + (j + 1),
        "eclair", txtC);
      cx += 36;
    }
    t.text(cx, segY0 + 12, label, 24, "piste_" + label, "b", txtC);
    if (i) {
      t.line(x0, segY0 + 6, x0, segY1 - 6, "piste_separateur_" + i,
        RULE, 2, false);
    }
  });
  return t;
}

var BUILDERS = {
  evenement: buildEvent,
  projet: buildProject,
  departement: buildDepartment,
  employe: buildEmployee,
  type: buildType
};

function buildTree(card) {
  var builder = BUILDERS[card.forme];
  if (!builder) throw new Error("forme inconnue : " + card.forme);
  var tree = builder(card);
  /* Débordement hors carte : signalé, jamais tronqué. */
  tree.nodes.forEach(function (node) {
    if (node.kind !== "text" || !node.safe) return;
    var b = node.box_px;
    if (b[0] < -1 || b[1] < -1 ||
        b[0] + b[2] > tree.w_px + 1 || b[1] + b[3] > tree.h_px + 1) {
      tree.warnings.push("texte hors carte : " + node.role);
    }
  });
  return tree.toDict();
}

/* ------------------------------------------------------------------ */
/* Icônes génériques dessinées en code, boîte 100 sur 100.            */
/* Aucun fichier externe, aucun pictogramme repris d'ailleurs :       */
/* formes simples, lisibles en petit, couleur de la caractéristique.  */
/* ------------------------------------------------------------------ */
function iconInner(icon, color) {
  var c = color || "#333333";
  if (icon.indexOf("logo:") === 0) {
    var name = icon.slice(5);
    c = color || CARAC_COLORS[name] || "#333333";
    switch (name) {
      case "Social":
        return '<circle cx="35" cy="34" r="15" fill="' + c + '"/>' +
          '<circle cx="67" cy="34" r="15" fill="' + c + '" opacity="0.55"/>' +
          '<path d="M12 86 Q12 58 35 58 Q58 58 58 86 Z" fill="' + c + '"/>' +
          '<path d="M46 86 Q48 62 67 60 Q88 62 88 86 Z" fill="' + c +
          '" opacity="0.55"/>';
      case "Environnemental":
        return '<path d="M82 14 Q30 18 18 62 Q14 80 20 88 Q30 84 44 80 ' +
          'Q84 66 82 14 Z" fill="' + c + '"/>' +
          '<path d="M24 84 Q44 52 76 24" fill="none" stroke="#ffffff" ' +
          'stroke-width="5" stroke-linecap="round"/>';
      case "Gouvernance":
        return '<polygon points="50,10 90,34 10,34" fill="' + c + '"/>' +
          '<rect x="16" y="42" width="10" height="34" fill="' + c + '"/>' +
          '<rect x="45" y="42" width="10" height="34" fill="' + c + '"/>' +
          '<rect x="74" y="42" width="10" height="34" fill="' + c + '"/>' +
          '<rect x="10" y="82" width="80" height="8" fill="' + c + '"/>';
      case "Légal":
        return '<rect x="47" y="12" width="6" height="62" fill="' + c + '"/>' +
          '<rect x="14" y="20" width="72" height="6" fill="' + c + '"/>' +
          '<path d="M20 26 L8 52 L32 52 Z" fill="none" stroke="' + c +
          '" stroke-width="5"/>' +
          '<path d="M80 26 L68 52 L92 52 Z" fill="none" stroke="' + c +
          '" stroke-width="5"/>' +
          '<path d="M4 52 Q20 64 36 52 Z" fill="' + c + '"/>' +
          '<path d="M64 52 Q80 64 96 52 Z" fill="' + c + '"/>' +
          '<rect x="32" y="80" width="36" height="8" fill="' + c + '"/>';
      case "Criminel":
        return '<path d="M8 38 Q50 16 92 38 Q92 66 66 74 Q50 66 34 74 ' +
          'Q8 66 8 38 Z" fill="' + c + '"/>' +
          '<ellipse cx="32" cy="48" rx="10" ry="7" fill="#ffffff"/>' +
          '<ellipse cx="68" cy="48" rx="10" ry="7" fill="#ffffff"/>';
      case "Performance":
        return '<rect x="14" y="58" width="16" height="30" fill="' + c +
          '" opacity="0.45"/>' +
          '<rect x="42" y="42" width="16" height="46" fill="' + c +
          '" opacity="0.7"/>' +
          '<rect x="70" y="24" width="16" height="64" fill="' + c + '"/>' +
          '<polyline points="14,50 48,34 84,14" fill="none" stroke="' +
          c + '" stroke-width="6" stroke-linecap="round"/>';
      default:
        return '<polygon points="50,8 92,50 50,92 8,50" fill="none" ' +
          'stroke="' + c + '" stroke-width="7"/>';
    }
  }
  if (icon === "eclair") {
    return '<polygon points="56,4 18,56 42,56 34,96 82,40 54,40" fill="' +
      c + '"/>';
  }
  if (icon === "employe") {
    return '<circle cx="50" cy="30" r="18" fill="' + c + '"/>' +
      '<path d="M14 92 Q14 56 50 56 Q86 56 86 92 Z" fill="' + c + '"/>';
  }
  if (icon === "sablier") {
    return '<path d="M19 0 H81 M19 100 H81" fill="none" ' +
      'stroke="#5d4634" stroke-width="4"/>' +
      '<polygon points="19,0 81,0 50,50" fill="none" ' +
      'stroke="#5d4634" stroke-width="4"/>' +
      '<polygon points="19,100 81,100 50,50" fill="none" ' +
      'stroke="#5d4634" stroke-width="4"/>' +
      '<polygon points="34,37 66,37 50,47" fill="#b98a2f"/>' +
      '<polygon points="31,97 69,97 50,70" fill="#b98a2f"/>' +
      '<path d="M50 53 V64" stroke="#b98a2f" stroke-width="3"/>';
  }
  if (icon.indexOf("passif:") === 0) {
    var kind = icon.slice(7);
    c = color || INK;
    switch (kind) {
      case "ap":
        return '<circle cx="50" cy="50" r="40" fill="none" stroke="' + c +
          '" stroke-width="8"/>' +
          '<path d="M50 28 V72 M28 50 H72" stroke="' + c +
          '" stroke-width="10" stroke-linecap="round"/>';
      case "ep":
        return '<polygon points="56,4 18,56 42,56 34,96 82,40 54,40" ' +
          'fill="' + c + '"/>' +
          '<circle cx="50" cy="50" r="46" fill="none" stroke="' + c +
          '" stroke-width="6" opacity="0.5"/>';
      case "activer":
        return '<rect x="8" y="32" width="84" height="36" rx="18" ' +
          'fill="none" stroke="' + c + '" stroke-width="8"/>' +
          '<circle cx="70" cy="50" r="13" fill="' + c + '"/>';
      case "bureau":
        return '<rect x="14" y="14" width="52" height="72" fill="none" ' +
          'stroke="' + c + '" stroke-width="8"/>' +
          '<rect x="26" y="28" width="12" height="12" fill="' + c + '"/>' +
          '<rect x="46" y="28" width="12" height="12" fill="' + c + '"/>' +
          '<rect x="26" y="50" width="12" height="12" fill="' + c + '"/>' +
          '<rect x="46" y="50" width="12" height="12" fill="' + c + '"/>' +
          '<path d="M66 86 L92 86 L92 44 L66 44" fill="none" stroke="' +
          c + '" stroke-width="8"/>';
      default:
        return '<circle cx="50" cy="50" r="36" fill="none" stroke="' + c +
          '" stroke-width="8"/>';
    }
  }
  return "";
}

/* ------------------------------------------------------------------ */
/* Assets injectés au runtime par le chargeur du plugin.              */
/* setAssets({ icons: { cle: contenu interne SVG, viewBox 100 } })    */
/* ou null pour revenir aux formes génériques de repli. Les clés      */
/* sont les valeurs node.icon : logo:<caractéristique>, eclair,       */
/* employe, sablier, passif:<genre>. Le contenu peut être déjà        */
/* coloré ou utiliser currentColor, la couleur du noeud est posée     */
/* sur le groupe. Aucun asset n'est codé en dur ici.                  */
/* ------------------------------------------------------------------ */
var ASSETS = null;
function setAssets(assets) {
  ASSETS = assets && assets.icons ? { icons: assets.icons } : null;
}
function assetsState() {
  var keys = ASSETS ? Object.keys(ASSETS.icons).sort() : [];
  return { icons: keys.length, keys: keys };
}
function iconColor(node) {
  if (node.color) return node.color;
  if (node.icon.indexOf("logo:") === 0) {
    return CARAC_COLORS[node.icon.slice(5)] || "#333333";
  }
  if (node.icon.indexOf("passif:") === 0) return "#222222";
  if (node.icon === "sablier") return BROWN;
  return "#333333";
}

/* ------------------------------------------------------------------ */
/* SVG depuis l'arbre, sans décision de mise en page.                 */
/* ------------------------------------------------------------------ */
var FONT_WEIGHT = { r: 400, m: 500, sb: 600, b: 700, db: 700, i: 400,
  dvb: 700 };
function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
function f2(v) { return Number(v).toFixed(2); }

/* Ligne de base : y_px est le haut de l'ascender, comme l'ancre
   haute du générateur d'impression. En SVG, on pose la ligne de
   base alphabétique à y plus l'ascender de la police, mesuré par
   style : ceil(1,069 fois la taille) en Noto, ceil(0,928 fois la
   taille) en DejaVu. Vérifié au raster, écart d'encre au plus 1 px
   de 20 à 62 px, là où dominant-baseline hanging décalait de 5 à
   14 px. */
function textBaselineY(node) {
  var ratio = node.style === "dvb" ? 0.928 : 1.069;
  return node.y_px + Math.ceil(ratio * node.size_px);
}

function nodeSvg(node) {
  var b = node.box_px, x = b[0], y = b[1], w = b[2], h = b[3];
  var role = esc(node.role);
  var out = "";
  switch (node.kind) {
    case "rect": {
      var dash = node.dash
        ? ' stroke-dasharray="' + esc(node.dash) + '"' : "";
      if (node.shadow) {
        out += '<rect data-role="' + role + '_ombre" x="' +
          f2(x + node.shadow.dx) + '" y="' + f2(y + node.shadow.dy) +
          '" width="' + f2(w) + '" height="' + f2(h) + '" rx="' +
          (node.radius || 0) + '" fill="' + node.shadow.color +
          '" filter="url(#cm-flou-' + node.shadow.blur + ')"/>';
      }
      /* Boîte inclusive du générateur d'impression : le remplissage
         couvre w plus 1 pixels et le contour est intérieur, là où
         le trait SVG est centré. On rentre donc le trait de sa
         moitié dans la boîte inclusive. */
      var sw = node.stroke ? (node.stroke_width || 1) : 0;
      out += '<rect data-role="' + role + '" x="' + f2(x + sw / 2) +
        '" y="' + f2(y + sw / 2) + '" width="' + f2(w + 1 - sw) +
        '" height="' + f2(h + 1 - sw) + '" rx="' +
        Math.max(0, (node.radius || 0) - sw / 2) + '" fill="' +
        (node.fill || "none") + '" stroke="' + (node.stroke || "none") +
        '" stroke-width="' + (node.stroke_width || 1) + '"' + dash + "/>";
      break;
    }
    case "ellipse": {
      var edash = node.dash
        ? ' stroke-dasharray="' + esc(node.dash) + '"' : "";
      var esw = node.stroke ? (node.stroke_width || 1) : 0;
      out = '<ellipse data-role="' + role + '" cx="' +
        f2(x + (w + 1) / 2) + '" cy="' + f2(y + (h + 1) / 2) +
        '" rx="' + f2((w + 1 - esw) / 2) + '" ry="' +
        f2((h + 1 - esw) / 2) + '" fill="' + (node.fill || "none") +
        '" stroke="' +
        (node.stroke || "none") + '" stroke-width="' +
        (node.stroke_width || 1) + '"' + edash + "/>";
      break;
    }
    case "line": {
      var p = node.points_px;
      var lw = node.stroke_width || 1;
      if (p[0][0] === p[1][0] || p[0][1] === p[1][1]) {
        /* Ligne axiale : le générateur couvre x à x plus largeur
           moins 1, extrémités incluses. Un rectangle le reproduit,
           un trait SVG centré décalerait d'un pixel. */
        var lx = Math.min(p[0][0], p[1][0]);
        var ly = Math.min(p[0][1], p[1][1]);
        var lwid = Math.abs(p[1][0] - p[0][0]) + lw;
        var lhei = Math.abs(p[1][1] - p[0][1]) + lw;
        if (p[0][0] === p[1][0]) lhei = Math.abs(p[1][1] - p[0][1]) + 1;
        else lwid = Math.abs(p[1][0] - p[0][0]) + 1;
        out = '<rect data-role="' + role + '" x="' + f2(lx) + '" y="' +
          f2(ly) + '" width="' + f2(lwid) + '" height="' + f2(lhei) +
          '" fill="' + node.stroke + '"/>';
      } else {
        out = '<line data-role="' + role + '" x1="' + f2(p[0][0]) +
          '" y1="' + f2(p[0][1]) + '" x2="' + f2(p[1][0]) + '" y2="' +
          f2(p[1][1]) + '" stroke="' + node.stroke +
          '" stroke-width="' + lw + '"/>';
      }
      break;
    }
    case "polygon": {
      var pts = node.points_px.map(function (q) {
        return f2(q[0]) + "," + f2(q[1]);
      }).join(" ");
      out = '<polygon data-role="' + role + '" points="' + pts +
        '" fill="' + (node.fill || "none") + '" stroke="' +
        (node.stroke || "none") + '" stroke-width="' +
        (node.stroke_width || 1) + '"/>';
      break;
    }
    case "text": {
      var family = node.style === "dvb" ? "DejaVu Sans"
        : node.style === "db" ? "Noto Sans Display" : "Noto Sans";
      var italic = node.style === "i" ? ' font-style="italic"' : "";
      out = '<text data-role="' + role + '" x="' + f2(node.x_px) +
        '" y="' + f2(textBaselineY(node)) + '" font-family="' + family +
        '" font-size="' + node.size_px + '" font-weight="' +
        (FONT_WEIGHT[node.style] || 400) + '"' + italic + ' fill="' +
        node.color + '" text-anchor="' + node.anchor + '">' +
        esc(node.text) + "</text>";
      break;
    }
    case "icon": {
      var asset = ASSETS && ASSETS.icons[node.icon];
      var inner = asset != null ? String(asset)
        : iconInner(node.icon, node.color);
      out = '<g data-role="' + role + '" color="' +
        esc(iconColor(node)) + '" transform="translate(' +
        f2(x) + " " + f2(y) + ") scale(" + (w / 100).toFixed(6) + " " +
        (h / 100).toFixed(6) + ')">' + inner + "</g>";
      break;
    }
    default:
      return "";
  }
  if (node.opacity != null || node.rotate) {
    var attrs = "";
    if (node.opacity != null) {
      attrs += ' opacity="' + Number(node.opacity).toFixed(4) + '"';
    }
    if (node.rotate) {
      var rcx = node.rotate_cx != null ? node.rotate_cx : x + w / 2;
      var rcy = node.rotate_cy != null ? node.rotate_cy : y + h / 2;
      attrs += ' transform="rotate(' + node.rotate + " " + f2(rcx) +
        " " + f2(rcy) + ')"';
    }
    out = "<g" + attrs + ">" + out + "</g>";
  }
  return out;
}

function treeSvg(tree, cssWidth) {
  var wPx = tree.taille_px ? tree.taille_px[0] : tree.w_px;
  var hPx = tree.taille_px ? tree.taille_px[1] : tree.h_px;
  var nodes = tree.nodes || tree.noeuds || [];
  var style = cssWidth
    ? ' style="width:' + cssWidth + 'px;height:auto;display:block"' : "";
  var label = tree.id == null ? "" : tree.id;
  var body = nodes.map(nodeSvg).join("\n");
  var defs = "<defs>" +
    [5, 8].map(function (blur) {
      return '<filter id="cm-flou-' + blur + '" x="-30%" y="-30%" ' +
        'width="160%" height="160%"><feGaussianBlur stdDeviation="' +
        blur + '"/></filter>';
    }).join("") + "</defs>";
  return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' +
    wPx + " " + hPx + '" width="' + wPx + '" height="' + hPx + '"' +
    style + ' role="img" aria-label="' + esc(label) + '">' + defs +
    body + "</svg>";
}

/* ------------------------------------------------------------------ */
/* Validation : le manifeste et la face doivent rester fidèles à la    */
/* source. Rejette notamment les mutations connues.                   */
/* ------------------------------------------------------------------ */
function stableStringify(v) {
  if (v === null || typeof v !== "object") return JSON.stringify(v);
  if (Array.isArray(v)) {
    return "[" + v.map(stableStringify).join(",") + "]";
  }
  var keys = Object.keys(v).sort();
  return "{" + keys.map(function (k) {
    return JSON.stringify(k) + ":" + stableStringify(v[k]);
  }).join(",") + "}";
}

function validateManifest(card, man, tree) {
  var errors = [];
  var expected = buildManifest(card);
  if (stableStringify(man) !== stableStringify(expected)) {
    errors.push("manifeste différent de la source");
  }
  var nodes = (tree && (tree.nodes || tree.noeuds)) || [];
  var texts = nodes.filter(function (n) { return n.kind === "text"; })
    .map(function (n) { return n.text; });
  var joined = texts.join(" ");
  if (/\bObligatoire\b/.test(joined)) {
    errors.push("mot Obligatoire sur la face");
  }
  nodes.forEach(function (node) {
    ["compteur_questions", "statut_face", "bouton_face",
     "interface_face"].forEach(function (bad) {
      if (node.role.indexOf(bad) !== -1) {
        errors.push("élément d'interface sur la face : " + node.role);
      }
    });
  });
  if (card.forme === "type") {
    var stats = card.stats_depart || {};
    CARAC_NAMES.forEach(function (name) {
      if (!Object.prototype.hasOwnProperty.call(stats, name) &&
          man && man.face && man.face.stats_presentes &&
          man.face.stats_presentes[name] === 0) {
        errors.push("stat absente transformée en zéro : " + name);
      }
    });
  }
  if (card.badge_creux && man && man.face && !man.face.badge_creux) {
    errors.push("badge creux transformé en carré plein");
  }
  if (!expected.face.maturation) {
    if (man && man.face && man.face.maturation) {
      errors.push("maturation réactivée alors que le manifeste dit false");
    }
    var hasZone = nodes.some(function (n) {
      return n.role === "zone_maturation" ||
        n.role === "maturation_sablier";
    });
    if (hasZone) {
      errors.push("zone de maturation sur la face alors que le " +
        "manifeste dit false");
    }
  }
  return errors;
}

return {
  parseNote: parseNote,
  buildManifest: buildManifest,
  buildTree: buildTree,
  treeSvg: treeSvg,
  validateManifest: validateManifest,
  parseDeblocage: parseDeblocage,
  openQuestions: openQuestions,
  CHANTIERS: CHANTIERS,
  FORMES: FORMES,
  CHANTIER_COLORS: CHANTIER_COLORS,
  CARAC_NAMES: CARAC_NAMES,
  CARAC_COLORS: CARAC_COLORS,
  textWidth: textWidth,
  iconInner: iconInner,
  setAssets: setAssets,
  assetsState: assetsState
};
})();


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

module.exports = createPlugin(Core);
module.exports.Core = Core;
module.exports.createPlugin = createPlugin;
module.exports.internals = {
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
  chantiersDerives,
  fileRevision,
  trierCartes,
  agregations,
  setsResume,
  FAMILLES_FILTRES,
  STATUTS,
  FORMES_LABELS,
};
