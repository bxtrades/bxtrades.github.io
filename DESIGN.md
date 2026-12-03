# BXTrades design rules

The house style for bxtrades.com. Read this before changing or adding anything, whether you're a person or an AI, so the site keeps looking like one thing made by one person.

## The idea: a trader's notebook

Cream paper, black ink, a yellow highlighter, and a red and a green pen. Everything should look like it could be drawn in that notebook, with flat colour, hard edges and printed type. It should never look like a glossy app template.

**Voice:** plain English, like explaining it to a mate. It should be specific to ES and NQ futures and prop firm evals. Short sentences, no hype, no buzzwords ("unlock", "seamless", "elevate", "game-changer"), and no em dashes in the copy.

## Colour (CSS variables in `style.css`)

| Token | Light | Dark | Use for |
|---|---|---|---|
| `--paper` | `#f3efe6` | `#161719` | page background |
| `--paper-2` | `#ebe5d8` | `#1f2023` | table heads, shaded strips |
| `--card` | `#fbf9f4` | `#1c1d20` | cards, panels, popups |
| `--ink` | `#1d1c1a` | `#ece6d8` | text, borders, shadows |
| `--body-ink` | `#3b3832` | `#cfc8b9` | paragraphs |
| `--muted` | `#6a645a` | `#9d978a` | labels, captions |
| `--rule` | `#cfc7b6` | `#34332f` | hairlines |
| `--hi` | `#f6d64a` | `#e3c23a` | highlighter: one key phrase, the current item, focus rings |
| `--green` | `#1f7a4d` | `#4fbf8a` | gains, up candles, "good" |
| `--red` | `#b5392b` | `#e2675a` | losses, down candles, high-impact news, "danger" |

There's also one extra colour: orange `#e08a2c`, used only for medium-impact news.

**Never:** purple, blue-to-purple gradients, neon glows, glassmorphism or blur.

## Type (Google Fonts)

- **Source Serif 4** (`--serif`): headings and card titles.
- **IBM Plex Sans** (`--sans`): body text and buttons.
- **IBM Plex Mono** (`--mono`): numbers, prices, times, small labels, kicker lines.

Don't add Inter, Space Grotesk, Instrument Serif or any other font. Put numbers in mono with `font-variant-numeric: tabular-nums` so they line up.

## Shapes and components

- **Borders:** a `1.5px solid var(--ink)` line, with square corners. The only round things are avatars and status dots.
- **Cards:** `--card` background with the ink border. On hover they move by `translate(-2px,-2px)` and get a hard offset shadow, `box-shadow: 6px 6px 0 var(--ink)`. Never use soft or blurred shadows.
- **Primary button:** ink background with paper text. The secondary option is a text link with an underline and a "→".
- **Highlighter:** `.hl` puts a yellow band behind one key phrase per heading, at most.
- **Kicker line** (small mono text above a title): use it on tool pages, but not on the homepage hero.
- **Icons:** draw real trading shapes instead, such as candles, levels and charts. No emoji in headings, and no generic icon packs in rows of three.
- **Background:** a faint chart-paper grid on `body` (in `site-extras.css`). Keep it faint. It's switched off when printing.

## Layout

- Pages use `.section`: the header sits in a left column that stays in place as you scroll, and the content is on the right. On a phone it becomes one column.
- **Don't build rows of identical cards.** Feature the most important thing big, then list the rest compactly. The homepage tools section is the pattern to copy (`.tf` and `.tf-list` in `desk-hero.css`).
- **Use real screenshots of the tools** (`images/tools/shots/*.webp`, 960×600) rather than stock images or illustrations. Retake them when a tool changes.

## Motion

- Movement is small and quick: 0.15 to 0.3 seconds, for hovers and popups only.
- Nothing fades in on scroll.
- Respect `prefers-reduced-motion`.
- Movement must mean something: live data ticking (the live strip, countdowns), the result of something the visitor did (numbers roll when an input changes), or a diagram they chose to play (hover or tap on the cheat sheet).
- The 3D desk and the looping demo video in the featured tool card are the only things that move on their own. The video pauses when it's off screen.

## Accessibility basics

- Every interactive element is a real `<button>` or `<a>`, with a visible focus ring (`outline: 3px solid var(--hi)`).
- Colour is never the only signal. Impact levels have a label, and wins and losses have a +/− sign.
- Pictures that carry meaning get `role="img"` and an `aria-label`.

## Technical rules (so visitors see updates)

- **CSS and JS links carry a version number,** for example `site-extras.js?v=31`. When you change a file, raise its number everywhere it's linked, and in `CORE` in `sw.js`.
- **Raise `VERSION` in `sw.js`** whenever any cached file changes.
- **New pages must load** `/style.css`, `/site-extras.css` and `/site-extras.js`. These provide the top bar menu, accounts, the back-to-top button and the grid background.
- **Tools save to localStorage under a `bxt-…` key.** Add the key to `KEYS` in `account.js` so it syncs to signed-in users' accounts.

## Known exceptions to tidy up later

- `journal.html` still has its own styles (Archivo font and a blue focus colour). Bring it into line with this file when the journal is next updated.
