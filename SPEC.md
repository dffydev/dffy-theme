# Spec

What each color of the dffy theme is for. A theme that follows it looks like the others, in every
flavor. The values are in [PALETTE.md](PALETTE.md), and in [palette.json](palette.json) for programs.

Pick a color by its role, never by its hue. Keywords are coral in one flavor and pink in another, and
functions are amber or purple.

## Surfaces

| Role | For |
|------|-----|
| `sunken` | What sits behind the main area: sidebars, tab bars, title bars |
| `background` | The main area: the editor, the terminal |
| `surface` | A step above it: the current line, popups, panels |
| `raised` | A step above that: status bars, hovered items |
| `selection` | Selected text, the selected row, hairlines |
| `border` | Stronger borders, active indent guides, invisible characters |

## Text

| Role | For |
|------|-----|
| `foreground` | Text, variables, properties |
| `muted` | Operators, punctuation, secondary text |
| `comment` | Comments, placeholders. Comments are italic where the tool can |
| `gutter` | Line numbers, disabled text, inline suggestions. Too faint for text that has to be read |

## Code

| Role | For |
|------|-----|
| `keyword` | Keywords, tags, escapes in a string. Built-in variables such as `self`, in italic |
| `function` | Functions, headings. Also the theme's accent: the cursor, focus, the active item |
| `type` | Types, attributes. Also warnings |
| `string` | Strings, inline code |
| `number` | Numbers, booleans, constants |
| `hint` | Links, labels, list markers, hunk headers |

## State

| Role | For |
|------|-----|
| `green`, `added_bg` | Added lines and success: the text, and the tint behind a line |
| `red`, `removed_bg` | Removed lines and errors |
| `blue`, `changed_bg` | Changed lines and information. Not a syntax color |
| `purple`, `moved_bg` | Moved or renamed |
| `highlight_bg` | The line a jump lands on |
| `match`, `match_current` | Behind a search match, and behind the current one. Fills, not text colors |
| `on_match` | Text on either of them |

A diff never relies on color alone: keep the sign, the letter or the word next to it.

## Terminal

The sixteen colors follow what programs use them for, so 0 is a surface and 15 is text, in the light
themes too.

| Slots | Color |
|-------|-------|
| 0 | A surface a step off the background |
| 1, 9 | `red` |
| 2, 10 | `green` |
| 3, 11 | `type` |
| 4, 12 | `function` |
| 5, 13 | `keyword` |
| 6, 14 | `hint` |
| 7 | `muted` |
| 8 | `comment` |
| 15 | `foreground` |

The cursor is `function`, and the text under it `background`. Selected text is `foreground` on
`selection`.
