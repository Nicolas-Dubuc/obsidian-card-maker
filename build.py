#!/usr/bin/env python3
"""Regenere main.js et styles.css depuis src/.

Architecture iframe comme l'explorateur de lectures, 0.6.0 :
le parent Obsidian garde le vault, la geometrie et
l'ecriture, l'iframe srcdoc sandbox allow-scripts rend
toute l'interface. Ses touchers ne remontent pas au
document hote, aucun flash du chrome natif, et le CSS hote
ne l'atteint pas.

main.js = modules partages + moteur core + src/ui.js sans
la section interface, avec le document iframe bundle en
chaine JSON au marqueur __DOCUMENT_IFRAME_JSON__.
Document iframe = commun.css + styles iframe + modules
partages + core + fonctions pures + section interface de
src/ui.js + src/pont.js, extraits par marqueurs exactement
une fois, fermetures de script et de style echappees.
styles.css = commun.css + styles parent de src/styles.css.
Le bundling generique, sections par marqueurs, exports
partages, echappements et document iframe, vit dans le
helper partage scripts/bundle_iframe.py, vendore depuis
obsidian-iphone-utils comme les modules JS et CSS.
"""
import json
import pathlib
import re
import sys

BASE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(BASE / "scripts"))
from bundle_iframe import (sans_use_strict, section, sans_section,
                           retirer_exports_partages,
                           construire_document_iframe,
                           en_couche_css, verifier_interdits,
                           verifier_lookbehind)

SHARED_ORDER = ["icones.js", "filtres.js", "chrome-natif.js",
                "hote-iframe.js", "composants.js", "chat.js",
                "autocomplete.js", "ecriture.js"]
LIAISON = [
    'const Core = require("./core.js");',
    'const IconesPartagees = require("./shared/icones.js");',
    'const FiltresPartages = require("./shared/filtres.js");',
    'const ChromeNatifPartage = require("./shared/chrome-natif.js");',
    'const HoteIframePartage = require("./shared/hote-iframe.js");',
    'const ComposantsPartages = require("./shared/composants.js");',
    'const ChatPartage = require("./shared/chat.js");',
    'const AutocompletePartage = require("./shared/autocomplete.js");',
    'const EcriturePartagee = require("./shared/ecriture.js");',
]



def lire(relatif):
    chemin = BASE / relatif
    if not chemin.exists():
        sys.exit("build: fichier manquant " + relatif)
    return chemin.read_text()


def construire():
    morceaux_partages = []
    for nom in SHARED_ORDER:
        texte = retirer_exports_partages(
            sans_use_strict(lire("src/shared/" + nom)), nom)
        morceaux_partages.append(texte.rstrip())
    partages = "\n\n\n".join(morceaux_partages)

    core = sans_use_strict(lire("src/core.js"))
    core, n = re.subn(r"\nmodule\.exports = \{", "\nreturn {", core)
    assert n == 1, "exports core introuvables"
    bloc_core = "const Core = (() => {\n" + core.rstrip() + "\n})();"

    ui = sans_use_strict(lire("src/ui.js"))
    assert ui.count("__MARQUEUR_INTEGRATION__") == 1, "marqueur integration"
    assert ui.count("__DOCUMENT_IFRAME_JSON__") == 1, "marqueur document"
    for ligne in LIAISON:
        assert ui.count(ligne) == 1, "ligne de liaison absente ou double : " + ligne
        ui = ui.replace(ligne + "\n", "")
    pur = section(ui, "// __DEBUT_PUR__", "// __FIN_PUR__", "pur")
    interface = section(ui, "// __DEBUT_INTERFACE__",
                        "// __FIN_INTERFACE__", "interface")
    # Parent : ui sans la section interface, elle vit dans
    # l'iframe seulement, aucun double mode DOM direct.
    ui_parent = sans_section(ui, "// __DEBUT_INTERFACE__",
                             "// __FIN_INTERFACE__")
    ui_parent = ui_parent.replace(
        "  CardMakerPlugin.Interface = CardMakerInterface;\n", "")
    assert "CardMakerInterface" not in ui_parent, "interface dans parent"
    ui_parent, n = re.subn(r"\nmodule\.exports = \{.*?\};\s*$", "\n",
                           ui_parent, flags=re.S)
    assert n == 1, "exports ui introuvables"

    styles_bruts = lire("src/styles.css")
    styles_parent = section(styles_bruts, "/* __PARENT__ */",
                            "/* __IFRAME__ */", "styles parent")
    styles_iframe = styles_bruts.split("/* __IFRAME__ */", 1)[1]
    commun = lire("src/shared/commun.css").rstrip()

    pont = sans_use_strict(lire("src/pont.js"))
    script_iframe = "\n\n\n".join([
        partages, bloc_core, pur.strip(), "const core = Core;",
        interface.strip(),
        pont.strip()])
    # commun.css en couche cascade @layer omc, parent et
    # iframe, comme l'explorateur : les regles locales hors
    # couche gagnent, audit d'ecart 31 dec. 2026.
    document_iframe = construire_document_iframe(
        "Card Maker",
        styles_iframe.strip(),
        script_iframe,
        racine_id="cm-racine",
        styles_en_couche=commun,
        controle_lookbehind=True, controle_degrade=True,
        interdits=["text-overflow: ellipsis"])

    ui_parent = ui_parent.replace(
        "__DOCUMENT_IFRAME_JSON__",
        json.dumps(document_iframe, ensure_ascii=False))

    queue = (
        "module.exports = createPlugin(Core);\n"
        "module.exports.Core = Core;\n"
        "module.exports.createPlugin = createPlugin;\n"
        "module.exports.internals = {\n"
        "  DEFAULT_SETTINGS,\n"
        "  parseCardContent,\n"
        "  applyFilters,\n"
        "  filterOptions,\n"
        "  filterOptionCounts,\n"
        "  questionOptionCounts,\n"
        "  counters,\n"
        "  emptyFilters,\n"
        "  buildUpdatedContent,\n"
        "  chantiersDerives,\n"
        "  requisChantiers, ageRequis, composerDeblocage,\n"
        "  fileRevision,\n"
        "  fileEnCours,\n"
        "  coutCarte,\n"
        "  pointsCarte,\n"
        "  statsPoints,\n"
        "  formatResumeCout, moyenneApercu,\n"
        "  buildReponseQuestion,\n"
        "  retirerBlocExact,\n"
        "  annulerReponseQuestion,\n"
        "  suggestionsLiens,\n"
        "  suggestionsIcones,\n"
        "  jetonIcone,\n"
        "  declencheurLien,\n"
        "  trierCartes,\n"
        "  agregations,\n"
        "  setsResume,\n"
        "  FAMILLES_FILTRES,\n"
        "  STATUTS,\n"
        "  FORMES_LABELS,\n"
        "  modulesPartages: { IconesPartagees, FiltresPartages,\n"
        "    ChromeNatifPartage, HoteIframePartage, ComposantsPartages,\n"
        "    ChatPartage, AutocompletePartage, EcriturePartagee },\n"
        "};\n"
    )
    main = (
        '"use strict";\n'
        "/* Card Maker. Parent Obsidian et document iframe bundle,\n"
        "   un seul fichier pour BRAT, genere par build.py depuis src/. */\n"
        + partages
        + "\n\n\n" + bloc_core + "\n\n\n"
        + ui_parent.lstrip("\n")
        + queue
    )
    verifier_interdits(main, ["gradient"], "main.js")
    verifier_lookbehind(main, "main.js")
    (BASE / "main.js").write_text(main)

    # Section hote du commun aussi hors couche cote parent :
    # le CSS Obsidian non couche battrait la couche et
    # rognerait l'iframe remontee, bande grise 31 dec. 2026.
    # L'explorateur garde ses regles feuille locales hors
    # couche pour la meme raison.
    hote = section(commun, "/* __HOTE_DEBUT__ */",
                   "/* __HOTE_FIN__ */", "hote commun")
    styles = en_couche_css(commun).rstrip() + "\n\n" + \
        hote.strip() + "\n\n" + styles_parent.strip() + "\n"
    verifier_interdits(styles, ["gradient", "text-overflow: ellipsis"],
                        "styles.css")
    (BASE / "styles.css").write_text(styles)

    # Document reel bundle, pour la simulation seulement.
    gen = BASE / "tests" / "simulation" / "document-iframe.gen.html"
    gen.write_text(document_iframe)
    print("main.js", len(main.splitlines()), "lignes")
    print("styles.css", len(styles.splitlines()), "lignes")
    print("document iframe", len(document_iframe.splitlines()), "lignes")


if __name__ == "__main__":
    construire()
