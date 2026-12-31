#!/usr/bin/env python3
"""Regenere main.js et styles.css depuis src/.

BRAT installe un seul main.js : les modules partages de
src/shared/ (copie vendoree de obsidian-iphone-utils, voir
src/shared/VERSION) sont bundles au build par concatenation, il
n'y a aucun runtime entre plugins.

main.js = en-tete + modules partages JS dans l'ordre du README
du repo utilitaire (exports Node retires) + src/core.js en IIFE
(module.exports devient return) + src/ui.js sans ses lignes
require de liaison + queue d'exports du plugin.
styles.css = src/shared/commun.css (palette en variables,
data-omc-palette="cartes" pose par l'interface) suivi des styles
propres du plugin, qui ne gardent que le metier cartes.

Chaque marqueur doit apparaitre exactement une fois, sinon le
build echoue bruyamment au lieu de deviner.
"""
import pathlib
import re
import sys

BASE = pathlib.Path(__file__).resolve().parent
SHARED_ORDER = ["icones.js", "filtres.js", "chrome-natif.js",
                "composants.js", "chat.js", "autocomplete.js",
                "ecriture.js"]
LIAISON = [
    'const Core = require("./core.js");',
    'const IconesPartagees = require("./shared/icones.js");',
    'const FiltresPartages = require("./shared/filtres.js");',
    'const ChromeNatifPartage = require("./shared/chrome-natif.js");',
    'const ComposantsPartages = require("./shared/composants.js");',
    'const ChatPartage = require("./shared/chat.js");',
    'const AutocompletePartage = require("./shared/autocomplete.js");',
    'const EcriturePartagee = require("./shared/ecriture.js");',
]


def sans_use_strict(texte):
    return texte.replace('"use strict";\n', "", 1)


def lire(relatif):
    chemin = BASE / relatif
    if not chemin.exists():
        sys.exit("build: fichier manquant " + relatif)
    return chemin.read_text()


def construire():
    morceaux_partages = []
    for nom in SHARED_ORDER:
        texte = sans_use_strict(lire("src/shared/" + nom))
        texte, n = re.subn(
            r"\n/\* __EXPORTS_PARTAGES__ \*/\nif \(typeof module[^\n]*\n"
            r"  module\.exports = \w+;\n\}\n?$",
            "\n",
            texte,
        )
        assert n == 1, "exports partages introuvables dans " + nom
        assert "__EXPORTS_PARTAGES__" not in texte, nom
        morceaux_partages.append(texte.rstrip())

    core = sans_use_strict(lire("src/core.js"))
    core, n = re.subn(r"\nmodule\.exports = \{", "\nreturn {", core)
    assert n == 1, "exports core introuvables"

    ui = sans_use_strict(lire("src/ui.js"))
    assert ui.count("__MARQUEUR_INTEGRATION__") == 1, "marqueur integration"
    for ligne in LIAISON:
        assert ui.count(ligne) == 1, "ligne de liaison absente ou double : " + ligne
        ui = ui.replace(ligne + "\n", "")
    ui, n = re.subn(r"\nmodule\.exports = \{.*?\};\s*$", "\n", ui, flags=re.S)
    assert n == 1, "exports ui introuvables"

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
        "  fileRevision,\n"
        "  fileEnCours,\n"
        "  coutCarte,\n"
        "  pointsCarte,\n"
        "  statsPoints,\n"
        "  formatResumeCout,\n"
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
        "    ChromeNatifPartage, ComposantsPartages, ChatPartage,\n"
        "    AutocompletePartage, EcriturePartagee },\n"
        "};\n"
    )
    main = (
        '"use strict";\n'
        "/* Card Maker. Modules partages, moteur de rendu et interface,\n"
        "   un seul fichier pour BRAT, genere par build.py depuis src/. */\n"
        + "\n\n\n".join(morceaux_partages)
        + "\n\n\nconst Core = (() => {\n"
        + core.rstrip()
        + "\n})();\n\n\n"
        + ui.lstrip("\n")
        + queue
    )
    assert "gradient" not in main.lower(), "degrade interdit dans main.js"
    (BASE / "main.js").write_text(main)

    styles = lire("src/shared/commun.css").rstrip() + "\n\n" + \
        lire("src/styles.css")
    assert "gradient" not in styles.lower(), "degrade interdit dans styles.css"
    assert "text-overflow: ellipsis" not in styles, "titres jamais tronques"
    (BASE / "styles.css").write_text(styles)
    print("main.js", len(main.splitlines()), "lignes")
    print("styles.css", len(styles.splitlines()), "lignes")


if __name__ == "__main__":
    construire()
