# Card Maker

Card Maker is an Obsidian plugin for people who design cards as Markdown
notes, one note per card. Four tabs in a bottom glass dock organize the
work: Aperçu (statistics by grouping, count and average in action
points, sortable categories, tapping a row filters in place), Cartes (one row
per card with the card face as thumbnail, grid as a secondary view),
Sets (progress per set) and En cours (cards to review plus cards with
pending questions, no duplicates, rightmost and the opening view).
Opening a card shows one fixed page, like a book page: status and
close at the top, the card face beside its name and identity, the
editable fields below in the same page with the face updating live,
the remaining questions below that, and a chat box at the bottom
holding the most recent unanswered question, with previous, main
action and next at thumb height above the chat. Enter sends the
answer, and it is written into the note with explicit attribution,
after a simple confirmation, only when writing is enabled in
settings. The card face is rendered from the note data, and the same
rendering is reused for an HTML sheet export.

The plugin works on desktop and mobile. It makes no network calls: your
notes stay in your vault.

The interface runs in a sandboxed iframe, like a book reader view: the
parent plugin keeps the vault, geometry and writing, the iframe renders
everything and sends typed intentions back. Taps inside the iframe never
reach the host document, so the native mobile chrome does not flash on
tap, and host styles do not leak into the interface.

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
  you can browse and draft edits and answers, but nothing is written.
- **Quitter et panneau Git** (quit and Git panel): two commands,
  "Fermer Card Maker" and "Panneau de droite, onglet Git", that you can
  add to the native navigation bar in Settings, Interface, Navigation.
  They also live in the view menu, and as a Git and close pill in the
  bottom dock.

## Reviewing, approving and editing

En cours is the opening view: cards with `statut: a_reviser` first, then
cards with pending questions, no duplicates, ordered by id, with your
position in the queue and the card face as a row thumbnail. Cartes is
one row per card by default, face thumbnail, full title, metadata and
colored status, with a two column grid as a secondary view. Sets shows
compact rows per set with shape counts, questions, cards to review, an
approval progress bar and the approved count, and tapping a set jumps
to Cartes filtered by that set. Aperçu shows, per grouping (status,
set, shape, age, workshop, department, characteristic, questions,
action points, cost, passive, mandatory, persistent), the card count
and the average cost in action points over the cards that carry
`points_action`, with that denominator when only a subset has points,
computed on the currently filtered cards. Tapping an Aperçu row sets
that filter for its family and stays in Aperçu with statistics
recomputed and the row visibly active, tapping it again clears the
family filter.

Filters live in a panel that opens upward from the utility row: chip
families (status, set, shape, age, workshop, characteristic, questions,
mandatory, persistent, department, action points, cost, passive),
multi choice with OR inside a family and AND
between families, plus search over name, id, text, flavor, tag and
questions, accent and case insensitive. The count on a chip equals the
resulting count if you toggle that chip. A tap on empty space toggles
the dock and utility row, scrolling hides them, and the card page removes
the dock entirely.

Approval is only possible from the full card page, never from the
grid, and there is no Approuver button: tap the Approuvée status chip
directly in the card, then Enregistrer in the thumb bar, then Écrire
in the confirmation dialog, which names the file and any open
questions. Approving writes `statut: approuvee`, sending back through
the À réviser chip writes `statut: a_reviser`, and the queue advances
to the next card in the same session with counters recomputed.

Editing lives on the same page as the face: the hero shows the face
beside the name, id, set, shape, age and action points or cost, the
editable fields sit below, and the face updates live as you type or
toggle, without losing focus or scroll. There is no touch zone on the
face at all. The form only shows fields relevant to the card shape,
and irrelevant fields are never touched. As soon as the draft differs
from the card, Enregistrer appears in the thumb bar between previous
and next; with no draft difference the bar stays compact, previous,
position, next, with no action button at all. Remaining
questions are listed under the fields, tapping one puts it in the
chat, and answering through the chat closes that question and records
the answer with explicit attribution, existing attributions never
rewritten. The last answer can be undone from the page, which removes
the exact block and reopens the question.

Every write waits for your confirmation in a simple dialog, title,
file and open question warning when approving, with no diff section.
Writes are surgical: only the fields and sections you
changed are touched, the rest of the note is copied as is. Before
writing, the plugin re-reads the file and compares its SHA-256 hash with
the version you were looking at. If the file changed in between, for
example through sync or another edit, nothing is written and your draft
is kept on screen so you can copy it and reapply it. While writing is
disabled in settings, a banner says so on the page and the Écrire
button stays disabled with the reason written next to it.

## Shared modules

The whole mobile interface chrome is generic modules shared with a
sibling plugin, debugged there first and consumed here rather than
reimplemented: native chrome handling with the full gesture, the SVG
icon family, the chip filter engine, the tab dock and utility row,
the filter panel, list rows, the fixed sheet, the thumb chat bar, wikilink autocomplete, and surgical
writing with its hash guard. Eight modules live in `src/shared/` as a
vendored copy of the utility repository
`Nicolas-Dubuc/obsidian-iphone-utils`, pinned in `src/shared/VERSION`
and synchronized by `scripts/sync-shared.py`, which fails loudly if a
vendored copy diverges. BRAT installs a single `main.js`, so
`build.py` bundles the shared modules in the documented order, the
rendering engine in `src/core.js` and the interface in `src/ui.js`
into that one file, and prepends the shared `commun.css`, palette in
variables, to the plugin styles. Card Maker selects its orange and
forest green palette with `data-omc-palette="cartes"` on the view
root. There is no runtime sharing between plugins. What stays local
is card business only: the four views, fields by shape, vocabulary,
pending questions, confirmation and approval, and the vault asset
loader.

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
  copy of a few notes first, check the result, then enable writing.

## License

MIT, see [LICENSE](LICENSE).
