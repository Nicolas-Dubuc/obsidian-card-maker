"use strict";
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

/* __EXPORTS_PARTAGES__ */
if (typeof module !== "undefined" && module.exports) {
  module.exports = ChromeNatifPartage;
}
