# Card Maker

Card Maker is an Obsidian plugin for people who design cards as Markdown
notes, one note per card. Four tabs in a bottom glass dock organize the
work: Aperçu (counters with drill down), Cartes (grid), Sets (progress
per set) and Révision (the review queue, rightmost and the opening
view). Opening a card shows a fixed sheet with Face, Modifier and
Questions segments, previous and next navigation, and an approve or
send back action at thumb height. The card face is rendered from the
note data, and the same rendering is reused for an HTML sheet export.

The plugin works on desktop and mobile. It makes no network calls: your
notes stay in your vault.

## Installation with BRAT

Card Maker is distributed through BRAT while it is young.

1. Install the BRAT plugin from the Obsidian community plugins and enable it.
2. In BRAT settings, choose "Add Beta plugin".
3. Enter the repository `Nicolas-Dubuc/obsidian-card-maker`.
4. Enable Card Maker in Obsidian community plugins settings.
5. Open the Card Maker view from the ribbon icon or the command palette
   command "Ouvrir Card Maker".

BRAT installs the release assets `manifest.json`, `main.js` and
`styles.css`. Updates arrive through BRAT like other beta plugins.

## Card note format

Each card is one Markdown note in the configured cards folder. Structured
fields live in the frontmatter, long text lives in titled sections. This
example is entirely invented:

```markdown
---
id: EX-001
set: sample-set
forme: evenement
statut: a_reviser
age: 1
nom: "The Lantern Keeper"
type: Compagnie
points_action: 2
choix_chantier: [RH, IT]
tag: Social
deblocage: "RH 1"
persistant: false
---

## Texte de la carte

Gain 1 [logo Social] when the lantern is lit.

## Saveur

A small light, kept on purpose.

## Questions ouvertes

### EX-001-Q1, should the lantern stay lit overnight?

- Statut : ouverte

## Décisions

### EX-001-D1, first draft

- Attribution : decision_regle
- Texte : invented example only.
```

Fields the interface reads and can edit. There is no `titre` field and
no `chantier` field: the card name lives in `nom`, and the workshop
(chantier) filter is derived from `choix_chantier`, `projet_chemin`,
`departement_type` and `interets`.

| Field | Meaning |
| --- | --- |
| `id` | Short stable identifier, used in search and captions |
| `nom` | Card name |
| `set` | Set or collection name, used as a filter |
| `statut` | One of `a_reviser`, `approuvee`, `confirmee` |
| `forme` | One of `evenement`, `projet`, `departement`, `employe`, `type` |
| `age` | 1 to 4, or absent |
| `type` | Display type, for example `Compagnie`, `Employé`, `Type` |
| `points_action`, `choix_chantier`, `tag`, `persistant`, `obligatoire`, `badge_creux` | Company cards (evenement, projet, departement) |
| `projet_chemin` | Project path, ordered workshops |
| `departement_type`, `deblocage_dans_boite` | Department cards |
| `cout`, `interets`, `traits`, `passif`, `ovales` | Employee cards |
| `stats_depart`, `porte`, `piste`, `nombre_base`, `declencheuse` | Type cards |
| `deblocage` | Unlock condition, short text |

Sections: `## Texte de la carte` holds the card text, `## Saveur` holds
the flavor text, `## Questions ouvertes` holds one `###` subheading per
question with `- Statut : ouverte` and `- Source :` bullets, and
`## Décisions` holds dated decisions and answers with attribution.

## Settings

- **Dossier des cartes** (cards folder): folder that contains the card
  notes, subfolders included. Default: `Cartes`.
- **Dossier des assets** (design assets folder): optional folder in
  your vault with an `assets.json` manifest that points to your own
  subset fonts (base64 text files) and SVG icons. When present, the
  card face uses those fonts and icons. When absent or unreadable,
  the built-in generic rendering is used and nothing breaks.
  Default: `Cartes/assets`. Your design assets stay in your vault,
  the plugin ships no fonts or icons of its own.
- **Écriture activée** (writing enabled): off by default. While it is off,
  you can browse, draft edits and preview diffs, but nothing is written.
- **Quitter et panneau Git** (quit and Git panel): two commands,
  "Fermer Card Maker" and "Panneau de droite, onglet Git", that you can
  add to the native navigation bar in Settings, Interface, Navigation.
  They also live in the view menu, and as a Git and close pill in the
  bottom dock.

## Reviewing, approving and editing

Révision is the opening view: cards with `statut: a_reviser` first, then
cards with open questions, no duplicates, ordered by id, with your
position in the queue. Cartes is a two column grid with a uniform face
slot, full titles, and at most two badges per card. Sets shows approval
progress per set. Aperçu shows counters with denominators for status,
shape, age, workshop, characteristic and questions, computed on the
currently filtered cards. Tapping a set or an Aperçu row sets that
filter and jumps to Cartes.

Filters live in a panel that opens upward from the utility row: chip
families (status, set, shape, age, workshop, characteristic, questions,
mandatory, persistent), multi choice with OR inside a family and AND
between families, plus search over name, id, text, flavor, tag and
questions, accent and case insensitive. The count on a chip equals the
resulting count if you toggle that chip. A tap on empty space toggles
the dock and utility row, scrolling hides them, and the sheet removes
the dock entirely.

Approval is only possible from the full card sheet, never from the
grid. From the queue it takes three taps: the row, Approuver, then
Écrire in the confirmation dialog, which names any open questions and
shows the diff. Approving writes `statut: approuvee`, sending back
writes `statut: a_reviser`, and the queue advances to the next card in
the same session with counters recomputed.

Editing is form based, in the Modifier segment: opening a card shows the
Face segment first, never the form by default, and there is no touch
zone on the face at all. The form only shows fields relevant to the
card shape, and irrelevant fields are never touched. It can also answer
one open question: the answer is appended to the Decisions section with
the explicit attribution you type, existing attributions are never
rewritten, and the question is closed only if you tick the box that
says so.

Every write shows a line by line diff first and waits for your
confirmation. Writes are surgical: only the fields and sections you
changed are touched, the rest of the note is copied as is. Before
writing, the plugin re-reads the file and compares its SHA-256 hash with
the version you were looking at. If the file changed in between, for
example through sync or another edit, nothing is written and your draft
is kept on screen so you can copy it and reapply it. While writing is
disabled in settings, a banner says so on the sheet and the Écrire
button stays disabled with the reason written next to it.

## Shared modules

The native chrome handling, the SVG icon family and the chip filter
engine are generic modules shared with a sibling plugin. They live in
`src/shared/` as a vendored copy of the public utility repository
`Nicolas-Dubuc/obsidian-mobile-commun`, pinned in `src/shared/VERSION`.
BRAT installs a single `main.js`, so `build.py` bundles the shared
modules, the rendering engine in `src/core.js` and the interface in
`src/ui.js` into that one file. There is no runtime sharing between
plugins.

## HTML sheet export

The command "Exporter la planche HTML des cartes filtrées", and the
Planche HTML button in the filter panel, create an HTML file in the
cards folder
with the currently filtered cards. Faces come from the same rendering as
the card sheet. Open the file in a browser to print or save as PDF.

Print limits, honestly: the sheet uses a simple grid with page margins
and avoids splitting a card across pages, but it does not guarantee exact
physical card size, bleed, or color fidelity. Printer margins and browser
scaling vary. Measure a test print with a ruler and adjust the browser
scale before any definitive print run.

## Known limits

- **Mobile web view.** On iPhone and iPad the plugin runs inside
  Obsidian's WKWebView. Rendering and touch behavior there can differ
  from desktop Chromium, and only testing on the real device settles it.
- **Gestures and keyboard.** Gesture feel, scroll interplay and the
  on-screen keyboard pushing the form around can only be judged with a
  finger on the device.
- **Native interface.** On Obsidian 1.16 with the native interface, the
  top and bottom buttons live outside the web view. Card Maker hides
  the view title, makes the header band transparent, and asks Obsidian
  to hide its navigation while the view is active, best effort only:
  there is no public API for this. No essential control depends on the
  hiding succeeding. Actions live in a bottom dock with an 18 px corner
  margin, with a Git and close pill on the right, and nothing essential
  sits under the Dynamic Island.
- **Printing.** See the print limits above. The HTML sheet is a proofing
  and home printing aid, not a print production file.
- **Frontmatter subset.** The parser covers scalars, inline lists and
  block lists. Exotic YAML (anchors, multiline strings, deep nesting) is
  preserved untouched in the file but may not be understood by the form.
  Keep card frontmatter simple.
- **Conflicts.** The hash check prevents overwriting a changed file, but
  merging is manual: you get your draft back and decide what to reapply.
- **Writing is opt in.** Writing starts disabled. Try the plugin on a
  copy of a few notes first, check the diffs, then enable writing.

## License

MIT, see [LICENSE](LICENSE).
