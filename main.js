"use strict";
/* Card Maker. Parent Obsidian et document iframe bundle,
   un seul fichier pour BRAT, genere par build.py depuis src/. */
/*
 * Module partage obsidian-iphone-utils : icones SVG inline.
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
    // Curseurs du combo explorateur, chemins exacts du gabarit
    // decode : deux rails, deux curseurs ronds decales.
    curseurs:
      '<path d="M4 7h9M17 7h3M4 17h3M11 17h9"/>' +
      '<circle cx="15" cy="7" r="2"/><circle cx="9" cy="17" r="2"/>',
    // Tri des cartes statistiques, icones explorateur exactes :
    // alpha croissant, etoile pour la moyenne decroissante. Le
    // compte prend l'icone du domaine, livre ferme cote lectures,
    // cartes cote Card Maker, parametre par le plugin.
    "tri-alpha":
      '<path d="M5 19V6l4 13M6.2 14h2.6M14 6h6l-6 7h6M14 18h6"/>',
    "tri-moyenne":
      '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.2 1.1 6-5.5-2.9-5.5 2.9' +
      ' 1.1-6L3.2 9.4l6.1-.8Z"/>',
    "livre-ferme":
      '<rect x="6" y="3" width="13" height="18" rx="2"/>' +
      '<path d="M9.5 3v18"/>',
    grille:
      '<rect x="4" y="4" width="7" height="7" rx="1.5"/>' +
      '<rect x="13" y="4" width="7" height="7" rx="1.5"/>' +
      '<rect x="4" y="13" width="7" height="7" rx="1.5"/>' +
      '<rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    liste:
      '<path d="M9 6h11M9 12h11M9 18h11"/>' +
      '<circle cx="4.5" cy="6" r="0.5" fill="currentColor"/>' +
      '<circle cx="4.5" cy="12" r="0.5" fill="currentColor"/>' +
      '<circle cx="4.5" cy="18" r="0.5" fill="currentColor"/>',
    // Fleche de reinitialisation explorateur exacte, arc ouvert
    // pointe en haut a gauche detachee de la base. L'ancien arc
    // miroir du commun est corrige vers ce modele prouve au doigt.
    reinitialiser:
      '<path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3"/>' +
      '<path d="M4 4.2v4.4h4.4"/>',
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
    envoyer: '<path d="M12 19V5"/><path d="M5 12l7-7 7 7"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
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
 * Module partage obsidian-iphone-utils : moteur de filtres a chips.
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

  /*
   * Tri des agregats d'une carte statistiques, logique pure
   * testable en Node, patron explorateur : trois criteres
   * combinables dans l'ordre touche, le premier touche est la
   * priorite 1, le suivant departage, pastille 1 2 3 cote UI.
   * Alpha croissant francais numerique sur le label affiche,
   * compte decroissant, moyenne decroissante (etoile, comme le
   * score explorateur), moyenne absente toujours en dernier.
   * Aucun critere : ordre d'origine preserve, le plugin garde
   * son ordre metier. Egalite complete : ordre d'origine.
   */
  const CRITERES_TRI = ["alpha", "compte", "moyenne"];

  function basculerCritere(criteres, critere) {
    const liste = (criteres || []).filter((c) =>
      CRITERES_TRI.includes(c));
    if (!CRITERES_TRI.includes(critere)) return liste;
    return liste.includes(critere)
      ? liste.filter((c) => c !== critere)
      : liste.concat([critere]);
  }

  function labelAgregat(ligne) {
    if (!ligne) return "";
    if (ligne.label !== undefined && ligne.label !== null) {
      return String(ligne.label);
    }
    if (ligne.nom !== undefined && ligne.nom !== null) {
      return String(ligne.nom);
    }
    return String(ligne.valeur === undefined ? "" : ligne.valeur);
  }

  function trierAgregats(lignes, criteres) {
    const actifs = (criteres || []).filter((c) =>
      CRITERES_TRI.includes(c));
    return (lignes || [])
      .map((ligne, index) => ({ ligne, index }))
      .sort((a, b) => {
        for (const critere of actifs) {
          let ecart = 0;
          if (critere === "alpha") {
            ecart = labelAgregat(a.ligne).localeCompare(
              labelAgregat(b.ligne), "fr", { numeric: true });
          } else if (critere === "compte") {
            ecart = (Number(b.ligne.compte) || 0) -
              (Number(a.ligne.compte) || 0);
          } else if (critere === "moyenne") {
            const ma = a.ligne.moyenne;
            const mb = b.ligne.moyenne;
            const va = ma === null || ma === undefined ||
              !Number.isFinite(Number(ma)) ? null : Number(ma);
            const vb = mb === null || mb === undefined ||
              !Number.isFinite(Number(mb)) ? null : Number(mb);
            if (va === null && vb === null) ecart = 0;
            else if (va === null) ecart = 1;
            else if (vb === null) ecart = -1;
            else ecart = vb - va;
          }
          if (ecart !== 0) return ecart;
        }
        return a.index - b.index;
      })
      .map((entree) => entree.ligne);
  }

  return { createEngine, sansAccents, CRITERES_TRI,
    basculerCritere, trierAgregats };
})();


/*
 * Module partage obsidian-iphone-utils : chrome natif Obsidian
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
    /* Panneau ouvert complet, fiche ou ajout, explorateur
       plugin.js panneauOuvert : le clavier n'est une
       interruption a respecter que hors panneau. Repli sur
       isSheetOpen pour les consommateurs existants. */
    const isPanelOpen = options.isPanelOpen || isSheetOpen;
    /* Etat navigation native publie, explorateur
       navNativeBloquante : des qu'Obsidian revele son chrome,
       les boutons natifs vivent a la hauteur des pilules du
       haut, y62. L'etat bloquante part tout de suite, le pont
       deplace les pilules sous la zone native, cliquables au
       premier tap, et la geometrie est repoussee a chaque
       changement. onEtat(etat) en option, aucun effet sans. */
    const onEtat = options.onEtat || null;
    let observer = null;
    let timers = [];
    let generation = 0;
    let hiddenByUs = false;
    let revealedByUser = false;
    let navNativeBloquante = false;
    let attempts = [];

    function etat() {
      return { navNativeBloquante,
        navNativeMasquee: isHidden(),
        chromeNative: hasNativeChrome(),
        masqueeParNous: hiddenByUs,
        reveleeParUtilisateur: revealedByUser };
    }
    function publierEtat() {
      if (onEtat) onEtat(etat());
    }
    function poserBloquante(valeur) {
      navNativeBloquante = Boolean(valeur);
      publierEtat();
    }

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
      return keyboard && !isPanelOpen();
    }

    function execute(attempt) {
      if (!isActive() || !hasNativeChrome()) return;
      if (isHidden()) {
        hiddenByUs = true;
        revealedByUser = false;
        poserBloquante(false);
        return;
      }
      if (interruption()) {
        poserBloquante(true);
        schedule(700, attempt);
        return;
      }
      const now = Date.now();
      attempts = attempts.filter((x) => now - x < 10000);
      if (attempts.length >= 12) {
        poserBloquante(true);
        schedule(Math.max(250, 10000 - (now - attempts[0])), 0);
        return;
      }
      const navbar = app && app.mobileNavbar;
      if (!navbar || typeof navbar.hideNavigation !== "function") {
        poserBloquante(true);
        return;
      }
      attempts.push(now);
      try {
        navbar.hideNavigation();
      } catch (e) { /* API interne absente ou changee. */ }
      /* Geometrie repoussee des la tentative, comme
         l'explorateur apres chaque executerMasquage. */
      publierEtat();
      const gen = generation;
      const w = win();
      if (!w) return;
      const timer = w.setTimeout(() => {
        timers = timers.filter((t) => t !== timer);
        if (gen !== generation || !isActive()) return;
        if (isHidden()) {
          hiddenByUs = true;
          revealedByUser = false;
          poserBloquante(false);
        } else {
          poserBloquante(true);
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
          poserBloquante(false);
        } else if (hiddenByUs || revealedByUser) {
          // Tap qui revele les boutons Obsidian : pilules
          // deplacees tout de suite, etat bloquante publie
          // avant le remasquage, deux frames, reprises bornees.
          revealedByUser = true;
          poserBloquante(true);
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
        poserBloquante(false);
        return;
      }
      poserBloquante(true);
      scheduleTwoFrames(0);
    }

    function restore() {
      cancelScheduled();
      attempts = [];
      revealedByUser = false;
      poserBloquante(false);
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

    return { hide, restore, destroy, isHidden, etat,
      isBloquante: () => navNativeBloquante };
  }

  /*
   * Chrome d'interface : tap vide bascule, defilement masque.
   * Geste complet debugue dans l'explorateur, pas un simple
   * click : pointerdown, move, up suivis, deplacement de plus
   * de 10 px lu comme defilement qui masque, tap de 500 ms
   * maximum, momentum de defilement ignore, selection de texte
   * respectee, second doigt annule, panneau ouvert ferme au
   * tap dehors sans basculer, molette et scroll masquent.
   * Cartes, boutons, champs, panneaux et fiche ne declenchent
   * jamais le basculement. Le chat de fiche ne fait pas partie
   * de ce chrome et reste toujours visible.
   * options : root (element qui recoit les gestes, capture),
   * shell() -> element portant la classe de masquage,
   * hiddenClass, interactiveSelector, isSheetOpen(),
   * isPanelOpen(), onTapOutsidePanel(), onChange(visible),
   * containers() -> elements a passer en aria-hidden et inert
   * quand masque, isBlocked() -> geste interdit (fiche, voile,
   * champ focalise, ecran large), onHide() -> fermer le
   * panneau filtres quand le chrome se masque, scrollTop() ->
   * position du conteneur qui defile vraiment quand ce n'est
   * pas root (shell fixe plein ecran de Card Maker), defaut
   * root.scrollTop.
   * Repli click conserve pour les environnements sans pointer
   * events, ignore s'il suit un geste pointer deja traite.
   */
  function createInterfaceChrome(options) {
    const root = options.root;
    const hiddenClass = options.hiddenClass || "chrome-masque";
    const interactive = options.interactiveSelector ||
      "button, a, input, select, textarea, label, [role='button']";
    let visible = true;
    let lastScrollTop = 0;
    let ignoreScrollUntil = 0;
    let geste = null;
    let dernierDefilement = -10000;
    let dernierGesteDefilement = -10000;
    let dernierGesteTraite = 0;

    function apply() {
      const shell = options.shell && options.shell();
      if (shell) shell.classList.toggle(hiddenClass, !visible);
      if (options.containers) {
        for (const el of options.containers() || []) {
          if (!el) continue;
          el.setAttribute("aria-hidden", visible ? "false" : "true");
          if ("inert" in el) el.inert = !visible;
        }
      }
      if (!visible && options.onHide) options.onHide();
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
    function positionScroll() {
      return options.scrollTop ? options.scrollTop() : root.scrollTop;
    }
    function ignoreScroll(ms) {
      ignoreScrollUntil = Date.now() + (ms || 400);
      lastScrollTop = positionScroll();
    }
    function bloque() {
      if (options.isSheetOpen && options.isSheetOpen()) return true;
      if (options.isBlocked && options.isBlocked()) return true;
      return false;
    }
    function cibleVide(cible) {
      return Boolean(cible && cible.closest &&
        !cible.closest(interactive));
    }
    function maintenant() {
      return typeof performance !== "undefined" && performance.now
        ? performance.now() : Date.now();
    }

    function onPointerDown(event) {
      if (bloque() || event.isPrimary === false) {
        geste = null;
        return;
      }
      if (geste && geste.id !== event.pointerId) {
        geste.annule = true;
        return;
      }
      geste = { id: event.pointerId, x: event.clientX,
        y: event.clientY, debut: maintenant(),
        cible: event.target, bouge: false, annule: false,
        momentum: maintenant() - dernierDefilement < 250 };
    }
    function onPointerMove(event) {
      if (!geste || geste.id !== event.pointerId) return;
      const dx = event.clientX - geste.x;
      const dy = event.clientY - geste.y;
      if (Math.hypot(dx, dy) > 10) {
        geste.bouge = true;
        dernierGesteDefilement = maintenant();
        if (!bloque() && visible) hide();
      }
    }
    function onPointerUp(event) {
      if (!geste || geste.id !== event.pointerId) return;
      const g = geste;
      geste = null;
      if (g.bouge || g.annule || g.momentum ||
          maintenant() - g.debut > 500 || bloque()) return;
      const doc = root.ownerDocument;
      const selection = doc && doc.defaultView &&
        doc.defaultView.getSelection &&
        String(doc.defaultView.getSelection() || "");
      if (selection) return;
      dernierGesteTraite = Date.now();
      if (options.isPanelOpen && options.isPanelOpen()) {
        if (cibleVide(g.cible) && options.onTapOutsidePanel) {
          options.onTapOutsidePanel();
        }
        return;
      }
      if (cibleVide(g.cible)) toggle();
    }
    function onPointerCancel() { geste = null; }
    function onWheel(event) {
      if (bloque()) return;
      if (event.target && event.target.closest &&
          options.scrollIgnoreSelector &&
          event.target.closest(options.scrollIgnoreSelector)) return;
      if (Math.abs(event.deltaX || 0) + Math.abs(event.deltaY || 0) > 4) {
        dernierGesteDefilement = maintenant();
        if (visible) hide();
      }
    }
    function onClick(event) {
      // Repli sans pointer events, jamais en double du geste.
      if (Date.now() - dernierGesteTraite < 700) return;
      if (bloque()) return;
      if (!cibleVide(event.target)) return;
      if (options.isPanelOpen && options.isPanelOpen()) {
        if (options.onTapOutsidePanel) options.onTapOutsidePanel();
        return;
      }
      toggle();
    }
    function onScroll(event) {
      dernierDefilement = maintenant();
      const top = positionScroll();
      const delta = top - lastScrollTop;
      lastScrollTop = top;
      if (Date.now() < ignoreScrollUntil) return;
      if (bloque() || !visible) return;
      if (event && event.target && event.target !== root &&
          event.target.closest && options.scrollIgnoreSelector &&
          event.target.closest(options.scrollIgnoreSelector)) return;
      if (Math.abs(delta) > 4 ||
          maintenant() - dernierGesteDefilement < 1500) hide();
    }

    root.addEventListener("pointerdown", onPointerDown, true);
    root.addEventListener("pointermove", onPointerMove, true);
    root.addEventListener("pointerup", onPointerUp, true);
    root.addEventListener("pointercancel", onPointerCancel, true);
    root.addEventListener("wheel", onWheel,
      { capture: true, passive: true });
    root.addEventListener("click", onClick);
    root.addEventListener("scroll", onScroll,
      { capture: true, passive: true });
    apply();

    function destroy() {
      root.removeEventListener("pointerdown", onPointerDown, true);
      root.removeEventListener("pointermove", onPointerMove, true);
      root.removeEventListener("pointerup", onPointerUp, true);
      root.removeEventListener("pointercancel", onPointerCancel, true);
      root.removeEventListener("wheel", onWheel, true);
      root.removeEventListener("click", onClick);
      root.removeEventListener("scroll", onScroll, true);
    }
    return { show, hide, toggle, isVisible, ignoreScroll, apply, destroy };
  }

  /*
   * Geometrie du haut, planchers Dynamic Island independants
   * des insets mesures : la sonde peut rendre zero, un zero
   * mesure n'est pas une verite. Ilot environ y11 a 48,
   * controles a partir de y62, contenu des y68, sliders du
   * haut a y120, reserve jusqu'a y112. Chaque mesure bornee.
   * mesures : {zoneSure, hautEntete, basEntete, gaucheEntete,
   * droiteEntete, zoneSureBas, telephone}
   */
  function geometrieHaut(mesures) {
    const m = mesures || {};
    const borner = (v, max, defaut) => {
      if (v === null || v === undefined) return defaut;
      const n = Number(v);
      return isFinite(n) ? Math.max(0, Math.min(max, n)) : defaut;
    };
    const telephone = m.telephone !== false;
    const zoneSure = Math.max(telephone ? 59 : 0,
      borner(m.zoneSure, 90, 59));
    const basEntete = Math.max(telephone ? 112 : 0, zoneSure,
      borner(m.basEntete, 240, 112));
    const hautEntete = Math.max(telephone ? 62 : 0,
      Math.min(basEntete, borner(m.hautEntete, 240, 62)));
    const gaucheEntete = borner(m.gaucheEntete, 200, 64);
    const droiteEntete = Math.max(gaucheEntete + 120,
      borner(m.droiteEntete, 1200, 286));
    return {
      zoneSure,
      hautEntete,
      basEntete,
      gaucheEntete,
      droiteEntete,
      zoneSureBas: borner(m.zoneSureBas, 90, 34),
      reserveContenu: zoneSure + 9,
      slidersHaut: basEntete + 8,
      margeCoin: 18,
      dockBas: 18,
      utilitaireBas: 92,
    };
  }

  return { createNativeChrome, createInterfaceChrome, geometrieHaut };
})();


/*
 * Module partage obsidian-iphone-utils : hote iframe et pont
 * postMessage entre le parent Obsidian et l'interface du plugin.
 *
 * Fait de plateforme prouve dans l'explorateur de lectures :
 * l'interface vit dans une iframe srcdoc sandbox allow-scripts,
 * ses touchers ne remontent pas au document hote, donc aucun
 * flash du chrome natif Obsidian 1.16 au toucher haut ou bas,
 * et le CSS hote ne l'atteint pas. Le parent garde le vault,
 * la geometrie et l'ecriture, l'iframe rend tout.
 *
 * Deux cotes, un seul module :
 * - creerHoteIframe(options) cote parent : cree l'iframe avec
 *   decalage haut mesure, fond anthracite, ecoute les intentions
 *   typees, repond avec le meme identifiant, pousse l'etat et
 *   les geometries haut et clavier, sondage clavier borne au
 *   focus, nettoyage complet a la fermeture.
 * - creerPontIframe(options) cote iframe : intentions typees
 *   avec identifiant de requete et repli borne si le parent ne
 *   repond pas, signal d'etat d'interface, reception de l'etat
 *   et des geometries pousses par le parent.
 *
 * Protocole, prefixe propre a chaque plugin en option :
 *   prefixe:pret, prefixe:etat, prefixe:geometrie,
 *   prefixe:geometrie-clavier, prefixe:intention,
 *   prefixe:resultat, prefixe:progres, prefixe:annulation,
 *   prefixe:etat-interface, prefixe:clavier-focus,
 *   prefixe:clavier-blur. Geometrie en forme plate prouvee
 *   explorateur plus objet geometrie imbrique, compatibilite
 *   des consommateurs existants.
 * Aucun vocabulaire metier ici : titre, classes, document,
 * etat initial et gestionnaires d'intentions arrivent en
 * options. Copie vendoree, voir src/shared/VERSION.
 */
const HoteIframePartage = (() => {
  function borner(v, max, defaut) {
    if (v === null || v === undefined) return defaut;
    const n = Number(v);
    return isFinite(n) ? Math.max(0, Math.min(max, n)) : defaut;
  }

  function nombre(v) {
    const n = Number(v);
    return isFinite(n) ? n : null;
  }

  /* Geometrie du haut cote parent : decalage de l'iframe sous
     l'en-tete Obsidian plus la geometrie partagee du module
     chrome-natif, planchers Dynamic Island inclus. Pure et
     testable en Node, la base arrive en option ou depuis la
     constante globale du bundle. */
  function calculerGeometrieHaut(mesures, base) {
    const m = mesures || {};
    const fonctionBase = typeof base === "function" ? base
      : (typeof ChromeNatifPartage !== "undefined" &&
         ChromeNatifPartage.geometrieHaut);
    const geo = fonctionBase ? fonctionBase(m) : {
      basEntete: 112, hautEntete: 62, zoneSure: 59,
      reserveContenu: 68, margeCoin: 18, gaucheEntete: 64,
      droiteEntete: 286, zoneSureBas: 34,
    };
    const decalage = borner(m.hautVue, 320, 106);
    const insetHautNatif = borner(m.insetHautNatif, 240, 0);
    /* Inset bas natif a zero par decision explicite, comme
       l'explorateur : aucune reserve native en bas, marge de
       coin 18 px seulement. La sonde lit quand meme la barre
       native, hauteurBarreNative bornee, transmise pour le
       diagnostic et un futur changement de decision. Un
       consommateur peut forcer une autre valeur en option
       insetBasNatif, defaut zero. */
    const insetBasNatif = borner(m.insetBasNatif, 180, 0);
    const hauteurBarreNative = borner(m.hauteurBarreNative, 180, 0);
    return { decalage,
      basEntete: Math.max(geo.basEntete, insetHautNatif),
      hautEntete: geo.hautEntete, zoneSure: geo.zoneSure,
      zoneSureHaut: geo.zoneSure,
      reserveContenu: geo.reserveContenu, margeCoin: geo.margeCoin,
      gaucheEntete: geo.gaucheEntete, droiteEntete: geo.droiteEntete,
      insetHautNatif, insetBasNatif, hauteurBarreNative,
      zoneSureBas: geo.zoneSureBas,
      chromeNative: Boolean(m.chromeNative),
      navNativeMasquee: Boolean(m.navNativeMasquee),
      navNativeBloquante: Boolean(m.navNativeBloquante),
      variablesTheme: (m.variablesTheme &&
        typeof m.variablesTheme === "object")
        ? Object.assign({}, m.variablesTheme) : {} };
  }

  /* Geometrie clavier cote parent, pure : l'iframe sandboxee
     ne voit pas le clavier, seul le parent voit le webview
     retrecir. leveeIframe est la hauteur dont le bas visible
     remonte dans l'iframe, le chat s'y relache au pixel. */
  function calculerGeometrieClavier(entree) {
    const e = entree || {};
    const innerH = nombre(e.innerHeight);
    const vvH = nombre(e.vvHeight);
    const vvOffsetTop = nombre(e.vvOffsetTop) || 0;
    const iframeTop = nombre(e.iframeTop);
    const iframeBottom = nombre(e.iframeBottom);
    const basVisible = vvH !== null && vvH > 0
      ? vvOffsetTop + vvH : innerH;
    return { innerH, innerW: nombre(e.innerWidth), vvH, vvOffsetTop,
      vvScale: nombre(e.vvScale), iframeTop, iframeBottom,
      iframeH: iframeTop !== null && iframeBottom !== null
        ? iframeBottom - iframeTop : null,
      basVisible,
      leveeIframe: iframeBottom !== null && basVisible !== null
        ? Math.max(0, Math.round(iframeBottom - basVisible)) : null };
  }

  function signatureGeometrieClavier(geometrie) {
    const g = geometrie || {};
    return [g.innerH, g.vvH, g.vvOffsetTop, g.iframeTop,
      g.iframeBottom].join("/");
  }

  /* JSON sur pour un script embarque, explorateur
     jsonPourScript : chevrons, esperluette et separateurs de
     ligne echappes, les donnees de notes ne peuvent pas
     fermer le script ni casser le document. */
  function jsonPourScript(valeur) {
    return JSON.stringify(valeur)
      .replace(/</g, "\\u003c")
      .replace(/>/g, "\\u003e")
      .replace(/&/g, "\\u0026")
      .replace(/\u2028/g, "\\u2028")
      .replace(/\u2029/g, "\\u2029");
  }

  /* Donnees initiales embarquees dans le document, modele
     explorateur : chaque marqueur exactement une fois,
     echec bruyant sinon, un seul passage de remplacement,
     les motifs presents dans les donnees ne sont jamais
     reinterpretes. valeurs : {marqueur: chaine deja sure},
     jsonPourScript pour les donnees. */
  function remplacerMarqueurs(documentIframe, valeurs) {
    const cles = Object.keys(valeurs || {});
    for (const cle of cles) {
      const compte = String(documentIframe).split(cle).length - 1;
      if (compte !== 1) {
        throw new Error("Marqueur absent ou double : " + cle);
      }
    }
    if (!cles.length) return documentIframe;
    const motif = new RegExp(cles.map((cle) =>
      cle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|"), "g");
    return String(documentIframe).replace(motif,
      (marqueur) => valeurs[marqueur]);
  }

  /* Application de la geometrie cote pont, explorateur
     bridge.js : variables CSS bornees, planchers Dynamic
     Island cote iframe aussi, defense en profondeur si le
     parent transmet des zeros, variables theme validees en
     longueur et motif avant de poser --obsidian-*, classes
     chrome sur body dont nav-native-bloquante, pilules
     deplacees quand Obsidian revele son chrome.
     options : document, fenetre, telephone (defaut largeur
     sous 760), prefixeVariablesTheme (defaut --obsidian-).
     Rend les valeurs posees, testable. */
  function appliquerGeometrieIframe(geometrie, options) {
    const g = geometrie || {};
    const opts = options || {};
    const doc = opts.document ||
      (typeof document !== "undefined" ? document : null);
    const win = opts.fenetre ||
      (doc && doc.defaultView) ||
      (typeof window !== "undefined" ? window : null);
    const telephone = opts.telephone !== undefined
      ? Boolean(opts.telephone)
      : Boolean(win && win.innerWidth < 760);
    const variables = {
      "--haut-entete": [g.hautEntete, 240],
      "--bas-entete": [g.basEntete, 240],
      "--gauche-entete": [g.gaucheEntete, 200],
      "--droite-entete": [g.droiteEntete, 1200],
      "--zone-sure": [g.zoneSureHaut !== undefined
        ? g.zoneSureHaut : g.zoneSure, 90],
      "--zone-sure-bas": [g.zoneSureBas, 90],
      "--inset-bas-natif": [g.insetBasNatif, 180],
    };
    const planchers = telephone ? {
      "--haut-entete": 62, "--bas-entete": 112,
      "--zone-sure": 59 } : {};
    const posees = {};
    const racine = doc && doc.documentElement;
    for (const nom of Object.keys(variables)) {
      const valeur = Number(variables[nom][0]);
      if (!isFinite(valeur)) continue;
      const bornee = Math.max(planchers[nom] || 0,
        Math.min(variables[nom][1], valeur));
      posees[nom] = bornee;
      if (racine && racine.style) {
        racine.style.setProperty(nom, bornee + "px");
      }
    }
    const prefixeTheme = opts.prefixeVariablesTheme || "--obsidian-";
    if (g.variablesTheme && typeof g.variablesTheme === "object") {
      for (const nom of Object.keys(g.variablesTheme)) {
        const valeur = g.variablesTheme[nom];
        if (typeof valeur === "string" && valeur.length <= 80 &&
            /^[#a-zA-Z0-9(),. %+-]+$/.test(valeur) &&
            /^[a-zA-Z0-9-]+$/.test(nom)) {
          posees[prefixeTheme + nom] = valeur;
          if (racine && racine.style) {
            racine.style.setProperty(prefixeTheme + nom, valeur);
          }
        }
      }
    }
    const classes = {
      "chrome-native": Boolean(g.chromeNative),
      "nav-native-masquee": Boolean(g.navNativeMasquee),
      "nav-native-bloquante": Boolean(g.navNativeBloquante),
    };
    if (doc && doc.body && doc.body.classList) {
      for (const nom of Object.keys(classes)) {
        doc.body.classList.toggle(nom, classes[nom]);
      }
    }
    return { variables: posees, classes };
  }

  /* Nettoyage chrome cote plugin au dechargement, liste
     prouvee explorateur : classes actif et panneau retirees
     du body, navigation restauree par le gestionnaire chrome
     du plugin, observateur deconnecte par son destroy. */
  function nettoyerChromePlugin(options) {
    const opts = options || {};
    const doc = opts.document ||
      (typeof document !== "undefined" ? document : null);
    if (doc && doc.body && doc.body.classList) {
      for (const nom of ["omc-actif", "omc-panneau-ouvert"]
          .concat(opts.classes || [])) {
        if (nom) doc.body.classList.remove(nom);
      }
    }
  }

  /* Pont cote iframe. options : prefixe, fenetre (defaut la
     fenetre globale), delaiReponse en ms (defaut 15000),
     messageSansReponse, surEtat(etat), surGeometrie(geometrie),
     surGeometrieClavier(geometrie), appliquerGeometrie true ou
     options de appliquerGeometrieIframe, gardeSource (defaut
     vrai, explorateur bridge.js : tout message hors parent
     ignore). */
  function creerPontIframe(options) {
    const opts = options || {};
    const prefixe = opts.prefixe || "omc";
    const fenetre = opts.fenetre ||
      (typeof window !== "undefined" ? window : null);
    const delai = opts.delaiReponse > 0 ? opts.delaiReponse : 15000;
    const messageSansReponse = opts.messageSansReponse ||
      "Parent sans réponse, rien n'a été écrit.";
    let prochainId = 1;
    const enAttente = new Map();
    let detruit = false;
    let derniereGeometrie = null;
    let derniereGeometrieClavier = null;

    function poster(message) {
      if (fenetre && fenetre.parent &&
          typeof fenetre.parent.postMessage === "function") {
        fenetre.parent.postMessage(message, "*");
      }
    }

    /* Intention typee avec identifiant. options.surProgres
       recoit les progres du parent par le meme identifiant,
       explorateur telechargement-progres et recherche-etat.
       La promesse porte .id et .annuler() : annulation par
       identifiant envoyee au parent, qui la transmet au
       gestionnaire par le contexte d'intention. */
    function intention(nom, payload, optionsIntention) {
      const id = prochainId++;
      const promesse = new Promise((resolve) => {
        if (detruit) {
          resolve({ ok: false, message: messageSansReponse });
          return;
        }
        const minuteur = setTimeout(() => {
          if (enAttente.has(id)) {
            enAttente.delete(id);
            resolve({ ok: false, message: messageSansReponse });
          }
        }, delai);
        enAttente.set(id, { resolve, minuteur,
          surProgres: optionsIntention &&
            optionsIntention.surProgres });
        poster({ type: prefixe + ":intention", id,
          intention: nom, payload: payload || {} });
      });
      promesse.id = id;
      promesse.annuler = () => {
        poster({ type: prefixe + ":annulation", id });
      };
      return promesse;
    }

    /* Intention sans reponse attendue, identifiant zero, par
       exemple une notice affichee par le parent. */
    function notifier(nom, payload) {
      poster({ type: prefixe + ":intention", id: 0,
        intention: nom, payload: payload || {} });
    }

    function signalerEtat(etat) {
      poster({ type: prefixe + ":etat-interface", etat });
    }

    /* Focus et blur clavier signales au parent, explorateur
       clavier-focus et clavier-blur : le parent sonde sa
       geometrie dans les deux cas, descente suivie comme la
       montee, sans passer par une intention a reponse. */
    function signalerClavier(phase) {
      if (phase !== "focus" && phase !== "blur") return;
      poster({ type: prefixe + ":clavier-" + phase });
    }

    function surMessage(e) {
      /* Garde source parent, explorateur bridge.js : etat,
         geometrie et resultats ne viennent que du parent. */
      if (opts.gardeSource !== false && fenetre &&
          fenetre.parent && e && e.source !== fenetre.parent) {
        return;
      }
      const data = (e && e.data) || {};
      if (data.type === prefixe + ":etat") {
        if (opts.surEtat) opts.surEtat(data.etat);
      } else if (data.type === prefixe + ":geometrie") {
        /* Forme plate prouvee plus objet imbrique : fusion,
           les champs plats gagnent, un seul objet livre. */
        const geometrie = Object.assign({}, data.geometrie, data);
        delete geometrie.type;
        delete geometrie.geometrie;
        derniereGeometrie = geometrie;
        if (opts.appliquerGeometrie) {
          appliquerGeometrieIframe(geometrie,
            opts.appliquerGeometrie === true
              ? { fenetre } : opts.appliquerGeometrie);
        }
        if (opts.surGeometrie) opts.surGeometrie(geometrie);
      } else if (data.type === prefixe + ":geometrie-clavier") {
        derniereGeometrieClavier = data.geometrie;
        if (opts.surGeometrieClavier) {
          opts.surGeometrieClavier(data.geometrie);
        }
      } else if (data.type === prefixe + ":progres") {
        const attente = enAttente.get(data.id);
        if (attente && attente.surProgres) {
          attente.surProgres(data.progres);
        }
      } else if (data.type === prefixe + ":resultat") {
        const attente = enAttente.get(data.id);
        if (attente) {
          enAttente.delete(data.id);
          clearTimeout(attente.minuteur);
          attente.resolve(data.resultat);
        }
      }
    }

    if (fenetre && typeof fenetre.addEventListener === "function") {
      fenetre.addEventListener("message", surMessage);
    }

    return {
      intention,
      notifier,
      signalerEtat,
      signalerClavier,
      pret: () => poster({ type: prefixe + ":pret" }),
      enAttente: () => enAttente.size,
      get geometrie() { return derniereGeometrie; },
      get geometrieClavier() { return derniereGeometrieClavier; },
      detruire() {
        detruit = true;
        if (fenetre &&
            typeof fenetre.removeEventListener === "function") {
          fenetre.removeEventListener("message", surMessage);
        }
        for (const attente of enAttente.values()) {
          clearTimeout(attente.minuteur);
          attente.resolve({ ok: false, message: messageSansReponse });
        }
        enAttente.clear();
      },
    };
  }

  /* Hote cote parent. options : conteneur, documentIframe,
     titre, prefixe, palette, classes {vue, cadre, feuille,
     actif, panneauOuvert, pleinEcran}, etatInterfaceInitial,
     etatPourIframe(), surIntention(nom, payload, hote,
     contexte {id, progres, annulation}), surEtatInterface(etat),
     surPret(hote), avantDocument(), apresDocument(),
     navigationNativeMasquee(), navigationNativeBloquante(),
     variablesTheme [[cle, --variable]] en option, defaut les
     quatre de l'explorateur, vueActive() garde du panneau
     ouvert, geometrieHautBase, enregistrerEcouteur(cible,
     type, fn) pour brancher registerDomEvent du plugin, sinon
     addEventListener avec nettoyage a detruire(). */
  function creerHoteIframe(options) {
    const opts = options || {};
    const prefixe = opts.prefixe || "omc";
    const classes = opts.classes || {};
    const conteneur = opts.conteneur;
    const doc = conteneur && conteneur.ownerDocument;
    const win = doc && doc.defaultView;
    let iframe = null;
    let etatInterface = opts.etatInterfaceInitial || {};
    let geometrieHaut = calculerGeometrieHaut(null,
      opts.geometrieHautBase);
    let sondageClavier = null;
    let derniereSignatureClavier = null;
    let detruit = false;
    let panneauOuvert = false;
    let pleinEcran = false;
    let dernierDocument = null;
    let suspendreRafraichissement = false;
    const annulations = new Map();
    const ecouteurs = [];

    function ecouter(cible, type, fn) {
      if (!cible) return;
      if (typeof opts.enregistrerEcouteur === "function") {
        opts.enregistrerEcouteur(cible, type, fn);
      } else if (typeof cible.addEventListener === "function") {
        cible.addEventListener(type, fn);
        ecouteurs.push({ cible, type, fn });
      }
    }

    function feuille() {
      return conteneur && typeof conteneur.closest === "function"
        ? conteneur.closest(".workspace-leaf") : null;
    }

    function appliquerGeometrieHaut() {
      const f = feuille();
      const entete = f && f.querySelector
        ? f.querySelector(".view-header") : null;
      let zoneSure = 0;
      let zoneSureBas = 0;
      let insetHautNatif = 0;
      let hauteurBarreNative = 0;
      let variablesTheme = {};
      if (doc && doc.body && win &&
          typeof win.getComputedStyle === "function") {
        const sonde = doc.createElement("div");
        sonde.style.cssText = "position:fixed;top:0;left:0;width:0;" +
          "visibility:hidden;pointer-events:none;" +
          "padding-top:var(--safe-area-inset-top," +
          "env(safe-area-inset-top, 0px));" +
          "padding-bottom:var(--safe-area-inset-bottom," +
          "env(safe-area-inset-bottom, 0px));" +
          "margin-top:var(--native-header-inset, 0px);" +
          "margin-bottom:var(--navbar-height, 0px);" +
          "height:var(--mobile-toolbar-height, 0px)";
        doc.body.appendChild(sonde);
        const styleSonde = win.getComputedStyle(sonde);
        zoneSure = parseFloat(styleSonde.paddingTop) || 0;
        zoneSureBas = parseFloat(styleSonde.paddingBottom) || 0;
        insetHautNatif = parseFloat(styleSonde.marginTop) || 0;
        /* Sonde complete explorateur : barre native lue et
           transmise, plus variables theme du body dans la
           meme passe, validees cote pont avant pose. */
        hauteurBarreNative = Math.max(
          parseFloat(styleSonde.marginBottom) || 0,
          parseFloat(styleSonde.height) || 0);
        const styleTheme = win.getComputedStyle(doc.body);
        const listeTheme = opts.variablesTheme || [
          ["background-primary", "--background-primary"],
          ["text-normal", "--text-normal"],
          ["interactive-accent", "--interactive-accent"],
          ["modal-background", "--modal-background"]];
        for (const paire of listeTheme) {
          const valeur = styleTheme
            .getPropertyValue(paire[1]).trim();
          if (valeur) variablesTheme[paire[0]] = valeur;
        }
        sonde.remove();
      }
      const rectEntete = entete && entete.getBoundingClientRect
        ? entete.getBoundingClientRect() : null;
      const groupeGauche = entete && entete.querySelector
        ? entete.querySelector(".view-header-left") : null;
      const groupeDroite = entete && entete.querySelector
        ? entete.querySelector(".view-actions") : null;
      const rectConteneur = conteneur &&
          conteneur.getBoundingClientRect
        ? conteneur.getBoundingClientRect() : null;
      geometrieHaut = calculerGeometrieHaut({
        hautVue: rectConteneur ? rectConteneur.top : null,
        hautEntete: rectEntete ? rectEntete.top : null,
        basEntete: rectEntete ? rectEntete.bottom : null,
        gaucheEntete: groupeGauche
          ? groupeGauche.getBoundingClientRect().right : null,
        droiteEntete: groupeDroite
          ? groupeDroite.getBoundingClientRect().left : null,
        zoneSure, zoneSureBas, insetHautNatif, hauteurBarreNative,
        variablesTheme,
        chromeNative: Boolean(doc && doc.body &&
          doc.body.classList.contains("has-native-chrome")),
        navNativeMasquee: typeof opts.navigationNativeMasquee ===
            "function"
          ? Boolean(opts.navigationNativeMasquee()) : false,
        navNativeBloquante:
          typeof opts.navigationNativeBloquante === "function"
            ? Boolean(opts.navigationNativeBloquante()) : false,
      }, opts.geometrieHautBase);
      if (f && f.style) {
        f.style.setProperty("--omc-decalage-haut",
          geometrieHaut.decalage + "px");
        f.style.setProperty("--decalage-haut-obsidian",
          geometrieHaut.decalage + "px");
      }
      return geometrieHaut;
    }

    function repondre(message) {
      if (iframe && iframe.contentWindow &&
          typeof iframe.contentWindow.postMessage === "function") {
        iframe.contentWindow.postMessage(message, "*");
      }
    }

    function envoyerGeometrie() {
      /* Forme plate prouvee explorateur, champs au niveau du
         message, plus objet imbrique pour les consommateurs
         existants du commun. */
      repondre(Object.assign({ type: prefixe + ":geometrie" },
        geometrieHaut, { geometrie: geometrieHaut }));
    }

    /* Panneau ouvert, fiche ou ajout, explorateur
       majPanneauOuvert : en-tete Obsidian retire en fondu,
       seulement si la vue est active quand la garde est
       fournie, classe generique plus classe plugin en option. */
    function setPanneauOuvert(ouvert) {
      const actif = typeof opts.vueActive === "function"
        ? Boolean(opts.vueActive()) : true;
      panneauOuvert = Boolean(ouvert) && actif;
      if (doc && doc.body && doc.body.classList) {
        doc.body.classList.toggle("omc-panneau-ouvert",
          panneauOuvert);
        if (classes.panneauOuvert) {
          doc.body.classList.toggle(classes.panneauOuvert,
            panneauOuvert);
        }
      }
      return panneauOuvert;
    }

    /* Plein ecran par-dessus l'en-tete, explorateur retro
       plein : classe cadre generique, declencheur metier
       laisse au pont et au plugin. */
    function setPleinEcran(ouvert) {
      pleinEcran = Boolean(ouvert);
      if (iframe && iframe.classList) {
        iframe.classList.toggle("omc-cadre-plein", pleinEcran);
        if (classes.pleinEcran) {
          iframe.classList.toggle(classes.pleinEcran, pleinEcran);
        }
      }
      return pleinEcran;
    }

    /* Rechargement document garde, explorateur maj : HTML
       identique jamais recharge, suspension pendant ecriture
       ou couverture, resynchronisation silencieuse de la
       reference sans recharger, fiche et defilement
       preserves. Rend vrai si recharge. */
    function majDocument(html, optionsMaj) {
      const force = Boolean(optionsMaj && optionsMaj.force);
      if (!iframe) return false;
      if (!force && suspendreRafraichissement) return false;
      if (!force && html === dernierDocument) return false;
      dernierDocument = html;
      iframe.srcdoc = html;
      return true;
    }
    function setSuspension(suspendu) {
      suspendreRafraichissement = Boolean(suspendu);
      return suspendreRafraichissement;
    }
    function resynchroniserDocument(html) {
      dernierDocument = html;
      suspendreRafraichissement = false;
    }

    /* Progression et annulation par identifiant, cote hote. */
    function progresser(id, progres) {
      repondre({ type: prefixe + ":progres", id, progres });
    }
    function contexteAnnulation(id) {
      if (!annulations.has(id)) {
        annulations.set(id, { annule: false, ecouteurs: [] });
      }
      const entree = annulations.get(id);
      return {
        get annule() { return entree.annule; },
        surAnnulation(fn) {
          if (entree.annule) fn();
          else entree.ecouteurs.push(fn);
        },
      };
    }

    function geometrieClavierParent() {
      const rect = iframe && iframe.getBoundingClientRect
        ? iframe.getBoundingClientRect() : null;
      const vv = win && win.visualViewport;
      return calculerGeometrieClavier({
        innerHeight: win ? win.innerHeight : null,
        innerWidth: win ? win.innerWidth : null,
        vvHeight: vv ? vv.height : null,
        vvOffsetTop: vv ? vv.offsetTop : null,
        vvScale: vv ? vv.scale : null,
        iframeTop: rect ? rect.top : null,
        iframeBottom: rect ? rect.bottom : null,
      });
    }

    function envoyerGeometrieClavier(raison) {
      const geometrie = geometrieClavierParent();
      const signature = signatureGeometrieClavier(geometrie);
      if (signature === derniereSignatureClavier) return;
      derniereSignatureClavier = signature;
      repondre({ type: prefixe + ":geometrie-clavier",
        raison, geometrie });
    }

    /* Sondage borne apres le focus du chat : la geometrie
       clavier arrive par resize et visualViewport, le sondage
       couvre la sequence ou aucun evenement ne part. Une
       seconde maximum, annule a la fermeture. */
    function sonderGeometrieClavier() {
      if (sondageClavier || !win ||
          typeof win.requestAnimationFrame !== "function") return;
      const debut = typeof performance !== "undefined"
        ? performance.now() : Date.now();
      const pas = () => {
        if (detruit) { sondageClavier = null; return; }
        envoyerGeometrieClavier("sondage");
        const maintenant = typeof performance !== "undefined"
          ? performance.now() : Date.now();
        if (maintenant - debut < 1000) {
          sondageClavier = win.requestAnimationFrame(pas);
        } else {
          sondageClavier = null;
        }
      };
      sondageClavier = win.requestAnimationFrame(pas);
    }

    async function envoyerEtat() {
      /* Amorcer la signature clavier sans envoyer : le sondage
         au focus ne transmet que le changement reel, sinon la
         geometrie inchangee annulerait l'anticipation apprise
         du chat dans l'iframe. */
      derniereSignatureClavier =
        signatureGeometrieClavier(geometrieClavierParent());
      const etat = typeof opts.etatPourIframe === "function"
        ? await opts.etatPourIframe() : null;
      repondre({ type: prefixe + ":etat", etat });
      envoyerGeometrie();
      return etat;
    }

    async function surMessage(e) {
      if (!iframe || !e || e.source !== iframe.contentWindow) return;
      const data = e.data || {};
      if (data.type === prefixe + ":pret") {
        /* Handshake complet explorateur : geometrie haut
           recalculee, etat pousse, etat detail metier par
           surPret, signature clavier remise a null puis
           geometrie clavier envoyee raison pret, le pont
           demarre avec sa reference. */
        appliquerGeometrieHaut();
        await envoyerEtat();
        if (opts.surPret) await opts.surPret(hote);
        derniereSignatureClavier = null;
        envoyerGeometrieClavier("pret");
        return;
      }
      if (data.type === prefixe + ":clavier-focus") {
        envoyerGeometrieClavier("focus");
        sonderGeometrieClavier();
        return;
      }
      if (data.type === prefixe + ":clavier-blur") {
        sonderGeometrieClavier();
        return;
      }
      if (data.type === prefixe + ":annulation") {
        const entree = annulations.get(data.id) ||
          { annule: false, ecouteurs: [] };
        entree.annule = true;
        annulations.set(data.id, entree);
        for (const fn of entree.ecouteurs.splice(0)) {
          try { fn(); } catch (e) { /* annulation best effort */ }
        }
        return;
      }
      if (data.type === prefixe + ":etat-interface") {
        etatInterface = data.etat || etatInterface;
        if (opts.surEtatInterface) opts.surEtatInterface(etatInterface);
        return;
      }
      if (data.type !== prefixe + ":intention") return;
      let resultat;
      const contexte = { id: data.id || 0,
        progres: (progres) => progresser(data.id, progres),
        annulation: contexteAnnulation(data.id || 0) };
      try {
        resultat = typeof opts.surIntention === "function"
          ? await opts.surIntention(data.intention,
              data.payload || {}, hote, contexte)
          : { ok: false, message: "Intention inconnue." };
      } catch (error) {
        resultat = { ok: false,
          message: (error && error.message) || "Échec." };
      } finally {
        annulations.delete(data.id || 0);
      }
      if (data.id) {
        repondre({ type: prefixe + ":resultat",
          id: data.id, resultat });
      }
    }

    function ouvrir() {
      if (!conteneur) return null;
      detruit = false;
      if (typeof conteneur.empty === "function") conteneur.empty();
      /* Classe omc et palette sur le conteneur parent, comme
         l'explorateur : les variables --omc-* de la palette
         vivent sur .omc[data-omc-palette], le fond et le cadre
         du parent les lisent, pas seulement l'iframe. */
      const classesVue = ["omc", "omc-vue-hote", classes.vue]
        .filter(Boolean).join(" ");
      if (opts.palette && typeof conteneur.setAttribute ===
          "function") {
        conteneur.setAttribute("data-omc-palette", opts.palette);
      }
      if (typeof conteneur.addClass === "function") {
        for (const nom of classesVue.split(" ")) conteneur.addClass(nom);
      } else if (conteneur.classList) {
        for (const nom of classesVue.split(" ")) {
          conteneur.classList.add(nom);
        }
      }
      const classesCadre = ["omc-cadre", classes.cadre]
        .filter(Boolean).join(" ");
      if (typeof conteneur.createEl === "function") {
        iframe = conteneur.createEl("iframe", {
          cls: classesCadre,
          attr: { sandbox: "allow-scripts",
            title: opts.titre || "" },
        });
      } else if (doc) {
        iframe = doc.createElement("iframe");
        iframe.className = classesCadre;
        iframe.setAttribute("sandbox", "allow-scripts");
        iframe.setAttribute("title", opts.titre || "");
        conteneur.appendChild(iframe);
      }
      ecouter(win, "message", surMessage);
      ecouter(win, "resize", () => {
        appliquerGeometrieHaut();
        envoyerGeometrie();
        envoyerGeometrieClavier("resize-parent");
      });
      if (win && win.visualViewport) {
        const surViewport = () =>
          envoyerGeometrieClavier("viewport-parent");
        ecouter(win.visualViewport, "resize", surViewport);
        ecouter(win.visualViewport, "scroll", surViewport);
      }
      const f = feuille();
      if (f && f.classList) {
        f.classList.add("omc-feuille");
        if (classes.feuille) f.classList.add(classes.feuille);
      }
      if (opts.avantDocument) opts.avantDocument(hote);
      appliquerGeometrieHaut();
      dernierDocument = opts.documentIframe || "";
      if (iframe) iframe.srcdoc = dernierDocument;
      if (opts.apresDocument) opts.apresDocument(hote);
      return iframe;
    }

    function detruire() {
      detruit = true;
      if (sondageClavier && win &&
          typeof win.cancelAnimationFrame === "function") {
        win.cancelAnimationFrame(sondageClavier);
      }
      sondageClavier = null;
      for (const e of ecouteurs) {
        if (typeof e.cible.removeEventListener === "function") {
          e.cible.removeEventListener(e.type, e.fn);
        }
      }
      ecouteurs.length = 0;
      const f = feuille();
      if (f && f.classList) {
        f.classList.remove("omc-feuille");
        if (classes.feuille) f.classList.remove(classes.feuille);
      }
      /* Variables de decalage retirees aussi, residu nomme
         par l'audit des deux cotes. */
      if (f && f.style && f.style.removeProperty) {
        f.style.removeProperty("--omc-decalage-haut");
        f.style.removeProperty("--decalage-haut-obsidian");
      }
      if (iframe && iframe.classList) {
        iframe.classList.remove("omc-cadre-plein");
        if (classes.pleinEcran) {
          iframe.classList.remove(classes.pleinEcran);
        }
      }
      panneauOuvert = false;
      pleinEcran = false;
      suspendreRafraichissement = false;
      annulations.clear();
      nettoyerChromePlugin({ document: doc,
        classes: [classes.actif, classes.panneauOuvert] });
      if (conteneur && conteneur.classList) {
        conteneur.classList.remove("omc");
        conteneur.classList.remove("omc-vue-hote");
        if (classes.vue) conteneur.classList.remove(classes.vue);
      }
      if (conteneur &&
          typeof conteneur.removeAttribute === "function") {
        conteneur.removeAttribute("data-omc-palette");
      }
      if (conteneur && typeof conteneur.empty === "function") {
        conteneur.empty();
      } else if (conteneur) {
        conteneur.innerHTML = "";
      }
      iframe = null;
    }

    const hote = {
      ouvrir,
      detruire,
      appliquerGeometrieHaut,
      envoyerGeometrie,
      envoyerGeometrieClavier,
      sonderGeometrieClavier,
      envoyerEtat,
      repondre,
      geometrieClavierParent,
      setPanneauOuvert,
      setPleinEcran,
      majDocument,
      setSuspension,
      resynchroniserDocument,
      progresser,
      get iframe() { return iframe; },
      get etatInterface() { return etatInterface; },
      get geometrieHaut() { return geometrieHaut; },
      get panneauOuvert() { return panneauOuvert; },
      get pleinEcran() { return pleinEcran; },
      get suspendu() { return suspendreRafraichissement; },
    };
    return hote;
  }

  /* Branchement workspace, explorateur onload : feuille
     active et layout repoussent chrome et geometrie toutes
     vues, layout pret et restauration initiale en crochets.
     options : app, vueType, registerEvent(ev), surChrome(),
     surGeometrieToutesVues(), surRestaurationInitiale().
     Sans registerEvent, branchement direct sans nettoyage
     automatique, a reserver aux tests. */
  function brancherWorkspace(options) {
    const opts = options || {};
    const app = opts.app;
    const workspace = app && app.workspace;
    if (!workspace || typeof workspace.on !== "function") {
      return false;
    }
    const brancher = (nom, fn) => {
      const ev = workspace.on(nom, fn);
      if (typeof opts.registerEvent === "function" && ev) {
        opts.registerEvent(ev);
      }
    };
    brancher("active-leaf-change", () => {
      if (opts.surChrome) opts.surChrome();
    });
    brancher("layout-change", () => {
      if (opts.surGeometrieToutesVues) {
        opts.surGeometrieToutesVues();
      } else if (opts.vueType &&
          typeof workspace.getLeavesOfType === "function") {
        for (const feuille of workspace.getLeavesOfType(opts.vueType)) {
          const vue = feuille && feuille.view;
          if (vue && vue.appliquerGeometrieHaut) {
            vue.appliquerGeometrieHaut();
            if (vue.envoyerGeometrie) vue.envoyerGeometrie();
          }
        }
      }
      if (opts.surChrome) opts.surChrome();
    });
    if (opts.surRestaurationInitiale) {
      opts.surRestaurationInitiale();
    }
    if (typeof workspace.onLayoutReady === "function") {
      workspace.onLayoutReady(() => {
        if (opts.surChrome) opts.surChrome();
      });
    }
    return true;
  }

  return { calculerGeometrieHaut, calculerGeometrieClavier,
    signatureGeometrieClavier, jsonPourScript,
    remplacerMarqueurs, appliquerGeometrieIframe,
    nettoyerChromePlugin, brancherWorkspace,
    creerPontIframe, creerHoteIframe };
})();


/*
 * Module partage obsidian-iphone-utils : composants UI mobiles
 * debugues dans l'explorateur de lectures et repris par Card
 * Maker, parametres par palette (variables --omc-* de
 * commun.css) et par contenu (options). Aucun framework, aucun
 * contenu de plugin code ici : onglets, familles, titres et
 * actions arrivent en parametres.
 *
 * Chaque fonction rend un element DOM construit avec le
 * document fourni (options.document, defaut document global),
 * ce qui permet l'iframe de l'explorateur comme la vue directe
 * de Card Maker. Les icones viennent de icones.js si charge
 * avant, sinon options.icone(nom, taille) -> HTML.
 * Classes omc- de commun.css, prefixe supplementaire possible
 * par options.classe, les classes du plugin restent a lui.
 * Copie vendoree, voir src/shared/VERSION.
 */
const ComposantsPartages = (() => {
  function docDe(options) {
    return (options && options.document) ||
      (typeof document !== "undefined" ? document : null);
  }
  function h(doc, tag, classe, texte) {
    const node = doc.createElement(tag);
    if (classe) node.className = classe;
    if (texte !== undefined && texte !== null) node.textContent = texte;
    return node;
  }
  function iconeHtml(options, nom, taille) {
    if (options && typeof options.icone === "function") {
      return options.icone(nom, taille || 20);
    }
    if (typeof IconesPartagees !== "undefined") {
      return IconesPartagees.svg(nom, taille || 20);
    }
    return "";
  }
  function spanIcone(doc, options, nom, taille) {
    const span = h(doc, "span", "omc-icone");
    span.setAttribute("aria-hidden", "true");
    span.innerHTML = iconeHtml(options, nom, taille);
    return span;
  }
  function badge(doc, nombre, classe) {
    if (!nombre) return null;
    return h(doc, "span", "omc-badge" + (classe ? " " + classe : ""),
      String(nombre));
  }
  function pastille(doc, label, variante) {
    return h(doc, "span",
      "omc-pastille" + (variante ? " omc-pastille-" + variante : ""),
      label);
  }
  function bouton(doc, options, config) {
    const node = h(doc, "button",
      "omc-btn" + (config.classe ? " " + config.classe : ""));
    node.type = "button";
    if (config.icone) {
      node.appendChild(spanIcone(doc, options, config.icone,
        config.tailleIcone));
    }
    if (config.label) {
      node.appendChild(h(doc, "span", "omc-btn-label", config.label));
    }
    if (config.ariaLabel) node.setAttribute("aria-label", config.ariaLabel);
    if (config.titre) node.title = config.titre;
    if (config.disabled) node.disabled = true;
    if (config.onClick) node.addEventListener("click", config.onClick);
    return node;
  }

  /*
   * Dock onglets, pilule verre pleine largeur bottom 18.
   * options : onglets [{key, label, icon, badge}], actif,
   * onChange(key), ariaLabel. Vue d'ouverture la plus a droite
   * et badge masque a zero : choix du plugin, pas du composant.
   */
  function dock(options) {
    const doc = docDe(options);
    const nav = h(doc, "nav",
      "omc-dock" + (options.classe ? " " + options.classe : ""));
    nav.setAttribute("aria-label", options.ariaLabel || "Navigation");
    for (const onglet of options.onglets || []) {
      const actif = options.actif === onglet.key;
      const btn = h(doc, "button",
        "omc-onglet" + (actif ? " omc-onglet-actif" : ""));
      btn.type = "button";
      btn.setAttribute("aria-pressed", actif ? "true" : "false");
      btn.dataset.key = onglet.key;
      if (onglet.icon) btn.appendChild(spanIcone(doc, options, onglet.icon, 20));
      btn.appendChild(h(doc, "span", "omc-onglet-label", onglet.label));
      const b = badge(doc, onglet.badge);
      if (b) btn.appendChild(b);
      btn.addEventListener("click", () => {
        if (options.onChange) options.onChange(onglet.key);
      });
      nav.appendChild(btn);
    }
    return nav;
  }

  /*
   * Rangee utilitaire bottom 92 : a gauche le groupe filtres,
   * a droite la pilule Git et X fusionnes, inchangee. Deux
   * formes a gauche. Forme historique : bouton Filtres avec
   * badge familles actives, fleche de reinitialisation a cote.
   * Mode combo opt-in (filtres.combo), patron explorateur :
   * pilule unique verre padding 3 rayon 999, cellules 44 par
   * 40 filets 1 px, icones 19. Cellule 1 curseurs exacts,
   * badge familles actives masque a zero. Cellule 2 icone du
   * domaine non cliquable, pastille compte resultant toujours
   * visible, zero compris. Cellule 3 fleche reinitialisation
   * arc explorateur, desactivee opacite 0,48 si rien a
   * reinitialiser. Cellule extra optionnelle (filtres.extra
   * {icone, ariaLabel, actif, onClick}), par exemple bascule
   * grille et liste, sans pousser la pilule Git et X.
   * options.filtres {combo, ouvert, badge, compteResultant,
   * iconeDomaine, resetActif, onToggle, onReset, extra},
   * options.git {onClick, label}, options.fermer {onClick,
   * label}. Une vue sans filtres passe filtres: null, la
   * pilule Git et X reste a droite.
   */
  function filetPilule(doc) {
    const sep = h(doc, "span", "omc-pilule-separateur");
    sep.setAttribute("aria-hidden", "true");
    return sep;
  }

  function rangeeUtilitaire(options) {
    const doc = docDe(options);
    const labels = options.labels || {};
    const rangee = h(doc, "div",
      "omc-utilitaire" + (options.classe ? " " + options.classe : ""));
    const gauche = h(doc, "div", "omc-utilitaire-gauche");
    if (options.filtres && options.filtres.combo) {
      const f = options.filtres;
      const combo = h(doc, "div", "omc-pilule-verre omc-combo");
      combo.setAttribute("role", "group");
      combo.setAttribute("aria-label",
        labels.groupeCombo || labels.filtres || "Filtres");
      const curseurs = bouton(doc, options, {
        classe: "omc-combo-cellule omc-btn-curseurs" +
          (f.ouvert ? " actif" : ""),
        icone: "curseurs",
        tailleIcone: 19,
        ariaLabel: labels.filtres || "Filtres",
        titre: labels.filtres || "Filtres",
        onClick: f.onToggle,
      });
      curseurs.setAttribute("aria-expanded", f.ouvert ? "true" : "false");
      const b = badge(doc, f.badge);
      if (b) curseurs.appendChild(b);
      combo.appendChild(curseurs);
      combo.appendChild(filetPilule(doc));
      const centre = h(doc, "span",
        "omc-combo-cellule omc-combo-centre");
      centre.setAttribute("role", "img");
      centre.setAttribute("aria-label",
        (labels.compteResultant || "Résultats") + " : " +
        (f.compteResultant === undefined || f.compteResultant === null
          ? "" : f.compteResultant));
      centre.appendChild(spanIcone(doc, options,
        f.iconeDomaine || "cartes", 19));
      if (f.compteResultant !== undefined &&
          f.compteResultant !== null) {
        centre.appendChild(h(doc, "span", "omc-combo-compte",
          String(f.compteResultant)));
      }
      combo.appendChild(centre);
      combo.appendChild(filetPilule(doc));
      const reset = bouton(doc, options, {
        classe: "omc-combo-cellule omc-btn-reinit" +
          (f.resetActif ? " actif" : ""),
        icone: "reinitialiser",
        tailleIcone: 19,
        ariaLabel: labels.reinitialiser || "Réinitialiser les filtres",
        titre: labels.reinitialiser || "Réinitialiser les filtres",
        disabled: !f.resetActif,
        onClick: f.resetActif ? f.onReset : null,
      });
      combo.appendChild(reset);
      if (f.extra) {
        combo.appendChild(filetPilule(doc));
        const extra = bouton(doc, options, {
          classe: "omc-combo-cellule omc-combo-extra" +
            (f.extra.actif ? " actif" : ""),
          icone: f.extra.icone,
          tailleIcone: 19,
          ariaLabel: f.extra.ariaLabel || "",
          titre: f.extra.ariaLabel || "",
          onClick: f.extra.onClick,
        });
        extra.setAttribute("aria-pressed",
          f.extra.actif ? "true" : "false");
        combo.appendChild(extra);
      }
      gauche.appendChild(combo);
    } else if (options.filtres) {
      const f = options.filtres;
      const btn = bouton(doc, options, {
        classe: "omc-pilule-verre omc-btn-filtres",
        label: labels.filtres || "Filtres",
        icone: "filtres",
        onClick: f.onToggle,
      });
      btn.setAttribute("aria-expanded", f.ouvert ? "true" : "false");
      const b = badge(doc, f.badge);
      if (b) btn.appendChild(b);
      gauche.appendChild(btn);
      if (f.onReset) {
        const reset = bouton(doc, options, {
          classe: "omc-pilule-verre omc-btn-rond omc-btn-reinit" +
            (f.resetActif ? " actif" : ""),
          icone: "reinitialiser",
          ariaLabel: labels.reinitialiser || "Réinitialiser les filtres",
          titre: labels.reinitialiser || "Réinitialiser les filtres",
          onClick: f.onReset,
        });
        gauche.appendChild(reset);
      }
    }
    rangee.appendChild(gauche);
    if (options.git || options.fermer) {
      const pilule = h(doc, "div", "omc-pilule-verre omc-pilule-git-x");
      pilule.setAttribute("role", "group");
      pilule.setAttribute("aria-label",
        labels.groupeGitX || "Panneau Git et fermeture");
      if (options.git) {
        pilule.appendChild(bouton(doc, options, {
          classe: "omc-pilule-btn",
          icone: "git",
          ariaLabel: options.git.label || "Panneau de droite, onglet Git",
          titre: options.git.label || "Panneau de droite, onglet Git",
          onClick: options.git.onClick,
        }));
      }
      if (options.git && options.fermer) {
        pilule.appendChild(filetPilule(doc));
      }
      if (options.fermer) {
        pilule.appendChild(bouton(doc, options, {
          classe: "omc-pilule-btn",
          icone: "x",
          ariaLabel: options.fermer.label || "Fermer",
          titre: options.fermer.label || "Fermer",
          onClick: options.fermer.onClick,
        }));
      }
      rangee.appendChild(pilule);
    }
    return rangee;
  }

  /*
   * Chips d'une famille ou d'un choix : multi ou unique, le
   * composant ne connait que l'etat affiche. options : valeurs
   * [{valeur, label, compte, actif, classe}], onToggle(valeur).
   * Compte affiche egal compte resultant : c'est le moteur de
   * filtres.js qui le garantit, le chip ne fait que l'afficher.
   * Zero non actif attenue mais visible et touchable.
   */
  function chips(options) {
    const doc = docDe(options);
    const wrap = h(doc, "div",
      "omc-chips" + (options.classe ? " " + options.classe : ""));
    for (const entree of options.valeurs || []) {
      const chip = h(doc, "button",
        "omc-chip" + (entree.actif ? " omc-chip-actif" : "") +
        (entree.compte === 0 && !entree.actif ? " omc-chip-zero" : "") +
        (entree.classe ? " " + entree.classe : ""));
      chip.type = "button";
      chip.dataset.valeur = String(entree.valeur);
      chip.setAttribute("aria-pressed", entree.actif ? "true" : "false");
      chip.appendChild(h(doc, "span", "omc-chip-label",
        entree.label !== undefined ? entree.label : String(entree.valeur)));
      if (entree.compte !== undefined && entree.compte !== null) {
        chip.appendChild(h(doc, "span", "omc-chip-compte",
          String(entree.compte)));
      }
      chip.addEventListener("click", () => {
        if (options.onToggle) options.onToggle(entree.valeur);
      });
      wrap.appendChild(chip);
    }
    return wrap;
  }

  /*
   * Panneau filtres vers le haut : recherche en tete, compte
   * resultant, familles de chips, pied d'actions du plugin.
   * options : recherche {valeur, placeholder, onInput},
   * compte (texte deja compose par le plugin), familles
   * [{key, label, valeurs, onToggle}] en chips, ou type liste
   * [{key, label, valeurs, videLabel, onChoix}] en grille de
   * listes deroulantes deux colonnes comme l'explorateur,
   * actions [{label, icone,
   * onClick}], onFermer, labels.
   * Le panneau reste ouvert pendant les bascules : c'est le
   * plugin qui re-rend le corps en gardant scroll et focus,
   * voir le patron majPanneauEtListe documente dans le README.
   */
  function panneauFiltres(options) {
    const doc = docDe(options);
    const labels = options.labels || {};
    const panneau = h(doc, "section",
      "omc-panneau-filtres" + (options.classe ? " " + options.classe : ""));
    panneau.setAttribute("aria-label", labels.filtres || "Filtres");
    const tete = h(doc, "div", "omc-panneau-tete");
    if (options.recherche) {
      const wrap = h(doc, "div", "omc-recherche");
      wrap.appendChild(spanIcone(doc, options, "recherche", 18));
      const input = h(doc, "input", "omc-recherche-input");
      input.type = "search";
      input.placeholder = options.recherche.placeholder || "";
      input.value = options.recherche.valeur || "";
      input.setAttribute("aria-label", labels.recherche || "Recherche");
      input.addEventListener("input", () => {
        if (options.recherche.onInput) {
          options.recherche.onInput(input.value);
        }
      });
      wrap.appendChild(input);
      tete.appendChild(wrap);
    }
    if (options.onFermer) {
      tete.appendChild(bouton(doc, options, {
        classe: "omc-btn-rond omc-btn-fantome",
        icone: "x",
        ariaLabel: labels.fermerFiltres || "Fermer les filtres",
        onClick: options.onFermer,
      }));
    }
    panneau.appendChild(tete);
    const corps = h(doc, "div", "omc-panneau-corps");
    if (options.compte) {
      corps.appendChild(h(doc, "div", "omc-panneau-compte", options.compte));
    }
    const familles = options.familles || [];
    const listes = familles.filter((f) => f.type === "liste");
    const grille = listes.length
      ? h(doc, "div", "omc-filtres-grille") : null;
    for (const famille of familles) {
      if (famille.type === "liste") {
        // Liste deroulante par famille, grille deux colonnes,
        // patron explorateur de lectures prouve au doigt :
        // label au-dessus, select pleine largeur de cellule,
        // option vide Toutes ou Tous, compte resultant dans
        // le libelle de chaque option quand il est fourni.
        const label = h(doc, "label", "omc-filtre-liste");
        label.appendChild(h(doc, "span", "omc-filtre-liste-label",
          famille.label));
        const select = h(doc, "select", "omc-filtre-select");
        select.dataset.famille = famille.key;
        select.setAttribute("aria-label", famille.label);
        if (!famille.sansVide) {
          const vide = h(doc, "option", "",
            famille.videLabel || "Toutes");
          vide.value = "";
          select.appendChild(vide);
        }
        let actif = "";
        for (const entree of famille.valeurs || []) {
          const option = h(doc, "option", "",
            entree.label + (entree.compte === undefined ||
              entree.compte === null ? "" : " · " + entree.compte));
          option.value = String(entree.valeur);
          if (entree.actif) actif = String(entree.valeur);
          select.appendChild(option);
        }
        select.value = actif;
        select.addEventListener("change", () => {
          if (famille.onChoix) famille.onChoix(famille.key, select.value);
          else if (famille.onToggle) {
            famille.onToggle(famille.key, select.value);
          }
        });
        label.appendChild(select);
        if (!grille.parentNode && !grille.parent) corps.appendChild(grille);
        grille.appendChild(label);
        continue;
      }
      const section = h(doc, "div", "omc-famille");
      section.appendChild(h(doc, "div", "omc-famille-label", famille.label));
      section.appendChild(chips({
        document: doc,
        icone: options.icone,
        valeurs: famille.valeurs,
        onToggle: (valeur) => {
          if (famille.onToggle) famille.onToggle(famille.key, valeur);
        },
      }));
      corps.appendChild(section);
    }
    panneau.appendChild(corps);
    if (options.actions && options.actions.length) {
      const pied = h(doc, "div", "omc-panneau-pied");
      for (const action of options.actions) {
        pied.appendChild(bouton(doc, options, {
          label: action.label,
          icone: action.icone,
          onClick: action.onClick,
        }));
      }
      panneau.appendChild(pied);
    }
    return panneau;
  }

  /*
   * Segmenté a pastille glissante, meme famille partout.
   * options : choix [{key, label, badge}], actif, onChange(key),
   * ariaLabel, role ("group" par defaut, "tablist" en fiche),
   * gardeFocus : preventDefault sur pointerdown et mousedown
   * pour ne jamais voler le focus au champ voisin, le click se
   * produit quand meme. C'est le geste prouve au doigt sur le
   * toggle du chat, a garder des qu'un champ texte est proche.
   * Rend l'element, avec .maj(actif) pour glisser la pastille
   * sans re-rendre.
   */
  function segmente(options) {
    const doc = docDe(options);
    const choix = options.choix || [];
    const wrap = h(doc, "div",
      "omc-segmente" + (options.classe ? " " + options.classe : ""));
    wrap.setAttribute("role", options.role || "group");
    if (options.ariaLabel) wrap.setAttribute("aria-label", options.ariaLabel);
    wrap.style.setProperty("--omc-seg-n", String(Math.max(1, choix.length)));
    const pastilleEl = h(doc, "span", "omc-segmente-pastille");
    pastilleEl.setAttribute("aria-hidden", "true");
    wrap.appendChild(pastilleEl);
    const boutons = [];
    function maj(actif) {
      const index = Math.max(0, choix.findIndex((c) => c.key === actif));
      wrap.style.setProperty("--omc-seg-i", String(index));
      wrap.dataset.actif = actif;
      boutons.forEach((btn, i) => {
        const estActif = choix[i].key === actif;
        btn.classList.toggle("omc-segment-actif", estActif);
        if (options.role === "tablist") {
          btn.setAttribute("aria-selected", estActif ? "true" : "false");
        } else {
          btn.setAttribute("aria-pressed", estActif ? "true" : "false");
        }
      });
    }
    for (const entree of choix) {
      const btn = h(doc, "button", "omc-segment");
      btn.type = "button";
      if (options.role === "tablist") btn.setAttribute("role", "tab");
      btn.dataset.key = entree.key;
      btn.appendChild(h(doc, "span", "omc-segment-label", entree.label));
      const b = badge(doc, entree.badge);
      if (b) btn.appendChild(b);
      if (options.gardeFocus) gardeFocus(btn);
      btn.addEventListener("click", () => {
        maj(entree.key);
        if (options.onChange) options.onChange(entree.key);
      });
      boutons.push(btn);
      wrap.appendChild(btn);
    }
    maj(options.actif !== undefined ? options.actif
      : (choix[0] && choix[0].key));
    wrap.maj = maj;
    return wrap;
  }

  /*
   * Garde anti-vol de focus : preventDefault sur pointerdown et
   * mousedown bloque le changement de focus tout en laissant le
   * click se produire, sans jamais appeler focus ni blur. Sans
   * elle, le tap sur l'envoi clavier ouvert fermait juste le
   * clavier : mousedown volait le focus, la barre descendait
   * pendant le geste, mouseup et click tombaient sur un
   * ancetre. A poser sur envoi, segmenté voisin d'un champ et
   * choix d'autocomplete.
   */
  function gardeFocus(element) {
    for (const type of ["pointerdown", "mousedown"]) {
      element.addEventListener(type, (e) => { e.preventDefault(); });
    }
    return element;
  }

  /*
   * Rangee liste pleine largeur, pattern onglet Livres.
   * options : sur (petite ligne accent), titre complet, sous,
   * meta (chaine) ou metaLignes [[segment, segment], [segment]]
   * lignes fixes segmentees, media (element deja construit),
   * pastilles [{label, variante}], position (texte "3 sur 12"),
   * surlignee, onClick, ariaLabel. Aucun titre tronque, le
   * texte complet passe a la ligne.
   */
  function rangeeListe(options) {
    const doc = docDe(options);
    const metaStructuree = Boolean(options.metaLignes &&
      options.metaLignes.length);
    const row = h(doc, "button",
      "omc-rangee" + (options.surlignee ? " omc-rangee-surlignee" : "") +
      (metaStructuree ? " omc-rangee-meta-large" : "") +
      (options.position ? " omc-rangee-avec-position" : "") +
      (options.media ? " omc-rangee-avec-media"
        : " omc-rangee-sans-media") +
      (options.classe ? " " + options.classe : ""));
    row.type = "button";
    if (options.ariaLabel) row.setAttribute("aria-label", options.ariaLabel);
    if (options.media) {
      const media = h(doc, "span", "omc-rangee-media");
      if (options.mediaLargeur) media.style.width = options.mediaLargeur;
      if (options.mediaHauteur) media.style.height = options.mediaHauteur;
      media.appendChild(options.media);
      row.appendChild(media);
    }
    const texte = h(doc, "span", "omc-rangee-texte");
    if (options.sur) texte.appendChild(h(doc, "span", "omc-rangee-sur", options.sur));
    texte.appendChild(h(doc, "span", "omc-rangee-titre", options.titre || ""));
    if (options.sous) {
      texte.appendChild(h(doc, "span", "omc-rangee-sous", options.sous));
    }
    row.appendChild(texte);
    if (options.metaLignes && options.metaLignes.length) {
      // Metadonnees en segments DOM structures, lignes fixes
      // ordonnees par le plugin : separateur toujours colle a la
      // fin du segment precedent, jamais en debut de ligne
      // visuelle, le defaut des captures Cartes 1er janv. 2027.
      // Segment : chaine, ou {texte, variante}.
      const meta = h(doc, "span",
        "omc-rangee-meta omc-rangee-meta-lignes");
      for (const ligneMeta of options.metaLignes) {
        const segments = (ligneMeta || []).filter((seg) =>
          seg && (typeof seg !== "object" || seg.texte));
        if (!segments.length) continue;
        const ligneEl = h(doc, "span", "omc-rangee-meta-ligne");
        segments.forEach((segment, index) => {
          const objet = typeof segment === "object";
          const seg = h(doc, "span", "omc-rangee-segment" +
            (objet && segment.variante
              ? " omc-rangee-segment-" + segment.variante : ""));
          seg.appendChild(h(doc, "span", "omc-rangee-segment-texte",
            objet ? segment.texte : String(segment)));
          if (index < segments.length - 1) {
            const sep = h(doc, "span", "omc-rangee-separateur", "·");
            sep.setAttribute("aria-hidden", "true");
            seg.appendChild(sep);
          }
          ligneEl.appendChild(seg);
        });
        meta.appendChild(ligneEl);
      }
      row.appendChild(meta);
    } else if (options.meta) {
      texte.appendChild(h(doc, "span", "omc-rangee-meta", options.meta));
    }
    if (options.pastilles && options.pastilles.length) {
      const cote = h(doc, "span", "omc-rangee-pastilles");
      for (const p of options.pastilles) {
        cote.appendChild(pastille(doc, p.label, p.variante));
      }
      row.appendChild(cote);
    }
    if (options.position) {
      row.appendChild(h(doc, "span", "omc-rangee-position",
        options.position));
    }
    if (options.onClick) row.addEventListener("click", options.onClick);
    return row;
  }

  /*
   * Carte statistiques, patron Apercu explorateur : fond carte
   * rayon 20 padding 17, en-tete titre 15 gras accent pale et
   * trois boutons tri ronds 31 icone 17, rangees grille nom,
   * compte gras, moyenne derriere une barre verticale CSS,
   * piste fine ligne 1 px, barre hauteur 4 rayon 999 largeur
   * proportionnelle au max de la section, point terminal 8.
   * Ligne active : nom gras et barre accent2. Animation des
   * barres a l'entree dans le champ, IntersectionObserver
   * seuil 0,3, durees 840 et 580 ms, delai min(index, 9) fois
   * 42 ms, mouvement reduit respecte en CSS. Sans observateur
   * (tests Node), barres posees tout de suite.
   * options : titre, lignes [{valeur, label, compte,
   * moyenneTexte, suffixe, actif, dataset, ariaLabel, onClick}],
   * criteres (ordre touche, priorite 1 2 3 en pastille),
   * onBasculerCritere(critere), onReinitialiserTri (bouton
   * seulement si un critere est actif), iconeCompte (domaine,
   * defaut livre-ferme), labelsTri {alpha, compte, moyenne,
   * reinitialiser}, classe. Le tri lui-meme est la logique
   * pure de filtres.js, le plugin passe les lignes triees.
   * Le suffixe petit apres la moyenne porte le denominateur
   * quand seul un sous-ensemble a une valeur, sans lui la
   * moyenne trompe.
   */
  function carteStatistiques(options) {
    const doc = docDe(options);
    const labels = options.labelsTri || {};
    const criteres = options.criteres || [];
    const section = h(doc, "section",
      "omc-carte-stats" + (options.classe ? " " + options.classe : ""));
    if (options.dataset) {
      for (const cle of Object.keys(options.dataset)) {
        section.dataset[cle] = String(options.dataset[cle]);
      }
    }
    const tete = h(doc, "div", "omc-carte-stats-tete");
    tete.appendChild(h(doc, "h3", "omc-carte-stats-titre",
      options.titre || ""));
    const tri = h(doc, "div", "omc-tri");
    tri.setAttribute("role", "group");
    tri.setAttribute("aria-label", labels.groupe || "Trier");
    const definitions = [
      ["alpha", "tri-alpha", labels.alpha || "Trier par nom"],
      ["compte", options.iconeCompte || "livre-ferme",
        labels.compte || "Trier par nombre"],
      ["moyenne", "tri-moyenne", labels.moyenne || "Trier par moyenne"],
    ];
    for (const [critere, icone, label] of definitions) {
      const rang = criteres.indexOf(critere);
      const btn = bouton(doc, options, {
        classe: "omc-tri-btn" + (rang >= 0 ? " actif" : ""),
        icone,
        tailleIcone: 17,
        ariaLabel: label,
        titre: label,
        onClick: () => {
          if (options.onBasculerCritere) {
            options.onBasculerCritere(critere);
          }
        },
      });
      btn.dataset.critere = critere;
      btn.setAttribute("data-critere", critere);
      btn.setAttribute("aria-pressed", rang >= 0 ? "true" : "false");
      if (rang >= 0) {
        btn.appendChild(h(doc, "span", "omc-tri-priorite",
          String(rang + 1)));
      }
      tri.appendChild(btn);
    }
    if (criteres.length && options.onReinitialiserTri) {
      const reset = bouton(doc, options, {
        classe: "omc-tri-btn omc-tri-reinit",
        icone: "reinitialiser",
        tailleIcone: 15,
        ariaLabel: labels.reinitialiser || "Réinitialiser le tri",
        titre: labels.reinitialiser || "Réinitialiser le tri",
        onClick: options.onReinitialiserTri,
      });
      tri.appendChild(reset);
    }
    tete.appendChild(tri);
    section.appendChild(tete);
    const lignes = options.lignes || [];
    const max = lignes.reduce((m, ligne) =>
      Math.max(m, Number(ligne.compte) || 0), 0);
    const pistes = [];
    lignes.forEach((ligne, index) => {
      const row = h(doc, "button", "omc-stat-rangee" +
        (ligne.actif ? " omc-stat-rangee-active" : ""));
      row.type = "button";
      if (ligne.dataset) {
        for (const cle of Object.keys(ligne.dataset)) {
          row.dataset[cle] = String(ligne.dataset[cle]);
        }
      }
      row.setAttribute("aria-pressed", ligne.actif ? "true" : "false");
      if (ligne.ariaLabel) row.setAttribute("aria-label", ligne.ariaLabel);
      row.appendChild(h(doc, "span", "omc-stat-nom",
        ligne.label === undefined ? String(ligne.valeur || "")
          : String(ligne.label)));
      row.appendChild(h(doc, "span", "omc-stat-compte",
        String(ligne.compte)));
      const moyenne = h(doc, "span", "omc-stat-moyenne");
      moyenne.appendChild(h(doc, "span", "omc-stat-moyenne-valeur",
        ligne.moyenneTexte === undefined || ligne.moyenneTexte === null
          ? "" : String(ligne.moyenneTexte)));
      if (ligne.suffixe) {
        moyenne.appendChild(h(doc, "span", "omc-stat-suffixe",
          String(ligne.suffixe)));
      }
      row.appendChild(moyenne);
      const piste = h(doc, "span", "omc-stat-piste");
      const largeur = max > 0
        ? Math.max(2, Math.round(1000 * (Number(ligne.compte) || 0) / max) / 10)
        : 2;
      piste.style.setProperty("--omc-stat-largeur", largeur + "%");
      piste.style.setProperty("--omc-stat-delai",
        String(Math.min(index, 9) * 42) + "ms");
      piste.appendChild(h(doc, "span", "omc-stat-barre"));
      piste.appendChild(h(doc, "span", "omc-stat-point"));
      row.appendChild(piste);
      pistes.push(piste);
      if (ligne.onClick) row.addEventListener("click", ligne.onClick);
      section.appendChild(row);
    });
    const win = doc && doc.defaultView;
    if (win && typeof win.IntersectionObserver === "function") {
      const observateur = new win.IntersectionObserver((entrees) => {
        for (const entree of entrees) {
          if (!entree.isIntersecting) continue;
          entree.target.classList.add("omc-stat-visible");
          observateur.unobserve(entree.target);
        }
      }, { threshold: 0.3 });
      for (const piste of pistes) observateur.observe(piste);
    } else {
      for (const piste of pistes) {
        piste.classList.add("omc-stat-visible");
      }
    }
    return section;
  }

  /*
   * Fiche fixe : tete (sur, titre complet, pastille, X),
   * segmenté toujours visible, zone de defilement, barre
   * d'actions au pouce optionnelle. Le contenu des segments
   * appartient au plugin, il remplit fiche.scroll. Poser
   * .omc-fiche-ouverte sur la racine retire le dock.
   * options : sur, titre, pastille {label, variante}, onFermer,
   * fermerLabel, segments (options de segmente), actions
   * (element barre d'actions deja construit, voir barreActions).
   */
  function fiche(options) {
    const doc = docDe(options);
    const section = h(doc, "section",
      "omc-fiche" + (options.classe ? " " + options.classe : ""));
    section.setAttribute("aria-label", options.ariaLabel || options.titre || "");
    const tete = h(doc, "header", "omc-fiche-tete");
    const titres = h(doc, "div", "omc-fiche-titres");
    if (options.sur) titres.appendChild(h(doc, "div", "omc-fiche-sur", options.sur));
    titres.appendChild(h(doc, "div", "omc-fiche-titre", options.titre || ""));
    tete.appendChild(titres);
    if (options.pastille) {
      tete.appendChild(pastille(doc, options.pastille.label,
        options.pastille.variante));
    }
    if (options.onFermer) {
      tete.appendChild(bouton(doc, options, {
        classe: "omc-btn-rond omc-btn-fantome omc-fiche-x",
        icone: "x",
        ariaLabel: options.fermerLabel || "Retour à la liste",
        onClick: options.onFermer,
      }));
    }
    section.appendChild(tete);
    if (options.segments) {
      section.appendChild(segmente(Object.assign(
        { document: doc, icone: options.icone, role: "tablist" },
        options.segments)));
    }
    const scroll = h(doc, "div", "omc-fiche-scroll");
    section.appendChild(scroll);
    if (options.actions) section.appendChild(options.actions);
    section.scroll = scroll;
    return section;
  }

  /*
   * Barre d'actions au pouce en bas de fiche : precedent,
   * action principale, suivant, position. options : precedent
   * {onClick, disabled, label}, action {label, icone, classe,
   * onClick, disabled}, suivant, position (texte).
   */
  function barreActions(options) {
    const doc = docDe(options);
    const barre = h(doc, "div",
      "omc-barre-actions" + (options.classe ? " " + options.classe : ""));
    if (options.precedent) {
      barre.appendChild(bouton(doc, options, {
        classe: "omc-btn-nav",
        icone: "precedent",
        ariaLabel: options.precedent.label || "Précédent",
        disabled: options.precedent.disabled,
        onClick: options.precedent.onClick,
      }));
    }
    if (options.action) {
      barre.appendChild(bouton(doc, options, {
        classe: "omc-btn-action" +
          (options.action.classe ? " " + options.action.classe : ""),
        label: options.action.label,
        icone: options.action.icone,
        disabled: options.action.disabled,
        onClick: options.action.onClick,
      }));
    }
    if (options.suivant) {
      barre.appendChild(bouton(doc, options, {
        classe: "omc-btn-nav",
        icone: "suivant",
        ariaLabel: options.suivant.label || "Suivant",
        disabled: options.suivant.disabled,
        onClick: options.suivant.onClick,
      }));
    }
    if (options.position) {
      barre.appendChild(h(doc, "span", "omc-position", options.position));
    }
    return barre;
  }

  function entete(options) {
    const doc = docDe(options);
    const header = h(doc, "header",
      "omc-entete" + (options.classe ? " " + options.classe : ""));
    header.appendChild(h(doc, "div", "omc-entete-titre", options.titre || ""));
    if (options.sous) {
      header.appendChild(h(doc, "div", "omc-entete-sous", options.sous));
    }
    return header;
  }

  return {
    dock, rangeeUtilitaire, panneauFiltres, chips, segmente,
    rangeeListe, carteStatistiques, fiche, barreActions, entete,
    bouton, pastille,
    badge, gardeFocus,
  };
})();


/*
 * Module partage obsidian-iphone-utils : barre chat au pouce
 * en bas de fiche, le composant le plus debugue de
 * l'explorateur de lectures. Pleine largeur marges 14, fond
 * verre, segmenté de destinations ou question au-dessus du
 * champ, placeholder court sur une ligne, envoi rond.
 *
 * Gestes et semantique tranches par l’utilisateur, a ne pas changer
 * sans son mot :
 * - le segmenté et la fleche d'envoi ne volent jamais le
 *   focus (preventDefault pointerdown et mousedown), le
 *   basculement n'ouvre ni ne ferme le clavier, le premier
 *   tap sur la fleche envoie clavier ouvert ;
 * - Entrée envoie, sauf en mode citation ou elle separe le
 *   commentaire du texte cite : la fleche envoie, double
 *   Entrée a la fin envoie aussi une fois commentaire et
 *   citation presents, ou apres une ligne vide finale ;
 * - Maj+Entrée garde le saut de ligne, composition IME
 *   n'envoie jamais, autocomplete ouvert Entrée choisit la
 *   suggestion (son handler passe avant, defaultPrevented) ;
 * - brouillon conserve dans le champ si l'envoi echoue ;
 * - la barre monte au focus seulement, jamais pendant le
 *   geste tactile, en transition synchronisee avec le clavier
 *   iOS, anticipation de la hauteur apprise puis relachement
 *   du transform a mesure que le webview retrecit. En DOM
 *   direct, clavier.anticipation false : le retrecissement du
 *   viewport porte deja la barre, aucun transform, sinon le
 *   compte est double et la boite saute trop haut, video
 *   iPhone 31 dec. 2026.
 *
 * Le contenu (destinations, placeholders, question, envoi)
 * arrive en options. Depend de composants.js charge avant
 * pour le segmenté et la garde focus, repli interne sinon.
 * Copie vendoree, voir src/shared/VERSION.
 */
const ChatPartage = (() => {
  function gardeFocus(element) {
    if (typeof ComposantsPartages !== "undefined") {
      return ComposantsPartages.gardeFocus(element);
    }
    for (const type of ["pointerdown", "mousedown"]) {
      element.addEventListener(type, (e) => { e.preventDefault(); });
    }
    return element;
  }

  /*
   * Decision Entrée, fonction pure testable.
   * entree : {value, selectionStart, selectionEnd, mode,
   * shiftKey, isComposing, keyCode, defaultPrevented}
   * mode "citation" : Entrée separe, double Entrée a la fin
   * envoie si au moins deux lignes pleines ou ligne vide
   * finale. Autre mode : Entrée envoie.
   * Rend "envoi", "saut" (laisser le saut de ligne) ou
   * "ignore" (ne rien faire, un autre handler a decide).
   */
  function decisionEntree(entree) {
    if (entree.shiftKey || entree.isComposing ||
        entree.keyCode === 229 || entree.defaultPrevented) {
      return entree.defaultPrevented ? "ignore" : "saut";
    }
    if (entree.mode === "citation") {
      const value = String(entree.value || "");
      const aLaFin = entree.selectionStart === value.length &&
        entree.selectionEnd === value.length;
      const lignesPleines = value.split("\n")
        .filter((l) => l.trim()).length;
      const doubleEntree = aLaFin && value.endsWith("\n") &&
        (lignesPleines >= 2 || value.endsWith("\n\n"));
      return doubleEntree ? "envoi" : "saut";
    }
    return "envoi";
  }

  /*
   * Levee exacte depuis la geometrie du parent, fonction pure.
   * L'iframe sandboxee ne voit pas le clavier, seul le document
   * parent voit le webview retrecir et transmet ses mesures.
   * geometrie : {iframeTop, basVisible}, basBarreSansTransform
   * en coordonnees iframe. Zero quand le webview a deja
   * retreci, borne a 430. Null sans geometrie utilisable.
   */
  function calculerLevee(geometrie, basBarreSansTransform) {
    if (!geometrie || geometrie.iframeTop === null ||
        geometrie.iframeTop === undefined ||
        geometrie.basVisible === null ||
        geometrie.basVisible === undefined) {
      return null;
    }
    const levee = basBarreSansTransform + geometrie.iframeTop -
      (geometrie.basVisible - 8);
    return Math.round(Math.max(0, Math.min(430, levee)));
  }

  /*
   * Barre chat complete.
   * options :
   * - document (defaut global)
   * - destinations [{key, label, placeholder, mode, enterkeyhint}]
   *   segmenté affiche si au moins deux, ou question {label,
   *   texte} a la place, ou rien
   * - destinationInitiale
   * - placeholder (sans destinations), disabled
   * - onSend(texte, destinationKey) -> Promise ou valeur,
   *   {ok, message, annulable} ou levee : brouillon conserve
   *   si ok est faux ou si ca leve, champ vide et statut si ok
   * - onAnnuler() pour le bouton Annuler du statut
   * - clavier {anticipation, hauteurApprise,
   *   onHauteurApprise(hauteur, diagnostic), onDiagnostic(
   *   diagnostic, hauteur, appris), onFocus, onBlur} anticipation
   *   par defaut pour l'iframe, false en DOM direct ou le
   *   viewport retreci porte deja la barre : aucun transform
   *   ni apprentissage, onFocus et onBlur toujours appeles, le
   *   plugin transmet la geometrie par barre.surGeometrie(g)
   * - labels {envoyer, annuler}
   * Rend l'element, avec .champ, .envoyer, .statut(message,
   * erreur, annulable), .destination(), .majDestination(key),
   * .surGeometrie(geometrie), .detruire().
   */
  function createBarreChat(options) {
    const doc = options.document ||
      (typeof document !== "undefined" ? document : null);
    const labels = options.labels || {};
    const destinations = options.destinations || [];
    let destination = options.destinationInitiale ||
      (destinations[0] && destinations[0].key) || null;
    let envoiEnCours = false;

    const barre = doc.createElement("div");
    barre.className = "omc-chat" +
      (options.classe ? " " + options.classe : "");
    const statut = doc.createElement("p");
    statut.className = "omc-chat-statut";
    statut.setAttribute("aria-live", "polite");
    barre.appendChild(statut);

    let segmenteEl = null;
    if (options.question) {
      const q = doc.createElement("p");
      q.className = "omc-chat-question";
      if (options.question.label) {
        const label = doc.createElement("span");
        label.className = "omc-chat-question-label";
        label.textContent = options.question.label;
        q.appendChild(label);
      }
      q.appendChild(doc.createTextNode ?
        doc.createTextNode(options.question.texte || "") :
        Object.assign(doc.createElement("span"),
          { textContent: options.question.texte || "" }));
      barre.appendChild(q);
    } else if (destinations.length >= 2 &&
        typeof ComposantsPartages !== "undefined") {
      segmenteEl = ComposantsPartages.segmente({
        document: doc,
        choix: destinations.map((d) => ({ key: d.key, label: d.label })),
        actif: destination,
        ariaLabel: options.ariaLabelDestinations || "Destination de l’ajout",
        gardeFocus: true,
        onChange: (key) => { destination = key; majPlaceholder(); },
      });
      barre.appendChild(segmenteEl);
    }

    const ligne = doc.createElement("div");
    ligne.className = "omc-chat-ligne";
    const champ = doc.createElement("textarea");
    champ.className = "omc-chat-champ";
    champ.rows = 1;
    champ.setAttribute("enterkeyhint", "send");
    const envoyer = doc.createElement("button");
    envoyer.type = "button";
    envoyer.className = "omc-chat-envoyer";
    envoyer.setAttribute("aria-label", labels.envoyer || "Envoyer");
    envoyer.disabled = true;
    if (typeof IconesPartagees !== "undefined" &&
        IconesPartagees.PATHS.envoyer) {
      envoyer.innerHTML = IconesPartagees.svg("envoyer", 18);
    } else {
      envoyer.textContent = "↑";
    }
    ligne.appendChild(champ);
    ligne.appendChild(envoyer);
    barre.appendChild(ligne);

    function destinationCourante() {
      return destinations.find((d) => d.key === destination) || null;
    }
    function majPlaceholder() {
      const d = destinationCourante();
      champ.placeholder = (d && d.placeholder) ||
        options.placeholder || "";
      champ.setAttribute("enterkeyhint",
        (d && d.enterkeyhint) ||
        (d && d.mode === "citation" ? "enter" : "send"));
      champ.setAttribute("aria-label", champ.placeholder);
    }
    function majChamp() {
      envoyer.disabled = envoiEnCours || !champ.value.trim() ||
        Boolean(options.disabled);
      if (champ.style) {
        champ.style.height = "auto";
        const hauteur = champ.scrollHeight || 0;
        if (hauteur) {
          champ.style.height = Math.min(hauteur, 120) + "px";
        }
      }
    }
    function afficherStatut(message, erreur, annulable) {
      statut.innerHTML = "";
      const texte = doc.createElement("span");
      texte.textContent = message || "";
      statut.appendChild(texte);
      statut.className = "omc-chat-statut" + (erreur ? " erreur" : "");
      if (annulable && options.onAnnuler) {
        const bouton = doc.createElement("button");
        bouton.type = "button";
        bouton.className = "omc-btn omc-btn-fantome";
        bouton.textContent = labels.annuler || "Annuler";
        gardeFocus(bouton);
        bouton.addEventListener("click", () => options.onAnnuler());
        statut.appendChild(bouton);
      }
    }

    champ.addEventListener("input", majChamp);
    champ.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const d = destinationCourante();
      const decision = decisionEntree({
        value: champ.value,
        selectionStart: champ.selectionStart,
        selectionEnd: champ.selectionEnd,
        mode: d && d.mode,
        shiftKey: e.shiftKey,
        isComposing: e.isComposing,
        keyCode: e.keyCode,
        defaultPrevented: e.defaultPrevented,
      });
      if (decision !== "envoi") return;
      e.preventDefault();
      if (!envoyer.disabled) envoyer.click();
    });

    /* Premier tap sur la fleche, clavier ouvert : sans la
       garde, mousedown volait le focus, la barre descendait
       pendant le geste et le click tombait sur un ancetre. */
    gardeFocus(envoyer);
    envoyer.addEventListener("click", async () => {
      const texte = champ.value.trim();
      if (!texte || envoiEnCours || !options.onSend) return;
      envoiEnCours = true;
      majChamp();
      try {
        const resultat = await options.onSend(texte, destination);
        envoiEnCours = false;
        if (resultat && resultat.ok === false) {
          majChamp();
          afficherStatut(resultat.message || "Échec de l’envoi.", true);
          return;
        }
        champ.value = "";
        majChamp();
        majPlaceholder();
        afficherStatut((resultat && resultat.message) || "",
          false, Boolean(resultat && resultat.annulable));
        if (champ.focus) champ.focus();
      } catch (erreur) {
        envoiEnCours = false;
        majChamp();
        afficherStatut(
          (erreur && erreur.message) || "Échec de l’envoi.", true);
      }
    });

    /* Clavier : anticipation de la hauteur apprise des le
       focus, relachement instantane a mesure que le webview
       retrecit, descente symetrique au blur, apprentissage a
       700 ms. Hauteur par defaut 328, mesuree sur l'iPhone de
       l’utilisateur le 23 dec. 2026, remplacee des qu'une mesure
       reelle est apprise et persistee par le plugin. */
    const clavier = options.clavier || {};
    const anticipation = clavier.anticipation !== false;
    const win = doc.defaultView ||
      (typeof window !== "undefined" ? window : null);
    let champActif = false;
    let dernierEcart = -1;
    let hauteurAmorce = 0;
    let hauteurReference = 0;
    let enFermeture = false;
    let geometrieParent = null;
    let minuteurApprentissage = null;
    let hauteurApprise = clavier.hauteurApprise > 0
      ? clavier.hauteurApprise : null;
    /* Diagnostic clavier borne, explorateur bridge.js :
       entrees horodatees depuis le focus, 40 maximum, valeurs
       brutes iframe et parent, persiste par le plugin en
       option. Sans lui, le prochain defaut clavier redevient
       une hypothese. */
    let diagnosticClavier = [];
    let debutFocus = 0;
    function maintenantMs() {
      return typeof performance !== "undefined" && performance.now
        ? performance.now() : Date.now();
    }
    function diagClavier(quoi) {
      diagnosticClavier.push(
        Math.round(maintenantMs() - debutFocus) + " ms " + quoi);
      if (diagnosticClavier.length > 40) diagnosticClavier.shift();
    }
    function brutIframe() {
      const vv = win && win.visualViewport;
      return "iframe innerH " + (win ? win.innerHeight : "?") +
        " vv " + (vv ? Math.round(vv.height) + "/" +
          Math.round(vv.offsetTop) : "absent");
    }
    function brutParent() {
      const g = geometrieParent;
      if (!g) return "parent absent";
      return "parent innerH " + g.innerH + " vv " +
        (g.vvH === null || g.vvH === undefined ? "absent"
          : Math.round(g.vvH) + "/" + Math.round(g.vvOffsetTop || 0)) +
        " iframe " + Math.round(g.iframeTop) + ".." +
        Math.round(g.iframeBottom) + " basVisible " +
        Math.round(g.basVisible) + " leveeIframe " + g.leveeIframe;
    }

    function transformActuel() {
      if (!win || !win.getComputedStyle) return 0;
      const t = win.getComputedStyle(barre).transform;
      if (!t || t === "none") return 0;
      const m = t.match(/matrix\(([^)]+)\)/);
      if (!m) return 0;
      return parseFloat(m[1].split(",")[5]) || 0;
    }
    function reserveChat() {
      if (!barre.getBoundingClientRect || !win) return 18;
      const bas = barre.getBoundingClientRect().bottom -
        transformActuel();
      return Math.max(0, Math.round(win.innerHeight - bas - 8));
    }
    function retrecissementActuel() {
      const h = geometrieParent && geometrieParent.iframeH !== null &&
        geometrieParent.iframeH !== undefined
        ? geometrieParent.iframeH
        : (win ? win.innerHeight : null);
      if (!hauteurReference || h === null) return 0;
      return Math.round(Math.max(0, Math.min(430,
        hauteurReference - h)));
    }
    function placerBarre(hauteur, duree) {
      if (Math.abs(hauteur - dernierEcart) <= 1) return;
      dernierEcart = hauteur;
      barre.style.transitionDuration = duree || "";
      barre.style.transform = hauteur !== 0
        ? "translateY(" + (-hauteur) + "px)" : "";
      if (champActif) diagClavier("barre vers " + hauteur);
    }
    function apprendreClavier() {
      minuteurApprentissage = null;
      if (!champActif) return;
      const retreci = retrecissementActuel();
      let levee = null;
      if (barre.getBoundingClientRect) {
        levee = calculerLevee(geometrieParent,
          barre.getBoundingClientRect().bottom - transformActuel());
      }
      if (retreci > 50) {
        hauteurApprise = retreci;
      } else if (levee !== null && levee > 0) {
        hauteurApprise = levee + reserveChat();
      }
      diagClavier("mesure retrecissement " + retreci +
        " levee " + levee + ", amorce " + hauteurAmorce +
        ", " + brutIframe() + ", " + brutParent());
      const diagnostic = diagnosticClavier.join("\n");
      if (hauteurApprise && clavier.onHauteurApprise) {
        clavier.onHauteurApprise(hauteurApprise, diagnostic);
      }
      if (clavier.onDiagnostic) {
        clavier.onDiagnostic(diagnostic, hauteurApprise,
          hauteurApprise !== null);
      }
    }
    barre.surGeometrie = function (geometrie) {
      geometrieParent = geometrie;
      if (!anticipation) return;
      const retreci = retrecissementActuel();
      if (enFermeture) {
        if (retreci <= 8) {
          enFermeture = false;
          placerBarre(0, "0s");
          diagClavier("geometrie iframe regrossie, " +
            "transform relache");
        }
        return;
      }
      if (!champActif) return;
      if (retreci > 8) {
        const cible = hauteurAmorce - reserveChat() - retreci;
        diagClavier("geometrie retrecissement " + retreci +
          " cible " + cible + ", " + brutParent());
        placerBarre(cible, "0s");
        return;
      }
      if (barre.getBoundingClientRect) {
        const levee = calculerLevee(geometrieParent,
          barre.getBoundingClientRect().bottom - transformActuel());
        diagClavier("geometrie levee " + levee + ", " +
          brutParent());
        if (levee !== null && levee > 0) placerBarre(levee, ".18s");
      }
    };
    champ.addEventListener("focus", () => {
      champActif = true;
      debutFocus = maintenantMs();
      diagnosticClavier = [];
      if (doc.body && doc.body.classList) {
        doc.body.classList.add("clavier-actif");
      }
      enFermeture = false;
      if (anticipation) {
        hauteurReference = Math.max(win ? win.innerHeight : 0,
          geometrieParent && geometrieParent.iframeH
            ? geometrieParent.iframeH : 0);
        hauteurAmorce = hauteurApprise || 328;
        diagClavier("focus, amorce " + hauteurAmorce +
          (hauteurApprise ? " apprise" : " 328 mesuree, a apprendre") +
          " reference " + hauteurReference + ", " +
          brutIframe() + ", " + brutParent());
        placerBarre(Math.max(0, hauteurAmorce - reserveChat()), ".25s");
        if (win && win.setTimeout) {
          if (minuteurApprentissage) {
            win.clearTimeout(minuteurApprentissage);
          }
          minuteurApprentissage = win.setTimeout(apprendreClavier, 700);
        }
      }
      if (clavier.onFocus) clavier.onFocus();
    });
    champ.addEventListener("blur", () => {
      champActif = false;
      if (doc.body && doc.body.classList) {
        doc.body.classList.remove("clavier-actif");
      }
      diagClavier("blur");
      if (anticipation) {
        if (win && minuteurApprentissage) {
          win.clearTimeout(minuteurApprentissage);
          minuteurApprentissage = null;
        }
        enFermeture = retrecissementActuel() > 8;
        placerBarre(enFermeture ? -hauteurAmorce : 0, ".25s");
        if (enFermeture && win && win.setTimeout) {
          win.setTimeout(() => {
            if (enFermeture) {
              enFermeture = false;
              placerBarre(0, "0s");
            }
          }, 900);
        }
      }
      if (clavier.onBlur) clavier.onBlur();
    });

    majPlaceholder();
    majChamp();
    barre.champ = champ;
    barre.envoyer = envoyer;
    barre.statut = afficherStatut;
    barre.destination = () => destination;
    barre.majDestination = (key) => {
      destination = key;
      if (segmenteEl && segmenteEl.maj) segmenteEl.maj(key);
      majPlaceholder();
    };
    barre.diagnosticClavier = () => diagnosticClavier.slice();
    barre.detruire = function () {
      if (doc.body && doc.body.classList) {
        doc.body.classList.remove("clavier-actif");
      }
      if (win && minuteurApprentissage) {
        win.clearTimeout(minuteurApprentissage);
      }
      if (barre.remove) barre.remove();
    };
    return barre;
  }

  return { createBarreChat, decisionEntree, calculerLevee, gardeFocus };
})();


/*
 * Module partage obsidian-iphone-utils : autocomplete de
 * wikiliens, prouve au doigt dans l'explorateur de lectures.
 * Declencheurs [[ et @ dans un champ texte, insertion du
 * wikilien exact, recherche sans accents ni casse, panneau
 * au-dessus du champ qui ne vole jamais le focus, Entrée
 * choisit quand le panneau est ouvert sans envoyer.
 *
 * Les sources appartiennent au plugin : options.suggestions()
 * rend [{type, cible, titre, detail, bonus}] lues dans ses
 * notes seulement, rien de code en dur ici. La creation d'une
 * nouvelle cible des le declencheur est optionnelle :
 * options.onCreer(nom) -> Promise<cible ou null>, le plugin
 * cree la page vide et resout les doublons accents et casse,
 * ou rend la cible existante.
 *
 * Sources par declencheur, demande Nicolas 30 dec. 2026 :
 * options.suggestionsPour(type) ou [[ et @ ont des sources
 * differentes, par exemple cartes sur [[ et icones sur @.
 * options.insertionPour(suggestion, declencheur) rend le texte
 * exact a inserer, defaut wikilien [[cible]].
 * options.onCreerPour(type, nom) et options.labelsPour(type)
 * parametrent creation et libelles par declencheur.
 * suggestion.apercuHtml, optionnel, est insere tel quel a
 * gauche, le plugin le sanitise, apercu d'icone par exemple.
 * Copie vendoree, voir src/shared/VERSION.
 */
const AutocompletePartage = (() => {
  function normaliserRecherche(texte) {
    return String(texte || "").toLowerCase()
      .replace(/œ/g, "oe").replace(/æ/g, "ae")
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[’']/g, " ").replace(/[^a-z0-9]+/g, " ").trim();
  }

  /*
   * Declencheur au curseur : dernier [[ ou @ avant le curseur.
   * Le @ exige un blanc ou une ouvrante avant lui, pour ne pas
   * declencher dans un courriel. Requete bornee a 60, sans
   * saut de ligne ni crochet fermant.
   */
  function declencheurLien(value, curseur) {
    if (curseur === null || curseur === undefined) return null;
    const avant = String(value || "").slice(0, curseur);
    const iCrochets = avant.lastIndexOf("[[");
    const iArobase = avant.lastIndexOf("@");
    const debut = Math.max(iCrochets, iArobase);
    if (debut < 0) return null;
    const type = debut === iCrochets && iCrochets >= iArobase
      ? "[[" : "@";
    if (type === "@" && debut > 0 &&
        !/[\s(«"“]/.test(avant.charAt(debut - 1))) return null;
    const requete = avant.slice(debut + type.length);
    if (requete.length > 60 || /[\n\]]/.test(requete)) return null;
    if (type === "@" && !/^[\p{L}\p{N} '\-]*$/u.test(requete)) return null;
    return { debut, fin: curseur, type, requete };
  }

  /*
   * Classement : exact, prefixe, debut de mot, tous les mots,
   * bonus par suggestion (options.bonus ou s.bonus) pour
   * favoriser un type, tri alphabetique francais a egalite,
   * huit resultats. La cle de recherche est s.cle si fournie,
   * sinon titre, cible et detail normalises.
   */
  function classerSuggestions(liste, requete, options) {
    const q = normaliserRecherche(requete);
    const mots = q ? q.split(" ") : [];
    const limite = (options && options.limite) || 8;
    return (liste || []).map((s) => {
      const cle = s.cle || normaliserRecherche(
        (s.cible || "") + " " + (s.titre || "") + " " + (s.detail || ""));
      let score = 0;
      if (!q) score = 1;
      else if (cle === q) score = 100;
      else if (cle.indexOf(q) === 0) score = 80;
      else if ((" " + cle).indexOf(" " + q) >= 0) score = 60;
      else if (mots.every((m) => cle.indexOf(m) >= 0)) score = 40;
      else return null;
      score += s.bonus || 0;
      return { s, score };
    }).filter(Boolean).sort((a, b) =>
      b.score - a.score ||
      String(a.s.titre || "").localeCompare(String(b.s.titre || ""), "fr")
    ).slice(0, limite).map((x) => x.s);
  }

  function echapper(texte) {
    return String(texte || "")
      .replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /*
   * Installe l'autocomplete sur un champ.
   * options : champ, conteneur (le panneau s'y accroche en
   * absolu au-dessus), suggestions() -> liste, onCreer(nom)
   * optionnel, labels {nouveau, creerAvecTexte(texte), detail,
   * aria}, limite.
   * Action de creation : des le declencheur vide elle est en
   * tete, avec du texte et des correspondances les liens
   * existants passent d'abord pour qu'Entrée insere le
   * meilleur lien. Neuf lignes maximum panneau ouvert.
   * Rend {fermer, maj, panneau} ou null si deja installe.
   */
  function installerAutocomplete(options) {
    const champ = options.champ;
    if (!champ || champ._autocompletePartage) return null;
    champ._autocompletePartage = true;
    const doc = champ.ownerDocument ||
      (typeof document !== "undefined" ? document : null);
    const labels = options.labels || {};
    const panneau = doc.createElement("div");
    panneau.className = "omc-autocomplete";
    panneau.setAttribute("role", "listbox");
    panneau.setAttribute("aria-label",
      labels.aria || "Suggestions de liens");
    panneau.hidden = true;
    options.conteneur.appendChild(panneau);
    const etat = { declencheur: null, suggestions: [], actif: 0,
      creationEnCours: false, message: "" };

    function fermer() {
      panneau.hidden = true;
      etat.declencheur = null;
      etat.suggestions = [];
      etat.message = "";
    }
    function inserer(cible, d, suggestion) {
      let insertion = options.insertionPour
        ? String(options.insertionPour(suggestion || { cible }, d) || "")
        : "[[" + cible + "]]";
      if (!insertion) return;
      const apres = champ.value.slice(d.fin);
      if (!/^[\s.,;:!?)]/.test(apres)) insertion += " ";
      champ.value = champ.value.slice(0, d.debut) + insertion + apres;
      const curseur = d.debut + insertion.length;
      fermer();
      if (champ.focus) champ.focus();
      if (champ.setSelectionRange) champ.setSelectionRange(curseur, curseur);
      const win = doc.defaultView;
      if (win && win.Event && champ.dispatchEvent) {
        champ.dispatchEvent(new win.Event("input", { bubbles: true }));
      }
    }
    function labelsDe(d) {
      return (options.labelsPour && d
        ? options.labelsPour(d.type) : null) || labels;
    }
    function createurDe(d) {
      if (options.onCreerPour) {
        return (nom) => options.onCreerPour(d.type, nom);
      }
      return options.onCreer || null;
    }
    async function creer(nom, d) {
      const propre = String(nom || "").replace(/\s+/g, " ").trim();
      const createur = createurDe(d);
      if (!propre || etat.creationEnCours || !createur) return;
      etat.creationEnCours = true;
      try {
        const cible = await createur(propre);
        etat.creationEnCours = false;
        if (cible) {
          inserer(typeof cible === "string" ? cible : cible.cible,
            d, typeof cible === "string" ? null : cible);
        } else {
          etat.message = labelsDe(d).echecCreation ||
            "Création impossible.";
          rendre();
        }
      } catch (erreur) {
        etat.creationEnCours = false;
        etat.message = (erreur && erreur.message) ||
          "Création impossible.";
        rendre();
      }
    }
    function choisir(index) {
      const s = etat.suggestions[index];
      const d = etat.declencheur;
      if (!s || !d || etat.creationEnCours) return;
      if (s.action === "nouveau") {
        if (d.requete.trim()) creer(d.requete, d);
        return;
      }
      inserer(s.cible, d, s);
    }
    function rendre() {
      panneau.innerHTML = etat.suggestions.map((s, i) =>
        '<button type="button" role="option" ' +
        'aria-selected="' + (i === etat.actif) + '" ' +
        'class="omc-autocomplete-choix' +
        (s.action ? " omc-autocomplete-action" : "") +
        (i === etat.actif ? " actif" : "") +
        '" data-index="' + i + '">' +
        (s.apercuHtml
          ? '<span class="omc-autocomplete-apercu">' + s.apercuHtml +
            "</span>"
          : '<span class="omc-autocomplete-type">' + echapper(s.type) +
            "</span>") +
        '<span class="omc-autocomplete-corps"><strong>' +
        echapper(s.titre) + "</strong>" +
        (s.detail ? "<small>" + echapper(s.detail) + "</small>" : "") +
        "</span></button>"
      ).join("") + (etat.message
        ? '<p class="omc-autocomplete-message" role="status">' +
          echapper(etat.message) + "</p>" : "");
      panneau.hidden = !etat.suggestions.length && !etat.message;
      panneau.querySelectorAll(".omc-autocomplete-choix")
        .forEach((bouton) => {
          /* Ne jamais voler le focus : le clavier reste
             ouvert, le toucher choisit sans fermer ni rouvrir. */
          for (const type of ["pointerdown", "mousedown"]) {
            bouton.addEventListener(type, (e) => { e.preventDefault(); });
          }
          bouton.addEventListener("click", () => {
            choisir(Number(bouton.dataset.index));
          });
        });
    }
    function maj() {
      if (etat.creationEnCours) return;
      etat.declencheur = declencheurLien(champ.value,
        champ.selectionStart);
      if (!etat.declencheur) { fermer(); return; }
      if (options.typesAutorises &&
          !options.typesAutorises.includes(etat.declencheur.type)) {
        fermer(); return;
      }
      const requete = etat.declencheur.requete;
      const source = options.suggestionsPour
        ? options.suggestionsPour(etat.declencheur.type)
        : (options.suggestions ? options.suggestions() : []);
      etat.suggestions = classerSuggestions(
        source, requete, { limite: options.limite });
      const labelsType = labelsDe(etat.declencheur);
      if (createurDe(etat.declencheur) && requete.trim()) {
        const action = {
          type: labelsType.typeNouveau || "Nouveau",
          action: "nouveau",
          cible: "",
          titre: labelsType.creerAvecTexte
            ? labelsType.creerAvecTexte(requete.trim())
            : "Créer « " + requete.trim() + " »",
          detail: labelsType.detailNouveau || "",
        };
        if (etat.suggestions.length) etat.suggestions.push(action);
        else etat.suggestions.unshift(action);
        etat.suggestions = etat.suggestions.slice(0, 9);
      }
      etat.actif = 0;
      rendre();
    }
    champ.addEventListener("input", maj);
    champ.addEventListener("click", maj);
    champ.addEventListener("keyup", (e) => {
      if (["ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key)) maj();
    });
    /* Installe avant le handler Entrée du chat : Entrée choisit
       et preventDefault, le chat voit defaultPrevented et
       n'envoie pas. */
    champ.addEventListener("keydown", (e) => {
      if (panneau.hidden || !etat.suggestions.length) return;
      if (e.key === "ArrowDown" || e.key === "ArrowUp") {
        e.preventDefault();
        etat.actif = (etat.actif +
          (e.key === "ArrowDown" ? 1 : -1) +
          etat.suggestions.length) % etat.suggestions.length;
        rendre();
      } else if (e.key === "Enter" || e.key === "Tab") {
        e.preventDefault();
        choisir(etat.actif);
      } else if (e.key === "Escape") {
        e.preventDefault();
        fermer();
      }
    });
    champ.addEventListener("blur", () => {
      const win = doc.defaultView;
      const delai = () => { if (!etat.creationEnCours) fermer(); };
      if (win && win.setTimeout) win.setTimeout(delai, 150);
      else delai();
    });
    return { fermer, maj, panneau };
  }

  return {
    installerAutocomplete, declencheurLien, classerSuggestions,
    normaliserRecherche,
  };
})();


/*
 * Module partage obsidian-iphone-utils : ecriture chirurgicale
 * dans les notes, garde anti-ecrasement. Deux gardes prouvees
 * dans les deux plugins, unifiees ici :
 * - instantane de section ou de champ, explorateur : la valeur
 *   relue au moment d'ecrire doit etre celle vue a l'ouverture ;
 * - empreinte SHA-256 du fichier entier, Card Maker : le
 *   fichier relu doit avoir la meme empreinte qu'a la lecture.
 * Dans les deux cas, refus propre, rien n'est ecrase, le
 * brouillon reste cote interface, pret a reessayer.
 *
 * Frontmatter edite ligne par ligne, jamais processFrontMatter
 * qui reecrit le YAML a sa facon et aplatit les types : seuls
 * les champs modifies sont reecrits, toutes les autres lignes
 * preservees octet pour octet, cle en double ou forme
 * inattendue refusee proprement. Ajout en fin de section
 * seulement, annulation du bloc exact insere seulement.
 * Aucun nom de champ ni de section de plugin code ici.
 * Copie vendoree, voir src/shared/VERSION.
 */
const EcriturePartagee = (() => {
  function erreurConflit(message) {
    const erreur = new Error(message);
    erreur.code = "conflit";
    return erreur;
  }

  /* Empreinte SHA-256 hexadecimale, crypto.subtle dans
     Obsidian, repli Node pour les tests hors Obsidian. */
  async function sha256Hex(texte) {
    const data = new TextEncoder().encode(String(texte));
    if (typeof crypto !== "undefined" && crypto.subtle &&
        crypto.subtle.digest) {
      const digest = await crypto.subtle.digest("SHA-256", data);
      return Array.from(new Uint8Array(digest))
        .map((b) => b.toString(16).padStart(2, "0")).join("");
    }
    const nodeCrypto = require("crypto");
    return nodeCrypto.createHash("sha256")
      .update(String(texte), "utf8").digest("hex");
  }

  /*
   * Ecriture gardee par empreinte : relire, comparer, ecrire
   * seulement si inchange. options : lire() -> contenu ou
   * null si absent, ecrire(contenu), baseHash ou baseContent,
   * newContent. Rend {ok:true} ou {ok:false, raison:
   * "absent" ou "conflit", brouillon: newContent}.
   */
  async function ecrireSiInchange(options) {
    const actuel = await options.lire();
    if (actuel === null || actuel === undefined) {
      return { ok: false, raison: "absent",
        brouillon: options.newContent };
    }
    const empreinteActuelle = await sha256Hex(actuel);
    const empreinteBase = options.baseHash ||
      (await sha256Hex(options.baseContent || ""));
    if (empreinteActuelle !== empreinteBase) {
      return { ok: false, raison: "conflit",
        brouillon: options.newContent };
    }
    await options.ecrire(options.newContent);
    return { ok: true };
  }

  /* ---------- Frontmatter ligne par ligne ---------- */

  function decouperFrontmatter(contenu) {
    const texte = String(contenu);
    const finLigne = texte.includes("\r\n") ? "\r\n" : "\n";
    const lignes = texte.split(finLigne);
    if (!lignes.length || lignes[0].trim() !== "---") return null;
    let fermeture = -1;
    for (let i = 1; i < lignes.length; i++) {
      if (lignes[i].trim() === "---" || lignes[i].trim() === "...") {
        fermeture = i;
        break;
      }
    }
    if (fermeture < 0) return null;
    return { lignes, fermeture, finLigne };
  }

  function nettoyerScalaire(valeur) {
    let v = String(valeur).trim();
    if (v.length >= 2 &&
        ((v[0] === '"' && v[v.length - 1] === '"') ||
         (v[0] === "'" && v[v.length - 1] === "'"))) {
      if (v[0] === '"') {
        try { v = JSON.parse(v); } catch (e) { v = v.slice(1, -1); }
      } else {
        v = v.slice(1, -1).replace(/''/g, "'");
      }
    }
    return v === "" ? null : v;
  }

  /* Champs de premier niveau : debut, fin de bloc (lignes
     indentees et items de liste), valeur lue liste ou
     scalaire. Null si une cle apparait en double. */
  function champsFrontmatter(decoupe) {
    const champs = new Map();
    const { lignes, fermeture } = decoupe;
    let i = 1;
    while (i < fermeture) {
      const m = lignes[i].match(/^([A-Za-z_][A-Za-z0-9_-]*):[ \t]?(.*)$/);
      if (!m) { i++; continue; }
      const cle = m[1];
      let fin = i + 1;
      while (fin < fermeture &&
          (/^[ \t]/.test(lignes[fin]) || /^-[ \t]/.test(lignes[fin]))) {
        fin++;
      }
      const brut = m[2].trim();
      let valeur;
      if (brut.startsWith("[") && brut.endsWith("]")) {
        valeur = brut.slice(1, -1).split(",")
          .map(nettoyerScalaire).filter(Boolean);
      } else if (brut === "" && fin > i + 1) {
        valeur = [];
        for (let j = i + 1; j < fin; j++) {
          const item = lignes[j].match(/^[ \t]*-[ \t]+(.*)$/);
          if (item) {
            const v = nettoyerScalaire(item[1]);
            if (v) valeur.push(v);
          }
        }
        if (!valeur.length) valeur = null;
      } else {
        valeur = nettoyerScalaire(brut);
      }
      if (champs.has(cle)) return null;
      champs.set(cle, { debut: i, fin, valeur });
      i = fin;
    }
    return champs;
  }

  function scalaireYaml(valeur) {
    const v = String(valeur);
    if (/^[^\s:#\[\]{},&*!|>'"%@`][^:#]*$/.test(v) &&
        !/^(true|false|null|~|yes|no|on|off)$/i.test(v) &&
        !/^-?\d+(\.\d+)?$/.test(v)) {
      return v;
    }
    return JSON.stringify(v);
  }

  function lignesChamp(cle, valeur) {
    if (Array.isArray(valeur)) {
      if (!valeur.length) return [cle + ":"];
      return [cle + ":"].concat(
        valeur.map((v) => "  - " + scalaireYaml(v)));
    }
    if (valeur === null || valeur === undefined || valeur === "") {
      return [cle + ":"];
    }
    if (typeof valeur === "number" || typeof valeur === "boolean") {
      return [cle + ": " + valeur];
    }
    return [cle + ": " + scalaireYaml(valeur)];
  }

  function valeursEgales(a, b) {
    const na = a === undefined ? null : a;
    const nb = b === undefined ? null : b;
    if (Array.isArray(na) || Array.isArray(nb)) {
      return Array.isArray(na) && Array.isArray(nb) &&
        na.length === nb.length &&
        na.every((v, i) => String(v) === String(nb[i]));
    }
    if (na === null || nb === null) return na === nb;
    return String(na) === String(nb);
  }

  /*
   * Applique les seuls champs demandes et modifies. Un champ
   * absent de l'objet n'est jamais touche, envoi partiel
   * seulement. Sans changement, contenu identique a l'octet.
   * Leve si frontmatter illisible ou ambigu.
   */
  function appliquerEditionFrontmatter(contenu, champs) {
    const decoupe = decouperFrontmatter(contenu);
    if (!decoupe) {
      throw new Error("frontmatter illisible, rien n'a été modifié.");
    }
    const existants = champsFrontmatter(decoupe);
    if (!existants) {
      throw new Error("frontmatter ambigu, rien n'a été modifié.");
    }
    const { lignes, fermeture, finLigne } = decoupe;
    const remplacements = [];
    for (const cle of Object.keys(champs || {})) {
      const nouvelle = champs[cle] === undefined ? null : champs[cle];
      const champ = existants.get(cle);
      const actuelle = champ ? champ.valeur : null;
      if (valeursEgales(actuelle, nouvelle)) continue;
      remplacements.push({
        debut: champ ? champ.debut : fermeture,
        fin: champ ? champ.fin : fermeture,
        lignes: lignesChamp(cle, nouvelle),
      });
    }
    if (!remplacements.length) return String(contenu);
    remplacements.sort((a, b) => b.debut - a.debut);
    for (const r of remplacements) {
      lignes.splice(r.debut, r.fin - r.debut, ...r.lignes);
    }
    return lignes.join(finLigne);
  }

  function valeurChamp(contenu, cle) {
    const decoupe = decouperFrontmatter(contenu);
    if (!decoupe) return null;
    const existants = champsFrontmatter(decoupe);
    if (!existants) return null;
    const champ = existants.get(cle);
    return champ ? champ.valeur : null;
  }

  /* Micro-edition d'un champ avec garde instantane : la
     valeur relue doit etre celle vue a l'ouverture. */
  function editerChampGarde(contenu, cle, valeur, instantane) {
    const actuelle = valeurChamp(contenu, cle);
    if (!valeursEgales(actuelle, instantane)) {
      throw erreurConflit(
        "le champ a changé depuis l'ouverture, rien n'a été écrasé.");
    }
    const champs = {};
    champs[cle] = valeur;
    return appliquerEditionFrontmatter(contenu, champs);
  }

  /* ---------- Sections du corps ---------- */

  function echapperRegex(texte) {
    return String(texte).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  function sectionDansContenu(contenu, nom) {
    const texte = String(contenu);
    let debutCorps = 0;
    if (texte.startsWith("---")) {
      const fin = texte.indexOf("\n---", 3);
      if (fin >= 0) {
        const apres = texte.indexOf("\n", fin + 1);
        debutCorps = apres >= 0 ? apres + 1 : texte.length;
      }
    }
    const corps = texte.slice(debutCorps);
    const re = new RegExp(
      "^(#{1,4}[ \\t]+" + echapperRegex(nom) +
      "[ \\t]*\\n)([\\s\\S]*?)(?=^#{1,4}[ \\t]+|(?![\\s\\S]))", "m");
    const m = corps.match(re);
    if (!m) return null;
    return {
      debutTitre: debutCorps + m.index,
      debutContenu: debutCorps + m.index + m[1].length,
      fin: debutCorps + m.index + m[0].length,
      contenu: m[2],
    };
  }

  function contenuSection(contenu, nom) {
    const section = sectionDansContenu(contenu, nom);
    return section ? section.contenu.trim() : "";
  }

  /*
   * Bloc d'ajout. Sans citation, texte tel quel. Avec citation,
   * convention tranchee : une seule ligne, texte exact cite
   * prefixe >. Deux parties separees par Entrée ou ligne vide,
   * la premiere commentaire plain, la deuxieme texte exact
   * cite, chaque ligne prefixee >.
   */
  function blocAjout(texte, citation) {
    const propre = String(texte || "").replace(/\r\n/g, "\n").trim();
    if (!propre) {
      const erreur = new Error("texte vide, rien n'a été ajouté.");
      erreur.code = "texte_vide";
      throw erreur;
    }
    if (!citation) return propre;
    const prefixer = (bloc) => bloc.split("\n")
      .map((ligne) => ligne.trim() ? "> " + ligne : ">").join("\n");
    const paragraphes = propre.split(/\n[ \t]*\n+/);
    if (paragraphes.length >= 2) {
      return paragraphes[0].trim() + "\n" +
        prefixer(paragraphes.slice(1).join("\n\n").trim());
    }
    const lignes = propre.split("\n");
    if (lignes.length >= 2) {
      return lignes[0].trim() + "\n" +
        prefixer(lignes.slice(1).join("\n").trim());
    }
    return prefixer(propre);
  }

  /*
   * Ajout en fin de section, garde instantane optionnelle,
   * section absente creee a la fin. Rend {contenu, bloc,
   * section, creee}, le bloc exact sert a l'annulation.
   */
  function ajouterASection(contenu, nom, texte, options) {
    const opts = options || {};
    if (opts.instantane !== null && opts.instantane !== undefined &&
        contenuSection(contenu, nom) !== String(opts.instantane).trim()) {
      throw erreurConflit(
        "la section a changé depuis l'ouverture, rien n'a été " +
        "écrasé. Ton brouillon est conservé.");
    }
    const bloc = blocAjout(texte, opts.citation);
    const source = String(contenu);
    const section = sectionDansContenu(source, nom);
    if (!section) {
      let base = source;
      if (base && !base.endsWith("\n")) base += "\n";
      if (base && !base.endsWith("\n\n")) base += "\n";
      return { contenu: base + "## " + nom + "\n\n" + bloc + "\n",
        bloc, section: nom, creee: true };
    }
    const avant = source.slice(0, section.fin);
    const apres = source.slice(section.fin);
    let separateur = "";
    if (section.contenu.trim()) {
      separateur = avant.endsWith("\n\n") ? ""
        : avant.endsWith("\n") ? "\n" : "\n\n";
    } else {
      separateur = "\n";
    }
    const fin = apres ? "\n\n" : "\n";
    return { contenu: avant + separateur + bloc + fin + apres,
      bloc, section: nom, creee: false };
  }

  /* Annulation : retire le bloc exact insere, et seulement
     lui. Modifie, en double ou introuvable, refus propre. */
  function retirerBlocExact(contenu, nom, bloc) {
    const source = String(contenu);
    const section = sectionDansContenu(source, nom);
    const cible = String(bloc || "");
    if (!section || !cible) {
      const erreur = new Error(
        "bloc introuvable, annulation impossible, rien n'a été changé.");
      erreur.code = "bloc_modifie";
      throw erreur;
    }
    const brut = section.contenu;
    const premier = brut.indexOf(cible);
    if (premier < 0 || brut.indexOf(cible, premier + 1) >= 0) {
      const erreur = new Error(
        "le bloc ajouté a changé depuis, annulation impossible, " +
        "rien n'a été changé.");
      erreur.code = "bloc_modifie";
      throw erreur;
    }
    let debut = premier;
    let fin = premier + cible.length;
    if (brut.slice(Math.max(0, debut - 2), debut) === "\n\n") {
      debut -= 2;
    } else if (brut.slice(fin, fin + 2) === "\n\n") {
      fin += 2;
    } else if (brut[debut - 1] === "\n") {
      debut -= 1;
    }
    const nouveauBrut = brut.slice(0, debut) + brut.slice(fin);
    return source.slice(0, section.debutContenu) + nouveauBrut +
      source.slice(section.fin);
  }

  /* Correction d'une seule section avec garde instantane. */
  function editerSectionGardee(contenu, nom, nouveau, instantane) {
    if (contenuSection(contenu, nom) !==
        String(instantane || "").trim()) {
      throw erreurConflit(
        "la section a changé depuis l'ouverture, rien n'a été " +
        "écrasé. Ton brouillon est conservé, recharge la " +
        "section pour réessayer.");
    }
    const texte = String(contenu);
    const section = sectionDansContenu(texte, nom);
    const propre = String(nouveau || "").replace(/\s+$/, "");
    if (!section) {
      let base = texte;
      if (base && !base.endsWith("\n")) base += "\n";
      if (base && !base.endsWith("\n\n")) base += "\n";
      return base + "## " + nom + "\n\n" +
        (propre ? propre + "\n" : "");
    }
    const apres = texte.slice(section.fin);
    const suffixe = apres ? "\n\n" : "\n";
    return texte.slice(0, section.debutContenu) +
      (propre ? "\n" + propre + suffixe : "\n") + apres;
  }

  return {
    sha256Hex, ecrireSiInchange,
    appliquerEditionFrontmatter, valeurChamp, editerChampGarde,
    sectionDansContenu, contenuSection, blocAjout,
    ajouterASection, retirerBlocExact, editerSectionGardee,
  };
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
    obligatoire: !!(card.obligatoire || card.badge_creux),
    badge_creux: !!(card.obligatoire || card.badge_creux),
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
      .replace(/\[logo ([^\]]+)\]/g, " \u0001L:$1\u0001 ")
      // Jeton generique du @ icones, 30 dec. 2026 : [icône Nom]
      // se rend comme un logo nomme, assets ou repli generique.
      // Alias structurels : sablier et passifs retrouvent leur
      // vraie cle moteur au lieu d'un logo inconnu.
      .replace(/\[icône sablier\]/gi, " \u0001S\u0001 ")
      .replace(/\[icône passif (ap|ep|activer|bureau)\]/gi,
        " \u0001PA:$1\u0001 ")
      .replace(/\[icône ([^\]]+)\]/g, " \u0001L:$1\u0001 ");
    var toks = [];
    s.split(/\s+/).filter(Boolean).forEach(function (w) {
      if (w[0] === "\u0001" && w[w.length - 1] === "\u0001") {
        var inner = w.slice(1, -1);
        if (inner === "E") toks.push(["eclair", null]);
        else if (inner === "P") toks.push(["employe", null]);
        else if (inner === "S") toks.push(["sablier", null]);
        else if (inner.indexOf("PA:") === 0) {
          toks.push(["passif", inner.slice(3).toLowerCase()]);
        }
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
      } else if (tok[0] === "sablier") {
        words.push("[icône sablier]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_sablier", "sablier");
      } else if (tok[0] === "passif") {
        words.push("[icône passif " + tok[1] + "]");
        self.icon(x + tx, y + i * lineH, lineH,
          rolePrefix + "_passif_" + tok[1], "passif:" + tok[1]);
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
  // Badge creux = marque des obligatoires, regles 22 nov.
  // 2026, fusion Nicolas 1er janv. 2027, lecture OU.
  var badgeCreux = !!(card.badge_creux || card.obligatoire);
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
    // Oracle Pillow : « Âge N » centre bas de bande, mm 81,
    // remonte dans la rangee vide la plus basse si Finances
    // est occupee, sinon coupe par l'onglet.
    var occupees = {};
    CHANTIERS.forEach(function (chant, i) {
      if (present[chant] || tabNum[chant] != null) occupees[i] = true;
    });
    var derniere = CHANTIERS.length - 1;
    var yAge = mm(81);
    if (occupees[derniere]) {
      var vides = CHANTIERS.map(function (c, i) { return i; })
        .filter(function (i) { return !occupees[i]; });
      if (vides.length) {
        yAge = mm(14) + Math.max.apply(null, vides) * mm(12) +
          (mm(10) - 28) / 2 - 2;
      }
    }
    var txtAge = "Âge " + age;
    var twAge = textWidth(txtAge, "b", 28);
    t.text(mm(13.5) - twAge / 2, yAge, txtAge, 28, "age", "b", INK);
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
  if ((card.badge_creux || card.obligatoire) && man && man.face &&
      !man.face.badge_creux) {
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

  

  // Document iframe bundle par build.py, marqueur remplace
  // exactement une fois, comme le gabarit de l'explorateur.
  const DOCUMENT_IFRAME = "<!DOCTYPE html>\n<html lang=\"fr\">\n<head>\n<meta charset=\"utf-8\">\n<meta name=\"viewport\" content=\"width=device-width, initial-scale=1, viewport-fit=cover\">\n<title>Card Maker</title>\n<style>\n@layer omc {\n/* obsidian-iphone-utils : styles des composants partages.\n   Prefixe omc- partout, aucune collision avec les classes des\n   plugins. La palette arrive par variables : poser la classe omc\n   sur la racine de la vue et data-omc-palette=\"lectures\" ou\n   \"cartes\", ou redefinir les variables --omc-* dans le plugin.\n   Fond anthracite commun, accents propres a chaque plugin,\n   zero degrade, titres complets jamais tronques.\n   Geometrie prouvee dans l'explorateur de lectures, reprise par\n   Card Maker : dock bas a marge de coin 18 px, rangee utilitaire\n   74 px au-dessus du dock (bottom 92), panneau filtres vers le\n   haut, contenu des y68 sous la Dynamic Island, sliders en haut\n   a y120 quand un plugin en a, fiche fixe sans transition de\n   hauteur, chat pleine largeur au pouce. Aucun controle\n   essentiel ne vit dans la zone native du haut. */\n\n.omc {\n  --omc-fond: #232629;\n  --omc-fond-2: #1d2023;\n  --omc-surface: #2d3136;\n  --omc-surface-2: #363b41;\n  --omc-texte: #eceff1;\n  --omc-doux: #aeb8c0;\n  --omc-bord: rgba(255, 255, 255, 0.14);\n  --omc-verre: rgba(45, 49, 54, 0.72);\n  --omc-marge-coin: 18px;\n  --omc-reserve-haut: 68px;\n  --omc-sliders-haut: 120px;\n  /* Defaut : palette lectures, bordeaux et turquoise. */\n  --omc-accent: #45d6d0;\n  --omc-accent-fort: #1a9aa8;\n  --omc-accent-pale: #9bf0ec;\n  --omc-accent-doux: #123c3e;\n  --omc-sur-accent: #073638;\n  --omc-accent2: #e58aa8;\n  --omc-accent2-fort: #c94f78;\n  --omc-accent2-pale: #f2bfd1;\n  --omc-accent2-doux: #47202f;\n  --omc-sur-accent2: #33101f;\n  --omc-erreur: #e58aa8;\n  /* Fluidite explorateur, valeurs exactes du gabarit :\n     courbe douce et ressort, ombres douces, rayon 20. */\n  --omc-courbe-douce: cubic-bezier(.22, 1, .36, 1);\n  --omc-courbe-ressort: cubic-bezier(.34, 1.28, .64, 1);\n  --omc-ombre: 0 18px 45px rgba(0, 0, 0, .28);\n  --omc-ombre-douce: 0 8px 28px rgba(0, 0, 0, .2);\n  box-sizing: border-box;\n  color: var(--omc-texte);\n  background: var(--omc-fond);\n  color-scheme: dark;\n}\n.omc[data-omc-palette=\"lectures\"] {\n  --omc-accent: #45d6d0;\n  --omc-accent-fort: #1a9aa8;\n  --omc-accent-pale: #9bf0ec;\n  --omc-accent-doux: #123c3e;\n  --omc-sur-accent: #073638;\n  --omc-accent2: #e58aa8;\n  --omc-accent2-fort: #c94f78;\n  --omc-accent2-pale: #f2bfd1;\n  --omc-accent2-doux: #47202f;\n  --omc-sur-accent2: #33101f;\n  --omc-erreur: #e58aa8;\n}\n.omc[data-omc-palette=\"cartes\"] {\n  --omc-texte: #ece9e2;\n  --omc-doux: #a8adb3;\n  --omc-accent: #f07d1a;\n  --omc-accent-fort: #c2510a;\n  --omc-accent-pale: #ffb877;\n  --omc-accent-doux: #563e2f;\n  --omc-sur-accent: #ffffff;\n  --omc-accent2: #2e7d4f;\n  --omc-accent2-fort: #1e4d2e;\n  --omc-accent2-pale: #8fd6a4;\n  --omc-accent2-doux: #2d483e;\n  --omc-sur-accent2: #ffffff;\n  --omc-erreur: #e06c5a;\n}\n.omc *, .omc *::before, .omc *::after { box-sizing: border-box; }\n.omc button {\n  font: inherit;\n  color: inherit;\n  -webkit-tap-highlight-color: transparent;\n  touch-action: manipulation;\n  cursor: pointer;\n  /* Reset du CSS hote Obsidian, lecon captures iPhone Card Maker\n     0.5.0 du 30 dec. 2026 : dans le DOM direct, l'hote impose\n     aux button une hauteur fixe d'input et un nowrap, ce qui\n     clippait rangees, grille, sets et questions. L'explorateur\n     en iframe ne subit pas ce CSS, d'ou l'ecart simulation\n     contre iPhone. Hauteur toujours auto ici, les composants\n     posent leurs min-height eux-memes.\n     Jamais text-align ni justify-content en inherit ici :\n     .omc button a une specificite (0,1,1) qui bat les classes\n     composants (0,1,0) comme .omc-btn, .omc-segment et\n     .omc-onglet, et le texte des boutons partait a gauche,\n     captures 31 dec. 2026. Chaque composant pose son alignement\n     lui-meme, centre pour les boutons a texte, gauche pour les\n     rangees, et sa classe bat le button elementaire de l'hote. */\n  height: auto;\n  max-height: none;\n  white-space: normal;\n  box-shadow: none;\n}\n.omc button:focus-visible, .omc input:focus-visible,\n.omc select:focus-visible, .omc textarea:focus-visible {\n  outline: 2px solid var(--omc-accent);\n  outline-offset: 2px;\n}\n.omc-icone { display: inline-flex; flex: 0 0 auto; }\n.omc-icone svg { display: block; }\n\n/* En-tete compact, contenu des y68, aucun controle essentiel\n   en haut. Le plugin peut ajuster --omc-reserve-haut selon la\n   position reelle de sa vue, plancher 68 sur telephone. */\n.omc-entete {\n  flex: 0 0 auto;\n  padding: 10px 14px 6px; padding-top: var(--omc-reserve-haut);\n}\n.omc-entete-titre {\n  font-size: 20px; font-weight: 700; line-height: 1.3;\n  overflow-wrap: anywhere;\n}\n.omc-entete-sous {\n  font-size: 12.5px; line-height: 1.35; color: var(--omc-doux);\n  overflow-wrap: anywhere;\n}\n/* Reserve de fin de liste : le dock et la rangee utilitaire ne\n   recouvrent jamais le dernier element. */\n.omc-liste {\n  flex: 0 0 auto;\n  padding: 8px 14px 172px;\n  display: flex; flex-direction: column; gap: 10px;\n}\n.omc-liste > * { flex: 0 0 auto; }\n/* Entree de vue explorateur, .38 s, pose seulement au\n   changement d'onglet par le plugin, jamais a chaque rendu. */\n.omc-vue-entre .omc-entete,\n.omc-vue-entre .omc-liste {\n  animation: omc-vue-entre .38s cubic-bezier(.2, .8, .2, 1) both;\n}\n@keyframes omc-vue-entre {\n  from { opacity: 0; transform: translateY(12px); }\n  to { opacity: 1; transform: none; }\n}\n/* Cascade des rangees, livre-entre explorateur .42 s,\n   delai 24 ms par rang, borne par le plugin via --omc-i. */\n.omc-vue-entre .omc-rangee {\n  animation: omc-rangee-entre .42s cubic-bezier(.2, .8, .2, 1) both;\n  animation-delay: calc(var(--omc-i, 0) * 24ms);\n}\n@keyframes omc-rangee-entre {\n  from { opacity: 0; transform: translateY(12px) scale(.99); }\n  to { opacity: 1; transform: none; }\n}\n.omc-vide {\n  padding: 28px 18px; text-align: center; color: var(--omc-doux);\n  line-height: 1.45;\n}\n\n/* Boutons, pastilles, badges compteurs coin superieur. */\n.omc-btn {\n  display: inline-flex; align-items: center; justify-content: center;\n  text-align: center;\n  gap: 8px; min-height: 44px; min-width: 44px; padding: 10px 14px;\n  border-radius: 999px; border: 1px solid var(--omc-bord);\n  background: var(--omc-surface); color: var(--omc-texte);\n  font-size: 15px; line-height: 1.2;\n}\n.omc-btn:active { background: var(--omc-surface-2); }\n.omc-btn:disabled { opacity: 0.45; cursor: default; }\n.omc-btn-fantome { background: transparent; border-color: transparent; }\n.omc-btn-rond { border-radius: 999px; padding: 10px; }\n.omc-pastille {\n  display: inline-flex; align-items: center; justify-content: center;\n  flex: 0 0 auto; padding: 2px 9px;\n  border-radius: 999px; border: 1px solid var(--omc-bord);\n  background: var(--omc-surface-2); color: var(--omc-texte);\n  font-size: 11.5px; font-weight: 600; line-height: 1.5;\n  white-space: normal; text-align: center;\n  /* break-word, jamais anywhere : anywhere plus une colonne\n     ecrasee cassait la pastille lettre par lettre, captures\n     Sets et fiche 31 dec. 2026. */\n  overflow-wrap: break-word; max-width: 100%;\n}\n.omc-pastille-accent {\n  background: var(--omc-accent-doux); color: var(--omc-accent-pale);\n  border-color: var(--omc-accent);\n}\n.omc-pastille-accent2 {\n  background: var(--omc-accent2-doux); color: var(--omc-accent2-pale);\n  border-color: var(--omc-accent2-fort);\n}\n.omc-badge {\n  position: absolute; top: 2px; right: 6px; min-width: 19px;\n  height: 19px; padding: 0 5px; border-radius: 999px;\n  background: var(--omc-accent-fort); color: var(--omc-sur-accent);\n  font-size: 11px; font-weight: 700; line-height: 19px;\n  text-align: center; pointer-events: none;\n}\n\n/* Dock onglets : pilule verre pleine largeur, marge de coin\n   18 px en bas, 14 px sur les cotes, boutons min-height 52,\n   icone 20 plus label 10,5. Le conteneur fixed ne capte aucun\n   toucher hors de ses boutons. */\n.omc-dock {\n  position: fixed; left: 14px; right: 14px;\n  bottom: var(--omc-marge-coin); z-index: 60;\n  display: flex; gap: 4px; padding: 5px;\n  border: 1px solid var(--omc-bord); border-radius: 999px;\n  background: var(--omc-verre);\n  backdrop-filter: blur(30px) saturate(1.4);\n  -webkit-backdrop-filter: blur(30px) saturate(1.4);\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);\n  transition: opacity 0.28s ease, transform 0.28s ease,\n    visibility 0.28s ease;\n}\n.omc-onglet {\n  position: relative; flex: 1 1 0; min-width: 0;\n  display: flex; flex-direction: column; align-items: center;\n  justify-content: center; text-align: center; gap: 2px; min-height: 52px;\n  padding: 6px 1px; border: 0; border-radius: 999px;\n  background: transparent; color: var(--omc-doux);\n  font-size: 10.5px; font-weight: 700; line-height: 1.15;\n  letter-spacing: -0.02em; white-space: nowrap;\n}\n.omc-onglet:active { transform: scale(0.96); }\n.omc-onglet-actif {\n  background: var(--omc-accent-doux); color: var(--omc-texte);\n  box-shadow: inset 0 0 0 1px var(--omc-accent-fort);\n}\n.omc-onglet-actif .omc-icone { color: var(--omc-accent-pale); }\n\n/* Rangee utilitaire : filtres a gauche, pilule Git et X a\n   droite, bottom 92 (dock 18 plus hauteur dock plus ecart).\n   Le conteneur ne capte aucun toucher, seuls les controles. */\n.omc-utilitaire {\n  position: fixed; left: 14px; right: 14px; bottom: 92px;\n  z-index: 60; display: flex; align-items: center;\n  justify-content: space-between; pointer-events: none;\n  transition: opacity 0.28s ease, transform 0.28s ease,\n    visibility 0.28s ease;\n}\n.omc-utilitaire-gauche {\n  display: flex; align-items: center; gap: 8px;\n  pointer-events: none;\n}\n.omc-pilule-verre {\n  pointer-events: auto; display: inline-flex; align-items: center;\n  border: 1px solid var(--omc-bord); border-radius: 999px;\n  background: var(--omc-verre);\n  backdrop-filter: blur(30px) saturate(1.4);\n  -webkit-backdrop-filter: blur(30px) saturate(1.4);\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);\n}\n.omc-btn-filtres {\n  position: relative; min-height: 46px; padding: 10px 16px;\n  gap: 7px; font-size: 14.5px; font-weight: 600;\n  color: var(--omc-accent-pale);\n}\n.omc-btn-filtres[aria-expanded=\"true\"] {\n  background: var(--omc-accent-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent-fort);\n}\n.omc-btn-filtres .omc-badge { top: -6px; right: -4px; }\n.omc-utilitaire-gauche .omc-btn-rond {\n  width: 46px; height: 46px; padding: 0; justify-content: center;\n  color: var(--omc-doux);\n}\n.omc-btn-reinit.actif {\n  color: var(--omc-accent2-pale); background: var(--omc-accent2-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent2-fort);\n}\n.omc-pilule-git-x { padding: 3px; gap: 0; }\n.omc-pilule-btn {\n  display: inline-flex; align-items: center; justify-content: center;\n  text-align: center;\n  width: 40px; height: 40px; border: 0; border-radius: 999px;\n  background: transparent; color: var(--omc-texte); padding: 0;\n}\n.omc-pilule-btn:active {\n  transform: scale(0.94); background: rgba(255, 255, 255, 0.08);\n}\n.omc-pilule-separateur {\n  width: 0; align-self: stretch; margin: 7px 0;\n  border-left: 1px solid var(--omc-bord);\n}\n\n\n/* Combo filtres explorateur, pilule unique : padding 3 rayon\n   999 verre blur 30, cellules 44 par 40, filets 1 px, icones\n   19, pastilles coin top -5 right -3 min 19 bordure 2 px.\n   Centre domaine non cliquable, pastille compte resultant en\n   accent2 (vert foret cote cartes, bordeaux cote lectures),\n   badge familles actives sur les curseurs masque a zero,\n   fleche desactivee opacite 0,48 si rien a reinitialiser.\n   Cellule extra optionnelle meme gabarit, la pilule Git et X\n   garde sa place a droite. */\n.omc-combo { padding: 3px; gap: 0; }\n.omc-combo-cellule {\n  position: relative; flex: 0 0 auto;\n  display: inline-flex; align-items: center; justify-content: center;\n  text-align: center;\n  width: 44px; height: 40px; min-width: 44px; min-height: 40px;\n  border: 0; border-radius: 999px; background: transparent;\n  color: var(--omc-texte); padding: 0;\n}\nbutton.omc-combo-cellule:active {\n  transform: scale(0.94); background: rgba(255, 255, 255, 0.08);\n}\n.omc-btn-curseurs { color: var(--omc-accent-pale); }\n.omc-btn-curseurs.actif {\n  background: var(--omc-accent-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent-fort);\n}\n.omc-combo .omc-badge {\n  top: -5px; right: -3px; border: 2px solid var(--omc-fond);\n  height: 19px; line-height: 15px;\n}\n.omc-combo-centre { color: var(--omc-accent-pale); cursor: default; }\n.omc-combo-compte {\n  position: absolute; top: -5px; right: -3px; min-width: 19px;\n  height: 19px; padding: 0 5px; border-radius: 999px;\n  border: 2px solid var(--omc-fond);\n  background: var(--omc-accent2-fort); color: var(--omc-sur-accent2);\n  font-size: 11px; font-weight: 700; line-height: 15px;\n  text-align: center; pointer-events: none;\n  font-variant-numeric: tabular-nums;\n}\n.omc-combo .omc-btn-reinit { color: var(--omc-doux); }\n.omc-combo .omc-btn-reinit.actif {\n  color: var(--omc-accent2-pale); background: var(--omc-accent2-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent2-fort);\n}\n.omc-combo .omc-btn-reinit:disabled { opacity: 0.48; cursor: default; }\n.omc-combo-extra { color: var(--omc-doux); }\n.omc-combo-extra.actif {\n  color: var(--omc-accent-pale); background: var(--omc-accent-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent-fort);\n}\n\n/* Chrome d'interface masque : tap vide bascule, defilement\n   masque, fondu 0,28 s, aucun saut de contenu, zones reservees\n   dans les deux etats. Le chat de fiche n'en fait pas partie. */\n.omc-chrome-masque .omc-dock,\n.omc-chrome-masque .omc-utilitaire {\n  opacity: 0; visibility: hidden; pointer-events: none;\n  transform: translateY(14px);\n}\n.omc-chrome-masque .omc-sliders-haut {\n  opacity: 0; visibility: hidden; pointer-events: none;\n  transform: translateY(-14px);\n}\n.omc-chrome-masque .omc-dock *,\n.omc-chrome-masque .omc-utilitaire *,\n.omc-chrome-masque .omc-sliders-haut * {\n  pointer-events: none !important;\n}\n/* Fiche ouverte : tout le dock se retire, aucun element\n   derriere le chat ni son envoi, clavier ouvert ou non. */\n.omc-fiche-ouverte .omc-dock,\n.omc-fiche-ouverte .omc-utilitaire,\n.omc-fiche-ouverte .omc-sliders-haut {\n  display: none !important;\n}\n\n/* Sliders en haut sous la Dynamic Island, exception demande\n   par l’utilisateur pour les vues qui en ont : y120 a 166, sans\n   titre au-dessus, hors du dock. Segmenté pleine largeur. */\n.omc-sliders-haut {\n  position: fixed; left: 14px; right: 14px;\n  top: var(--omc-sliders-haut); z-index: 59;\n  transition: opacity 0.28s ease, transform 0.28s ease,\n    visibility 0.28s ease;\n}\n\n/* Segmenté a pastille glissante, meme famille partout :\n   destinations du chat, segments de fiche, sliders du haut.\n   Le JS pose --omc-seg-n (nombre de choix) et --omc-seg-i\n   (index actif), la pastille glisse sans bouger les boutons. */\n.omc-segmente {\n  position: relative; display: flex; gap: 2px; padding: 3px;\n  border: 1px solid var(--omc-bord); border-radius: 999px;\n  background: var(--omc-verre);\n  backdrop-filter: blur(26px) saturate(1.08);\n  -webkit-backdrop-filter: blur(26px) saturate(1.08);\n}\n.omc-segmente-pastille {\n  position: absolute; top: 3px; bottom: 3px; left: 3px;\n  width: calc((100% - 6px - (var(--omc-seg-n, 2) - 1) * 2px)\n    / var(--omc-seg-n, 2));\n  border-radius: 999px; background: var(--omc-accent-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent-fort);\n  transform: translateX(calc(var(--omc-seg-i, 0) * (100% + 2px)));\n  transition: transform .38s var(--omc-courbe-douce);\n  pointer-events: none;\n}\n.omc-segment {\n  position: relative; z-index: 1; flex: 1 1 0; min-width: 0;\n  display: inline-flex; align-items: center; justify-content: center;\n  text-align: center;\n  gap: 7px; min-height: 38px; border: 0; border-radius: 999px;\n  background: transparent; color: var(--omc-doux);\n  padding: 6px 4px; font-size: 13.5px; font-weight: 700;\n  white-space: nowrap; transition: color 0.25s ease;\n}\n.omc-segment-actif { color: var(--omc-accent-pale); }\n.omc-segment .omc-badge { position: static; }\n\n/* Panneau filtres : carte verre qui s'ouvre vers le haut\n   depuis la gauche, recherche en tete, chips multi-choix,\n   compte resultant sur chaque chip, zero visible attenue. */\n.omc-panneau-filtres {\n  position: fixed; left: 14px; bottom: 148px; z-index: 61;\n  width: min(374px, calc(100vw - 28px));\n  max-height: calc(100dvh - var(--omc-reserve-haut) - 162px);\n  display: flex; flex-direction: column;\n  border: 1px solid var(--omc-bord); border-radius: 20px;\n  background: var(--omc-verre);\n  backdrop-filter: blur(30px) saturate(1.35);\n  -webkit-backdrop-filter: blur(30px) saturate(1.35);\n  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.52);\n  overflow: hidden;\n  animation: omc-panneau-entre .32s var(--omc-courbe-douce) both;\n}\n@keyframes omc-panneau-entre {\n  from { opacity: 0; transform: translateY(14px); }\n  to { opacity: 1; transform: none; }\n}\n.omc-panneau-tete {\n  display: flex; align-items: center; gap: 8px;\n  padding: 12px 12px 8px;\n}\n.omc-recherche {\n  flex: 1 1 auto; display: flex; align-items: center; gap: 8px;\n  min-height: 45px; padding: 0 12px;\n  border: 1px solid var(--omc-bord); border-radius: 12px;\n  background: rgba(29, 32, 35, 0.92); color: var(--omc-accent-pale);\n}\n.omc-recherche input {\n  flex: 1 1 auto; min-width: 0; border: 0; background: transparent;\n  color: var(--omc-texte); font: inherit; font-size: 16px;\n  min-height: 43px; outline: none;\n}\n.omc-panneau-corps {\n  overflow-y: auto; overflow-x: hidden; padding: 2px 14px 12px;\n}\n.omc-panneau-compte {\n  font-size: 12.5px; color: var(--omc-doux); padding: 4px 0 8px;\n}\n.omc-famille { margin-bottom: 12px; }\n.omc-famille-label {\n  font-size: 12px; font-weight: 700; letter-spacing: 0.04em;\n  text-transform: uppercase; color: var(--omc-doux);\n  margin-bottom: 6px;\n}\n.omc-chips { display: flex; flex-wrap: wrap; gap: 7px; }\n.omc-chip {\n  display: inline-flex; align-items: center; justify-content: center;\n  text-align: center; gap: 7px;\n  min-height: 38px; padding: 7px 12px;\n  border: 1px solid var(--omc-bord); border-radius: 999px;\n  background: var(--omc-surface); color: var(--omc-texte);\n  font-size: 14px; overflow-wrap: anywhere;\n}\n.omc-chip-compte {\n  font-size: 12px; font-weight: 700; color: var(--omc-doux);\n  font-variant-numeric: tabular-nums;\n}\n.omc-chip-actif {\n  background: var(--omc-accent-doux);\n  border-color: var(--omc-accent);\n  color: var(--omc-accent-pale); font-weight: 700;\n}\n.omc-chip-actif .omc-chip-compte { color: var(--omc-accent-pale); }\n.omc-chip-zero { opacity: 0.42; }\n/* Filtres en listes deroulantes, grille deux colonnes du\n   gabarit explorateur de lectures : toutes les familles\n   visibles dans le panneau, label au-dessus du select. */\n.omc-filtres-grille {\n  display: grid; grid-template-columns: 1fr 1fr; gap: 10px;\n}\n.omc-filtre-liste {\n  display: flex; flex-direction: column; gap: 5px; min-width: 0;\n}\n.omc-filtre-liste-label {\n  font-size: 11.5px; font-weight: 700; letter-spacing: 0.07em;\n  text-transform: uppercase; color: var(--omc-doux);\n}\n.omc-filtre-select {\n  width: 100%; min-width: 0; min-height: 45px;\n  padding: 10px 30px 10px 11px;\n  border: 1px solid var(--omc-bord); border-radius: 12px;\n  background-color: rgba(29, 32, 35, 0.92);\n  background-image: url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' fill='none' stroke='%23aeb8c0' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E\");\n  background-position: calc(100% - 15px) 55%;\n  background-size: 10px 6px; background-repeat: no-repeat;\n  color: var(--omc-texte); font: inherit; font-size: 15px;\n  appearance: none; -webkit-appearance: none;\n  text-align: left; justify-content: normal;\n}\n.omc-panneau-pied {\n  display: flex; gap: 8px; padding: 10px 12px 12px;\n  border-top: 1px solid var(--omc-bord);\n}\n.omc-panneau-pied .omc-btn {\n  flex: 1 1 0; min-height: 44px; padding: 8px 6px;\n  font-size: 13.5px;\n}\n\n/* Rangee liste pleine largeur, portage du layout debugue de\n   l'onglet Livres de l'explorateur (.livre du gabarit) :\n   grille media, corps minmax(0,1fr), pastilles, hauteur auto\n   jamais clippee, min-height 132 comme les livres, titre\n   complet, metadonnees poussees en bas par margin-top auto.\n   Le flex precedent plus la hauteur button de l'hote Obsidian\n   clippaient la ligne meta sur iPhone, captures 30 dec. 2026. */\n.omc-rangee {\n  display: grid;\n  grid-template-columns: auto minmax(0, 1fr) auto;\n  gap: 11px; width: 100%; justify-content: normal;\n  min-height: 132px; height: auto; padding: 12px; text-align: left;\n  border: 1px solid var(--omc-bord); border-radius: 20px;\n  background: var(--omc-surface); color: var(--omc-texte);\n  box-shadow: var(--omc-ombre-douce);\n  overflow: hidden; transition: transform .2s ease,\n    border-color .2s ease;\n}\n.omc-rangee:active { transform: scale(0.992); }\n.omc-rangee-surlignee {\n  border-color: var(--omc-accent); background: var(--omc-accent-doux);\n}\n.omc-rangee-media {\n  align-self: center; border-radius: 9px;\n  overflow: hidden; background: var(--omc-surface-2);\n  border: 1px solid var(--omc-bord);\n}\n.omc-rangee-media img {\n  display: block; width: 100%; height: 100%; object-fit: cover;\n}\n.omc-rangee-texte {\n  min-width: 0; display: flex;\n  flex-direction: column; gap: 2px;\n}\n.omc-rangee-sur {\n  font-size: 12px; font-weight: 700; color: var(--omc-accent-pale);\n  overflow-wrap: anywhere;\n}\n.omc-rangee-titre {\n  font-size: 17px; font-weight: 780; line-height: 1.22;\n  letter-spacing: -0.015em; overflow-wrap: anywhere;\n  /* Reserve deux lignes comme le titre Livres explorateur,\n     hauteur uniforme sans vide excessif, titre complet. */\n  min-height: 2.44em;\n}\n.omc-rangee-sous {\n  font-size: 14px; color: var(--omc-doux); line-height: 1.3;\n  margin-top: 3px; overflow-wrap: anywhere;\n}\n.omc-rangee-meta {\n  font-size: 12.5px; color: var(--omc-accent2);\n  font-weight: 700; line-height: 1.35; margin-top: auto;\n  padding-top: 5px; overflow-wrap: anywhere;\n}\n.omc-rangee-pastilles {\n  display: flex; flex-direction: column;\n  align-items: flex-end; gap: 5px;\n  max-width: 124px; min-width: 0;\n}\n.omc-rangee-position {\n  font-size: 11.5px; color: var(--omc-doux);\n  font-variant-numeric: tabular-nums; white-space: nowrap;\n  margin-top: auto;\n}\n\n\n/* Metadonnees segmentees, lignes fixes ordonnees : separateur\n   colle a la fin du segment precedent, aucun point median en\n   debut de ligne visuelle. Le segment long casse en son sein,\n   jamais le separateur seul. */\n.omc-rangee-meta-lignes {\n  display: flex; flex-direction: column; gap: 1px;\n}\n.omc-rangee-meta-ligne {\n  display: flex; flex-wrap: wrap; column-gap: 6px; row-gap: 0;\n  min-width: 0;\n}\n.omc-rangee-segment {\n  display: inline-flex; align-items: baseline; gap: 6px;\n  min-width: 0; max-width: 100%;\n}\n.omc-rangee-segment-texte { overflow-wrap: break-word; min-width: 0; }\n.omc-rangee-separateur { color: var(--omc-doux); flex: 0 0 auto; }\n.omc-rangee-segment-accent { color: var(--omc-accent-pale); }\n.omc-rangee-segment-accent2 { color: var(--omc-accent2-pale); }\n\n\n\n/* Meta structuree large : les lignes passent sous la colonne\n   pastilles, l'espace vide sous les pastilles sert les mots\n   au lieu de les coincer dans la colonne titre. Pastilles en\n   haut a droite, position en bas a droite, media sur deux\n   rangees. Sans meta structuree, grille historique intacte. */\n.omc-rangee-meta-large.omc-rangee-avec-media {\n  grid-template-areas:\n    \"media texte pastilles\"\n    \"media meta meta\";\n  grid-template-rows: auto 1fr;\n  row-gap: 3px;\n}\n.omc-rangee-meta-large.omc-rangee-sans-media {\n  grid-template-columns: minmax(0, 1fr) auto;\n  grid-template-areas:\n    \"texte pastilles\"\n    \"meta meta\";\n  grid-template-rows: auto 1fr;\n  row-gap: 3px;\n}\n.omc-rangee-meta-large .omc-rangee-media { grid-area: media; }\n.omc-rangee-meta-large .omc-rangee-texte { grid-area: texte; }\n.omc-rangee-meta-large .omc-rangee-meta-lignes {\n  grid-area: meta; margin-top: 0; padding-top: 2px;\n  align-self: end;\n}\n.omc-rangee-meta-large .omc-rangee-pastilles { grid-area: pastilles; }\n.omc-rangee-meta-large { position: relative; }\n.omc-rangee-meta-large .omc-rangee-position {\n  position: absolute; right: 12px; bottom: 12px; margin-top: 0;\n}\n.omc-rangee-meta-large.omc-rangee-avec-position\n  .omc-rangee-meta-lignes { padding-right: 42px; }\n\n/* Carte statistiques Apercu explorateur, valeurs du gabarit\n   traduites en variables de palette : titre accent pale\n   (orange pale cote cartes, turquoise pale cote lectures,\n   convergence par variable, pas par couleur codee), barres\n   accent (orange cote cartes), ligne active nom gras et\n   barre accent2 fort (vert foret cote cartes). Zero degrade.\n   Rangee grille nom, compte, moyenne, piste en pleine\n   largeur dessous. */\n.omc-carte-stats {\n  border: 1px solid var(--omc-bord); border-radius: 20px;\n  background: var(--omc-surface); padding: 17px;\n  box-shadow: var(--omc-ombre-douce);\n}\n.omc-carte-stats-tete {\n  display: flex; align-items: center; justify-content: space-between;\n  gap: 10px; min-width: 0; margin-bottom: 6px;\n}\n.omc-carte-stats-titre {\n  font-size: 15px; font-weight: 750; line-height: 1.3;\n  color: var(--omc-accent-pale); margin: 0; min-width: 0;\n  overflow-wrap: break-word;\n}\n.omc-tri { display: flex; align-items: center; gap: 2px; flex: 0 0 auto; }\n.omc-tri-btn {\n  position: relative;\n  display: inline-flex; align-items: center; justify-content: center;\n  text-align: center;\n  width: 31px; height: 31px; min-width: 31px; min-height: 31px;\n  padding: 0; border: 0; border-radius: 999px;\n  background: transparent; color: var(--omc-doux);\n}\n.omc-tri-btn:active { transform: scale(0.94); }\n.omc-tri-btn.actif {\n  color: var(--omc-accent-pale); background: var(--omc-accent-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent-fort);\n}\n.omc-tri-priorite {\n  position: absolute; top: -4px; right: -4px; min-width: 15px;\n  height: 15px; padding: 0 3px; border-radius: 999px;\n  border: 2px solid var(--omc-surface);\n  background: var(--omc-accent-fort); color: var(--omc-sur-accent);\n  font-size: 9.5px; font-weight: 800; line-height: 11px;\n  text-align: center; pointer-events: none;\n}\n.omc-tri-reinit { color: var(--omc-accent2-pale); }\n.omc-stat-rangee {\n  display: grid; width: 100%;\n  grid-template-columns: minmax(0, 1fr) auto auto;\n  grid-template-areas: \"nom compte moyenne\" \"piste piste piste\";\n  column-gap: 10px; row-gap: 2px; align-items: baseline;\n  height: auto; min-height: 0; padding: 7px 8px;\n  border: 1px solid transparent; border-radius: 12px;\n  background: transparent; color: var(--omc-texte);\n  text-align: left; justify-content: normal; cursor: pointer;\n}\n.omc-stat-rangee:active { background: rgba(255, 255, 255, 0.05); }\n.omc-stat-nom {\n  grid-area: nom; font-size: 14.5px; line-height: 1.3;\n  min-width: 0; overflow-wrap: break-word;\n}\n.omc-stat-compte {\n  grid-area: compte; font-size: 15px; font-weight: 850;\n  min-width: 30px; text-align: right;\n  font-variant-numeric: tabular-nums;\n}\n.omc-stat-moyenne {\n  grid-area: moyenne; display: inline-flex; align-items: baseline;\n  gap: 4px; min-width: 52px; padding-left: 10px;\n  border-left: 1px solid var(--omc-bord);\n  font-size: 12.5px; color: var(--omc-doux);\n  font-variant-numeric: tabular-nums; white-space: nowrap;\n}\n.omc-stat-suffixe { font-size: 10.5px; color: var(--omc-doux); }\n.omc-stat-piste {\n  grid-area: piste; position: relative; display: block;\n  height: 16px; width: 100%;\n}\n.omc-stat-piste::before {\n  content: \"\"; position: absolute; left: 0; right: 0; top: 7px;\n  height: 1px; background: var(--omc-bord);\n}\n.omc-stat-barre {\n  position: absolute; left: 0; top: 6px; height: 4px;\n  width: 0; border-radius: 999px; background: var(--omc-accent);\n  transition: width 840ms var(--omc-courbe-douce);\n  transition-delay: var(--omc-stat-delai, 0ms);\n}\n.omc-stat-point {\n  position: absolute; top: 4px; left: 0;\n  width: 8px; height: 8px; border-radius: 999px;\n  background: var(--omc-accent); opacity: 0;\n  transform: translateX(-50%);\n  transition: left 580ms var(--omc-courbe-douce),\n    opacity 580ms var(--omc-courbe-douce);\n  transition-delay: var(--omc-stat-delai, 0ms);\n}\n.omc-stat-visible .omc-stat-barre { width: var(--omc-stat-largeur, 2%); }\n.omc-stat-visible .omc-stat-point {\n  left: var(--omc-stat-largeur, 2%); opacity: 1;\n}\n.omc-stat-rangee-active {\n  background: var(--omc-accent2-doux);\n  border-color: var(--omc-accent2-fort);\n}\n.omc-stat-rangee-active .omc-stat-nom {\n  font-weight: 800; color: var(--omc-accent2-pale);\n}\n.omc-stat-rangee-active .omc-stat-compte {\n  color: var(--omc-accent2-pale);\n}\n.omc-stat-rangee-active .omc-stat-barre,\n.omc-stat-rangee-active .omc-stat-point {\n  background: var(--omc-accent2);\n}\n\n/* Fiche fixe : feuille pleine hauteur calee sur la zone sure,\n   aucune transition de hauteur, segmenté toujours visible,\n   dock retire par .omc-fiche-ouverte sur la racine, barre\n   d'actions au pouce en bas de feuille. */\n.omc-fiche {\n  position: fixed; inset: 0; z-index: 70;\n  display: flex; flex-direction: column;\n  background: var(--omc-fond); color: var(--omc-texte);\n  overflow: hidden; overflow-x: hidden;\n  animation: omc-fiche-entre .38s cubic-bezier(.2, .85, .25, 1) both;\n}\n@keyframes omc-fiche-entre {\n  from { opacity: 0; transform: translateY(18px); }\n  to { opacity: 1; transform: none; }\n}\n.omc-fiche-tete {\n  display: flex; align-items: flex-start; gap: 10px;\n  padding: 10px 14px 8px; padding-top: var(--omc-reserve-haut);\n}\n.omc-fiche-titres { flex: 1 1 auto; min-width: 0; }\n.omc-fiche-sur {\n  font-size: 12px; font-weight: 700; color: var(--omc-accent-pale);\n  overflow-wrap: anywhere;\n}\n.omc-fiche-titre {\n  font-size: 19px; font-weight: 700; line-height: 1.25;\n  overflow-wrap: anywhere;\n}\n.omc-fiche-x {\n  flex: 0 0 auto; width: 44px; height: 44px; padding: 0;\n  justify-content: center;\n}\n/* Pastille statut en tete de fiche : une ligne, jamais cassee\n   en deux lignes etroites par un titre long a cote. */\n.omc-fiche-tete .omc-pastille {\n  white-space: nowrap; margin-top: 6px;\n}\n.omc-fiche .omc-segmente { margin: 4px 14px 10px; }\n.omc-fiche-scroll {\n  flex: 1 1 auto; overflow-y: auto; overflow-x: hidden;\n  padding: 4px 14px 172px;\n}\n.omc-barre-actions {\n  position: absolute; left: 14px; right: 14px;\n  bottom: var(--omc-marge-coin); z-index: 72;\n  display: flex; align-items: center; gap: 9px; padding: 6px;\n  border: 1px solid var(--omc-bord); border-radius: 999px;\n  background: var(--omc-verre);\n  backdrop-filter: blur(30px) saturate(1.4);\n  -webkit-backdrop-filter: blur(30px) saturate(1.4);\n  box-shadow: 0 16px 40px rgba(0, 0, 0, 0.45);\n}\n.omc-barre-actions .omc-btn-action {\n  flex: 1 1 auto; min-height: 50px; font-size: 16px;\n  font-weight: 700;\n}\n.omc-btn-nav {\n  flex: 0 0 auto; width: 50px; height: 50px; padding: 0;\n  justify-content: center;\n}\n.omc-position {\n  flex: 0 0 auto; font-size: 12px; color: var(--omc-doux);\n  white-space: nowrap; padding-right: 6px;\n  font-variant-numeric: tabular-nums;\n}\n\n/* Barre chat au pouce, pleine largeur marges 14, fond verre,\n   segmenté ou question au-dessus du champ, envoi rond 34.\n   Monte au focus seulement, jamais pendant le geste tactile :\n   bouger au pointerdown deplacait la cible sous le doigt et\n   cassait le premier toucher sur iOS. */\n.omc-chat {\n  position: fixed; left: 14px; right: 14px;\n  bottom: var(--omc-marge-coin); z-index: 75;\n  will-change: transform;\n  transition: transform 0.25s cubic-bezier(0.32, 0.72, 0, 1);\n  background: var(--omc-verre); border: 1px solid var(--omc-bord);\n  border-radius: 18px; padding: 6px;\n  backdrop-filter: blur(26px) saturate(1.08);\n  -webkit-backdrop-filter: blur(26px) saturate(1.08);\n  box-shadow: 0 18px 45px rgba(0, 0, 0, 0.52);\n}\n.omc-chat-statut {\n  margin: 0; font-size: 13px; color: var(--omc-accent-pale);\n  display: flex; align-items: center; gap: 10px; min-height: 0;\n}\n.omc-chat-statut:not(:empty) { margin: 2px 6px 6px; }\n.omc-chat-statut.erreur { color: var(--omc-erreur); }\n.omc-chat-question {\n  margin: 4px 8px 8px; color: var(--omc-texte);\n  font-size: 14.5px; line-height: 1.45; overflow-wrap: anywhere;\n}\n.omc-chat-question-label {\n  display: block; color: var(--omc-accent2); font-size: 11px;\n  font-weight: 850; letter-spacing: 0.06em;\n  text-transform: uppercase; margin-bottom: 3px;\n}\n.omc-chat .omc-segmente {\n  background: rgba(0, 0, 0, 0.22); backdrop-filter: none;\n  -webkit-backdrop-filter: none;\n}\n.omc-chat-ligne {\n  display: flex; align-items: flex-end; gap: 6px;\n  padding: 2px 2px 0 8px;\n}\n.omc-chat-champ {\n  flex: 1 1 auto; min-width: 0; border: 0; background: transparent;\n  color: var(--omc-texte); padding: 9px 2px; font: inherit;\n  font-size: 16px; line-height: 1.25; resize: none;\n  max-height: 104px; outline: none;\n}\n.omc-chat-champ::placeholder { color: var(--omc-doux); opacity: 0.85; }\n.omc-chat-envoyer {\n  flex: 0 0 auto; width: 34px; height: 34px; margin-bottom: 2px;\n  border: 1px solid var(--omc-accent-fort); border-radius: 999px;\n  background: var(--omc-accent-doux); color: var(--omc-accent-pale);\n  font-size: 17px; font-weight: 800; padding: 0;\n  display: grid; place-items: center;\n}\n.omc-chat-envoyer:disabled { opacity: 0.35; cursor: default; }\n/* X natif clavier Obsidian 1.16 : bouton hors webview, aucun\n   CSS ne le retire. On compose avec : chat pleine largeur,\n   X integre a son coin bas droit, texte et segment reserves a\n   l'interieur, envoi 38 empile au-dessus du X aligne sur son\n   centre. La fenetre retrecie a ete refusee, ne pas la refaire.\n   Le plugin pose .omc-clavier-natif sur la racine quand le\n   clavier est ouvert en fiche avec chrome natif. */\n@media (max-width: 759px) {\n  .omc-clavier-natif .omc-chat { right: 14px; }\n  .omc-clavier-natif .omc-chat .omc-segmente { margin-right: 46px; }\n  .omc-clavier-natif .omc-chat-question { margin-right: 54px; }\n  .omc-clavier-natif .omc-chat-statut:not(:empty) {\n    padding-right: 46px;\n  }\n  .omc-clavier-natif .omc-chat-ligne { padding-right: 46px; }\n  .omc-clavier-natif .omc-chat-envoyer {\n    position: absolute; top: 6px; right: -2px; z-index: 2;\n    width: 38px; height: 38px; margin: 0;\n  }\n  .omc-clavier-natif .omc-chat:has(> .omc-chat-statut:not(:empty))\n    .omc-chat-envoyer { top: 34px; }\n}\n\n/* Autocomplete wikiliens : panneau au-dessus du champ, donc\n   au-dessus du clavier avec lui, toucher sans voler le focus. */\n.omc-autocomplete {\n  position: absolute; left: 0; right: 0;\n  bottom: calc(100% + 8px); z-index: 90;\n  display: flex; flex-direction: column; gap: 2px; padding: 6px;\n  border-radius: 16px; background: var(--omc-verre);\n  border: 1px solid var(--omc-bord);\n  backdrop-filter: blur(26px) saturate(1.08);\n  -webkit-backdrop-filter: blur(26px) saturate(1.08);\n  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.42);\n  max-height: 46dvh; overflow-y: auto;\n}\n.omc-autocomplete[hidden] { display: none; }\n.omc-autocomplete-choix {\n  display: flex; align-items: center; justify-content: flex-start;\n  gap: 10px; width: 100%;\n  min-height: 46px; padding: 7px 10px; border: 0;\n  border-radius: 11px; background: transparent;\n  color: var(--omc-texte); font: inherit; text-align: left;\n}\n.omc-autocomplete-choix.actif {\n  background: var(--omc-accent2-doux);\n  box-shadow: inset 0 0 0 1px var(--omc-accent2-fort);\n}\n.omc-autocomplete-type {\n  flex: 0 0 48px; color: var(--omc-accent2); font-size: 11px;\n  font-weight: 850; letter-spacing: 0.05em; text-transform: uppercase;\n}\n.omc-autocomplete-action .omc-autocomplete-type {\n  color: var(--omc-accent);\n}\n.omc-autocomplete-corps {\n  display: flex; flex-direction: column; min-width: 0;\n}\n.omc-autocomplete-corps strong {\n  font-size: 15px; line-height: 1.25; overflow-wrap: anywhere;\n}\n.omc-autocomplete-corps small {\n  color: var(--omc-doux); font-size: 12.5px; line-height: 1.25;\n  overflow-wrap: anywhere;\n}\n.omc-autocomplete-message {\n  margin: 4px 8px 6px; color: var(--omc-erreur);\n  font-size: 13px; line-height: 1.4;\n}\n\n@media (prefers-reduced-transparency: reduce) {\n  .omc-dock, .omc-pilule-verre, .omc-segmente,\n  .omc-panneau-filtres, .omc-barre-actions, .omc-chat,\n  .omc-autocomplete {\n    background: var(--omc-surface);\n    backdrop-filter: none; -webkit-backdrop-filter: none;\n  }\n}\n@media (prefers-reduced-motion: reduce) {\n  .omc-dock, .omc-utilitaire, .omc-sliders-haut, .omc-chat,\n  .omc-segmente-pastille, .omc-rangee {\n    transition: opacity 0.01s linear, visibility 0.01s linear;\n  }\n  .omc-chrome-masque .omc-dock,\n  .omc-chrome-masque .omc-utilitaire,\n  .omc-chrome-masque .omc-sliders-haut { transform: none; }\n  .omc-onglet:active, .omc-rangee:active { transform: none; }\n  .omc-stat-barre, .omc-stat-point { transition: none; }\n  button.omc-combo-cellule:active, .omc-tri-btn:active {\n    transform: none;\n  }\n  .omc-vue-entre .omc-entete, .omc-vue-entre .omc-liste,\n  .omc-vue-entre .omc-rangee, .omc-fiche, .omc-panneau-filtres {\n    animation: none;\n  }\n}\n\n/* Apercu d'icone dans une suggestion autocomplete, @ icones\n   Card Maker, SVG sanitise par le plugin. */\n.omc-autocomplete-apercu {\n  flex: 0 0 34px; width: 34px; height: 34px;\n  display: grid; place-items: center;\n  border: 1px solid var(--omc-bord); border-radius: 9px;\n  background: var(--omc-surface-2); overflow: hidden;\n}\n.omc-autocomplete-apercu svg {\n  width: 26px; height: 26px; display: block;\n}\n\n/* __HOTE_DEBUT__ */\n/* Hote iframe cote parent, module hote-iframe.js. Classes\n   nouvelles omc-vue-hote, omc-cadre, omc-feuille et omc-actif,\n   sans collision avec les classes locales des plugins : un\n   plugin qui resynchronise commun.css sans poser ces classes\n   ne change rien a son rendu. L'iframe remonte de tout le\n   haut mesure de la vue, l'en-tete Obsidian reste au-dessus\n   dans l'empilement, transparent, titre masque quand le\n   plugin pose sa classe actif sur body. Fond anthracite par\n   variable de palette, aucun flash blanc au chargement. */\n.workspace-leaf.omc-feuille,\n.workspace-leaf.omc-feuille .workspace-leaf-content,\n.workspace-leaf.omc-feuille .view-content {\n  padding: 0;\n  margin: 0;\n  background: var(--omc-fond, #232629);\n}\n/* Overflow visible sur toute la chaine, comme l'explorateur\n   de lectures : sans lui, Obsidian rogne la partie haute de\n   l'iframe remontee par decalage negatif, bande anthracite\n   en haut, tete de fiche et X hors zone visible, capture\n   iPhone Card Maker 31 dec. 2026. La vue hote seule en\n   overflow visible ne suffit pas, l'ancetre view-content\n   rogne avant elle. */\n.workspace-leaf.omc-feuille,\n.workspace-leaf.omc-feuille .workspace-leaf-content,\n.workspace-leaf.omc-feuille .view-content {\n  overflow: visible;\n}\n.workspace-leaf.omc-feuille .view-header {\n  position: relative;\n  z-index: 5;\n  background: transparent;\n  border-bottom: 0;\n  box-shadow: none;\n  transition: opacity 0.25s ease, visibility 0.25s ease;\n}\n/* Panneau ou fiche ouverte : l'en-tete Obsidian se retire en\n   fondu et ne recouvre pas le X de la fiche sous la zone\n   sure, comme explorateur-panneau-ouvert. Sans ce retrait,\n   l'en-tete transparent intercepte le toucher du X. */\nbody.omc-panneau-ouvert .workspace-leaf.omc-feuille .view-header {\n  opacity: 0 !important;\n  visibility: hidden !important;\n  pointer-events: none !important;\n}\nbody.omc-actif .workspace-leaf.omc-feuille .view-header-title-container,\nbody.omc-actif .workspace-leaf.omc-feuille .view-header-title,\nbody.omc-actif .workspace-leaf.omc-feuille .view-header-breadcrumb {\n  opacity: 0 !important;\n  visibility: hidden !important;\n  pointer-events: none !important;\n}\n/* Barre du bas Obsidian masquee dans la vue, interface web\n   seulement. Le natif 1.16 est hors webview : hideNavigation\n   en meilleur effort par le module chrome-natif, aucun\n   controle essentiel n'en depend. */\nbody.is-phone:not(.has-native-chrome) .mobile-navbar {\n  transition: opacity 0.25s ease, visibility 0.25s ease;\n}\nbody.is-phone:not(.has-native-chrome).omc-actif .mobile-navbar {\n  opacity: 0 !important;\n  visibility: hidden !important;\n  pointer-events: none !important;\n}\n.omc-vue-hote {\n  position: relative;\n  height: 100%;\n  padding: 0;\n  margin: 0;\n  overflow: visible;\n  background: var(--omc-fond, #232629);\n}\n.omc-cadre {\n  position: absolute;\n  left: 0;\n  right: 0;\n  top: calc(-1 * var(--omc-decalage-haut,\n    var(--decalage-haut-obsidian, 106px)));\n  display: block;\n  width: 100%;\n  height: calc(100% + var(--omc-decalage-haut,\n    var(--decalage-haut-obsidian, 106px)));\n  border: 0;\n  background: var(--omc-fond, #232629);\n}\n/* Plein ecran par-dessus l'en-tete, explorateur retro plein :\n   l'iframe remplit tout l'espace, aucune bande grise haut ni\n   bas. Pose par setPleinEcran de l'hote, declencheur metier. */\n.omc-cadre.omc-cadre-plein {\n  position: fixed;\n  inset: 0;\n  width: 100%;\n  height: 100%;\n  z-index: 999;\n}\n/* __HOTE_FIN__ */\n/* Navigation native bloquante, etat publie par chrome-natif\n   et pose par le pont : les pilules du haut descendent sous\n   la zone des boutons natifs reveles, cliquables au premier\n   tap, explorateur pilules deplacees des la revelation. */\nbody.nav-native-bloquante .omc-sliders-haut {\n  top: calc(var(--bas-entete, 112px) + 8px);\n}\n}\n\nhtml, body {\n  margin: 0;\n  padding: 0;\n  background: #232629;\n  height: 100%;\n  overflow: hidden;\n  font-family: -apple-system, system-ui, sans-serif;\n}\n#cm-racine { height: 100%; }\n\n.cm-view {\n  overflow: hidden;\n  padding: 0;\n  background: #232629;\n}\n\n.cm-shell {\n  --cm-fond: #232629;\n  --cm-surface: #2d3136;\n  --cm-surface-2: #363b41;\n  --cm-texte: #ece9e2;\n  --cm-texte-doux: #a8adb3;\n  --cm-bord: rgba(255, 255, 255, 0.14);\n  --cm-orange: #c2510a;\n  --cm-orange-vif: #f07d1a;\n  --cm-orange-clair: #ff9e45;\n  --cm-orange-pale: #ffb877;\n  --cm-orange-doux: #563e2f;\n  --cm-vert-profond: #1e4d2e;\n  --cm-vert: #2e7d4f;\n  --cm-vert-clair: #5fbf7f;\n  --cm-vert-pale: #8fd6a4;\n  --cm-vert-doux: #2d483e;\n  --cm-rouge: #e06c5a;\n  --cm-verre: rgba(45, 49, 54, 0.72);\n  --marge-coin: 18px;\n  display: flex;\n  flex-direction: column;\n  /* Shell fixe plein ecran comme la fiche, demande 31 dec.\n     2026 : la vue liste occupe tout l'ecran au lieu de\n     commencer sous la feuille Obsidian avec un grand vide\n     gris au-dessus du contenu. Le shell defile lui-meme,\n     en-tete compacte des la reserve Dynamic Island y68,\n     dock et utilitaire inchanges. */\n  position: fixed;\n  inset: 0;\n  overflow-y: auto;\n  overflow-x: hidden;\n  background: var(--cm-fond);\n  scroll-padding-bottom: 176px;\n  font-size: var(--font-ui-medium, 15px);\n}\n/* Aucun enfant du shell ne se compresse : captures iPhone\n   30 dec. 2026, en-tetes Cartes, En cours et Sets coupes en\n   haut parce que le flex retrecissait l'en-tete sous la liste\n   longue. Hauteurs auto, le scroll porte le depassement. */\n.cm-shell > * { flex: 0 0 auto; }\n\n/* Pastilles metier, variantes du composant partage. */\n.omc-pastille-statut-approuvee {\n  background: var(--cm-vert-doux);\n  color: var(--cm-vert-pale);\n  border-color: var(--cm-vert);\n}\n.omc-pastille-statut-a_reviser,\n.omc-pastille-questions {\n  background: var(--cm-orange-doux);\n  color: var(--cm-orange-pale);\n  border-color: var(--cm-orange-vif);\n}\n\n/* Bascule grille et liste : cellule extra du combo commun,\n   aucun style local. */\n\n/* Rangees cartes : miniature egale face a gauche, emplacement\n   uniforme 84 par 112, la face garde ses proportions propres\n   selon la forme. */\n.cm-rangee-carte { align-items: stretch; }\n.cm-rangee-carte .omc-rangee-media {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n}\n.cm-miniature {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  width: 100%;\n  height: 100%;\n  overflow: hidden;\n}\n.cm-miniature .cm-face-wrap,\n.cm-miniature .cm-face { height: 100%; align-items: center; }\n.cm-miniature .cm-face svg { max-height: 112px; max-width: 84px; }\n.cm-rangee-carte .omc-rangee-sur { color: var(--cm-orange-clair); }\n.cm-rangee-carte .omc-rangee-meta {\n  color: var(--cm-texte-doux); font-weight: 600;\n}\n/* Titre reserve 2,44em et meta segmentees : commun, patron\n   Livres explorateur. Media face 84 par 112 inchange, hauteur\n   auto anti-clip gardee. */\n\n/* Vue Cartes : grille 2 colonnes, face uniforme. */\n.cm-grid {\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 12px;\n  align-items: start;\n}\n.cm-grid-item {\n  display: flex;\n  flex-direction: column;\n  justify-content: flex-start;\n  gap: 8px;\n  height: auto;\n  padding: 10px;\n  border: 1px solid var(--cm-bord);\n  border-radius: 16px;\n  background: var(--cm-surface);\n  color: var(--cm-texte);\n  text-align: left;\n  cursor: pointer;\n  min-width: 0;\n}\n.cm-grid-item:active { background: var(--cm-surface-2); }\n.cm-face-slot {\n  display: flex;\n  align-items: center;\n  justify-content: center;\n  /* Hauteur derivee de la largeur de colonne, jamais fixe en\n     vw : la grille vit dans la liste paddee, 100vw surestimait\n     et les faces debordaient sur la caption, captures iPhone. */\n  aspect-ratio: 63 / 88;\n  max-height: 253px;\n  width: 100%;\n  overflow: hidden;\n}\n.cm-face-placeholder {\n  color: var(--cm-texte-doux);\n  font-size: 13px;\n  font-weight: 700;\n}\n.cm-face-wrap { display: flex; justify-content: center; width: 100%; }\n.cm-face { display: flex; justify-content: center; max-width: 100%; }\n.cm-face svg {\n  display: block;\n  max-width: 100%;\n  max-height: 100%;\n  width: auto;\n  height: auto;\n  border-radius: 6px;\n}\n.cm-face-slot .cm-face-wrap,\n.cm-face-slot .cm-face { height: 100%; align-items: center; }\n.cm-face-error { color: var(--cm-rouge); font-size: 13px; padding: 12px; }\n.cm-caption {\n  display: flex;\n  flex-direction: column;\n  gap: 3px;\n  min-width: 0;\n}\n.cm-caption-id { font-size: 11.5px; font-weight: 700; color: var(--cm-orange-clair); }\n.cm-caption-titre {\n  font-size: 14px;\n  font-weight: 600;\n  line-height: 1.3;\n  /* Reserve deux lignes comme le titre Livres explorateur,\n     titres complets, aucun chevauchement de pastilles. */\n  min-height: 2.6em;\n  overflow-wrap: anywhere;\n}\n.cm-caption-pastilles { display: flex; flex-wrap: wrap; gap: 5px; margin-top: 3px; }\n\n/* Barres de proportion, pleines, sans degrade. */\n.cm-barre {\n  display: block;\n  height: 8px;\n  border-radius: 999px;\n  background: var(--cm-surface-2);\n  overflow: hidden;\n}\n.cm-barre-remplissage {\n  display: block;\n  height: 100%;\n  border-radius: 999px;\n}\n.cm-barre-verte { background: var(--cm-vert); }\n.cm-barre-orange { background: var(--cm-orange-vif); }\n\n/* Vue Sets : rangees compactes metier cartes, nom et compte\n   approuvees horizontal sur la meme ligne, repartition,\n   barre de progression horizontale, hauteur raisonnable. */\n.cm-set-rangee {\n  display: flex;\n  flex-direction: column;\n  align-items: stretch;\n  justify-content: flex-start;\n  gap: 7px;\n  width: 100%;\n  height: auto;\n  min-height: 0;\n  padding: 14px;\n  border: 1px solid var(--cm-bord);\n  border-radius: 20px;\n  background: var(--cm-surface);\n  color: var(--cm-texte);\n  text-align: left;\n  cursor: pointer;\n  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2);\n}\n.cm-set-rangee:active { transform: scale(0.992); }\n.cm-set-tete {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  min-width: 0;\n}\n.cm-set-nom {\n  font-size: 17px;\n  font-weight: 780;\n  line-height: 1.22;\n  overflow-wrap: anywhere;\n  min-width: 0;\n}\n.cm-set-tete .omc-pastille { white-space: nowrap; }\n.cm-set-detail {\n  font-size: 13.5px;\n  color: var(--cm-texte-doux);\n  line-height: 1.35;\n  overflow-wrap: anywhere;\n}\n.cm-set-barre { width: 100%; margin-top: 2px; }\n\n/* Vue Apercu : tuiles resume locales, sections en carte\n   statistiques commune (tri, barres fines, ligne active vert\n   foret, titre orange pale par variable de palette). */\n.cm-apercu-resume {\n  border: 1px solid var(--cm-bord);\n  border-radius: 20px;\n  background: var(--cm-surface);\n  padding: 17px;\n  display: grid;\n  grid-template-columns: 1fr 1fr;\n  gap: 10px;\n  box-shadow: 0 8px 28px rgba(0, 0, 0, 0.2);\n}\n.cm-apercu-tuile {\n  display: flex;\n  flex-direction: column;\n  gap: 1px;\n  padding: 10px 12px;\n  border-radius: 12px;\n  background: var(--cm-surface-2);\n}\n.cm-apercu-tuile-valeur {\n  font-size: 19px;\n  font-weight: 800;\n  color: var(--cm-orange-pale);\n  overflow-wrap: anywhere;\n}\n.cm-apercu-tuile-label {\n  font-size: 12px; color: var(--cm-texte-doux); min-height: 1.35em;\n}\n.cm-apercu-global {\n  grid-column: 1 / -1;\n  font-size: 13px;\n  color: var(--cm-vert-pale);\n  line-height: 1.4;\n  font-variant-numeric: tabular-nums;\n}\n.cm-section-title {\n  font-size: 15px;\n  font-weight: 700;\n  margin: 0 0 8px;\n}\n\n/* Fiche page unique comme une page de livre : en-tete statut\n   et X, hero face a gauche et identite a droite, champs\n   dessous, questions restantes dessous, pile basse barre\n   d'actions au-dessus du chat. La fiche elle-meme est le\n   composant partage, sans segments. */\n.cm-fiche-livre .omc-fiche-titre { display: none; }\n/* Changement de carte par fleche : fiche remplacee en place,\n   aucune animation d'entree, sinon la liste montee dessous se\n   voit pendant l'entree, retour Nicolas 31 dec. 2026. */\n.cm-fiche-sans-entree { animation: none; }\n.cm-fiche-livre .omc-fiche-tete {\n  align-items: center;\n  padding-bottom: 4px;\n}\n.cm-fiche-statut {\n  font-size: 15px;\n  font-weight: 700;\n  color: var(--cm-orange-pale);\n}\n.cm-fiche-statut-approuvee { color: var(--cm-vert-pale); }\n.omc-fiche-scroll {\n  padding-bottom: calc(var(--cm-hauteur-bas, 96px) + 42px);\n}\n.cm-hero {\n  display: flex;\n  gap: 16px;\n  align-items: flex-start;\n  margin: 6px 0 20px;\n}\n/* Face du hero touchable : miniature 132 px, pleine largeur\n   au toucher pour lire le texte avant d'approuver, second\n   toucher retour miniature. Pastille sobre en coin bas droit,\n   orange en miniature, vert foret en pleine largeur, texte\n   centre, aucun degrade. Specificite .omc .cm-hero-face pour\n   battre le button de l'hote Obsidian et .omc button. */\n.omc .cm-hero-face {\n  position: relative;\n  display: block;\n  flex: 0 0 132px;\n  width: 132px;\n  min-width: 0;\n  padding: 0;\n  border: 0;\n  border-radius: 10px;\n  background: transparent;\n  color: inherit;\n  text-align: center;\n  cursor: pointer;\n}\n.cm-hero-face-visuel { display: block; width: 100%; }\n.cm-hero-face .cm-face-wrap,\n.cm-hero-face .cm-face { width: 100%; }\n.cm-hero-face .cm-face svg {\n  width: 100%;\n  height: auto;\n  border-radius: 10px;\n}\n.cm-hero-face-pastille {\n  position: absolute;\n  right: 6px;\n  bottom: 6px;\n  display: inline-flex;\n  align-items: center;\n  justify-content: center;\n  min-height: 22px;\n  padding: 2px 8px;\n  border: 1px solid var(--cm-orange-vif);\n  border-radius: 999px;\n  background: var(--cm-orange-doux);\n  color: var(--cm-orange-pale);\n  font-size: 11px;\n  font-weight: 700;\n  line-height: 1.2;\n  text-align: center;\n  pointer-events: none;\n}\n.cm-hero-face-pleine {\n  flex-direction: column;\n  gap: 12px;\n}\n.omc .cm-hero-face-pleine .cm-hero-face {\n  flex: 0 0 auto;\n  width: 100%;\n}\n.cm-hero-face-pleine .cm-hero-face-pastille {\n  border-color: var(--cm-vert);\n  background: var(--cm-vert-doux);\n  color: var(--cm-vert-pale);\n}\n.cm-hero-face-pleine .cm-hero-infos { width: 100%; }\n.cm-hero-infos {\n  flex: 1 1 auto;\n  min-width: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 5px;\n  padding-top: 2px;\n}\n.cm-hero-nom {\n  font-size: 22px;\n  font-weight: 800;\n  line-height: 1.18;\n  letter-spacing: -0.015em;\n  overflow-wrap: anywhere;\n}\n.cm-hero-ligne {\n  font-size: 14.5px;\n  color: var(--cm-texte-doux);\n  line-height: 1.35;\n  overflow-wrap: anywhere;\n}\n.cm-hero-accent {\n  color: var(--cm-orange-pale);\n  font-weight: 700;\n}\n.cm-hero-fichier { font-size: 12px; }\n\n/* Pile basse de fiche : barre d'actions accessible au-dessus\n   du chat, rien derriere le chat ni son envoi. Sans question,\n   la barre seule en bas comme avant. */\n.cm-bas-fiche {\n  position: absolute;\n  left: 14px;\n  right: 14px;\n  bottom: var(--marge-coin);\n  z-index: 75;\n  display: flex;\n  flex-direction: column;\n  gap: 10px;\n}\n.cm-bas-fiche .omc-barre-actions {\n  position: relative;\n  left: auto;\n  right: auto;\n  bottom: auto;\n}\n.cm-bas-fiche .omc-chat {\n  position: relative;\n  left: auto;\n  right: auto;\n  bottom: auto;\n}\n.cm-chat-question .omc-chat-question {\n  max-height: 112px;\n  overflow-y: auto;\n}\n.cm-banner {\n  margin: 6px 0 14px;\n  padding: 11px 13px;\n  border: 1px solid var(--cm-orange-vif);\n  border-radius: 14px;\n  background: var(--cm-orange-doux);\n  color: var(--cm-orange-pale);\n  font-size: 13.5px;\n  line-height: 1.45;\n}\n/* Barre compacte sans brouillon different : precedent,\n   position au centre, suivant, aucun bouton d'action, le\n   statut se clique par son chip dans la carte. */\n.cm-barre-compacte .omc-position {\n  order: 1;\n  flex: 1 1 auto;\n  padding-right: 0;\n  text-align: center;\n}\n.cm-barre-compacte .omc-btn-nav:last-of-type { order: 2; }\n/* Bouton Ecrire de la confirmation. */\n.cm-btn-ecrire {\n  background: var(--cm-vert-profond);\n  border: 1px solid var(--cm-vert);\n  color: #fff;\n}\n.cm-btn-ecrire:active { background: var(--cm-vert-profond); }\n.cm-btn-enregistrer {\n  background: var(--cm-orange-doux);\n  border: 1px solid var(--cm-orange-vif);\n  color: var(--cm-orange-pale);\n}\n\n/* Questions restantes et confirmation. */\n.cm-question-list {\n  list-style: none;\n  margin: 0;\n  padding: 0;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n}\n.cm-question-item {\n  display: flex;\n  flex-direction: column;\n  gap: 4px;\n  padding: 12px 13px;\n  border: 1px solid var(--cm-bord);\n  border-left: 3px solid var(--cm-orange-vif);\n  border-radius: 12px;\n  background: var(--cm-surface);\n  font-size: 14.5px;\n  line-height: 1.45;\n  overflow-wrap: anywhere;\n}\n.cm-attribution { font-size: 12px; color: var(--cm-texte-doux); }\n.cm-questions-restantes {\n  margin-top: 22px;\n  display: flex;\n  flex-direction: column;\n  gap: 9px;\n}\n.cm-questions-restantes .cm-section-title { margin-bottom: 0; }\n.cm-question-bouton {\n  width: 100%;\n  height: auto;\n  text-align: left;\n  align-items: flex-start;\n  justify-content: flex-start;\n  cursor: pointer;\n  font: inherit;\n  color: var(--cm-texte);\n  white-space: normal;\n  overflow-wrap: anywhere;\n}\n.cm-question-active {\n  border-color: var(--cm-orange-vif);\n  background: var(--cm-orange-doux);\n}\n.cm-question-dans-chat {\n  font-size: 12px;\n  font-weight: 700;\n  color: var(--cm-orange-pale);\n}\n.cm-banner-annuler {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  gap: 10px;\n  border-color: var(--cm-vert);\n  background: var(--cm-vert-doux);\n  color: var(--cm-vert-pale);\n}\n.cm-btn-annuler-reponse { min-height: 40px; flex: 0 0 auto; }\n\n/* Chat question dans la pile basse de la fiche, question la\n   plus recente pas repondue dans la fenetre. Le X natif du\n   clavier et l'envoi empile au-dessus sont composes par\n   commun.css sous omc-clavier-natif, pose au focus. */\n.cm-chat-raison {\n  margin: 4px 6px 2px;\n  font-size: 12px;\n  line-height: 1.4;\n  color: var(--cm-texte-doux);\n}\n/* Autocomplete cartes : id en colonne, comme avant. */\n.cm-chat-question .omc-autocomplete-type {\n  flex-basis: 58px;\n  color: var(--cm-orange-clair);\n  letter-spacing: 0;\n  text-transform: none;\n  font-size: 12px;\n}\n@media (max-width: 759px) {\n  .omc-clavier-natif .cm-chat-raison { padding-right: 54px; }\n}\n\n/* Champs modifiables de la page unique, selon la forme. Les\n   chips sont le composant partage, variantes statut metier. */\n.cm-form {\n  display: flex;\n  flex-direction: column;\n  gap: 15px;\n}\n.cm-field {\n  display: flex;\n  flex-direction: column;\n  gap: 7px;\n}\n.cm-field-label {\n  font-size: 12.5px;\n  font-weight: 700;\n  color: var(--cm-texte-doux);\n}\n.cm-input,\n.cm-textarea {\n  width: 100%;\n  min-height: 46px;\n  padding: 11px 13px;\n  border: 1px solid var(--cm-bord);\n  border-radius: 13px;\n  background: var(--cm-surface);\n  color: var(--cm-texte);\n  font-size: 15.5px;\n  line-height: 1.4;\n}\n.cm-textarea { resize: vertical; }\n.cm-chips-formulaire .omc-chip { min-height: 42px; }\n/* Conception chantiers : bouton par chantier, requis a cote. */\n.cm-chantiers { display: flex; flex-direction: column; gap: 7px; }\n.cm-chantier-rangee { display: flex; gap: 8px; align-items: stretch; }\n.cm-chantier-bouton {\n  flex: 1 1 auto; min-width: 0; min-height: 46px;\n  display: flex; align-items: center; gap: 9px;\n  padding: 8px 13px; border: 1px solid var(--cm-bord);\n  border-radius: 13px; background: var(--cm-surface);\n  color: var(--cm-texte); font-size: 15px; font-weight: 650;\n  text-align: left; justify-content: flex-start;\n}\n.cm-chantier-actif {\n  border-color: var(--cm-orange);\n  background: var(--cm-orange-doux, var(--cm-surface));\n}\n.cm-chantier-pastille {\n  flex: 0 0 auto; width: 18px; height: 18px; border-radius: 5px;\n  border: 1px solid rgba(0, 0, 0, 0.45);\n}\n.cm-chantier-nom { min-width: 0; }\n.cm-chantier-requis {\n  flex: 0 0 92px; width: 92px; text-align: center;\n}\n/* Saveur grossie, Nicolas 1er janv. 2027. */\n.cm-textarea-saveur { min-height: 152px; }\n\n.cm-chip-statut-approuvee.omc-chip-actif {\n  background: var(--cm-vert-profond);\n  border-color: var(--cm-vert);\n  color: #fff;\n}\n.cm-chip-statut-a_reviser.omc-chip-actif {\n  background: var(--cm-orange);\n  border-color: var(--cm-orange-vif);\n  color: #fff;\n}\n.cm-bascule {\n  display: flex;\n  align-items: center;\n  justify-content: space-between;\n  text-align: left;\n  width: 100%;\n  min-height: 48px;\n  padding: 10px 14px;\n  border: 1px solid var(--cm-bord);\n  border-radius: 13px;\n  background: var(--cm-surface);\n  color: var(--cm-texte);\n  font-size: 15px;\n  cursor: pointer;\n}\n.cm-bascule-etat {\n  font-weight: 700;\n  color: var(--cm-texte-doux);\n}\n.cm-bascule-active { border-color: var(--cm-orange-vif); }\n.cm-bascule-active .cm-bascule-etat { color: var(--cm-orange-pale); }\n/* Dialogues de confirmation et de conflit, au-dessus de la fiche. */\n.cm-overlay {\n  position: fixed;\n  inset: 0;\n  z-index: 80;\n  display: flex;\n  align-items: flex-end;\n  justify-content: center;\n  padding: 14px;\n  padding-bottom: var(--marge-coin);\n  background: rgba(20, 22, 24, 0.66);\n}\n.cm-dialog {\n  width: min(560px, 100%);\n  max-height: calc(100dvh - 90px);\n  overflow-y: auto;\n  overflow-x: hidden;\n  padding: 18px;\n  border: 1px solid var(--cm-bord);\n  border-radius: 22px;\n  background: var(--cm-surface);\n  color: var(--cm-texte);\n  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.5);\n}\n.cm-dialog-text {\n  font-size: 14.5px;\n  line-height: 1.5;\n  color: var(--cm-texte-doux);\n}\n.cm-dialog-actions {\n  display: flex;\n  gap: 10px;\n  margin-top: 16px;\n}\n.cm-dialog-actions .omc-btn { flex: 1 1 0; min-height: 50px; font-weight: 700; }\n.cm-dialog-fichier { overflow-wrap: anywhere; }\n.cm-draft { font-family: ui-monospace, Menlo, monospace; font-size: 12.5px; }\n\n.cm-champ-wrap { position: relative; display: block; }\n.cm-champ-wrap .cm-textarea { width: 100%; }\n</style>\n</head>\n<body>\n<div id=\"cm-racine\"></div>\n<script>\n/*\n * Module partage obsidian-iphone-utils : icones SVG inline.\n * Une seule famille : viewBox 0 0 24 24, fill none, stroke\n * currentColor, trait 2, bouts et jointures arrondis. La couleur\n * vient du bouton, jamais codee dans l'icone. Copie vendoree,\n * voir src/shared/VERSION et le script de synchronisation.\n */\nconst IconesPartagees = (() => {\n  const PATHS = {\n    apercu:\n      '<path d=\"M4 20V10\"/><path d=\"M10 20V4\"/><path d=\"M16 20v-7\"/>' +\n      '<path d=\"M22 20H2\"/>',\n    cartes:\n      '<path d=\"M12 3l9 5-9 5-9-5z\"/><path d=\"M3 13l9 5 9-5\"/>',\n    sets:\n      '<rect x=\"3\" y=\"7\" width=\"13\" height=\"13\" rx=\"2\"/>' +\n      '<path d=\"M8 7V5a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-2\"/>',\n    revision:\n      '<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8.5 12.5l2.5 2.5 4.5-5\"/>',\n    filtres: '<path d=\"M4 5h16l-6 7v5l-4 2v-7z\"/>',\n    // Curseurs du combo explorateur, chemins exacts du gabarit\n    // decode : deux rails, deux curseurs ronds decales.\n    curseurs:\n      '<path d=\"M4 7h9M17 7h3M4 17h3M11 17h9\"/>' +\n      '<circle cx=\"15\" cy=\"7\" r=\"2\"/><circle cx=\"9\" cy=\"17\" r=\"2\"/>',\n    // Tri des cartes statistiques, icones explorateur exactes :\n    // alpha croissant, etoile pour la moyenne decroissante. Le\n    // compte prend l'icone du domaine, livre ferme cote lectures,\n    // cartes cote Card Maker, parametre par le plugin.\n    \"tri-alpha\":\n      '<path d=\"M5 19V6l4 13M6.2 14h2.6M14 6h6l-6 7h6M14 18h6\"/>',\n    \"tri-moyenne\":\n      '<path d=\"m12 3 2.7 5.6 6.1.8-4.4 4.2 1.1 6-5.5-2.9-5.5 2.9' +\n      ' 1.1-6L3.2 9.4l6.1-.8Z\"/>',\n    \"livre-ferme\":\n      '<rect x=\"6\" y=\"3\" width=\"13\" height=\"18\" rx=\"2\"/>' +\n      '<path d=\"M9.5 3v18\"/>',\n    grille:\n      '<rect x=\"4\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/>' +\n      '<rect x=\"13\" y=\"4\" width=\"7\" height=\"7\" rx=\"1.5\"/>' +\n      '<rect x=\"4\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.5\"/>' +\n      '<rect x=\"13\" y=\"13\" width=\"7\" height=\"7\" rx=\"1.5\"/>',\n    liste:\n      '<path d=\"M9 6h11M9 12h11M9 18h11\"/>' +\n      '<circle cx=\"4.5\" cy=\"6\" r=\"0.5\" fill=\"currentColor\"/>' +\n      '<circle cx=\"4.5\" cy=\"12\" r=\"0.5\" fill=\"currentColor\"/>' +\n      '<circle cx=\"4.5\" cy=\"18\" r=\"0.5\" fill=\"currentColor\"/>',\n    // Fleche de reinitialisation explorateur exacte, arc ouvert\n    // pointe en haut a gauche detachee de la base. L'ancien arc\n    // miroir du commun est corrige vers ce modele prouve au doigt.\n    reinitialiser:\n      '<path d=\"M4.5 12a7.5 7.5 0 1 0 2.2-5.3\"/>' +\n      '<path d=\"M4 4.2v4.4h4.4\"/>',\n    git:\n      '<circle cx=\"6\" cy=\"6\" r=\"3\"/><circle cx=\"6\" cy=\"18\" r=\"3\"/>' +\n      '<circle cx=\"18\" cy=\"8\" r=\"3\"/>' +\n      '<path d=\"M6 9v6M18 11c0 4-5 3-8 5\"/>',\n    x: '<path d=\"M6 6l12 12M18 6L6 18\"/>',\n    precedent: '<path d=\"M15 5l-7 7 7 7\"/>',\n    suivant: '<path d=\"M9 5l7 7-7 7\"/>',\n    retour: '<path d=\"M19 12H5\"/><path d=\"M11 18l-6-6 6-6\"/>',\n    recherche: '<circle cx=\"11\" cy=\"11\" r=\"7\"/><path d=\"M21 21l-4.3-4.3\"/>',\n    recharger:\n      '<path d=\"M21 12a9 9 0 1 1-2.64-6.36\"/><path d=\"M21 3v6h-6\"/>',\n    exporter:\n      '<path d=\"M12 3v12\"/><path d=\"M6 11l6 6 6-6\"/><path d=\"M4 21h16\"/>',\n    modifier: '<path d=\"M17 3a2.8 2.8 0 1 1 4 4L8 20l-5 1 1-5z\"/>',\n    check: '<path d=\"M4 12.5l5 5L20 6.5\"/>',\n    question:\n      '<path d=\"M9.5 9a2.5 2.5 0 1 1 3.4 2.3c-.8.3-.9 1-.9 1.7\"/>' +\n      '<circle cx=\"12\" cy=\"17.5\" r=\"0.5\" fill=\"currentColor\"/>',\n    face: '<rect x=\"5\" y=\"3\" width=\"14\" height=\"18\" rx=\"2\"/><path d=\"M9 8h6M9 12h6\"/>',\n    envoyer: '<path d=\"M12 19V5\"/><path d=\"M5 12l7-7 7 7\"/>',\n    plus: '<path d=\"M12 5v14M5 12h14\"/>',\n  };\n\n  function svg(name, taille) {\n    const t = taille || 20;\n    return (\n      '<svg viewBox=\"0 0 24 24\" width=\"' + t + '\" height=\"' + t +\n      '\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2\" ' +\n      'stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\">' +\n      (PATHS[name] || \"\") + \"</svg>\"\n    );\n  }\n\n  return { PATHS, svg };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : moteur de filtres a chips.\n * Multi-choix OU dans une famille, ET entre familles, recherche\n * sans accents ni casse. Le compte affiche sur un chip egale le\n * compte resultant si on bascule ce chip, les autres familles et\n * la recherche gardees : c'est la regle prouvee dans l'explorateur\n * de lectures, testee famille par famille.\n *\n * Une famille : { key, label, values(item) -> [valeurs], options }\n * options est la liste ordonnee des valeurs proposees, ou une\n * fonction (items) -> liste. Les valeurs sont des chaines.\n * Copie vendoree, voir src/shared/VERSION.\n */\nconst FiltresPartages = (() => {\n  function sansAccents(texte) {\n    return String(texte == null ? \"\" : texte)\n      .normalize(\"NFD\")\n      .replace(/[\\u0300-\\u036f]/g, \"\")\n      .toLowerCase()\n      .trim();\n  }\n\n  function createEngine(familles, texteRecherche) {\n    const parCle = {};\n    for (const famille of familles) parCle[famille.key] = famille;\n\n    function empty(search) {\n      const filtres = { search: search || \"\" };\n      for (const famille of familles) filtres[famille.key] = [];\n      return filtres;\n    }\n\n    function normaliser(filtres) {\n      const f = empty(filtres && filtres.search);\n      for (const famille of familles) {\n        const brut = filtres && filtres[famille.key];\n        if (Array.isArray(brut)) f[famille.key] = brut.map(String);\n        else if (brut) f[famille.key] = [String(brut)];\n      }\n      return f;\n    }\n\n    function options(items, key) {\n      const famille = parCle[key];\n      if (!famille) return [];\n      if (typeof famille.options === \"function\") return famille.options(items);\n      if (Array.isArray(famille.options)) return famille.options.slice();\n      const vues = new Set();\n      for (const item of items) {\n        for (const valeur of famille.values(item) || []) vues.add(String(valeur));\n      }\n      return Array.from(vues).sort((a, b) => a.localeCompare(b, \"fr\"));\n    }\n\n    function apply(items, filtres) {\n      const f = normaliser(filtres);\n      const aiguille = sansAccents(f.search);\n      return items.filter((item) => {\n        for (const famille of familles) {\n          const choisies = f[famille.key];\n          if (!choisies.length) continue;\n          const valeurs = (famille.values(item) || []).map(String);\n          if (!choisies.some((choix) => valeurs.includes(choix))) return false;\n        }\n        if (aiguille && texteRecherche) {\n          const foin = sansAccents(texteRecherche(item));\n          const mots = aiguille.split(/\\s+/).filter(Boolean);\n          if (!mots.every((mot) => foin.includes(mot))) return false;\n        }\n        return true;\n      });\n    }\n\n    // Bascule un chip : ajoute la valeur si absente, la retire si\n    // presente. Renvoie un nouvel objet filtres, sans muter l'entree.\n    function toggle(filtres, key, valeur) {\n      const f = normaliser(filtres);\n      const v = String(valeur);\n      const liste = f[key] || [];\n      f[key] = liste.includes(v)\n        ? liste.filter((x) => x !== v)\n        : liste.concat([v]);\n      return f;\n    }\n\n    // Pour chaque option d'une famille, le nombre d'items obtenus si\n    // on bascule ce chip. Compte affiche egale compte resultant,\n    // multi-choix inclus.\n    function counts(items, filtres, key) {\n      const resultat = {};\n      for (const valeur of options(items, key)) {\n        resultat[valeur] = apply(items, toggle(filtres, key, valeur)).length;\n      }\n      return resultat;\n    }\n\n    function activeFamilies(filtres) {\n      const f = normaliser(filtres);\n      return familles.filter((famille) => f[famille.key].length > 0)\n        .map((famille) => famille.key);\n    }\n\n    function isActive(filtres) {\n      const f = normaliser(filtres);\n      return Boolean(sansAccents(f.search)) || activeFamilies(f).length > 0;\n    }\n\n    return { familles, empty, normaliser, options, apply, toggle, counts,\n      activeFamilies, isActive, sansAccents };\n  }\n\n  /*\n   * Tri des agregats d'une carte statistiques, logique pure\n   * testable en Node, patron explorateur : trois criteres\n   * combinables dans l'ordre touche, le premier touche est la\n   * priorite 1, le suivant departage, pastille 1 2 3 cote UI.\n   * Alpha croissant francais numerique sur le label affiche,\n   * compte decroissant, moyenne decroissante (etoile, comme le\n   * score explorateur), moyenne absente toujours en dernier.\n   * Aucun critere : ordre d'origine preserve, le plugin garde\n   * son ordre metier. Egalite complete : ordre d'origine.\n   */\n  const CRITERES_TRI = [\"alpha\", \"compte\", \"moyenne\"];\n\n  function basculerCritere(criteres, critere) {\n    const liste = (criteres || []).filter((c) =>\n      CRITERES_TRI.includes(c));\n    if (!CRITERES_TRI.includes(critere)) return liste;\n    return liste.includes(critere)\n      ? liste.filter((c) => c !== critere)\n      : liste.concat([critere]);\n  }\n\n  function labelAgregat(ligne) {\n    if (!ligne) return \"\";\n    if (ligne.label !== undefined && ligne.label !== null) {\n      return String(ligne.label);\n    }\n    if (ligne.nom !== undefined && ligne.nom !== null) {\n      return String(ligne.nom);\n    }\n    return String(ligne.valeur === undefined ? \"\" : ligne.valeur);\n  }\n\n  function trierAgregats(lignes, criteres) {\n    const actifs = (criteres || []).filter((c) =>\n      CRITERES_TRI.includes(c));\n    return (lignes || [])\n      .map((ligne, index) => ({ ligne, index }))\n      .sort((a, b) => {\n        for (const critere of actifs) {\n          let ecart = 0;\n          if (critere === \"alpha\") {\n            ecart = labelAgregat(a.ligne).localeCompare(\n              labelAgregat(b.ligne), \"fr\", { numeric: true });\n          } else if (critere === \"compte\") {\n            ecart = (Number(b.ligne.compte) || 0) -\n              (Number(a.ligne.compte) || 0);\n          } else if (critere === \"moyenne\") {\n            const ma = a.ligne.moyenne;\n            const mb = b.ligne.moyenne;\n            const va = ma === null || ma === undefined ||\n              !Number.isFinite(Number(ma)) ? null : Number(ma);\n            const vb = mb === null || mb === undefined ||\n              !Number.isFinite(Number(mb)) ? null : Number(mb);\n            if (va === null && vb === null) ecart = 0;\n            else if (va === null) ecart = 1;\n            else if (vb === null) ecart = -1;\n            else ecart = vb - va;\n          }\n          if (ecart !== 0) return ecart;\n        }\n        return a.index - b.index;\n      })\n      .map((entree) => entree.ligne);\n  }\n\n  return { createEngine, sansAccents, CRITERES_TRI,\n    basculerCritere, trierAgregats };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : chrome natif Obsidian\n * 1.16 et chrome d'interface au pouce.\n *\n * Fait de plateforme : Obsidian 1.16 rend ses boutons natifs hors\n * webview, le CSS du plugin ne peut ni les masquer ni les\n * restyler. La seule route est l'interne non documente\n * mobileNavbar.hideNavigation, en meilleur effort seulement :\n * feature-detection, deux frames d'attente, verification par la\n * classe is-hidden-nav, reprises bornees 250, 600, 1200 ms,\n * plafond anti-boucle, restauration des que la vue n'est plus\n * active. Aucun controle essentiel ne depend du masquage.\n *\n * Le gestionnaire de chrome d'interface couvre le tap dans le vide\n * qui bascule dock et rangee utilitaire, et le defilement qui les\n * masque en fondu. Cartes, boutons, champs, panneaux et fiche ne\n * declenchent jamais le basculement.\n *\n * Parametres : tout ce qui est propre au plugin arrive en options,\n * aucun identifiant de plugin n'est code ici. Copie vendoree, voir\n * src/shared/VERSION.\n */\nconst ChromeNatifPartage = (() => {\n  function createNativeChrome(options) {\n    const app = options.app;\n    const getDocument = options.getDocument;\n    const isActive = options.isActive;\n    const isSheetOpen = options.isSheetOpen || (() => false);\n    /* Panneau ouvert complet, fiche ou ajout, explorateur\n       plugin.js panneauOuvert : le clavier n'est une\n       interruption a respecter que hors panneau. Repli sur\n       isSheetOpen pour les consommateurs existants. */\n    const isPanelOpen = options.isPanelOpen || isSheetOpen;\n    /* Etat navigation native publie, explorateur\n       navNativeBloquante : des qu'Obsidian revele son chrome,\n       les boutons natifs vivent a la hauteur des pilules du\n       haut, y62. L'etat bloquante part tout de suite, le pont\n       deplace les pilules sous la zone native, cliquables au\n       premier tap, et la geometrie est repoussee a chaque\n       changement. onEtat(etat) en option, aucun effet sans. */\n    const onEtat = options.onEtat || null;\n    let observer = null;\n    let timers = [];\n    let generation = 0;\n    let hiddenByUs = false;\n    let revealedByUser = false;\n    let navNativeBloquante = false;\n    let attempts = [];\n\n    function etat() {\n      return { navNativeBloquante,\n        navNativeMasquee: isHidden(),\n        chromeNative: hasNativeChrome(),\n        masqueeParNous: hiddenByUs,\n        reveleeParUtilisateur: revealedByUser };\n    }\n    function publierEtat() {\n      if (onEtat) onEtat(etat());\n    }\n    function poserBloquante(valeur) {\n      navNativeBloquante = Boolean(valeur);\n      publierEtat();\n    }\n\n    function doc() {\n      return getDocument() || null;\n    }\n    function win() {\n      const d = doc();\n      return (d && d.defaultView) || null;\n    }\n    function isHidden() {\n      const d = doc();\n      return Boolean(d && d.body && d.body.classList.contains(\"is-hidden-nav\"));\n    }\n    function hasNativeChrome() {\n      const d = doc();\n      return Boolean(d && d.body && d.body.classList.contains(\"has-native-chrome\"));\n    }\n\n    function cancelScheduled() {\n      generation += 1;\n      const w = win();\n      for (const timer of timers) if (w) w.clearTimeout(timer);\n      timers = [];\n    }\n\n    function schedule(delay, attempt) {\n      const gen = generation;\n      const w = win();\n      if (!w) return;\n      const timer = w.setTimeout(() => {\n        timers = timers.filter((t) => t !== timer);\n        if (gen !== generation) return;\n        execute(attempt || 0);\n      }, Math.max(0, delay || 0));\n      timers.push(timer);\n    }\n\n    // Deux frames avant hideNavigation : appeler pendant le toucher\n    // ou le changement de classe peut etre ignore par Obsidian.\n    function scheduleTwoFrames(attempt) {\n      const gen = generation;\n      const w = win();\n      const go = () => {\n        if (gen !== generation) return;\n        execute(attempt || 0);\n      };\n      if (w && typeof w.requestAnimationFrame === \"function\") {\n        w.requestAnimationFrame(() => w.requestAnimationFrame(go));\n      } else {\n        schedule(32, attempt);\n      }\n    }\n\n    // Interruptions a ne pas combattre : modale, menu, tiroir\n    // lateral, clavier ouvert hors fiche.\n    function interruption() {\n      const d = doc();\n      if (d && d.querySelector &&\n          d.querySelector(\".modal-container, .menu, .workspace-drawer.is-open\")) {\n        return true;\n      }\n      const w = win();\n      const vv = w && w.visualViewport;\n      const keyboard = Boolean(vv && w.innerHeight && w.innerHeight - vv.height > 120);\n      return keyboard && !isPanelOpen();\n    }\n\n    function execute(attempt) {\n      if (!isActive() || !hasNativeChrome()) return;\n      if (isHidden()) {\n        hiddenByUs = true;\n        revealedByUser = false;\n        poserBloquante(false);\n        return;\n      }\n      if (interruption()) {\n        poserBloquante(true);\n        schedule(700, attempt);\n        return;\n      }\n      const now = Date.now();\n      attempts = attempts.filter((x) => now - x < 10000);\n      if (attempts.length >= 12) {\n        poserBloquante(true);\n        schedule(Math.max(250, 10000 - (now - attempts[0])), 0);\n        return;\n      }\n      const navbar = app && app.mobileNavbar;\n      if (!navbar || typeof navbar.hideNavigation !== \"function\") {\n        poserBloquante(true);\n        return;\n      }\n      attempts.push(now);\n      try {\n        navbar.hideNavigation();\n      } catch (e) { /* API interne absente ou changee. */ }\n      /* Geometrie repoussee des la tentative, comme\n         l'explorateur apres chaque executerMasquage. */\n      publierEtat();\n      const gen = generation;\n      const w = win();\n      if (!w) return;\n      const timer = w.setTimeout(() => {\n        timers = timers.filter((t) => t !== timer);\n        if (gen !== generation || !isActive()) return;\n        if (isHidden()) {\n          hiddenByUs = true;\n          revealedByUser = false;\n          poserBloquante(false);\n        } else {\n          poserBloquante(true);\n          const delays = [250, 600, 1200];\n          if (attempt < delays.length) schedule(delays[attempt], attempt + 1);\n        }\n      }, 180);\n      timers.push(timer);\n    }\n\n    function installObserver() {\n      if (observer) return;\n      const d = doc();\n      const w = win();\n      if (!d || !d.body || !w || typeof w.MutationObserver !== \"function\") return;\n      observer = new w.MutationObserver(() => {\n        if (!isActive()) return;\n        if (isHidden()) {\n          hiddenByUs = true;\n          revealedByUser = false;\n          cancelScheduled();\n          poserBloquante(false);\n        } else if (hiddenByUs || revealedByUser) {\n          // Tap qui revele les boutons Obsidian : pilules\n          // deplacees tout de suite, etat bloquante publie\n          // avant le remasquage, deux frames, reprises bornees.\n          revealedByUser = true;\n          poserBloquante(true);\n          scheduleTwoFrames(0);\n        }\n      });\n      observer.observe(d.body, { attributes: true, attributeFilter: [\"class\"] });\n    }\n\n    function hide() {\n      installObserver();\n      if (!isActive() || !hasNativeChrome()) return;\n      if (isHidden()) {\n        hiddenByUs = true;\n        revealedByUser = false;\n        cancelScheduled();\n        poserBloquante(false);\n        return;\n      }\n      poserBloquante(true);\n      scheduleTwoFrames(0);\n    }\n\n    function restore() {\n      cancelScheduled();\n      attempts = [];\n      revealedByUser = false;\n      poserBloquante(false);\n      if (!hiddenByUs && !isHidden()) return;\n      hiddenByUs = false;\n      const navbar = app && app.mobileNavbar;\n      try {\n        if (navbar && typeof navbar.restoreNavigation === \"function\") {\n          navbar.restoreNavigation();\n        }\n      } catch (e) { /* API interne absente ou changee. */ }\n    }\n\n    function destroy() {\n      if (observer) {\n        observer.disconnect();\n        observer = null;\n      }\n      restore();\n    }\n\n    return { hide, restore, destroy, isHidden, etat,\n      isBloquante: () => navNativeBloquante };\n  }\n\n  /*\n   * Chrome d'interface : tap vide bascule, defilement masque.\n   * Geste complet debugue dans l'explorateur, pas un simple\n   * click : pointerdown, move, up suivis, deplacement de plus\n   * de 10 px lu comme defilement qui masque, tap de 500 ms\n   * maximum, momentum de defilement ignore, selection de texte\n   * respectee, second doigt annule, panneau ouvert ferme au\n   * tap dehors sans basculer, molette et scroll masquent.\n   * Cartes, boutons, champs, panneaux et fiche ne declenchent\n   * jamais le basculement. Le chat de fiche ne fait pas partie\n   * de ce chrome et reste toujours visible.\n   * options : root (element qui recoit les gestes, capture),\n   * shell() -> element portant la classe de masquage,\n   * hiddenClass, interactiveSelector, isSheetOpen(),\n   * isPanelOpen(), onTapOutsidePanel(), onChange(visible),\n   * containers() -> elements a passer en aria-hidden et inert\n   * quand masque, isBlocked() -> geste interdit (fiche, voile,\n   * champ focalise, ecran large), onHide() -> fermer le\n   * panneau filtres quand le chrome se masque, scrollTop() ->\n   * position du conteneur qui defile vraiment quand ce n'est\n   * pas root (shell fixe plein ecran de Card Maker), defaut\n   * root.scrollTop.\n   * Repli click conserve pour les environnements sans pointer\n   * events, ignore s'il suit un geste pointer deja traite.\n   */\n  function createInterfaceChrome(options) {\n    const root = options.root;\n    const hiddenClass = options.hiddenClass || \"chrome-masque\";\n    const interactive = options.interactiveSelector ||\n      \"button, a, input, select, textarea, label, [role='button']\";\n    let visible = true;\n    let lastScrollTop = 0;\n    let ignoreScrollUntil = 0;\n    let geste = null;\n    let dernierDefilement = -10000;\n    let dernierGesteDefilement = -10000;\n    let dernierGesteTraite = 0;\n\n    function apply() {\n      const shell = options.shell && options.shell();\n      if (shell) shell.classList.toggle(hiddenClass, !visible);\n      if (options.containers) {\n        for (const el of options.containers() || []) {\n          if (!el) continue;\n          el.setAttribute(\"aria-hidden\", visible ? \"false\" : \"true\");\n          if (\"inert\" in el) el.inert = !visible;\n        }\n      }\n      if (!visible && options.onHide) options.onHide();\n      if (options.onChange) options.onChange(visible);\n    }\n    function show() {\n      if (!visible) { visible = true; apply(); }\n    }\n    function hide() {\n      if (visible) { visible = false; apply(); }\n    }\n    function toggle() {\n      visible = !visible;\n      apply();\n    }\n    function isVisible() { return visible; }\n    // Restauration de position apres retour de fiche : ne pas lire\n    // ce saut comme un defilement de l'utilisateur.\n    function positionScroll() {\n      return options.scrollTop ? options.scrollTop() : root.scrollTop;\n    }\n    function ignoreScroll(ms) {\n      ignoreScrollUntil = Date.now() + (ms || 400);\n      lastScrollTop = positionScroll();\n    }\n    function bloque() {\n      if (options.isSheetOpen && options.isSheetOpen()) return true;\n      if (options.isBlocked && options.isBlocked()) return true;\n      return false;\n    }\n    function cibleVide(cible) {\n      return Boolean(cible && cible.closest &&\n        !cible.closest(interactive));\n    }\n    function maintenant() {\n      return typeof performance !== \"undefined\" && performance.now\n        ? performance.now() : Date.now();\n    }\n\n    function onPointerDown(event) {\n      if (bloque() || event.isPrimary === false) {\n        geste = null;\n        return;\n      }\n      if (geste && geste.id !== event.pointerId) {\n        geste.annule = true;\n        return;\n      }\n      geste = { id: event.pointerId, x: event.clientX,\n        y: event.clientY, debut: maintenant(),\n        cible: event.target, bouge: false, annule: false,\n        momentum: maintenant() - dernierDefilement < 250 };\n    }\n    function onPointerMove(event) {\n      if (!geste || geste.id !== event.pointerId) return;\n      const dx = event.clientX - geste.x;\n      const dy = event.clientY - geste.y;\n      if (Math.hypot(dx, dy) > 10) {\n        geste.bouge = true;\n        dernierGesteDefilement = maintenant();\n        if (!bloque() && visible) hide();\n      }\n    }\n    function onPointerUp(event) {\n      if (!geste || geste.id !== event.pointerId) return;\n      const g = geste;\n      geste = null;\n      if (g.bouge || g.annule || g.momentum ||\n          maintenant() - g.debut > 500 || bloque()) return;\n      const doc = root.ownerDocument;\n      const selection = doc && doc.defaultView &&\n        doc.defaultView.getSelection &&\n        String(doc.defaultView.getSelection() || \"\");\n      if (selection) return;\n      dernierGesteTraite = Date.now();\n      if (options.isPanelOpen && options.isPanelOpen()) {\n        if (cibleVide(g.cible) && options.onTapOutsidePanel) {\n          options.onTapOutsidePanel();\n        }\n        return;\n      }\n      if (cibleVide(g.cible)) toggle();\n    }\n    function onPointerCancel() { geste = null; }\n    function onWheel(event) {\n      if (bloque()) return;\n      if (event.target && event.target.closest &&\n          options.scrollIgnoreSelector &&\n          event.target.closest(options.scrollIgnoreSelector)) return;\n      if (Math.abs(event.deltaX || 0) + Math.abs(event.deltaY || 0) > 4) {\n        dernierGesteDefilement = maintenant();\n        if (visible) hide();\n      }\n    }\n    function onClick(event) {\n      // Repli sans pointer events, jamais en double du geste.\n      if (Date.now() - dernierGesteTraite < 700) return;\n      if (bloque()) return;\n      if (!cibleVide(event.target)) return;\n      if (options.isPanelOpen && options.isPanelOpen()) {\n        if (options.onTapOutsidePanel) options.onTapOutsidePanel();\n        return;\n      }\n      toggle();\n    }\n    function onScroll(event) {\n      dernierDefilement = maintenant();\n      const top = positionScroll();\n      const delta = top - lastScrollTop;\n      lastScrollTop = top;\n      if (Date.now() < ignoreScrollUntil) return;\n      if (bloque() || !visible) return;\n      if (event && event.target && event.target !== root &&\n          event.target.closest && options.scrollIgnoreSelector &&\n          event.target.closest(options.scrollIgnoreSelector)) return;\n      if (Math.abs(delta) > 4 ||\n          maintenant() - dernierGesteDefilement < 1500) hide();\n    }\n\n    root.addEventListener(\"pointerdown\", onPointerDown, true);\n    root.addEventListener(\"pointermove\", onPointerMove, true);\n    root.addEventListener(\"pointerup\", onPointerUp, true);\n    root.addEventListener(\"pointercancel\", onPointerCancel, true);\n    root.addEventListener(\"wheel\", onWheel,\n      { capture: true, passive: true });\n    root.addEventListener(\"click\", onClick);\n    root.addEventListener(\"scroll\", onScroll,\n      { capture: true, passive: true });\n    apply();\n\n    function destroy() {\n      root.removeEventListener(\"pointerdown\", onPointerDown, true);\n      root.removeEventListener(\"pointermove\", onPointerMove, true);\n      root.removeEventListener(\"pointerup\", onPointerUp, true);\n      root.removeEventListener(\"pointercancel\", onPointerCancel, true);\n      root.removeEventListener(\"wheel\", onWheel, true);\n      root.removeEventListener(\"click\", onClick);\n      root.removeEventListener(\"scroll\", onScroll, true);\n    }\n    return { show, hide, toggle, isVisible, ignoreScroll, apply, destroy };\n  }\n\n  /*\n   * Geometrie du haut, planchers Dynamic Island independants\n   * des insets mesures : la sonde peut rendre zero, un zero\n   * mesure n'est pas une verite. Ilot environ y11 a 48,\n   * controles a partir de y62, contenu des y68, sliders du\n   * haut a y120, reserve jusqu'a y112. Chaque mesure bornee.\n   * mesures : {zoneSure, hautEntete, basEntete, gaucheEntete,\n   * droiteEntete, zoneSureBas, telephone}\n   */\n  function geometrieHaut(mesures) {\n    const m = mesures || {};\n    const borner = (v, max, defaut) => {\n      if (v === null || v === undefined) return defaut;\n      const n = Number(v);\n      return isFinite(n) ? Math.max(0, Math.min(max, n)) : defaut;\n    };\n    const telephone = m.telephone !== false;\n    const zoneSure = Math.max(telephone ? 59 : 0,\n      borner(m.zoneSure, 90, 59));\n    const basEntete = Math.max(telephone ? 112 : 0, zoneSure,\n      borner(m.basEntete, 240, 112));\n    const hautEntete = Math.max(telephone ? 62 : 0,\n      Math.min(basEntete, borner(m.hautEntete, 240, 62)));\n    const gaucheEntete = borner(m.gaucheEntete, 200, 64);\n    const droiteEntete = Math.max(gaucheEntete + 120,\n      borner(m.droiteEntete, 1200, 286));\n    return {\n      zoneSure,\n      hautEntete,\n      basEntete,\n      gaucheEntete,\n      droiteEntete,\n      zoneSureBas: borner(m.zoneSureBas, 90, 34),\n      reserveContenu: zoneSure + 9,\n      slidersHaut: basEntete + 8,\n      margeCoin: 18,\n      dockBas: 18,\n      utilitaireBas: 92,\n    };\n  }\n\n  return { createNativeChrome, createInterfaceChrome, geometrieHaut };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : hote iframe et pont\n * postMessage entre le parent Obsidian et l'interface du plugin.\n *\n * Fait de plateforme prouve dans l'explorateur de lectures :\n * l'interface vit dans une iframe srcdoc sandbox allow-scripts,\n * ses touchers ne remontent pas au document hote, donc aucun\n * flash du chrome natif Obsidian 1.16 au toucher haut ou bas,\n * et le CSS hote ne l'atteint pas. Le parent garde le vault,\n * la geometrie et l'ecriture, l'iframe rend tout.\n *\n * Deux cotes, un seul module :\n * - creerHoteIframe(options) cote parent : cree l'iframe avec\n *   decalage haut mesure, fond anthracite, ecoute les intentions\n *   typees, repond avec le meme identifiant, pousse l'etat et\n *   les geometries haut et clavier, sondage clavier borne au\n *   focus, nettoyage complet a la fermeture.\n * - creerPontIframe(options) cote iframe : intentions typees\n *   avec identifiant de requete et repli borne si le parent ne\n *   repond pas, signal d'etat d'interface, reception de l'etat\n *   et des geometries pousses par le parent.\n *\n * Protocole, prefixe propre a chaque plugin en option :\n *   prefixe:pret, prefixe:etat, prefixe:geometrie,\n *   prefixe:geometrie-clavier, prefixe:intention,\n *   prefixe:resultat, prefixe:progres, prefixe:annulation,\n *   prefixe:etat-interface, prefixe:clavier-focus,\n *   prefixe:clavier-blur. Geometrie en forme plate prouvee\n *   explorateur plus objet geometrie imbrique, compatibilite\n *   des consommateurs existants.\n * Aucun vocabulaire metier ici : titre, classes, document,\n * etat initial et gestionnaires d'intentions arrivent en\n * options. Copie vendoree, voir src/shared/VERSION.\n */\nconst HoteIframePartage = (() => {\n  function borner(v, max, defaut) {\n    if (v === null || v === undefined) return defaut;\n    const n = Number(v);\n    return isFinite(n) ? Math.max(0, Math.min(max, n)) : defaut;\n  }\n\n  function nombre(v) {\n    const n = Number(v);\n    return isFinite(n) ? n : null;\n  }\n\n  /* Geometrie du haut cote parent : decalage de l'iframe sous\n     l'en-tete Obsidian plus la geometrie partagee du module\n     chrome-natif, planchers Dynamic Island inclus. Pure et\n     testable en Node, la base arrive en option ou depuis la\n     constante globale du bundle. */\n  function calculerGeometrieHaut(mesures, base) {\n    const m = mesures || {};\n    const fonctionBase = typeof base === \"function\" ? base\n      : (typeof ChromeNatifPartage !== \"undefined\" &&\n         ChromeNatifPartage.geometrieHaut);\n    const geo = fonctionBase ? fonctionBase(m) : {\n      basEntete: 112, hautEntete: 62, zoneSure: 59,\n      reserveContenu: 68, margeCoin: 18, gaucheEntete: 64,\n      droiteEntete: 286, zoneSureBas: 34,\n    };\n    const decalage = borner(m.hautVue, 320, 106);\n    const insetHautNatif = borner(m.insetHautNatif, 240, 0);\n    /* Inset bas natif a zero par decision explicite, comme\n       l'explorateur : aucune reserve native en bas, marge de\n       coin 18 px seulement. La sonde lit quand meme la barre\n       native, hauteurBarreNative bornee, transmise pour le\n       diagnostic et un futur changement de decision. Un\n       consommateur peut forcer une autre valeur en option\n       insetBasNatif, defaut zero. */\n    const insetBasNatif = borner(m.insetBasNatif, 180, 0);\n    const hauteurBarreNative = borner(m.hauteurBarreNative, 180, 0);\n    return { decalage,\n      basEntete: Math.max(geo.basEntete, insetHautNatif),\n      hautEntete: geo.hautEntete, zoneSure: geo.zoneSure,\n      zoneSureHaut: geo.zoneSure,\n      reserveContenu: geo.reserveContenu, margeCoin: geo.margeCoin,\n      gaucheEntete: geo.gaucheEntete, droiteEntete: geo.droiteEntete,\n      insetHautNatif, insetBasNatif, hauteurBarreNative,\n      zoneSureBas: geo.zoneSureBas,\n      chromeNative: Boolean(m.chromeNative),\n      navNativeMasquee: Boolean(m.navNativeMasquee),\n      navNativeBloquante: Boolean(m.navNativeBloquante),\n      variablesTheme: (m.variablesTheme &&\n        typeof m.variablesTheme === \"object\")\n        ? Object.assign({}, m.variablesTheme) : {} };\n  }\n\n  /* Geometrie clavier cote parent, pure : l'iframe sandboxee\n     ne voit pas le clavier, seul le parent voit le webview\n     retrecir. leveeIframe est la hauteur dont le bas visible\n     remonte dans l'iframe, le chat s'y relache au pixel. */\n  function calculerGeometrieClavier(entree) {\n    const e = entree || {};\n    const innerH = nombre(e.innerHeight);\n    const vvH = nombre(e.vvHeight);\n    const vvOffsetTop = nombre(e.vvOffsetTop) || 0;\n    const iframeTop = nombre(e.iframeTop);\n    const iframeBottom = nombre(e.iframeBottom);\n    const basVisible = vvH !== null && vvH > 0\n      ? vvOffsetTop + vvH : innerH;\n    return { innerH, innerW: nombre(e.innerWidth), vvH, vvOffsetTop,\n      vvScale: nombre(e.vvScale), iframeTop, iframeBottom,\n      iframeH: iframeTop !== null && iframeBottom !== null\n        ? iframeBottom - iframeTop : null,\n      basVisible,\n      leveeIframe: iframeBottom !== null && basVisible !== null\n        ? Math.max(0, Math.round(iframeBottom - basVisible)) : null };\n  }\n\n  function signatureGeometrieClavier(geometrie) {\n    const g = geometrie || {};\n    return [g.innerH, g.vvH, g.vvOffsetTop, g.iframeTop,\n      g.iframeBottom].join(\"/\");\n  }\n\n  /* JSON sur pour un script embarque, explorateur\n     jsonPourScript : chevrons, esperluette et separateurs de\n     ligne echappes, les donnees de notes ne peuvent pas\n     fermer le script ni casser le document. */\n  function jsonPourScript(valeur) {\n    return JSON.stringify(valeur)\n      .replace(/</g, \"\\\\u003c\")\n      .replace(/>/g, \"\\\\u003e\")\n      .replace(/&/g, \"\\\\u0026\")\n      .replace(/\\u2028/g, \"\\\\u2028\")\n      .replace(/\\u2029/g, \"\\\\u2029\");\n  }\n\n  /* Donnees initiales embarquees dans le document, modele\n     explorateur : chaque marqueur exactement une fois,\n     echec bruyant sinon, un seul passage de remplacement,\n     les motifs presents dans les donnees ne sont jamais\n     reinterpretes. valeurs : {marqueur: chaine deja sure},\n     jsonPourScript pour les donnees. */\n  function remplacerMarqueurs(documentIframe, valeurs) {\n    const cles = Object.keys(valeurs || {});\n    for (const cle of cles) {\n      const compte = String(documentIframe).split(cle).length - 1;\n      if (compte !== 1) {\n        throw new Error(\"Marqueur absent ou double : \" + cle);\n      }\n    }\n    if (!cles.length) return documentIframe;\n    const motif = new RegExp(cles.map((cle) =>\n      cle.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\")).join(\"|\"), \"g\");\n    return String(documentIframe).replace(motif,\n      (marqueur) => valeurs[marqueur]);\n  }\n\n  /* Application de la geometrie cote pont, explorateur\n     bridge.js : variables CSS bornees, planchers Dynamic\n     Island cote iframe aussi, defense en profondeur si le\n     parent transmet des zeros, variables theme validees en\n     longueur et motif avant de poser --obsidian-*, classes\n     chrome sur body dont nav-native-bloquante, pilules\n     deplacees quand Obsidian revele son chrome.\n     options : document, fenetre, telephone (defaut largeur\n     sous 760), prefixeVariablesTheme (defaut --obsidian-).\n     Rend les valeurs posees, testable. */\n  function appliquerGeometrieIframe(geometrie, options) {\n    const g = geometrie || {};\n    const opts = options || {};\n    const doc = opts.document ||\n      (typeof document !== \"undefined\" ? document : null);\n    const win = opts.fenetre ||\n      (doc && doc.defaultView) ||\n      (typeof window !== \"undefined\" ? window : null);\n    const telephone = opts.telephone !== undefined\n      ? Boolean(opts.telephone)\n      : Boolean(win && win.innerWidth < 760);\n    const variables = {\n      \"--haut-entete\": [g.hautEntete, 240],\n      \"--bas-entete\": [g.basEntete, 240],\n      \"--gauche-entete\": [g.gaucheEntete, 200],\n      \"--droite-entete\": [g.droiteEntete, 1200],\n      \"--zone-sure\": [g.zoneSureHaut !== undefined\n        ? g.zoneSureHaut : g.zoneSure, 90],\n      \"--zone-sure-bas\": [g.zoneSureBas, 90],\n      \"--inset-bas-natif\": [g.insetBasNatif, 180],\n    };\n    const planchers = telephone ? {\n      \"--haut-entete\": 62, \"--bas-entete\": 112,\n      \"--zone-sure\": 59 } : {};\n    const posees = {};\n    const racine = doc && doc.documentElement;\n    for (const nom of Object.keys(variables)) {\n      const valeur = Number(variables[nom][0]);\n      if (!isFinite(valeur)) continue;\n      const bornee = Math.max(planchers[nom] || 0,\n        Math.min(variables[nom][1], valeur));\n      posees[nom] = bornee;\n      if (racine && racine.style) {\n        racine.style.setProperty(nom, bornee + \"px\");\n      }\n    }\n    const prefixeTheme = opts.prefixeVariablesTheme || \"--obsidian-\";\n    if (g.variablesTheme && typeof g.variablesTheme === \"object\") {\n      for (const nom of Object.keys(g.variablesTheme)) {\n        const valeur = g.variablesTheme[nom];\n        if (typeof valeur === \"string\" && valeur.length <= 80 &&\n            /^[#a-zA-Z0-9(),. %+-]+$/.test(valeur) &&\n            /^[a-zA-Z0-9-]+$/.test(nom)) {\n          posees[prefixeTheme + nom] = valeur;\n          if (racine && racine.style) {\n            racine.style.setProperty(prefixeTheme + nom, valeur);\n          }\n        }\n      }\n    }\n    const classes = {\n      \"chrome-native\": Boolean(g.chromeNative),\n      \"nav-native-masquee\": Boolean(g.navNativeMasquee),\n      \"nav-native-bloquante\": Boolean(g.navNativeBloquante),\n    };\n    if (doc && doc.body && doc.body.classList) {\n      for (const nom of Object.keys(classes)) {\n        doc.body.classList.toggle(nom, classes[nom]);\n      }\n    }\n    return { variables: posees, classes };\n  }\n\n  /* Nettoyage chrome cote plugin au dechargement, liste\n     prouvee explorateur : classes actif et panneau retirees\n     du body, navigation restauree par le gestionnaire chrome\n     du plugin, observateur deconnecte par son destroy. */\n  function nettoyerChromePlugin(options) {\n    const opts = options || {};\n    const doc = opts.document ||\n      (typeof document !== \"undefined\" ? document : null);\n    if (doc && doc.body && doc.body.classList) {\n      for (const nom of [\"omc-actif\", \"omc-panneau-ouvert\"]\n          .concat(opts.classes || [])) {\n        if (nom) doc.body.classList.remove(nom);\n      }\n    }\n  }\n\n  /* Pont cote iframe. options : prefixe, fenetre (defaut la\n     fenetre globale), delaiReponse en ms (defaut 15000),\n     messageSansReponse, surEtat(etat), surGeometrie(geometrie),\n     surGeometrieClavier(geometrie), appliquerGeometrie true ou\n     options de appliquerGeometrieIframe, gardeSource (defaut\n     vrai, explorateur bridge.js : tout message hors parent\n     ignore). */\n  function creerPontIframe(options) {\n    const opts = options || {};\n    const prefixe = opts.prefixe || \"omc\";\n    const fenetre = opts.fenetre ||\n      (typeof window !== \"undefined\" ? window : null);\n    const delai = opts.delaiReponse > 0 ? opts.delaiReponse : 15000;\n    const messageSansReponse = opts.messageSansReponse ||\n      \"Parent sans réponse, rien n'a été écrit.\";\n    let prochainId = 1;\n    const enAttente = new Map();\n    let detruit = false;\n    let derniereGeometrie = null;\n    let derniereGeometrieClavier = null;\n\n    function poster(message) {\n      if (fenetre && fenetre.parent &&\n          typeof fenetre.parent.postMessage === \"function\") {\n        fenetre.parent.postMessage(message, \"*\");\n      }\n    }\n\n    /* Intention typee avec identifiant. options.surProgres\n       recoit les progres du parent par le meme identifiant,\n       explorateur telechargement-progres et recherche-etat.\n       La promesse porte .id et .annuler() : annulation par\n       identifiant envoyee au parent, qui la transmet au\n       gestionnaire par le contexte d'intention. */\n    function intention(nom, payload, optionsIntention) {\n      const id = prochainId++;\n      const promesse = new Promise((resolve) => {\n        if (detruit) {\n          resolve({ ok: false, message: messageSansReponse });\n          return;\n        }\n        const minuteur = setTimeout(() => {\n          if (enAttente.has(id)) {\n            enAttente.delete(id);\n            resolve({ ok: false, message: messageSansReponse });\n          }\n        }, delai);\n        enAttente.set(id, { resolve, minuteur,\n          surProgres: optionsIntention &&\n            optionsIntention.surProgres });\n        poster({ type: prefixe + \":intention\", id,\n          intention: nom, payload: payload || {} });\n      });\n      promesse.id = id;\n      promesse.annuler = () => {\n        poster({ type: prefixe + \":annulation\", id });\n      };\n      return promesse;\n    }\n\n    /* Intention sans reponse attendue, identifiant zero, par\n       exemple une notice affichee par le parent. */\n    function notifier(nom, payload) {\n      poster({ type: prefixe + \":intention\", id: 0,\n        intention: nom, payload: payload || {} });\n    }\n\n    function signalerEtat(etat) {\n      poster({ type: prefixe + \":etat-interface\", etat });\n    }\n\n    /* Focus et blur clavier signales au parent, explorateur\n       clavier-focus et clavier-blur : le parent sonde sa\n       geometrie dans les deux cas, descente suivie comme la\n       montee, sans passer par une intention a reponse. */\n    function signalerClavier(phase) {\n      if (phase !== \"focus\" && phase !== \"blur\") return;\n      poster({ type: prefixe + \":clavier-\" + phase });\n    }\n\n    function surMessage(e) {\n      /* Garde source parent, explorateur bridge.js : etat,\n         geometrie et resultats ne viennent que du parent. */\n      if (opts.gardeSource !== false && fenetre &&\n          fenetre.parent && e && e.source !== fenetre.parent) {\n        return;\n      }\n      const data = (e && e.data) || {};\n      if (data.type === prefixe + \":etat\") {\n        if (opts.surEtat) opts.surEtat(data.etat);\n      } else if (data.type === prefixe + \":geometrie\") {\n        /* Forme plate prouvee plus objet imbrique : fusion,\n           les champs plats gagnent, un seul objet livre. */\n        const geometrie = Object.assign({}, data.geometrie, data);\n        delete geometrie.type;\n        delete geometrie.geometrie;\n        derniereGeometrie = geometrie;\n        if (opts.appliquerGeometrie) {\n          appliquerGeometrieIframe(geometrie,\n            opts.appliquerGeometrie === true\n              ? { fenetre } : opts.appliquerGeometrie);\n        }\n        if (opts.surGeometrie) opts.surGeometrie(geometrie);\n      } else if (data.type === prefixe + \":geometrie-clavier\") {\n        derniereGeometrieClavier = data.geometrie;\n        if (opts.surGeometrieClavier) {\n          opts.surGeometrieClavier(data.geometrie);\n        }\n      } else if (data.type === prefixe + \":progres\") {\n        const attente = enAttente.get(data.id);\n        if (attente && attente.surProgres) {\n          attente.surProgres(data.progres);\n        }\n      } else if (data.type === prefixe + \":resultat\") {\n        const attente = enAttente.get(data.id);\n        if (attente) {\n          enAttente.delete(data.id);\n          clearTimeout(attente.minuteur);\n          attente.resolve(data.resultat);\n        }\n      }\n    }\n\n    if (fenetre && typeof fenetre.addEventListener === \"function\") {\n      fenetre.addEventListener(\"message\", surMessage);\n    }\n\n    return {\n      intention,\n      notifier,\n      signalerEtat,\n      signalerClavier,\n      pret: () => poster({ type: prefixe + \":pret\" }),\n      enAttente: () => enAttente.size,\n      get geometrie() { return derniereGeometrie; },\n      get geometrieClavier() { return derniereGeometrieClavier; },\n      detruire() {\n        detruit = true;\n        if (fenetre &&\n            typeof fenetre.removeEventListener === \"function\") {\n          fenetre.removeEventListener(\"message\", surMessage);\n        }\n        for (const attente of enAttente.values()) {\n          clearTimeout(attente.minuteur);\n          attente.resolve({ ok: false, message: messageSansReponse });\n        }\n        enAttente.clear();\n      },\n    };\n  }\n\n  /* Hote cote parent. options : conteneur, documentIframe,\n     titre, prefixe, palette, classes {vue, cadre, feuille,\n     actif, panneauOuvert, pleinEcran}, etatInterfaceInitial,\n     etatPourIframe(), surIntention(nom, payload, hote,\n     contexte {id, progres, annulation}), surEtatInterface(etat),\n     surPret(hote), avantDocument(), apresDocument(),\n     navigationNativeMasquee(), navigationNativeBloquante(),\n     variablesTheme [[cle, --variable]] en option, defaut les\n     quatre de l'explorateur, vueActive() garde du panneau\n     ouvert, geometrieHautBase, enregistrerEcouteur(cible,\n     type, fn) pour brancher registerDomEvent du plugin, sinon\n     addEventListener avec nettoyage a detruire(). */\n  function creerHoteIframe(options) {\n    const opts = options || {};\n    const prefixe = opts.prefixe || \"omc\";\n    const classes = opts.classes || {};\n    const conteneur = opts.conteneur;\n    const doc = conteneur && conteneur.ownerDocument;\n    const win = doc && doc.defaultView;\n    let iframe = null;\n    let etatInterface = opts.etatInterfaceInitial || {};\n    let geometrieHaut = calculerGeometrieHaut(null,\n      opts.geometrieHautBase);\n    let sondageClavier = null;\n    let derniereSignatureClavier = null;\n    let detruit = false;\n    let panneauOuvert = false;\n    let pleinEcran = false;\n    let dernierDocument = null;\n    let suspendreRafraichissement = false;\n    const annulations = new Map();\n    const ecouteurs = [];\n\n    function ecouter(cible, type, fn) {\n      if (!cible) return;\n      if (typeof opts.enregistrerEcouteur === \"function\") {\n        opts.enregistrerEcouteur(cible, type, fn);\n      } else if (typeof cible.addEventListener === \"function\") {\n        cible.addEventListener(type, fn);\n        ecouteurs.push({ cible, type, fn });\n      }\n    }\n\n    function feuille() {\n      return conteneur && typeof conteneur.closest === \"function\"\n        ? conteneur.closest(\".workspace-leaf\") : null;\n    }\n\n    function appliquerGeometrieHaut() {\n      const f = feuille();\n      const entete = f && f.querySelector\n        ? f.querySelector(\".view-header\") : null;\n      let zoneSure = 0;\n      let zoneSureBas = 0;\n      let insetHautNatif = 0;\n      let hauteurBarreNative = 0;\n      let variablesTheme = {};\n      if (doc && doc.body && win &&\n          typeof win.getComputedStyle === \"function\") {\n        const sonde = doc.createElement(\"div\");\n        sonde.style.cssText = \"position:fixed;top:0;left:0;width:0;\" +\n          \"visibility:hidden;pointer-events:none;\" +\n          \"padding-top:var(--safe-area-inset-top,\" +\n          \"env(safe-area-inset-top, 0px));\" +\n          \"padding-bottom:var(--safe-area-inset-bottom,\" +\n          \"env(safe-area-inset-bottom, 0px));\" +\n          \"margin-top:var(--native-header-inset, 0px);\" +\n          \"margin-bottom:var(--navbar-height, 0px);\" +\n          \"height:var(--mobile-toolbar-height, 0px)\";\n        doc.body.appendChild(sonde);\n        const styleSonde = win.getComputedStyle(sonde);\n        zoneSure = parseFloat(styleSonde.paddingTop) || 0;\n        zoneSureBas = parseFloat(styleSonde.paddingBottom) || 0;\n        insetHautNatif = parseFloat(styleSonde.marginTop) || 0;\n        /* Sonde complete explorateur : barre native lue et\n           transmise, plus variables theme du body dans la\n           meme passe, validees cote pont avant pose. */\n        hauteurBarreNative = Math.max(\n          parseFloat(styleSonde.marginBottom) || 0,\n          parseFloat(styleSonde.height) || 0);\n        const styleTheme = win.getComputedStyle(doc.body);\n        const listeTheme = opts.variablesTheme || [\n          [\"background-primary\", \"--background-primary\"],\n          [\"text-normal\", \"--text-normal\"],\n          [\"interactive-accent\", \"--interactive-accent\"],\n          [\"modal-background\", \"--modal-background\"]];\n        for (const paire of listeTheme) {\n          const valeur = styleTheme\n            .getPropertyValue(paire[1]).trim();\n          if (valeur) variablesTheme[paire[0]] = valeur;\n        }\n        sonde.remove();\n      }\n      const rectEntete = entete && entete.getBoundingClientRect\n        ? entete.getBoundingClientRect() : null;\n      const groupeGauche = entete && entete.querySelector\n        ? entete.querySelector(\".view-header-left\") : null;\n      const groupeDroite = entete && entete.querySelector\n        ? entete.querySelector(\".view-actions\") : null;\n      const rectConteneur = conteneur &&\n          conteneur.getBoundingClientRect\n        ? conteneur.getBoundingClientRect() : null;\n      geometrieHaut = calculerGeometrieHaut({\n        hautVue: rectConteneur ? rectConteneur.top : null,\n        hautEntete: rectEntete ? rectEntete.top : null,\n        basEntete: rectEntete ? rectEntete.bottom : null,\n        gaucheEntete: groupeGauche\n          ? groupeGauche.getBoundingClientRect().right : null,\n        droiteEntete: groupeDroite\n          ? groupeDroite.getBoundingClientRect().left : null,\n        zoneSure, zoneSureBas, insetHautNatif, hauteurBarreNative,\n        variablesTheme,\n        chromeNative: Boolean(doc && doc.body &&\n          doc.body.classList.contains(\"has-native-chrome\")),\n        navNativeMasquee: typeof opts.navigationNativeMasquee ===\n            \"function\"\n          ? Boolean(opts.navigationNativeMasquee()) : false,\n        navNativeBloquante:\n          typeof opts.navigationNativeBloquante === \"function\"\n            ? Boolean(opts.navigationNativeBloquante()) : false,\n      }, opts.geometrieHautBase);\n      if (f && f.style) {\n        f.style.setProperty(\"--omc-decalage-haut\",\n          geometrieHaut.decalage + \"px\");\n        f.style.setProperty(\"--decalage-haut-obsidian\",\n          geometrieHaut.decalage + \"px\");\n      }\n      return geometrieHaut;\n    }\n\n    function repondre(message) {\n      if (iframe && iframe.contentWindow &&\n          typeof iframe.contentWindow.postMessage === \"function\") {\n        iframe.contentWindow.postMessage(message, \"*\");\n      }\n    }\n\n    function envoyerGeometrie() {\n      /* Forme plate prouvee explorateur, champs au niveau du\n         message, plus objet imbrique pour les consommateurs\n         existants du commun. */\n      repondre(Object.assign({ type: prefixe + \":geometrie\" },\n        geometrieHaut, { geometrie: geometrieHaut }));\n    }\n\n    /* Panneau ouvert, fiche ou ajout, explorateur\n       majPanneauOuvert : en-tete Obsidian retire en fondu,\n       seulement si la vue est active quand la garde est\n       fournie, classe generique plus classe plugin en option. */\n    function setPanneauOuvert(ouvert) {\n      const actif = typeof opts.vueActive === \"function\"\n        ? Boolean(opts.vueActive()) : true;\n      panneauOuvert = Boolean(ouvert) && actif;\n      if (doc && doc.body && doc.body.classList) {\n        doc.body.classList.toggle(\"omc-panneau-ouvert\",\n          panneauOuvert);\n        if (classes.panneauOuvert) {\n          doc.body.classList.toggle(classes.panneauOuvert,\n            panneauOuvert);\n        }\n      }\n      return panneauOuvert;\n    }\n\n    /* Plein ecran par-dessus l'en-tete, explorateur retro\n       plein : classe cadre generique, declencheur metier\n       laisse au pont et au plugin. */\n    function setPleinEcran(ouvert) {\n      pleinEcran = Boolean(ouvert);\n      if (iframe && iframe.classList) {\n        iframe.classList.toggle(\"omc-cadre-plein\", pleinEcran);\n        if (classes.pleinEcran) {\n          iframe.classList.toggle(classes.pleinEcran, pleinEcran);\n        }\n      }\n      return pleinEcran;\n    }\n\n    /* Rechargement document garde, explorateur maj : HTML\n       identique jamais recharge, suspension pendant ecriture\n       ou couverture, resynchronisation silencieuse de la\n       reference sans recharger, fiche et defilement\n       preserves. Rend vrai si recharge. */\n    function majDocument(html, optionsMaj) {\n      const force = Boolean(optionsMaj && optionsMaj.force);\n      if (!iframe) return false;\n      if (!force && suspendreRafraichissement) return false;\n      if (!force && html === dernierDocument) return false;\n      dernierDocument = html;\n      iframe.srcdoc = html;\n      return true;\n    }\n    function setSuspension(suspendu) {\n      suspendreRafraichissement = Boolean(suspendu);\n      return suspendreRafraichissement;\n    }\n    function resynchroniserDocument(html) {\n      dernierDocument = html;\n      suspendreRafraichissement = false;\n    }\n\n    /* Progression et annulation par identifiant, cote hote. */\n    function progresser(id, progres) {\n      repondre({ type: prefixe + \":progres\", id, progres });\n    }\n    function contexteAnnulation(id) {\n      if (!annulations.has(id)) {\n        annulations.set(id, { annule: false, ecouteurs: [] });\n      }\n      const entree = annulations.get(id);\n      return {\n        get annule() { return entree.annule; },\n        surAnnulation(fn) {\n          if (entree.annule) fn();\n          else entree.ecouteurs.push(fn);\n        },\n      };\n    }\n\n    function geometrieClavierParent() {\n      const rect = iframe && iframe.getBoundingClientRect\n        ? iframe.getBoundingClientRect() : null;\n      const vv = win && win.visualViewport;\n      return calculerGeometrieClavier({\n        innerHeight: win ? win.innerHeight : null,\n        innerWidth: win ? win.innerWidth : null,\n        vvHeight: vv ? vv.height : null,\n        vvOffsetTop: vv ? vv.offsetTop : null,\n        vvScale: vv ? vv.scale : null,\n        iframeTop: rect ? rect.top : null,\n        iframeBottom: rect ? rect.bottom : null,\n      });\n    }\n\n    function envoyerGeometrieClavier(raison) {\n      const geometrie = geometrieClavierParent();\n      const signature = signatureGeometrieClavier(geometrie);\n      if (signature === derniereSignatureClavier) return;\n      derniereSignatureClavier = signature;\n      repondre({ type: prefixe + \":geometrie-clavier\",\n        raison, geometrie });\n    }\n\n    /* Sondage borne apres le focus du chat : la geometrie\n       clavier arrive par resize et visualViewport, le sondage\n       couvre la sequence ou aucun evenement ne part. Une\n       seconde maximum, annule a la fermeture. */\n    function sonderGeometrieClavier() {\n      if (sondageClavier || !win ||\n          typeof win.requestAnimationFrame !== \"function\") return;\n      const debut = typeof performance !== \"undefined\"\n        ? performance.now() : Date.now();\n      const pas = () => {\n        if (detruit) { sondageClavier = null; return; }\n        envoyerGeometrieClavier(\"sondage\");\n        const maintenant = typeof performance !== \"undefined\"\n          ? performance.now() : Date.now();\n        if (maintenant - debut < 1000) {\n          sondageClavier = win.requestAnimationFrame(pas);\n        } else {\n          sondageClavier = null;\n        }\n      };\n      sondageClavier = win.requestAnimationFrame(pas);\n    }\n\n    async function envoyerEtat() {\n      /* Amorcer la signature clavier sans envoyer : le sondage\n         au focus ne transmet que le changement reel, sinon la\n         geometrie inchangee annulerait l'anticipation apprise\n         du chat dans l'iframe. */\n      derniereSignatureClavier =\n        signatureGeometrieClavier(geometrieClavierParent());\n      const etat = typeof opts.etatPourIframe === \"function\"\n        ? await opts.etatPourIframe() : null;\n      repondre({ type: prefixe + \":etat\", etat });\n      envoyerGeometrie();\n      return etat;\n    }\n\n    async function surMessage(e) {\n      if (!iframe || !e || e.source !== iframe.contentWindow) return;\n      const data = e.data || {};\n      if (data.type === prefixe + \":pret\") {\n        /* Handshake complet explorateur : geometrie haut\n           recalculee, etat pousse, etat detail metier par\n           surPret, signature clavier remise a null puis\n           geometrie clavier envoyee raison pret, le pont\n           demarre avec sa reference. */\n        appliquerGeometrieHaut();\n        await envoyerEtat();\n        if (opts.surPret) await opts.surPret(hote);\n        derniereSignatureClavier = null;\n        envoyerGeometrieClavier(\"pret\");\n        return;\n      }\n      if (data.type === prefixe + \":clavier-focus\") {\n        envoyerGeometrieClavier(\"focus\");\n        sonderGeometrieClavier();\n        return;\n      }\n      if (data.type === prefixe + \":clavier-blur\") {\n        sonderGeometrieClavier();\n        return;\n      }\n      if (data.type === prefixe + \":annulation\") {\n        const entree = annulations.get(data.id) ||\n          { annule: false, ecouteurs: [] };\n        entree.annule = true;\n        annulations.set(data.id, entree);\n        for (const fn of entree.ecouteurs.splice(0)) {\n          try { fn(); } catch (e) { /* annulation best effort */ }\n        }\n        return;\n      }\n      if (data.type === prefixe + \":etat-interface\") {\n        etatInterface = data.etat || etatInterface;\n        if (opts.surEtatInterface) opts.surEtatInterface(etatInterface);\n        return;\n      }\n      if (data.type !== prefixe + \":intention\") return;\n      let resultat;\n      const contexte = { id: data.id || 0,\n        progres: (progres) => progresser(data.id, progres),\n        annulation: contexteAnnulation(data.id || 0) };\n      try {\n        resultat = typeof opts.surIntention === \"function\"\n          ? await opts.surIntention(data.intention,\n              data.payload || {}, hote, contexte)\n          : { ok: false, message: \"Intention inconnue.\" };\n      } catch (error) {\n        resultat = { ok: false,\n          message: (error && error.message) || \"Échec.\" };\n      } finally {\n        annulations.delete(data.id || 0);\n      }\n      if (data.id) {\n        repondre({ type: prefixe + \":resultat\",\n          id: data.id, resultat });\n      }\n    }\n\n    function ouvrir() {\n      if (!conteneur) return null;\n      detruit = false;\n      if (typeof conteneur.empty === \"function\") conteneur.empty();\n      /* Classe omc et palette sur le conteneur parent, comme\n         l'explorateur : les variables --omc-* de la palette\n         vivent sur .omc[data-omc-palette], le fond et le cadre\n         du parent les lisent, pas seulement l'iframe. */\n      const classesVue = [\"omc\", \"omc-vue-hote\", classes.vue]\n        .filter(Boolean).join(\" \");\n      if (opts.palette && typeof conteneur.setAttribute ===\n          \"function\") {\n        conteneur.setAttribute(\"data-omc-palette\", opts.palette);\n      }\n      if (typeof conteneur.addClass === \"function\") {\n        for (const nom of classesVue.split(\" \")) conteneur.addClass(nom);\n      } else if (conteneur.classList) {\n        for (const nom of classesVue.split(\" \")) {\n          conteneur.classList.add(nom);\n        }\n      }\n      const classesCadre = [\"omc-cadre\", classes.cadre]\n        .filter(Boolean).join(\" \");\n      if (typeof conteneur.createEl === \"function\") {\n        iframe = conteneur.createEl(\"iframe\", {\n          cls: classesCadre,\n          attr: { sandbox: \"allow-scripts\",\n            title: opts.titre || \"\" },\n        });\n      } else if (doc) {\n        iframe = doc.createElement(\"iframe\");\n        iframe.className = classesCadre;\n        iframe.setAttribute(\"sandbox\", \"allow-scripts\");\n        iframe.setAttribute(\"title\", opts.titre || \"\");\n        conteneur.appendChild(iframe);\n      }\n      ecouter(win, \"message\", surMessage);\n      ecouter(win, \"resize\", () => {\n        appliquerGeometrieHaut();\n        envoyerGeometrie();\n        envoyerGeometrieClavier(\"resize-parent\");\n      });\n      if (win && win.visualViewport) {\n        const surViewport = () =>\n          envoyerGeometrieClavier(\"viewport-parent\");\n        ecouter(win.visualViewport, \"resize\", surViewport);\n        ecouter(win.visualViewport, \"scroll\", surViewport);\n      }\n      const f = feuille();\n      if (f && f.classList) {\n        f.classList.add(\"omc-feuille\");\n        if (classes.feuille) f.classList.add(classes.feuille);\n      }\n      if (opts.avantDocument) opts.avantDocument(hote);\n      appliquerGeometrieHaut();\n      dernierDocument = opts.documentIframe || \"\";\n      if (iframe) iframe.srcdoc = dernierDocument;\n      if (opts.apresDocument) opts.apresDocument(hote);\n      return iframe;\n    }\n\n    function detruire() {\n      detruit = true;\n      if (sondageClavier && win &&\n          typeof win.cancelAnimationFrame === \"function\") {\n        win.cancelAnimationFrame(sondageClavier);\n      }\n      sondageClavier = null;\n      for (const e of ecouteurs) {\n        if (typeof e.cible.removeEventListener === \"function\") {\n          e.cible.removeEventListener(e.type, e.fn);\n        }\n      }\n      ecouteurs.length = 0;\n      const f = feuille();\n      if (f && f.classList) {\n        f.classList.remove(\"omc-feuille\");\n        if (classes.feuille) f.classList.remove(classes.feuille);\n      }\n      /* Variables de decalage retirees aussi, residu nomme\n         par l'audit des deux cotes. */\n      if (f && f.style && f.style.removeProperty) {\n        f.style.removeProperty(\"--omc-decalage-haut\");\n        f.style.removeProperty(\"--decalage-haut-obsidian\");\n      }\n      if (iframe && iframe.classList) {\n        iframe.classList.remove(\"omc-cadre-plein\");\n        if (classes.pleinEcran) {\n          iframe.classList.remove(classes.pleinEcran);\n        }\n      }\n      panneauOuvert = false;\n      pleinEcran = false;\n      suspendreRafraichissement = false;\n      annulations.clear();\n      nettoyerChromePlugin({ document: doc,\n        classes: [classes.actif, classes.panneauOuvert] });\n      if (conteneur && conteneur.classList) {\n        conteneur.classList.remove(\"omc\");\n        conteneur.classList.remove(\"omc-vue-hote\");\n        if (classes.vue) conteneur.classList.remove(classes.vue);\n      }\n      if (conteneur &&\n          typeof conteneur.removeAttribute === \"function\") {\n        conteneur.removeAttribute(\"data-omc-palette\");\n      }\n      if (conteneur && typeof conteneur.empty === \"function\") {\n        conteneur.empty();\n      } else if (conteneur) {\n        conteneur.innerHTML = \"\";\n      }\n      iframe = null;\n    }\n\n    const hote = {\n      ouvrir,\n      detruire,\n      appliquerGeometrieHaut,\n      envoyerGeometrie,\n      envoyerGeometrieClavier,\n      sonderGeometrieClavier,\n      envoyerEtat,\n      repondre,\n      geometrieClavierParent,\n      setPanneauOuvert,\n      setPleinEcran,\n      majDocument,\n      setSuspension,\n      resynchroniserDocument,\n      progresser,\n      get iframe() { return iframe; },\n      get etatInterface() { return etatInterface; },\n      get geometrieHaut() { return geometrieHaut; },\n      get panneauOuvert() { return panneauOuvert; },\n      get pleinEcran() { return pleinEcran; },\n      get suspendu() { return suspendreRafraichissement; },\n    };\n    return hote;\n  }\n\n  /* Branchement workspace, explorateur onload : feuille\n     active et layout repoussent chrome et geometrie toutes\n     vues, layout pret et restauration initiale en crochets.\n     options : app, vueType, registerEvent(ev), surChrome(),\n     surGeometrieToutesVues(), surRestaurationInitiale().\n     Sans registerEvent, branchement direct sans nettoyage\n     automatique, a reserver aux tests. */\n  function brancherWorkspace(options) {\n    const opts = options || {};\n    const app = opts.app;\n    const workspace = app && app.workspace;\n    if (!workspace || typeof workspace.on !== \"function\") {\n      return false;\n    }\n    const brancher = (nom, fn) => {\n      const ev = workspace.on(nom, fn);\n      if (typeof opts.registerEvent === \"function\" && ev) {\n        opts.registerEvent(ev);\n      }\n    };\n    brancher(\"active-leaf-change\", () => {\n      if (opts.surChrome) opts.surChrome();\n    });\n    brancher(\"layout-change\", () => {\n      if (opts.surGeometrieToutesVues) {\n        opts.surGeometrieToutesVues();\n      } else if (opts.vueType &&\n          typeof workspace.getLeavesOfType === \"function\") {\n        for (const feuille of workspace.getLeavesOfType(opts.vueType)) {\n          const vue = feuille && feuille.view;\n          if (vue && vue.appliquerGeometrieHaut) {\n            vue.appliquerGeometrieHaut();\n            if (vue.envoyerGeometrie) vue.envoyerGeometrie();\n          }\n        }\n      }\n      if (opts.surChrome) opts.surChrome();\n    });\n    if (opts.surRestaurationInitiale) {\n      opts.surRestaurationInitiale();\n    }\n    if (typeof workspace.onLayoutReady === \"function\") {\n      workspace.onLayoutReady(() => {\n        if (opts.surChrome) opts.surChrome();\n      });\n    }\n    return true;\n  }\n\n  return { calculerGeometrieHaut, calculerGeometrieClavier,\n    signatureGeometrieClavier, jsonPourScript,\n    remplacerMarqueurs, appliquerGeometrieIframe,\n    nettoyerChromePlugin, brancherWorkspace,\n    creerPontIframe, creerHoteIframe };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : composants UI mobiles\n * debugues dans l'explorateur de lectures et repris par Card\n * Maker, parametres par palette (variables --omc-* de\n * commun.css) et par contenu (options). Aucun framework, aucun\n * contenu de plugin code ici : onglets, familles, titres et\n * actions arrivent en parametres.\n *\n * Chaque fonction rend un element DOM construit avec le\n * document fourni (options.document, defaut document global),\n * ce qui permet l'iframe de l'explorateur comme la vue directe\n * de Card Maker. Les icones viennent de icones.js si charge\n * avant, sinon options.icone(nom, taille) -> HTML.\n * Classes omc- de commun.css, prefixe supplementaire possible\n * par options.classe, les classes du plugin restent a lui.\n * Copie vendoree, voir src/shared/VERSION.\n */\nconst ComposantsPartages = (() => {\n  function docDe(options) {\n    return (options && options.document) ||\n      (typeof document !== \"undefined\" ? document : null);\n  }\n  function h(doc, tag, classe, texte) {\n    const node = doc.createElement(tag);\n    if (classe) node.className = classe;\n    if (texte !== undefined && texte !== null) node.textContent = texte;\n    return node;\n  }\n  function iconeHtml(options, nom, taille) {\n    if (options && typeof options.icone === \"function\") {\n      return options.icone(nom, taille || 20);\n    }\n    if (typeof IconesPartagees !== \"undefined\") {\n      return IconesPartagees.svg(nom, taille || 20);\n    }\n    return \"\";\n  }\n  function spanIcone(doc, options, nom, taille) {\n    const span = h(doc, \"span\", \"omc-icone\");\n    span.setAttribute(\"aria-hidden\", \"true\");\n    span.innerHTML = iconeHtml(options, nom, taille);\n    return span;\n  }\n  function badge(doc, nombre, classe) {\n    if (!nombre) return null;\n    return h(doc, \"span\", \"omc-badge\" + (classe ? \" \" + classe : \"\"),\n      String(nombre));\n  }\n  function pastille(doc, label, variante) {\n    return h(doc, \"span\",\n      \"omc-pastille\" + (variante ? \" omc-pastille-\" + variante : \"\"),\n      label);\n  }\n  function bouton(doc, options, config) {\n    const node = h(doc, \"button\",\n      \"omc-btn\" + (config.classe ? \" \" + config.classe : \"\"));\n    node.type = \"button\";\n    if (config.icone) {\n      node.appendChild(spanIcone(doc, options, config.icone,\n        config.tailleIcone));\n    }\n    if (config.label) {\n      node.appendChild(h(doc, \"span\", \"omc-btn-label\", config.label));\n    }\n    if (config.ariaLabel) node.setAttribute(\"aria-label\", config.ariaLabel);\n    if (config.titre) node.title = config.titre;\n    if (config.disabled) node.disabled = true;\n    if (config.onClick) node.addEventListener(\"click\", config.onClick);\n    return node;\n  }\n\n  /*\n   * Dock onglets, pilule verre pleine largeur bottom 18.\n   * options : onglets [{key, label, icon, badge}], actif,\n   * onChange(key), ariaLabel. Vue d'ouverture la plus a droite\n   * et badge masque a zero : choix du plugin, pas du composant.\n   */\n  function dock(options) {\n    const doc = docDe(options);\n    const nav = h(doc, \"nav\",\n      \"omc-dock\" + (options.classe ? \" \" + options.classe : \"\"));\n    nav.setAttribute(\"aria-label\", options.ariaLabel || \"Navigation\");\n    for (const onglet of options.onglets || []) {\n      const actif = options.actif === onglet.key;\n      const btn = h(doc, \"button\",\n        \"omc-onglet\" + (actif ? \" omc-onglet-actif\" : \"\"));\n      btn.type = \"button\";\n      btn.setAttribute(\"aria-pressed\", actif ? \"true\" : \"false\");\n      btn.dataset.key = onglet.key;\n      if (onglet.icon) btn.appendChild(spanIcone(doc, options, onglet.icon, 20));\n      btn.appendChild(h(doc, \"span\", \"omc-onglet-label\", onglet.label));\n      const b = badge(doc, onglet.badge);\n      if (b) btn.appendChild(b);\n      btn.addEventListener(\"click\", () => {\n        if (options.onChange) options.onChange(onglet.key);\n      });\n      nav.appendChild(btn);\n    }\n    return nav;\n  }\n\n  /*\n   * Rangee utilitaire bottom 92 : a gauche le groupe filtres,\n   * a droite la pilule Git et X fusionnes, inchangee. Deux\n   * formes a gauche. Forme historique : bouton Filtres avec\n   * badge familles actives, fleche de reinitialisation a cote.\n   * Mode combo opt-in (filtres.combo), patron explorateur :\n   * pilule unique verre padding 3 rayon 999, cellules 44 par\n   * 40 filets 1 px, icones 19. Cellule 1 curseurs exacts,\n   * badge familles actives masque a zero. Cellule 2 icone du\n   * domaine non cliquable, pastille compte resultant toujours\n   * visible, zero compris. Cellule 3 fleche reinitialisation\n   * arc explorateur, desactivee opacite 0,48 si rien a\n   * reinitialiser. Cellule extra optionnelle (filtres.extra\n   * {icone, ariaLabel, actif, onClick}), par exemple bascule\n   * grille et liste, sans pousser la pilule Git et X.\n   * options.filtres {combo, ouvert, badge, compteResultant,\n   * iconeDomaine, resetActif, onToggle, onReset, extra},\n   * options.git {onClick, label}, options.fermer {onClick,\n   * label}. Une vue sans filtres passe filtres: null, la\n   * pilule Git et X reste a droite.\n   */\n  function filetPilule(doc) {\n    const sep = h(doc, \"span\", \"omc-pilule-separateur\");\n    sep.setAttribute(\"aria-hidden\", \"true\");\n    return sep;\n  }\n\n  function rangeeUtilitaire(options) {\n    const doc = docDe(options);\n    const labels = options.labels || {};\n    const rangee = h(doc, \"div\",\n      \"omc-utilitaire\" + (options.classe ? \" \" + options.classe : \"\"));\n    const gauche = h(doc, \"div\", \"omc-utilitaire-gauche\");\n    if (options.filtres && options.filtres.combo) {\n      const f = options.filtres;\n      const combo = h(doc, \"div\", \"omc-pilule-verre omc-combo\");\n      combo.setAttribute(\"role\", \"group\");\n      combo.setAttribute(\"aria-label\",\n        labels.groupeCombo || labels.filtres || \"Filtres\");\n      const curseurs = bouton(doc, options, {\n        classe: \"omc-combo-cellule omc-btn-curseurs\" +\n          (f.ouvert ? \" actif\" : \"\"),\n        icone: \"curseurs\",\n        tailleIcone: 19,\n        ariaLabel: labels.filtres || \"Filtres\",\n        titre: labels.filtres || \"Filtres\",\n        onClick: f.onToggle,\n      });\n      curseurs.setAttribute(\"aria-expanded\", f.ouvert ? \"true\" : \"false\");\n      const b = badge(doc, f.badge);\n      if (b) curseurs.appendChild(b);\n      combo.appendChild(curseurs);\n      combo.appendChild(filetPilule(doc));\n      const centre = h(doc, \"span\",\n        \"omc-combo-cellule omc-combo-centre\");\n      centre.setAttribute(\"role\", \"img\");\n      centre.setAttribute(\"aria-label\",\n        (labels.compteResultant || \"Résultats\") + \" : \" +\n        (f.compteResultant === undefined || f.compteResultant === null\n          ? \"\" : f.compteResultant));\n      centre.appendChild(spanIcone(doc, options,\n        f.iconeDomaine || \"cartes\", 19));\n      if (f.compteResultant !== undefined &&\n          f.compteResultant !== null) {\n        centre.appendChild(h(doc, \"span\", \"omc-combo-compte\",\n          String(f.compteResultant)));\n      }\n      combo.appendChild(centre);\n      combo.appendChild(filetPilule(doc));\n      const reset = bouton(doc, options, {\n        classe: \"omc-combo-cellule omc-btn-reinit\" +\n          (f.resetActif ? \" actif\" : \"\"),\n        icone: \"reinitialiser\",\n        tailleIcone: 19,\n        ariaLabel: labels.reinitialiser || \"Réinitialiser les filtres\",\n        titre: labels.reinitialiser || \"Réinitialiser les filtres\",\n        disabled: !f.resetActif,\n        onClick: f.resetActif ? f.onReset : null,\n      });\n      combo.appendChild(reset);\n      if (f.extra) {\n        combo.appendChild(filetPilule(doc));\n        const extra = bouton(doc, options, {\n          classe: \"omc-combo-cellule omc-combo-extra\" +\n            (f.extra.actif ? \" actif\" : \"\"),\n          icone: f.extra.icone,\n          tailleIcone: 19,\n          ariaLabel: f.extra.ariaLabel || \"\",\n          titre: f.extra.ariaLabel || \"\",\n          onClick: f.extra.onClick,\n        });\n        extra.setAttribute(\"aria-pressed\",\n          f.extra.actif ? \"true\" : \"false\");\n        combo.appendChild(extra);\n      }\n      gauche.appendChild(combo);\n    } else if (options.filtres) {\n      const f = options.filtres;\n      const btn = bouton(doc, options, {\n        classe: \"omc-pilule-verre omc-btn-filtres\",\n        label: labels.filtres || \"Filtres\",\n        icone: \"filtres\",\n        onClick: f.onToggle,\n      });\n      btn.setAttribute(\"aria-expanded\", f.ouvert ? \"true\" : \"false\");\n      const b = badge(doc, f.badge);\n      if (b) btn.appendChild(b);\n      gauche.appendChild(btn);\n      if (f.onReset) {\n        const reset = bouton(doc, options, {\n          classe: \"omc-pilule-verre omc-btn-rond omc-btn-reinit\" +\n            (f.resetActif ? \" actif\" : \"\"),\n          icone: \"reinitialiser\",\n          ariaLabel: labels.reinitialiser || \"Réinitialiser les filtres\",\n          titre: labels.reinitialiser || \"Réinitialiser les filtres\",\n          onClick: f.onReset,\n        });\n        gauche.appendChild(reset);\n      }\n    }\n    rangee.appendChild(gauche);\n    if (options.git || options.fermer) {\n      const pilule = h(doc, \"div\", \"omc-pilule-verre omc-pilule-git-x\");\n      pilule.setAttribute(\"role\", \"group\");\n      pilule.setAttribute(\"aria-label\",\n        labels.groupeGitX || \"Panneau Git et fermeture\");\n      if (options.git) {\n        pilule.appendChild(bouton(doc, options, {\n          classe: \"omc-pilule-btn\",\n          icone: \"git\",\n          ariaLabel: options.git.label || \"Panneau de droite, onglet Git\",\n          titre: options.git.label || \"Panneau de droite, onglet Git\",\n          onClick: options.git.onClick,\n        }));\n      }\n      if (options.git && options.fermer) {\n        pilule.appendChild(filetPilule(doc));\n      }\n      if (options.fermer) {\n        pilule.appendChild(bouton(doc, options, {\n          classe: \"omc-pilule-btn\",\n          icone: \"x\",\n          ariaLabel: options.fermer.label || \"Fermer\",\n          titre: options.fermer.label || \"Fermer\",\n          onClick: options.fermer.onClick,\n        }));\n      }\n      rangee.appendChild(pilule);\n    }\n    return rangee;\n  }\n\n  /*\n   * Chips d'une famille ou d'un choix : multi ou unique, le\n   * composant ne connait que l'etat affiche. options : valeurs\n   * [{valeur, label, compte, actif, classe}], onToggle(valeur).\n   * Compte affiche egal compte resultant : c'est le moteur de\n   * filtres.js qui le garantit, le chip ne fait que l'afficher.\n   * Zero non actif attenue mais visible et touchable.\n   */\n  function chips(options) {\n    const doc = docDe(options);\n    const wrap = h(doc, \"div\",\n      \"omc-chips\" + (options.classe ? \" \" + options.classe : \"\"));\n    for (const entree of options.valeurs || []) {\n      const chip = h(doc, \"button\",\n        \"omc-chip\" + (entree.actif ? \" omc-chip-actif\" : \"\") +\n        (entree.compte === 0 && !entree.actif ? \" omc-chip-zero\" : \"\") +\n        (entree.classe ? \" \" + entree.classe : \"\"));\n      chip.type = \"button\";\n      chip.dataset.valeur = String(entree.valeur);\n      chip.setAttribute(\"aria-pressed\", entree.actif ? \"true\" : \"false\");\n      chip.appendChild(h(doc, \"span\", \"omc-chip-label\",\n        entree.label !== undefined ? entree.label : String(entree.valeur)));\n      if (entree.compte !== undefined && entree.compte !== null) {\n        chip.appendChild(h(doc, \"span\", \"omc-chip-compte\",\n          String(entree.compte)));\n      }\n      chip.addEventListener(\"click\", () => {\n        if (options.onToggle) options.onToggle(entree.valeur);\n      });\n      wrap.appendChild(chip);\n    }\n    return wrap;\n  }\n\n  /*\n   * Panneau filtres vers le haut : recherche en tete, compte\n   * resultant, familles de chips, pied d'actions du plugin.\n   * options : recherche {valeur, placeholder, onInput},\n   * compte (texte deja compose par le plugin), familles\n   * [{key, label, valeurs, onToggle}] en chips, ou type liste\n   * [{key, label, valeurs, videLabel, onChoix}] en grille de\n   * listes deroulantes deux colonnes comme l'explorateur,\n   * actions [{label, icone,\n   * onClick}], onFermer, labels.\n   * Le panneau reste ouvert pendant les bascules : c'est le\n   * plugin qui re-rend le corps en gardant scroll et focus,\n   * voir le patron majPanneauEtListe documente dans le README.\n   */\n  function panneauFiltres(options) {\n    const doc = docDe(options);\n    const labels = options.labels || {};\n    const panneau = h(doc, \"section\",\n      \"omc-panneau-filtres\" + (options.classe ? \" \" + options.classe : \"\"));\n    panneau.setAttribute(\"aria-label\", labels.filtres || \"Filtres\");\n    const tete = h(doc, \"div\", \"omc-panneau-tete\");\n    if (options.recherche) {\n      const wrap = h(doc, \"div\", \"omc-recherche\");\n      wrap.appendChild(spanIcone(doc, options, \"recherche\", 18));\n      const input = h(doc, \"input\", \"omc-recherche-input\");\n      input.type = \"search\";\n      input.placeholder = options.recherche.placeholder || \"\";\n      input.value = options.recherche.valeur || \"\";\n      input.setAttribute(\"aria-label\", labels.recherche || \"Recherche\");\n      input.addEventListener(\"input\", () => {\n        if (options.recherche.onInput) {\n          options.recherche.onInput(input.value);\n        }\n      });\n      wrap.appendChild(input);\n      tete.appendChild(wrap);\n    }\n    if (options.onFermer) {\n      tete.appendChild(bouton(doc, options, {\n        classe: \"omc-btn-rond omc-btn-fantome\",\n        icone: \"x\",\n        ariaLabel: labels.fermerFiltres || \"Fermer les filtres\",\n        onClick: options.onFermer,\n      }));\n    }\n    panneau.appendChild(tete);\n    const corps = h(doc, \"div\", \"omc-panneau-corps\");\n    if (options.compte) {\n      corps.appendChild(h(doc, \"div\", \"omc-panneau-compte\", options.compte));\n    }\n    const familles = options.familles || [];\n    const listes = familles.filter((f) => f.type === \"liste\");\n    const grille = listes.length\n      ? h(doc, \"div\", \"omc-filtres-grille\") : null;\n    for (const famille of familles) {\n      if (famille.type === \"liste\") {\n        // Liste deroulante par famille, grille deux colonnes,\n        // patron explorateur de lectures prouve au doigt :\n        // label au-dessus, select pleine largeur de cellule,\n        // option vide Toutes ou Tous, compte resultant dans\n        // le libelle de chaque option quand il est fourni.\n        const label = h(doc, \"label\", \"omc-filtre-liste\");\n        label.appendChild(h(doc, \"span\", \"omc-filtre-liste-label\",\n          famille.label));\n        const select = h(doc, \"select\", \"omc-filtre-select\");\n        select.dataset.famille = famille.key;\n        select.setAttribute(\"aria-label\", famille.label);\n        if (!famille.sansVide) {\n          const vide = h(doc, \"option\", \"\",\n            famille.videLabel || \"Toutes\");\n          vide.value = \"\";\n          select.appendChild(vide);\n        }\n        let actif = \"\";\n        for (const entree of famille.valeurs || []) {\n          const option = h(doc, \"option\", \"\",\n            entree.label + (entree.compte === undefined ||\n              entree.compte === null ? \"\" : \" · \" + entree.compte));\n          option.value = String(entree.valeur);\n          if (entree.actif) actif = String(entree.valeur);\n          select.appendChild(option);\n        }\n        select.value = actif;\n        select.addEventListener(\"change\", () => {\n          if (famille.onChoix) famille.onChoix(famille.key, select.value);\n          else if (famille.onToggle) {\n            famille.onToggle(famille.key, select.value);\n          }\n        });\n        label.appendChild(select);\n        if (!grille.parentNode && !grille.parent) corps.appendChild(grille);\n        grille.appendChild(label);\n        continue;\n      }\n      const section = h(doc, \"div\", \"omc-famille\");\n      section.appendChild(h(doc, \"div\", \"omc-famille-label\", famille.label));\n      section.appendChild(chips({\n        document: doc,\n        icone: options.icone,\n        valeurs: famille.valeurs,\n        onToggle: (valeur) => {\n          if (famille.onToggle) famille.onToggle(famille.key, valeur);\n        },\n      }));\n      corps.appendChild(section);\n    }\n    panneau.appendChild(corps);\n    if (options.actions && options.actions.length) {\n      const pied = h(doc, \"div\", \"omc-panneau-pied\");\n      for (const action of options.actions) {\n        pied.appendChild(bouton(doc, options, {\n          label: action.label,\n          icone: action.icone,\n          onClick: action.onClick,\n        }));\n      }\n      panneau.appendChild(pied);\n    }\n    return panneau;\n  }\n\n  /*\n   * Segmenté a pastille glissante, meme famille partout.\n   * options : choix [{key, label, badge}], actif, onChange(key),\n   * ariaLabel, role (\"group\" par defaut, \"tablist\" en fiche),\n   * gardeFocus : preventDefault sur pointerdown et mousedown\n   * pour ne jamais voler le focus au champ voisin, le click se\n   * produit quand meme. C'est le geste prouve au doigt sur le\n   * toggle du chat, a garder des qu'un champ texte est proche.\n   * Rend l'element, avec .maj(actif) pour glisser la pastille\n   * sans re-rendre.\n   */\n  function segmente(options) {\n    const doc = docDe(options);\n    const choix = options.choix || [];\n    const wrap = h(doc, \"div\",\n      \"omc-segmente\" + (options.classe ? \" \" + options.classe : \"\"));\n    wrap.setAttribute(\"role\", options.role || \"group\");\n    if (options.ariaLabel) wrap.setAttribute(\"aria-label\", options.ariaLabel);\n    wrap.style.setProperty(\"--omc-seg-n\", String(Math.max(1, choix.length)));\n    const pastilleEl = h(doc, \"span\", \"omc-segmente-pastille\");\n    pastilleEl.setAttribute(\"aria-hidden\", \"true\");\n    wrap.appendChild(pastilleEl);\n    const boutons = [];\n    function maj(actif) {\n      const index = Math.max(0, choix.findIndex((c) => c.key === actif));\n      wrap.style.setProperty(\"--omc-seg-i\", String(index));\n      wrap.dataset.actif = actif;\n      boutons.forEach((btn, i) => {\n        const estActif = choix[i].key === actif;\n        btn.classList.toggle(\"omc-segment-actif\", estActif);\n        if (options.role === \"tablist\") {\n          btn.setAttribute(\"aria-selected\", estActif ? \"true\" : \"false\");\n        } else {\n          btn.setAttribute(\"aria-pressed\", estActif ? \"true\" : \"false\");\n        }\n      });\n    }\n    for (const entree of choix) {\n      const btn = h(doc, \"button\", \"omc-segment\");\n      btn.type = \"button\";\n      if (options.role === \"tablist\") btn.setAttribute(\"role\", \"tab\");\n      btn.dataset.key = entree.key;\n      btn.appendChild(h(doc, \"span\", \"omc-segment-label\", entree.label));\n      const b = badge(doc, entree.badge);\n      if (b) btn.appendChild(b);\n      if (options.gardeFocus) gardeFocus(btn);\n      btn.addEventListener(\"click\", () => {\n        maj(entree.key);\n        if (options.onChange) options.onChange(entree.key);\n      });\n      boutons.push(btn);\n      wrap.appendChild(btn);\n    }\n    maj(options.actif !== undefined ? options.actif\n      : (choix[0] && choix[0].key));\n    wrap.maj = maj;\n    return wrap;\n  }\n\n  /*\n   * Garde anti-vol de focus : preventDefault sur pointerdown et\n   * mousedown bloque le changement de focus tout en laissant le\n   * click se produire, sans jamais appeler focus ni blur. Sans\n   * elle, le tap sur l'envoi clavier ouvert fermait juste le\n   * clavier : mousedown volait le focus, la barre descendait\n   * pendant le geste, mouseup et click tombaient sur un\n   * ancetre. A poser sur envoi, segmenté voisin d'un champ et\n   * choix d'autocomplete.\n   */\n  function gardeFocus(element) {\n    for (const type of [\"pointerdown\", \"mousedown\"]) {\n      element.addEventListener(type, (e) => { e.preventDefault(); });\n    }\n    return element;\n  }\n\n  /*\n   * Rangee liste pleine largeur, pattern onglet Livres.\n   * options : sur (petite ligne accent), titre complet, sous,\n   * meta (chaine) ou metaLignes [[segment, segment], [segment]]\n   * lignes fixes segmentees, media (element deja construit),\n   * pastilles [{label, variante}], position (texte \"3 sur 12\"),\n   * surlignee, onClick, ariaLabel. Aucun titre tronque, le\n   * texte complet passe a la ligne.\n   */\n  function rangeeListe(options) {\n    const doc = docDe(options);\n    const metaStructuree = Boolean(options.metaLignes &&\n      options.metaLignes.length);\n    const row = h(doc, \"button\",\n      \"omc-rangee\" + (options.surlignee ? \" omc-rangee-surlignee\" : \"\") +\n      (metaStructuree ? \" omc-rangee-meta-large\" : \"\") +\n      (options.position ? \" omc-rangee-avec-position\" : \"\") +\n      (options.media ? \" omc-rangee-avec-media\"\n        : \" omc-rangee-sans-media\") +\n      (options.classe ? \" \" + options.classe : \"\"));\n    row.type = \"button\";\n    if (options.ariaLabel) row.setAttribute(\"aria-label\", options.ariaLabel);\n    if (options.media) {\n      const media = h(doc, \"span\", \"omc-rangee-media\");\n      if (options.mediaLargeur) media.style.width = options.mediaLargeur;\n      if (options.mediaHauteur) media.style.height = options.mediaHauteur;\n      media.appendChild(options.media);\n      row.appendChild(media);\n    }\n    const texte = h(doc, \"span\", \"omc-rangee-texte\");\n    if (options.sur) texte.appendChild(h(doc, \"span\", \"omc-rangee-sur\", options.sur));\n    texte.appendChild(h(doc, \"span\", \"omc-rangee-titre\", options.titre || \"\"));\n    if (options.sous) {\n      texte.appendChild(h(doc, \"span\", \"omc-rangee-sous\", options.sous));\n    }\n    row.appendChild(texte);\n    if (options.metaLignes && options.metaLignes.length) {\n      // Metadonnees en segments DOM structures, lignes fixes\n      // ordonnees par le plugin : separateur toujours colle a la\n      // fin du segment precedent, jamais en debut de ligne\n      // visuelle, le defaut des captures Cartes 1er janv. 2027.\n      // Segment : chaine, ou {texte, variante}.\n      const meta = h(doc, \"span\",\n        \"omc-rangee-meta omc-rangee-meta-lignes\");\n      for (const ligneMeta of options.metaLignes) {\n        const segments = (ligneMeta || []).filter((seg) =>\n          seg && (typeof seg !== \"object\" || seg.texte));\n        if (!segments.length) continue;\n        const ligneEl = h(doc, \"span\", \"omc-rangee-meta-ligne\");\n        segments.forEach((segment, index) => {\n          const objet = typeof segment === \"object\";\n          const seg = h(doc, \"span\", \"omc-rangee-segment\" +\n            (objet && segment.variante\n              ? \" omc-rangee-segment-\" + segment.variante : \"\"));\n          seg.appendChild(h(doc, \"span\", \"omc-rangee-segment-texte\",\n            objet ? segment.texte : String(segment)));\n          if (index < segments.length - 1) {\n            const sep = h(doc, \"span\", \"omc-rangee-separateur\", \"·\");\n            sep.setAttribute(\"aria-hidden\", \"true\");\n            seg.appendChild(sep);\n          }\n          ligneEl.appendChild(seg);\n        });\n        meta.appendChild(ligneEl);\n      }\n      row.appendChild(meta);\n    } else if (options.meta) {\n      texte.appendChild(h(doc, \"span\", \"omc-rangee-meta\", options.meta));\n    }\n    if (options.pastilles && options.pastilles.length) {\n      const cote = h(doc, \"span\", \"omc-rangee-pastilles\");\n      for (const p of options.pastilles) {\n        cote.appendChild(pastille(doc, p.label, p.variante));\n      }\n      row.appendChild(cote);\n    }\n    if (options.position) {\n      row.appendChild(h(doc, \"span\", \"omc-rangee-position\",\n        options.position));\n    }\n    if (options.onClick) row.addEventListener(\"click\", options.onClick);\n    return row;\n  }\n\n  /*\n   * Carte statistiques, patron Apercu explorateur : fond carte\n   * rayon 20 padding 17, en-tete titre 15 gras accent pale et\n   * trois boutons tri ronds 31 icone 17, rangees grille nom,\n   * compte gras, moyenne derriere une barre verticale CSS,\n   * piste fine ligne 1 px, barre hauteur 4 rayon 999 largeur\n   * proportionnelle au max de la section, point terminal 8.\n   * Ligne active : nom gras et barre accent2. Animation des\n   * barres a l'entree dans le champ, IntersectionObserver\n   * seuil 0,3, durees 840 et 580 ms, delai min(index, 9) fois\n   * 42 ms, mouvement reduit respecte en CSS. Sans observateur\n   * (tests Node), barres posees tout de suite.\n   * options : titre, lignes [{valeur, label, compte,\n   * moyenneTexte, suffixe, actif, dataset, ariaLabel, onClick}],\n   * criteres (ordre touche, priorite 1 2 3 en pastille),\n   * onBasculerCritere(critere), onReinitialiserTri (bouton\n   * seulement si un critere est actif), iconeCompte (domaine,\n   * defaut livre-ferme), labelsTri {alpha, compte, moyenne,\n   * reinitialiser}, classe. Le tri lui-meme est la logique\n   * pure de filtres.js, le plugin passe les lignes triees.\n   * Le suffixe petit apres la moyenne porte le denominateur\n   * quand seul un sous-ensemble a une valeur, sans lui la\n   * moyenne trompe.\n   */\n  function carteStatistiques(options) {\n    const doc = docDe(options);\n    const labels = options.labelsTri || {};\n    const criteres = options.criteres || [];\n    const section = h(doc, \"section\",\n      \"omc-carte-stats\" + (options.classe ? \" \" + options.classe : \"\"));\n    if (options.dataset) {\n      for (const cle of Object.keys(options.dataset)) {\n        section.dataset[cle] = String(options.dataset[cle]);\n      }\n    }\n    const tete = h(doc, \"div\", \"omc-carte-stats-tete\");\n    tete.appendChild(h(doc, \"h3\", \"omc-carte-stats-titre\",\n      options.titre || \"\"));\n    const tri = h(doc, \"div\", \"omc-tri\");\n    tri.setAttribute(\"role\", \"group\");\n    tri.setAttribute(\"aria-label\", labels.groupe || \"Trier\");\n    const definitions = [\n      [\"alpha\", \"tri-alpha\", labels.alpha || \"Trier par nom\"],\n      [\"compte\", options.iconeCompte || \"livre-ferme\",\n        labels.compte || \"Trier par nombre\"],\n      [\"moyenne\", \"tri-moyenne\", labels.moyenne || \"Trier par moyenne\"],\n    ];\n    for (const [critere, icone, label] of definitions) {\n      const rang = criteres.indexOf(critere);\n      const btn = bouton(doc, options, {\n        classe: \"omc-tri-btn\" + (rang >= 0 ? \" actif\" : \"\"),\n        icone,\n        tailleIcone: 17,\n        ariaLabel: label,\n        titre: label,\n        onClick: () => {\n          if (options.onBasculerCritere) {\n            options.onBasculerCritere(critere);\n          }\n        },\n      });\n      btn.dataset.critere = critere;\n      btn.setAttribute(\"data-critere\", critere);\n      btn.setAttribute(\"aria-pressed\", rang >= 0 ? \"true\" : \"false\");\n      if (rang >= 0) {\n        btn.appendChild(h(doc, \"span\", \"omc-tri-priorite\",\n          String(rang + 1)));\n      }\n      tri.appendChild(btn);\n    }\n    if (criteres.length && options.onReinitialiserTri) {\n      const reset = bouton(doc, options, {\n        classe: \"omc-tri-btn omc-tri-reinit\",\n        icone: \"reinitialiser\",\n        tailleIcone: 15,\n        ariaLabel: labels.reinitialiser || \"Réinitialiser le tri\",\n        titre: labels.reinitialiser || \"Réinitialiser le tri\",\n        onClick: options.onReinitialiserTri,\n      });\n      tri.appendChild(reset);\n    }\n    tete.appendChild(tri);\n    section.appendChild(tete);\n    const lignes = options.lignes || [];\n    const max = lignes.reduce((m, ligne) =>\n      Math.max(m, Number(ligne.compte) || 0), 0);\n    const pistes = [];\n    lignes.forEach((ligne, index) => {\n      const row = h(doc, \"button\", \"omc-stat-rangee\" +\n        (ligne.actif ? \" omc-stat-rangee-active\" : \"\"));\n      row.type = \"button\";\n      if (ligne.dataset) {\n        for (const cle of Object.keys(ligne.dataset)) {\n          row.dataset[cle] = String(ligne.dataset[cle]);\n        }\n      }\n      row.setAttribute(\"aria-pressed\", ligne.actif ? \"true\" : \"false\");\n      if (ligne.ariaLabel) row.setAttribute(\"aria-label\", ligne.ariaLabel);\n      row.appendChild(h(doc, \"span\", \"omc-stat-nom\",\n        ligne.label === undefined ? String(ligne.valeur || \"\")\n          : String(ligne.label)));\n      row.appendChild(h(doc, \"span\", \"omc-stat-compte\",\n        String(ligne.compte)));\n      const moyenne = h(doc, \"span\", \"omc-stat-moyenne\");\n      moyenne.appendChild(h(doc, \"span\", \"omc-stat-moyenne-valeur\",\n        ligne.moyenneTexte === undefined || ligne.moyenneTexte === null\n          ? \"\" : String(ligne.moyenneTexte)));\n      if (ligne.suffixe) {\n        moyenne.appendChild(h(doc, \"span\", \"omc-stat-suffixe\",\n          String(ligne.suffixe)));\n      }\n      row.appendChild(moyenne);\n      const piste = h(doc, \"span\", \"omc-stat-piste\");\n      const largeur = max > 0\n        ? Math.max(2, Math.round(1000 * (Number(ligne.compte) || 0) / max) / 10)\n        : 2;\n      piste.style.setProperty(\"--omc-stat-largeur\", largeur + \"%\");\n      piste.style.setProperty(\"--omc-stat-delai\",\n        String(Math.min(index, 9) * 42) + \"ms\");\n      piste.appendChild(h(doc, \"span\", \"omc-stat-barre\"));\n      piste.appendChild(h(doc, \"span\", \"omc-stat-point\"));\n      row.appendChild(piste);\n      pistes.push(piste);\n      if (ligne.onClick) row.addEventListener(\"click\", ligne.onClick);\n      section.appendChild(row);\n    });\n    const win = doc && doc.defaultView;\n    if (win && typeof win.IntersectionObserver === \"function\") {\n      const observateur = new win.IntersectionObserver((entrees) => {\n        for (const entree of entrees) {\n          if (!entree.isIntersecting) continue;\n          entree.target.classList.add(\"omc-stat-visible\");\n          observateur.unobserve(entree.target);\n        }\n      }, { threshold: 0.3 });\n      for (const piste of pistes) observateur.observe(piste);\n    } else {\n      for (const piste of pistes) {\n        piste.classList.add(\"omc-stat-visible\");\n      }\n    }\n    return section;\n  }\n\n  /*\n   * Fiche fixe : tete (sur, titre complet, pastille, X),\n   * segmenté toujours visible, zone de defilement, barre\n   * d'actions au pouce optionnelle. Le contenu des segments\n   * appartient au plugin, il remplit fiche.scroll. Poser\n   * .omc-fiche-ouverte sur la racine retire le dock.\n   * options : sur, titre, pastille {label, variante}, onFermer,\n   * fermerLabel, segments (options de segmente), actions\n   * (element barre d'actions deja construit, voir barreActions).\n   */\n  function fiche(options) {\n    const doc = docDe(options);\n    const section = h(doc, \"section\",\n      \"omc-fiche\" + (options.classe ? \" \" + options.classe : \"\"));\n    section.setAttribute(\"aria-label\", options.ariaLabel || options.titre || \"\");\n    const tete = h(doc, \"header\", \"omc-fiche-tete\");\n    const titres = h(doc, \"div\", \"omc-fiche-titres\");\n    if (options.sur) titres.appendChild(h(doc, \"div\", \"omc-fiche-sur\", options.sur));\n    titres.appendChild(h(doc, \"div\", \"omc-fiche-titre\", options.titre || \"\"));\n    tete.appendChild(titres);\n    if (options.pastille) {\n      tete.appendChild(pastille(doc, options.pastille.label,\n        options.pastille.variante));\n    }\n    if (options.onFermer) {\n      tete.appendChild(bouton(doc, options, {\n        classe: \"omc-btn-rond omc-btn-fantome omc-fiche-x\",\n        icone: \"x\",\n        ariaLabel: options.fermerLabel || \"Retour à la liste\",\n        onClick: options.onFermer,\n      }));\n    }\n    section.appendChild(tete);\n    if (options.segments) {\n      section.appendChild(segmente(Object.assign(\n        { document: doc, icone: options.icone, role: \"tablist\" },\n        options.segments)));\n    }\n    const scroll = h(doc, \"div\", \"omc-fiche-scroll\");\n    section.appendChild(scroll);\n    if (options.actions) section.appendChild(options.actions);\n    section.scroll = scroll;\n    return section;\n  }\n\n  /*\n   * Barre d'actions au pouce en bas de fiche : precedent,\n   * action principale, suivant, position. options : precedent\n   * {onClick, disabled, label}, action {label, icone, classe,\n   * onClick, disabled}, suivant, position (texte).\n   */\n  function barreActions(options) {\n    const doc = docDe(options);\n    const barre = h(doc, \"div\",\n      \"omc-barre-actions\" + (options.classe ? \" \" + options.classe : \"\"));\n    if (options.precedent) {\n      barre.appendChild(bouton(doc, options, {\n        classe: \"omc-btn-nav\",\n        icone: \"precedent\",\n        ariaLabel: options.precedent.label || \"Précédent\",\n        disabled: options.precedent.disabled,\n        onClick: options.precedent.onClick,\n      }));\n    }\n    if (options.action) {\n      barre.appendChild(bouton(doc, options, {\n        classe: \"omc-btn-action\" +\n          (options.action.classe ? \" \" + options.action.classe : \"\"),\n        label: options.action.label,\n        icone: options.action.icone,\n        disabled: options.action.disabled,\n        onClick: options.action.onClick,\n      }));\n    }\n    if (options.suivant) {\n      barre.appendChild(bouton(doc, options, {\n        classe: \"omc-btn-nav\",\n        icone: \"suivant\",\n        ariaLabel: options.suivant.label || \"Suivant\",\n        disabled: options.suivant.disabled,\n        onClick: options.suivant.onClick,\n      }));\n    }\n    if (options.position) {\n      barre.appendChild(h(doc, \"span\", \"omc-position\", options.position));\n    }\n    return barre;\n  }\n\n  function entete(options) {\n    const doc = docDe(options);\n    const header = h(doc, \"header\",\n      \"omc-entete\" + (options.classe ? \" \" + options.classe : \"\"));\n    header.appendChild(h(doc, \"div\", \"omc-entete-titre\", options.titre || \"\"));\n    if (options.sous) {\n      header.appendChild(h(doc, \"div\", \"omc-entete-sous\", options.sous));\n    }\n    return header;\n  }\n\n  return {\n    dock, rangeeUtilitaire, panneauFiltres, chips, segmente,\n    rangeeListe, carteStatistiques, fiche, barreActions, entete,\n    bouton, pastille,\n    badge, gardeFocus,\n  };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : barre chat au pouce\n * en bas de fiche, le composant le plus debugue de\n * l'explorateur de lectures. Pleine largeur marges 14, fond\n * verre, segmenté de destinations ou question au-dessus du\n * champ, placeholder court sur une ligne, envoi rond.\n *\n * Gestes et semantique tranches par l’utilisateur, a ne pas changer\n * sans son mot :\n * - le segmenté et la fleche d'envoi ne volent jamais le\n *   focus (preventDefault pointerdown et mousedown), le\n *   basculement n'ouvre ni ne ferme le clavier, le premier\n *   tap sur la fleche envoie clavier ouvert ;\n * - Entrée envoie, sauf en mode citation ou elle separe le\n *   commentaire du texte cite : la fleche envoie, double\n *   Entrée a la fin envoie aussi une fois commentaire et\n *   citation presents, ou apres une ligne vide finale ;\n * - Maj+Entrée garde le saut de ligne, composition IME\n *   n'envoie jamais, autocomplete ouvert Entrée choisit la\n *   suggestion (son handler passe avant, defaultPrevented) ;\n * - brouillon conserve dans le champ si l'envoi echoue ;\n * - la barre monte au focus seulement, jamais pendant le\n *   geste tactile, en transition synchronisee avec le clavier\n *   iOS, anticipation de la hauteur apprise puis relachement\n *   du transform a mesure que le webview retrecit. En DOM\n *   direct, clavier.anticipation false : le retrecissement du\n *   viewport porte deja la barre, aucun transform, sinon le\n *   compte est double et la boite saute trop haut, video\n *   iPhone 31 dec. 2026.\n *\n * Le contenu (destinations, placeholders, question, envoi)\n * arrive en options. Depend de composants.js charge avant\n * pour le segmenté et la garde focus, repli interne sinon.\n * Copie vendoree, voir src/shared/VERSION.\n */\nconst ChatPartage = (() => {\n  function gardeFocus(element) {\n    if (typeof ComposantsPartages !== \"undefined\") {\n      return ComposantsPartages.gardeFocus(element);\n    }\n    for (const type of [\"pointerdown\", \"mousedown\"]) {\n      element.addEventListener(type, (e) => { e.preventDefault(); });\n    }\n    return element;\n  }\n\n  /*\n   * Decision Entrée, fonction pure testable.\n   * entree : {value, selectionStart, selectionEnd, mode,\n   * shiftKey, isComposing, keyCode, defaultPrevented}\n   * mode \"citation\" : Entrée separe, double Entrée a la fin\n   * envoie si au moins deux lignes pleines ou ligne vide\n   * finale. Autre mode : Entrée envoie.\n   * Rend \"envoi\", \"saut\" (laisser le saut de ligne) ou\n   * \"ignore\" (ne rien faire, un autre handler a decide).\n   */\n  function decisionEntree(entree) {\n    if (entree.shiftKey || entree.isComposing ||\n        entree.keyCode === 229 || entree.defaultPrevented) {\n      return entree.defaultPrevented ? \"ignore\" : \"saut\";\n    }\n    if (entree.mode === \"citation\") {\n      const value = String(entree.value || \"\");\n      const aLaFin = entree.selectionStart === value.length &&\n        entree.selectionEnd === value.length;\n      const lignesPleines = value.split(\"\\n\")\n        .filter((l) => l.trim()).length;\n      const doubleEntree = aLaFin && value.endsWith(\"\\n\") &&\n        (lignesPleines >= 2 || value.endsWith(\"\\n\\n\"));\n      return doubleEntree ? \"envoi\" : \"saut\";\n    }\n    return \"envoi\";\n  }\n\n  /*\n   * Levee exacte depuis la geometrie du parent, fonction pure.\n   * L'iframe sandboxee ne voit pas le clavier, seul le document\n   * parent voit le webview retrecir et transmet ses mesures.\n   * geometrie : {iframeTop, basVisible}, basBarreSansTransform\n   * en coordonnees iframe. Zero quand le webview a deja\n   * retreci, borne a 430. Null sans geometrie utilisable.\n   */\n  function calculerLevee(geometrie, basBarreSansTransform) {\n    if (!geometrie || geometrie.iframeTop === null ||\n        geometrie.iframeTop === undefined ||\n        geometrie.basVisible === null ||\n        geometrie.basVisible === undefined) {\n      return null;\n    }\n    const levee = basBarreSansTransform + geometrie.iframeTop -\n      (geometrie.basVisible - 8);\n    return Math.round(Math.max(0, Math.min(430, levee)));\n  }\n\n  /*\n   * Barre chat complete.\n   * options :\n   * - document (defaut global)\n   * - destinations [{key, label, placeholder, mode, enterkeyhint}]\n   *   segmenté affiche si au moins deux, ou question {label,\n   *   texte} a la place, ou rien\n   * - destinationInitiale\n   * - placeholder (sans destinations), disabled\n   * - onSend(texte, destinationKey) -> Promise ou valeur,\n   *   {ok, message, annulable} ou levee : brouillon conserve\n   *   si ok est faux ou si ca leve, champ vide et statut si ok\n   * - onAnnuler() pour le bouton Annuler du statut\n   * - clavier {anticipation, hauteurApprise,\n   *   onHauteurApprise(hauteur, diagnostic), onDiagnostic(\n   *   diagnostic, hauteur, appris), onFocus, onBlur} anticipation\n   *   par defaut pour l'iframe, false en DOM direct ou le\n   *   viewport retreci porte deja la barre : aucun transform\n   *   ni apprentissage, onFocus et onBlur toujours appeles, le\n   *   plugin transmet la geometrie par barre.surGeometrie(g)\n   * - labels {envoyer, annuler}\n   * Rend l'element, avec .champ, .envoyer, .statut(message,\n   * erreur, annulable), .destination(), .majDestination(key),\n   * .surGeometrie(geometrie), .detruire().\n   */\n  function createBarreChat(options) {\n    const doc = options.document ||\n      (typeof document !== \"undefined\" ? document : null);\n    const labels = options.labels || {};\n    const destinations = options.destinations || [];\n    let destination = options.destinationInitiale ||\n      (destinations[0] && destinations[0].key) || null;\n    let envoiEnCours = false;\n\n    const barre = doc.createElement(\"div\");\n    barre.className = \"omc-chat\" +\n      (options.classe ? \" \" + options.classe : \"\");\n    const statut = doc.createElement(\"p\");\n    statut.className = \"omc-chat-statut\";\n    statut.setAttribute(\"aria-live\", \"polite\");\n    barre.appendChild(statut);\n\n    let segmenteEl = null;\n    if (options.question) {\n      const q = doc.createElement(\"p\");\n      q.className = \"omc-chat-question\";\n      if (options.question.label) {\n        const label = doc.createElement(\"span\");\n        label.className = \"omc-chat-question-label\";\n        label.textContent = options.question.label;\n        q.appendChild(label);\n      }\n      q.appendChild(doc.createTextNode ?\n        doc.createTextNode(options.question.texte || \"\") :\n        Object.assign(doc.createElement(\"span\"),\n          { textContent: options.question.texte || \"\" }));\n      barre.appendChild(q);\n    } else if (destinations.length >= 2 &&\n        typeof ComposantsPartages !== \"undefined\") {\n      segmenteEl = ComposantsPartages.segmente({\n        document: doc,\n        choix: destinations.map((d) => ({ key: d.key, label: d.label })),\n        actif: destination,\n        ariaLabel: options.ariaLabelDestinations || \"Destination de l’ajout\",\n        gardeFocus: true,\n        onChange: (key) => { destination = key; majPlaceholder(); },\n      });\n      barre.appendChild(segmenteEl);\n    }\n\n    const ligne = doc.createElement(\"div\");\n    ligne.className = \"omc-chat-ligne\";\n    const champ = doc.createElement(\"textarea\");\n    champ.className = \"omc-chat-champ\";\n    champ.rows = 1;\n    champ.setAttribute(\"enterkeyhint\", \"send\");\n    const envoyer = doc.createElement(\"button\");\n    envoyer.type = \"button\";\n    envoyer.className = \"omc-chat-envoyer\";\n    envoyer.setAttribute(\"aria-label\", labels.envoyer || \"Envoyer\");\n    envoyer.disabled = true;\n    if (typeof IconesPartagees !== \"undefined\" &&\n        IconesPartagees.PATHS.envoyer) {\n      envoyer.innerHTML = IconesPartagees.svg(\"envoyer\", 18);\n    } else {\n      envoyer.textContent = \"↑\";\n    }\n    ligne.appendChild(champ);\n    ligne.appendChild(envoyer);\n    barre.appendChild(ligne);\n\n    function destinationCourante() {\n      return destinations.find((d) => d.key === destination) || null;\n    }\n    function majPlaceholder() {\n      const d = destinationCourante();\n      champ.placeholder = (d && d.placeholder) ||\n        options.placeholder || \"\";\n      champ.setAttribute(\"enterkeyhint\",\n        (d && d.enterkeyhint) ||\n        (d && d.mode === \"citation\" ? \"enter\" : \"send\"));\n      champ.setAttribute(\"aria-label\", champ.placeholder);\n    }\n    function majChamp() {\n      envoyer.disabled = envoiEnCours || !champ.value.trim() ||\n        Boolean(options.disabled);\n      if (champ.style) {\n        champ.style.height = \"auto\";\n        const hauteur = champ.scrollHeight || 0;\n        if (hauteur) {\n          champ.style.height = Math.min(hauteur, 120) + \"px\";\n        }\n      }\n    }\n    function afficherStatut(message, erreur, annulable) {\n      statut.innerHTML = \"\";\n      const texte = doc.createElement(\"span\");\n      texte.textContent = message || \"\";\n      statut.appendChild(texte);\n      statut.className = \"omc-chat-statut\" + (erreur ? \" erreur\" : \"\");\n      if (annulable && options.onAnnuler) {\n        const bouton = doc.createElement(\"button\");\n        bouton.type = \"button\";\n        bouton.className = \"omc-btn omc-btn-fantome\";\n        bouton.textContent = labels.annuler || \"Annuler\";\n        gardeFocus(bouton);\n        bouton.addEventListener(\"click\", () => options.onAnnuler());\n        statut.appendChild(bouton);\n      }\n    }\n\n    champ.addEventListener(\"input\", majChamp);\n    champ.addEventListener(\"keydown\", (e) => {\n      if (e.key !== \"Enter\") return;\n      const d = destinationCourante();\n      const decision = decisionEntree({\n        value: champ.value,\n        selectionStart: champ.selectionStart,\n        selectionEnd: champ.selectionEnd,\n        mode: d && d.mode,\n        shiftKey: e.shiftKey,\n        isComposing: e.isComposing,\n        keyCode: e.keyCode,\n        defaultPrevented: e.defaultPrevented,\n      });\n      if (decision !== \"envoi\") return;\n      e.preventDefault();\n      if (!envoyer.disabled) envoyer.click();\n    });\n\n    /* Premier tap sur la fleche, clavier ouvert : sans la\n       garde, mousedown volait le focus, la barre descendait\n       pendant le geste et le click tombait sur un ancetre. */\n    gardeFocus(envoyer);\n    envoyer.addEventListener(\"click\", async () => {\n      const texte = champ.value.trim();\n      if (!texte || envoiEnCours || !options.onSend) return;\n      envoiEnCours = true;\n      majChamp();\n      try {\n        const resultat = await options.onSend(texte, destination);\n        envoiEnCours = false;\n        if (resultat && resultat.ok === false) {\n          majChamp();\n          afficherStatut(resultat.message || \"Échec de l’envoi.\", true);\n          return;\n        }\n        champ.value = \"\";\n        majChamp();\n        majPlaceholder();\n        afficherStatut((resultat && resultat.message) || \"\",\n          false, Boolean(resultat && resultat.annulable));\n        if (champ.focus) champ.focus();\n      } catch (erreur) {\n        envoiEnCours = false;\n        majChamp();\n        afficherStatut(\n          (erreur && erreur.message) || \"Échec de l’envoi.\", true);\n      }\n    });\n\n    /* Clavier : anticipation de la hauteur apprise des le\n       focus, relachement instantane a mesure que le webview\n       retrecit, descente symetrique au blur, apprentissage a\n       700 ms. Hauteur par defaut 328, mesuree sur l'iPhone de\n       l’utilisateur le 23 dec. 2026, remplacee des qu'une mesure\n       reelle est apprise et persistee par le plugin. */\n    const clavier = options.clavier || {};\n    const anticipation = clavier.anticipation !== false;\n    const win = doc.defaultView ||\n      (typeof window !== \"undefined\" ? window : null);\n    let champActif = false;\n    let dernierEcart = -1;\n    let hauteurAmorce = 0;\n    let hauteurReference = 0;\n    let enFermeture = false;\n    let geometrieParent = null;\n    let minuteurApprentissage = null;\n    let hauteurApprise = clavier.hauteurApprise > 0\n      ? clavier.hauteurApprise : null;\n    /* Diagnostic clavier borne, explorateur bridge.js :\n       entrees horodatees depuis le focus, 40 maximum, valeurs\n       brutes iframe et parent, persiste par le plugin en\n       option. Sans lui, le prochain defaut clavier redevient\n       une hypothese. */\n    let diagnosticClavier = [];\n    let debutFocus = 0;\n    function maintenantMs() {\n      return typeof performance !== \"undefined\" && performance.now\n        ? performance.now() : Date.now();\n    }\n    function diagClavier(quoi) {\n      diagnosticClavier.push(\n        Math.round(maintenantMs() - debutFocus) + \" ms \" + quoi);\n      if (diagnosticClavier.length > 40) diagnosticClavier.shift();\n    }\n    function brutIframe() {\n      const vv = win && win.visualViewport;\n      return \"iframe innerH \" + (win ? win.innerHeight : \"?\") +\n        \" vv \" + (vv ? Math.round(vv.height) + \"/\" +\n          Math.round(vv.offsetTop) : \"absent\");\n    }\n    function brutParent() {\n      const g = geometrieParent;\n      if (!g) return \"parent absent\";\n      return \"parent innerH \" + g.innerH + \" vv \" +\n        (g.vvH === null || g.vvH === undefined ? \"absent\"\n          : Math.round(g.vvH) + \"/\" + Math.round(g.vvOffsetTop || 0)) +\n        \" iframe \" + Math.round(g.iframeTop) + \"..\" +\n        Math.round(g.iframeBottom) + \" basVisible \" +\n        Math.round(g.basVisible) + \" leveeIframe \" + g.leveeIframe;\n    }\n\n    function transformActuel() {\n      if (!win || !win.getComputedStyle) return 0;\n      const t = win.getComputedStyle(barre).transform;\n      if (!t || t === \"none\") return 0;\n      const m = t.match(/matrix\\(([^)]+)\\)/);\n      if (!m) return 0;\n      return parseFloat(m[1].split(\",\")[5]) || 0;\n    }\n    function reserveChat() {\n      if (!barre.getBoundingClientRect || !win) return 18;\n      const bas = barre.getBoundingClientRect().bottom -\n        transformActuel();\n      return Math.max(0, Math.round(win.innerHeight - bas - 8));\n    }\n    function retrecissementActuel() {\n      const h = geometrieParent && geometrieParent.iframeH !== null &&\n        geometrieParent.iframeH !== undefined\n        ? geometrieParent.iframeH\n        : (win ? win.innerHeight : null);\n      if (!hauteurReference || h === null) return 0;\n      return Math.round(Math.max(0, Math.min(430,\n        hauteurReference - h)));\n    }\n    function placerBarre(hauteur, duree) {\n      if (Math.abs(hauteur - dernierEcart) <= 1) return;\n      dernierEcart = hauteur;\n      barre.style.transitionDuration = duree || \"\";\n      barre.style.transform = hauteur !== 0\n        ? \"translateY(\" + (-hauteur) + \"px)\" : \"\";\n      if (champActif) diagClavier(\"barre vers \" + hauteur);\n    }\n    function apprendreClavier() {\n      minuteurApprentissage = null;\n      if (!champActif) return;\n      const retreci = retrecissementActuel();\n      let levee = null;\n      if (barre.getBoundingClientRect) {\n        levee = calculerLevee(geometrieParent,\n          barre.getBoundingClientRect().bottom - transformActuel());\n      }\n      if (retreci > 50) {\n        hauteurApprise = retreci;\n      } else if (levee !== null && levee > 0) {\n        hauteurApprise = levee + reserveChat();\n      }\n      diagClavier(\"mesure retrecissement \" + retreci +\n        \" levee \" + levee + \", amorce \" + hauteurAmorce +\n        \", \" + brutIframe() + \", \" + brutParent());\n      const diagnostic = diagnosticClavier.join(\"\\n\");\n      if (hauteurApprise && clavier.onHauteurApprise) {\n        clavier.onHauteurApprise(hauteurApprise, diagnostic);\n      }\n      if (clavier.onDiagnostic) {\n        clavier.onDiagnostic(diagnostic, hauteurApprise,\n          hauteurApprise !== null);\n      }\n    }\n    barre.surGeometrie = function (geometrie) {\n      geometrieParent = geometrie;\n      if (!anticipation) return;\n      const retreci = retrecissementActuel();\n      if (enFermeture) {\n        if (retreci <= 8) {\n          enFermeture = false;\n          placerBarre(0, \"0s\");\n          diagClavier(\"geometrie iframe regrossie, \" +\n            \"transform relache\");\n        }\n        return;\n      }\n      if (!champActif) return;\n      if (retreci > 8) {\n        const cible = hauteurAmorce - reserveChat() - retreci;\n        diagClavier(\"geometrie retrecissement \" + retreci +\n          \" cible \" + cible + \", \" + brutParent());\n        placerBarre(cible, \"0s\");\n        return;\n      }\n      if (barre.getBoundingClientRect) {\n        const levee = calculerLevee(geometrieParent,\n          barre.getBoundingClientRect().bottom - transformActuel());\n        diagClavier(\"geometrie levee \" + levee + \", \" +\n          brutParent());\n        if (levee !== null && levee > 0) placerBarre(levee, \".18s\");\n      }\n    };\n    champ.addEventListener(\"focus\", () => {\n      champActif = true;\n      debutFocus = maintenantMs();\n      diagnosticClavier = [];\n      if (doc.body && doc.body.classList) {\n        doc.body.classList.add(\"clavier-actif\");\n      }\n      enFermeture = false;\n      if (anticipation) {\n        hauteurReference = Math.max(win ? win.innerHeight : 0,\n          geometrieParent && geometrieParent.iframeH\n            ? geometrieParent.iframeH : 0);\n        hauteurAmorce = hauteurApprise || 328;\n        diagClavier(\"focus, amorce \" + hauteurAmorce +\n          (hauteurApprise ? \" apprise\" : \" 328 mesuree, a apprendre\") +\n          \" reference \" + hauteurReference + \", \" +\n          brutIframe() + \", \" + brutParent());\n        placerBarre(Math.max(0, hauteurAmorce - reserveChat()), \".25s\");\n        if (win && win.setTimeout) {\n          if (minuteurApprentissage) {\n            win.clearTimeout(minuteurApprentissage);\n          }\n          minuteurApprentissage = win.setTimeout(apprendreClavier, 700);\n        }\n      }\n      if (clavier.onFocus) clavier.onFocus();\n    });\n    champ.addEventListener(\"blur\", () => {\n      champActif = false;\n      if (doc.body && doc.body.classList) {\n        doc.body.classList.remove(\"clavier-actif\");\n      }\n      diagClavier(\"blur\");\n      if (anticipation) {\n        if (win && minuteurApprentissage) {\n          win.clearTimeout(minuteurApprentissage);\n          minuteurApprentissage = null;\n        }\n        enFermeture = retrecissementActuel() > 8;\n        placerBarre(enFermeture ? -hauteurAmorce : 0, \".25s\");\n        if (enFermeture && win && win.setTimeout) {\n          win.setTimeout(() => {\n            if (enFermeture) {\n              enFermeture = false;\n              placerBarre(0, \"0s\");\n            }\n          }, 900);\n        }\n      }\n      if (clavier.onBlur) clavier.onBlur();\n    });\n\n    majPlaceholder();\n    majChamp();\n    barre.champ = champ;\n    barre.envoyer = envoyer;\n    barre.statut = afficherStatut;\n    barre.destination = () => destination;\n    barre.majDestination = (key) => {\n      destination = key;\n      if (segmenteEl && segmenteEl.maj) segmenteEl.maj(key);\n      majPlaceholder();\n    };\n    barre.diagnosticClavier = () => diagnosticClavier.slice();\n    barre.detruire = function () {\n      if (doc.body && doc.body.classList) {\n        doc.body.classList.remove(\"clavier-actif\");\n      }\n      if (win && minuteurApprentissage) {\n        win.clearTimeout(minuteurApprentissage);\n      }\n      if (barre.remove) barre.remove();\n    };\n    return barre;\n  }\n\n  return { createBarreChat, decisionEntree, calculerLevee, gardeFocus };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : autocomplete de\n * wikiliens, prouve au doigt dans l'explorateur de lectures.\n * Declencheurs [[ et @ dans un champ texte, insertion du\n * wikilien exact, recherche sans accents ni casse, panneau\n * au-dessus du champ qui ne vole jamais le focus, Entrée\n * choisit quand le panneau est ouvert sans envoyer.\n *\n * Les sources appartiennent au plugin : options.suggestions()\n * rend [{type, cible, titre, detail, bonus}] lues dans ses\n * notes seulement, rien de code en dur ici. La creation d'une\n * nouvelle cible des le declencheur est optionnelle :\n * options.onCreer(nom) -> Promise<cible ou null>, le plugin\n * cree la page vide et resout les doublons accents et casse,\n * ou rend la cible existante.\n *\n * Sources par declencheur, demande Nicolas 30 dec. 2026 :\n * options.suggestionsPour(type) ou [[ et @ ont des sources\n * differentes, par exemple cartes sur [[ et icones sur @.\n * options.insertionPour(suggestion, declencheur) rend le texte\n * exact a inserer, defaut wikilien [[cible]].\n * options.onCreerPour(type, nom) et options.labelsPour(type)\n * parametrent creation et libelles par declencheur.\n * suggestion.apercuHtml, optionnel, est insere tel quel a\n * gauche, le plugin le sanitise, apercu d'icone par exemple.\n * Copie vendoree, voir src/shared/VERSION.\n */\nconst AutocompletePartage = (() => {\n  function normaliserRecherche(texte) {\n    return String(texte || \"\").toLowerCase()\n      .replace(/œ/g, \"oe\").replace(/æ/g, \"ae\")\n      .normalize(\"NFD\").replace(/[\\u0300-\\u036f]/g, \"\")\n      .replace(/[’']/g, \" \").replace(/[^a-z0-9]+/g, \" \").trim();\n  }\n\n  /*\n   * Declencheur au curseur : dernier [[ ou @ avant le curseur.\n   * Le @ exige un blanc ou une ouvrante avant lui, pour ne pas\n   * declencher dans un courriel. Requete bornee a 60, sans\n   * saut de ligne ni crochet fermant.\n   */\n  function declencheurLien(value, curseur) {\n    if (curseur === null || curseur === undefined) return null;\n    const avant = String(value || \"\").slice(0, curseur);\n    const iCrochets = avant.lastIndexOf(\"[[\");\n    const iArobase = avant.lastIndexOf(\"@\");\n    const debut = Math.max(iCrochets, iArobase);\n    if (debut < 0) return null;\n    const type = debut === iCrochets && iCrochets >= iArobase\n      ? \"[[\" : \"@\";\n    if (type === \"@\" && debut > 0 &&\n        !/[\\s(«\"“]/.test(avant.charAt(debut - 1))) return null;\n    const requete = avant.slice(debut + type.length);\n    if (requete.length > 60 || /[\\n\\]]/.test(requete)) return null;\n    if (type === \"@\" && !/^[\\p{L}\\p{N} '\\-]*$/u.test(requete)) return null;\n    return { debut, fin: curseur, type, requete };\n  }\n\n  /*\n   * Classement : exact, prefixe, debut de mot, tous les mots,\n   * bonus par suggestion (options.bonus ou s.bonus) pour\n   * favoriser un type, tri alphabetique francais a egalite,\n   * huit resultats. La cle de recherche est s.cle si fournie,\n   * sinon titre, cible et detail normalises.\n   */\n  function classerSuggestions(liste, requete, options) {\n    const q = normaliserRecherche(requete);\n    const mots = q ? q.split(\" \") : [];\n    const limite = (options && options.limite) || 8;\n    return (liste || []).map((s) => {\n      const cle = s.cle || normaliserRecherche(\n        (s.cible || \"\") + \" \" + (s.titre || \"\") + \" \" + (s.detail || \"\"));\n      let score = 0;\n      if (!q) score = 1;\n      else if (cle === q) score = 100;\n      else if (cle.indexOf(q) === 0) score = 80;\n      else if ((\" \" + cle).indexOf(\" \" + q) >= 0) score = 60;\n      else if (mots.every((m) => cle.indexOf(m) >= 0)) score = 40;\n      else return null;\n      score += s.bonus || 0;\n      return { s, score };\n    }).filter(Boolean).sort((a, b) =>\n      b.score - a.score ||\n      String(a.s.titre || \"\").localeCompare(String(b.s.titre || \"\"), \"fr\")\n    ).slice(0, limite).map((x) => x.s);\n  }\n\n  function echapper(texte) {\n    return String(texte || \"\")\n      .replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\")\n      .replace(/>/g, \"&gt;\").replace(/\"/g, \"&quot;\");\n  }\n\n  /*\n   * Installe l'autocomplete sur un champ.\n   * options : champ, conteneur (le panneau s'y accroche en\n   * absolu au-dessus), suggestions() -> liste, onCreer(nom)\n   * optionnel, labels {nouveau, creerAvecTexte(texte), detail,\n   * aria}, limite.\n   * Action de creation : des le declencheur vide elle est en\n   * tete, avec du texte et des correspondances les liens\n   * existants passent d'abord pour qu'Entrée insere le\n   * meilleur lien. Neuf lignes maximum panneau ouvert.\n   * Rend {fermer, maj, panneau} ou null si deja installe.\n   */\n  function installerAutocomplete(options) {\n    const champ = options.champ;\n    if (!champ || champ._autocompletePartage) return null;\n    champ._autocompletePartage = true;\n    const doc = champ.ownerDocument ||\n      (typeof document !== \"undefined\" ? document : null);\n    const labels = options.labels || {};\n    const panneau = doc.createElement(\"div\");\n    panneau.className = \"omc-autocomplete\";\n    panneau.setAttribute(\"role\", \"listbox\");\n    panneau.setAttribute(\"aria-label\",\n      labels.aria || \"Suggestions de liens\");\n    panneau.hidden = true;\n    options.conteneur.appendChild(panneau);\n    const etat = { declencheur: null, suggestions: [], actif: 0,\n      creationEnCours: false, message: \"\" };\n\n    function fermer() {\n      panneau.hidden = true;\n      etat.declencheur = null;\n      etat.suggestions = [];\n      etat.message = \"\";\n    }\n    function inserer(cible, d, suggestion) {\n      let insertion = options.insertionPour\n        ? String(options.insertionPour(suggestion || { cible }, d) || \"\")\n        : \"[[\" + cible + \"]]\";\n      if (!insertion) return;\n      const apres = champ.value.slice(d.fin);\n      if (!/^[\\s.,;:!?)]/.test(apres)) insertion += \" \";\n      champ.value = champ.value.slice(0, d.debut) + insertion + apres;\n      const curseur = d.debut + insertion.length;\n      fermer();\n      if (champ.focus) champ.focus();\n      if (champ.setSelectionRange) champ.setSelectionRange(curseur, curseur);\n      const win = doc.defaultView;\n      if (win && win.Event && champ.dispatchEvent) {\n        champ.dispatchEvent(new win.Event(\"input\", { bubbles: true }));\n      }\n    }\n    function labelsDe(d) {\n      return (options.labelsPour && d\n        ? options.labelsPour(d.type) : null) || labels;\n    }\n    function createurDe(d) {\n      if (options.onCreerPour) {\n        return (nom) => options.onCreerPour(d.type, nom);\n      }\n      return options.onCreer || null;\n    }\n    async function creer(nom, d) {\n      const propre = String(nom || \"\").replace(/\\s+/g, \" \").trim();\n      const createur = createurDe(d);\n      if (!propre || etat.creationEnCours || !createur) return;\n      etat.creationEnCours = true;\n      try {\n        const cible = await createur(propre);\n        etat.creationEnCours = false;\n        if (cible) {\n          inserer(typeof cible === \"string\" ? cible : cible.cible,\n            d, typeof cible === \"string\" ? null : cible);\n        } else {\n          etat.message = labelsDe(d).echecCreation ||\n            \"Création impossible.\";\n          rendre();\n        }\n      } catch (erreur) {\n        etat.creationEnCours = false;\n        etat.message = (erreur && erreur.message) ||\n          \"Création impossible.\";\n        rendre();\n      }\n    }\n    function choisir(index) {\n      const s = etat.suggestions[index];\n      const d = etat.declencheur;\n      if (!s || !d || etat.creationEnCours) return;\n      if (s.action === \"nouveau\") {\n        if (d.requete.trim()) creer(d.requete, d);\n        return;\n      }\n      inserer(s.cible, d, s);\n    }\n    function rendre() {\n      panneau.innerHTML = etat.suggestions.map((s, i) =>\n        '<button type=\"button\" role=\"option\" ' +\n        'aria-selected=\"' + (i === etat.actif) + '\" ' +\n        'class=\"omc-autocomplete-choix' +\n        (s.action ? \" omc-autocomplete-action\" : \"\") +\n        (i === etat.actif ? \" actif\" : \"\") +\n        '\" data-index=\"' + i + '\">' +\n        (s.apercuHtml\n          ? '<span class=\"omc-autocomplete-apercu\">' + s.apercuHtml +\n            \"</span>\"\n          : '<span class=\"omc-autocomplete-type\">' + echapper(s.type) +\n            \"</span>\") +\n        '<span class=\"omc-autocomplete-corps\"><strong>' +\n        echapper(s.titre) + \"</strong>\" +\n        (s.detail ? \"<small>\" + echapper(s.detail) + \"</small>\" : \"\") +\n        \"</span></button>\"\n      ).join(\"\") + (etat.message\n        ? '<p class=\"omc-autocomplete-message\" role=\"status\">' +\n          echapper(etat.message) + \"</p>\" : \"\");\n      panneau.hidden = !etat.suggestions.length && !etat.message;\n      panneau.querySelectorAll(\".omc-autocomplete-choix\")\n        .forEach((bouton) => {\n          /* Ne jamais voler le focus : le clavier reste\n             ouvert, le toucher choisit sans fermer ni rouvrir. */\n          for (const type of [\"pointerdown\", \"mousedown\"]) {\n            bouton.addEventListener(type, (e) => { e.preventDefault(); });\n          }\n          bouton.addEventListener(\"click\", () => {\n            choisir(Number(bouton.dataset.index));\n          });\n        });\n    }\n    function maj() {\n      if (etat.creationEnCours) return;\n      etat.declencheur = declencheurLien(champ.value,\n        champ.selectionStart);\n      if (!etat.declencheur) { fermer(); return; }\n      if (options.typesAutorises &&\n          !options.typesAutorises.includes(etat.declencheur.type)) {\n        fermer(); return;\n      }\n      const requete = etat.declencheur.requete;\n      const source = options.suggestionsPour\n        ? options.suggestionsPour(etat.declencheur.type)\n        : (options.suggestions ? options.suggestions() : []);\n      etat.suggestions = classerSuggestions(\n        source, requete, { limite: options.limite });\n      const labelsType = labelsDe(etat.declencheur);\n      if (createurDe(etat.declencheur) && requete.trim()) {\n        const action = {\n          type: labelsType.typeNouveau || \"Nouveau\",\n          action: \"nouveau\",\n          cible: \"\",\n          titre: labelsType.creerAvecTexte\n            ? labelsType.creerAvecTexte(requete.trim())\n            : \"Créer « \" + requete.trim() + \" »\",\n          detail: labelsType.detailNouveau || \"\",\n        };\n        if (etat.suggestions.length) etat.suggestions.push(action);\n        else etat.suggestions.unshift(action);\n        etat.suggestions = etat.suggestions.slice(0, 9);\n      }\n      etat.actif = 0;\n      rendre();\n    }\n    champ.addEventListener(\"input\", maj);\n    champ.addEventListener(\"click\", maj);\n    champ.addEventListener(\"keyup\", (e) => {\n      if ([\"ArrowLeft\", \"ArrowRight\", \"Home\", \"End\"].includes(e.key)) maj();\n    });\n    /* Installe avant le handler Entrée du chat : Entrée choisit\n       et preventDefault, le chat voit defaultPrevented et\n       n'envoie pas. */\n    champ.addEventListener(\"keydown\", (e) => {\n      if (panneau.hidden || !etat.suggestions.length) return;\n      if (e.key === \"ArrowDown\" || e.key === \"ArrowUp\") {\n        e.preventDefault();\n        etat.actif = (etat.actif +\n          (e.key === \"ArrowDown\" ? 1 : -1) +\n          etat.suggestions.length) % etat.suggestions.length;\n        rendre();\n      } else if (e.key === \"Enter\" || e.key === \"Tab\") {\n        e.preventDefault();\n        choisir(etat.actif);\n      } else if (e.key === \"Escape\") {\n        e.preventDefault();\n        fermer();\n      }\n    });\n    champ.addEventListener(\"blur\", () => {\n      const win = doc.defaultView;\n      const delai = () => { if (!etat.creationEnCours) fermer(); };\n      if (win && win.setTimeout) win.setTimeout(delai, 150);\n      else delai();\n    });\n    return { fermer, maj, panneau };\n  }\n\n  return {\n    installerAutocomplete, declencheurLien, classerSuggestions,\n    normaliserRecherche,\n  };\n})();\n\n\n/*\n * Module partage obsidian-iphone-utils : ecriture chirurgicale\n * dans les notes, garde anti-ecrasement. Deux gardes prouvees\n * dans les deux plugins, unifiees ici :\n * - instantane de section ou de champ, explorateur : la valeur\n *   relue au moment d'ecrire doit etre celle vue a l'ouverture ;\n * - empreinte SHA-256 du fichier entier, Card Maker : le\n *   fichier relu doit avoir la meme empreinte qu'a la lecture.\n * Dans les deux cas, refus propre, rien n'est ecrase, le\n * brouillon reste cote interface, pret a reessayer.\n *\n * Frontmatter edite ligne par ligne, jamais processFrontMatter\n * qui reecrit le YAML a sa facon et aplatit les types : seuls\n * les champs modifies sont reecrits, toutes les autres lignes\n * preservees octet pour octet, cle en double ou forme\n * inattendue refusee proprement. Ajout en fin de section\n * seulement, annulation du bloc exact insere seulement.\n * Aucun nom de champ ni de section de plugin code ici.\n * Copie vendoree, voir src/shared/VERSION.\n */\nconst EcriturePartagee = (() => {\n  function erreurConflit(message) {\n    const erreur = new Error(message);\n    erreur.code = \"conflit\";\n    return erreur;\n  }\n\n  /* Empreinte SHA-256 hexadecimale, crypto.subtle dans\n     Obsidian, repli Node pour les tests hors Obsidian. */\n  async function sha256Hex(texte) {\n    const data = new TextEncoder().encode(String(texte));\n    if (typeof crypto !== \"undefined\" && crypto.subtle &&\n        crypto.subtle.digest) {\n      const digest = await crypto.subtle.digest(\"SHA-256\", data);\n      return Array.from(new Uint8Array(digest))\n        .map((b) => b.toString(16).padStart(2, \"0\")).join(\"\");\n    }\n    const nodeCrypto = require(\"crypto\");\n    return nodeCrypto.createHash(\"sha256\")\n      .update(String(texte), \"utf8\").digest(\"hex\");\n  }\n\n  /*\n   * Ecriture gardee par empreinte : relire, comparer, ecrire\n   * seulement si inchange. options : lire() -> contenu ou\n   * null si absent, ecrire(contenu), baseHash ou baseContent,\n   * newContent. Rend {ok:true} ou {ok:false, raison:\n   * \"absent\" ou \"conflit\", brouillon: newContent}.\n   */\n  async function ecrireSiInchange(options) {\n    const actuel = await options.lire();\n    if (actuel === null || actuel === undefined) {\n      return { ok: false, raison: \"absent\",\n        brouillon: options.newContent };\n    }\n    const empreinteActuelle = await sha256Hex(actuel);\n    const empreinteBase = options.baseHash ||\n      (await sha256Hex(options.baseContent || \"\"));\n    if (empreinteActuelle !== empreinteBase) {\n      return { ok: false, raison: \"conflit\",\n        brouillon: options.newContent };\n    }\n    await options.ecrire(options.newContent);\n    return { ok: true };\n  }\n\n  /* ---------- Frontmatter ligne par ligne ---------- */\n\n  function decouperFrontmatter(contenu) {\n    const texte = String(contenu);\n    const finLigne = texte.includes(\"\\r\\n\") ? \"\\r\\n\" : \"\\n\";\n    const lignes = texte.split(finLigne);\n    if (!lignes.length || lignes[0].trim() !== \"---\") return null;\n    let fermeture = -1;\n    for (let i = 1; i < lignes.length; i++) {\n      if (lignes[i].trim() === \"---\" || lignes[i].trim() === \"...\") {\n        fermeture = i;\n        break;\n      }\n    }\n    if (fermeture < 0) return null;\n    return { lignes, fermeture, finLigne };\n  }\n\n  function nettoyerScalaire(valeur) {\n    let v = String(valeur).trim();\n    if (v.length >= 2 &&\n        ((v[0] === '\"' && v[v.length - 1] === '\"') ||\n         (v[0] === \"'\" && v[v.length - 1] === \"'\"))) {\n      if (v[0] === '\"') {\n        try { v = JSON.parse(v); } catch (e) { v = v.slice(1, -1); }\n      } else {\n        v = v.slice(1, -1).replace(/''/g, \"'\");\n      }\n    }\n    return v === \"\" ? null : v;\n  }\n\n  /* Champs de premier niveau : debut, fin de bloc (lignes\n     indentees et items de liste), valeur lue liste ou\n     scalaire. Null si une cle apparait en double. */\n  function champsFrontmatter(decoupe) {\n    const champs = new Map();\n    const { lignes, fermeture } = decoupe;\n    let i = 1;\n    while (i < fermeture) {\n      const m = lignes[i].match(/^([A-Za-z_][A-Za-z0-9_-]*):[ \\t]?(.*)$/);\n      if (!m) { i++; continue; }\n      const cle = m[1];\n      let fin = i + 1;\n      while (fin < fermeture &&\n          (/^[ \\t]/.test(lignes[fin]) || /^-[ \\t]/.test(lignes[fin]))) {\n        fin++;\n      }\n      const brut = m[2].trim();\n      let valeur;\n      if (brut.startsWith(\"[\") && brut.endsWith(\"]\")) {\n        valeur = brut.slice(1, -1).split(\",\")\n          .map(nettoyerScalaire).filter(Boolean);\n      } else if (brut === \"\" && fin > i + 1) {\n        valeur = [];\n        for (let j = i + 1; j < fin; j++) {\n          const item = lignes[j].match(/^[ \\t]*-[ \\t]+(.*)$/);\n          if (item) {\n            const v = nettoyerScalaire(item[1]);\n            if (v) valeur.push(v);\n          }\n        }\n        if (!valeur.length) valeur = null;\n      } else {\n        valeur = nettoyerScalaire(brut);\n      }\n      if (champs.has(cle)) return null;\n      champs.set(cle, { debut: i, fin, valeur });\n      i = fin;\n    }\n    return champs;\n  }\n\n  function scalaireYaml(valeur) {\n    const v = String(valeur);\n    if (/^[^\\s:#\\[\\]{},&*!|>'\"%@`][^:#]*$/.test(v) &&\n        !/^(true|false|null|~|yes|no|on|off)$/i.test(v) &&\n        !/^-?\\d+(\\.\\d+)?$/.test(v)) {\n      return v;\n    }\n    return JSON.stringify(v);\n  }\n\n  function lignesChamp(cle, valeur) {\n    if (Array.isArray(valeur)) {\n      if (!valeur.length) return [cle + \":\"];\n      return [cle + \":\"].concat(\n        valeur.map((v) => \"  - \" + scalaireYaml(v)));\n    }\n    if (valeur === null || valeur === undefined || valeur === \"\") {\n      return [cle + \":\"];\n    }\n    if (typeof valeur === \"number\" || typeof valeur === \"boolean\") {\n      return [cle + \": \" + valeur];\n    }\n    return [cle + \": \" + scalaireYaml(valeur)];\n  }\n\n  function valeursEgales(a, b) {\n    const na = a === undefined ? null : a;\n    const nb = b === undefined ? null : b;\n    if (Array.isArray(na) || Array.isArray(nb)) {\n      return Array.isArray(na) && Array.isArray(nb) &&\n        na.length === nb.length &&\n        na.every((v, i) => String(v) === String(nb[i]));\n    }\n    if (na === null || nb === null) return na === nb;\n    return String(na) === String(nb);\n  }\n\n  /*\n   * Applique les seuls champs demandes et modifies. Un champ\n   * absent de l'objet n'est jamais touche, envoi partiel\n   * seulement. Sans changement, contenu identique a l'octet.\n   * Leve si frontmatter illisible ou ambigu.\n   */\n  function appliquerEditionFrontmatter(contenu, champs) {\n    const decoupe = decouperFrontmatter(contenu);\n    if (!decoupe) {\n      throw new Error(\"frontmatter illisible, rien n'a été modifié.\");\n    }\n    const existants = champsFrontmatter(decoupe);\n    if (!existants) {\n      throw new Error(\"frontmatter ambigu, rien n'a été modifié.\");\n    }\n    const { lignes, fermeture, finLigne } = decoupe;\n    const remplacements = [];\n    for (const cle of Object.keys(champs || {})) {\n      const nouvelle = champs[cle] === undefined ? null : champs[cle];\n      const champ = existants.get(cle);\n      const actuelle = champ ? champ.valeur : null;\n      if (valeursEgales(actuelle, nouvelle)) continue;\n      remplacements.push({\n        debut: champ ? champ.debut : fermeture,\n        fin: champ ? champ.fin : fermeture,\n        lignes: lignesChamp(cle, nouvelle),\n      });\n    }\n    if (!remplacements.length) return String(contenu);\n    remplacements.sort((a, b) => b.debut - a.debut);\n    for (const r of remplacements) {\n      lignes.splice(r.debut, r.fin - r.debut, ...r.lignes);\n    }\n    return lignes.join(finLigne);\n  }\n\n  function valeurChamp(contenu, cle) {\n    const decoupe = decouperFrontmatter(contenu);\n    if (!decoupe) return null;\n    const existants = champsFrontmatter(decoupe);\n    if (!existants) return null;\n    const champ = existants.get(cle);\n    return champ ? champ.valeur : null;\n  }\n\n  /* Micro-edition d'un champ avec garde instantane : la\n     valeur relue doit etre celle vue a l'ouverture. */\n  function editerChampGarde(contenu, cle, valeur, instantane) {\n    const actuelle = valeurChamp(contenu, cle);\n    if (!valeursEgales(actuelle, instantane)) {\n      throw erreurConflit(\n        \"le champ a changé depuis l'ouverture, rien n'a été écrasé.\");\n    }\n    const champs = {};\n    champs[cle] = valeur;\n    return appliquerEditionFrontmatter(contenu, champs);\n  }\n\n  /* ---------- Sections du corps ---------- */\n\n  function echapperRegex(texte) {\n    return String(texte).replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\");\n  }\n\n  function sectionDansContenu(contenu, nom) {\n    const texte = String(contenu);\n    let debutCorps = 0;\n    if (texte.startsWith(\"---\")) {\n      const fin = texte.indexOf(\"\\n---\", 3);\n      if (fin >= 0) {\n        const apres = texte.indexOf(\"\\n\", fin + 1);\n        debutCorps = apres >= 0 ? apres + 1 : texte.length;\n      }\n    }\n    const corps = texte.slice(debutCorps);\n    const re = new RegExp(\n      \"^(#{1,4}[ \\\\t]+\" + echapperRegex(nom) +\n      \"[ \\\\t]*\\\\n)([\\\\s\\\\S]*?)(?=^#{1,4}[ \\\\t]+|(?![\\\\s\\\\S]))\", \"m\");\n    const m = corps.match(re);\n    if (!m) return null;\n    return {\n      debutTitre: debutCorps + m.index,\n      debutContenu: debutCorps + m.index + m[1].length,\n      fin: debutCorps + m.index + m[0].length,\n      contenu: m[2],\n    };\n  }\n\n  function contenuSection(contenu, nom) {\n    const section = sectionDansContenu(contenu, nom);\n    return section ? section.contenu.trim() : \"\";\n  }\n\n  /*\n   * Bloc d'ajout. Sans citation, texte tel quel. Avec citation,\n   * convention tranchee : une seule ligne, texte exact cite\n   * prefixe >. Deux parties separees par Entrée ou ligne vide,\n   * la premiere commentaire plain, la deuxieme texte exact\n   * cite, chaque ligne prefixee >.\n   */\n  function blocAjout(texte, citation) {\n    const propre = String(texte || \"\").replace(/\\r\\n/g, \"\\n\").trim();\n    if (!propre) {\n      const erreur = new Error(\"texte vide, rien n'a été ajouté.\");\n      erreur.code = \"texte_vide\";\n      throw erreur;\n    }\n    if (!citation) return propre;\n    const prefixer = (bloc) => bloc.split(\"\\n\")\n      .map((ligne) => ligne.trim() ? \"> \" + ligne : \">\").join(\"\\n\");\n    const paragraphes = propre.split(/\\n[ \\t]*\\n+/);\n    if (paragraphes.length >= 2) {\n      return paragraphes[0].trim() + \"\\n\" +\n        prefixer(paragraphes.slice(1).join(\"\\n\\n\").trim());\n    }\n    const lignes = propre.split(\"\\n\");\n    if (lignes.length >= 2) {\n      return lignes[0].trim() + \"\\n\" +\n        prefixer(lignes.slice(1).join(\"\\n\").trim());\n    }\n    return prefixer(propre);\n  }\n\n  /*\n   * Ajout en fin de section, garde instantane optionnelle,\n   * section absente creee a la fin. Rend {contenu, bloc,\n   * section, creee}, le bloc exact sert a l'annulation.\n   */\n  function ajouterASection(contenu, nom, texte, options) {\n    const opts = options || {};\n    if (opts.instantane !== null && opts.instantane !== undefined &&\n        contenuSection(contenu, nom) !== String(opts.instantane).trim()) {\n      throw erreurConflit(\n        \"la section a changé depuis l'ouverture, rien n'a été \" +\n        \"écrasé. Ton brouillon est conservé.\");\n    }\n    const bloc = blocAjout(texte, opts.citation);\n    const source = String(contenu);\n    const section = sectionDansContenu(source, nom);\n    if (!section) {\n      let base = source;\n      if (base && !base.endsWith(\"\\n\")) base += \"\\n\";\n      if (base && !base.endsWith(\"\\n\\n\")) base += \"\\n\";\n      return { contenu: base + \"## \" + nom + \"\\n\\n\" + bloc + \"\\n\",\n        bloc, section: nom, creee: true };\n    }\n    const avant = source.slice(0, section.fin);\n    const apres = source.slice(section.fin);\n    let separateur = \"\";\n    if (section.contenu.trim()) {\n      separateur = avant.endsWith(\"\\n\\n\") ? \"\"\n        : avant.endsWith(\"\\n\") ? \"\\n\" : \"\\n\\n\";\n    } else {\n      separateur = \"\\n\";\n    }\n    const fin = apres ? \"\\n\\n\" : \"\\n\";\n    return { contenu: avant + separateur + bloc + fin + apres,\n      bloc, section: nom, creee: false };\n  }\n\n  /* Annulation : retire le bloc exact insere, et seulement\n     lui. Modifie, en double ou introuvable, refus propre. */\n  function retirerBlocExact(contenu, nom, bloc) {\n    const source = String(contenu);\n    const section = sectionDansContenu(source, nom);\n    const cible = String(bloc || \"\");\n    if (!section || !cible) {\n      const erreur = new Error(\n        \"bloc introuvable, annulation impossible, rien n'a été changé.\");\n      erreur.code = \"bloc_modifie\";\n      throw erreur;\n    }\n    const brut = section.contenu;\n    const premier = brut.indexOf(cible);\n    if (premier < 0 || brut.indexOf(cible, premier + 1) >= 0) {\n      const erreur = new Error(\n        \"le bloc ajouté a changé depuis, annulation impossible, \" +\n        \"rien n'a été changé.\");\n      erreur.code = \"bloc_modifie\";\n      throw erreur;\n    }\n    let debut = premier;\n    let fin = premier + cible.length;\n    if (brut.slice(Math.max(0, debut - 2), debut) === \"\\n\\n\") {\n      debut -= 2;\n    } else if (brut.slice(fin, fin + 2) === \"\\n\\n\") {\n      fin += 2;\n    } else if (brut[debut - 1] === \"\\n\") {\n      debut -= 1;\n    }\n    const nouveauBrut = brut.slice(0, debut) + brut.slice(fin);\n    return source.slice(0, section.debutContenu) + nouveauBrut +\n      source.slice(section.fin);\n  }\n\n  /* Correction d'une seule section avec garde instantane. */\n  function editerSectionGardee(contenu, nom, nouveau, instantane) {\n    if (contenuSection(contenu, nom) !==\n        String(instantane || \"\").trim()) {\n      throw erreurConflit(\n        \"la section a changé depuis l'ouverture, rien n'a été \" +\n        \"écrasé. Ton brouillon est conservé, recharge la \" +\n        \"section pour réessayer.\");\n    }\n    const texte = String(contenu);\n    const section = sectionDansContenu(texte, nom);\n    const propre = String(nouveau || \"\").replace(/\\s+$/, \"\");\n    if (!section) {\n      let base = texte;\n      if (base && !base.endsWith(\"\\n\")) base += \"\\n\";\n      if (base && !base.endsWith(\"\\n\\n\")) base += \"\\n\";\n      return base + \"## \" + nom + \"\\n\\n\" +\n        (propre ? propre + \"\\n\" : \"\");\n    }\n    const apres = texte.slice(section.fin);\n    const suffixe = apres ? \"\\n\\n\" : \"\\n\";\n    return texte.slice(0, section.debutContenu) +\n      (propre ? \"\\n\" + propre + suffixe : \"\\n\") + apres;\n  }\n\n  return {\n    sha256Hex, ecrireSiInchange,\n    appliquerEditionFrontmatter, valeurChamp, editerChampGarde,\n    sectionDansContenu, contenuSection, blocAjout,\n    ajouterASection, retirerBlocExact, editerSectionGardee,\n  };\n})();\n\n\nconst Core = (() => {\n/*\n * Card Maker, moteur de rendu autonome.\n *\n * Note .md vers manifeste de sens, arbre de boîtes sémantique en\n * millimètres (avec pixels à 300 dpi), puis SVG. La face est pure :\n * aucun statut, aucun compteur, aucun bouton, aucun libellé\n * d'interface ne doit y apparaître. L'approbation et l'édition\n * vivent hors face, dans le plugin.\n *\n * Aucune dépendance, aucun accès fichier, aucun texte de carte codé\n * en dur : tout le contenu vient de la note passée en entrée.\n *\n * Mesure du texte sans canvas : table de largeurs par caractère\n * (unités par cadratin, mesurées sur les polices de référence du\n * générateur d'impression, styles r, m, sb, b, db, i et dvb).\n * Le crénage entre paires de caractères vient d'une table mesurée\n * sur les mêmes polices, comme le générateur d'impression le fait\n * en mesurant la chaîne entière.\n * Conséquence connue : une ligne limite peut basculer d'un mot\n * par rapport au générateur d'impression. Les lignes retenues sont\n * stockées dans tree.lines et tout débordement part en warning,\n * jamais en troncature silencieuse.\n */\n\nvar PX_MM = 300.0 / 25.4;\n/* mm arrondi au pixel, comme le générateur d'impression : les\n   positions et les largeurs de colonne tombent sur les mêmes\n   pixels que l'oracle, ce qui décide les wraps limites. Les\n   boîtes mm dérivées des pixels s'écartent donc d'au plus\n   0,05 mm de la valeur nominale. */\nfunction mm(v) { return Math.round(Number(v) * PX_MM); }\nfunction pxToMm(v) { return Math.round((Number(v) / PX_MM) * 10000) / 10000; }\nfunction mmBox(x, y, w, h) {\n  return [r4(x), r4(y), r4(w), r4(h)];\n}\nfunction r4(v) { return Math.round(Number(v) * 10000) / 10000; }\nfunction pxBox(x, y, w, h) {\n  return mmBox(pxToMm(x), pxToMm(y), pxToMm(w), pxToMm(h));\n}\n\n/* Dimensions oracle à 300 dpi, arrondies au pixel. */\nvar W_COMP = Math.round(63.0 * PX_MM), H_COMP = Math.round(88.0 * PX_MM);\nvar W_EMP = Math.round(88.0 * PX_MM), H_EMP = Math.round(44.0 * PX_MM);\nvar W_TYPE = Math.round(88.0 * PX_MM), H_TYPE = Math.round(63.0 * PX_MM);\n\nvar CREAM = \"#f7ebcf\", WHITE = \"#ffffff\", INK = \"#2b2118\", BODY = \"#1f1812\";\nvar MUTED = \"#6b5f4f\", FLAVOR = \"#4f3525\", BROWN = \"#5d4634\", RED = \"#7f0000\";\nvar GREEN_D = \"#2e9e4f\", RULE = \"#d9d2bd\";\nvar GREEN_SEGMENT = \"#70ad47\";\nvar POSTIT_PINK = \"#FB9A99\", POSTIT_FOLD = \"#ef8a8a\", JIRA_GREY = \"#f4f5f7\";\n\nvar CHANTIERS = [\"Projets\", \"Offre\", \"Demande\", \"RH\", \"IT\", \"Finances\"];\nvar CHANTIER_COLORS = {\n  \"RH\": \"#FB9A99\", \"IT\": \"#CAB2D6\", \"Offre\": \"#A6CEE3\",\n  \"Projets\": \"#FDBF6F\", \"Finances\": \"#FFFF99\", \"Demande\": \"#B2DF8A\",\n  \"Neutre\": \"#FFFFFF\"\n};\nvar FORMES = [\"evenement\", \"projet\", \"departement\", \"employe\", \"type\"];\nvar CARAC_NAMES = [\"Social\", \"Environnemental\", \"Gouvernance\",\n  \"Légal\", \"Criminel\", \"Performance\"];\nvar CARAC_COLORS = {\n  \"Social\": \"#c96f4a\", \"Environnemental\": \"#4a7c59\",\n  \"Gouvernance\": \"#3d5a80\", \"Légal\": \"#7b5ea7\",\n  \"Criminel\": \"#8d0801\", \"Performance\": \"#b58900\"\n};\nvar TAILLES_MM = {\n  evenement: [63.0, 88.0], projet: [63.0, 88.0],\n  departement: [63.0, 88.0], employe: [88.0, 44.0], type: [88.0, 63.0]\n};\n\n/* ------------------------------------------------------------------ */\n/* Mesure du texte : largeurs par caractère, unités par cadratin.     */\n/* ------------------------------------------------------------------ */\nvar WIDTH_CHARS = \"0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ!\\\"#$%&'()*+,-./:;<=>?@[\\\\]^_`{|}~àâäéèêëîïôöùûüçÿæœÀÂÄÉÈÊËÎÏÔÖÙÛÜÇÆŒ«»’‘“”\\u2013≥−·•€°§‰†\\u2014º× \";\nvar WIDTHS = {\"r\": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 561, 615, 480, 615, 564, 344, 615, 618, 258, 258, 534, 258, 935, 618, 605, 615, 615, 413, 479, 361, 618, 508, 786, 529, 510, 470, 639, 650, 632, 730, 556, 519, 728, 741, 339, 273, 619, 524, 907, 760, 781, 605, 781, 622, 549, 556, 731, 600, 930, 586, 566, 572, 269, 408, 646, 572, 831, 732, 225, 300, 300, 551, 572, 268, 322, 268, 372, 268, 268, 572, 572, 572, 434, 899, 329, 372, 329, 572, 444, 281, 380, 551, 380, 572, 561, 561, 561, 564, 564, 564, 564, 258, 258, 605, 605, 618, 618, 618, 480, 510, 864, 946, 639, 639, 639, 556, 556, 556, 556, 339, 339, 781, 781, 731, 731, 731, 632, 881, 928, 509, 509, 175, 175, 359, 359, 500, 600, 600, 268, 376, 572, 428, 513, 1177, 512, 1000, 376, 572, 260], \"sb\": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 588, 626, 501, 626, 581, 371, 626, 642, 287, 287, 588, 287, 964, 642, 614, 626, 626, 439, 490, 406, 642, 546, 830, 560, 547, 481, 671, 664, 635, 736, 558, 538, 726, 756, 370, 309, 647, 550, 929, 793, 790, 619, 790, 646, 550, 570, 747, 631, 953, 636, 602, 576, 280, 448, 646, 572, 875, 743, 251, 324, 324, 547, 572, 279, 322, 279, 398, 279, 279, 572, 572, 572, 461, 898, 330, 398, 330, 572, 423, 331, 389, 551, 389, 572, 588, 588, 588, 581, 581, 581, 581, 287, 287, 614, 614, 642, 642, 642, 501, 547, 897, 966, 671, 671, 671, 558, 558, 558, 558, 370, 370, 790, 790, 747, 747, 747, 635, 925, 956, 575, 575, 201, 201, 413, 413, 500, 600, 600, 279, 376, 572, 428, 496, 1242, 514, 1000, 383, 572, 260], \"b\": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 604, 633, 514, 633, 591, 387, 633, 657, 305, 305, 620, 305, 982, 657, 619, 633, 633, 454, 497, 434, 657, 569, 856, 578, 569, 488, 690, 672, 637, 740, 560, 549, 724, 765, 389, 331, 664, 565, 943, 813, 796, 628, 796, 660, 551, 579, 756, 650, 967, 667, 624, 579, 286, 472, 646, 572, 901, 750, 266, 339, 339, 545, 572, 285, 322, 285, 413, 285, 285, 572, 572, 572, 477, 897, 331, 413, 331, 572, 411, 362, 394, 551, 394, 572, 604, 604, 604, 591, 591, 591, 591, 305, 305, 619, 619, 657, 657, 657, 514, 569, 917, 978, 690, 690, 690, 560, 560, 560, 560, 389, 389, 796, 796, 756, 756, 756, 637, 952, 973, 615, 615, 217, 217, 445, 445, 500, 600, 600, 285, 376, 572, 428, 486, 1281, 516, 1000, 388, 572, 260], \"db\": [544, 544, 544, 544, 544, 544, 544, 544, 544, 544, 577, 600, 495, 600, 568, 376, 600, 624, 296, 296, 601, 296, 931, 624, 590, 600, 600, 434, 477, 420, 624, 555, 829, 568, 554, 468, 665, 633, 604, 693, 521, 512, 688, 721, 389, 321, 635, 539, 899, 775, 749, 593, 748, 628, 529, 550, 711, 632, 943, 653, 605, 559, 272, 467, 615, 544, 869, 728, 262, 328, 328, 508, 536, 270, 301, 270, 402, 270, 270, 535, 535, 535, 461, 843, 309, 402, 309, 516, 428, 371, 389, 498, 389, 536, 577, 577, 577, 568, 568, 568, 568, 296, 296, 590, 590, 624, 624, 624, 495, 554, 871, 920, 665, 665, 665, 521, 521, 521, 521, 389, 389, 749, 749, 711, 711, 711, 604, 892, 907, 609, 609, 219, 219, 443, 443, 471, 555, 555, 285, 362, 545, 400, 463, 1234, 484, 941, 366, 534, 244], \"i\": [551, 551, 551, 551, 551, 551, 551, 551, 551, 551, 568, 579, 453, 579, 499, 318, 579, 579, 258, 258, 495, 258, 875, 579, 563, 579, 579, 398, 432, 332, 579, 467, 723, 483, 467, 445, 562, 600, 587, 667, 514, 477, 678, 680, 324, 273, 562, 478, 841, 707, 721, 567, 721, 573, 505, 501, 677, 552, 856, 527, 509, 531, 261, 392, 646, 551, 799, 673, 220, 290, 290, 551, 572, 256, 313, 256, 356, 256, 256, 572, 572, 572, 430, 848, 290, 356, 290, 572, 395, 278, 350, 551, 350, 572, 568, 568, 568, 499, 499, 499, 499, 258, 258, 563, 563, 579, 579, 579, 453, 467, 820, 866, 562, 562, 562, 514, 514, 514, 514, 324, 324, 721, 721, 677, 677, 677, 587, 824, 859, 477, 477, 174, 174, 358, 358, 480, 600, 600, 256, 376, 551, 428, 486, 1126, 470, 960, 339, 572, 260], \"m\": [572, 572, 572, 572, 572, 572, 572, 572, 572, 572, 574, 620, 490, 620, 572, 357, 620, 630, 272, 272, 559, 272, 949, 630, 609, 620, 620, 425, 484, 383, 630, 526, 807, 543, 527, 475, 654, 656, 633, 733, 557, 528, 727, 748, 354, 290, 632, 536, 918, 776, 785, 612, 785, 633, 550, 563, 738, 615, 941, 610, 583, 574, 274, 427, 646, 572, 852, 737, 237, 312, 312, 549, 572, 273, 322, 273, 384, 273, 273, 572, 572, 572, 447, 898, 330, 384, 330, 572, 434, 305, 384, 551, 384, 572, 574, 574, 574, 572, 572, 572, 572, 272, 272, 609, 609, 630, 630, 630, 490, 527, 880, 955, 654, 654, 654, 557, 557, 557, 557, 354, 354, 785, 785, 738, 738, 738, 633, 902, 941, 540, 540, 187, 187, 384, 384, 500, 600, 600, 273, 376, 572, 428, 505, 1208, 513, 1000, 380, 572, 260], \"dvb\": [696, 696, 696, 696, 696, 696, 696, 696, 696, 696, 675, 716, 593, 716, 678, 435, 716, 712, 343, 343, 665, 343, 1042, 712, 687, 716, 716, 493, 595, 478, 712, 652, 924, 645, 652, 582, 774, 762, 734, 830, 683, 683, 821, 837, 372, 372, 775, 637, 995, 837, 850, 733, 850, 770, 720, 682, 812, 774, 1103, 771, 724, 725, 456, 521, 838, 696, 1002, 872, 306, 457, 457, 523, 838, 380, 415, 380, 365, 400, 400, 838, 838, 838, 580, 1000, 457, 365, 457, 838, 500, 500, 712, 365, 712, 838, 675, 675, 675, 678, 678, 678, 678, 343, 343, 687, 687, 712, 712, 712, 593, 652, 1048, 1094, 774, 774, 774, 683, 683, 683, 683, 372, 372, 850, 850, 812, 812, 812, 734, 1085, 1167, 646, 646, 380, 380, 657, 657, 500, 838, 838, 380, 639, 696, 500, 500, 1440, 500, 1000, 564, 838, 348]};\nvar WIDTH_INDEX = {};\nfor (var wi = 0; wi < WIDTH_CHARS.length; wi++) {\n  WIDTH_INDEX[WIDTH_CHARS[wi]] = wi;\n}\n/* Crenage par paires, unites par cadratin, groupe par valeur :\n   chaque chaine est une suite de paires de caracteres. Table du\n   style r pour les styles Noto, table dvb pour DejaVu. Mesure sur\n   les polices de reference, comme les largeurs ci-dessus. */\nvar KERN_GROUPED = {\"r\": {\"-160\": \"r,r.\", \"-130\": \"P,P.\", \"-80\": \"\\\"Æ'ÆL\\\"L'L’L”TaTâTäTæY«»Y‘Æ’Æ“Æ”Æ\", \"-70\": \"\\\"A\\\"À\\\"Â\\\"Ä'A'À'Â'Ä,T.TA\\\"A'ATA’A”TATcTdTeTgToTqTÀTÂTÄTàTçTèTéTêTëTôTöTœÀ\\\"À'ÀTÀ’À”Â\\\"Â'ÂTÂ’Â”Ä\\\"Ä'ÄTÄ’Ä”‘A‘À‘Â‘Ä’A’À’Â’Ä“A“À“Â“Ä”A”À”Â”Ä\", \"-60\": \"\\\"c\\\"d\\\"e\\\"o\\\"q\\\"à\\\"ç\\\"è\\\"é\\\"ê\\\"ë\\\"ô\\\"ö\\\"œ&T'c'd'e'o'q'à'ç'è'é'ê'ë'ô'ö'œ,V,W,Y.V.W.YAYF,F.T,T.TsT«Y,Y.YAYÀYÂYÄ»TÀYÂYÄY‘c‘d‘e‘o‘q‘à‘ç‘è‘é‘ê‘ë‘ô‘ö‘œ’c’d’e’o’q’à’ç’è’é’ê’ë’ô’ö’œ“c“d“e“o“q“à“ç“è“é“ê“ë“ô“ö“œ”c”d”e”o”q”à”ç”è”é”ê”ë”ô”ö”œ\", \"-50\": \",C,G,O,Q,Ç,Ô,Ö,Œ.C.G.O.Q.Ç.Ô.Ö.ŒPAPÀPÂPÄTmTnTpTrTuTùTûTüV,V.W,W.YaYcYdYeYgYoYqYàYâYäYæYçYèYéYêYëYôYöYœ\", \"-40\": \"\\\"a\\\"â\\\"ä\\\"æ'a'â'ä'æ-TAVAWD,D.O,O.Q,Q.T-TzT\\u2013T\\u2014VAVÀVÂVÄWAWÀWÂWÄYsv,v.w,w.y,y.ÀVÀWÂVÂWÄVÄWÔ,Ô.Ö,Ö.ÿ,ÿ.\\u2013T\\u2014T‘a‘â‘ä‘æ’a’â’ä’æ“a“â“ä“æ”a”â”ä”æ\", \"-30\": \"\\\"g\\\"m\\\"n\\\"p\\\"r\\\"s\\\"u\\\"ù\\\"û\\\"ü&Y'g'm'n'p'r's'u'ù'û'üDTLYOTPÆQTT»V«W«Y&YmYnYpYrYuY»YùYûYü«T«Y»V»WÔTÖT‘g‘m‘n‘p‘r‘s‘u‘ù‘û‘ü’g’m’n’p’r’s’u’ù’û’ü“g“m“n“p“r“s“u“ù“û“ü”g”m”n”p”r”s”u”ù”û”ü\", \"-20\": \"&V&W,U,Ù,Û,Ü.U.Ù.Û.ÜACAGAOAQAÇAÔAÖAŒCCCGCOCQC«CÇCÔCÖCŒDADXDÀDÂDÄFAFÀFÂFÄKCKGKOKQK«KÇKÔKÖKŒLCLGLOLQLTLVLWLÇLÔLÖLŒOAOXOÀOÂOÄPXP«QAQXQÀQÂQÄT&TCTGTOTQTvTwTxTyTÇTÔTÖTÿTŒU,U.VaVcVdVeVoVqVàVâVäVæVçVèVéVêVëVôVöVœWaWcWdWeWoWqWàWâWäWæWçWèWéWêWëWôWöWœXCXGXOXQX«XÇXÔXÖXŒYCYGYOYQYzYÇYÔYÖYŒZ«bvbwbxbybÿevewexeyeÿf,f.ovowoxoyoÿpvpwpxpypÿrarcrdrerorqràrârärærçrèrérêrërôrörœxcxdxexoxqxàxçxèxéxêxëxôxöxœ»XÀCÀGÀOÀQÀÇÀÔÀÖÀŒÂCÂGÂOÂQÂÇÂÔÂÖÂŒÄCÄGÄOÄQÄÇÄÔÄÖÄŒÇCÇGÇOÇQÇ«ÇÇÇÔÇÖÇŒÔAÔXÔÀÔÂÔÄÖAÖXÖÀÖÂÖÄÙ,Ù.Û,Û.Ü,Ü.ævæwæxæyæÿèvèwèxèyèÿévéwéxéyéÿêvêwêxêyêÿëvëwëxëyëÿôvôwôxôyôÿövöwöxöyöÿœvœwœxœyœÿ\", \"-10\": \"B,B.DVDWDYDZLULÙLÛLÜOVOWOYOZP&PZQVQWQYQZR«UAUÀUÂUÄVCVGVOVQVgVmVnVpVrVsVuV»VÇVÔVÖVùVûVüVŒWCWGWOWQWgWmWnWpWrWsWuW»WÇWÔWÖWùWûWüWŒZCZGZOZQZÇZÔZÖZŒa\\\"a'a’a”b\\\"b'bzb’b”e\\\"e'eze’e”h\\\"h'h’h”m\\\"m'm’m”n\\\"n'n’n”o\\\"o'ozo’o”p\\\"p'pzp’p”rg«V«WÔVÔWÔYÔZÖVÖWÖYÖZÙAÙÀÙÂÙÄÛAÛÀÛÂÛÄÜAÜÀÜÂÜÄà\\\"à'à’à”â\\\"â'â’â”ä\\\"ä'ä’ä”æ\\\"æ'æzæ’æ”è\\\"è'èzè’è”é\\\"é'ézé’é”ê\\\"ê'êzê’ê”ë\\\"ë'ëzë’ë”ô\\\"ô'ôzô’ô”ö\\\"ö'özö’ö”œ\\\"œ'œzœ’œ”\", \"10\": \"\\\"Y'Y‘Y’Y“Y”Y\", \"20\": \"\\\"T\\\"V\\\"W'T'V'WF)F?F]F}T?TTV?W?Y?c\\\"c'c’c”t\\\"t't’t”v?w?y?ÿ?‘T‘V‘W’T’V’W“T“V“W”T”V”W\", \"40\": \"(j[jf)f]f}r\\\"r'r’r”v\\\"v'v’v”w\\\"w'w’w”y\\\"y'y’y”{jÿ\\\"ÿ'ÿ’ÿ”\", \"50\": \"AJÀJÂJÄJî)î]î}ï)ï]ï}\", \"60\": \"EJf\\\"f'f’f”ÆJÈJÉJÊJËJŒJ\", \"90\": \"(J[J{J\", \"95\": \"_J\"}, \"dvb\": {\"-240\": \"L”\", \"-230\": \"L’\", \"-184\": \"P,P.\", \"-166\": \"LTY,Y.\", \"-161\": \"F,\", \"-156\": \"LY\", \"-152\": \"T.\", \"-147\": \"-T-YF.T-Y-r,“Æ\", \"-143\": \"T,r.\", \"-138\": \"LV\", \"-133\": \"TcTeToTsTçTé\", \"-129\": \"TaV,V.‘Æ“A“À“Â“Ä\", \"-119\": \"TyTÿ\", \"-115\": \"FAFÀFÂFÄ‘A‘À‘Â‘Ä\", \"-110\": \"TrTuTw\", \"-104\": \"TèTêTë\", \"-96\": \"AYTæYAYÀYÂYÄÀYÂYÄY\", \"-95\": \"TùTûTü\", \"-94\": \"TôTö\", \"-92\": \"A’A”PAPÀPÂPÄYaYeYoYàYâYäYæYèYéYêYëYôYöYœy.À’À”Â’Â”Ä’Ä”ÿ.\", \"-87\": \"K-Y:Y;\", \"-82\": \"-XW,W.X-v,v.\", \"-80\": \"TàTâTä\", \"-78\": \"ATLWTATÀTÂTÄTœy,ÀTÂTÄTÿ,\", \"-73\": \"-VDYV-YuYùYûYü\", \"-68\": \"AVLyLÿVAVÀVÂVÄÀVÂVÄV\", \"-64\": \"FrKyKÿw,w.\", \"-60\": \"ff\", \"-59\": \"FaFàFâFäFæ\", \"-55\": \"BWBYF:F;FyFÿRYT:T;VaVeVoVàVâVäVæVèVéVêVëVôVöVœf,f.\", \"-50\": \"FuFùFûFüKŒ\", \"-45\": \"-WAWKCKOKÇKÔKÖRTRyRÿSSV:V;W-WAWÀWÂWÄYŒÀWÂWÄW‘J“J\", \"-41\": \"BVFeFoFèFéFêFëFôFöFœ\", \"-37\": \"fifl\", \"-36\": \"AvAyAÿLOLULÔLÖLÙLÛLÜLŒOXOYVuVùVûVüWaWeWoWàWâWäWæWèWéWêWëWôWöWœXCXOXÇXÔXÖXŒYCYOYÇYÔYÖÀvÀyÀÿÂvÂyÂÿÄvÄyÄÿÔXÔYÖXÖY\", \"-31\": \"AUAÙAÛAÜF-UAUÀUÂUÄW:W;ayaÿÀUÀÙÀÛÀÜÂUÂÙÂÛÂÜÄUÄÙÄÛÄÜÙAÙÀÙÂÙÄÛAÛÀÛÂÛÄÜAÜÀÜÂÜÄàyàÿâyâÿäyäÿ\", \"-27\": \"OAOVOÀOÂOÄPaPàPâPäPæXeXèXéXêXëkekokèkékêkëkôkökœÔAÔVÔÀÔÂÔÄÖAÖVÖÀÖÂÖÄ\", \"-22\": \"GYO,O.Ô,Ô.Ö,Ö.\", \"-18\": \"GTKUKeKoKuKÙKÛKÜKèKéKêKëKôKöKùKûKüKœP-PsVOViVÔVÖVŒWrZ-f-Æ-\", \"19\": \"A,A.A:A;CSD-F’O-PyPÿP”Q-R,R.r”À,À.À:À;Â,Â.Â:Â;Ä,Ä.Ä:Ä;ÇSÔ-Ö-‘V“Y\", \"23\": \"C-TTÇ-\", \"28\": \"P’\", \"37\": \"C’C”Ç’Ç”‘Y\", \"42\": \"f”r’\", \"69\": \"f’\"}};\nvar KERN = {};\nObject.keys(KERN_GROUPED).forEach(function (style) {\n  var table = {};\n  Object.keys(KERN_GROUPED[style]).forEach(function (val) {\n    var pairs = KERN_GROUPED[style][val];\n    for (var i = 0; i + 1 < pairs.length; i += 2) {\n      table[pairs[i] + pairs[i + 1]] = Number(val);\n    }\n  });\n  KERN[style] = table;\n});\nfunction textWidth(text, style, size) {\n  var table = WIDTHS[style] || WIDTHS.r;\n  var fallback = table[WIDTH_INDEX[\"n\"]] || 560;\n  var sum = 0;\n  var s = String(text == null ? \"\" : text);\n  for (var i = 0; i < s.length; i++) {\n    var idx = WIDTH_INDEX[s[i]];\n    sum += idx === undefined ? fallback : table[idx];\n  }\n  var kern = KERN[style] || KERN.r;\n  for (var j = 0; j + 1 < s.length; j++) {\n    sum += kern[s[j] + s[j + 1]] || 0;\n  }\n  return (sum / 1000) * size;\n}\n\n/* ------------------------------------------------------------------ */\n/* Frontmatter YAML, sous-ensemble du schéma des notes de cartes :    */\n/* scalaires, booléens, nombres, null, chaînes quotées, listes        */\n/* inline, listes bloc, objets imbriqués, listes d'objets.            */\n/* ------------------------------------------------------------------ */\nfunction splitInline(s) {\n  var out = [], cur = \"\", quote = null, depth = 0;\n  for (var i = 0; i < s.length; i++) {\n    var c = s[i];\n    if (quote) {\n      cur += c;\n      if (c === quote && s[i - 1] !== \"\\\\\") quote = null;\n    } else if (c === '\"' || c === \"'\") { quote = c; cur += c; }\n    else if (c === \"[\" || c === \"{\") { depth++; cur += c; }\n    else if (c === \"]\" || c === \"}\") { depth--; cur += c; }\n    else if (c === \",\" && depth === 0) { out.push(cur); cur = \"\"; }\n    else cur += c;\n  }\n  if (cur.trim() !== \"\" || out.length) out.push(cur);\n  return out;\n}\n\nfunction parseScalar(raw) {\n  var s = String(raw).trim();\n  if (s === \"\") return null;\n  if (s[0] === \"[\" && s[s.length - 1] === \"]\") {\n    var inner = s.slice(1, -1).trim();\n    if (!inner) return [];\n    return splitInline(inner).map(parseScalar);\n  }\n  if (s[0] === \"{\" && s[s.length - 1] === \"}\") {\n    var obj = {}, parts = splitInline(s.slice(1, -1).trim());\n    parts.forEach(function (p) {\n      var m = p.match(/^\\s*([^:]+?)\\s*:\\s*([\\s\\S]*)$/);\n      if (m) obj[unquoteKey(m[1])] = parseScalar(m[2]);\n    });\n    return obj;\n  }\n  if (s[0] === '\"' && s[s.length - 1] === '\"' && s.length >= 2) {\n    try { return JSON.parse(s); } catch (e) { return s.slice(1, -1); }\n  }\n  if (s[0] === \"'\" && s[s.length - 1] === \"'\" && s.length >= 2) {\n    return s.slice(1, -1).replace(/''/g, \"'\");\n  }\n  if (s === \"true\" || s === \"True\") return true;\n  if (s === \"false\" || s === \"False\") return false;\n  if (s === \"null\" || s === \"Null\" || s === \"~\") return null;\n  if (/^-?\\d+$/.test(s)) return parseInt(s, 10);\n  if (/^-?\\d+\\.\\d+$/.test(s)) return parseFloat(s);\n  return s;\n}\nfunction unquoteKey(k) {\n  var s = String(k).trim();\n  if ((s[0] === '\"' || s[0] === \"'\") && s[s.length - 1] === s[0]) {\n    return String(parseScalar(s));\n  }\n  return s;\n}\n\nfunction nextBlockIndent(lines, i, parentIndent) {\n  /* Une liste bloc peut vivre au même niveau que sa clé parente. */\n  var j = i;\n  while (j < lines.length && lines[j].trim() === \"\") j++;\n  if (j < lines.length && /^\\s*-($|\\s)/.test(lines[j])) {\n    return parentIndent;\n  }\n  return parentIndent + 1;\n}\n\nfunction parseYamlBlock(lines, start, indent) {\n  var i = start;\n  function skipBlank() {\n    while (i < lines.length &&\n           (lines[i].trim() === \"\" || lines[i].trim()[0] === \"#\")) i++;\n  }\n  skipBlank();\n  if (i >= lines.length) return [null, i];\n  var firstIndent = lines[i].match(/^ */)[0].length;\n  if (firstIndent < indent) return [null, i];\n  var isList = /^\\s*-\\s/.test(lines[i]) || /^\\s*-\\s*$/.test(lines[i]);\n  if (isList) {\n    var list = [];\n    while (i < lines.length) {\n      skipBlank();\n      if (i >= lines.length) break;\n      var ind = lines[i].match(/^ */)[0].length;\n      if (ind !== firstIndent || !/^\\s*-(\\s|$)/.test(lines[i])) break;\n      var rest = lines[i].slice(ind + 1).replace(/^ /, \"\");\n      var restIndent = ind + 2;\n      var kv = rest.match(/^([^:\\s][^:]*?):(\\s+([\\s\\S]*))?$/);\n      if (kv && rest[0] !== '\"' && rest[0] !== \"'\" && rest[0] !== \"[\") {\n        /* Élément objet : première clé sur la ligne du tiret. */\n        var obj = {};\n        var firstVal = kv[3] === undefined ? \"\" : kv[3];\n        i++;\n        if (firstVal.trim() === \"\") {\n          var sub = parseYamlBlock(lines, i, nextBlockIndent(lines, i, restIndent));\n          obj[unquoteKey(kv[1])] = sub[0]; i = sub[1];\n        } else {\n          obj[unquoteKey(kv[1])] = parseScalar(firstVal);\n        }\n        while (i < lines.length) {\n          skipBlank();\n          if (i >= lines.length) break;\n          var ind2 = lines[i].match(/^ */)[0].length;\n          if (ind2 < restIndent) break;\n          var m2 = lines[i].slice(ind2).match(/^([^:]+?):(\\s+([\\s\\S]*))?$/);\n          if (!m2) break;\n          i++;\n          var v2 = m2[3] === undefined ? \"\" : m2[3];\n          if (v2.trim() === \"\") {\n            var sub2 = parseYamlBlock(lines, i, nextBlockIndent(lines, i, ind2));\n            obj[unquoteKey(m2[1])] = sub2[0]; i = sub2[1];\n          } else {\n            obj[unquoteKey(m2[1])] = parseScalar(v2);\n          }\n        }\n        list.push(obj);\n      } else if (rest.trim() === \"\") {\n        i++;\n        var sub3 = parseYamlBlock(lines, i, ind + 1);\n        list.push(sub3[0]); i = sub3[1];\n      } else {\n        list.push(parseScalar(rest));\n        i++;\n      }\n    }\n    return [list, i];\n  }\n  var map = {};\n  while (i < lines.length) {\n    skipBlank();\n    if (i >= lines.length) break;\n    var ind3 = lines[i].match(/^ */)[0].length;\n    if (ind3 !== firstIndent) break;\n    var m = lines[i].slice(ind3).match(/^([^:]+?):(\\s+([\\s\\S]*))?$/);\n    if (!m) break;\n    i++;\n    var val = m[3] === undefined ? \"\" : m[3];\n    if (val.trim() === \"\") {\n      var sub4 = parseYamlBlock(lines, i, nextBlockIndent(lines, i, ind3));\n      map[unquoteKey(m[1])] = sub4[0] === null ? null : sub4[0];\n      i = sub4[1];\n    } else {\n      map[unquoteKey(m[1])] = parseScalar(val);\n    }\n  }\n  return [map, i];\n}\n\nfunction parseNote(text) {\n  var src = String(text == null ? \"\" : text).replace(/\\r\\n/g, \"\\n\");\n  if (src.indexOf(\"---\\n\") !== 0) {\n    throw new Error(\"frontmatter absent\");\n  }\n  var end = src.indexOf(\"\\n---\\n\", 4);\n  var fmText, body;\n  if (end === -1) {\n    if (src.slice(-4) === \"\\n---\") {\n      fmText = src.slice(4, -4); body = \"\";\n    } else {\n      throw new Error(\"frontmatter non fermé\");\n    }\n  } else {\n    fmText = src.slice(4, end);\n    body = src.slice(end + 5);\n  }\n  var parsed = parseYamlBlock(fmText.split(\"\\n\"), 0, 0);\n  var card = parsed[0] && typeof parsed[0] === \"object\" ? parsed[0] : {};\n  var sections = {}, current = null, buf = [];\n  body.split(\"\\n\").forEach(function (line) {\n    var m = line.match(/^##\\s+(.+?)\\s*$/);\n    if (m) {\n      if (current !== null) sections[current] = buf.join(\"\\n\").trim();\n      current = m[1]; buf = [];\n    } else if (current !== null) {\n      buf.push(line);\n    }\n  });\n  if (current !== null) sections[current] = buf.join(\"\\n\").trim();\n  card._texte = sections[\"Texte de la carte\"] || \"\";\n  card._saveur = sections[\"Saveur\"] || \"\";\n  card._sections = sections;\n  card.texte = card._texte;\n  card.saveur = card._saveur;\n  card.sections = sections;\n  return card;\n}\n\n/* ------------------------------------------------------------------ */\n/* Déblocage, questions ouvertes, manifeste de sens.                  */\n/* ------------------------------------------------------------------ */\nfunction parseDeblocage(value) {\n  var branches = [];\n  String(value == null ? \"\" : value).split(\" ou \").forEach(function (part) {\n    part = part.trim();\n    if (!part) return;\n    var m = part.match(/^(.*\\S)\\s+(\\d+)$/);\n    if (m) branches.push([m[1].trim(), parseInt(m[2], 10)]);\n  });\n  return branches;\n}\n\nfunction openQuestions(card) {\n  var raw = (card._sections || {})[\"Questions ouvertes\"] || \"\";\n  var out = [];\n  raw.split(/^###\\s+/m).slice(1).forEach(function (block) {\n    var title = block.split(\"\\n\")[0].trim();\n    if (/Statut\\s*:\\s*ouverte/.test(block)) out.push(title);\n  });\n  return out;\n}\n\nfunction buildManifest(card) {\n  var branches = parseDeblocage(card.deblocage);\n  var stats = card.stats_depart || {};\n  var presentes = {};\n  CARAC_NAMES.forEach(function (k) {\n    if (Object.prototype.hasOwnProperty.call(stats, k)) {\n      presentes[k] = stats[k];\n    }\n  });\n  var face = {\n    id: card.id == null ? null : card.id,\n    forme: card.forme == null ? null : card.forme,\n    nom: card.nom == null ? null : card.nom,\n    valeur: card.points_action == null ? null : card.points_action,\n    cout: card.cout == null ? null : card.cout,\n    choix_chantier: (card.choix_chantier || []).slice(),\n    departement_type: card.departement_type == null\n      ? null : card.departement_type,\n    projet_chemin: (card.projet_chemin || []).slice(),\n    interets: (card.interets || []).slice(),\n    traits: (card.traits || []).slice(),\n    passif: card.passif == null ? null : card.passif,\n    ovales: card.ovales == null ? null : card.ovales,\n    tag: card.tag == null ? null : card.tag,\n    persistant: !!card.persistant,\n    obligatoire: !!(card.obligatoire || card.badge_creux),\n    badge_creux: !!(card.obligatoire || card.badge_creux),\n    deblocage: String(card.deblocage == null ? \"\" : card.deblocage),\n    branches_deblocage: branches.map(function (b) { return [b[0], b[1]]; }),\n    deblocage_dans_boite: !!card.deblocage_dans_boite,\n    niveaux_ouverts: card.niveaux_ouverts || [],\n    maturation: !!card.maturation,\n    texte: card._texte || \"\",\n    saveur: card._saveur || \"\",\n    stats_presentes: presentes,\n    stats_absentes: card.forme === \"type\"\n      ? CARAC_NAMES.filter(function (k) {\n          return !Object.prototype.hasOwnProperty.call(stats, k);\n        })\n      : [],\n    porte: card.porte == null ? null : card.porte,\n    piste: card.piste == null ? null : card.piste,\n    nombre_base: card.nombre_base == null ? null : card.nombre_base,\n    condition_non_affichee: card.condition_non_affichee == null\n      ? null : card.condition_non_affichee,\n    exception_nommee: card.exception_nommee == null\n      ? null : card.exception_nommee\n  };\n  return {\n    face: face,\n    hors_face: {\n      statut: card.statut == null ? null : card.statut,\n      questions_ouvertes: openQuestions(card),\n      decisions: (card._sections || {})[\"Décisions\"] || \"\"\n    },\n    regles_face: {\n      aucun_statut: true,\n      aucun_compteur_questions: true,\n      aucun_bouton: true,\n      aucun_mot_obligatoire: true,\n      aucun_libelle_interface: true\n    }\n  };\n}\n\n/* ------------------------------------------------------------------ */\n/* Texte riche : jetons [logo X], [icône éclair], [picto employé],    */\n/* [barre horizontale], glyphes spéciaux.                             */\n/* ------------------------------------------------------------------ */\nvar SPECIAL_GLYPHS = \"≥−\";\nfunction richParas(text) {\n  var paras = [];\n  String(text || \"\").split(\"\\n\").forEach(function (para) {\n    if (para.trim() === \"[barre horizontale]\") { paras.push(\"BARRE\"); return; }\n    if (!para.trim()) { paras.push([]); return; }\n    var s = para\n      .replace(/\\[icône éclair\\]/g, \" \\u0001E\\u0001 \")\n      .replace(/\\[picto employé\\]/g, \" \\u0001P\\u0001 \")\n      .replace(/\\[logo ([^\\]]+)\\]/g, \" \\u0001L:$1\\u0001 \")\n      // Jeton generique du @ icones, 30 dec. 2026 : [icône Nom]\n      // se rend comme un logo nomme, assets ou repli generique.\n      // Alias structurels : sablier et passifs retrouvent leur\n      // vraie cle moteur au lieu d'un logo inconnu.\n      .replace(/\\[icône sablier\\]/gi, \" \\u0001S\\u0001 \")\n      .replace(/\\[icône passif (ap|ep|activer|bureau)\\]/gi,\n        \" \\u0001PA:$1\\u0001 \")\n      .replace(/\\[icône ([^\\]]+)\\]/g, \" \\u0001L:$1\\u0001 \");\n    var toks = [];\n    s.split(/\\s+/).filter(Boolean).forEach(function (w) {\n      if (w[0] === \"\\u0001\" && w[w.length - 1] === \"\\u0001\") {\n        var inner = w.slice(1, -1);\n        if (inner === \"E\") toks.push([\"eclair\", null]);\n        else if (inner === \"P\") toks.push([\"employe\", null]);\n        else if (inner === \"S\") toks.push([\"sablier\", null]);\n        else if (inner.indexOf(\"PA:\") === 0) {\n          toks.push([\"passif\", inner.slice(3).toLowerCase()]);\n        }\n        else if (inner.indexOf(\"L:\") === 0) toks.push([\"logo\", inner.slice(2)]);\n        return;\n      }\n      var buf = \"\";\n      for (var i = 0; i < w.length; i++) {\n        if (SPECIAL_GLYPHS.indexOf(w[i]) !== -1) {\n          if (buf) { toks.push([\"txt\", buf]); buf = \"\"; }\n          toks.push([\"glyph\", w[i]]);\n        } else buf += w[i];\n      }\n      if (buf) toks.push([\"txt\", buf]);\n    });\n    var merged = [];\n    toks.forEach(function (tok) {\n      if (tok[0] === \"txt\" &&\n          [\"$.\", \"$,\", \"$;\", \"$\", \"$)\"].indexOf(tok[1]) !== -1 &&\n          merged.length && merged[merged.length - 1][0] === \"txt\") {\n        merged[merged.length - 1] =\n          [\"txt\", merged[merged.length - 1][1] + \" \" + tok[1]];\n      } else merged.push(tok);\n    });\n    paras.push(merged);\n  });\n  return paras;\n}\n\nfunction tokWidth(tok, style, size, lineH) {\n  if (tok[0] === \"txt\") return textWidth(tok[1], style, size);\n  if (tok[0] === \"glyph\") return textWidth(tok[1], \"dvb\", size);\n  return lineH;\n}\n\nfunction richLayout(paras, style, size, lineH, maxW) {\n  var spaceW = textWidth(\" \", style, size);\n  var lines = [];\n  paras.forEach(function (para) {\n    if (para === \"BARRE\") { lines.push(\"BARRE\"); return; }\n    if (!para.length) { lines.push(\"BLANK\"); return; }\n    var cur = [], cx = 0, prevIcon = false;\n    para.forEach(function (tok) {\n      var w = tokWidth(tok, style, size, lineH);\n      if (cur.length && cx + w > maxW) {\n        lines.push(cur); cur = []; cx = 0; prevIcon = false;\n      }\n      if (tok[0] === \"txt\" && /^[.,;:!?)]+$/.test(tok[1]) && prevIcon) {\n        cx -= spaceW;\n      }\n      cur.push([tok, cx]);\n      var adv = w + spaceW;\n      if (tok[0] === \"logo\" || tok[0] === \"eclair\" || tok[0] === \"employe\") {\n        adv -= 6;\n      }\n      cx += adv;\n      prevIcon = tok[0] === \"logo\" || tok[0] === \"eclair\" ||\n        tok[0] === \"employe\";\n    });\n    if (cur.length) lines.push(cur);\n  });\n  return lines;\n}\n\nfunction wrapText(text, style, size, maxW) {\n  var lines = [], cur = \"\";\n  String(text || \"\").split(/\\s+/).filter(Boolean).forEach(function (w) {\n    var t = (cur + \" \" + w).trim();\n    if (textWidth(t, style, size) <= maxW || !cur) cur = t;\n    else { lines.push(cur); cur = w; }\n  });\n  if (cur) lines.push(cur);\n  return lines;\n}\n\nfunction fitText(text, maxW, maxLines, startSize, style) {\n  var size = startSize, lines;\n  while (size > 18) {\n    lines = wrapText(text, style, size, maxW);\n    if (lines.length <= maxLines) return { size: size, lines: lines };\n    size -= 2;\n  }\n  return { size: size, lines: wrapText(text, style, size, maxW) };\n}\n\n/* ------------------------------------------------------------------ */\n/* Arbre de boîtes. Coordonnées px 300 dpi dans box_px, mm dans       */\n/* box_mm. Aucune décision de mise en page dans le SVG.               */\n/* ------------------------------------------------------------------ */\nfunction Tree(card, wPx, hPx) {\n  this.card = card;\n  this.w_px = wPx;\n  this.h_px = hPx;\n  var taille = TAILLES_MM[card.forme] || [63.0, 88.0];\n  this.w_mm = taille[0];\n  this.h_mm = taille[1];\n  this.nodes = [];\n  this.lines = {};\n  this.semantic_boxes = {};\n  this.warnings = [];\n}\nTree.prototype.add = function (kind, boxPx, role, semantic, safe, extra) {\n  var node = {\n    kind: kind,\n    box_mm: pxBox(boxPx[0], boxPx[1], boxPx[2], boxPx[3]),\n    box_px: boxPx.map(function (v) { return Math.round(Number(v) * 100) / 100; }),\n    role: role,\n    semantic: !!semantic,\n    safe: safe !== false\n  };\n  if (extra) {\n    for (var k in extra) node[k] = extra[k];\n  }\n  this.nodes.push(node);\n  if (semantic) this.semantic_boxes[role] = node.box_mm;\n  return node;\n};\nTree.prototype.rect = function (box, role, fill, stroke, width, radius,\n                                semantic, safe, dash) {\n  return this.add(\"rect\", box, role, semantic, safe, {\n    fill: fill, stroke: stroke || null, stroke_width: width || 1,\n    radius: radius || 0, dash: dash || null\n  });\n};\nTree.prototype.line = function (x0, y0, x1, y1, role, stroke, width, safe) {\n  var box = [Math.min(x0, x1), Math.min(y0, y1),\n    Math.abs(x1 - x0) || width || 2, Math.abs(y1 - y0) || width || 2];\n  return this.add(\"line\", box, role, false, safe, {\n    points_px: [[x0, y0], [x1, y1]], stroke: stroke || INK,\n    stroke_width: width || 2\n  });\n};\nTree.prototype.polygon = function (points, role, fill, stroke, width,\n                                   semantic, safe) {\n  var xs = points.map(function (p) { return p[0]; });\n  var ys = points.map(function (p) { return p[1]; });\n  var box = [Math.min.apply(null, xs), Math.min.apply(null, ys),\n    Math.max.apply(null, xs) - Math.min.apply(null, xs),\n    Math.max.apply(null, ys) - Math.min.apply(null, ys)];\n  return this.add(\"polygon\", box, role, semantic, safe, {\n    points_px: points, fill: fill, stroke: stroke || null,\n    stroke_width: width || 1\n  });\n};\nTree.prototype.ellipse = function (box, role, fill, stroke, width,\n                                   semantic, safe) {\n  return this.add(\"ellipse\", box, role, semantic, safe, {\n    fill: fill, stroke: stroke || null, stroke_width: width || 1\n  });\n};\nTree.prototype.text = function (x, y, text, size, role, style, color,\n                                anchor, semantic, safe, rotate) {\n  style = style || \"r\"; color = color || INK; anchor = anchor || \"start\";\n  var w = textWidth(text, style, size);\n  var bx = anchor === \"middle\" ? x - w / 2 : anchor === \"end\" ? x - w : x;\n  return this.add(\"text\", [bx, y, w, size], role,\n    semantic !== false, safe, {\n      text: String(text == null ? \"\" : text), x_px: x, y_px: y,\n      size_px: size, style: style, color: color, anchor: anchor,\n      rotate: rotate || 0\n    });\n};\nTree.prototype.icon = function (x, y, size, role, icon, color, semantic,\n                                safe, rotate) {\n  if (icon.indexOf(\"logo:\") === 0 &&\n      CARAC_NAMES.indexOf(icon.slice(5)) === -1) {\n    this.warnings.push(\"logo inconnu : \" + icon.slice(5));\n  }\n  return this.add(\"icon\", [x, y, size, size], role,\n    semantic !== false, safe, {\n      icon: icon, color: color || null, rotate: rotate || 0\n    });\n};\nTree.prototype.richLines = function (key, text, x, y, maxW, size, lineH,\n                                     rolePrefix, style, color) {\n  style = style || \"r\"; color = color || BODY;\n  var self = this;\n  var lines = richLayout(richParas(text), style, size, lineH, maxW);\n  var plain = [];\n  lines.forEach(function (line, i) {\n    if (line === \"BARRE\" || line === \"BLANK\") { plain.push(line); return; }\n    var words = [];\n    line.forEach(function (pair) {\n      var tok = pair[0], tx = pair[1];\n      if (tokWidth(tok, style, size, lineH) > maxW) {\n        self.warnings.push(key + \" : jeton plus large que la colonne\");\n      }\n      if (tok[0] === \"txt\") {\n        words.push(tok[1]);\n        self.text(x + tx, y + i * lineH, tok[1], size,\n          rolePrefix + \"_ligne_\" + (i + 1), style, color);\n      } else if (tok[0] === \"glyph\") {\n        words.push(tok[1]);\n        self.text(x + tx, y + i * lineH, tok[1], size,\n          rolePrefix + \"_ligne_\" + (i + 1), \"dvb\", color);\n      } else if (tok[0] === \"logo\") {\n        words.push(\"[logo \" + tok[1] + \"]\");\n        self.icon(x + tx, y + i * lineH, lineH,\n          rolePrefix + \"_logo_\" + tok[1], \"logo:\" + tok[1]);\n      } else if (tok[0] === \"eclair\") {\n        words.push(\"[icône éclair]\");\n        self.icon(x + tx, y + i * lineH, lineH,\n          rolePrefix + \"_eclair\", \"eclair\");\n      } else if (tok[0] === \"employe\") {\n        words.push(\"[picto employé]\");\n        self.icon(x + tx, y + i * lineH, lineH,\n          rolePrefix + \"_employe\", \"employe\");\n      } else if (tok[0] === \"sablier\") {\n        words.push(\"[icône sablier]\");\n        self.icon(x + tx, y + i * lineH, lineH,\n          rolePrefix + \"_sablier\", \"sablier\");\n      } else if (tok[0] === \"passif\") {\n        words.push(\"[icône passif \" + tok[1] + \"]\");\n        self.icon(x + tx, y + i * lineH, lineH,\n          rolePrefix + \"_passif_\" + tok[1], \"passif:\" + tok[1]);\n      }\n    });\n    plain.push(words.join(\" \"));\n  });\n  this.lines[key] = plain;\n  return { lines: lines, endY: y + lines.length * lineH };\n};\nTree.prototype.wrapped = function (key, text, x, y, maxW, size, lineH,\n                                   rolePrefix, style, color, anchor) {\n  style = style || \"i\"; color = color || FLAVOR; anchor = anchor || \"start\";\n  var self = this;\n  var lines = text ? wrapText(text, style, size, maxW) : [];\n  lines.forEach(function (line, i) {\n    if (textWidth(line, style, size) > maxW) {\n      self.warnings.push(key + \" : ligne plus large que la colonne\");\n    }\n    var tx = anchor === \"middle\" ? x + maxW / 2 : x;\n    self.text(tx, y + i * lineH, line, size,\n      rolePrefix + \"_ligne_\" + (i + 1), style, color, anchor);\n  });\n  this.lines[key] = lines;\n  return { lines: lines, endY: y + lines.length * lineH };\n};\nTree.prototype.flavorFit = function (key, text, x, y, maxW, size, lineH,\n                                     limitY, rolePrefix) {\n  rolePrefix = rolePrefix || \"saveur\";\n  var self = this;\n  var paliers = [[size, lineH], [size - 2, lineH - 2],\n    [size - 4, lineH - 4]];\n  for (var p = 0; p < paliers.length; p++) {\n    var sz = paliers[p][0], lh = paliers[p][1];\n    var lines = text ? wrapText(text, \"i\", sz, maxW) : [];\n    if (!lines.length || y + (lines.length - 1) * lh + sz <= limitY) {\n      lines.forEach(function (line, i) {\n        self.text(x, y + i * lh, line, sz,\n          rolePrefix + \"_ligne_\" + (i + 1), \"i\", FLAVOR);\n      });\n      this.lines[key] = lines;\n      return { lines: lines, endY: y + lines.length * lh, size: sz };\n    }\n  }\n  var last = wrapText(text, \"i\", size - 4, maxW);\n  this.warnings.push(key + \" ne rentre pas au dernier palier\");\n  last.forEach(function (line, i) {\n    self.text(x, y + i * (lineH - 4), line, size - 4,\n      rolePrefix + \"_ligne_\" + (i + 1), \"i\", FLAVOR);\n  });\n  this.lines[key] = last;\n  return { lines: last, endY: y + last.length * (lineH - 4), size: size - 4 };\n};\nTree.prototype.toDict = function () {\n  return {\n    id: this.card.id == null ? null : this.card.id,\n    forme: this.card.forme,\n    taille_mm: [this.w_mm, this.h_mm],\n    taille_px: [this.w_px, this.h_px],\n    taille_px_oracle: [this.w_px, this.h_px],\n    lines: this.lines,\n    lignes: this.lines,\n    semantic_boxes: this.semantic_boxes,\n    boites_semantiques_mm: this.semantic_boxes,\n    nodes: this.nodes,\n    noeuds: this.nodes,\n    warnings: this.warnings,\n    alertes_hors_carte: this.warnings\n  };\n};\n\nfunction darken(hex, f) {\n  f = f == null ? 0.55 : f;\n  var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });\n  return \"#\" + c.map(function (v) {\n    return (\"0\" + Math.round(v * f).toString(16)).slice(-2);\n  }).join(\"\");\n}\nfunction tint(hex, f) {\n  f = f == null ? 0.62 : f;\n  var c = [1, 3, 5].map(function (i) { return parseInt(hex.substr(i, 2), 16); });\n  return \"#\" + c.map(function (v) {\n    return (\"0\" + Math.round(v + (255 - v) * f).toString(16)).slice(-2);\n  }).join(\"\");\n}\n\nfunction valueBox(tree, x, y, value, sizeMm, role) {\n  sizeMm = sizeMm || 10; role = role || \"valeur\";\n  var s = mm(sizeMm);\n  tree.rect([x, y, s, s], role + \"_boite\", WHITE, RED, 3, 8, true);\n  tree.text(x + s / 2, y + (s - 44) / 2 - 2, value, 44, role,\n    \"db\", RED, \"middle\");\n}\n\nfunction shieldPostit(tree, cx, cy, sizeMm) {\n  sizeMm = sizeMm || 8;\n  var s = mm(sizeMm), x = cx - s / 2, y = cy - s / 2;\n  var base = tree.rect([x, y, s, s], \"badge_persistant\", POSTIT_PINK,\n    BROWN, 2, 8, true, false);\n  base.shadow = { dx: 6, dy: 8, blur: 5, color: \"rgba(60,45,20,0.27)\" };\n  base.rotate = 6; base.rotate_cx = cx; base.rotate_cy = cy;\n  var f = Math.floor(s / 4);\n  var coin = tree.polygon([[x + s - f, y + s], [x + s, y + s - f],\n    [x + s, y + s]], \"badge_persistant_coin\", POSTIT_FOLD, null, 1);\n  coin.rotate = 6; coin.rotate_cx = cx; coin.rotate_cy = cy;\n  var pli = tree.line(x + s - f, y + s, x + s, y + s - f,\n    \"badge_persistant_pli\", BROWN, 2);\n  pli.rotate = 6; pli.rotate_cx = cx; pli.rotate_cy = cy;\n  var bx0 = x + 16, by0 = y + 12, bx1 = x + s - 16, by1 = y + s - 12;\n  var bxc = (bx0 + bx1) / 2;\n  var bouclier = tree.polygon([[bx0, by0], [bx1, by0],\n    [bx1, by0 + (by1 - by0) * 0.55], [bxc, by1],\n    [bx0, by0 + (by1 - by0) * 0.55]],\n    \"badge_persistant_bouclier\", WHITE, BROWN, 3, true);\n  bouclier.rotate = 6; bouclier.rotate_cx = cx; bouclier.rotate_cy = cy;\n}\n\nfunction stamp(tree, cx, cy, tag, sizeMm) {\n  sizeMm = sizeMm || 9;\n  var s = mm(sizeMm), r = s / 2 - 4;\n  var color = CARAC_COLORS[tag] || INK;\n  var ombre = tree.ellipse([cx - r + 3, cy - r + 2, 2 * r, 2 * r],\n    \"tampon_tag_ombre\", \"none\", color, 3, true);\n  var cercle = tree.ellipse([cx - r, cy - r, 2 * r, 2 * r],\n    \"tampon_tag\", \"none\", color, 5, true);\n  cercle.dash = \"64 10 42 8 78 12 36 7 55 9\";\n  var r2 = r - 14;\n  var interieur = tree.ellipse([cx - r2, cy - r2, 2 * r2, 2 * r2],\n    \"tampon_tag_interieur\", \"none\", color, 2);\n  var logo = tree.icon(cx - r2 * 0.75, cy - r2 * 0.75, r2 * 1.5,\n    \"tag_logo\", \"logo:\" + tag);\n  [ombre, cercle, interieur, logo].forEach(function (node) {\n    node.rotate = -8; node.rotate_cx = cx; node.rotate_cy = cy;\n  });\n}\n\nfunction buildEvent(card) {\n  var t = new Tree(card, W_COMP, H_COMP);\n  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], \"fond\", CREAM,\n    null, 1, 0, false, false);\n  var inset = mm(3.175);\n  t.rect([inset, inset, W_COMP - 2 * inset, H_COMP - 2 * inset],\n    \"cadre\", \"none\", BROWN, 2, 0, false, false, \"14 8\");\n  t.rect([mm(7), mm(11), mm(13), mm(73)], \"bande_dossier\", WHITE,\n    BROWN, 2, 0, false, false);\n  var branches = parseDeblocage(card.deblocage);\n  var present = {};\n  (card.choix_chantier || []).forEach(function (c) { present[c] = true; });\n  var tabNum = {};\n  branches.forEach(function (b) {\n    if (CHANTIER_COLORS[b[0]]) tabNum[b[0]] = b[1];\n  });\n  (card.niveaux_ouverts || []).forEach(function (item) {\n    if (item && typeof item === \"object\" && !Array.isArray(item)) {\n      if (!(item.chantier in tabNum)) tabNum[item.chantier] = item.niveau;\n    } else if (Array.isArray(item) && item.length === 2) {\n      if (!(item[0] in tabNum)) tabNum[item[0]] = item[1];\n    }\n  });\n  // Badge creux = marque des obligatoires, regles 22 nov.\n  // 2026, fusion Nicolas 1er janv. 2027, lecture OU.\n  var badgeCreux = !!(card.badge_creux || card.obligatoire);\n  var tabY = mm(14);\n  CHANTIERS.forEach(function (chant) {\n    var y = tabY;\n    tabY += mm(12);\n    var num = tabNum[chant];\n    if (present[chant] || num != null) {\n      var role = \"onglet_\" + chant;\n      if (badgeCreux && num != null && !present[chant]) {\n        t.rect([0, y, mm(11), mm(10)], role, CREAM,\n          CHANTIER_COLORS[chant], 8, 6, true, false);\n        t.text(mm(11) / 2, y + (mm(10) - 56) / 2 - 6, num, 56,\n          role + \"_numero\", \"b\", darken(CHANTIER_COLORS[chant]), \"middle\");\n      } else {\n        t.rect([0, y, mm(11), mm(10)], role,\n          CHANTIER_COLORS[chant], BROWN, 2, 6, true, false);\n        if (num != null) {\n          t.text(mm(11) / 2, y + (mm(10) - 56) / 2 - 6, num, 56,\n            role + \"_numero\", \"b\", INK, \"middle\");\n        }\n      }\n    }\n  });\n  t.polygon([[mm(5), mm(11)], [mm(20), mm(14)], [mm(20), mm(11)]],\n    \"pli\", CREAM, null, 1, false, false);\n  t.line(mm(5), 0, mm(5), mm(11), \"pli_ligne_1\", \"#333333\", 2, false);\n  t.line(mm(20), mm(14), mm(5), mm(11), \"pli_ligne_2\", \"#333333\", 2, false);\n  t.line(mm(20), mm(14), mm(20), mm(88), \"pli_ligne_3\", \"#333333\", 2, false);\n  [61, 61.6, 62.3].forEach(function (rx, i) {\n    t.line(mm(rx), 0, mm(rx), mm(88), \"ligne_droite_\" + i, \"#333333\", 2, false);\n  });\n  var age = null;\n  branches.forEach(function (b) {\n    if (age === null && b[0].toLowerCase().indexOf(\"âge\") === 0) age = b[1];\n  });\n  if (age !== null) {\n    // Oracle Pillow : « Âge N » centre bas de bande, mm 81,\n    // remonte dans la rangee vide la plus basse si Finances\n    // est occupee, sinon coupe par l'onglet.\n    var occupees = {};\n    CHANTIERS.forEach(function (chant, i) {\n      if (present[chant] || tabNum[chant] != null) occupees[i] = true;\n    });\n    var derniere = CHANTIERS.length - 1;\n    var yAge = mm(81);\n    if (occupees[derniere]) {\n      var vides = CHANTIERS.map(function (c, i) { return i; })\n        .filter(function (i) { return !occupees[i]; });\n      if (vides.length) {\n        yAge = mm(14) + Math.max.apply(null, vides) * mm(12) +\n          (mm(10) - 28) / 2 - 2;\n      }\n    }\n    var txtAge = \"Âge \" + age;\n    var twAge = textWidth(txtAge, \"b\", 28);\n    t.text(mm(13.5) - twAge / 2, yAge, txtAge, 28, \"age\", \"b\", INK);\n  }\n  if (card.tag) {\n    t.text(mm(6.5), mm(3), card.points_action, 56, \"valeur\", \"db\", RED);\n    stamp(t, mm(16.5), mm(6.5), card.tag);\n  } else {\n    t.text(mm(8), mm(3.5), card.points_action, 64, \"valeur\", \"db\", RED);\n  }\n  if (card.persistant) {\n    shieldPostit(t, W_COMP - mm(7), mm(6.5), 8);\n  }\n  var maxW = W_COMP - mm(3) - mm(8) - mm(3) - mm(22);\n  var fit = fitText(card.nom, maxW, 2, 44, \"db\");\n  t.lines.titre = fit.lines;\n  var ty = mm(3.5);\n  fit.lines.forEach(function (line, i) {\n    var lw = textWidth(line, \"db\", fit.size);\n    t.text(mm(22) + (maxW - lw) / 2, ty, line, fit.size,\n      \"titre_ligne_\" + (i + 1), \"db\", INK);\n    ty += fit.size + 2;\n  });\n  var tx = mm(24), tw = W_COMP - mm(24) - mm(5);\n  var rich = t.richLines(\"texte\", card._texte || \"\", tx, mm(22), tw,\n    34, 48, \"texte\");\n  var ySav = Math.max(mm(64), rich.endY + mm(4));\n  var fl = wrapText(card._saveur || \"\", \"i\", 26, tw);\n  if (ySav + Math.max(0, fl.length - 1) * 34 + 26 > H_COMP - mm(4)) {\n    ySav = rich.endY + mm(4);\n  }\n  t.flavorFit(\"saveur\", card._saveur || \"\", tx, ySav, tw, 26, 34,\n    H_COMP - mm(4));\n  return t;\n}\n\nfunction drawSwitch(tree, x, y, w, h, color, on, role) {\n  tree.rect([x, y, w, h], role, on ? color : \"#d8d8d8\", BROWN, 2,\n    h / 2, true);\n  var knobR = h / 2 - 3;\n  var kx = on ? x + h / 2 : x + w - h / 2;\n  tree.ellipse([kx - knobR, y + h / 2 - knobR, 2 * knobR, 2 * knobR],\n    role + \"_bouton\", WHITE, BROWN, 2, true);\n}\n\nfunction buildProject(card) {\n  var t = new Tree(card, W_COMP, H_COMP);\n  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], \"fond\", CREAM,\n    null, 1, 0, false, false);\n  var panel = [mm(3), mm(3), W_COMP - mm(6), H_COMP - mm(6)];\n  var panneau = t.rect(panel, \"panneau\", WHITE, null, 1, 12, false, false);\n  panneau.shadow = { dx: 2, dy: 3, blur: 8, color: \"rgba(0,0,0,0.24)\" };\n  var colX1 = mm(22);\n  var cxCol = (mm(3) + colX1) / 2;\n  t.line(colX1, panel[1] + 6, colX1, panel[1] + panel[3] - 6,\n    \"colonne_ligne\", RULE, 2, false);\n  valueBox(t, cxCol - mm(5), mm(6), card.points_action);\n  var onSet = {};\n  (card.choix_chantier || []).forEach(function (c) { onSet[c] = true; });\n  var rowY = mm(22);\n  CHANTIERS.forEach(function (chant) {\n    var cy = rowY + mm(4);\n    t.rect([mm(5), cy - mm(2.5), mm(5), mm(5)], \"declencheur_\" + chant,\n      CHANTIER_COLORS[chant], BROWN, 2, 5, true);\n    drawSwitch(t, mm(12.5), cy - mm(2.5), mm(8), mm(5),\n      CHANTIER_COLORS[chant], !!onSet[chant], \"switch_\" + chant);\n    rowY += mm(8);\n  });\n  var x0 = mm(24), x1 = W_COMP - mm(6);\n  var fit = fitText(card.nom, x1 - x0, 2, 40, \"db\");\n  t.lines.titre = fit.lines;\n  var ty = mm(5);\n  fit.lines.forEach(function (line, i) {\n    t.text(x0, ty, line, fit.size, \"titre_ligne_\" + (i + 1), \"db\", INK);\n    ty += fit.size + 2;\n  });\n  var chemin = (card.projet_chemin || []).slice();\n  var n = chemin.length;\n  var subH = mm(7) + Math.max(0, n - 1) * mm(6.5) + mm(5) + mm(2);\n  var sub = [x0, ty + mm(4), x1 - x0, subH];\n  t.rect(sub, \"sous_taches_boite\", JIRA_GREY, RULE, 2, 10, true);\n  t.text(sub[0] + mm(3), sub[1] + mm(2), \"SOUS-TÂCHES · \" + n, 20,\n    \"sous_taches_libelle\", \"sb\", MUTED);\n  chemin.forEach(function (key, j) {\n    var ry = sub[1] + mm(7) + j * mm(6.5);\n    t.rect([sub[0] + mm(3), ry, mm(5), mm(5)],\n      \"etape_\" + (j + 1) + \"_\" + key,\n      CHANTIER_COLORS[key] || WHITE, INK, 2, 4, true);\n    t.line(sub[0] + mm(11), ry + mm(2.5), sub[0] + sub[2] - mm(4),\n      ry + mm(2.5), \"etape_\" + (j + 1) + \"_ligne\", \"#d0d0d0\", 3);\n  });\n  var descW = x1 - x0 - mm(6);\n  var dlines = richLayout(richParas(card._texte || \"\"), \"r\", 32, 44, descW);\n  var descH = Math.max(mm(13), mm(6) + dlines.length * 44 + mm(4));\n  var desc = [x0, sub[1] + sub[3] + mm(4), x1 - x0, descH];\n  var descBoite = t.rect(desc, \"description_boite\", WHITE, null, 1, 10, true);\n  descBoite.shadow = { dx: 2, dy: 3, blur: 8, color: \"rgba(0,0,0,0.24)\" };\n  t.text(desc[0] + mm(3), desc[1] + mm(2), \"DESCRIPTION\", 20,\n    \"description_libelle\", \"sb\", MUTED);\n  t.richLines(\"texte\", card._texte || \"\", desc[0] + mm(3),\n    desc[1] + mm(6), descW, 32, 44, \"texte\");\n  if (card._saveur) {\n    t.flavorFit(\"saveur\", card._saveur, x0,\n      desc[1] + desc[3] + mm(3), x1 - x0, 24, 31, H_COMP - mm(4));\n  } else {\n    t.lines.saveur = [];\n  }\n  return t;\n}\n\nfunction buildDepartment(card) {\n  var t = new Tree(card, W_COMP, H_COMP);\n  var dept = card.departement_type;\n  var deptC = CHANTIER_COLORS[dept] || WHITE;\n  var tintC = tint(deptC);\n  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], \"fond\", CREAM,\n    null, 1, 0, false, false);\n  var rail = [mm(3), mm(3), mm(15), mm(47)];\n  var railNode = t.rect(rail, \"rail\", WHITE, null, 1, 12, false, false);\n  railNode.shadow = { dx: 2, dy: 3, blur: 8, color: \"rgba(0,0,0,0.24)\" };\n  var railCx = rail[0] + rail[2] / 2;\n  valueBox(t, railCx - mm(5), mm(6), card.points_action);\n  t.line(railCx, mm(16), railCx, mm(35), \"rail_ligne\", INK, 2, false);\n  var chips = dept !== \"Projets\" ? [dept, \"Projets\"] : [\"Projets\"];\n  chips.forEach(function (c, j) {\n    var y0 = mm(20) + j * mm(9);\n    t.rect([railCx - mm(6.5), y0, mm(13), mm(7)],\n      \"gestionnaire_possible_\" + c, CHANTIER_COLORS[c], BROWN, 2, 5, true);\n  });\n  var branches = parseDeblocage(card.deblocage);\n  var chantierBranch = null;\n  branches.forEach(function (b) {\n    if (!chantierBranch && CHANTIER_COLORS[b[0]]) chantierBranch = b;\n  });\n  if (chantierBranch) {\n    var dchant = chantierBranch[0], dniveau = chantierBranch[1];\n    if (card.deblocage_dans_boite && chips.indexOf(dchant) !== -1) {\n      var j = chips.indexOf(dchant);\n      var y0b = mm(20) + j * mm(9);\n      t.text(railCx, y0b + (mm(7) - 40) / 2 - 2, dniveau, 40,\n        \"deblocage_numero\", \"b\", INK, \"middle\");\n    } else {\n      t.rect([railCx - mm(5), mm(38), mm(10), mm(10)],\n        \"deblocage_carre\", CHANTIER_COLORS[dchant], BROWN, 2, 6, true);\n      t.text(railCx, mm(38) + (mm(10) - 56) / 2 - 6, dniveau, 56,\n        \"deblocage_numero\", \"b\", INK, \"middle\");\n    }\n  }\n  var tag = card.tag;\n  var nameX1 = W_COMP - mm(4) - (tag ? mm(11) : 0);\n  var nameBox = [mm(20), mm(3), nameX1 - mm(20), mm(10)];\n  t.rect(nameBox, \"nom_boite\", deptC, BROWN, 3, 10, true, false);\n  var fit = fitText(card.nom, nameBox[2] - mm(6), 1, 34, \"db\");\n  t.lines.titre = fit.lines;\n  t.text(mm(23), mm(3) + (mm(10) - fit.size) / 2 - 2, fit.lines[0],\n    fit.size, \"titre_ligne_1\", \"db\", INK);\n  if (tag) {\n    t.icon(W_COMP - mm(13), mm(4), mm(8), \"tag_logo\", \"logo:\" + tag);\n  }\n  t.line(rail[0] + rail[2], mm(10.5), mm(20), mm(10.5),\n    \"connecteur_nom\", INK, 3, false);\n  t.ellipse([rail[0] + rail[2] - 5, mm(10.5) - 5, 10, 10],\n    \"connecteur_nom_point\", INK, null, 1, false, false);\n  var teamY = mm(42);\n  t.line(rail[0] + rail[2], teamY, W_COMP - mm(1), teamY,\n    \"ligne_equipe\", INK, 3, false);\n  t.polygon([[W_COMP - mm(1), teamY - 6],\n    [W_COMP - mm(1), teamY + 6], [W_COMP - mm(1) + 12, teamY]],\n    \"fleche_equipe\", INK, null, 1, false, false);\n  t.ellipse([rail[0] + rail[2] - 5, teamY - 5, 10, 10],\n    \"ligne_equipe_point\", INK, null, 1, false, false);\n  [mm(26), mm(44)].forEach(function (sx0, i) {\n    var slot = [sx0, teamY - mm(6), mm(12), mm(12)];\n    t.rect(slot, \"emplacement_\" + (i + 1), tintC, deptC, 3, 8, true);\n    var slotIcon = t.icon(sx0 + mm(2.5), teamY - mm(3.5), mm(7),\n      \"emplacement_\" + (i + 1) + \"_icone\", \"employe\");\n    slotIcon.opacity = 90 / 255;\n  });\n  if (card.maturation) {\n    var zone = [mm(38), mm(19), mm(18), mm(13)];\n    t.rect(zone, \"zone_maturation\", \"none\", BROWN, 3, 0, true, true,\n      \"14 8\");\n    t.icon(mm(43), mm(21.5), mm(8), \"maturation_sablier\", \"sablier\");\n  }\n  t.line(railCx, mm(50), railCx, mm(56), \"coude_action\", INK, 3, false);\n  t.ellipse([railCx - 5, mm(50) - 5, 10, 10], \"coude_action_point\",\n    INK, null, 1, false, false);\n  var act = [mm(3), mm(56), W_COMP - mm(7), mm(10)];\n  t.rect(act, \"action_boite\", tintC, deptC, 4, 12, true, false);\n  var lines = wrapText(card._texte || \"\", \"sb\", 32, act[2] - mm(8));\n  t.lines.texte = lines;\n  var ay = act[1] + (act[3] - lines.length * 42) / 2;\n  lines.forEach(function (line, i) {\n    t.text(act[0] + act[2] / 2, ay, line, 32,\n      \"texte_ligne_\" + (i + 1), \"sb\", INK, \"middle\");\n    ay += 42;\n  });\n  if (card._saveur) {\n    var fl = wrapText(card._saveur, \"i\", 24, W_COMP - mm(7));\n    if (fl.length > 4) {\n      t.warnings.push(\"saveur département plus de 4 lignes\");\n    }\n    t.lines.saveur = fl;\n    var fy = mm(68);\n    fl.forEach(function (line, i) {\n      t.text(mm(3), fy, line, 24, \"saveur_ligne_\" + (i + 1), \"i\", FLAVOR);\n      fy += 31;\n    });\n  } else {\n    t.lines.saveur = [];\n  }\n  var ageBranch = null;\n  branches.forEach(function (b) {\n    if (ageBranch === null && b[0].toLowerCase().indexOf(\"âge\") === 0) {\n      ageBranch = b[1];\n    }\n  });\n  if (ageBranch !== null) {\n    var twAge = textWidth(ageBranch, \"b\", 28);\n    t.text(W_COMP - mm(4) - twAge, H_COMP - mm(6), ageBranch, 28,\n      \"age\", \"b\", INK);\n  }\n  return t;\n}\n\nfunction buildEmployee(card) {\n  var t = new Tree(card, W_EMP, H_EMP);\n  var interests = (card.interets && card.interets.length)\n    ? card.interets.slice() : [\"Neutre\"];\n  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], \"fond\", WHITE,\n    null, 1, 0, false, false);\n  var n = interests.length, slant = 200;\n  if (n === 1) {\n    t.rect([0, 0, W_EMP, H_EMP / 2], \"banniere_1\",\n      CHANTIER_COLORS[interests[0]], null, 1, 0, false, false);\n  } else if (n === 2) {\n    t.polygon([[0, 0], [660, 0], [380, H_EMP / 2], [0, H_EMP / 2]],\n      \"banniere_1_\" + interests[0], CHANTIER_COLORS[interests[0]],\n      null, 1, false, false);\n    t.polygon([[660, 0], [W_EMP, 0], [W_EMP, H_EMP / 2],\n      [380, H_EMP / 2]], \"banniere_2_\" + interests[1],\n      CHANTIER_COLORS[interests[1]], null, 1, false, false);\n  } else {\n    interests.forEach(function (name, i) {\n      var xTop0 = Math.floor(i * W_EMP / n);\n      var xTop1 = Math.floor((i + 1) * W_EMP / n);\n      var xBot1 = i === n - 1 ? W_EMP : xTop1 - slant;\n      t.polygon([[xTop0, 0], [xTop1, 0],\n        [xBot1, Math.floor(H_EMP / 2)],\n        [xTop0 - slant, Math.floor(H_EMP / 2)]],\n        \"banniere_\" + (i + 1) + \"_\" + name, CHANTIER_COLORS[name],\n        null, 1, false, false);\n    });\n  }\n  for (var gi = 0; gi < 5; gi++) {\n    var bande = t.rect([0, H_EMP / 2 - 10 + gi * 2, W_EMP, 10],\n      \"banniere_transition_\" + (gi + 1), WHITE, null, 1, 0, false, false);\n    bande.opacity = (26 - gi * 5) / 255;\n  }\n  t.line(0, H_EMP / 2, W_EMP, H_EMP / 2, \"banniere_ligne\", WHITE, 3, false);\n  var fit = fitText(card.nom, W_EMP - 72, 1, 62, \"db\");\n  t.lines.titre = fit.lines;\n  t.text(36, 26, fit.lines[0], fit.size, \"titre_ligne_1\", \"db\", INK);\n  var ovalW = 236, ovalH = 277;\n  var oy = Math.floor((H_EMP - ovalH) / 2);\n  var nOvales = parseInt(card.ovales || 1, 10);\n  for (var i = 0; i < nOvales; i++) {\n    var x = 36 + i * (ovalW + 16);\n    var ring = CHANTIER_COLORS[interests[i % n]];\n    t.ellipse([x - 6, oy - 6, ovalW + 12, ovalH + 12],\n      \"ovale_\" + (i + 1) + \"_anneau\", ring, INK, 3, true);\n    t.ellipse([x, oy, ovalW, ovalH], \"ovale_\" + (i + 1), WHITE, INK,\n      4, true);\n  }\n  var dw = textWidth(\"$\", \"b\", 56);\n  var nCout = parseInt(card.cout || 0, 10);\n  for (var d = 0; d < nCout; d++) {\n    t.text(36 + d * (dw + 14), 428, \"$\", 56, \"cout_dollar_\" + (d + 1),\n      \"b\", GREEN_D);\n  }\n  var chips = (card.traits || []).slice();\n  var boxes = chips.length === 2\n    ? [[770, 275, 230, 58], [770, 352, 230, 58]]\n    : chips.length === 1 ? [[770, 300, 230, 50]] : [];\n  chips.forEach(function (trait, j) {\n    var box = boxes[j];\n    if (!box) {\n      t.warnings.push(\"trait sans boîte prévue : rang \" + (j + 1));\n      return;\n    }\n    var fill = CHANTIER_COLORS[interests[j % n]];\n    t.rect(box, \"trait_\" + (j + 1) + \"_boite\", fill, INK, 3, 16, true);\n    var tf = fitText(trait, box[2] - 24, 1, 30, \"b\");\n    t.text(box[0] + box[2] / 2, box[1] + (box[3] - tf.size) / 2 - 2,\n      tf.lines[0], tf.size, \"trait_\" + (j + 1), \"b\", INK, \"middle\");\n  });\n  var tile = chips.length ? [506, 300, 152, 190] : [640, 300, 190, 190];\n  var tileNode = t.rect(tile, \"passif_tuile\", WHITE, null, 1, 16, true);\n  tileNode.shadow = { dx: 2, dy: 3, blur: 8, color: \"rgba(0,0,0,0.24)\" };\n  if (card.passif) {\n    t.icon(tile[0] + tile[2] / 2 - 75, tile[1] + 18, 150,\n      \"passif_icone\", \"passif:\" + card.passif);\n  }\n  var barC = n > 1 ? CHANTIER_COLORS[interests[1]]\n    : CHANTIER_COLORS[interests[0]];\n  t.rect([tile[0] + 30, tile[1] + tile[3] - 26, tile[2] - 60, 10],\n    \"passif_barre\", barC, null, 1, 5, true);\n  var deb = String(card.deblocage == null ? \"\" : card.deblocage);\n  if (deb) {\n    var twDeb = textWidth(deb, \"b\", 26);\n    t.text(W_EMP - 34 - twDeb, H_EMP - 40, deb, 26, \"age\",\n      \"b\", INK);\n  }\n  t.lines.texte = [];\n  t.lines.saveur = [];\n  return t;\n}\n\nfunction buildType(card) {\n  var t = new Tree(card, W_TYPE, H_TYPE);\n  var stats = card.stats_depart || {};\n  t.rect([0, 0, t.w_mm * PX_MM, t.h_mm * PX_MM], \"fond\", \"#f2efe8\",\n    null, 1, 0, false, false);\n  t.rect([0, 0, W_TYPE, mm(11)], \"entete\", INK, null, 1, 0, false, false);\n  t.text(mm(4), mm(1.5), card.nom, 54, \"titre_ligne_1\", \"db\", WHITE);\n  t.lines.titre = [card.nom];\n  var porte = card.porte || {};\n  var pname = porte.caracteristique;\n  var pseuil = porte.minimum;\n  var pcolor = CARAC_COLORS[pname] || INK;\n  var ptxt = \"≥ \" + pseuil;\n  var pw = textWidth(ptxt, \"dvb\", 26);\n  var px1 = W_TYPE - mm(4);\n  var px0 = px1 - (pw + 62 + 16);\n  var py0 = mm(2.5);\n  t.rect([px0, py0, px1 - px0, mm(6.5)], \"porte_boite\", \"#3a2f24\",\n    pcolor, 3, 10, true);\n  if (pname) {\n    t.icon(px0 + 8, py0 + 6, mm(4.5), \"porte_logo\", \"logo:\" + pname);\n  }\n  t.text(px0 + 62, py0 + mm(1.4), ptxt, 26, \"porte_seuil\", \"dvb\", WHITE);\n  var ay = mm(12.5);\n  var acc = t.wrapped(\"saveur\", card._saveur || \"\", mm(4), ay,\n    W_TYPE - mm(8), 22, 28, \"saveur\");\n  ay = ay + acc.lines.length * 28;\n  var ruleLines = wrapText(card._texte || \"\", \"r\", 26, W_TYPE - mm(16));\n  var by0 = ay + mm(1);\n  var bannerH = mm(12);\n  var tileH = mm(10), gap = mm(1.5);\n  var segY1 = H_TYPE - mm(2.5);\n  var by1 = by0 + bannerH;\n  var ty0 = by1 + mm(2);\n  var segY0 = ty0 + 2 * tileH + gap + mm(2);\n  if (segY1 - segY0 < mm(4)) {\n    bannerH = Math.min(mm(12), ruleLines.length * 34 + mm(4));\n    by1 = by0 + bannerH;\n    ty0 = by1 + mm(2);\n    segY0 = ty0 + 2 * tileH + gap + mm(2);\n  }\n  if (segY1 - segY0 < mm(4)) {\n    tileH = mm(9);\n    segY0 = ty0 + 2 * tileH + gap + mm(2);\n  }\n  var regleBoite = t.rect([mm(4), by0, W_TYPE - mm(8), bannerH],\n    \"regle_boite\", WHITE, null, 1, 10, true);\n  regleBoite.shadow = { dx: 2, dy: 3, blur: 8, color: \"rgba(0,0,0,0.24)\" };\n  t.rect([mm(4), by0 + 6, 8, bannerH - 12], \"regle_barre\", pcolor,\n    null, 1, 0, false, false);\n  t.lines.texte = ruleLines;\n  var ry = by0 + mm(1.5);\n  ruleLines.forEach(function (line, i) {\n    t.text(mm(8.5), ry, line, 26, \"texte_ligne_\" + (i + 1), \"r\", INK);\n    ry += 34;\n  });\n  if (ry - 34 + 26 > by0 + bannerH) {\n    t.warnings.push(\"texte : règle plus haute que sa bannière\");\n  }\n  var tx0 = mm(4), tx1 = W_TYPE - mm(4);\n  var tileW = (tx1 - tx0 - 2 * gap) / 3;\n  for (var row = 0; row < 2; row++) {\n    for (var col = 0; col < 3; col++) {\n      var i = row * 3 + col;\n      var name = CARAC_NAMES[i];\n      var present = Object.prototype.hasOwnProperty.call(stats, name);\n      var val = stats[name];\n      var color = CARAC_COLORS[name];\n      var x0 = tx0 + col * (tileW + gap);\n      var y0 = ty0 + row * (tileH + gap);\n      var box = [x0, y0, tileW, tileH];\n      /* Tuile oracle : blanche avec ombre, valeur ou tiret. Une\n         stat absente se rend comme un zéro sur la face, comme le\n         générateur d'impression ; le manifeste garde la\n         distinction absente contre zéro. */\n      var tuile = t.rect(box, \"stat_\" + name + \"_tuile\", WHITE, null,\n        1, 10, true);\n      tuile.shadow = { dx: 2, dy: 3, blur: 8, color: \"rgba(0,0,0,0.24)\" };\n      t.icon(x0 + 10, y0 + 8, tileH * 0.42, \"stat_\" + name + \"_logo\",\n        \"logo:\" + name, val ? null : \"#b5b0a4\");\n      var txt = val ? String(val) : String.fromCharCode(8211);\n      t.text(x0 + tileH * 0.42 + 20, y0 + 6, txt, 46,\n        \"stat_\" + name + \"_valeur\", \"db\", val ? INK : \"#9a9a9a\");\n      t.text(x0 + 10, y0 + tileH - 40, name, 20,\n        \"stat_\" + name + \"_nom\", \"sb\", val ? MUTED : \"#b5b0a4\");\n      if (present && val) {\n        var bw = (tileW - 20) * val / 4;\n        t.rect([x0 + 10, y0 + tileH - 9, bw, 5],\n          \"stat_\" + name + \"_barre\", color, null, 1, 3, true);\n      }\n    }\n  }\n  var segX0 = mm(4), segX1 = W_TYPE - mm(4);\n  var segW = (segX1 - segX0) / 3;\n  t.rect([segX0, segY0, segX1 - segX0, segY1 - segY0],\n    \"piste_boite\", WHITE, INK, 2, 12, true, false);\n  (card.piste || []).forEach(function (item, i) {\n    var label = item.moment;\n    var nEcl = parseInt(item.eclairs || 0, 10);\n    var x0 = segX0 + i * segW;\n    var active = label === \"Été\";\n    if (active) {\n      t.rect([x0 + 2, segY0 + 2, segW - 4, segY1 - segY0 - 4],\n        \"piste_active\", GREEN_SEGMENT, null, 1, 10, true, false);\n    }\n    var txtC = active ? WHITE : INK;\n    var total = nEcl * 32 + Math.max(0, nEcl - 1) * 4 + 4 +\n      textWidth(label, \"b\", 24);\n    var cx = x0 + (segW - total) / 2;\n    for (var j = 0; j < nEcl; j++) {\n      t.icon(cx, segY0 + 8, 32, \"piste_\" + label + \"_eclair_\" + (j + 1),\n        \"eclair\", txtC);\n      cx += 36;\n    }\n    t.text(cx, segY0 + 12, label, 24, \"piste_\" + label, \"b\", txtC);\n    if (i) {\n      t.line(x0, segY0 + 6, x0, segY1 - 6, \"piste_separateur_\" + i,\n        RULE, 2, false);\n    }\n  });\n  return t;\n}\n\nvar BUILDERS = {\n  evenement: buildEvent,\n  projet: buildProject,\n  departement: buildDepartment,\n  employe: buildEmployee,\n  type: buildType\n};\n\nfunction buildTree(card) {\n  var builder = BUILDERS[card.forme];\n  if (!builder) throw new Error(\"forme inconnue : \" + card.forme);\n  var tree = builder(card);\n  /* Débordement hors carte : signalé, jamais tronqué. */\n  tree.nodes.forEach(function (node) {\n    if (node.kind !== \"text\" || !node.safe) return;\n    var b = node.box_px;\n    if (b[0] < -1 || b[1] < -1 ||\n        b[0] + b[2] > tree.w_px + 1 || b[1] + b[3] > tree.h_px + 1) {\n      tree.warnings.push(\"texte hors carte : \" + node.role);\n    }\n  });\n  return tree.toDict();\n}\n\n/* ------------------------------------------------------------------ */\n/* Icônes génériques dessinées en code, boîte 100 sur 100.            */\n/* Aucun fichier externe, aucun pictogramme repris d'ailleurs :       */\n/* formes simples, lisibles en petit, couleur de la caractéristique.  */\n/* ------------------------------------------------------------------ */\nfunction iconInner(icon, color) {\n  var c = color || \"#333333\";\n  if (icon.indexOf(\"logo:\") === 0) {\n    var name = icon.slice(5);\n    c = color || CARAC_COLORS[name] || \"#333333\";\n    switch (name) {\n      case \"Social\":\n        return '<circle cx=\"35\" cy=\"34\" r=\"15\" fill=\"' + c + '\"/>' +\n          '<circle cx=\"67\" cy=\"34\" r=\"15\" fill=\"' + c + '\" opacity=\"0.55\"/>' +\n          '<path d=\"M12 86 Q12 58 35 58 Q58 58 58 86 Z\" fill=\"' + c + '\"/>' +\n          '<path d=\"M46 86 Q48 62 67 60 Q88 62 88 86 Z\" fill=\"' + c +\n          '\" opacity=\"0.55\"/>';\n      case \"Environnemental\":\n        return '<path d=\"M82 14 Q30 18 18 62 Q14 80 20 88 Q30 84 44 80 ' +\n          'Q84 66 82 14 Z\" fill=\"' + c + '\"/>' +\n          '<path d=\"M24 84 Q44 52 76 24\" fill=\"none\" stroke=\"#ffffff\" ' +\n          'stroke-width=\"5\" stroke-linecap=\"round\"/>';\n      case \"Gouvernance\":\n        return '<polygon points=\"50,10 90,34 10,34\" fill=\"' + c + '\"/>' +\n          '<rect x=\"16\" y=\"42\" width=\"10\" height=\"34\" fill=\"' + c + '\"/>' +\n          '<rect x=\"45\" y=\"42\" width=\"10\" height=\"34\" fill=\"' + c + '\"/>' +\n          '<rect x=\"74\" y=\"42\" width=\"10\" height=\"34\" fill=\"' + c + '\"/>' +\n          '<rect x=\"10\" y=\"82\" width=\"80\" height=\"8\" fill=\"' + c + '\"/>';\n      case \"Légal\":\n        return '<rect x=\"47\" y=\"12\" width=\"6\" height=\"62\" fill=\"' + c + '\"/>' +\n          '<rect x=\"14\" y=\"20\" width=\"72\" height=\"6\" fill=\"' + c + '\"/>' +\n          '<path d=\"M20 26 L8 52 L32 52 Z\" fill=\"none\" stroke=\"' + c +\n          '\" stroke-width=\"5\"/>' +\n          '<path d=\"M80 26 L68 52 L92 52 Z\" fill=\"none\" stroke=\"' + c +\n          '\" stroke-width=\"5\"/>' +\n          '<path d=\"M4 52 Q20 64 36 52 Z\" fill=\"' + c + '\"/>' +\n          '<path d=\"M64 52 Q80 64 96 52 Z\" fill=\"' + c + '\"/>' +\n          '<rect x=\"32\" y=\"80\" width=\"36\" height=\"8\" fill=\"' + c + '\"/>';\n      case \"Criminel\":\n        return '<path d=\"M8 38 Q50 16 92 38 Q92 66 66 74 Q50 66 34 74 ' +\n          'Q8 66 8 38 Z\" fill=\"' + c + '\"/>' +\n          '<ellipse cx=\"32\" cy=\"48\" rx=\"10\" ry=\"7\" fill=\"#ffffff\"/>' +\n          '<ellipse cx=\"68\" cy=\"48\" rx=\"10\" ry=\"7\" fill=\"#ffffff\"/>';\n      case \"Performance\":\n        return '<rect x=\"14\" y=\"58\" width=\"16\" height=\"30\" fill=\"' + c +\n          '\" opacity=\"0.45\"/>' +\n          '<rect x=\"42\" y=\"42\" width=\"16\" height=\"46\" fill=\"' + c +\n          '\" opacity=\"0.7\"/>' +\n          '<rect x=\"70\" y=\"24\" width=\"16\" height=\"64\" fill=\"' + c + '\"/>' +\n          '<polyline points=\"14,50 48,34 84,14\" fill=\"none\" stroke=\"' +\n          c + '\" stroke-width=\"6\" stroke-linecap=\"round\"/>';\n      default:\n        return '<polygon points=\"50,8 92,50 50,92 8,50\" fill=\"none\" ' +\n          'stroke=\"' + c + '\" stroke-width=\"7\"/>';\n    }\n  }\n  if (icon === \"eclair\") {\n    return '<polygon points=\"56,4 18,56 42,56 34,96 82,40 54,40\" fill=\"' +\n      c + '\"/>';\n  }\n  if (icon === \"employe\") {\n    return '<circle cx=\"50\" cy=\"30\" r=\"18\" fill=\"' + c + '\"/>' +\n      '<path d=\"M14 92 Q14 56 50 56 Q86 56 86 92 Z\" fill=\"' + c + '\"/>';\n  }\n  if (icon === \"sablier\") {\n    return '<path d=\"M19 0 H81 M19 100 H81\" fill=\"none\" ' +\n      'stroke=\"#5d4634\" stroke-width=\"4\"/>' +\n      '<polygon points=\"19,0 81,0 50,50\" fill=\"none\" ' +\n      'stroke=\"#5d4634\" stroke-width=\"4\"/>' +\n      '<polygon points=\"19,100 81,100 50,50\" fill=\"none\" ' +\n      'stroke=\"#5d4634\" stroke-width=\"4\"/>' +\n      '<polygon points=\"34,37 66,37 50,47\" fill=\"#b98a2f\"/>' +\n      '<polygon points=\"31,97 69,97 50,70\" fill=\"#b98a2f\"/>' +\n      '<path d=\"M50 53 V64\" stroke=\"#b98a2f\" stroke-width=\"3\"/>';\n  }\n  if (icon.indexOf(\"passif:\") === 0) {\n    var kind = icon.slice(7);\n    c = color || INK;\n    switch (kind) {\n      case \"ap\":\n        return '<circle cx=\"50\" cy=\"50\" r=\"40\" fill=\"none\" stroke=\"' + c +\n          '\" stroke-width=\"8\"/>' +\n          '<path d=\"M50 28 V72 M28 50 H72\" stroke=\"' + c +\n          '\" stroke-width=\"10\" stroke-linecap=\"round\"/>';\n      case \"ep\":\n        return '<polygon points=\"56,4 18,56 42,56 34,96 82,40 54,40\" ' +\n          'fill=\"' + c + '\"/>' +\n          '<circle cx=\"50\" cy=\"50\" r=\"46\" fill=\"none\" stroke=\"' + c +\n          '\" stroke-width=\"6\" opacity=\"0.5\"/>';\n      case \"activer\":\n        return '<rect x=\"8\" y=\"32\" width=\"84\" height=\"36\" rx=\"18\" ' +\n          'fill=\"none\" stroke=\"' + c + '\" stroke-width=\"8\"/>' +\n          '<circle cx=\"70\" cy=\"50\" r=\"13\" fill=\"' + c + '\"/>';\n      case \"bureau\":\n        return '<rect x=\"14\" y=\"14\" width=\"52\" height=\"72\" fill=\"none\" ' +\n          'stroke=\"' + c + '\" stroke-width=\"8\"/>' +\n          '<rect x=\"26\" y=\"28\" width=\"12\" height=\"12\" fill=\"' + c + '\"/>' +\n          '<rect x=\"46\" y=\"28\" width=\"12\" height=\"12\" fill=\"' + c + '\"/>' +\n          '<rect x=\"26\" y=\"50\" width=\"12\" height=\"12\" fill=\"' + c + '\"/>' +\n          '<rect x=\"46\" y=\"50\" width=\"12\" height=\"12\" fill=\"' + c + '\"/>' +\n          '<path d=\"M66 86 L92 86 L92 44 L66 44\" fill=\"none\" stroke=\"' +\n          c + '\" stroke-width=\"8\"/>';\n      default:\n        return '<circle cx=\"50\" cy=\"50\" r=\"36\" fill=\"none\" stroke=\"' + c +\n          '\" stroke-width=\"8\"/>';\n    }\n  }\n  return \"\";\n}\n\n/* ------------------------------------------------------------------ */\n/* Assets injectés au runtime par le chargeur du plugin.              */\n/* setAssets({ icons: { cle: contenu interne SVG, viewBox 100 } })    */\n/* ou null pour revenir aux formes génériques de repli. Les clés      */\n/* sont les valeurs node.icon : logo:<caractéristique>, eclair,       */\n/* employe, sablier, passif:<genre>. Le contenu peut être déjà        */\n/* coloré ou utiliser currentColor, la couleur du noeud est posée     */\n/* sur le groupe. Aucun asset n'est codé en dur ici.                  */\n/* ------------------------------------------------------------------ */\nvar ASSETS = null;\nfunction setAssets(assets) {\n  ASSETS = assets && assets.icons ? { icons: assets.icons } : null;\n}\nfunction assetsState() {\n  var keys = ASSETS ? Object.keys(ASSETS.icons).sort() : [];\n  return { icons: keys.length, keys: keys };\n}\nfunction iconColor(node) {\n  if (node.color) return node.color;\n  if (node.icon.indexOf(\"logo:\") === 0) {\n    return CARAC_COLORS[node.icon.slice(5)] || \"#333333\";\n  }\n  if (node.icon.indexOf(\"passif:\") === 0) return \"#222222\";\n  if (node.icon === \"sablier\") return BROWN;\n  return \"#333333\";\n}\n\n/* ------------------------------------------------------------------ */\n/* SVG depuis l'arbre, sans décision de mise en page.                 */\n/* ------------------------------------------------------------------ */\nvar FONT_WEIGHT = { r: 400, m: 500, sb: 600, b: 700, db: 700, i: 400,\n  dvb: 700 };\nfunction esc(s) {\n  return String(s == null ? \"\" : s)\n    .replace(/&/g, \"&amp;\").replace(/</g, \"&lt;\").replace(/>/g, \"&gt;\")\n    .replace(/\"/g, \"&quot;\");\n}\nfunction f2(v) { return Number(v).toFixed(2); }\n\n/* Ligne de base : y_px est le haut de l'ascender, comme l'ancre\n   haute du générateur d'impression. En SVG, on pose la ligne de\n   base alphabétique à y plus l'ascender de la police, mesuré par\n   style : ceil(1,069 fois la taille) en Noto, ceil(0,928 fois la\n   taille) en DejaVu. Vérifié au raster, écart d'encre au plus 1 px\n   de 20 à 62 px, là où dominant-baseline hanging décalait de 5 à\n   14 px. */\nfunction textBaselineY(node) {\n  var ratio = node.style === \"dvb\" ? 0.928 : 1.069;\n  return node.y_px + Math.ceil(ratio * node.size_px);\n}\n\nfunction nodeSvg(node) {\n  var b = node.box_px, x = b[0], y = b[1], w = b[2], h = b[3];\n  var role = esc(node.role);\n  var out = \"\";\n  switch (node.kind) {\n    case \"rect\": {\n      var dash = node.dash\n        ? ' stroke-dasharray=\"' + esc(node.dash) + '\"' : \"\";\n      if (node.shadow) {\n        out += '<rect data-role=\"' + role + '_ombre\" x=\"' +\n          f2(x + node.shadow.dx) + '\" y=\"' + f2(y + node.shadow.dy) +\n          '\" width=\"' + f2(w) + '\" height=\"' + f2(h) + '\" rx=\"' +\n          (node.radius || 0) + '\" fill=\"' + node.shadow.color +\n          '\" filter=\"url(#cm-flou-' + node.shadow.blur + ')\"/>';\n      }\n      /* Boîte inclusive du générateur d'impression : le remplissage\n         couvre w plus 1 pixels et le contour est intérieur, là où\n         le trait SVG est centré. On rentre donc le trait de sa\n         moitié dans la boîte inclusive. */\n      var sw = node.stroke ? (node.stroke_width || 1) : 0;\n      out += '<rect data-role=\"' + role + '\" x=\"' + f2(x + sw / 2) +\n        '\" y=\"' + f2(y + sw / 2) + '\" width=\"' + f2(w + 1 - sw) +\n        '\" height=\"' + f2(h + 1 - sw) + '\" rx=\"' +\n        Math.max(0, (node.radius || 0) - sw / 2) + '\" fill=\"' +\n        (node.fill || \"none\") + '\" stroke=\"' + (node.stroke || \"none\") +\n        '\" stroke-width=\"' + (node.stroke_width || 1) + '\"' + dash + \"/>\";\n      break;\n    }\n    case \"ellipse\": {\n      var edash = node.dash\n        ? ' stroke-dasharray=\"' + esc(node.dash) + '\"' : \"\";\n      var esw = node.stroke ? (node.stroke_width || 1) : 0;\n      out = '<ellipse data-role=\"' + role + '\" cx=\"' +\n        f2(x + (w + 1) / 2) + '\" cy=\"' + f2(y + (h + 1) / 2) +\n        '\" rx=\"' + f2((w + 1 - esw) / 2) + '\" ry=\"' +\n        f2((h + 1 - esw) / 2) + '\" fill=\"' + (node.fill || \"none\") +\n        '\" stroke=\"' +\n        (node.stroke || \"none\") + '\" stroke-width=\"' +\n        (node.stroke_width || 1) + '\"' + edash + \"/>\";\n      break;\n    }\n    case \"line\": {\n      var p = node.points_px;\n      var lw = node.stroke_width || 1;\n      if (p[0][0] === p[1][0] || p[0][1] === p[1][1]) {\n        /* Ligne axiale : le générateur couvre x à x plus largeur\n           moins 1, extrémités incluses. Un rectangle le reproduit,\n           un trait SVG centré décalerait d'un pixel. */\n        var lx = Math.min(p[0][0], p[1][0]);\n        var ly = Math.min(p[0][1], p[1][1]);\n        var lwid = Math.abs(p[1][0] - p[0][0]) + lw;\n        var lhei = Math.abs(p[1][1] - p[0][1]) + lw;\n        if (p[0][0] === p[1][0]) lhei = Math.abs(p[1][1] - p[0][1]) + 1;\n        else lwid = Math.abs(p[1][0] - p[0][0]) + 1;\n        out = '<rect data-role=\"' + role + '\" x=\"' + f2(lx) + '\" y=\"' +\n          f2(ly) + '\" width=\"' + f2(lwid) + '\" height=\"' + f2(lhei) +\n          '\" fill=\"' + node.stroke + '\"/>';\n      } else {\n        out = '<line data-role=\"' + role + '\" x1=\"' + f2(p[0][0]) +\n          '\" y1=\"' + f2(p[0][1]) + '\" x2=\"' + f2(p[1][0]) + '\" y2=\"' +\n          f2(p[1][1]) + '\" stroke=\"' + node.stroke +\n          '\" stroke-width=\"' + lw + '\"/>';\n      }\n      break;\n    }\n    case \"polygon\": {\n      var pts = node.points_px.map(function (q) {\n        return f2(q[0]) + \",\" + f2(q[1]);\n      }).join(\" \");\n      out = '<polygon data-role=\"' + role + '\" points=\"' + pts +\n        '\" fill=\"' + (node.fill || \"none\") + '\" stroke=\"' +\n        (node.stroke || \"none\") + '\" stroke-width=\"' +\n        (node.stroke_width || 1) + '\"/>';\n      break;\n    }\n    case \"text\": {\n      var family = node.style === \"dvb\" ? \"DejaVu Sans\"\n        : node.style === \"db\" ? \"Noto Sans Display\" : \"Noto Sans\";\n      var italic = node.style === \"i\" ? ' font-style=\"italic\"' : \"\";\n      out = '<text data-role=\"' + role + '\" x=\"' + f2(node.x_px) +\n        '\" y=\"' + f2(textBaselineY(node)) + '\" font-family=\"' + family +\n        '\" font-size=\"' + node.size_px + '\" font-weight=\"' +\n        (FONT_WEIGHT[node.style] || 400) + '\"' + italic + ' fill=\"' +\n        node.color + '\" text-anchor=\"' + node.anchor + '\">' +\n        esc(node.text) + \"</text>\";\n      break;\n    }\n    case \"icon\": {\n      var asset = ASSETS && ASSETS.icons[node.icon];\n      var inner = asset != null ? String(asset)\n        : iconInner(node.icon, node.color);\n      out = '<g data-role=\"' + role + '\" color=\"' +\n        esc(iconColor(node)) + '\" transform=\"translate(' +\n        f2(x) + \" \" + f2(y) + \") scale(\" + (w / 100).toFixed(6) + \" \" +\n        (h / 100).toFixed(6) + ')\">' + inner + \"</g>\";\n      break;\n    }\n    default:\n      return \"\";\n  }\n  if (node.opacity != null || node.rotate) {\n    var attrs = \"\";\n    if (node.opacity != null) {\n      attrs += ' opacity=\"' + Number(node.opacity).toFixed(4) + '\"';\n    }\n    if (node.rotate) {\n      var rcx = node.rotate_cx != null ? node.rotate_cx : x + w / 2;\n      var rcy = node.rotate_cy != null ? node.rotate_cy : y + h / 2;\n      attrs += ' transform=\"rotate(' + node.rotate + \" \" + f2(rcx) +\n        \" \" + f2(rcy) + ')\"';\n    }\n    out = \"<g\" + attrs + \">\" + out + \"</g>\";\n  }\n  return out;\n}\n\nfunction treeSvg(tree, cssWidth) {\n  var wPx = tree.taille_px ? tree.taille_px[0] : tree.w_px;\n  var hPx = tree.taille_px ? tree.taille_px[1] : tree.h_px;\n  var nodes = tree.nodes || tree.noeuds || [];\n  var style = cssWidth\n    ? ' style=\"width:' + cssWidth + 'px;height:auto;display:block\"' : \"\";\n  var label = tree.id == null ? \"\" : tree.id;\n  var body = nodes.map(nodeSvg).join(\"\\n\");\n  var defs = \"<defs>\" +\n    [5, 8].map(function (blur) {\n      return '<filter id=\"cm-flou-' + blur + '\" x=\"-30%\" y=\"-30%\" ' +\n        'width=\"160%\" height=\"160%\"><feGaussianBlur stdDeviation=\"' +\n        blur + '\"/></filter>';\n    }).join(\"\") + \"</defs>\";\n  return '<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 ' +\n    wPx + \" \" + hPx + '\" width=\"' + wPx + '\" height=\"' + hPx + '\"' +\n    style + ' role=\"img\" aria-label=\"' + esc(label) + '\">' + defs +\n    body + \"</svg>\";\n}\n\n/* ------------------------------------------------------------------ */\n/* Validation : le manifeste et la face doivent rester fidèles à la    */\n/* source. Rejette notamment les mutations connues.                   */\n/* ------------------------------------------------------------------ */\nfunction stableStringify(v) {\n  if (v === null || typeof v !== \"object\") return JSON.stringify(v);\n  if (Array.isArray(v)) {\n    return \"[\" + v.map(stableStringify).join(\",\") + \"]\";\n  }\n  var keys = Object.keys(v).sort();\n  return \"{\" + keys.map(function (k) {\n    return JSON.stringify(k) + \":\" + stableStringify(v[k]);\n  }).join(\",\") + \"}\";\n}\n\nfunction validateManifest(card, man, tree) {\n  var errors = [];\n  var expected = buildManifest(card);\n  if (stableStringify(man) !== stableStringify(expected)) {\n    errors.push(\"manifeste différent de la source\");\n  }\n  var nodes = (tree && (tree.nodes || tree.noeuds)) || [];\n  var texts = nodes.filter(function (n) { return n.kind === \"text\"; })\n    .map(function (n) { return n.text; });\n  var joined = texts.join(\" \");\n  if (/\\bObligatoire\\b/.test(joined)) {\n    errors.push(\"mot Obligatoire sur la face\");\n  }\n  nodes.forEach(function (node) {\n    [\"compteur_questions\", \"statut_face\", \"bouton_face\",\n     \"interface_face\"].forEach(function (bad) {\n      if (node.role.indexOf(bad) !== -1) {\n        errors.push(\"élément d'interface sur la face : \" + node.role);\n      }\n    });\n  });\n  if (card.forme === \"type\") {\n    var stats = card.stats_depart || {};\n    CARAC_NAMES.forEach(function (name) {\n      if (!Object.prototype.hasOwnProperty.call(stats, name) &&\n          man && man.face && man.face.stats_presentes &&\n          man.face.stats_presentes[name] === 0) {\n        errors.push(\"stat absente transformée en zéro : \" + name);\n      }\n    });\n  }\n  if ((card.badge_creux || card.obligatoire) && man && man.face &&\n      !man.face.badge_creux) {\n    errors.push(\"badge creux transformé en carré plein\");\n  }\n  if (!expected.face.maturation) {\n    if (man && man.face && man.face.maturation) {\n      errors.push(\"maturation réactivée alors que le manifeste dit false\");\n    }\n    var hasZone = nodes.some(function (n) {\n      return n.role === \"zone_maturation\" ||\n        n.role === \"maturation_sablier\";\n    });\n    if (hasZone) {\n      errors.push(\"zone de maturation sur la face alors que le \" +\n        \"manifeste dit false\");\n    }\n  }\n  return errors;\n}\n\nreturn {\n  parseNote: parseNote,\n  buildManifest: buildManifest,\n  buildTree: buildTree,\n  treeSvg: treeSvg,\n  validateManifest: validateManifest,\n  parseDeblocage: parseDeblocage,\n  openQuestions: openQuestions,\n  CHANTIERS: CHANTIERS,\n  FORMES: FORMES,\n  CHANTIER_COLORS: CHANTIER_COLORS,\n  CARAC_NAMES: CARAC_NAMES,\n  CARAC_COLORS: CARAC_COLORS,\n  textWidth: textWidth,\n  iconInner: iconInner,\n  setAssets: setAssets,\n  assetsState: assetsState\n};\n})();\n\n\n// ---------------------------------------------------------------------------\n// Utilitaires purs (testables hors Obsidian, partages parent et iframe)\n// ---------------------------------------------------------------------------\n\nfunction asArray(value) {\n  if (value === null || value === undefined || value === \"\") return [];\n  return Array.isArray(value) ? value.slice() : [value];\n}\n\nfunction asText(value) {\n  if (value === null || value === undefined) return \"\";\n  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(\", \");\n  return String(value).trim();\n}\n\nfunction firstText(obj, keys) {\n  for (const key of keys) {\n    if (obj && obj[key] !== undefined && obj[key] !== null && asText(obj[key]) !== \"\") {\n      return asText(obj[key]);\n    }\n  }\n  return \"\";\n}\n\nfunction normalizeKey(key) {\n  return String(key || \"\")\n    .normalize(\"NFD\")\n    .replace(/[̀-ͯ]/g, \"\")\n    .toLowerCase()\n    .trim();\n}\n\nfunction escapeHtml(value) {\n  return String(value === null || value === undefined ? \"\" : value)\n    .replace(/&/g, \"&amp;\")\n    .replace(/</g, \"&lt;\")\n    .replace(/>/g, \"&gt;\")\n    .replace(/\"/g, \"&quot;\")\n    .replace(/'/g, \"&#39;\");\n}\n\n// Le SVG vient du moteur local de confiance. On retire quand meme tout\n// script ou gestionnaire d'evenement, par defense en profondeur.\nfunction sanitizeSvg(svg) {\n  return String(svg || \"\")\n    .replace(/<script[\\s\\S]*?<\\/script\\s*>/gi, \"\")\n    .replace(/\\son\\w+\\s*=\\s*\"[^\"]*\"/gi, \"\")\n    .replace(/\\son\\w+\\s*=\\s*'[^']*'/gi, \"\")\n    .replace(/javascript:/gi, \"\");\n}\n\n// Empreinte SHA-256 du module partage ecriture.js, garde anti\n// ecrasement unifiee avec l'explorateur de lectures.\nconst sha256Hex = EcriturePartagee.sha256Hex;\n\n// ---------------------------------------------------------------------------\n// Chargeur d'assets generique. Les assets de design (polices, logos)\n// vivent dans le vault, jamais dans ce code : un manifeste assets.json\n// dans le dossier regle decrit les polices et les icones a charger.\n// Format du manifeste :\n//   { \"fonts\": [ { \"family\": \"...\", \"weight\": 400, \"style\": \"normal\",\n//                  \"file\": \"fonts/exemple.woff2.b64\" } ],\n//     \"icons\": { \"cle:exemple\": \"icons/exemple.svg\",\n//                \"autre-cle\": { \"file\": \"icons/autre.svg\",\n//                               \"color\": \"#rrggbb\" } } }\n// Les fichiers de police sont du woff2 encode en base64 texte, pour\n// passer par la lecture texte du vault. Avec \"color\", le jeton\n// currentColor du SVG est substitue au chargement ; sans \"color\", le\n// jeton est conserve et le moteur applique la couleur du noeud.\n// Tout echec (manifeste absent ou illisible, fichier manquant) laisse\n// le rendu de repli en place, rien ne casse.\n// ---------------------------------------------------------------------------\n\nfunction normalizeVaultPath(path) {\n  const parts = String(path || \"\")\n    .replace(/\\\\/g, \"/\")\n    .split(\"/\")\n    .map((part) => part.trim())\n    .filter((part) => part !== \"\" && part !== \".\");\n  if (parts.some((part) => part === \"..\")) return null;\n  return parts.join(\"/\");\n}\n\n// Joint un chemin relatif du manifeste au dossier des assets.\n// Refuse chemins absolus, schemas et segments \"..\".\nfunction joinVaultPath(folder, relative) {\n  const rel = String(relative || \"\").trim().replace(/\\\\/g, \"/\");\n  if (!rel || rel.startsWith(\"/\") || /^[a-z][a-z0-9+.-]*:/i.test(rel)) {\n    return null;\n  }\n  const base = normalizeVaultPath(folder);\n  const tail = normalizeVaultPath(rel);\n  if (base === null || !tail) return null;\n  return base ? base + \"/\" + tail : tail;\n}\n\nfunction parseAssetsManifest(text) {\n  let data;\n  try {\n    data = JSON.parse(String(text || \"\"));\n  } catch (error) {\n    return null;\n  }\n  if (!data || typeof data !== \"object\" || Array.isArray(data)) return null;\n  const fonts = [];\n  if (Array.isArray(data.fonts)) {\n    for (const entry of data.fonts) {\n      if (!entry || typeof entry !== \"object\") continue;\n      const family = String(entry.family || \"\").trim();\n      const file = String(entry.file || \"\").trim();\n      if (!family || !file || joinVaultPath(\"\", file) === null) continue;\n      let weight = parseInt(entry.weight, 10);\n      if (!isFinite(weight)) weight = 400;\n      weight = Math.max(100, Math.min(900, weight));\n      const style = [\"normal\", \"italic\", \"oblique\"].includes(entry.style)\n        ? entry.style\n        : \"normal\";\n      fonts.push({ family, weight, style, file });\n    }\n  }\n  const icons = {};\n  if (data.icons && typeof data.icons === \"object\" && !Array.isArray(data.icons)) {\n    for (const key of Object.keys(data.icons)) {\n      const value = data.icons[key];\n      let file = \"\";\n      let color = null;\n      if (typeof value === \"string\") {\n        file = value.trim();\n      } else if (value && typeof value === \"object\") {\n        file = String(value.file || \"\").trim();\n        if (/^#[0-9a-f]{3}([0-9a-f]{3})?$/i.test(String(value.color || \"\"))) {\n          color = String(value.color);\n        }\n      }\n      if (!key.trim() || !file || joinVaultPath(\"\", file) === null) continue;\n      icons[key] = { file, color };\n    }\n  }\n  const licenses = [];\n  if (Array.isArray(data.licenses)) {\n    for (const entry of data.licenses) {\n      const file = String(entry || \"\").trim();\n      if (file && joinVaultPath(\"\", file) !== null) licenses.push(file);\n    }\n  }\n  return { fonts, icons, licenses };\n}\n\n// Contenu interne d'un SVG (sans la balise svg externe), nettoye des\n// scripts et gestionnaires d'evenement. Retourne null si illisible.\nfunction extractSvgInner(svgText, color) {\n  const text = String(svgText || \"\")\n    .replace(/<\\?xml[\\s\\S]*?\\?>/g, \"\")\n    .replace(/<!--[\\s\\S]*?-->/g, \"\");\n  const match = text.match(/<svg\\b[^>]*>([\\s\\S]*?)<\\/svg\\s*>/i);\n  if (!match) return null;\n  let inner = match[1].trim();\n  if (!inner) return null;\n  inner = inner\n    .replace(/<script[\\s\\S]*?<\\/script\\s*>/gi, \"\")\n    .replace(/\\son\\w+\\s*=\\s*\"[^\"]*\"/gi, \"\")\n    .replace(/\\son\\w+\\s*=\\s*'[^']*'/gi, \"\")\n    .replace(/javascript:/gi, \"\");\n  if (color) inner = inner.split(\"currentColor\").join(color);\n  return inner || null;\n}\n\nfunction base64ToArrayBuffer(base64) {\n  const clean = String(base64 || \"\").replace(/\\s+/g, \"\");\n  if (!clean || !/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) return null;\n  try {\n    if (typeof atob === \"function\") {\n      const binary = atob(clean);\n      const bytes = new Uint8Array(binary.length);\n      for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);\n      return bytes.buffer;\n    }\n    if (typeof Buffer !== \"undefined\") {\n      const buf = Buffer.from(clean, \"base64\");\n      return buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength);\n    }\n  } catch (error) {\n    return null;\n  }\n  return null;\n}\n\n// Lit le manifeste et tous les fichiers references, via readText\n// (chemin normalise -> texte ou null). Ne leve jamais : l'etat\n// retourne dit ok, partial, absent ou error, avec les erreurs par\n// fichier. Les polices reviennent en base64 texte, a appliquer par\n// applyAssetFonts ; les icones en contenu SVG interne, pret pour le\n// moteur.\nasync function loadAssetsBundle(readText, folder) {\n  const base = normalizeVaultPath(folder) || \"\";\n  const state = {\n    status: \"absent\",\n    folder: base,\n    fonts: [],\n    icons: {},\n    licenses: [],\n    fontCount: 0,\n    iconCount: 0,\n    errors: [],\n  };\n  let manifestText = null;\n  try {\n    manifestText = await readText(joinVaultPath(base, \"assets.json\"));\n  } catch (error) {\n    manifestText = null;\n  }\n  if (manifestText === null || manifestText === undefined) {\n    state.errors.push(\"manifeste introuvable\");\n    return state;\n  }\n  const manifest = parseAssetsManifest(manifestText);\n  if (!manifest) {\n    state.status = \"error\";\n    state.errors.push(\"manifeste illisible\");\n    return state;\n  }\n  for (const font of manifest.fonts) {\n    let text = null;\n    try {\n      text = await readText(joinVaultPath(base, font.file));\n    } catch (error) {\n      text = null;\n    }\n    if (text === null || text === undefined || !base64ToArrayBuffer(text)) {\n      state.errors.push(\"police manquante ou illisible : \" + font.file);\n      continue;\n    }\n    state.fonts.push(Object.assign({}, font, { base64: String(text).trim() }));\n  }\n  for (const key of Object.keys(manifest.icons)) {\n    const entry = manifest.icons[key];\n    let text = null;\n    try {\n      text = await readText(joinVaultPath(base, entry.file));\n    } catch (error) {\n      text = null;\n    }\n    const inner =\n      text === null || text === undefined\n        ? null\n        : extractSvgInner(text, entry.color);\n    if (!inner) {\n      state.errors.push(\"icône manquante ou illisible : \" + entry.file);\n      continue;\n    }\n    state.icons[key] = inner;\n  }\n  for (const file of manifest.licenses || []) {\n    try {\n      const text = await readText(joinVaultPath(base, file));\n      if (text) state.licenses.push({ file, text: String(text) });\n    } catch (error) { /* licence illisible, export sans elle. */ }\n  }\n  state.fontCount = state.fonts.length;\n  state.iconCount = Object.keys(state.icons).length;\n  const wanted = manifest.fonts.length + Object.keys(manifest.icons).length;\n  if (wanted === 0) {\n    state.status = \"error\";\n    state.errors.push(\"manifeste vide\");\n  } else if (state.errors.length === 0) {\n    state.status = \"ok\";\n  } else if (state.fontCount + state.iconCount > 0) {\n    state.status = \"partial\";\n  } else {\n    state.status = \"error\";\n  }\n  return state;\n}\n\nfunction fontFaceCss(font) {\n  if (!font || !font.family || !font.base64) return \"\";\n  const clean = String(font.base64).replace(/\\s+/g, \"\");\n  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(clean)) return \"\";\n  return '@font-face { font-family: \"' + escapeCssString(font.family) +\n    '\"; font-weight: ' + (font.weight || 400) + \"; font-style: \" +\n    (font.style || \"normal\") + '; src: url(data:font/woff2;base64,' +\n    clean + ') format(\"woff2\"); }';\n}\n\nfunction escapeCssString(value) {\n  return String(value).replace(/\\\\/g, \"\\\\\\\\\").replace(/\"/g, '\\\\\"');\n}\n\n// Applique les polices du bundle au document : FontFace d'abord,\n// repli @font-face en data URI dans un element style si FontFace\n// echoue ou tarde trop. env est injectable pour les tests :\n// { document, FontFace, timeoutMs }. Retourne { loaded, faces,\n// styleEl, errors }, faces et styleEl a retirer au rechargement.\nasync function applyAssetFonts(fonts, env) {\n  const doc =\n    (env && env.document) ||\n    (typeof document !== \"undefined\" ? document : null);\n  const FontFaceCtor =\n    (env && env.FontFace) ||\n    (typeof FontFace !== \"undefined\" ? FontFace : null);\n  const timeoutMs = (env && env.timeoutMs) || 2500;\n  const result = { loaded: 0, faces: [], styleEl: null, errors: [] };\n  if (!doc || !fonts || fonts.length === 0) return result;\n  const fallbackRules = [];\n  await Promise.all(\n    fonts.map(async (font) => {\n      const buffer = base64ToArrayBuffer(font.base64);\n      let ok = false;\n      if (buffer && FontFaceCtor && doc.fonts && doc.fonts.add) {\n        try {\n          const face = new FontFaceCtor(font.family, buffer, {\n            weight: String(font.weight),\n            style: font.style,\n          });\n          await Promise.race([\n            face.load(),\n            new Promise((resolve, reject) =>\n              setTimeout(() => reject(new Error(\"delai depasse\")), timeoutMs)\n            ),\n          ]);\n          doc.fonts.add(face);\n          result.faces.push(face);\n          ok = true;\n        } catch (error) {\n          ok = false;\n        }\n      }\n      if (!ok && font.base64) {\n        const rule = fontFaceCss(font);\n        if (rule) fallbackRules.push(rule);\n        ok = true;\n      }\n      if (ok) result.loaded++;\n      else result.errors.push(\"police non chargee : \" + font.family);\n    })\n  );\n  if (fallbackRules.length && doc.createElement && doc.head) {\n    const styleEl = doc.createElement(\"style\");\n    styleEl.id = \"cm-assets-fonts\";\n    styleEl.textContent = fallbackRules.join(\"\\n\");\n    doc.head.appendChild(styleEl);\n    result.styleEl = styleEl;\n  }\n  return result;\n}\n\nfunction assetsStateLabel(state) {\n  if (!state || state.status === \"inconnu\") {\n    return \"Non chargés\";\n  }\n  const folder = state.folder || DEFAULT_SETTINGS.assetsFolder;\n  if (state.status === \"ok\" || state.status === \"partial\") {\n    let label = folder + \" : \" + state.fontCount +\n      \" polices, \" + state.iconCount + \" icônes\";\n    if (state.status === \"partial\" && state.errors.length) {\n      label += \". Manquants : \" + state.errors.join(\" ; \");\n    }\n    return label;\n  }\n  return \"Repli générique, manifeste absent ou illisible : \" + folder;\n}\n\n// ---------------------------------------------------------------------------\n// Lecture d'une note carte : frontmatter YAML simple et sections markdown.\n// Le parseur couvre le sous-ensemble utile ici : scalaires, listes en ligne\n// [a, b], listes en bloc \"- item\", et listes de petits objets \"- cle: valeur\".\n// Tout le reste est conserve tel quel dans le contenu brut, jamais reformate.\n// ---------------------------------------------------------------------------\n\nfunction parseScalar(raw) {\n  const value = String(raw).trim();\n  if (value === \"\") return \"\";\n  if (\n    (value.startsWith('\"') && value.endsWith('\"')) ||\n    (value.startsWith(\"'\") && value.endsWith(\"'\"))\n  ) {\n    return value.slice(1, -1);\n  }\n  if (value.startsWith(\"[\") && value.endsWith(\"]\")) {\n    const inner = value.slice(1, -1).trim();\n    if (!inner) return [];\n    return inner.split(\",\").map((part) => parseScalar(part));\n  }\n  if (/^(true|false)$/i.test(value)) return value.toLowerCase() === \"true\";\n  if (/^-?\\d+(\\.\\d+)?$/.test(value)) return Number(value);\n  return value;\n}\n\nfunction splitFrontmatter(content) {\n  const text = String(content || \"\");\n  const match = text.match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---[ \\t]*\\r?\\n?/);\n  if (!match) return { frontmatterRaw: \"\", body: text, hasFrontmatter: false };\n  return {\n    frontmatterRaw: match[1],\n    body: text.slice(match[0].length),\n    hasFrontmatter: true,\n  };\n}\n\nfunction parseFrontmatter(raw) {\n  const data = {};\n  const lines = String(raw || \"\").split(/\\r?\\n/);\n  let currentKey = null;\n  let currentItem = null;\n  for (const line of lines) {\n    if (!line.trim() || line.trim().startsWith(\"#\")) continue;\n    const itemMatch = line.match(/^(\\s*)-\\s+(.*)$/);\n    if (itemMatch && currentKey) {\n      if (!Array.isArray(data[currentKey])) data[currentKey] = [];\n      const rest = itemMatch[2];\n      const kv = rest.match(/^([^:\\s][^:]*):\\s*(.*)$/);\n      if (kv) {\n        currentItem = {};\n        currentItem[kv[1].trim()] = parseScalar(kv[2]);\n        data[currentKey].push(currentItem);\n      } else {\n        currentItem = null;\n        data[currentKey].push(parseScalar(rest));\n      }\n      continue;\n    }\n    const nestedMatch = line.match(/^\\s+([^:\\s][^:]*):\\s*(.*)$/);\n    if (nestedMatch && currentItem) {\n      currentItem[nestedMatch[1].trim()] = parseScalar(nestedMatch[2]);\n      continue;\n    }\n    const keyMatch = line.match(/^([^:\\s][^:]*):\\s*(.*)$/);\n    if (keyMatch) {\n      currentKey = keyMatch[1].trim();\n      currentItem = null;\n      const value = keyMatch[2];\n      data[currentKey] = value.trim() === \"\" ? \"\" : parseScalar(value);\n    }\n  }\n  return data;\n}\n\nfunction splitSections(body) {\n  const sections = [];\n  const lines = String(body || \"\").split(/\\r?\\n/);\n  let current = { heading: \"\", level: 0, lines: [] };\n  sections.push(current);\n  for (const line of lines) {\n    const match = line.match(/^(#{1,6})\\s+(.*)$/);\n    if (match) {\n      current = { heading: match[2].trim(), level: match[1].length, lines: [] };\n      sections.push(current);\n    } else {\n      current.lines.push(line);\n    }\n  }\n  return sections.map((section) => ({\n    heading: section.heading,\n    level: section.level,\n    text: section.lines.join(\"\\n\").replace(/^\\n+|\\n+$/g, \"\"),\n  }));\n}\n\nfunction findSection(sections, names) {\n  const wanted = names.map(normalizeKey);\n  return sections.find((section) => wanted.includes(normalizeKey(section.heading))) || null;\n}\n\nconst TEXT_HEADINGS = [\"Texte\", \"Text\", \"Effet\", \"Effect\", \"Description\"];\nconst FLAVOR_HEADINGS = [\"Saveur\", \"Flavor\", \"Flavour\", \"Citation\"];\nconst DECISION_HEADINGS = [\"Décisions\", \"Decisions\", \"Decision\", \"Historique\"];\nconst QUESTION_HEADINGS = [\"Questions\", \"Questions ouvertes\", \"Open questions\"];\n\nfunction questionText(item) {\n  if (item === null || item === undefined) return \"\";\n  if (typeof item === \"object\") {\n    return firstText(item, [\"texte\", \"text\", \"question\", \"libelle\", \"label\", \"titre\", \"title\"]);\n  }\n  return asText(item);\n}\n\nfunction extractOpenQuestions(frontmatter, sections) {\n  const questions = [];\n  const seen = new Set();\n  const add = (item, source, attributionForcee) => {\n    const text = questionText(item);\n    if (!text) return;\n    const key = normalizeKey(text);\n    if (seen.has(key)) return;\n    seen.add(key);\n    const attribution = attributionForcee ||\n      (item && typeof item === \"object\"\n        ? firstText(item, [\"attribution\", \"auteur\", \"author\", \"par\", \"by\", \"source\"])\n        : \"\");\n    questions.push({ texte: text, attribution, source });\n  };\n  for (const key of [\"questions_ouvertes\", \"open_questions\", \"questions\"]) {\n    for (const item of asArray(frontmatter[key])) add(item, \"frontmatter\");\n  }\n  const section = findSection(sections, QUESTION_HEADINGS);\n  if (section) {\n    // Format reel des notes : un sous-titre par question, avec des\n    // puces Statut et Source. splitSections a deja separe chaque\n    // sous-titre en section propre, on lit les sections suivantes.\n    const indexSection = sections.indexOf(section);\n    let blocs = 0;\n    for (let i = indexSection + 1; i < sections.length; i++) {\n      const sous = sections[i];\n      if (sous.level <= section.level) break;\n      blocs += 1;\n      if (!/Statut\\s*:\\s*ouverte/i.test(sous.text)) continue;\n      const sourceMatch = sous.text.match(/^\\s*-\\s*Source\\s*:\\s*(.+)$/im);\n      add(sous.heading, \"body\", sourceMatch ? sourceMatch[1].trim() : \"\");\n    }\n    if (!blocs) {\n      for (const line of section.text.split(/\\r?\\n/)) {\n        const open = line.match(/^\\s*-\\s*\\[\\s\\]\\s*(.+)$/);\n        if (open) {\n          add(open[1], \"body\");\n          continue;\n        }\n        if (/^\\s*-\\s*\\[[xX]\\]/.test(line)) continue;\n        const plain = line.match(/^\\s*-\\s+(.+)$/);\n        if (plain && !section.text.includes(\"[ ]\")) add(plain[1], \"body\");\n      }\n    }\n  }\n  return questions;\n}\n\nfunction parseCardContent(path, content) {\n  const { frontmatterRaw, body, hasFrontmatter } = splitFrontmatter(content);\n  const frontmatter = parseFrontmatter(frontmatterRaw);\n  const sections = splitSections(body);\n  const textSection = findSection(sections, TEXT_HEADINGS);\n  const flavorSection = findSection(sections, FLAVOR_HEADINGS);\n  let texte = textSection ? textSection.text : firstText(frontmatter, [\"texte\", \"text\", \"effet\"]);\n  if (!texte && !textSection) {\n    const intro = sections.find((section) => section.level === 0);\n    texte = intro ? intro.text : \"\";\n  }\n  const saveur = flavorSection\n    ? flavorSection.text\n    : firstText(frontmatter, [\"saveur\", \"flavor\", \"flavour\"]);\n  const titre = firstText(frontmatter, [\"nom\", \"name\", \"titre\", \"title\"]);\n  const statut = firstText(frontmatter, [\"statut\", \"status\", \"etat\"]);\n  const questionsOuvertes = extractOpenQuestions(frontmatter, sections);\n  const card = {\n    path,\n    id: firstText(frontmatter, [\"id\", \"code\", \"ref\"]),\n    titre,\n    title: titre,\n    statut,\n    status: statut,\n    set: firstText(frontmatter, [\"set\", \"collection\", \"serie\"]),\n    forme: firstText(frontmatter, [\"forme\", \"shape\", \"type\", \"format\"]),\n    projet_chemin: asArray(frontmatter.projet_chemin),\n    departement_type: frontmatter.departement_type,\n    interets: asArray(frontmatter.interets),\n    traits: asArray(frontmatter.traits),\n    passif: frontmatter.passif,\n    ovales: frontmatter.ovales,\n    stats_depart: frontmatter.stats_depart,\n    porte: frontmatter.porte,\n    piste: frontmatter.piste,\n    nombre_base: frontmatter.nombre_base,\n    declencheuse: frontmatter.declencheuse,\n    persistant: frontmatter.persistant,\n    obligatoire: frontmatter.obligatoire,\n    badge_creux: frontmatter.badge_creux,\n    deblocage_dans_boite: frontmatter.deblocage_dans_boite,\n    age: firstText(frontmatter, [\"age\", \"âge\", \"tranche_age\"]),\n    points_action: frontmatter.points_action,\n    cout: frontmatter.cout !== undefined ? frontmatter.cout : frontmatter[\"coût\"],\n    tag: frontmatter.tag !== undefined ? frontmatter.tag : frontmatter.tags,\n    deblocage: firstText(frontmatter, [\"deblocage\", \"déblocage\", \"unlock\", \"condition\"]),\n    choix_chantier: asArray(frontmatter.choix_chantier),\n    texte,\n    text: texte,\n    saveur,\n    flavor: saveur,\n    questionsOuvertes,\n    openQuestions: questionsOuvertes,\n    frontmatter,\n    data: frontmatter,\n    body,\n    sections,\n    hasFrontmatter,\n    rawContent: String(content || \"\"),\n  };\n  if (typeof Core !== \"undefined\" && Core && Core.parseNote) {\n    try {\n      const parsed = Core.parseNote(String(content || \"\"));\n      const keep = { path: card.path, titre: card.titre, title: card.title,\n        statut: card.statut, status: card.status, texte: card.texte,\n        text: card.text, saveur: card.saveur, flavor: card.flavor,\n        questionsOuvertes: card.questionsOuvertes,\n        openQuestions: card.openQuestions, frontmatter: card.frontmatter,\n        data: card.data, body: card.body, sections: card.sections,\n        hasFrontmatter: card.hasFrontmatter, rawContent: card.rawContent };\n      Object.assign(card, parsed, keep);\n      card.nom = parsed.nom || card.titre;\n      card.titre = card.nom; card.title = card.nom;\n      if (!card.texte && parsed._texte) { card.texte = parsed._texte; card.text = parsed._texte; }\n      if (!card.saveur && parsed._saveur) { card.saveur = parsed._saveur; card.flavor = parsed._saveur; }\n    } catch (e) { card.coreParseError = String(e && e.message || e); }\n  }\n  card.statutBrut = statut;\n  if (card.statut === \"confirmee\") {\n    card.statut = \"approuvee\";\n    card.status = \"approuvee\";\n  }\n  // Obligatoire et badge creux, meme sens prouve : 7 cartes,\n  // toujours les deux ensemble, regles 22 nov. 2026, badge\n  // creux marque des obligatoires. Lecture tolerante OU,\n  // un seul controle, ecriture des deux champs en accord.\n  const obligatoire = Boolean(frontmatter.obligatoire ||\n    frontmatter.badge_creux);\n  card.obligatoire = obligatoire;\n  card.badge_creux = obligatoire;\n  return card;\n}\n\n// ---------------------------------------------------------------------------\n// Vocabulaire reel des notes et familles de filtres.\n// Aucun champ chantier, aucun champ titre dans les notes : le nom\n// vit dans nom, le chantier se derive de quatre champs.\n// ---------------------------------------------------------------------------\n\n// 1er janv. 2027, Nicolas : juste approuvee existe. Une note\n// confirmee se lit approuvee, jamais reecrite sans feu vert.\nconst STATUTS = [\n  { value: \"a_reviser\", label: \"À réviser\" },\n  { value: \"approuvee\", label: \"Approuvée\" },\n];\nconst STATUT_LABELS = { a_reviser: \"À réviser\", approuvee: \"Approuvée\" };\nconst FORMES_LABELS = {\n  evenement: \"Événement\", projet: \"Projet\", departement: \"Département\",\n  employe: \"Employé\", type: \"Type\",\n};\nconst CHANTIERS = (typeof Core !== \"undefined\" && Core && Core.CHANTIERS) ||\n  [\"Projets\", \"Offre\", \"Demande\", \"RH\", \"IT\", \"Finances\"];\nconst CARACTERISTIQUES = (typeof Core !== \"undefined\" && Core && Core.CARAC_NAMES) ||\n  [\"Social\", \"Environnemental\", \"Gouvernance\", \"Légal\", \"Criminel\", \"Performance\"];\n\n// Union ordonnee des quatre champs qui portent un chantier.\nfunction chantiersDerives(card) {\n  const vus = new Set();\n  const ajouter = (valeur) => {\n    for (const item of asArray(valeur)) {\n      const texte = asText(item);\n      if (CHANTIERS.includes(texte)) vus.add(texte);\n    }\n  };\n  ajouter(card.choix_chantier);\n  ajouter(card.projet_chemin);\n  ajouter(card.departement_type);\n  ajouter(card.interets);\n  return CHANTIERS.filter((chantier) => vus.has(chantier));\n}\n\nfunction caracteristiques(card) {\n  return asArray(card.tag).map(asText).filter(Boolean);\n}\n\nfunction texteRechercheCarte(card) {\n  return [\n    card.nom, card.titre, card.id, card.texte, card.saveur,\n    caracteristiques(card).join(\" \"),\n    (card.questionsOuvertes || []).map((q) => q.texte).join(\" \"),\n  ].join(\" \");\n}\n\nconst FAMILLES_FILTRES = [\n  { key: \"statut\", label: \"Statut\", options: STATUTS.map((s) => s.value),\n    labels: STATUT_LABELS, values: (card) => (card.statut ? [card.statut] : []) },\n  { key: \"set\", label: \"Set\", values: (card) => (card.set ? [card.set] : []) },\n  { key: \"forme\", label: \"Forme\", options: Object.keys(FORMES_LABELS),\n    labels: FORMES_LABELS, values: (card) => (card.forme ? [card.forme] : []) },\n  { key: \"age\", label: \"Âge\", options: [\"1\", \"2\", \"3\", \"4\", \"sans\"],\n    labels: { sans: \"Sans âge\" },\n    values: (card) => [card.age === \"\" || card.age === null || card.age === undefined\n      ? \"sans\" : String(card.age)] },\n  { key: \"chantier\", label: \"Chantier\", options: CHANTIERS.slice(),\n    values: (card) => chantiersDerives(card) },\n  { key: \"caracteristique\", label: \"Caractéristique\",\n    options: CARACTERISTIQUES.slice(), values: (card) => caracteristiques(card) },\n  { key: \"questions\", label: \"Questions\", options: [\"avec\", \"sans\"],\n    labels: { avec: \"Avec questions\", sans: \"Sans question\" },\n    values: (card) => [card.questionsOuvertes.length > 0 ? \"avec\" : \"sans\"] },\n  { key: \"obligatoire\", label: \"Obligatoire\", options: [\"oui\", \"non\"],\n    labels: { oui: \"Obligatoire\", non: \"Non obligatoire\" },\n    values: (card) => [card.obligatoire ? \"oui\" : \"non\"] },\n  { key: \"persistant\", label: \"Persistant\", options: [\"oui\", \"non\"],\n    labels: { oui: \"Persistant\", non: \"Non persistant\" },\n    values: (card) => [card.persistant ? \"oui\" : \"non\"] },\n  { key: \"departement\", label: \"Département\",\n    options: CHANTIERS.concat([\"sans\"]),\n    labels: { sans: \"Sans département\" },\n    values: (card) => [asText(card.departement_type) || \"sans\"] },\n  { key: \"points_action\", label: \"Points d'action\",\n    options: [\"0\", \"1\", \"2\", \"3\", \"4\", \"sans\"],\n    labels: { sans: \"Sans points\" },\n    values: (card) => [card.points_action === undefined ||\n      card.points_action === null || card.points_action === \"\"\n      ? \"sans\" : String(card.points_action)] },\n  { key: \"cout\", label: \"Coût\",\n    options: (cards) => Array.from(new Set(cards.map((card) =>\n      coutCarte(card) === null ? \"sans\" : String(coutCarte(card)))))\n      .sort((a, b) => a === \"sans\" ? 1 : b === \"sans\" ? -1 :\n        Number(a) - Number(b)),\n    labels: { sans: \"Sans coût\" },\n    values: (card) => [coutCarte(card) === null\n      ? \"sans\" : String(coutCarte(card))] },\n  { key: \"passif\", label: \"Passif\",\n    options: [\"ap\", \"ep\", \"activer\", \"bureau\", \"sans\"],\n    labels: { sans: \"Sans passif\" },\n    values: (card) => [asText(card.passif) || \"sans\"] },\n];\n\n// Le champ cout reel du frontmatter, porte par les employes.\n// Il sert a la famille de filtre Cout et a la fiche, jamais a\n// l'Apercu : le cout moyen de l'Apercu, ce sont des points\n// d'action, rappel de Nicolas le 31 dec. 2026.\nfunction coutCarte(card) {\n  if (!card || card.cout === undefined || card.cout === null ||\n      card.cout === \"\") return null;\n  const nombre = Number(card.cout);\n  return Number.isFinite(nombre) ? nombre : null;\n}\n\n// Points d'action d'une carte, champ points_action. Zero est\n// une vraie valeur, absent ou illisible vaut null, jamais zero\n// invente.\n// Deblocage compose depuis la conception : bouton par chantier,\n// champ requis facultatif a cote, age requis separe. Ordre des\n// branches d'origine preserve, round trip sans changement\n// identique, branches inconnues conservees telles quelles.\nfunction branchesDeblocage(card) {\n  if (typeof Core !== \"undefined\" && Core && Core.parseDeblocage) {\n    return Core.parseDeblocage(card && card.deblocage);\n  }\n  return [];\n}\nfunction requisChantiers(card) {\n  const requis = {};\n  for (const [nom, niveau] of branchesDeblocage(card)) {\n    if (CHANTIERS.includes(nom)) requis[nom] = niveau;\n  }\n  return requis;\n}\nfunction ageRequis(card) {\n  for (const [nom, niveau] of branchesDeblocage(card)) {\n    if (nom.toLowerCase().indexOf(\"âge\") === 0) return niveau;\n  }\n  const brut = String((card && card.deblocage) || \"\").trim();\n  return /^\\d+$/.test(brut) ? Number(brut) : null;\n}\nfunction composerDeblocage(card, requis, ageReq) {\n  const brut = String((card && card.deblocage) || \"\").trim();\n  if (/^\\d+$/.test(brut) && !Object.keys(requis || {}).length) {\n    return ageReq === \"\" || ageReq === null || ageReq === undefined\n      ? \"\" : String(ageReq);\n  }\n  const branches = [];\n  const vus = new Set();\n  for (const [nom, niveau] of branchesDeblocage(card)) {\n    if (CHANTIERS.includes(nom)) {\n      vus.add(nom);\n      const valeur = requis ? requis[nom] : niveau;\n      if (valeur !== \"\" && valeur !== null && valeur !== undefined) {\n        branches.push(nom + \" \" + valeur);\n      }\n    } else if (nom.toLowerCase().indexOf(\"âge\") === 0) {\n      vus.add(\"âge\");\n      if (ageReq !== \"\" && ageReq !== null && ageReq !== undefined) {\n        branches.push(\"âge \" + ageReq);\n      }\n    } else {\n      branches.push(nom + \" \" + niveau);\n    }\n  }\n  for (const chantier of CHANTIERS) {\n    const valeur = requis ? requis[chantier] : undefined;\n    if (!vus.has(chantier) && valeur !== \"\" && valeur !== null &&\n        valeur !== undefined) {\n      branches.push(chantier + \" \" + valeur);\n    }\n  }\n  if (!vus.has(\"âge\") && ageReq !== \"\" && ageReq !== null &&\n      ageReq !== undefined) {\n    branches.push(\"âge \" + ageReq);\n  }\n  return branches.join(\" ou \");\n}\n\nfunction pointsCarte(card) {\n  if (!card || card.points_action === undefined ||\n      card.points_action === null || card.points_action === \"\") return null;\n  const nombre = Number(card.points_action);\n  return Number.isFinite(nombre) ? nombre : null;\n}\n\nfunction statsPoints(cards) {\n  const avec = cards.map(pointsCarte).filter((points) => points !== null);\n  const somme = avec.reduce((total, points) => total + points, 0);\n  return {\n    n: avec.length,\n    somme,\n    moyenne: avec.length ? somme / avec.length : null,\n  };\n}\n\n// Resume Apercu compresse, demande 1er janv. 2027 : nombre,\n// barre verticale, moyenne en points d'action, virgule\n// francaise, aucun signe de dollar, aucun mot en trop.\n// Denominateur en petit entre parentheses quand seul un\n// sous-ensemble a des points, sans lui la moyenne trompe.\n// Aucun point dit \"aucun\", jamais zero invente.\nfunction moyenneApercu(total, stats) {\n  if (!stats || !stats.n || stats.moyenne === null ||\n      stats.moyenne === undefined) {\n    return { texte: \"aucun\", suffixe: \"\" };\n  }\n  return {\n    texte: stats.moyenne.toFixed(2).replace(\".\", \",\"),\n    suffixe: stats.n === total ? \"\" : \"(\" + stats.n + \")\",\n  };\n}\n\nfunction formatResumeCout(total, stats) {\n  const moyenne = moyenneApercu(total, stats);\n  return total + \" | \" + moyenne.texte +\n    (moyenne.suffixe ? \" \" + moyenne.suffixe : \"\");\n}\n\nconst moteurFiltres = FiltresPartages.createEngine(FAMILLES_FILTRES, texteRechercheCarte);\nconst TRIS = [\n  { value: \"id\", label: \"Id\" },\n  { value: \"titre\", label: \"Titre\" },\n  { value: \"age\", label: \"Âge\" },\n  { value: \"statut\", label: \"Statut\" },\n];\n\nfunction emptyFilters() {\n  const filtres = moteurFiltres.empty();\n  filtres.tri = \"id\";\n  return filtres;\n}\n\nfunction normaliserFiltres(filters) {\n  const filtres = moteurFiltres.normaliser(filters);\n  filtres.tri = TRIS.some((tri) => tri.value === (filters && filters.tri))\n    ? filters.tri : \"id\";\n  return filtres;\n}\n\nfunction filterOptions(cards, key) {\n  return moteurFiltres.options(cards, key);\n}\n\nfunction applyFilters(cards, filters) {\n  return moteurFiltres.apply(cards, normaliserFiltres(filters));\n}\n\n// Compte affiche sur un chip egale compte resultant si on bascule\n// ce chip, multi-choix et recherche inclus.\nfunction filterOptionCounts(cards, filters, key) {\n  return moteurFiltres.counts(cards, normaliserFiltres(filters), key);\n}\n\nfunction questionOptionCounts(cards, filters) {\n  return filterOptionCounts(cards, filters, \"questions\");\n}\n\nfunction counters(cards) {\n  return {\n    total: cards.length,\n    aReviser: cards.filter((card) => card.statut === \"a_reviser\").length,\n    approuvees: cards.filter((card) => card.statut === \"approuvee\").length,\n    questions: cards.reduce((sum, card) => sum + card.questionsOuvertes.length, 0),\n    avecQuestions: cards.filter((card) => card.questionsOuvertes.length > 0).length,\n  };\n}\n\nfunction comparerId(a, b) {\n  return String(a.id || a.path).localeCompare(String(b.id || b.path), \"fr\",\n    { numeric: true });\n}\n\nfunction trierCartes(cards, tri) {\n  const copie = cards.slice();\n  if (tri === \"titre\") {\n    copie.sort((a, b) => String(a.nom || a.titre || \"\").localeCompare(\n      String(b.nom || b.titre || \"\"), \"fr\") || comparerId(a, b));\n  } else if (tri === \"age\") {\n    const rang = (card) => {\n      const age = Number(card.age);\n      return Number.isFinite(age) && card.age !== \"\" && card.age != null ? age : 99;\n    };\n    copie.sort((a, b) => rang(a) - rang(b) || comparerId(a, b));\n  } else if (tri === \"statut\") {\n    const rang = (card) => {\n      const index = STATUTS.findIndex((s) => s.value === card.statut);\n      return index === -1 ? 99 : index;\n    };\n    copie.sort((a, b) => rang(a) - rang(b) || comparerId(a, b));\n  } else {\n    copie.sort(comparerId);\n  }\n  return copie;\n}\n\n// File En cours : les cartes a_reviser, puis les cartes avec\n// questions pending (Statut ouverte dans le format reel) pas\n// encore dans la file, ordre id dans chaque groupe, sans doublon.\n// Deux categories, une seule file, comme la file de revision de\n// la 0.4.0 renommee En cours.\nfunction fileEnCours(cards) {\n  const aReviser = trierCartes(\n    cards.filter((card) => card.statut === \"a_reviser\"), \"id\");\n  const deja = new Set(aReviser.map((card) => card.path));\n  const avecQuestions = trierCartes(\n    cards.filter((card) => card.questionsOuvertes.length > 0 && !deja.has(card.path)),\n    \"id\");\n  return aReviser.concat(avecQuestions);\n}\n\n// Alias garde pour les tests et appels existants.\nfunction fileRevision(cards) { return fileEnCours(cards); }\n\n// Agregations pour l'Apercu, calculees sur l'ensemble passe (les\n// cartes filtrees) : par valeur, nombre de cartes, denominateur\n// et cout moyen en points d'action sur les seules cartes qui\n// ont des points, avec leur nombre. Analogue livres : nombre\n// et moyenne.\nfunction agregations(cards) {\n  const resultat = {};\n  for (const famille of FAMILLES_FILTRES) {\n    const lignes = [];\n    for (const valeur of moteurFiltres.options(cards, famille.key)) {\n      const membres = cards.filter((card) =>\n        (famille.values(card) || []).map(String).includes(String(valeur)));\n      const points = statsPoints(membres);\n      lignes.push({\n        valeur,\n        compte: membres.length,\n        denominateur: cards.length,\n        pointsN: points.n,\n        pointsSomme: points.somme,\n        coutMoyen: points.moyenne,\n      });\n    }\n    resultat[famille.key] = lignes;\n  }\n  return resultat;\n}\n\nfunction setsResume(cards) {\n  const parSet = new Map();\n  for (const card of cards) {\n    const nom = card.set || \"Sans set\";\n    if (!parSet.has(nom)) parSet.set(nom, []);\n    parSet.get(nom).push(card);\n  }\n  return Array.from(parSet.entries())\n    .sort((a, b) => a[0].localeCompare(b[0], \"fr\"))\n    .map(([nom, cartes]) => {\n      const formes = {};\n      for (const card of cartes) formes[card.forme] = (formes[card.forme] || 0) + 1;\n      return {\n        nom,\n        total: cartes.length,\n        approuvees: cartes.filter((card) => card.statut === \"approuvee\").length,\n        aReviser: cartes.filter((card) => card.statut === \"a_reviser\").length,\n        questions: cartes.reduce((sum, card) => sum + card.questionsOuvertes.length, 0),\n        formes,\n      };\n    });\n}\n\n// ---------------------------------------------------------------------------\n// Écriture chirurgicale : on ne touche que les lignes des champs modifies\n// et le corps des sections modifiees. Tout le reste, attribution comprise,\n// est recopie a l'identique.\n// ---------------------------------------------------------------------------\n\nfunction yamlScalar(value) {\n  if (value === null || value === undefined) return \"\";\n  if (typeof value === \"number\" || typeof value === \"boolean\") return String(value);\n  const text = String(value);\n  if (text === \"\") return '\"\"';\n  if (/[:#\\[\\]{},&*!|>'\"%@`]/.test(text) || /^\\s|\\s$/.test(text) || /^-/.test(text)) {\n    return '\"' + text.replace(/\\\\/g, \"\\\\\\\\\").replace(/\"/g, '\\\\\"') + '\"';\n  }\n  return text;\n}\n\nfunction yamlLinesFor(key, value) {\n  if (Array.isArray(value)) {\n    if (value.length === 0) return [key + \": []\"];\n    return [key + \":\"].concat(value.map((item) => \"  - \" + yamlScalar(questionText(item) || item)));\n  }\n  return [key + \": \" + yamlScalar(value)];\n}\n\n// Remplace (ou ajoute) une cle de frontmatter par l'ecriture\n// chirurgicale du module partage : seuls les champs modifies\n// sont reecrits, toutes les autres lignes preservees octet pour\n// octet, cle en double refusee proprement au lieu d'etre\n// devinee. Sans frontmatter du tout, on en cree un, seul cas\n// que le module partage ne couvre pas. Les sous-cles imbriquees\n// (stats_depart, porte, piste) restent locales plus bas, le\n// module partage ne connait que les champs de premier niveau.\nfunction setFrontmatterKey(content, key, value) {\n  const text = String(content);\n  const propre = Array.isArray(value)\n    ? value.map((item) => questionText(item) || item)\n    : value;\n  if (!/^---\\r?\\n/.test(text)) {\n    return \"---\\n\" + yamlLinesFor(key, propre).join(\"\\n\") +\n      \"\\n---\\n\\n\" + text.replace(/^\\n+/, \"\");\n  }\n  const champs = {};\n  champs[key] = propre;\n  return EcriturePartagee.appliquerEditionFrontmatter(text, champs);\n}\n\n// Remplace le corps d'une section titree, en gardant le titre et tout le\n// reste du document. Cree la section a la fin si elle est absente.\nfunction setSectionText(content, headings, newText, defaultHeading) {\n  const lines = String(content).split(/\\r?\\n/);\n  const wanted = headings.map(normalizeKey);\n  let start = -1;\n  let end = lines.length;\n  let level = 2;\n  for (let i = 0; i < lines.length; i++) {\n    const match = lines[i].match(/^(#{1,6})\\s+(.*)$/);\n    if (!match) continue;\n    if (start === -1 && wanted.includes(normalizeKey(match[2]))) {\n      start = i;\n      level = match[1].length;\n    } else if (start !== -1 && match[1].length <= level) {\n      end = i;\n      break;\n    }\n  }\n  const bodyLines = String(newText || \"\").replace(/\\r\\n/g, \"\\n\").split(\"\\n\");\n  if (start === -1) {\n    const base = String(content).replace(/\\s+$/, \"\");\n    return base + \"\\n\\n## \" + defaultHeading + \"\\n\\n\" + bodyLines.join(\"\\n\") + \"\\n\";\n  }\n  const before = lines.slice(0, start + 1);\n  const after = lines.slice(end);\n  const middle = [\"\"].concat(bodyLines, [\"\"]);\n  return before.concat(middle, after).join(\"\\n\").replace(/\\n{3,}/g, \"\\n\\n\");\n}\n\n// Ajoute une ligne a la section Decisions, sans jamais reecrire les\n// lignes existantes (attribution preservee).\nfunction appendDecision(content, line) {\n  const lines = String(content).split(/\\r?\\n/);\n  const wanted = DECISION_HEADINGS.map(normalizeKey);\n  let start = -1;\n  let end = lines.length;\n  let level = 2;\n  for (let i = 0; i < lines.length; i++) {\n    const match = lines[i].match(/^(#{1,6})\\s+(.*)$/);\n    if (!match) continue;\n    if (start === -1 && wanted.includes(normalizeKey(match[2]))) {\n      start = i;\n      level = match[1].length;\n    } else if (start !== -1 && match[1].length <= level) {\n      end = i;\n      break;\n    }\n  }\n  if (start === -1) {\n    const base = String(content).replace(/\\s+$/, \"\");\n    return base + \"\\n\\n## Décisions\\n\\n\" + line + \"\\n\";\n  }\n  let insertAt = end;\n  while (insertAt > start + 1 && lines[insertAt - 1].trim() === \"\") insertAt--;\n  const out = lines.slice(0, insertAt).concat([line], lines.slice(insertAt));\n  return out.join(\"\\n\");\n}\n\n// Ferme une question seulement sur demande explicite.\nfunction closeQuestion(content, card, question) {\n  let text = String(content);\n  const escaped = question.texte.replace(/[.*+?^${}()|[\\]\\\\]/g, \"\\\\$&\");\n  const checkbox = new RegExp(\"^(\\\\s*-\\\\s*)\\\\[\\\\s\\\\](\\\\s*\" + escaped + \"\\\\s*)$\", \"m\");\n  if (checkbox.test(text)) {\n    return text.replace(checkbox, \"$1[x]$2\");\n  }\n  // Format reel : sous-titre de la question, puce Statut ouverte\n  // passee a fermee dans ce bloc seulement.\n  const lignes = text.split(/\\r?\\n/);\n  let dansBloc = false;\n  for (let i = 0; i < lignes.length; i++) {\n    if (/^###\\s+/.test(lignes[i])) {\n      dansBloc = normalizeKey(lignes[i].replace(/^###\\s+/, \"\")) ===\n        normalizeKey(question.texte);\n      continue;\n    }\n    if (/^#{1,2}\\s+/.test(lignes[i])) dansBloc = false;\n    if (dansBloc && /^\\s*-\\s*Statut\\s*:\\s*ouverte\\s*$/i.test(lignes[i])) {\n      lignes[i] = lignes[i].replace(/ouverte/i, \"fermée\");\n      return lignes.join(\"\\n\");\n    }\n  }\n  for (const key of [\"questions_ouvertes\", \"open_questions\", \"questions\"]) {\n    const items = asArray(card.frontmatter[key]);\n    if (items.some((item) => normalizeKey(questionText(item)) === normalizeKey(question.texte))) {\n      const remaining = items\n        .filter((item) => normalizeKey(questionText(item)) !== normalizeKey(question.texte))\n        .map((item) => questionText(item) || item);\n      text = setFrontmatterKey(text, key, remaining);\n      break;\n    }\n  }\n  return text;\n}\n\n// Reponse chat a une question pending, ecrite au bon endroit du\n// format reel : dans le bloc sous-titre de la question, la puce\n// Statut passe a fermee et la puce Reponse recoit le texte date,\n// puis un bloc Decisions attribue reponse_nicolas garde le texte\n// exact. Chirurgical : seules ces lignes bougent, tout le reste,\n// attribution comprise, est recopie a l'identique. Sans bloc\n// sous-titre (checkbox ou frontmatter), repli appendDecision et\n// closeQuestion existants. Renvoie { content, bloc } ou bloc est\n// le texte exact ajoute dans Decisions, pour l'annulation.\nfunction buildReponseQuestion(content, card, question, texte, date) {\n  const jour = date || new Date().toISOString().slice(0, 10);\n  const reponse = String(texte || \"\").trim();\n  if (!reponse) throw new Error(\"Réponse vide.\");\n  const lignes = String(content).split(/\\r?\\n/);\n  let dansBloc = false;\n  let statutFerme = false;\n  let reponseEcrite = false;\n  const aplati = reponse.replace(/\\s*\\n\\s*/g, \" \");\n  for (let i = 0; i < lignes.length; i++) {\n    if (/^###\\s+/.test(lignes[i])) {\n      dansBloc = normalizeKey(lignes[i].replace(/^###\\s+/, \"\")) ===\n        normalizeKey(question.texte);\n      continue;\n    }\n    if (/^#{1,2}\\s+/.test(lignes[i])) dansBloc = false;\n    if (!dansBloc) continue;\n    if (!statutFerme && /^\\s*-\\s*Statut\\s*:\\s*ouverte\\s*$/i.test(lignes[i])) {\n      lignes[i] = lignes[i].replace(/ouverte/i, \"fermée\");\n      statutFerme = true;\n    } else if (!reponseEcrite &&\n        /^\\s*-\\s*Réponse\\s*:/i.test(lignes[i])) {\n      lignes[i] = \"- Réponse : \" + aplati +\n        \" (Nicolas, \" + jour + \")\";\n      reponseEcrite = true;\n    }\n  }\n  let texte2 = lignes.join(\"\\n\");\n  if (statutFerme && !reponseEcrite) {\n    // Bloc sans puce Reponse : on l'ajoute a la fin du bloc.\n    const lignes2 = texte2.split(/\\r?\\n/);\n    let debut = -1;\n    let fin = lignes2.length;\n    for (let i = 0; i < lignes2.length; i++) {\n      if (/^###\\s+/.test(lignes2[i]) &&\n          normalizeKey(lignes2[i].replace(/^###\\s+/, \"\")) ===\n            normalizeKey(question.texte)) debut = i;\n      else if (debut !== -1 && /^#{1,3}\\s+/.test(lignes2[i])) { fin = i; break; }\n    }\n    if (debut !== -1) {\n      let insertAt = fin;\n      while (insertAt > debut + 1 && lignes2[insertAt - 1].trim() === \"\") insertAt--;\n      lignes2.splice(insertAt, 0,\n        \"- Réponse : \" + aplati + \" (Nicolas, \" + jour + \")\");\n      texte2 = lignes2.join(\"\\n\");\n      reponseEcrite = true;\n    }\n  }\n  const bloc = [\n    \"### Réponse du \" + jour,\n    \"\",\n    \"- Attribution : reponse_nicolas\",\n    \"- Date : \" + jour,\n    \"- Question : \" + question.texte,\n    \"- Texte exact : \" + aplati,\n  ].join(\"\\n\");\n  if (statutFerme || reponseEcrite) {\n    return { content: appendDecision(texte2, bloc), bloc };\n  }\n  // Repli formats checkbox et frontmatter.\n  let repli = appendDecision(String(content), bloc);\n  const fresh = parseCardContent(card.path, repli);\n  repli = closeQuestion(repli, fresh, question);\n  return { content: repli, bloc };\n}\n\n// Annulation du bloc exact insere : retire le bloc Decisions\n// seulement s'il est present une seule fois, mot pour mot.\n// Sinon refuse et ne change rien, comme l'explorateur.\nfunction retirerBlocExact(content, bloc) {\n  const texte = String(content);\n  const premier = texte.indexOf(bloc);\n  if (premier === -1 || texte.indexOf(bloc, premier + 1) !== -1) return null;\n  let avant = texte.slice(0, premier);\n  let apres = texte.slice(premier + bloc.length);\n  if (avant.endsWith(\"\\n\\n\")) avant = avant.slice(0, -1);\n  if (apres.startsWith(\"\\n\")) apres = apres.slice(1);\n  return avant + apres;\n}\n\n// Annulation complete d'une reponse chat : retire le bloc\n// Decisions exact, rouvre le Statut du bloc question et remet la\n// puce Reponse a aucune. Chaque etape doit reussir exactement,\n// sinon null et rien ne change.\nfunction annulerReponseQuestion(content, question, bloc) {\n  const sansBloc = retirerBlocExact(content, bloc);\n  if (sansBloc === null) return null;\n  const lignes = sansBloc.split(/\\r?\\n/);\n  let dansBloc = false;\n  let statut = false;\n  let reponse = false;\n  for (let i = 0; i < lignes.length; i++) {\n    if (/^###\\s+/.test(lignes[i])) {\n      dansBloc = normalizeKey(lignes[i].replace(/^###\\s+/, \"\")) ===\n        normalizeKey(question.texte);\n      continue;\n    }\n    if (/^#{1,2}\\s+/.test(lignes[i])) dansBloc = false;\n    if (!dansBloc) continue;\n    if (!statut && /^\\s*-\\s*Statut\\s*:\\s*fermée\\s*$/i.test(lignes[i])) {\n      lignes[i] = lignes[i].replace(/fermée/i, \"ouverte\");\n      statut = true;\n    } else if (!reponse && /^\\s*-\\s*Réponse\\s*:/i.test(lignes[i]) &&\n        /\\(Nicolas, \\d{4}-\\d{2}-\\d{2}\\)\\s*$/.test(lignes[i])) {\n      lignes[i] = \"- Réponse : aucune pour l'instant\";\n      reponse = true;\n    }\n  }\n  if (!statut && !reponse) return sansBloc;\n  return lignes.join(\"\\n\");\n}\n\n// Sources de l'autocomplete partage : les cartes du vault\n// seulement, rien de code en dur. La cible porte le chemin reel\n// de la note et le nom en alias, l'insertion du module partage\n// donne donc [[chemin|nom]] tel quel.\nfunction suggestionsCartes(cards) {\n  return cards.map((card, index) => ({\n    type: card.id || \"Carte\",\n    // Bonus infime decroissant : a score egal, l'ordre des\n    // cartes est garde comme avant, pas l'ordre alphabetique.\n    bonus: (cards.length - index) / 1000,\n    cible: String(card.path || \"\").replace(/\\.md$/i, \"\") +\n      \"|\" + (card.nom || card.titre || card.id || \"\"),\n    titre: card.nom || card.titre || \"\",\n    detail: \"\",\n  }));\n}\n\n// Suggestions classees par le module partage, recherche sans\n// accents ni casse sur id et nom, quatre resultats comme avant.\nfunction suggestionsLiens(cards, requete) {\n  return AutocompletePartage.classerSuggestions(\n    suggestionsCartes(cards), requete || \"\", { limite: 4 })\n    .map((suggestion) => ({\n      id: suggestion.type,\n      nom: suggestion.titre,\n      lien: \"[[\" + suggestion.cible + \"]]\",\n    }));\n}\n\n// Icones du @, demande Nicolas 30 dec. 2026 : @ renvoie vers\n// des icones plutot que des cartes, [[ reste les cartes.\n// Source : les cles du bundle assets charge, sinon les cles du\n// moteur connues, repli generique. Insertion : les jetons que\n// le moteur lit deja dans le texte riche, [logo X],\n// [icône éclair], [picto employé], [icône Nom] pour le reste.\nconst ICONES_MOTEUR = [\n  [\"logo:Social\", \"Social\"], [\"logo:Environnemental\", \"Environnemental\"],\n  [\"logo:Gouvernance\", \"Gouvernance\"], [\"logo:Légal\", \"Légal\"],\n  [\"logo:Criminel\", \"Criminel\"], [\"logo:Performance\", \"Performance\"],\n  [\"eclair\", \"Éclair\"], [\"employe\", \"Employé\"], [\"sablier\", \"Sablier\"],\n  [\"passif:ap\", \"Passif AP\"], [\"passif:ep\", \"Passif EP\"],\n  [\"passif:activer\", \"Passif activer\"], [\"passif:bureau\", \"Passif bureau\"],\n];\nfunction jetonIcone(cle, nom) {\n  if (cle === \"eclair\") return \"[icône éclair]\";\n  if (cle === \"employe\") return \"[picto employé]\";\n  if (cle && cle.indexOf(\"logo:\") === 0) return \"[logo \" + cle.slice(5) + \"]\";\n  return \"[icône \" + nom + \"]\";\n}\nfunction nomIcone(cle) {\n  const connu = ICONES_MOTEUR.find(([k]) => k === cle);\n  if (connu) return connu[1];\n  if (cle && cle.indexOf(\"logo:\") === 0) return cle.slice(5);\n  return String(cle || \"\").replace(/[:_-]+/g, \" \");\n}\nfunction suggestionsIcones(assetsState) {\n  const chargees = (assetsState && assetsState.icons) || {};\n  const cles = Object.keys(chargees);\n  const liste = cles.length ? cles : ICONES_MOTEUR.map(([k]) => k);\n  return liste.map((cle, index) => {\n    const nom = nomIcone(cle);\n    const inner = chargees[cle];\n    return {\n      type: \"Icône\",\n      bonus: (liste.length - index) / 1000,\n      cible: jetonIcone(cle, nom),\n      titre: nom,\n      detail: jetonIcone(cle, nom) +\n        (inner ? \"\" : \", repli\"),\n      cle: AutocompletePartage.normaliserRecherche(nom + \" \" + cle),\n      apercuHtml: inner\n        ? '<svg viewBox=\"0 0 100 100\" aria-hidden=\"true\">' +\n          sanitizeSvg(inner) + \"</svg>\"\n        : \"\",\n    };\n  });\n}\nfunction slugIcone(nom) {\n  return AutocompletePartage.normaliserRecherche(nom)\n    .replace(/\\s+/g, \"-\") || \"icone\";\n}\n\n// Declencheur autocomplete au curseur, module partage : dernier\n// [[ ou @ avant le curseur, le @ exige un blanc avant lui pour\n// ne pas declencher dans un courriel.\nconst declencheurLien = AutocompletePartage.declencheurLien;\n\n// Remplace des sous-cles indentees sous une cle de frontmatter\n// (stats_depart, porte), en gardant les autres sous-cles et tout le\n// reste du document. Ajoute la cle et ses sous-cles si absente.\nfunction setFrontmatterNested(content, key, entries) {\n  const text = String(content);\n  const match = text.match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---[ \\t]*\\r?\\n?/);\n  const nouvelles = Object.entries(entries)\n    .filter(([, value]) => value !== undefined)\n    .map(([sousCle, value]) => \"  \" + sousCle + \": \" + yamlScalar(value));\n  if (!match) {\n    return \"---\\n\" + key + \":\\n\" + nouvelles.join(\"\\n\") + \"\\n---\\n\\n\" +\n      text.replace(/^\\n+/, \"\");\n  }\n  const lines = match[1].split(/\\r?\\n/);\n  const out = [];\n  let i = 0;\n  let replaced = false;\n  while (i < lines.length) {\n    const keyMatch = lines[i].match(/^([^:\\s][^:]*):/);\n    if (keyMatch && keyMatch[1].trim() === key && !replaced) {\n      replaced = true;\n      out.push(key + \":\");\n      i += 1;\n      const restantes = new Map(Object.entries(entries)\n        .filter(([, value]) => value !== undefined));\n      while (i < lines.length && /^\\s+\\S/.test(lines[i])) {\n        const sous = lines[i].match(/^\\s+([^:]+):/);\n        const sousCle = sous && sous[1].trim();\n        if (sousCle && restantes.has(sousCle)) {\n          out.push(\"  \" + sousCle + \": \" + yamlScalar(restantes.get(sousCle)));\n          restantes.delete(sousCle);\n        } else {\n          out.push(lines[i]);\n        }\n        i += 1;\n      }\n      for (const [sousCle, value] of restantes) {\n        out.push(\"  \" + sousCle + \": \" + yamlScalar(value));\n      }\n      continue;\n    }\n    out.push(lines[i]);\n    i += 1;\n  }\n  if (!replaced) {\n    out.push(key + \":\");\n    out.push.apply(out, nouvelles);\n  }\n  const rest = text.slice(match[0].length);\n  return \"---\\n\" + out.join(\"\\n\") + \"\\n---\\n\" + rest;\n}\n\n// Remplace le bloc piste (liste de moments et eclairs) en gardant\n// la forme exacte des lignes d'origine.\nfunction setFrontmatterPiste(content, piste) {\n  const lignes = [];\n  for (const etape of piste) {\n    lignes.push(\"  - moment: \" + yamlScalar(etape.moment));\n    lignes.push(\"    eclairs: \" + yamlScalar(Number(etape.eclairs)));\n  }\n  const text = String(content);\n  const match = text.match(/^---\\r?\\n([\\s\\S]*?)\\r?\\n---[ \\t]*\\r?\\n?/);\n  if (!match) {\n    return \"---\\npiste:\\n\" + lignes.join(\"\\n\") + \"\\n---\\n\\n\" + text.replace(/^\\n+/, \"\");\n  }\n  const lines = match[1].split(/\\r?\\n/);\n  const out = [];\n  let i = 0;\n  let replaced = false;\n  while (i < lines.length) {\n    const keyMatch = lines[i].match(/^([^:\\s][^:]*):/);\n    if (keyMatch && keyMatch[1].trim() === \"piste\" && !replaced) {\n      replaced = true;\n      out.push(\"piste:\");\n      out.push.apply(out, lignes);\n      i += 1;\n      while (i < lines.length && /^\\s+\\S/.test(lines[i])) i += 1;\n      continue;\n    }\n    out.push(lines[i]);\n    i += 1;\n  }\n  if (!replaced) {\n    out.push(\"piste:\");\n    out.push.apply(out, lignes);\n  }\n  const rest = text.slice(match[0].length);\n  return \"---\\n\" + out.join(\"\\n\") + \"\\n---\\n\" + rest;\n}\n\n/*\n * Construit le nouveau contenu a partir des modifications demandees.\n * edits : { nom, statut, points_action, cout, age, tag, deblocage,\n *           departement_type, passif, ovales, nombre_base,\n *           declencheuse, persistant, obligatoire, badge_creux,\n *           deblocage_dans_boite, choix_chantier, interets,\n *           projet_chemin, traits, stats_depart, porte, piste,\n *           texte, saveur }\n * Seules les cles presentes dans edits sont touchees. Aucun champ\n * titre n'est jamais ecrit : un edit titre est redirige vers nom.\n * Le statut doit etre a_reviser ou approuvee.\n */\nfunction buildUpdatedContent(card, edits) {\n  let content = card.rawContent;\n  const demande = Object.assign({}, edits);\n  if (demande.titre !== undefined && demande.nom === undefined) {\n    demande.nom = demande.titre;\n  }\n  delete demande.titre;\n  if (demande.statut !== undefined &&\n      !STATUTS.some((s) => s.value === demande.statut)) {\n    throw new Error(\"Statut inconnu : \" + demande.statut);\n  }\n  const scalarKeys = [\"nom\", \"statut\", \"points_action\", \"cout\", \"age\", \"tag\",\n    \"deblocage\", \"departement_type\", \"passif\", \"ovales\", \"nombre_base\",\n    \"declencheuse\", \"persistant\", \"obligatoire\", \"badge_creux\",\n    \"deblocage_dans_boite\"];\n  for (const key of scalarKeys) {\n    if (demande[key] === undefined) continue;\n    let value = demande[key];\n    if (key === \"tag\" && Array.isArray(card.tag)) {\n      value = asArray(value).map(asText).filter(Boolean);\n      if (value.length === 1) value = value[0];\n    }\n    if ([\"points_action\", \"cout\", \"ovales\", \"nombre_base\", \"age\"].includes(key) &&\n        value !== \"\" && value !== null && !Number.isNaN(Number(value))) {\n      value = Number(value);\n    }\n    content = setFrontmatterKey(content, key, value);\n  }\n  for (const key of [\"choix_chantier\", \"interets\", \"projet_chemin\", \"traits\"]) {\n    if (demande[key] !== undefined) {\n      content = setFrontmatterKey(content, key, asArray(demande[key]));\n    }\n  }\n  if (demande.stats_depart !== undefined) {\n    const stats = {};\n    for (const [cle, value] of Object.entries(demande.stats_depart)) {\n      if (value !== \"\" && value !== null && value !== undefined) {\n        stats[cle] = Number(value);\n      }\n    }\n    content = setFrontmatterNested(content, \"stats_depart\", stats);\n  }\n  if (demande.porte !== undefined) {\n    const porte = {};\n    if (demande.porte.caracteristique) porte.caracteristique = demande.porte.caracteristique;\n    if (demande.porte.minimum !== \"\" && demande.porte.minimum != null) {\n      porte.minimum = Number(demande.porte.minimum);\n    }\n    content = setFrontmatterNested(content, \"porte\", porte);\n  }\n  if (demande.piste !== undefined) {\n    content = setFrontmatterPiste(content, demande.piste);\n  }\n  if (demande.texte !== undefined) {\n    content = setSectionText(content, TEXT_HEADINGS, demande.texte, \"Texte\");\n  }\n  if (demande.saveur !== undefined) {\n    content = setSectionText(content, FLAVOR_HEADINGS, demande.saveur, \"Saveur\");\n  }\n  return content;\n}\n\n// ---------------------------------------------------------------------------\n// Planche HTML d'export : meme arbre, meme SVG que la fiche.\n// ---------------------------------------------------------------------------\n\n// assets optionnel : { fonts: [{family, weight, style, base64}],\n// licenses: [{file, text}] } lu depuis le bundle du vault. Les\n// polices sont embarquees en data URI pour un export autonome et\n// fidele sur n'importe quelle machine, licences jointes en pied de\n// planche. Sans assets, export inchange, repli polices systeme.\nfunction buildSheetHtml(core, cards, title, assets) {\n  const fonts = (assets && assets.fonts) || [];\n  const fontRules = fonts.map(fontFaceCss).filter(Boolean);\n  const licenses = ((assets && assets.licenses) || [])\n    .filter((entry) => entry && entry.text);\n  const firstFamily = fontRules.length && fonts[0] && fonts[0].family\n    ? '\"' + escapeCssString(fonts[0].family) + '\",'\n    : \"\";\n  const faces = cards\n    .map((card) => {\n      let svg = \"\";\n      try {\n        svg = sanitizeSvg(core.treeSvg(core.buildTree(card)));\n      } catch (error) {\n        svg = \"<p>Erreur de rendu : \" + escapeHtml(error && error.message) + \"</p>\";\n      }\n      return (\n        '<figure class=\"cm-sheet-card\"><div class=\"cm-sheet-face\">' + svg + \"</div>\" +\n        \"<figcaption>\" + escapeHtml(card.id) +\n        (card.id && card.titre ? \" · \" : \"\") + escapeHtml(card.titre) +\n        \"</figcaption></figure>\"\n      );\n    })\n    .join(\"\\n\");\n  return [\n    \"<!DOCTYPE html>\",\n    '<html lang=\"fr\"><head><meta charset=\"utf-8\">',\n    '<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">',\n    \"<title>\" + escapeHtml(title) + \"</title>\",\n    \"<style>\",\n    fontRules.join(\"\\n\"),\n    \"*{box-sizing:border-box}body{font-family:\" + firstFamily +\n      \"system-ui,sans-serif;margin:12mm;color:#111}\",\n    \"h1{font-size:16pt;margin:0 0 6mm}.cm-sheet-grid{display:grid;\",\n    \"grid-template-columns:repeat(auto-fill,minmax(58mm,1fr));gap:6mm}\",\n    \".cm-sheet-card{margin:0;break-inside:avoid}.cm-sheet-face svg{width:100%;height:auto;display:block}\",\n    \"figcaption{font-size:9pt;color:#444;margin-top:2mm;text-align:center}\",\n    \".cm-sheet-note{font-size:9pt;color:#555;margin-top:8mm}\",\n    \".cm-sheet-licenses{font-size:8pt;color:#555;margin-top:6mm}\",\n    \".cm-sheet-licenses pre{white-space:pre-wrap;font-family:inherit}\",\n    \"@page{margin:10mm}@media print{body{margin:0}}\",\n    \"</style></head><body>\",\n    \"<h1>\" + escapeHtml(title) + \"</h1>\",\n    '<div class=\"cm-sheet-grid\">',\n    faces,\n    \"</div>\",\n    '<p class=\"cm-sheet-note\">Vérifier échelle et marges avant ' +\n      \"tirage : taille physique non garantie.</p>\",\n    licenses.length\n      ? '<details class=\"cm-sheet-licenses\"><summary>Licences polices</summary>' +\n        licenses.map((entry) =>\n          \"<h2>\" + escapeHtml(entry.file) + \"</h2><pre>\" +\n          escapeHtml(entry.text) + \"</pre>\").join(\"\\n\") + \"</details>\"\n      : \"\",\n    \"</body></html>\",\n  ].join(\"\\n\");\n}\n\n// ---------------------------------------------------------------------------\n// Fabrique du plugin. Core et le module obsidian sont injectables pour les\n// tests ; en production, Core vient du placeholder et obsidian du require.\n// ---------------------------------------------------------------------------\n\n\nconst core = Core;\n\n\nfunction h(tag, className, text) {\n    const node = document.createElement(tag);\n    if (className) node.className = className;\n    if (text !== undefined && text !== null) node.textContent = text;\n    return node;\n  }\n\n  // Icones du module partage, passees en option aux composants :\n  // en developpement chaque module est un fichier Node separe,\n  // le composant ne voit pas la constante globale du bundle.\n  function iconePartagee(nom, taille) {\n    return IconesPartagees.svg(nom, taille || 20);\n  }\n\n  // Bouton du module composants, classes metier en supplement.\n  function button(className, label, onClick, iconName) {\n    return ComposantsPartages.bouton(document,\n      { icone: iconePartagee },\n      { classe: className || \"\", label: label || \"\",\n        icone: iconName, onClick });\n  }\n\n  const ONGLETS = [\n    { key: \"apercu\", label: \"Aperçu\", icon: \"apercu\" },\n    { key: \"cartes\", label: \"Cartes\", icon: \"cartes\" },\n    { key: \"sets\", label: \"Sets\", icon: \"sets\" },\n    { key: \"en-cours\", label: \"En cours\", icon: \"revision\" },\n  ];\n\n  // Pastilles du module composants, variantes metier statut et\n  // questions colorees par les styles propres du plugin.\n  function pastilleStatut(statut) {\n    const label = STATUT_LABELS[statut] || statut || \"Sans statut\";\n    return ComposantsPartages.pastille(document, label,\n      \"statut-\" + (statut || \"inconnu\"));\n  }\n\n  function pastilleQuestions(card) {\n    const n = card.questionsOuvertes.length;\n    if (!n) return null;\n    return ComposantsPartages.pastille(document,\n      n + \" question\" + (n > 1 ? \"s\" : \"\"), \"questions\");\n  }\n\n  class CardMakerInterface {\n    constructor(root, env) {\n      this.contentEl = root;\n      this.env = env;\n      this.cards = env.cards || [];\n      this.filters = emptyFilters();\n      this.onglet = \"en-cours\"; // vue d'ouverture, a droite\n      this.selectedPath = null;\n      this.editing = false; // brouillon de fiche different de la carte\n      this.contexte = null; // { type, liste: [paths] }\n      this.panneauFiltres = false;\n      this.scrollParOnglet = {};\n      this.surlignePath = null;\n      this.brouillon = {}; // champs du formulaire de la page unique\n      this.vueCartes = \"liste\"; // rangees par defaut, grille secondaire\n      // Tri des sections Apercu, par section, memoire de session\n      // seulement, aucune persistance : criteres dans l'ordre\n      // touche, priorite 1 2 3, patron explorateur.\n      this.trisApercu = {};\n      this.animerVue = true; // entree de vue au premier affichage\n      // Question dans le chat : null vaut la plus recente pas\n      // repondue, derniere ouverte dans l'ordre de la note.\n      this.questionChoisie = null;\n      // Face du hero en pleine largeur, etat par fiche : toute\n      // autre carte ouverte repart en miniature.\n      this.facePleineLargeur = false;\n      this.brouillonChat = {}; // reponses en cours, par carte et question\n      this.derniereReponse = null; // pour l'annulation du bloc exact\n      this.pendingWrite = null;\n      this.conflict = null;\n      this.loading = false;\n      this.chromeInterface = null;\n      this.observateurFaces = null;\n    }\n\n    demarrer() {\n      this.contentEl.classList.add(\"cm-view\");\n      const win = this.contentEl.ownerDocument.defaultView;\n      if (win) {\n        win.addEventListener(\"resize\", () => this.appliquerGeometrie());\n      }\n      // Chrome d'interface au geste complet du module partage :\n      // pointer suivi, deplacement lu comme defilement qui\n      // masque, tap vide qui bascule, momentum et selection\n      // respectes, second doigt annule, panneau ferme au tap\n      // dehors sans basculer, aria-hidden et inert quand masque.\n      this.chromeInterface = ChromeNatifPartage.createInterfaceChrome({\n        root: this.contentEl,\n        shell: () => this.contentEl.querySelector(\".cm-shell\"),\n        hiddenClass: \"omc-chrome-masque\",\n        interactiveSelector:\n          \"button, a, input, select, textarea, label, [role='button'], \" +\n          \".omc-panneau-filtres, .omc-fiche, .cm-overlay, .omc-chat, \" +\n          \".omc-autocomplete\",\n        scrollIgnoreSelector:\n          \".omc-panneau-filtres, .omc-fiche-scroll, .omc-autocomplete\",\n        isSheetOpen: () => Boolean(this.selectedPath),\n        isPanelOpen: () => this.panneauFiltres,\n        onTapOutsidePanel: () => {\n          this.panneauFiltres = false;\n          this.render();\n        },\n        containers: () => [\n          this.contentEl.querySelector(\".omc-dock\"),\n          this.contentEl.querySelector(\".omc-utilitaire\"),\n        ],\n        scrollTop: () => this.scrollListe(),\n        isBlocked: () => Boolean(this.pendingWrite || this.conflict ||\n          (this.contentEl.ownerDocument.activeElement &&\n            /^(INPUT|TEXTAREA|SELECT)$/.test(\n              this.contentEl.ownerDocument.activeElement.tagName || \"\"))),\n        onHide: () => {\n          if (!this.panneauFiltres) return;\n          this.panneauFiltres = false;\n          const panneau = this.contentEl.querySelector(\n            \".omc-panneau-filtres\");\n          if (panneau) panneau.remove();\n        },\n      });\n      this.appliquerGeometrie();\n      this.render();\n    }\n\n    detruire() {\n      if (this.chromeInterface) this.chromeInterface.destroy();\n      if (this.observateurFaces) this.observateurFaces.disconnect();\n      this.contentEl.innerHTML = \"\";\n    }\n\n    // Etat envoye par le parent : cartes, reglages, assets,\n    // hauteur clavier apprise. Garde anti-ecrasement : un\n    // formulaire, une confirmation ou un conflit en cours ne\n    // sont jamais remplaces par un etat entrant, sauf force\n    // apres une intention de cette interface.\n    appliquerEtat(etat, options) {\n      if (!etat) return;\n      this.dernierEtat = etat;\n      const occupe = this.editing || this.pendingWrite || this.conflict;\n      if (occupe && !(options && options.force)) return;\n      this.env.settings = etat.settings || this.env.settings;\n      this.env.assetsState = etat.assetsState || this.env.assetsState;\n      if (etat.hauteurClavier) this.env.hauteurClavier = etat.hauteurClavier;\n      this.cards = etat.cards || [];\n      if (this.selectedPath && !this.selectedCard()) {\n        this.selectedPath = null;\n      }\n      this.appliquerAssetsIframe();\n      this.render();\n    }\n\n    async appliquerAssetsIframe() {\n      const bundle = this.env.assetsState;\n      if (!bundle) return;\n      try {\n        if (typeof core.setAssets === \"function\") {\n          core.setAssets(bundle.iconCount ? { icons: bundle.icons } : null);\n        }\n      } catch (error) { /* repli generique. */ }\n      if (bundle.fonts && bundle.fonts.length) {\n        const doc = this.contentEl.ownerDocument;\n        const win = doc && doc.defaultView;\n        await applyAssetFonts(bundle.fonts, {\n          document: doc, FontFace: win && win.FontFace });\n        if (!this.editing && !this.pendingWrite && !this.conflict) {\n          this.render();\n        }\n      }\n    }\n\n    surGeometrieClavier(geometrie) {\n      /* Reference clavier du handshake pret conservee, la\n         barre chat la recoit a sa creation. */\n      this.env.geometrieClavier = geometrie;\n      if (this.barreChat && this.barreChat.surGeometrie) {\n        this.barreChat.surGeometrie(geometrie);\n      }\n    }\n\n    signalerEtat() {\n      if (this.env.signalerEtat) {\n        this.env.signalerEtat({\n          editing: Boolean(this.editing),\n          pendingWrite: Boolean(this.pendingWrite),\n          conflict: Boolean(this.conflict),\n          selectedPath: this.selectedPath,\n          cheminsFiltres: this.filteredCards().map((c) => c.path),\n        });\n      }\n    }\n\n    appliquerGeometrie() {\n      // Shell fixe inset 0, comme la fiche : la vue liste occupe\n      // tout l'ecran, elle ne commence plus sous la feuille\n      // Obsidian avec un grand vide gris au-dessus du contenu,\n      // captures iPhone 31 dec. 2026. Reserve du haut a y68,\n      // sous la Dynamic Island, aucun controle essentiel dans\n      // la zone native, en-tete compacte des la reserve.\n      const geo = ChromeNatifPartage.geometrieHaut(\n        this.env.geometrie || { telephone: true });\n      const reserve = geo.reserveContenu;\n      this.contentEl.style.setProperty(\"--cm-reserve-haut\", reserve + \"px\");\n      this.contentEl.style.setProperty(\"--omc-reserve-haut\",\n        reserve + \"px\");\n      this.contentEl.style.setProperty(\"--omc-marge-coin\",\n        geo.margeCoin + \"px\");\n      const shell = this.shellEl();\n      if (shell) {\n        shell.style.setProperty(\"--omc-reserve-haut\", reserve + \"px\");\n        shell.style.setProperty(\"--cm-reserve-haut\", reserve + \"px\");\n      }\n      return reserve;\n    }\n\n    shellEl() {\n      return this.contentEl.querySelector(\".cm-shell\");\n    }\n\n    scrollListe() {\n      const shell = this.shellEl();\n      return shell ? shell.scrollTop : 0;\n    }\n\n    poserScrollListe(position) {\n      const shell = this.shellEl();\n      if (!shell) return;\n      if (this.chromeInterface) this.chromeInterface.ignoreScroll(400);\n      shell.scrollTop = position || 0;\n    }\n\n    appliquerGeometrieApresLayout() {\n      const win = this.contentEl.ownerDocument.defaultView;\n      if (!win || !win.requestAnimationFrame) {\n        this.appliquerGeometrie();\n        return;\n      }\n      win.requestAnimationFrame(() => {\n        win.requestAnimationFrame(() => this.appliquerGeometrie());\n      });\n    }\n\n    selectedCard() {\n      return this.cards.find((card) => card.path === this.selectedPath) || null;\n    }\n\n    filteredCards() {\n      return trierCartes(applyFilters(this.cards, this.filters), this.filters.tri);\n    }\n\n    async reload(keepSelection) {\n      this.loading = true;\n      this.render();\n      const resultat = await this.env.intention(\"recharger\", {});\n      this.loading = false;\n      if (resultat && resultat.ok) {\n        this.appliquerEtat(resultat.etat, { force: true });\n        if (!keepSelection && this.selectedPath &&\n            !this.selectedCard()) {\n          this.selectedPath = null;\n          this.render();\n        }\n      } else {\n        this.env.notice(\"Lecture impossible : \" +\n          ((resultat && resultat.message) || \"\"));\n        this.render();\n      }\n    }\n\n    renderFace(card) {\n      const wrap = h(\"div\", \"cm-face-wrap\");\n      const face = h(\"div\", \"cm-face\");\n      try {\n        face.innerHTML = sanitizeSvg(core.treeSvg(core.buildTree(card)));\n      } catch (error) {\n        face.appendChild(\n          h(\"div\", \"cm-face-error\", \"Erreur de rendu : \" + (error && error.message)));\n      }\n      wrap.appendChild(face);\n      return wrap;\n    }\n\n    render() {\n      const root = this.contentEl;\n      if (this.observateurFaces) {\n        this.observateurFaces.disconnect();\n        this.observateurFaces = null;\n      }\n      // Le shell fixe est recree a chaque rendu : garder le\n      // scroll de la liste et celui de la fiche, sinon chaque\n      // chip ou filtre ramene en haut. Les changements de carte\n      // ou d'onglet posent leur scroll apres le rendu.\n      const scrollListeAvant = this.scrollListe();\n      const ficheAvant = root.querySelector(\".omc-fiche-scroll\");\n      const scrollFicheAvant = ficheAvant ? ficheAvant.scrollTop : 0;\n      root.innerHTML = \"\";\n      const shell = h(\"div\", \"cm-shell omc\" +\n        (this.animerVue && !this.selectedPath ? \" omc-vue-entre\" : \"\"));\n      this.animerVue = false;\n      shell.setAttribute(\"data-omc-palette\", \"cartes\");\n      // Reserve du haut posee en inline sur le shell lui-meme,\n      // pas seulement sur contentEl : aucune valeur heritee ou\n      // par defaut ne la reduit, statut et X de fiche sous la\n      // Dynamic Island, en-tete des vues liste a y68, aucun\n      // controle essentiel en zone native, video 31 dec. 2026.\n      shell.style.setProperty(\"--omc-reserve-haut\", \"68px\");\n      shell.style.setProperty(\"--cm-reserve-haut\", \"68px\");\n      root.appendChild(shell);\n      if (this.loading) {\n        shell.appendChild(h(\"div\", \"omc-vide\", \"Lecture des cartes\"));\n        return;\n      }\n      const card = this.selectedCard();\n      // La liste reste montee sous la fiche : retour a l'onglet, aux\n      // filtres et au scroll exacts, dock retire pendant la fiche.\n      this.renderOnglet(shell);\n      if (card) shell.classList.add(\"omc-fiche-ouverte\");\n      if (card) this.renderFiche(shell, card);\n      else this.renderNavigation(shell);\n      // Champ chat deja actif apres un re-rendu clavier ouvert :\n      // aucun evenement focus ne repart, la composition avec le\n      // X natif doit quand meme etre posee.\n      const actif = root.ownerDocument.activeElement;\n      if (actif && actif.classList &&\n          actif.classList.contains(\"omc-chat-champ\")) {\n        shell.classList.add(\"omc-clavier-natif\");\n      }\n      if (this.pendingWrite) this.renderConfirmation(shell);\n      if (this.conflict) this.renderConflict(shell);\n      if (this.chromeInterface) this.chromeInterface.apply();\n      if (scrollListeAvant) {\n        if (this.chromeInterface) this.chromeInterface.ignoreScroll(400);\n        shell.scrollTop = scrollListeAvant;\n      }\n      if (scrollFicheAvant) {\n        const ficheScroll = shell.querySelector(\".omc-fiche-scroll\");\n        if (ficheScroll) ficheScroll.scrollTop = scrollFicheAvant;\n      }\n      this.majHauteurBasFiche(shell);\n      this.appliquerGeometrieApresLayout();\n      this.signalerEtat();\n    }\n\n    renderOnglet(shell) {\n      if (this.onglet === \"apercu\") this.renderApercu(shell);\n      else if (this.onglet === \"cartes\") this.renderCartes(shell);\n      else if (this.onglet === \"sets\") this.renderSets(shell);\n      else this.renderEnCours(shell);\n    }\n\n    entete(shell, titre, sousTitre) {\n      shell.appendChild(ComposantsPartages.entete({\n        document, icone: iconePartagee,\n        titre, sous: sousTitre,\n      }));\n    }\n\n    // -- Navigation : dock onglets et rangee utilitaire du\n    // module composants, pilule verre pleine largeur bottom 18,\n    // utilitaire bottom 92, conteneur sans capture de toucher.\n    // En cours a droite et vue d'ouverture, aucune barre Filtres\n    // dans cette vue, pastille compteur masquee a zero.\n    renderNavigation(shell) {\n      const filtrees = applyFilters(this.cards, this.filters).length;\n      const famillesActives = moteurFiltres.activeFamilies(this.filters).length +\n        (this.filters.search ? 1 : 0);\n\n      // Combo explorateur partout sauf En cours, aucune barre\n      // la : curseurs, icone cartes et compte resultant au\n      // centre, fleche de reinitialisation. En Cartes, cellule\n      // extra grille et liste dans la meme pilule, Git et X\n      // inchanges a droite.\n      const utilitaire = ComposantsPartages.rangeeUtilitaire({\n        document, icone: iconePartagee,\n        filtres: this.onglet === \"en-cours\" ? null : {\n          combo: true,\n          ouvert: this.panneauFiltres,\n          badge: famillesActives,\n          compteResultant: filtrees,\n          iconeDomaine: \"cartes\",\n          resetActif: famillesActives > 0,\n          onToggle: () => {\n            this.panneauFiltres = !this.panneauFiltres;\n            this.render();\n          },\n          onReset: () => {\n            this.filters = emptyFilters();\n            this.render();\n          },\n          extra: this.onglet === \"cartes\" ? {\n            icone: this.vueCartes === \"liste\" ? \"grille\" : \"liste\",\n            ariaLabel: this.vueCartes === \"liste\" ? \"Grille\" : \"Liste\",\n            actif: this.vueCartes === \"grille\",\n            onClick: () => {\n              this.vueCartes =\n                this.vueCartes === \"liste\" ? \"grille\" : \"liste\";\n              this.render();\n            },\n          } : null,\n        },\n        git: { onClick: () => this.env.intention(\"panneau-git\", {}) },\n        fermer: {\n          label: \"Fermer\",\n          onClick: () => this.env.intention(\"fermer\", {}),\n        },\n      });\n      shell.appendChild(utilitaire);\n\n      if (this.panneauFiltres && this.onglet !== \"en-cours\") {\n        shell.appendChild(this.renderPanneauFiltres());\n      }\n\n      shell.appendChild(ComposantsPartages.dock({\n        document, icone: iconePartagee,\n        ariaLabel: \"Vues\",\n        actif: this.onglet,\n        onglets: ONGLETS.map((onglet) => ({\n          key: onglet.key,\n          label: onglet.label,\n          icon: onglet.icon,\n          badge: onglet.key === \"en-cours\"\n            ? fileEnCours(this.cards).length : 0,\n        })),\n        onChange: (key) => this.changerOnglet(key),\n      }));\n    }\n\n    changerOnglet(key) {\n      this.scrollParOnglet[this.onglet] = this.scrollListe();\n      if (key !== this.onglet) this.animerVue = true;\n      this.onglet = key;\n      this.panneauFiltres = false;\n      if (this.chromeInterface) this.chromeInterface.show();\n      this.render();\n      this.poserScrollListe(this.scrollParOnglet[key] || 0);\n    }\n\n    // -- Panneau filtres du module composants : listes en\n    // grille comme l'explorateur, compte affiche egal compte\n    // resultant du choix, recherche en tete. Export planche\n    // par la commande Obsidian, pas dans cet ecran.\n    renderPanneauFiltres() {\n      const filtrees = applyFilters(this.cards, this.filters).length;\n      // Listes deroulantes en grille, comme l'explorateur de\n      // lectures, demande Nicolas 1er janv. 2027 : toutes les\n      // familles visibles dans l'ecran, choix unique par\n      // famille, compte affiche egal compte resultant du choix.\n      const familles = [{\n        key: \"tri\",\n        label: \"Tri\",\n        type: \"liste\",\n        sansVide: true,\n        valeurs: TRIS.map((tri) => ({\n          valeur: tri.value,\n          label: tri.label,\n          actif: this.filters.tri === tri.value,\n        })),\n        onChoix: (key, valeur) => {\n          this.filters.tri = valeur;\n          this.majPanneauEtListe();\n        },\n      }];\n      const videLabels = { statut: \"Tous\", set: \"Tous\", age: \"Tous\",\n        chantier: \"Tous\", questions: \"Toutes\", obligatoire: \"Toutes\",\n        persistant: \"Toutes\", departement: \"Tous\" };\n      for (const famille of FAMILLES_FILTRES) {\n        familles.push({\n          key: famille.key,\n          label: famille.label,\n          type: \"liste\",\n          videLabel: videLabels[famille.key] || \"Toutes\",\n          valeurs: filterOptions(this.cards, famille.key).map((valeur) => ({\n            valeur,\n            label: (famille.labels && famille.labels[valeur]) || valeur,\n            compte: applyFilters(this.cards, Object.assign({},\n              this.filters, { [famille.key]: [valeur] })).length,\n            actif: (this.filters[famille.key] || []).includes(valeur),\n          })),\n          onChoix: (key, valeur) => {\n            this.filters[key] = valeur === \"\" ? [] : [valeur];\n            this.majPanneauEtListe();\n          },\n        });\n      }\n      return ComposantsPartages.panneauFiltres({\n        document, icone: iconePartagee,\n        recherche: {\n          valeur: this.filters.search,\n          placeholder: \"Rechercher\",\n          onInput: (valeur) => {\n            this.filters.search = valeur;\n            this.majPanneauEtListe();\n          },\n        },\n        compte: filtrees + \"/\" + this.cards.length,\n        familles,\n        actions: [\n          { label: \"Réinitialiser\", icone: \"reinitialiser\",\n            onClick: () => {\n              this.filters = emptyFilters();\n              this.render();\n            } },\n          { label: \"Recharger\", icone: \"recharger\",\n            onClick: () => {\n              this.panneauFiltres = false;\n              this.reload(true);\n            } },\n        ],\n        onFermer: () => {\n          this.panneauFiltres = false;\n          this.render();\n        },\n      });\n    }\n\n    // Le panneau reste ouvert et garde son scroll pendant qu'on\n    // bascule des chips, la liste derriere se recalcule.\n    majPanneauEtListe() {\n      const scrollPanneau = this.contentEl.querySelector(\".omc-panneau-corps\");\n      const position = scrollPanneau ? scrollPanneau.scrollTop : 0;\n      const recherche = this.contentEl.querySelector(\".omc-recherche-input\");\n      const focusRecherche = recherche && this.contentEl.ownerDocument.activeElement === recherche;\n      const selection = focusRecherche ? recherche.selectionStart : null;\n      const scrollListe = this.scrollListe();\n      this.render();\n      const nouveauCorps = this.contentEl.querySelector(\".omc-panneau-corps\");\n      if (nouveauCorps) nouveauCorps.scrollTop = position;\n      this.poserScrollListe(scrollListe);\n      if (focusRecherche) {\n        const nouvelle = this.contentEl.querySelector(\".omc-recherche-input\");\n        if (nouvelle) {\n          nouvelle.focus();\n          if (selection !== null && nouvelle.setSelectionRange) {\n            try { nouvelle.setSelectionRange(selection, selection); } catch (e) { /* type search. */ }\n          }\n        }\n      }\n    }\n\n    poserFiltreEtAllerCartes(key, valeur) {\n      this.filters[key] = [String(valeur)];\n      this.changerOnglet(\"cartes\");\n    }\n\n    // Clic Apercu, demande 31 dec. 2026 : appliquer le filtre\n    // sans changer d'onglet. La valeur remplace celle de sa\n    // famille, second clic sur la meme rangee retire le filtre\n    // de la famille, statistiques recalculees, scroll garde\n    // par le rendu. Le panneau Filtres lit le meme etat.\n    basculerFiltreApercu(key, valeur) {\n      const actuel = this.filters[key] || [];\n      this.filters[key] = actuel.length === 1 &&\n        String(actuel[0]) === String(valeur) ? [] : [String(valeur)];\n      this.render();\n    }\n\n    // Observateur de rendu paresseux des faces, partage par les\n    // rangees et la grille : 132 cartes et plus sans tout dessiner.\n    creerObservateurFaces() {\n      const win = this.contentEl.ownerDocument.defaultView;\n      const observateur = win && typeof win.IntersectionObserver === \"function\"\n        ? new win.IntersectionObserver((entrees) => {\n            for (const entree of entrees) {\n              if (!entree.isIntersecting) continue;\n              const slot = entree.target;\n              observateur.unobserve(slot);\n              const card = this.cards.find((c) => c.path === slot.dataset.path);\n              if (card && !slot.dataset.rendu) {\n                slot.dataset.rendu = \"1\";\n                slot.innerHTML = \"\";\n                slot.appendChild(this.renderFace(card));\n              }\n            }\n          }, { root: this.shellEl(), rootMargin: \"600px\" })\n        : null;\n      this.observateurFaces = observateur;\n      return observateur;\n    }\n\n    slotFace(card, classe, observateur) {\n      const slot = h(\"span\", classe);\n      slot.dataset.path = card.path;\n      slot.appendChild(h(\"span\", \"cm-face-placeholder\", card.id || \"\"));\n      if (observateur) observateur.observe(slot);\n      else {\n        slot.dataset.rendu = \"1\";\n        slot.innerHTML = \"\";\n        slot.appendChild(this.renderFace(card));\n      }\n      return slot;\n    }\n\n    // Metadonnees d'une rangee en lignes fixes ordonnees,\n    // segments DOM du commun, jamais de point median en debut\n    // de ligne, captures 1er janv. 2027. Ligne 1 set, forme,\n    // age. Ligne 2 chantier, cout dollar si present, PA en\n    // accent, caracteristique. Champs reels seulement.\n    metaLignesCarte(card) {\n      const cout = coutCarte(card);\n      const pa = card.points_action !== undefined &&\n        card.points_action !== null && card.points_action !== \"\"\n        ? { texte: card.points_action + \" PA\", variante: \"accent\" }\n        : null;\n      return [\n        [card.set, FORMES_LABELS[card.forme] || card.forme,\n          card.age !== \"\" && card.age != null\n            ? \"âge \" + card.age : null],\n        [chantiersDerives(card).join(\", \") || null,\n          cout !== null ? cout + \" $\" : null, pa,\n          caracteristiques(card).join(\", \") || null],\n      ].map((ligne) => ligne.filter(Boolean))\n        .filter((ligne) => ligne.length);\n    }\n\n    // Une ligne par carte, rangee liste du module composants\n    // comme l'onglet Livres : miniature egale face de la carte a\n    // gauche (emplacement uniforme 84 par 112, rendu paresseux),\n    // id, titre complet jamais tronque, metadonnees, pastilles\n    // statut et questions, position si demandee.\n    rangeeCarte(card, observateur, position, liste) {\n      const pastilles = [{\n        label: STATUT_LABELS[card.statut] || card.statut || \"Sans statut\",\n        variante: \"statut-\" + (card.statut || \"inconnu\"),\n      }];\n      if (card.questionsOuvertes.length > 0) {\n        pastilles.push({\n          label: card.questionsOuvertes.length + \" question\" +\n            (card.questionsOuvertes.length > 1 ? \"s\" : \"\"),\n          variante: \"questions\",\n        });\n      }\n      const row = ComposantsPartages.rangeeListe({\n        document, icone: iconePartagee,\n        classe: \"cm-rangee-carte\",\n        surlignee: card.path === this.surlignePath,\n        media: this.slotFace(card, \"cm-miniature\", observateur),\n        mediaLargeur: \"84px\",\n        mediaHauteur: \"112px\",\n        sur: card.id || card.path,\n        titre: card.nom || card.titre || \"\",\n        metaLignes: this.metaLignesCarte(card),\n        pastilles,\n        position: position || null,\n        ariaLabel: card.nom || card.id || card.path,\n        onClick: () => this.ouvrirFiche(card.path, liste),\n      });\n      row.dataset.path = card.path;\n      if (position) {\n        const rang = parseInt(position, 10);\n        if (rang) row.style.setProperty(\"--omc-i\",\n          String(Math.min(rang - 1, 12)));\n      }\n      return row;\n    }\n\n    // -- Vue En cours : a_reviser puis questions pending, sans\n    // doublon, aucune barre Filtres, vue d'ouverture a droite.\n    renderEnCours(shell) {\n      const counts = counters(this.cards);\n      const file = fileEnCours(this.cards);\n      this.entete(shell, \"En cours\",\n        counts.aReviser + \" à réviser · \" + counts.questions +\n        \" questions · \" + file.length + \"/\" + counts.total);\n      const body = h(\"div\", \"omc-liste\");\n      if (this.cards.length === 0) {\n        body.appendChild(h(\"div\", \"omc-vide\",\n          \"Aucune carte : \" + this.env.settings.cardsFolder));\n      } else if (file.length === 0) {\n        body.appendChild(h(\"div\", \"omc-vide\",\n          \"Rien en cours\"));\n      }\n      const observateur = this.creerObservateurFaces();\n      const contexte = { type: \"file\", liste: file.map((c) => c.path) };\n      file.forEach((card, index) => {\n        body.appendChild(this.rangeeCarte(card, observateur,\n          (index + 1) + \"/\" + file.length, contexte));\n      });\n      shell.appendChild(body);\n    }\n\n    // -- Vue Cartes : rangees pleine largeur par defaut, grille\n    // 2 colonnes en vue secondaire, rendu paresseux dans les deux.\n    renderCartes(shell) {\n      const filtrees = this.filteredCards();\n      this.entete(shell, \"Cartes\",\n        filtrees.length + \"/\" + this.cards.length);\n      const body = h(\"div\", \"omc-liste\");\n      if (this.cards.length === 0) {\n        body.appendChild(h(\"div\", \"omc-vide\",\n          \"Aucune carte : \" + this.env.settings.cardsFolder));\n      } else if (filtrees.length === 0) {\n        body.appendChild(h(\"div\", \"omc-vide\", \"Aucune carte\"));\n      }\n      const observateur = this.creerObservateurFaces();\n      const contexte = { type: \"filtre\", liste: filtrees.map((c) => c.path) };\n      if (this.vueCartes === \"liste\") {\n        for (const card of filtrees) {\n          body.appendChild(this.rangeeCarte(card, observateur, null, contexte));\n        }\n        shell.appendChild(body);\n        return;\n      }\n      const grid = h(\"div\", \"cm-grid\");\n      for (const card of filtrees) {\n        const item = h(\"button\", \"cm-grid-item\" +\n          (card.path === this.surlignePath ? \" cm-rangee-surlignee\" : \"\"));\n        item.type = \"button\";\n        item.dataset.path = card.path;\n        item.setAttribute(\"aria-label\", card.nom || card.id || card.path);\n        item.appendChild(this.slotFace(card, \"cm-face-slot\", observateur));\n        const caption = h(\"span\", \"cm-caption\");\n        caption.appendChild(h(\"span\", \"cm-caption-id\", card.id || \"\"));\n        caption.appendChild(h(\"span\", \"cm-caption-titre\", card.nom || card.titre || \"\"));\n        const pastilles = h(\"span\", \"cm-caption-pastilles\");\n        pastilles.appendChild(pastilleStatut(card.statut));\n        const questions = pastilleQuestions(card);\n        if (questions) pastilles.appendChild(questions);\n        caption.appendChild(pastilles);\n        item.appendChild(caption);\n        item.addEventListener(\"click\", () =>\n          this.ouvrirFiche(card.path, contexte));\n        grid.appendChild(item);\n      }\n      body.appendChild(grid);\n      shell.appendChild(body);\n    }\n\n    // -- Vue Sets : rangees compactes propres au metier cartes.\n    // La rangee liste partagee sans media ecrasait la pastille\n    // approuvees lettre par lettre et gonflait les rangees,\n    // capture 31 dec. 2026 : ici nom, repartition, barre de\n    // progression horizontale et compte approuvees lisible.\n    // Le clic continue d'aller en Cartes filtre, ce n'est pas\n    // l'Apercu.\n    renderSets(shell) {\n      const sets = setsResume(this.cards);\n      this.entete(shell, \"Sets\",\n        sets.length + \" sets · \" + this.cards.length);\n      const body = h(\"div\", \"omc-liste\");\n      if (!sets.length) body.appendChild(h(\"div\", \"omc-vide\", \"Aucun set\"));\n      for (const set of sets) {\n        const formes = Object.entries(set.formes)\n          .sort((a, b) => Object.keys(FORMES_LABELS).indexOf(a[0]) -\n            Object.keys(FORMES_LABELS).indexOf(b[0]))\n          .map(([forme, n]) => (FORMES_LABELS[forme] || forme) + \" \" + n)\n          .join(\" · \");\n        const rangee = h(\"button\", \"cm-set-rangee\");\n        rangee.type = \"button\";\n        rangee.dataset.set = set.nom;\n        rangee.setAttribute(\"aria-label\", set.nom);\n        const tete = h(\"span\", \"cm-set-tete\");\n        tete.appendChild(h(\"span\", \"cm-set-nom\", set.nom));\n        tete.appendChild(ComposantsPartages.pastille(document,\n          set.approuvees + \"/\" + set.total + \" approuvées\", \"accent2\"));\n        rangee.appendChild(tete);\n        rangee.appendChild(h(\"span\", \"cm-set-detail\",\n          formes +\n          (set.questions ? \" · \" + set.questions + \" questions\" : \"\") +\n          (set.aReviser ? \" · \" + set.aReviser + \" à réviser\" : \"\")));\n        const barre = h(\"span\", \"cm-barre cm-set-barre\");\n        const remplissage = h(\"span\", \"cm-barre-remplissage cm-barre-verte\");\n        remplissage.style.width =\n          (set.total ? Math.round(100 * set.approuvees / set.total) : 0) + \"%\";\n        barre.appendChild(remplissage);\n        rangee.appendChild(barre);\n        rangee.addEventListener(\"click\", () =>\n          this.poserFiltreEtAllerCartes(\"set\", set.nom));\n        body.appendChild(rangee);\n      }\n      shell.appendChild(body);\n    }\n\n    // -- Vue Apercu : carte statistiques commune par\n    // regroupement, nombre et moyenne en points d'action,\n    // tri combinable par section comme l'explorateur,\n    // recalcules selon les filtres actifs. Toucher une rangee\n    // pose ou retire le filtre de sa famille sans changer\n    // d'onglet, rangee active visible en vert foret.\n    renderApercu(shell) {\n      const filtrees = applyFilters(this.cards, this.filters);\n      const counts = counters(filtrees);\n      this.entete(shell, \"Aperçu\",\n        filtrees.length + \"/\" + this.cards.length);\n      const body = h(\"div\", \"omc-liste\");\n      const resume = h(\"section\", \"cm-apercu-resume\");\n      const tuiles = [\n        [String(counts.total), \"\"],\n        [String(counts.aReviser), \"à réviser\"],\n        [String(counts.approuvees), \"approuvées\"],\n        [String(counts.questions),\n          \"questions · \" + counts.avecQuestions],\n      ];\n      for (const [valeur, label] of tuiles) {\n        const tuile = h(\"div\", \"cm-apercu-tuile\");\n        tuile.appendChild(h(\"span\", \"cm-apercu-tuile-valeur\", valeur));\n        tuile.appendChild(h(\"span\", \"cm-apercu-tuile-label\", label));\n        resume.appendChild(tuile);\n      }\n      resume.appendChild(h(\"div\", \"cm-apercu-global\",\n        formatResumeCout(filtrees.length, statsPoints(filtrees))));\n      body.appendChild(resume);\n      const agregats = agregations(filtrees);\n      const sections = [\n        [\"statut\", \"Statut\"], [\"set\", \"Set\"], [\"forme\", \"Forme\"],\n        [\"age\", \"Âge\"], [\"chantier\", \"Chantier\"],\n        [\"departement\", \"Département\"],\n        [\"caracteristique\", \"Caractéristique\"],\n        [\"questions\", \"Questions\"],\n        [\"points_action\", \"Points d'action\"], [\"cout\", \"Coût\"],\n        [\"passif\", \"Passif\"], [\"obligatoire\", \"Obligatoire\"],\n        [\"persistant\", \"Persistant\"],\n      ];\n      for (const [key, label] of sections) {\n        const famille = FAMILLES_FILTRES.find((f) => f.key === key);\n        const criteres = this.trisApercu[key] || [];\n        const lignes = agregats[key]\n          .filter((ligne) => ligne.compte > 0)\n          .map((ligne) => {\n            const nom = (famille.labels &&\n              famille.labels[ligne.valeur]) ||\n              (key === \"age\" && ligne.valeur !== \"sans\"\n                ? \"Âge \" + ligne.valeur : ligne.valeur);\n            const moyenne = moyenneApercu(ligne.compte,\n              { n: ligne.pointsN, moyenne: ligne.coutMoyen });\n            return {\n              valeur: ligne.valeur,\n              label: nom,\n              compte: ligne.compte,\n              moyenne: ligne.coutMoyen,\n              moyenneTexte: moyenne.texte,\n              suffixe: moyenne.suffixe,\n              actif: (this.filters[key] || []).length === 1 &&\n                String(this.filters[key][0]) === String(ligne.valeur),\n              dataset: { famille: key, valeur: String(ligne.valeur) },\n              onClick: () => this.basculerFiltreApercu(key, ligne.valeur),\n            };\n          });\n        body.appendChild(ComposantsPartages.carteStatistiques({\n          document, icone: iconePartagee,\n          titre: label,\n          iconeCompte: \"cartes\",\n          criteres,\n          onBasculerCritere: (critere) => {\n            this.trisApercu[key] =\n              FiltresPartages.basculerCritere(criteres, critere);\n            this.render();\n          },\n          onReinitialiserTri: () => {\n            this.trisApercu[key] = [];\n            this.render();\n          },\n          lignes: FiltresPartages.trierAgregats(lignes, criteres),\n        }));\n      }\n      shell.appendChild(body);\n    }\n\n    // -- Fiche fixe, page unique comme une page de livre,\n    // demande 31 dec. 2026 : plus de segments Face, Modifier,\n    // Questions. Hero face et identite, champs modifiables\n    // dessous dans la meme page, questions restantes dessous,\n    // chat en bas sur la question la plus recente pas\n    // repondue, barre d'actions au pouce au-dessus du chat.\n    ouvrirFiche(path, contexte) {\n      this.scrollParOnglet[this.onglet] = this.scrollListe();\n      this.selectedPath = path;\n      this.contexte = contexte || { type: \"filtre\", liste: [path] };\n      this.facePleineLargeur = false;\n      this.editing = false;\n      this.brouillon = {};\n      this.questionChoisie = null;\n      this.panneauFiltres = false;\n      this.render();\n      const ficheScroll = this.contentEl.querySelector(\".omc-fiche-scroll\");\n      if (ficheScroll) ficheScroll.scrollTop = 0;\n    }\n\n    fermerFiche() {\n      const path = this.selectedPath;\n      this.selectedPath = null;\n      this.facePleineLargeur = false;\n      this.editing = false;\n      this.brouillon = {};\n      this.questionChoisie = null;\n      this.surlignePath = path;\n      this.render();\n      if (this.chromeInterface) this.chromeInterface.show();\n      this.poserScrollListe(this.scrollParOnglet[this.onglet] || 0);\n      const win = this.contentEl.ownerDocument.defaultView;\n      if (win) {\n        win.setTimeout(() => {\n          if (this.surlignePath === path) {\n            this.surlignePath = null;\n            const element = this.contentEl.querySelector(\n              '[data-path=\"' + path + '\"]');\n            if (element) element.classList.remove(\"omc-rangee-surlignee\");\n          }\n        }, 1600);\n      }\n    }\n\n    positionFiche() {\n      if (!this.contexte || !this.contexte.liste.length) return null;\n      const index = this.contexte.liste.indexOf(this.selectedPath);\n      if (index === -1) return null;\n      return { index, total: this.contexte.liste.length };\n    }\n\n    allerCarteRelative(delta) {\n      const position = this.positionFiche();\n      if (!position) return;\n      const cible = position.index + delta;\n      if (cible < 0 || cible >= position.total) return;\n      this.selectedPath = this.contexte.liste[cible];\n      this.facePleineLargeur = false;\n      this.editing = false;\n      this.brouillon = {};\n      this.questionChoisie = null;\n      // Remplacement de la seule fiche en place, retour\n      // Nicolas 31 dec. 2026 : un render complet remontait la\n      // liste sous la fiche et la fiche recreee rejouait son\n      // animation d'entree, la liste se voyait pendant\n      // l'entree. Ici la liste montee dessous n'est pas\n      // touchee, la nouvelle fiche entre sans animation,\n      // scroll en haut, dock reste retire, brouillons de chat\n      // par carte et question conserves, face miniature.\n      // L'ouverture depuis la liste garde son animation.\n      const shell = this.shellEl();\n      const ancienne = shell && shell.querySelector(\".omc-fiche\");\n      const card = this.selectedCard();\n      if (!shell || !ancienne || !card) {\n        this.render();\n        return;\n      }\n      const nouvelle = this.renderFiche(null, card,\n        { sansAnimation: true });\n      ancienne.replaceWith(nouvelle);\n      shell.classList.add(\"omc-fiche-ouverte\");\n      const scrollFiche = nouvelle.querySelector(\".omc-fiche-scroll\");\n      if (scrollFiche) scrollFiche.scrollTop = 0;\n      this.majHauteurBasFiche(shell);\n      if (this.chromeInterface) this.chromeInterface.apply();\n    }\n\n    renderFiche(shell, card, options) {\n      // Fiche fixe du module composants sans segments : en-tete\n      // statut et X comme la page de livre, dock retire par\n      // omc-fiche-ouverte sur la racine, une seule page\n      // defilante, pile basse barre d'actions plus chat.\n      // Shell null : fiche construite detachee et retournee,\n      // pour le remplacement en place par les fleches.\n      const statutBrouillon = this.brouillon.statut || card.statut;\n      const fiche = ComposantsPartages.fiche({\n        document, icone: iconePartagee,\n        classe: \"cm-fiche-livre\" +\n          (options && options.sansAnimation\n            ? \" cm-fiche-sans-entree\" : \"\"),\n        ariaLabel: card.nom || card.id || \"\",\n        sur: STATUT_LABELS[statutBrouillon] || statutBrouillon ||\n          \"Sans statut\",\n        titre: \"\",\n        onFermer: () => this.fermerFiche(),\n        fermerLabel: \"Retour\",\n      });\n      const sur = fiche.querySelector(\".omc-fiche-sur\");\n      if (sur) sur.classList.add(\"cm-fiche-statut\",\n        \"cm-fiche-statut-\" + (statutBrouillon || \"inconnu\"));\n      const scroll = fiche.scroll;\n      scroll.appendChild(this.renderHero(card));\n      if (this.derniereReponse && this.derniereReponse.path === card.path) {\n        const bandeau = h(\"div\", \"cm-banner cm-banner-annuler\");\n        bandeau.appendChild(h(\"span\", \"\",\n          \"Réponse enregistrée\"));\n        const annuler = button(\"cm-btn-annuler-reponse\", \"Annuler\", () =>\n          this.annulerDerniereReponse(card));\n        annuler.disabled = !this.env.settings.writeEnabled;\n        if (annuler.disabled) {\n          annuler.title = \"Écriture désactivée\";\n        }\n        bandeau.appendChild(annuler);\n        scroll.appendChild(bandeau);\n      }\n      scroll.appendChild(this.renderForm(card));\n      this.renderQuestionsRestantes(scroll, card);\n\n      const bas = h(\"div\", \"cm-bas-fiche\");\n      bas.appendChild(this.renderBarreActions(card));\n      if (card.questionsOuvertes.length > 0) {\n        bas.appendChild(this.renderChatQuestion(card));\n      }\n      fiche.appendChild(bas);\n      if (shell) shell.appendChild(fiche);\n      return fiche;\n    }\n\n    // Hauteur reelle de la pile basse, barre d'actions plus\n    // chat, posee en variable pour que le bas de la fiche ne\n    // passe jamais derriere le chat ni son envoi.\n    majHauteurBasFiche(racine) {\n      const fiche = (racine || this.contentEl)\n        .querySelector(\".omc-fiche\");\n      const bas = (racine || this.contentEl)\n        .querySelector(\".cm-bas-fiche\");\n      if (fiche && bas && bas.offsetHeight) {\n        fiche.style.setProperty(\"--cm-hauteur-bas\",\n          bas.offsetHeight + \"px\");\n      }\n    }\n\n    // Hero comme la page de livre : face a gauche, nom, id,\n    // set, forme, age et points ou cout a droite. La face et\n    // les lignes se mettent a jour en direct depuis le\n    // brouillon, sans re-rendu qui perdrait focus ou scroll.\n    // Toucher la face l'agrandit en pleine largeur dans la\n    // meme page pour lire le texte avant d'approuver, second\n    // toucher la remet en miniature : bascule en place, aucun\n    // re-rendu, scroll et brouillon de formulaire intacts.\n    renderHero(card) {\n      const hero = h(\"section\", \"cm-hero\" +\n        (this.facePleineLargeur ? \" cm-hero-face-pleine\" : \"\"));\n      const face = h(\"button\", \"cm-hero-face\");\n      face.type = \"button\";\n      const visuel = h(\"span\", \"cm-hero-face-visuel\");\n      visuel.appendChild(this.renderFace(this.carteBrouillon(card)));\n      face.appendChild(visuel);\n      const pastille = h(\"span\", \"cm-hero-face-pastille\");\n      const pastilleLabel = h(\"span\", \"cm-hero-face-pastille-label\");\n      pastille.appendChild(pastilleLabel);\n      face.appendChild(pastille);\n      const poserEtatFace = () => {\n        const pleine = this.facePleineLargeur;\n        hero.classList.toggle(\"cm-hero-face-pleine\", pleine);\n        pastilleLabel.textContent = pleine ? \"Réduire\" : \"Agrandir\";\n        face.setAttribute(\"aria-pressed\", pleine ? \"true\" : \"false\");\n        face.setAttribute(\"aria-label\", pleine\n          ? \"Réduire\" : \"Agrandir\");\n      };\n      poserEtatFace();\n      face.addEventListener(\"click\", () => {\n        this.facePleineLargeur = !this.facePleineLargeur;\n        poserEtatFace();\n      });\n      hero.appendChild(face);\n      const infos = h(\"div\", \"cm-hero-infos\");\n      const nom = h(\"div\", \"cm-hero-nom\",\n        this.brouillon.nom !== undefined ? this.brouillon.nom\n          : card.nom || card.titre || \"\");\n      nom.dataset.hero = \"nom\";\n      infos.appendChild(nom);\n      const ligne = (cle, texte, classe) => {\n        const element = h(\"div\", \"cm-hero-ligne\" +\n          (classe ? \" \" + classe : \"\"), texte || \"\");\n        element.dataset.hero = cle;\n        if (!texte) element.style.display = \"none\";\n        infos.appendChild(element);\n        return element;\n      };\n      ligne(\"id-set\", [card.id, card.set].filter(Boolean).join(\" · \"),\n        \"cm-hero-accent\");\n      ligne(\"forme\", FORMES_LABELS[card.forme] || card.forme);\n      ligne(\"age\", this.texteHeroAge(card));\n      ligne(\"points-cout\", this.texteHeroPointsCout(card));\n      ligne(\"chantiers\", chantiersDerives(card).join(\", \"));\n      ligne(\"caracteristique\", caracteristiques(card).join(\", \"));\n      ligne(\"fichier\", card.path, \"cm-hero-fichier\");\n      hero.appendChild(infos);\n      return hero;\n    }\n\n    texteHeroAge(card) {\n      const age = this.brouillon.age !== undefined\n        ? this.brouillon.age : card.age;\n      return age === \"\" || age === null || age === undefined\n        ? \"\" : \"Âge \" + age;\n    }\n\n    texteHeroPointsCout(card) {\n      const points = this.brouillon.points_action !== undefined\n        ? this.brouillon.points_action : card.points_action;\n      if (points !== undefined && points !== null && points !== \"\") {\n        return points + \" points d'action\";\n      }\n      const cout = this.brouillon.cout !== undefined\n        ? this.brouillon.cout : card.cout;\n      if (cout !== undefined && cout !== null && cout !== \"\") {\n        return \"Coût \" + cout + \" $\";\n      }\n      return \"\";\n    }\n\n    // Carte d'apercu du brouillon, pour la face en direct :\n    // seuls les champs du formulaire sont appliques sur une\n    // copie, la carte lue n'est jamais touchee.\n    carteBrouillon(card) {\n      const copie = Object.assign({}, card);\n      const b = this.brouillon;\n      const nombre = (field) => {\n        if (b[field] === undefined) return;\n        copie[field] = b[field] === \"\" ? \"\" : Number(b[field]);\n      };\n      if (b.nom !== undefined) { copie.nom = b.nom; copie.titre = b.nom; }\n      if (b.statut !== undefined) copie.statut = b.statut;\n      if (b.age !== undefined) copie.age = b.age;\n      if (b.deblocage !== undefined) copie.deblocage = b.deblocage;\n      if (Object.keys(b).some((k) => k.indexOf(\"requis.\") === 0) ||\n          b.age_requis !== undefined) {\n        const requis = {};\n        for (const chantier of CHANTIERS) {\n          if (b[\"requis.\" + chantier] !== undefined) {\n            requis[chantier] = b[\"requis.\" + chantier];\n          }\n        }\n        copie.deblocage = composerDeblocage(card,\n          Object.assign({}, requisChantiers(card), requis),\n          b.age_requis !== undefined ? b.age_requis : ageRequis(card));\n      }\n      nombre(\"points_action\");\n      nombre(\"cout\");\n      nombre(\"ovales\");\n      nombre(\"nombre_base\");\n      if (b.choix_chantier !== undefined) {\n        copie.choix_chantier = asArray(b.choix_chantier).slice();\n      }\n      if (b.tag !== undefined) {\n        const valeur = asArray(b.tag).map(asText).filter(Boolean);\n        copie.tag = valeur.length === 1 ? valeur[0] : valeur;\n      }\n      for (const field of [\"persistant\", \"obligatoire\",\n          \"deblocage_dans_boite\"]) {\n        if (b[field] !== undefined) copie[field] = Boolean(b[field]);\n      }\n      if (b.obligatoire !== undefined) {\n        copie.badge_creux = Boolean(b.obligatoire);\n      }\n      if (b.projet_chemin !== undefined) {\n        copie.projet_chemin = String(b.projet_chemin).split(\",\")\n          .map((part) => part.trim()).filter(Boolean);\n      }\n      if (b.departement_type !== undefined) {\n        copie.departement_type = b.departement_type;\n      }\n      if (b.interets !== undefined) {\n        copie.interets = asArray(b.interets).slice();\n      }\n      if (b.traits !== undefined) {\n        copie.traits = String(b.traits).split(/\\r?\\n/)\n          .map((part) => part.trim()).filter(Boolean);\n      }\n      if (b.passif !== undefined) copie.passif = b.passif;\n      const stats = Object.assign({}, card.stats_depart || {});\n      let statsChangees = false;\n      for (const caracteristique of CARACTERISTIQUES) {\n        const field = \"stats_depart.\" + caracteristique;\n        if (b[field] !== undefined) {\n          stats[caracteristique] = b[field] === \"\" ? \"\" : Number(b[field]);\n          statsChangees = true;\n        }\n      }\n      if (statsChangees) copie.stats_depart = stats;\n      if (b[\"porte.caracteristique\"] !== undefined ||\n          b[\"porte.minimum\"] !== undefined) {\n        copie.porte = {\n          caracteristique: b[\"porte.caracteristique\"],\n          minimum: b[\"porte.minimum\"] === \"\" ? \"\"\n            : Number(b[\"porte.minimum\"]),\n        };\n      }\n      const pisteActuelle = asArray(card.piste);\n      if (pisteActuelle.length) {\n        copie.piste = pisteActuelle.map((etape, index) => ({\n          moment: b[\"piste.\" + index + \".moment\"] !== undefined\n            ? b[\"piste.\" + index + \".moment\"] : etape.moment,\n          eclairs: b[\"piste.\" + index + \".eclairs\"] !== undefined\n            ? Number(b[\"piste.\" + index + \".eclairs\"]) : etape.eclairs,\n        }));\n      }\n      if (b.declencheuse !== undefined) copie.declencheuse = b.declencheuse;\n      if (b.texte !== undefined) { copie.texte = b.texte; copie._texte = b.texte; }\n      if (b.saveur !== undefined) {\n        copie.saveur = b.saveur; copie._saveur = b.saveur;\n      }\n      return copie;\n    }\n\n    // Mise a jour en direct apres saisie texte : face du hero,\n    // lignes du hero et action principale, sans re-rendu de la\n    // page, focus et scroll intacts.\n    majBrouillonFiche() {\n      const card = this.selectedCard();\n      if (!card) return;\n      this.editing = Object.keys(this.extraireEdits(card)).length > 0;\n      // Seul le visuel est remplace, la pastille Agrandir ou\n      // Reduire survit a la saisie, dans les deux tailles.\n      const visuel = this.contentEl.querySelector(\".cm-hero-face-visuel\");\n      if (visuel) {\n        visuel.innerHTML = \"\";\n        visuel.appendChild(this.renderFace(this.carteBrouillon(card)));\n      }\n      const majLigne = (cle, texte) => {\n        const element = this.contentEl.querySelector(\n          '[data-hero=\"' + cle + '\"]');\n        if (!element) return;\n        element.textContent = texte || \"\";\n        element.style.display = texte ? \"\" : \"none\";\n      };\n      majLigne(\"nom\", this.brouillon.nom !== undefined\n        ? this.brouillon.nom : card.nom || card.titre || \"\");\n      majLigne(\"age\", this.texteHeroAge(card));\n      majLigne(\"points-cout\", this.texteHeroPointsCout(card));\n      const bas = this.contentEl.querySelector(\".cm-bas-fiche\");\n      const ancienne = bas && bas.querySelector(\".omc-barre-actions\");\n      if (bas && ancienne) {\n        bas.replaceChild(this.renderBarreActions(card), ancienne);\n        this.majHauteurBasFiche();\n      }\n    }\n\n    // Question dans le chat : la plus recente pas repondue,\n    // derniere ouverte dans l'ordre de la note, sauf choix\n    // explicite en touchant une autre question de la liste.\n    questionCourante(card) {\n      const questions = card.questionsOuvertes;\n      if (!questions.length) return null;\n      if (this.questionChoisie) {\n        const choisie = questions.find((q) =>\n          q.texte === this.questionChoisie);\n        if (choisie) return choisie;\n      }\n      return questions[questions.length - 1];\n    }\n\n    cleBrouillonChat(card, question) {\n      return card.path + \"|\" + question.texte;\n    }\n\n    // Questions restantes listees sous les champs : toucher\n    // une question la met dans le chat, celle du chat est\n    // visiblement active.\n    renderQuestionsRestantes(scroll, card) {\n      if (!card.questionsOuvertes.length) return;\n      const courante = this.questionCourante(card);\n      const section = h(\"section\", \"cm-questions-restantes\");\n      section.appendChild(h(\"h3\", \"cm-section-title\",\n        \"Questions · \" + card.questionsOuvertes.length));\n      card.questionsOuvertes.forEach((question, index) => {\n        const active = courante && question.texte === courante.texte;\n        const row = h(\"button\", \"cm-question-item cm-question-bouton\" +\n          (active ? \" cm-question-active\" : \"\"));\n        row.type = \"button\";\n        row.dataset.question = question.texte;\n        row.setAttribute(\"aria-pressed\", active ? \"true\" : \"false\");\n        row.appendChild(h(\"span\", \"cm-question-texte\",\n          (index + 1) + \". \" + question.texte));\n        if (question.attribution) {\n          row.appendChild(h(\"span\", \"cm-attribution\",\n            question.attribution));\n        }\n        row.addEventListener(\"click\", () => {\n          this.capturerBrouillon();\n          this.questionChoisie = question.texte;\n          this.render();\n        });\n        section.appendChild(row);\n      });\n      scroll.appendChild(section);\n    }\n\n    // Boite de chat au pouce du module partage, pleine largeur,\n    // question la plus recente pas repondue dans la fenetre,\n    // envoi qui ne vole jamais le focus, Entrée envoie et\n    // Maj+Entrée garde le saut de ligne, brouillon par question\n    // conserve si l'envoi echoue ou si la confirmation est\n    // annulee, autocomplete wikiliens du module partage sur\n    // [[ et @. L'envoi propose la confirmation seulement, rien\n    // n'est ecrit sans elle, et il reste desactive avec sa\n    // raison ecrite tant que l'ecriture est desactivee par\n    // defaut. Le X natif du clavier compose avec le chat par\n    // la classe omc-clavier-natif posee au focus, envoi 38\n    // empile au-dessus du X, aligne sur son centre, comme\n    // l'explorateur.\n    renderChatQuestion(card) {\n      const question = this.questionCourante(card);\n      const index = card.questionsOuvertes.indexOf(question);\n      const total = card.questionsOuvertes.length;\n      const plusRecente = index === total - 1;\n      const cle = this.cleBrouillonChat(card, question);\n      const writeEnabled = this.env.settings.writeEnabled;\n      const barre = ChatPartage.createBarreChat({\n        document,\n        classe: \"cm-chat-question\",\n        question: {\n          label: \"Question \" + (index + 1) + \"/\" + total,\n          texte: question.texte,\n        },\n        placeholder: \"Réponse\",\n        disabled: !writeEnabled,\n        labels: { envoyer: \"Envoyer\" },\n        clavier: {\n          // Iframe comme l'explorateur : anticipation de la\n          // hauteur apprise au focus, le parent transmet la\n          // geometrie et le transform se relache quand\n          // l'iframe retrecit. Hauteur persistee par le parent.\n          hauteurApprise: this.env.hauteurClavier || 0,\n          onHauteurApprise: (hauteur, diagnostic) => {\n            this.env.hauteurClavier = hauteur;\n            this.env.intention(\"hauteur-clavier\",\n              { hauteur, diagnostic });\n          },\n          onFocus: () => {\n            const shell = this.contentEl.querySelector(\".cm-shell\");\n            if (shell) shell.classList.add(\"omc-clavier-natif\");\n            if (this.env.signalerClavier) {\n              this.env.signalerClavier(\"focus\");\n            }\n          },\n          onBlur: () => {\n            if (this.env.signalerClavier) {\n              this.env.signalerClavier(\"blur\");\n            }\n            const win = this.contentEl.ownerDocument.defaultView;\n            const retirer = () => {\n              if (this.contentEl.ownerDocument.activeElement ===\n                  barre.champ) return;\n              const shell = this.contentEl.querySelector(\".cm-shell\");\n              if (shell) shell.classList.remove(\"omc-clavier-natif\");\n            };\n            if (win && win.setTimeout) win.setTimeout(retirer, 0);\n            else retirer();\n          },\n        },\n        onSend: (texte) => {\n          if (!writeEnabled) {\n            return { ok: false,\n              message: \"Écriture désactivée\" };\n          }\n          this.brouillonChat[cle] = barre.champ.value;\n          let resultat;\n          try {\n            resultat = buildReponseQuestion(card.rawContent, card,\n              question, texte);\n          } catch (error) {\n            this.env.notice(error && error.message);\n            return { ok: false,\n              message: (error && error.message) || \"Réponse refusée.\" };\n          }\n          this.proposeWriteContenu(card, resultat.content,\n            \"Répondre · \" + (card.nom || card.id || card.path),\n            false, {\n              type: \"reponse\",\n              question: question.texte,\n              bloc: resultat.bloc,\n              brouillonCle: cle,\n            });\n          return { ok: true, message: \"\" };\n        },\n      });\n      barre.setAttribute(\"aria-label\", \"Réponse\");\n      this.barreChat = barre;\n      if (this.env.geometrieClavier) {\n        barre.surGeometrie(this.env.geometrieClavier);\n      }\n\n      if (!writeEnabled) {\n        barre.appendChild(h(\"p\", \"cm-chat-raison\",\n          \"Écriture désactivée, brouillon gardé\"));\n      }\n\n      // Brouillon de cette question, restaure sans declencher\n      // l'autocomplete, envoi recalcule a la main.\n      barre.champ.value = this.brouillonChat[cle] || \"\";\n      barre.champ.setAttribute(\"aria-label\",\n        \"Réponse\");\n      barre.envoyer.disabled = !barre.champ.value.trim() || !writeEnabled;\n      barre.envoyer.title = writeEnabled\n        ? \"Envoyer\" : \"Écriture désactivée\";\n      barre.champ.addEventListener(\"input\", () => {\n        this.brouillonChat[cle] = barre.champ.value;\n        const shell = this.contentEl.querySelector(\".cm-shell\");\n        if (shell) shell.classList.add(\"omc-clavier-natif\");\n        this.majHauteurBasFiche();\n      });\n      barre.champ.addEventListener(\"pointerdown\", () => {\n        const shell = this.contentEl.querySelector(\".cm-shell\");\n        if (shell) shell.classList.add(\"omc-clavier-natif\");\n      });\n\n      const autocomplete = this.installerAutocompleteCartesIcones(\n        barre.champ, barre);\n      // Le handler Entrée du chat partage est installe avant\n      // celui de l'autocomplete, qui ne peut donc pas passer\n      // avant sur le champ lui-meme : capture sur la barre,\n      // Entrée choisit la suggestion ouverte sans envoyer.\n      barre.addEventListener(\"keydown\", (event) => {\n        if (event.key !== \"Enter\" || !autocomplete ||\n            autocomplete.panneau.hidden) return;\n        const choix = autocomplete.panneau.querySelector(\n          \".omc-autocomplete-choix.actif\") ||\n          autocomplete.panneau.querySelector(\".omc-autocomplete-choix\");\n        if (!choix) return;\n        event.preventDefault();\n        event.stopPropagation();\n        choix.click();\n      }, true);\n      return barre;\n    }\n\n    // Autocomplete partage parametre par declencheur : [[ les\n    // cartes en wikilien, @ les icones en jeton moteur, creation\n    // d'icone sur le fly avec confirmation, jamais d'ecriture\n    // silencieuse.\n    installerAutocompleteCartesIcones(champ, conteneur, typesAutorises) {\n      return AutocompletePartage.installerAutocomplete({\n        champ,\n        conteneur,\n        typesAutorises: typesAutorises || null,\n        suggestionsPour: (type) => type === \"@\"\n          ? suggestionsIcones(this.env.assetsState)\n          : suggestionsCartes(this.cards),\n        insertionPour: (suggestion, declencheur) =>\n          declencheur.type === \"@\"\n            ? suggestion.cible\n            : \"[[\" + suggestion.cible + \"]]\",\n        onCreerPour: (type, nom) => type === \"@\"\n          ? this.creerIcone(nom)\n          : null,\n        labelsPour: (type) => type === \"@\"\n          ? {\n              typeNouveau: \"Icône\",\n              creerAvecTexte: (texte) =>\n                \"Créer l'icône « \" + texte + \" »\",\n              detailNouveau: \"Repli générique\",\n              echecCreation: \"Création d'icône impossible.\",\n            }\n          : null,\n        limite: 6,\n      });\n    }\n\n    // Creation d'icone sur le fly : jeton insere tout de suite,\n    // enregistrement au manifeste seulement apres confirmation\n    // et ecriture activee. SVG absent : entree nommee plus\n    // fichier placeholder generique visible, a remplacer.\n    async creerIcone(nom) {\n      const propre = String(nom || \"\").replace(/\\s+/g, \" \").trim();\n      if (!propre) return null;\n      const existante = suggestionsIcones(this.env.assetsState)\n        .find((s) => AutocompletePartage.normaliserRecherche(s.titre) ===\n          AutocompletePartage.normaliserRecherche(propre));\n      if (existante) return existante;\n      const resultat = await this.env.intention(\"creer-icone\",\n        { nom: propre });\n      if (resultat && resultat.pendingWrite) {\n        this.pendingWrite = resultat.pendingWrite;\n        this.render();\n      }\n      return (resultat && resultat.suggestion) ||\n        { cible: \"[icône \" + propre + \"]\", titre: propre };\n    }\n\n    async annulerDerniereReponse(card) {\n      const derniere = this.derniereReponse;\n      if (!derniere || derniere.path !== card.path) return;\n      const resultat = await this.env.intention(\"annuler-reponse\", {\n        path: derniere.path, question: derniere.question,\n        bloc: derniere.bloc,\n      });\n      if (!resultat || !resultat.ok) {\n        this.env.notice((resultat && resultat.message) ||\n          \"Annulation impossible.\");\n        return;\n      }\n      this.derniereReponse = null;\n      this.env.notice(\"Réponse annulée\");\n      this.appliquerEtat(resultat.etat, { force: true });\n      this.questionChoisie = derniere.question;\n      this.render();\n    }\n\n    // Barre d'actions au pouce : precedent, Enregistrer\n    // seulement si le brouillon differe de la carte, suivant,\n    // position. Aucun bouton Approuver, demande 31 dec. 2026 :\n    // Nicolas clique le chip Statut Approuvee directement dans\n    // la carte, le brouillon differe alors et Enregistrer\n    // apparait, confirmation simple avec avertissement\n    // questions ouvertes si le statut passe a approuvee. Sans\n    // brouillon different, barre compacte precedent, position,\n    // suivant, aucun bouton d'action.\n    renderBarreActions(card) {\n      const position = this.positionFiche();\n      const modifie = Object.keys(this.extraireEdits(card)).length > 0;\n      return ComposantsPartages.barreActions({\n        document, icone: iconePartagee,\n        classe: modifie ? \"\" : \"cm-barre-compacte\",\n        precedent: {\n          label: \"Précédente\",\n          disabled: !position || position.index === 0,\n          onClick: () => this.allerCarteRelative(-1),\n        },\n        action: modifie ? { label: \"Enregistrer\", icone: \"check\",\n          classe: \"cm-btn-enregistrer\",\n          onClick: () => this.submitForm(card) } : null,\n        suivant: {\n          label: \"Suivante\",\n          disabled: !position || position.index >= position.total - 1,\n          onClick: () => this.allerCarteRelative(1),\n        },\n        position: position\n          ? (position.index + 1) + \"/\" + position.total : null,\n      });\n    }\n\n    // -- Champs modifiables de la page unique, selon la forme\n    // seulement. Saisie texte : face du hero et action\n    // principale mises a jour en direct, aucun re-rendu.\n    // Chips et bascules re-rendent, scroll de fiche preserve\n    // par render.\n    fieldRow(label, input) {\n      const row = h(\"label\", \"cm-field\");\n      row.appendChild(h(\"span\", \"cm-field-label\", label));\n      row.appendChild(input);\n      return row;\n    }\n\n    champTexte(field, valeur, type) {\n      const input = h(\"input\", \"cm-input\");\n      input.type = type || \"text\";\n      const brouillon = this.brouillon[field];\n      input.value = brouillon !== undefined ? brouillon\n        : valeur === null || valeur === undefined ? \"\" : String(valeur);\n      input.dataset.field = field;\n      input.addEventListener(\"input\", () => {\n        this.brouillon[field] = input.value;\n        this.majBrouillonFiche();\n      });\n      return input;\n    }\n\n    champZone(field, valeur, rows, classe) {\n      const input = h(\"textarea\",\n        \"cm-textarea\" + (classe ? \" \" + classe : \"\"));\n      const brouillon = this.brouillon[field];\n      input.value = brouillon !== undefined ? brouillon : valeur || \"\";\n      input.rows = rows || 4;\n      input.dataset.field = field;\n      input.addEventListener(\"input\", () => {\n        this.brouillon[field] = input.value;\n        this.majBrouillonFiche();\n      });\n      const wrap = h(\"span\", \"cm-champ-wrap\");\n      wrap.appendChild(input);\n      // @ icones seulement dans le Texte, seul champ rendu en\n      // texte riche. Saveur et traits sont en texte plain, un\n      // jeton y resterait litteral, aucun autocomplete la.\n      if (field === \"texte\") {\n        this.installerAutocompleteCartesIcones(input, wrap, [\"@\"]);\n      }\n      return wrap;\n    }\n\n    // Chips de formulaire du module composants, choix unique ou\n    // multiple, etat dans le brouillon de la page unique.\n    champChips(field, options, valeurInitiale, multiple) {\n      const courant = this.brouillon[field] !== undefined\n        ? this.brouillon[field]\n        : multiple ? asArray(valeurInitiale).map(asText) : asText(valeurInitiale);\n      this.brouillon[field] = courant;\n      const wrap = ComposantsPartages.chips({\n        document, icone: iconePartagee,\n        classe: \"cm-chips-formulaire\",\n        valeurs: options.map((option) => {\n          const valeur = typeof option === \"string\" ? option : option.value;\n          const label = typeof option === \"string\" ? option : option.label;\n          return {\n            valeur,\n            label,\n            actif: multiple ? courant.includes(valeur) : courant === valeur,\n            classe: field === \"statut\" ? \"cm-chip-statut-\" + valeur : \"\",\n          };\n        }),\n        onToggle: (valeur) => {\n          if (multiple) {\n            const liste = this.brouillon[field].slice();\n            const index = liste.indexOf(valeur);\n            if (index === -1) liste.push(valeur);\n            else liste.splice(index, 1);\n            // Ordre fixe du vocabulaire, pas ordre de toucher.\n            const ordre = options.map((o) =>\n              typeof o === \"string\" ? o : o.value);\n            liste.sort((a, b) => ordre.indexOf(a) - ordre.indexOf(b));\n            this.brouillon[field] = liste;\n          } else {\n            this.brouillon[field] =\n              this.brouillon[field] === valeur && field === \"age\"\n                ? \"\" : valeur;\n          }\n          this.capturerBrouillon();\n          this.render();\n        },\n      });\n      wrap.dataset.field = field;\n      return wrap;\n    }\n\n    champBascule(field, label, valeurInitiale) {\n      const courant = this.brouillon[field] !== undefined\n        ? this.brouillon[field] : Boolean(valeurInitiale);\n      this.brouillon[field] = courant;\n      const row = h(\"button\", \"cm-bascule\" + (courant ? \" cm-bascule-active\" : \"\"));\n      row.type = \"button\";\n      row.dataset.field = field;\n      row.setAttribute(\"aria-pressed\", courant ? \"true\" : \"false\");\n      row.appendChild(h(\"span\", \"cm-bascule-label\", label));\n      row.appendChild(h(\"span\", \"cm-bascule-etat\", courant ? \"oui\" : \"non\"));\n      row.addEventListener(\"click\", () => {\n        this.brouillon[field] = !this.brouillon[field];\n        this.capturerBrouillon();\n        this.render();\n      });\n      return row;\n    }\n\n    // Conception chantiers, Nicolas 1er janv. 2027 : un bouton\n    // par chantier, champ requis facultatif a cote. Bouton =\n    // chantier d'execution, requis rempli = niveau dans la\n    // boite de la face, vide = aucun niveau. Projet : le\n    // niveau requis reste une donnee, jamais dans sa boite,\n    // face projet sans deblocage comme l'oracle.\n    champChantiers(card) {\n      const courant = this.brouillon.choix_chantier !== undefined\n        ? asArray(this.brouillon.choix_chantier).map(asText)\n        : asArray(card.choix_chantier).map(asText);\n      this.brouillon.choix_chantier = courant;\n      const requis = requisChantiers(card);\n      const wrap = h(\"div\", \"cm-chantiers\");\n      for (const chantier of CHANTIERS) {\n        const rangee = h(\"div\", \"cm-chantier-rangee\");\n        const actif = courant.includes(chantier);\n        const bouton = h(\"button\",\n          \"cm-chantier-bouton\" + (actif ? \" cm-chantier-actif\" : \"\"));\n        bouton.type = \"button\";\n        bouton.dataset.chantier = chantier;\n        bouton.setAttribute(\"aria-pressed\", actif ? \"true\" : \"false\");\n        const pastille = h(\"span\", \"cm-chantier-pastille\");\n        pastille.style.background =\n          (typeof Core !== \"undefined\" && Core.CHANTIER_COLORS &&\n            Core.CHANTIER_COLORS[chantier]) || \"\";\n        bouton.appendChild(pastille);\n        bouton.appendChild(h(\"span\", \"cm-chantier-nom\", chantier));\n        bouton.addEventListener(\"click\", () => {\n          const liste = asArray(this.brouillon.choix_chantier)\n            .map(asText);\n          const index = liste.indexOf(chantier);\n          if (index === -1) liste.push(chantier);\n          else liste.splice(index, 1);\n          liste.sort((a, b) =>\n            CHANTIERS.indexOf(a) - CHANTIERS.indexOf(b));\n          this.brouillon.choix_chantier = liste;\n          this.capturerBrouillon();\n          this.render();\n        });\n        rangee.appendChild(bouton);\n        const champ = h(\"input\", \"cm-input cm-chantier-requis\");\n        champ.type = \"number\";\n        champ.inputMode = \"numeric\";\n        champ.min = \"0\";\n        champ.placeholder = \"requis\";\n        champ.dataset.field = \"requis.\" + chantier;\n        champ.setAttribute(\"aria-label\", chantier + \" requis\");\n        const brouillonRequis = this.brouillon[\"requis.\" + chantier];\n        champ.value = brouillonRequis !== undefined ? brouillonRequis\n          : requis[chantier] === undefined ? \"\" : String(requis[chantier]);\n        if (brouillonRequis === undefined) {\n          this.brouillon[\"requis.\" + chantier] = champ.value;\n        }\n        champ.addEventListener(\"input\", () => {\n          this.brouillon[\"requis.\" + chantier] = champ.value;\n          this.majBrouillonFiche();\n        });\n        rangee.appendChild(champ);\n        wrap.appendChild(rangee);\n      }\n      return wrap;\n    }\n\n    renderForm(card) {\n      const form = h(\"form\", \"cm-form\");\n      form.addEventListener(\"submit\", (event) => event.preventDefault());\n      const compagnie = [\"evenement\", \"projet\", \"departement\"].includes(card.forme);\n\n      form.appendChild(this.fieldRow(\"Nom\", this.champTexte(\"nom\", card.nom || card.titre)));\n      form.appendChild(this.fieldRow(\"Statut\",\n        this.champChips(\"statut\", STATUTS, card.statut, false)));\n      form.appendChild(this.fieldRow(\"Âge\",\n        this.champChips(\"age\", [\"1\", \"2\", \"3\", \"4\"],\n          card.age === \"\" || card.age == null ? \"\" : String(card.age), false)));\n      if (this.brouillon.age_requis === undefined) {\n        const actuel = ageRequis(card);\n        this.brouillon.age_requis = actuel === null ? \"\" : String(actuel);\n      }\n      form.appendChild(this.fieldRow(\"Âge requis\",\n        this.champTexte(\"age_requis\", this.brouillon.age_requis,\n          \"number\")));\n\n      if (compagnie) {\n        form.appendChild(this.fieldRow(\"Points d'action\",\n          this.champTexte(\"points_action\", card.points_action, \"number\")));\n        if (card.forme !== \"departement\") {\n          form.appendChild(this.fieldRow(\"Chantiers\",\n            this.champChantiers(card)));\n        }\n        form.appendChild(this.fieldRow(\"Caractéristique\",\n          this.champChips(\"tag\", CARACTERISTIQUES, caracteristiques(card), true)));\n        form.appendChild(this.champBascule(\"persistant\", \"Persistant\", card.persistant));\n        form.appendChild(this.champBascule(\"obligatoire\", \"Obligatoire\", card.obligatoire));\n      }\n      if (card.forme === \"projet\") {\n        form.appendChild(this.fieldRow(\"Chemin de projet\",\n          this.champTexte(\"projet_chemin\",\n            asArray(card.projet_chemin).map(asText).join(\", \"))));\n      }\n      if (card.forme === \"departement\") {\n        form.appendChild(this.fieldRow(\"Département\",\n          this.champChips(\"departement_type\", CHANTIERS, card.departement_type, false)));\n        form.appendChild(this.champBascule(\"deblocage_dans_boite\",\n          \"Déblocage dans la boîte\", card.deblocage_dans_boite));\n      }\n      if (card.forme === \"employe\") {\n        form.appendChild(this.fieldRow(\"Coût\", this.champTexte(\"cout\", card.cout, \"number\")));\n        form.appendChild(this.fieldRow(\"Intérêts\",\n          this.champChips(\"interets\", CHANTIERS, card.interets, true)));\n        form.appendChild(this.fieldRow(\"Traits\",\n          this.champZone(\"traits\", asArray(card.traits).map(asText).join(\"\\n\"), 3)));\n        form.appendChild(this.fieldRow(\"Passif\",\n          this.champChips(\"passif\", [\"ap\", \"ep\", \"activer\", \"bureau\"], card.passif, false)));\n        form.appendChild(this.fieldRow(\"Ovales\",\n          this.champTexte(\"ovales\", card.ovales, \"number\")));\n      }\n      if (card.forme === \"type\") {\n        const stats = card.stats_depart || {};\n        for (const caracteristique of CARACTERISTIQUES) {\n          form.appendChild(this.fieldRow(\"Départ · \" + caracteristique,\n            this.champTexte(\"stats_depart.\" + caracteristique,\n              stats[caracteristique], \"number\")));\n        }\n        const porte = card.porte || {};\n        form.appendChild(this.fieldRow(\"Porte\",\n          this.champChips(\"porte.caracteristique\", CARACTERISTIQUES,\n            porte.caracteristique, false)));\n        form.appendChild(this.fieldRow(\"Minimum\",\n          this.champTexte(\"porte.minimum\", porte.minimum, \"number\")));\n        const piste = asArray(card.piste);\n        piste.forEach((etape, index) => {\n          form.appendChild(this.fieldRow(\"Piste \" + (index + 1) + \", moment\",\n            this.champTexte(\"piste.\" + index + \".moment\", etape && etape.moment)));\n          form.appendChild(this.fieldRow(\"Piste \" + (index + 1) + \", éclairs\",\n            this.champTexte(\"piste.\" + index + \".eclairs\",\n              etape && etape.eclairs, \"number\")));\n        });\n        form.appendChild(this.fieldRow(\"Nombre de base\",\n          this.champTexte(\"nombre_base\", card.nombre_base, \"number\")));\n        form.appendChild(this.fieldRow(\"Déclencheuse\",\n          this.champTexte(\"declencheuse\", card.declencheuse)));\n      }\n\n      form.appendChild(this.fieldRow(\"Texte\", this.champZone(\"texte\", card.texte, 6)));\n      form.appendChild(this.fieldRow(\"Saveur\",\n        this.champZone(\"saveur\", card.saveur, 7, \"cm-textarea-saveur\")));\n\n      return form;\n    }\n\n    capturerBrouillon() {\n      for (const input of this.contentEl.querySelectorAll(\"[data-field]\")) {\n        if (input.tagName === \"INPUT\" || input.tagName === \"TEXTAREA\" ||\n            input.tagName === \"SELECT\") {\n          this.brouillon[input.dataset.field] =\n            input.type === \"checkbox\" ? input.checked : input.value;\n        }\n      }\n    }\n\n    // Edits reels du brouillon contre la carte lue, seuls\n    // champs differents. Sert a l'action principale\n    // Enregistrer et a l'envoi du formulaire, meme calcul.\n    extraireEdits(card) {\n      const b = this.brouillon;\n      const edits = {};\n      const texte = (field, actuel) => {\n        if (b[field] === undefined) return;\n        if (String(b[field]).trim() !== asText(actuel)) edits[field] = String(b[field]).trim();\n      };\n      const nombre = (field, actuel) => {\n        if (b[field] === undefined) return;\n        if (String(b[field]).trim() !== asText(actuel)) edits[field] = b[field];\n      };\n      const liste = (field, actuel) => {\n        if (b[field] === undefined) return;\n        const valeur = asArray(b[field]).map(asText).filter(Boolean);\n        if (valeur.join(\"\\n\") !== asArray(actuel).map(asText).join(\"\\n\")) edits[field] = valeur;\n      };\n      const bascule = (field, actuel) => {\n        if (b[field] === undefined) return;\n        if (Boolean(b[field]) !== Boolean(actuel)) edits[field] = Boolean(b[field]);\n      };\n\n      texte(\"nom\", card.nom || card.titre);\n      if (b.statut !== undefined && b.statut !== card.statut) edits.statut = b.statut;\n      if (b.age !== undefined) {\n        const actuel = card.age === \"\" || card.age == null ? \"\" : String(card.age);\n        if (b.age !== actuel) edits.age = b.age;\n      }\n      if (Object.keys(b).some((k) => k.indexOf(\"requis.\") === 0) ||\n          b.age_requis !== undefined) {\n        const requis = {};\n        for (const chantier of CHANTIERS) {\n          requis[chantier] = b[\"requis.\" + chantier] !== undefined\n            ? b[\"requis.\" + chantier]\n            : requisChantiers(card)[chantier];\n        }\n        const compose = composerDeblocage(card, requis,\n          b.age_requis !== undefined ? b.age_requis : ageRequis(card));\n        if (compose !== String(card.deblocage || \"\").trim()) {\n          edits.deblocage = compose;\n        }\n      }\n      nombre(\"points_action\", card.points_action);\n      liste(\"choix_chantier\", card.choix_chantier);\n      if (b.tag !== undefined) {\n        const valeur = asArray(b.tag).map(asText).filter(Boolean);\n        if (valeur.join(\"\\n\") !== caracteristiques(card).join(\"\\n\")) {\n          edits.tag = valeur.length === 1 ? valeur[0] : valeur;\n        }\n      }\n      bascule(\"persistant\", card.persistant);\n      bascule(\"obligatoire\", card.obligatoire);\n      if (edits.obligatoire !== undefined) {\n        edits.badge_creux = edits.obligatoire;\n      }\n      if (b.projet_chemin !== undefined) {\n        const valeur = String(b.projet_chemin).split(\",\")\n          .map((part) => part.trim()).filter(Boolean);\n        if (valeur.join(\"\\n\") !== asArray(card.projet_chemin).map(asText).join(\"\\n\")) {\n          edits.projet_chemin = valeur;\n        }\n      }\n      if (b.departement_type !== undefined &&\n          b.departement_type !== asText(card.departement_type)) {\n        edits.departement_type = b.departement_type;\n      }\n      bascule(\"deblocage_dans_boite\", card.deblocage_dans_boite);\n      nombre(\"cout\", card.cout);\n      liste(\"interets\", card.interets);\n      if (b.traits !== undefined) {\n        const valeur = String(b.traits).split(/\\r?\\n/)\n          .map((part) => part.trim()).filter(Boolean);\n        if (valeur.join(\"\\n\") !== asArray(card.traits).map(asText).join(\"\\n\")) {\n          edits.traits = valeur;\n        }\n      }\n      if (b.passif !== undefined && b.passif !== asText(card.passif)) {\n        edits.passif = b.passif;\n      }\n      nombre(\"ovales\", card.ovales);\n      const stats = {};\n      let statsChangees = false;\n      for (const caracteristique of CARACTERISTIQUES) {\n        const field = \"stats_depart.\" + caracteristique;\n        if (b[field] === undefined) continue;\n        const actuel = card.stats_depart ? card.stats_depart[caracteristique] : undefined;\n        if (String(b[field]).trim() !== asText(actuel)) {\n          stats[caracteristique] = b[field];\n          statsChangees = true;\n        }\n      }\n      if (statsChangees) edits.stats_depart = stats;\n      const porteActuelle = card.porte || {};\n      if ((b[\"porte.caracteristique\"] !== undefined &&\n           b[\"porte.caracteristique\"] !== asText(porteActuelle.caracteristique)) ||\n          (b[\"porte.minimum\"] !== undefined &&\n           String(b[\"porte.minimum\"]).trim() !== asText(porteActuelle.minimum))) {\n        edits.porte = {\n          caracteristique: b[\"porte.caracteristique\"],\n          minimum: b[\"porte.minimum\"],\n        };\n      }\n      const pisteActuelle = asArray(card.piste);\n      if (pisteActuelle.length) {\n        const piste = pisteActuelle.map((etape, index) => ({\n          moment: b[\"piste.\" + index + \".moment\"] !== undefined\n            ? b[\"piste.\" + index + \".moment\"] : etape.moment,\n          eclairs: b[\"piste.\" + index + \".eclairs\"] !== undefined\n            ? b[\"piste.\" + index + \".eclairs\"] : etape.eclairs,\n        }));\n        const avant = pisteActuelle.map((e) => e.moment + \":\" + e.eclairs).join(\"|\");\n        const apres = piste.map((e) => e.moment + \":\" + e.eclairs).join(\"|\");\n        if (avant !== apres) edits.piste = piste;\n      }\n      nombre(\"nombre_base\", card.nombre_base);\n      texte(\"declencheuse\", card.declencheuse);\n      if (b.texte !== undefined && b.texte.trim() !== (card.texte || \"\").trim()) {\n        edits.texte = b.texte.trim();\n      }\n      if (b.saveur !== undefined && b.saveur.trim() !== (card.saveur || \"\").trim()) {\n        edits.saveur = b.saveur.trim();\n      }\n      return edits;\n    }\n\n    submitForm(card) {\n      this.capturerBrouillon();\n      const edits = this.extraireEdits(card);\n      if (Object.keys(edits).length === 0) {\n        this.env.notice(\"Aucun changement\");\n        return;\n      }\n      this.proposeWrite(card, edits,\n        \"Modifier · \" + (card.nom || card.id || card.path),\n        edits.statut === \"approuvee\");\n    }\n\n    // Confirmation simple, sans section diff, demande\n    // 31 dec. 2026 : il la voit dans GitHub. Approuver passe\n    // par le chip Statut Approuvee dans la carte, puis\n    // Enregistrer, puis Écrire, aucun bouton Approuver.\n    proposeWrite(card, edits, label, approbation) {\n      let newContent;\n      try {\n        newContent = buildUpdatedContent(card, edits);\n      } catch (error) {\n        this.env.notice(error && error.message);\n        return;\n      }\n      this.proposeWriteContenu(card, newContent, label, approbation, null);\n    }\n\n    // Meme confirmation et meme garde hash, contenu deja\n    // construit, par exemple la reponse chat avec son bloc\n    // exact a annuler.\n    proposeWriteContenu(card, newContent, label, approbation, options) {\n      if (newContent === card.rawContent) {\n        this.env.notice(\"Aucun changement\");\n        this.render();\n        return;\n      }\n      this.pendingWrite = {\n        path: card.path,\n        baseHash: card.hash || null,\n        baseContent: card.rawContent,\n        newContent,\n        label,\n        approbation: Boolean(approbation),\n        questions: approbation ? card.questionsOuvertes.slice() : [],\n        options: options || null,\n      };\n      this.render();\n    }\n\n    renderConfirmation(shell) {\n      const pending = this.pendingWrite;\n      const overlay = h(\"div\", \"cm-overlay\");\n      const dialog = h(\"div\", \"cm-dialog cm-dialog-confirmation\");\n      dialog.setAttribute(\"role\", \"dialog\");\n      dialog.setAttribute(\"aria-modal\", \"true\");\n      dialog.appendChild(h(\"h3\", \"cm-section-title\", pending.label));\n      dialog.appendChild(h(\"p\", \"cm-dialog-text cm-dialog-fichier\",\n        pending.path));\n      if (pending.approbation && pending.questions.length > 0) {\n        dialog.appendChild(h(\"p\", \"cm-dialog-text\",\n          \"Cette carte a encore \" + pending.questions.length +\n          \" question\" + (pending.questions.length > 1 ? \"s\" : \"\") +\n          \" ouverte\" + (pending.questions.length > 1 ? \"s\" : \"\") +\n          \". Approuver quand même, questions ouvertes comprises ?\"));\n        const liste = h(\"ul\", \"cm-question-list\");\n        for (const question of pending.questions) {\n          liste.appendChild(h(\"li\", \"cm-question-item\", question.texte));\n        }\n        dialog.appendChild(liste);\n      }\n      if (!this.env.settings.writeEnabled) {\n        dialog.appendChild(h(\"p\", \"cm-banner\",\n          \"Écriture désactivée\"));\n      }\n      const actions = h(\"div\", \"cm-dialog-actions\");\n      actions.appendChild(button(\"\", \"Annuler\", () => {\n        this.pendingWrite = null;\n        this.render();\n      }));\n      const confirm = button(\"cm-btn-ecrire\", \"Écrire\", () => this.confirmWrite());\n      confirm.disabled = !this.env.settings.writeEnabled;\n      if (confirm.disabled) {\n        confirm.title = \"Écriture désactivée\";\n        confirm.setAttribute(\"aria-label\", \"Écrire, désactivée\");\n      }\n      actions.appendChild(confirm);\n      dialog.appendChild(actions);\n      overlay.appendChild(dialog);\n      shell.appendChild(overlay);\n    }\n\n    async confirmWrite() {\n      const pending = this.pendingWrite;\n      if (!pending) return;\n      if (!this.env.settings.writeEnabled) {\n        this.env.notice(\"Écriture désactivée\");\n        return;\n      }\n      const resultat = await this.env.intention(\"ecrire\", {\n        path: pending.path,\n        baseHash: pending.baseHash,\n        baseContent: pending.baseContent,\n        newContent: pending.newContent,\n        options: pending.options || null,\n      });\n      if (!resultat || !resultat.ok) {\n        this.conflict = {\n          path: pending.path,\n          draftContent: pending.newContent,\n          message: (resultat && resultat.message) ||\n            \"Écriture refusée. Brouillon conservé ci-dessous.\",\n        };\n        this.pendingWrite = null;\n        this.render();\n        return;\n      }\n      this.pendingWrite = null;\n      if (pending.options && pending.options.type === \"icone\") {\n        this.env.notice(\"Icône enregistrée, repli générique\");\n        this.appliquerEtat(resultat.etat, { force: true });\n        return;\n      }\n      this.env.notice(\"Écrit : \" + pending.path);\n      if (pending.options && pending.options.type === \"reponse\") {\n        this.derniereReponse = {\n          path: pending.path,\n          question: pending.options.question,\n          bloc: pending.options.bloc,\n        };\n        delete this.brouillonChat[pending.options.brouillonCle];\n        this.questionChoisie = null;\n        this.appliquerEtat(resultat.etat, { force: true });\n        return;\n      }\n      this.editing = false;\n      this.brouillon = {};\n      const position = this.positionFiche();\n      const enFile = this.contexte && this.contexte.type === \"file\";\n      this.appliquerEtat(resultat.etat, { force: true });\n      if (enFile && position && position.index + 1 < position.total) {\n        this.selectedPath = this.contexte.liste[position.index + 1];\n        this.facePleineLargeur = false;\n        this.questionChoisie = null;\n        this.render();\n        const ficheScroll = this.contentEl.querySelector(\n          \".omc-fiche-scroll\");\n        if (ficheScroll) ficheScroll.scrollTop = 0;\n      } else if (enFile) {\n        this.fermerFiche();\n      } else {\n        this.render();\n      }\n    }\n\n    renderConflict(shell) {\n      const overlay = h(\"div\", \"cm-overlay\");\n      const dialog = h(\"div\", \"cm-dialog cm-dialog-wide\");\n      dialog.setAttribute(\"role\", \"dialog\");\n      dialog.setAttribute(\"aria-modal\", \"true\");\n      dialog.appendChild(h(\"h3\", \"cm-section-title\", \"Conflit, brouillon conservé\"));\n      dialog.appendChild(h(\"p\", \"cm-dialog-text\", this.conflict.message));\n      const draft = h(\"textarea\", \"cm-textarea cm-draft\");\n      draft.readOnly = true;\n      draft.rows = 12;\n      draft.value = this.conflict.draftContent;\n      dialog.appendChild(draft);\n      const actions = h(\"div\", \"cm-dialog-actions\");\n      actions.appendChild(button(\"\", \"Copier\", async () => {\n        try {\n          await navigator.clipboard.writeText(this.conflict.draftContent);\n          this.env.notice(\"Copié\");\n        } catch (error) {\n          draft.select();\n          this.env.notice(\"Copie manuelle du brouillon\");\n        }\n      }));\n      actions.appendChild(button(\"cm-btn-ecrire\", \"Recharger\", async () => {\n        this.conflict = null;\n        this.editing = false;\n        await this.reload(true);\n      }));\n      dialog.appendChild(actions);\n      overlay.appendChild(dialog);\n      shell.appendChild(overlay);\n    }\n  }\n\n\n/* Amorce iframe Card Maker : configuration metier seulement.\n   Le pont postMessage type, requetes, reponses, repli borne,\n   etat et geometries, vit dans le module partage\n   hote-iframe.js, extrait le 31 dec. 2026. Ici : l'etat\n   initial des cartes, l'interface a instancier et le prefixe\n   du protocole. Aucun toucher d'ici ne remonte au document\n   hote, aucun flash du chrome natif. */\n\n(function () {\n  const racine = document.getElementById(\"cm-racine\");\n  const env = {\n    cards: [],\n    settings: { cardsFolder: \"Cartes\",\n      assetsFolder: \"Cartes/assets\", writeEnabled: false },\n    assetsState: { status: \"inconnu\", fontCount: 0, iconCount: 0,\n      folder: \"Cartes/assets\", errors: [], fonts: [], icons: {} },\n    hauteurClavier: 0,\n    geometrie: { telephone: true },\n    geometrieClavier: null,\n  };\n  const interfaceCartes = new CardMakerInterface(racine, env);\n  window.__CM_INTERFACE__ = interfaceCartes;\n\n  const pont = HoteIframePartage.creerPontIframe({\n    prefixe: \"card-maker\",\n    /* Geometrie appliquee par le pont commun, bornes,\n       planchers Dynamic Island, theme valide, classes chrome\n       dont nav-native-bloquante, audit 31 dec. 2026. */\n    appliquerGeometrie: true,\n    surEtat: (etat) => interfaceCartes.appliquerEtat(etat, {}),\n    surGeometrie: (geometrie) => {\n      env.geometrie = geometrie || env.geometrie;\n      interfaceCartes.appliquerGeometrie();\n    },\n    surGeometrieClavier: (geometrie) =>\n      interfaceCartes.surGeometrieClavier(geometrie),\n  });\n  env.signalerClavier = (phase) => pont.signalerClavier(phase);\n  env.notice = (message) => pont.notifier(\"notice\", { message });\n  env.signalerEtat = (etat) => pont.signalerEtat(etat);\n  env.intention = (intention, payload) =>\n    pont.intention(intention, payload);\n\n  interfaceCartes.demarrer();\n  pont.pret();\n})();\n</script>\n</body>\n</html>\n";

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
  modulesPartages: { IconesPartagees, FiltresPartages,
    ChromeNatifPartage, HoteIframePartage, ComposantsPartages,
    ChatPartage, AutocompletePartage, EcriturePartagee },
};
