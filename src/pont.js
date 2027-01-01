"use strict";

/* Amorce iframe Card Maker : configuration metier seulement.
   Le pont postMessage type, requetes, reponses, repli borne,
   etat et geometries, vit dans le module partage
   hote-iframe.js, extrait le 31 dec. 2026. Ici : l'etat
   initial des cartes, l'interface a instancier et le prefixe
   du protocole. Aucun toucher d'ici ne remonte au document
   hote, aucun flash du chrome natif. */

(function () {
  const racine = document.getElementById("cm-racine");
  const env = {
    cards: [],
    settings: { cardsFolder: "Cartes",
      assetsFolder: "Cartes/assets", writeEnabled: false },
    assetsState: { status: "inconnu", fontCount: 0, iconCount: 0,
      folder: "Cartes/assets", errors: [], fonts: [], icons: {} },
    hauteurClavier: 0,
    geometrie: { telephone: true },
    geometrieClavier: null,
  };
  const interfaceCartes = new CardMakerInterface(racine, env);
  window.__CM_INTERFACE__ = interfaceCartes;

  const pont = HoteIframePartage.creerPontIframe({
    prefixe: "card-maker",
    /* Geometrie appliquee par le pont commun, bornes,
       planchers Dynamic Island, theme valide, classes chrome
       dont nav-native-bloquante, audit 31 dec. 2026. */
    appliquerGeometrie: true,
    surEtat: (etat) => interfaceCartes.appliquerEtat(etat, {}),
    surGeometrie: (geometrie) => {
      env.geometrie = geometrie || env.geometrie;
      interfaceCartes.appliquerGeometrie();
    },
    surGeometrieClavier: (geometrie) =>
      interfaceCartes.surGeometrieClavier(geometrie),
  });
  env.signalerClavier = (phase) => pont.signalerClavier(phase);
  env.notice = (message) => pont.notifier("notice", { message });
  env.signalerEtat = (etat) => pont.signalerEtat(etat);
  env.intention = (intention, payload) =>
    pont.intention(intention, payload);

  interfaceCartes.demarrer();
  pont.pret();
})();
