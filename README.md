# Card Maker

Card Maker is an Obsidian plugin for people who design cards as Markdown
notes, one note per card. It shows the cards in a grid, opens a full card
sheet for review, and lets you approve or edit a card without leaving
Obsidian. The card face is rendered from the note data, and the same
rendering is reused for an HTML sheet export.

The plugin works on desktop and mobile. It makes no network calls: your
notes stay in your vault.

## Installation with BRAT

Card Maker is distributed through BRAT while it is young.

1. Install the BRAT plugin from the Obsidian community plugins and enable it.
2. In BRAT settings, choose "Add Beta plugin".
3. Enter the repository `Nicolas-Dubuc/obsidian-card-maker`.
4. Enable Card Maker in Obsidian community plugins settings.
5. Open the Card Maker view from the ribbon icon or the command palette
   command "Ouvrir la grille des cartes".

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

Fields the interface reads and can edit:

| Field | Meaning |
| --- | --- |
| `id` | Short stable identifier, used in search and captions |
| `titre` | Card title |
| `set` | Set or collection name, used as a filter |
| `statut` | Review status, for example `draft` or `approved` |
| `forme` | Card shape or format, used as a filter |
| `chantier` | Workshop or group the card belongs to, used as a filter |
| `age` | Suggested age or age band, used as a filter |
| `points_action` | Action point value, a number |
| `cout` | Cost value, a number |
| `tag` | One tag, or a list of tags |
| `deblocage` | Unlock condition, short text |
| `choix_chantier` | List of workshop choices, one per line in the form |
| `questions_ouvertes` | List of open questions still to settle |

Sections: `## Text` (or `## Texte`) holds the card text, `## Flavor`
(or `## Saveur`) holds the flavor text, and `## Decisions`
(or `## Décisions`) holds dated decisions and answers. Open questions can
also live in a `## Questions` section as unchecked checkboxes
(`- [ ] question`). English aliases `title`, `status`, `shape` and a few
others are read for display, but edits are written to the field names in
the table above.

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

The grid filters by set, status, shape, workshop, age and open questions,
and searches by title or id. Counters and question badges sit outside the
card face, never on it. Opening a card keeps your filters and grid
position, so going back lands exactly where you were.

Approval is only possible from the full card sheet, never from the grid.
If the card still has open questions, the confirmation names each one
before you approve. Approving sets `statut` to `approved` (or `approuvée`
when the current status is in French).

Editing is forms first, the only method: opening a card shows the form
right away, and there is no touch zone on the face at all. Nothing on
the face is tappable, and no status or button is drawn on the face.

The form edits status, `points_action`, `cout`, `age`, `tag`,
`deblocage`, `choix_chantier` (one choice per line), card text and flavor
text. It can also answer one open question: the answer is appended to the
Decisions section with the explicit attribution you type, existing
attributions are never rewritten, and the question is closed only if you
tick the box that says so. Answering without ticking leaves the question
open.

Every write, approval included, shows a line by line diff first and waits
for your confirmation. Writes are surgical: only the fields and sections
you changed are touched, the rest of the note is copied as is. Before
writing, the plugin re-reads the file and compares its SHA-256 hash with
the version you were looking at. If the file changed in between, for
example through sync or another edit, nothing is written and your draft
is kept on screen so you can copy it and reapply it.

## HTML sheet export

The command "Exporter la planche HTML des cartes filtrées", and the
export button under the grid, create an HTML file in the cards folder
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
