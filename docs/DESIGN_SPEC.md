# Design spec

The values and rules that every design in the Ledger look follows. [DESIGN_PHILOSOPHY.md](DESIGN_PHILOSOPHY.md) explains the reasons behind them.

It covers what designs have in common, not single components. A new component or screen starts from these values and parts. If it needs something that isn't here, agree on it and add it here first.

## 1. Foundations

### Colour

Use the token, never the hex value. Token names start with `--cl-`.

| Token                      | Value                 | Use                                                                     |
| -------------------------- | --------------------- | ----------------------------------------------------------------------- |
| `ink`                      | `#1f2733`             | Headings, values, text in controls                                      |
| `body`                     | `#3a4048`             | Labels, options, secondary buttons                                      |
| `secondary`                | `#5b6575`             | Supporting text                                                         |
| `muted`                    | `#666f7d`             | Help text, placeholders, empty values, column headers, metadata, arrows |
| `faint`                    | `#9aa2ae`             | The mark of a neutral badge. Not for text                               |
| `disabled`                 | `#a9b0ba`             | Disabled text                                                           |
| `accent`                   | `#4a6f99`             | Links, primary button, focus, current or chosen                         |
| `accent-hover`             | `#3f5f83`             | Accent under the pointer                                                |
| `accent-active`            | `#35506e`             | Accent pressed, links under the pointer                                 |
| `on-accent`                | `#ffffff`             | Text on accent and on dark areas                                        |
| `page`                     | `#fbfbfc`             | Page background, dialog footer                                          |
| `surface`                  | `#ffffff`             | Every surface and control                                               |
| `subdued`                  | `#f7f8fa`             | Table header, total rows                                                |
| `row-hover`                | `#f7f9fc`             | Row under the pointer                                                   |
| `row-selected`             | `#eef2fa`             | Selected rows, dates and date halves                                    |
| `chrome`                   | `#2a2d33`             | Sidebar, dark toast. See [Dark areas](#dark-areas)                      |
| `panel-border`             | `#e3e5e9`             | Outline of a surface, lines between its parts                           |
| `divider`                  | `#eef0f3`             | Lines between rows, progress track, skeleton                            |
| `control-border`           | `#d4d8df`             | Outline of a button or banner                                           |
| `field-border`             | `#8a929e`             | Outline of a field, checkbox or radio button                            |
| `floating-border`          | `#c3c9d2`             | Outline of a floating surface                                           |
| `modal-border`             | `#b9bfc9`             | Outline of a dialog                                                     |
| `control-hover`            | `#f4f5f7`             | Secondary button or option under the pointer                            |
| `control-hover-border`     | `#b9bfc9`             | Its outline, for a button                                               |
| `control-active`           | `#eceef1`             | Secondary button pressed                                                |
| `control-active-border`    | `#a8afba`             | Its outline                                                             |
| `control-disabled`         | `#f4f5f7`             | Disabled control                                                        |
| `destructive-border`       | `#d9b6ab`             | Outline of a destructive button                                         |
| `destructive-hover`        | `#fdf6f4`             | Destructive button or option under the pointer                          |
| `destructive-hover-border` | `#c48f80`             | Its outline, for a button                                               |
| `switch-off`               | `#8a929e`             | Track of a switch that is off                                           |
| `scrollbar`                | `rgb(31 39 51 / 35%)` | Scroll bar                                                              |

Each status has four colours. Info uses `accent` as its main colour.

| Status    | Main      | Tint      | Border    | Text on tint |
| --------- | --------- | --------- | --------- | ------------ |
| `success` | `#4a7c59` | `#f2f7f3` | `#cfe0d4` | `#3c6349`    |
| `info`    | `#4a6f99` | `#f4f7fa` | `#cfdae6` | `#3f5f83`    |
| `warning` | `#8a6a2f` | `#faf7f0` | `#e3d9c4` | `#75592a`    |
| `danger`  | `#a4573c` | `#fbf7f5` | `#e6d3cc` | `#7a4a36`    |

Accent is for what is interactive, current or informative. Status colours are for status and destructive actions. Everything else is neutral.

`danger` names the colours of a problem. The components call that status `error`. `destructive` names an action that removes something, such as a button or menu item, the panel that holds such actions, and the tokens only they use.

Text has a contrast of at least 4.5:1 on white, except in `disabled`. The outline of a field, checkbox, radio button or switch has at least 3:1.

### Dark areas

On `chrome`, text, the current item and focus are white. Use the shades below for the rest. Tooltips are white text on `ink`.

| Token                 | Value        | Use                                    |
| --------------------- | ------------ | -------------------------------------- |
| `on-chrome-secondary` | White at 72% | Links, supporting text, `✕`            |
| `on-chrome-muted`     | White at 60% | Small capital labels                   |
| `on-chrome-link`      | `#a9bdd8`    | Main action in a dark toast            |
| `chrome-tint`         | White at 7%  | Link under the pointer                 |
| `chrome-tint-strong`  | White at 12% | Current item, button under the pointer |
| `scrollbar-on-chrome` | White at 30% | Scroll bar                             |

### Type

Libre Franklin (sans) is for words. IBM Plex Mono is for numbers, IDs, times and small capital labels.

| Role                                                                                                | Style                              |
| --------------------------------------------------------------------------------------------------- | ---------------------------------- |
| Page title                                                                                          | 600 19px, -0.01em                  |
| Section title: dialog, empty state, error state                                                     | 600 14px                           |
| Panel title                                                                                         | 600 13px                           |
| Message title: banner, toast, save bar, collapsible                                                 | 500 12.5px                         |
| Month name in a calendar                                                                            | 600 12.5px                         |
| Sidebar item                                                                                        | 400 13px                           |
| Body: content, table cell, option                                                                   | 400 12.5px                         |
| Button, switch label                                                                                | 500 12px                           |
| Control: text in a field, checkbox label, tab                                                       | 400 12px                           |
| Description under a page title, or in an empty or error state                                       | 400 12px                           |
| Field label                                                                                         | 500 11.5px                         |
| Supporting text                                                                                     | 400 11.5px                         |
| Note: help, error, tooltip, second line in a table cell (mono)                                      | 400 11px                           |
| Badge                                                                                               | 500 11px                           |
| Time or trace ID in a message                                                                       | 400 10.5px mono                    |
| Small capital label: column header, label above a value in a list or a stat tile, "Required" marker | 600 10.5px mono, 0.06em, uppercase |
| Stat value                                                                                          | 500 20px mono                      |

Line height is 1.3 for titles and options, 1.4 for notes and one-line descriptions, and 1.5 for text that wraps.

### Spacing

Use 2, 4, 6, 8, 10, 12, 14, 16, 18, 20, 24 or 40px. Use another value only to make up for a border or to line up with text.

| Between                                       | Space                              |
| --------------------------------------------- | ---------------------------------- |
| Label, control and message                    | 6px                                |
| Buttons                                       | 8px                                |
| Page numbers                                  | 6px                                |
| Text actions in a toast, tools in the top bar | 14px                               |
| Fields                                        | 16px                               |
| Blocks on a page                              | 20px                               |
| Page edge and content                         | 24px at the sides, 20px at the top |

### Density

An app is `default` or `compact`, for the whole page. Every size in this document is the default one. Compact changes these:

| Part                                                                                                                  | Default | Compact |
| --------------------------------------------------------------------------------------------------------------------- | ------- | ------- |
| Control height                                                                                                        | 28px    | 24px    |
| Text in a control: button, field, tab, page number, calendar day, and the label of a checkbox, radio button or switch | 12px    | 11.5px  |
| Option in a menu or list                                                                                              | 12.5px  | 12px    |
| Table row                                                                                                             | 43px    | 37px    |
| Table row with a second line                                                                                          | 51px    | 45px    |
| Table header                                                                                                          | 31px    | 27px    |

| Space   | 6   | 8   | 10  | 12  | 14  | 16  | 18  | 20  | 24  | 40  |
| ------- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Compact | 4   | 6   | 8   | 10  | 10  | 12  | 14  | 16  | 20  | 32  |

- Use the variable, such as `--cl-space-16`. Its number is the size at the default density.
- All other text, colours, borders, corners and widths stay the same. So do spaces of 4px or less, the space between a mark and its label, the sides of the sidebar, and the padding of badges and tooltips.
- A control is never lower than 24px, the smallest click area in WCAG 2.2.
- A compact table has rows 6px lower than the other one-line tables of the app.

### Shape and depth

- Surfaces are square. Controls and tooltips have 3px corners, and checkboxes 2px. Switches and radio buttons are round.
- Every outline and dividing line is 1px, except the 2px outline of the mark in an empty or error state.
- Only floating surfaces and dialogs cast a shadow: `shadow-floating`, `shadow-modal` or `shadow-drawer`.
- Layers, from low to high: table header 1, save bar 2, skip link 6, dialog 25, toast 27, dropdown 30, tooltip 40.

### Motion

Colours, borders and focus rings change over 120ms with `ease`, or at once when the person prefers reduced motion. A highlighted option always changes at once. Nothing moves, grows or fades in, except the turning ring of a button that is loading. The ring stands still when the person prefers reduced motion.

### Marks and icons

Use text marks: `▾` opens, `✓` chosen, `✕` close, `↕ ↑ ↓` sort, `‹ › « »` previous and next, `/` between breadcrumbs, `…` skipped pages, `–` nothing here, `!` error. Icons appear only in the collapsed sidebar, at 17px.

### Window widths

| Width           | What changes                                          |
| --------------- | ----------------------------------------------------- |
| Below 1280px    | The sidebar collapses to icons                        |
| Below 960px     | Sub-nav moves above its content                       |
| Below 600px     | Toasts move higher, to clear a save bar with two rows |
| 540px and below | The two months of a date range are stacked            |

A component with less room than it needs adapts to its own space, not to the window. What floats above the page adapts to the window.

## 2. Shared parts

### Control

Buttons, fields and everything else a person operates.

| Property     | Value                                                 |
| ------------ | ----------------------------------------------------- |
| Height       | 28px. A smaller mark still has a 28px tall click area |
| Side padding | 10px in fields, 12px in buttons                       |
| Width        | Fields fill their container. Buttons fit their label  |

| State    | Look                                                                                                                                                                                                                     |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Default  | `surface`, with a `field-border` outline on what people fill in or tick, and `control-border` on buttons                                                                                                                 |
| Hover    | Outline `secondary` in fields. `control-hover` background in secondary buttons. `accent` outline on checkboxes and radio buttons. Focus ring on switches                                                                 |
| Pressed  | `control-active` background in secondary buttons                                                                                                                                                                         |
| Focus    | `accent` outline and a 2px ring of accent at 22%. Controls that are already accent, such as the main button, a ticked checkbox or the current page number, get a 1px `surface` gap and a solid 2px `accent` ring instead |
| Open     | Same as focus                                                                                                                                                                                                            |
| Error    | `danger` outline, a 2px ring of danger at 16%, and a message below                                                                                                                                                       |
| Warning  | Default look, with a message below. Never blocks saving                                                                                                                                                                  |
| Loading  | A ring in place of the label of a button, which keeps its size and focus                                                                                                                                                 |
| Disabled | `control-disabled` background, `disabled` text and arrow, `panel-border` outline, "not allowed" pointer. A button that turns off while it has the focus keeps the focus until the person moves on                        |

Where a ring would be cut off or hard to see, focus is a 2px solid outline instead: on tabs, scrolling tables and the sidebar.

### Surface

Panels, tables, collapsibles, stat tiles and save bars: `surface` with a `panel-border` outline, and 16px side padding. Lines between its parts, such as a header and body, are `panel-border`. Lines between rows are `divider`.

Three have less side padding: 14px in a banner, and 12px in a description list with lines and in the rows of a file upload.

### Row

Any list of records.

| Part   | Value                                                                                                                                                               |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Header | 31px tall, `subdued` background, small capital labels                                                                                                               |
| Row    | 43px tall, 37px in a compact table, 51px with a second line                                                                                                         |
| Cell   | Left aligned, 16px at the sides. Values and column titles wrap when they don't fit. A link stays on one line and ends in "…", as what it opens shows the full value |

### Timeline

What happened to one record, newest first. The time is on the left, then a mark, then the event.

| Part          | Value                                                            |
| ------------- | ---------------------------------------------------------------- |
| Date          | Small capital label, once above the events of a day              |
| Mark          | 7px square. A 1px `control-border` line joins the marks of a day |
| Latest event  | 9px mark, time and title in `ink`, weight 500                    |
| Second event  | `secondary` mark, time and title in `body`                       |
| Third onwards | `modal-border` mark, grey text                                   |
| Problem       | `danger` mark and a word after the title, however old it is      |

### Field rows

Rows of fields that people add and remove inside a form.

| Part                         | Value                                                                                                  |
| ---------------------------- | ------------------------------------------------------------------------------------------------------ |
| Titles                       | Field labels, once above the rows                                                                      |
| Gaps                         | 8px between fields and between rows                                                                    |
| Errors                       | Below their own row at full width, one line each                                                       |
| Below 420px of its own width | The first field on its own line, the others share the next, and every field shows its label            |
| Focus                        | A new row takes it. After a removal it goes to the next remove button, the last one, or the add button |

### Floating surface

Menus, option lists, calendars and toasts: `surface` with a `floating-border` outline and `shadow-floating`. Those that open from a control sit 4px away from it, and so do tooltips. Only the label of a collapsed sidebar item sits further away, clear of the sidebar.

A toast leaves after 6 seconds. An error, or a toast with an action such as Undo, stays until it is closed.

### Option

Every row in a menu or option list: 8px 14px padding, with a `control-hover` background and a 2px `accent` line at the left when highlighted, or a `danger` line on a destructive item. The list has 4px of padding above and below. A chosen option has an `accent` `✓` at the right.

### Dialog

Modal, Confirm dialog and Drawer.

| Part      | Value                                                      |
| --------- | ---------------------------------------------------------- |
| Outline   | `modal-border`                                             |
| Header    | 16px 20px padding. Title, one-line description, `✕`        |
| Body      | 20px padding, or 18px above and below in a drawer          |
| Footer    | 14px 20px padding, `page` background, buttons at the right |
| Behind it | `rgb(26 31 38 / 42%)`, or 30% for a drawer                 |
| Width     | 520px for a modal, 468px for a confirm dialog or drawer    |

The first field takes focus. Focus stays inside and returns to where it was on closing. Escape and `✕` always close it. A click outside closes a modal or drawer too, unless something in it has been changed.

The header and footer stay in view while the content scrolls.

### Status

- A tinted status uses its tint, border and text colours together.
- A message with a status has a 3px stripe in the main colour at the left.
- A word always goes with the colour.

### Current item

The current item in a set of links or tabs has a 2px `accent` line: below it in a row, at the left in a column. On `chrome` the line is white.

### Page

A 216px sidebar, or 56px when collapsed, then a top bar at least 52px tall, then the content. A page starts with its title and a one-line description at the left, and its buttons at the right.

On paper there is no sidebar and no space at the sides, as the paper has margins. The columns of a table share the width, with 8px at the sides of a cell, and long values and links wrap.

### Behaviour

- Use plain HTML where the browser already does the job, as for a button or checkbox. Use Base UI for focus handling, positioning and arrow keys.
- The main action comes last in a group of buttons, and first in a toast.
- A field shows one message at a time: the error, else the warning, else the help text.
- "Required" sits at the right end of the label, in `muted`. It stays when the field is filled in, and is never red. Only an error is red.
- Before something is lost for good, name what will be lost.
- Errors stay until the person closes them or the cause is gone.
- An empty area says what belongs there and offers the next step, if there is one.
- Loading content takes the same height as the real content, so nothing shifts.

### Text

- Text that is cut off ends in "…" and shows in full on hover. In a table, only links are cut off.
- An empty value is `—` in `muted`.
- High-contrast mode still shows focus, selection, the current item and errors. An error starts with `!`, and its control has a 2px outline.

## 3. Writing

| Type             | Form                                                                                      |
| ---------------- | ----------------------------------------------------------------------------------------- |
| Date             | `12 Sep 2026`                                                                             |
| Time of an event | `31 Aug 2026 · 14:02`                                                                     |
| Within 24 hours  | `2 min ago`                                                                               |
| Count            | `18,411`                                                                                  |
| Money            | `$212K` to compare sizes, `$212,400` where the exact amount matters, as on an invoice     |
| Percentage       | `48%`. One decimal below 1%, and where a small difference matters, such as `+3.4%` growth |
| Record ID        | `ACC-4471`                                                                                |
| No value         | `—`, never blank or "N/A"                                                                 |

- Use sentence case, except in small capital labels.
- Buttons are verbs without "…": "Add account".
- Errors name the cause: "Endpoint returned 404", not "Something went wrong".
- Match the number: "1 account", "2 accounts".
- Avoid "we" and exclamation marks.
