"use strict";

/* Pont iframe Card Maker, patron explorateur de lectures.
   L'iframe rend tout, le parent Obsidian garde le vault,
   la geometrie et l'ecriture. Intentions typees avec
   identifiant de requete, reponses du parent, etat pousse
   par le parent. Aucun toucher d'ici ne remonte au document
   hote, aucun flash du chrome natif. */

(function () {
  const racine = document.getElementById("cm-racine");
  let prochainId = 1;
  const enAttente = new Map();

  function poster(message) {
    window.parent.postMessage(message, "*");
  }

  const env = {
    cards: [],
    settings: { cardsFolder: "Cartes",
      assetsFolder: "Cartes/assets", writeEnabled: false },
    assetsState: { status: "inconnu", fontCount: 0, iconCount: 0,
      folder: "Cartes/assets", errors: [], fonts: [], icons: {} },
    hauteurClavier: 0,
    geometrie: { telephone: true },
    notice: (message) => poster({ type: "card-maker:intention",
      id: 0, intention: "notice", payload: { message } }),
    signalerEtat: (etat) => poster({
      type: "card-maker:etat-interface", etat }),
    intention: (intention, payload) => new Promise((resolve) => {
      const id = prochainId++;
      enAttente.set(id, resolve);
      poster({ type: "card-maker:intention", id, intention,
        payload: payload || {} });
      /* Repli borne : un parent muet ne bloque jamais
         l'interface, le brouillon reste affiche. */
      setTimeout(() => {
        if (enAttente.has(id)) {
          enAttente.delete(id);
          resolve({ ok: false,
            message: "Parent sans réponse, rien n'a été écrit." });
        }
      }, 15000);
    }),
  };

  const interfaceCartes = new CardMakerInterface(racine, env);
  window.__CM_INTERFACE__ = interfaceCartes;

  window.addEventListener("message", (e) => {
    const data = e.data || {};
    if (data.type === "card-maker:etat") {
      interfaceCartes.appliquerEtat(data.etat, {});
    } else if (data.type === "card-maker:geometrie") {
      env.geometrie = data.geometrie || env.geometrie;
      interfaceCartes.appliquerGeometrie();
    } else if (data.type === "card-maker:geometrie-clavier") {
      interfaceCartes.surGeometrieClavier(data.geometrie);
    } else if (data.type === "card-maker:resultat") {
      const resolve = enAttente.get(data.id);
      if (resolve) {
        enAttente.delete(data.id);
        resolve(data.resultat);
      }
    }
  });

  interfaceCartes.demarrer();
  poster({ type: "card-maker:pret" });
})();
