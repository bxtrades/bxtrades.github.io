# BXTrades design rules

The house style for bxtrades.com. Read this before changing or adding anything, whether you're a person or an AI, so the site keeps looking like one thing made by one person.

## The mix (27 Dec 2026): Boris's preferred direction, overrides "Premium look" where they differ
Premium layout with hand-drawn pictures inside. Doodles (`_build/art.py`, `images/art`) on tools, menus, cards and page titles; rendered
3D only for the bronze bull and inside Bull Run. Cooler off-white paper, flat gold buttons, a gold pen stroke (`pen.svg`) under the marked
headline words instead of green italics. The live chart (`hero-chart.js`) and graph paper sit behind the homepage hero only, either side of the centred headline and
faded out behind the words (he tried left-aligned and asked for centred); Boris asked for no bull on the homepage; the chart is hidden on phones. Keep both: he asked for them back.

## Premium look (27 Dec 2026): read this first, it overrides older notes below about notebooks, ink outlines and drawings
Boris asked for the whole site to feel "more premium and classy and expensive". The idea is a gallery, not a notebook.
- **Pictures are rendered 3D objects** (`images/obj/*.webp`, made in `_build/objects`, see its README). One family: cream, deep green,
  brass, a little oxblood, soft shadow. They stand on `--stage` (a soft light patch), never on a flat colour. No new line doodles.
  `BXArt()` in site-extras.js fills any empty `data-art="name"` spot. Raise `V` there and `?v=` in the HTML when a picture changes.
- **Bronze is only for the bull and the bear.** Not on the homepage hero (removed at his request).
- **Headlines** are Source Serif 4 at weight 500, tight. The marked words (`.hl`) turn italic deep green (`--deep`); the marker swipe
  is only for key sentences inside lessons. Big answers in tools get a fine gold rule under the number.
- **Cards**: 1px `--soft-line`, 18px corners, `--lift` (hover `--lift-2`). No dark outlines, no offset "sticker" shadows, no wobbly corners.
- **Colour**: `--deep` green for accents and the one dark panel on the homepage (Discord); `--brass` for small labels and selected edges;
  `--hi` (warm gold) only for the main action. Rows of downloads are quiet outline buttons.
- **Tool pages**: a jewel-toned band per tool (`c:` in desk.js) with the object standing on it, page and panels in ivory.
- **Dark mode** is a green-black (`#111513`), not grey. Check every change in both.
- No emoji in headings or cards: use a thin brass line icon (see "At a glance" on /prop-firms) or a rendered object.

## The old idea: a trader's notebook (replaced, see above)

Cream paper, black ink, a yellow highlighter, and a red and a green pen. Everything should look like it could be drawn in that notebook, with flat colour and printed type, but kept soft and calm: thin light lines, gentle shadows and rounded corners (changed Dec 2026, because the old hard black edges felt harsh). It should never look like a glossy app template.

**Voice:** plain English, like explaining it to a mate, for traders in any market and at any level. Write for a beginner: one idea per sentence, few words, no jargon without explaining it. Prop firm tools are labelled as such. Short sentences, no hype, no buzzwords ("unlock", "seamless", "elevate", "game-changer"), and no em dashes in the copy.

## Colour (CSS variables in `style.css`)

| Token | Light | Dark | Use for |
|---|---|---|---|
| `--paper` | `#f3efe6` | `#161719` | page background |
| `--paper-2` | `#ebe5d8` | `#1f2023` | table heads, shaded strips |
| `--card` | `#fbf9f4` | `#1c1d20` | cards, panels, popups |
| `--ink` | `#1d1c1a` | `#ece6d8` | text (not borders or shadows any more) |
| `--body-ink` | `#3b3832` | `#cfc8b9` | paragraphs |
| `--muted` | `#6a645a` | `#9d978a` | labels, captions |
| `--rule` | `#cfc7b6` | `#34332f` | hairlines |
| `--hi` | `#f6d64a` | `#e3c23a` | highlighter: one key phrase, the current item, focus rings |
| `--green` | `#1f7a4d` | `#4fbf8a` | gains, up candles, "good" |
| `--red` | `#b5392b` | `#e2675a` | losses, down candles, high-impact news, "danger" |

There's also one extra colour: orange `#e08a2c`, used only for medium-impact news.

Soft-look tokens live at the top of `site-extras.css` (loaded on every page): `--soft-line` and `--soft-line-strong` (borders), `--shadow-sm`, `--shadow`, `--shadow-lg`, `--radius` (14px), `--radius-sm` (8px) and `--solid` (warm charcoal `#34312d` for the few filled buttons, instead of pure black).

**Never:** purple, blue-to-purple gradients, neon glows, glassmorphism or blur. The one exception is another brand's own logo colour inside its icon, like the Discord logo's blue circle on the links page.

## Type (Google Fonts)

- **Source Serif 4** (`--serif`): headings and card titles.
- **IBM Plex Sans** (`--sans`): body text and buttons.
- **IBM Plex Mono** (`--mono`): numbers only: prices, scores, times, counts. Not for words. (Dec 2026 premium pass: labels and kickers moved to IBM Plex Sans, small spaced capitals.)

Don't add Inter, Space Grotesk, Instrument Serif or any other font. Put numbers in mono with `font-variant-numeric: tabular-nums` so they line up.

## Shapes and components

- **Borders:** `1px solid var(--soft-line)`, with rounded corners (`--radius` for cards, `--radius-sm` for buttons, inputs and chips). Never thick black borders.
- **Cards:** `--card` background, the soft line and `box-shadow: var(--shadow)`. On hover they lift by `translateY(-2px)` and get `var(--shadow-lg)`. Never hard offset shadows like `6px 6px 0 var(--ink)`.
- **Primary button:** highlighter yellow with ink text (like Sign in). The secondary option is a text link with an underline and a "→".
- **No big solid black blocks.** Boris finds them harsh. Selected or featured things get a soft yellow tint (`color-mix(in srgb, var(--hi) 30%, var(--card))`) with a soft shadow, not an ink fill. Hovers use `--paper-2`, not black.
- **Highlighter:** `.hl` puts a yellow band behind one key phrase per heading, at most.
- **Kicker line** (small mono text above a title): use it on tool pages, but not on the homepage hero.
- **Icons:** draw real trading shapes instead, such as candles, levels and charts. No emoji in headings, and no generic icon packs in rows of three.
- **Background:** plain cream paper. The faint chart-paper grid only sits behind the homepage hero, and there's no coloured glow at the top of pages (Dec 2026 premium pass, overrides at the end of `site-fx.css`).
- **Yellow is precious:** use it for the one main button, the `.hl` highlighter and "you are here" states only. Banners and feature panels are plain `--card` with a soft shadow, never yellow-tinted.
- **Phones:** the bottom tab bar is the only floating thing. No back-to-top button, course dock or Discord bar on top of it.
- **Space:** be generous between sections. When unsure, add more room, not more lines or boxes.

## Layout

- Pages use `.section`: the header sits in a left column that stays in place as you scroll, and the content is on the right. On a phone it becomes one column.
- **Don't build rows of identical cards.** Feature the most important thing big, then list the rest compactly. The homepage tools section is the pattern to copy (`.tf` and `.tf-list` in `desk-hero.css`).
- **Use real screenshots of the tools** (`images/tools/shots/*.webp`, 960×600) rather than stock images or illustrations. Retake them when a tool changes.

## Motion

Updated Dec 2026 (spring clean): Boris asked for smooth animations and transitions so the site feels clean and polished. All of it lives in the "SPRING CLEAN + MOTION" block at the end of `site-extras.css` and the matching block at the end of `site-extras.js`.

- **Page to page:** cross-page View Transitions (`@view-transition`). The old page fades up and away in 0.16s and the new one rises in over 0.34s. The top bar and tab bar have their own `view-transition-name`, so they stay still. Browsers without support just load normally.
- **Scroll reveal:** content that starts *below* the screen rises in once (22px, 0.7s, small stagger between siblings) as it scrolls into view. Things already on screen never blink. The list of what gets it is `SEL` in site-extras.js. Elements get `bx-rv` then `bx-in`, and both are removed after the animation.
- **Homepage hero:** the kicker, headline, line, buttons and desk rise in one after another, and the yellow highlighter "draws" across the key phrase.
- **Touch:** buttons, cards and tab bar icons shrink slightly (scale .97 / .86) when pressed. Cards lift on hover. The current tab bar icon pops in.
- **Menus:** dropdown panels ease down. Phone menu links slide in one after another.
- **Top bar:** gets a soft shadow once the page scrolls (`html.bx-scrolled`).
- Easing is `cubic-bezier(.2,.8,.2,1)` (fast start, soft stop). Keep hovers and presses quick (0.15 to 0.3s). Entrances can take up to 0.8s.
- Everything switches off for `prefers-reduced-motion`. Keep it that way for anything new.
- The 3D desk and the looping demo video are still the only things that move on their own.

## Navigation and homepage (spring clean, Dec 2026)

Based on GoatCounter: most visitors come from TikTok on phones, and the pages people actually open are the cheat sheet, Candle Clash and the course.

- **Top bar on every page:** Home, Free course, Cheat sheet, Candle Clash, News, Tools, Discord. Boris wanted Home kept visible on computers too, so there is always an obvious way back. The Explore mega menu was removed. Everything else lives on `/tools` and in the footer site map. The nav markup is in every static page and in `NAV` in `_build/shell.py`, so change both.
- **Phone menu:** the same links as a big serif list. The button reads Menu/Close.
- **New visitors:** the XP level chip is hidden until they have some XP. Sign in is a quiet outline button, so each page's yellow button is the one thing to press.
- **Homepage:** hero (one yellow button to the cheat sheet, one link to the course) → "Start here" (cheat sheet big, then Clash and the course) → one "Also free" row of chips → Discord → deal line → FAQ → footer. About 5.5 phone screens (was ~8.6). The "every market" line, the scroll-story and the "Try something" tabs were removed. `_build/story.py` no longer has markers to write into, so don't run it unless the story comes back.
- **Rule of thumb:** before adding something to the homepage or top bar, check GoatCounter. If it isn't one of the most used things, link it from /tools or the footer instead.

## Accessibility basics

- Every interactive element is a real `<button>` or `<a>`, with a visible focus ring (`outline: 3px solid var(--hi)`).
- Colour is never the only signal. Impact levels have a label, and wins and losses have a +/− sign.
- Pictures that carry meaning get `role="img"` and an `aria-label`.

## Technical rules (so visitors see updates)

- **CSS and JS links carry a version number,** for example `site-extras.js?v=31`. When you change a file, raise its number everywhere it's linked, and in `CORE` in `sw.js`.
- **Site search:** the magnifier in the top bar (and the "/" key) searches `data/search.json`. After adding a page, lesson or glossary term, run `python3 _build/search_index.py` to rebuild it.
- **Phone tab bar:** Home, Tools, Learn, Clash, Discord, added to every page by `site-extras.js` (phones only, not on /links). Anything fixed to the bottom of the screen must sit above it (see the `.has-tabbar` rules in `site-extras.css`).
- **Homepage layout:** Apple-style. One idea per section (big headline, one line, one yellow button plus one "›" link, one big screenshot), then a tile grid that becomes a swipe row on phones, then a site-map footer. Keep the discount code to one quiet line.
- **Tool screenshots** in `images/tools/shots/` are 1440x900 WebP pictures of the real pages in light mode. Retake them after a page changes its look, and raise their `?v=` number.
- **XP and levels:** worked out in `site-extras.js` from progress the site already saves (lessons done, Clash days, practice rounds, journal trades, style quiz), so it needs no extra storage and syncs with accounts. To give XP for something new, add a row in `compute()` and its storage key to `WATCH`.
- **Trader style quiz** (`/quiz`): edit questions and results in `_build/quiz.py`, then run `python3 _build/quiz.py`.
- **Candle Clash challenges:** the "Challenge a friend" link carries the sender's name and call; the friend only sees it after making their own call, and right/wrong is worked out from the real chart.
- **"How you compare"** stats need the database functions in `_build/quiz-stats.sql` (run once in Supabase). Until then they simply don't show.
- **Learning paths:** 8 lessons per trading style in `BX_PATHS` (`site-extras.js`). They show on /learn/ once someone has taken /quiz, and steer the XP panel's next step. Keep the first three in step with each style's `lessons` in `_build/quiz.py`.
- **Glossary:** terms live in `_build/glossary.py` (new ones) and `glossary.html` (the original hand-written ones). Run `python3 _build/glossary.py` then `python3 _build/search_index.py`. It also writes `data/glossary.json`, which lessons use for tap-a-word definitions.
- **Share previews:** `_build/og.py` draws the 1200x630 preview pictures and writes the share pages `/style/<name>` and `/challenge`, which apps read for the picture and then forward people on.
- **Homepage speed:** the 3D desk's code loads after the page has finished loading. Keep it that way so text and buttons show first on phones.
- **Course:** lessons live in `data/course.json`; run `python3 _build/course.py`. It also builds the 8 level tests (`/learn/test-<level>`, 10 random questions from that level's lesson quizzes, pass with 80%), using `_build/test.js`. Charts support `"overlays": [{"type": "vwap"}]` and `"sub": {"type": "volume" | "rsi" | "macd"}`.
- **Review, certificate and plan pages:** built by `python3 _build/extras.py`; their logic is in `review.js`, `certificate.js` and `plan.js`. Wrong answers in lesson quizzes and level tests go into `bxt-review-v1` (right answers bring them back after 1, 3, then 7 days, then they're mastered). The certificate unlocks when every level test is passed.
- **Raise `VERSION` in `sw.js`** whenever any cached file changes.
- **Visitor counts:** every page has a tiny script just before the GoatCounter tag that labels visits from inside the TikTok, Instagram and Snapchat apps (those apps hide where visitors came from). Copy it onto new pages; course pages get it from `_build/shell.py`.
- **New pages must load** `/style.css`, `/site-extras.css` and `/site-extras.js`. These provide the top bar menu, accounts, the back-to-top button and the grid background.
- **Tools save to localStorage under a `bxt-…` key.** Add the key to `KEYS` in `account.js` so it syncs to signed-in users' accounts.

## Built pages (don't edit these by hand)

Some pages are generated by small Python scripts in `_build/` (Jekyll skips folders starting with `_`, so they never go live):

- **The free course** (`/learn/` and `/learn/<id>`): edit `data/course.json`, then run `python3 _build/course.py`. Lessons appear in list order inside each level, so a new lesson can go anywhere, even in an earlier level. Numbers, the next/previous buttons and progress update by themselves. Never change an existing lesson `id`: it's the web address and the key that progress is saved under. Add new lesson pages to `sitemap.xml`.
- **Today** (`/today`) and the **risk calculator** (`/risk`): run `python3 _build/pages.py`. The risk calculator's page body is in `_build/risk_main.html`.
- The shared head, top bar and footer for these pages live in `_build/shell.py`. If you change the top bar on the other pages, change it there too.

## Known exceptions to tidy up later

- None at the moment.

### Practice drills
Lessons can have extra click-the-chart exercises in a `drills` list in `data/course.json`. `_build/drillgen.py` has generators (sweeps, BOS, FVGs, fakeouts, RSI, MACD, etc.) that build a chart and work out the right answer from its own data, so the answer always matches what's drawn. Run `python3 _build/course.py` after any change.

### Backtesting journal (rebuilt 27 Dec 2026)
- Edit `_build/journal_main.html` (page), `journal-app.js` (behaviour), `journal-calc.js` (all the maths), `journal.css`. Then run `node _build/journal_test.js` and `python3 _build/journal.py`. Raise the numbers in `V` in journal.py and in `sw.js` when a file changes.
- One run of days for every strategy, kept in the settings as `days` (start, week, inst, sess, none, why, at). The strategy is picked inside each day (`F.test`). Days kept per strategy in older data are joined by `pull()`.
- Saved keys: `bxt-journal-v1` (trades), `bxt-journal-tests-v1` (tests), `bxt-journal-settings-v1`. All sync with accounts. Uploaded pictures are in IndexedDB and stay on the device. Every trade field except `id`, `date`, `inst`, `dir`, `mode` and `r` is optional, so old trades and ones from /replay keep working.
- `mfe` = best R before the first stop would have hit, `mae` = worst R against you, `fxr` = FX Replay link, `tz` = the clock `time` was typed in. Sessions come from each city's own clock, so summer time looks after itself.
- **Strategies** are the `tests` list in the code (`t.test` = strategy id, `t.setup` = its name). They're picked first. Old trades with only a setup name get a strategy made for them (`adopt()`). The editor shows direction, description, screenshots and a link; anything else goes in "More detail". The dashboard has three parts: Overview, What works, What if.
- **Rules** are one per line on a strategy (`rules`) and become the tick list on the form (`t.steps` / `t.stepNames`). `BXJ.broke()` says kept, broken or not recorded. `BXJ.score()` averages up to five parts and leaves out any with no data. `BXJ.findings()` only speaks up when a gap is bigger than normal noise. Trades with mode `missed` never count in the stats.
- **One place to log**: the Log tab shows one day at a time from a strategy's `start` (`week` 5 or 7), with Back and Next at the top and that week's days under them. Not a long list: Boris found scrolling for the next day unclear. Every box always shows (he missed the details when they only appeared after a tap). It's a draft until a result is picked, then it's a trade. The same editor (`#jxEd`) is moved into the pop-up when editing from History. Days with no trade are in the strategy's `none` list. No trade keeps the day open for a reason, screenshots and a link (`why[date]` on the strategy, a draft with `nt` set). Two markets ("NQ and ES") give a market choice and a Used SMT button. Don't add a second form. History is only for looking back.
- FX Replay is linked, not connected: there's no sync, only links and CSV import.

### Journal review fields, mastery and the weekly league
- **Journal**: each trade can also save `grade` (A/B/C), `emo` (one feeling), `exit`, `time`, `riskp` (plan/more/less) and `lesson`. All optional; old trades without them still work. Stats show tables by grade, feeling, time of day and exit, a plain-English findings line, and a month calendar. `share-card.js` draws the trade and week pictures on the device, results in R only, never money.
- **Mastery** (`bxt-mastery-v1`, in site-extras.js as `window.BXMastery`): 0 Attempted, 1 Familiar, 2 Proficient, 3 Mastered per lesson. The lesson quiz gets you to Familiar. Level test and review answers move it one step (up at most once a day per lesson, so Mastered means remembered on different days).
- **Weekly league** (`/league`, `_build/league.sql`): XP earned since Monday UK time. Counted on the device for everyone (`bxt-league-v1`), posted only after joining, under the Candle Clash player key and nickname. The server only lets the weekly number go up and caps it at 3000.
- **News calendar**: "Add all high-impact releases" downloads one .ics with every upcoming high-impact release, each with a 10-minute reminder.

### Getting around (Dec 2026)
- **Welcome back card** on the homepage for anyone with progress (lessons, Clash or journal): next lesson, mistakes due, today's Clash, league. New visitors don't see it.
- **Phone menu** shows the Explore groups as one list (You, Start here, Plan a trade, Practise and review, Prop firm evals, Community). The top links that repeat the tab bar are hidden while it's open.
- **/progress** gathers level, up next, a 6-month activity grid, course mastery and tool stats. `window.BXMe.summary()` in site-extras.js is the one place that reads it all.
- **Tab bar dots**: red dot on Learn when mistakes are due, on Clash when a player hasn't played today.
- **"/"** opens search on computers. The Tools page has filter chips by group.

### Course layout and PDFs (Dec 2026)
- **Lesson side column**: the TikTok video if there is one, then an "In this lesson" contents list that highlights the section you're reading (computers only). No more "Video coming soon" boxes.
- **Phones**: lesson tables become stacked cards (each cell shows its column name). Section charts are drawn twice in `_build/course.py`: 640 wide for computers, 420 wide for phones (`.ch-d` / `.ch-m`), so labels stay readable. Side-by-side charts (`panels`) are separate pictures that stack on phones. Practice drills keep one drawing, because their clicks map to it.
- **PDFs**: `BX_FONTS=… python3 _build/pdf.py` writes `/pdf/bxtrades-level-N-<id>.pdf` (cover, lessons with charts, answer key). Rebuild after changing data/course.json, then run course.py again so the download buttons show the new file sizes.
- **Course size** is read from data/course.json everywhere it's shown (OG text, certificate, progress page). The homepage hero numbers in index.html are the exception: update them by hand.

### Templates and Discord commands (Dec 2026)
- **/templates**: `_build/journal_xlsx.py` (journal spreadsheet with formulas; check it with the xlsx skill's recalc.py), `_build/templates_pdf.py` (checklist, weekly review and plan PDFs plus previews, BX_FONTS needed), `_build/journal_preview.py` (the spreadsheet preview picture). Built into /templates/; the page comes from extras.py.
- **Discord commands**: see `_build/discord-bot/README.md`. The Supabase Edge Function `discord` answers /size, /news, /clash and /league. It needs Boris's own Discord application to be switched on.

### Market, saved, tool colours, scroll-story, small touches (Dec 2026)
- **Your market** (`bxt-market`: futures, forex, gold, crypto or stocks): set from the homepage "Tap a market" line, the Today page picker or My progress. Opens the risk calculator on that market the first time, tags the matching Level 6 lesson "For you", and puts it first in "Up next" once 3 lessons are done.
- **Save for later** (`bxt-saved-v1`): bookmark buttons on lessons, glossary words, Tools tiles and tool pages. Listed on /progress. Synced with accounts.
- **Tool colours**: one soft colour per tool, in site-extras.js. Only used for a 3px line under the top bar on that tool's pages and small square marks on Tools tiles and in the Explore menu. Nothing else changes colour.
- **Scroll-story**: `_build/story.py` writes the "How a trade works" section into index.html between the story markers (four drawings of one chart, wide and phone versions).
- **Small touches**: a short vibration on right answers (Android), the risk calculator's size counts up, confetti on level-up and passing a level test, and the lesson "done" message pops in. All are switched off for people who ask their device for reduced motion.

## Playgrounds (/playground, plus inside 5 lessons)
- playground.js mounts `.pgd[data-pg="ruin|stop|leverage"]`. Lessons opt in with `"play": [...]` in data/course.json; course.py adds a "Play with it" section and loads the script only on those lessons.
- Risk of ruin: 20 traders × 100 trades, log scale (halving and doubling look the same size). Seeded RNG so moving a slider changes the rules, not the luck. "Lost half" = fell 50% from its own peak. The note is written from the actual result, never a canned claim.
- Drag the stop: pointer + arrow keys on the red line. The point is that the loss stays the same and the size changes.
- Leverage: same % move at 1x / 10x / 30x / 100x.
- Charts redraw at 420 wide on phones so text stays readable. GoatCounter events: play-ruin, play-stop, play-leverage.

## 60-second version (every lesson)
- A "In a hurry? 60-second version" button under the lesson title opens 4 swipeable cards: The idea (+ first chart), Picture it (+ second chart), Remember (3 points), Watch out (+ buttons to the quick check or the full lesson).
- Built by course.py from fields every lesson already has, so new lessons get it for free. Swipe uses CSS scroll-snap; arrows and arrow keys also work. Code in learn.js. GoatCounter: quick-open, quick-done.
- Idea from Duolingo: take away the textbook feel for people who just want the gist.

## Homepage tidy-up (Dec 2026)
- 3D desk: three.js is now self-hosted (/vendor/three-r128.min.js, MIT) instead of cdnjs. A still picture (images/desk-still-d/m.webp, transparent) shows first and fades out once the 3D is running (body.desk-ok). Phones (≤700px), data saver and reduce-motion keep the still and never download three.js. If 3D fails, the still simply stays: no error text. To refresh the stills, render the page in headless Chrome with swiftshader and screenshot #bx-desk with the page background hidden.
- Risk calculator, Candle Clash and the quiz are now one "Try something in 10 seconds" section with tabs (arrow keys work). GoatCounter: home-try-risk/clash/quiz.
- Hero has a "New to trading? Take the 1-minute quiz" line.
- FAQ shows 4 questions; the other 5 sit under "5 more questions". The FAQ schema still lists all 9.
- Homepage went from ~12.5 to ~10.4 screens on a computer and ~9.5 to ~8.6 on a phone.
- Lesson, course, level-test and glossary code moved from site-extras.js into extras-learn.js, which site-extras loads only when those pages are open.
- Background: the chart-paper grid sits in body::before, 900px tall, fading out, so long reading areas are plain cream.

## Layout tidy-up (Dec 2026)
- One footer everywhere: _build/footer.html (grouped site map + not-a-broker + full disclaimer). shell.py uses it; static pages were updated in place. To change it, edit footer.html and re-run the replace (regex on <footer…>…</footer>) plus the builders.
- Tools, Videos, Community and Backtests now start like every other page (breadcrumb, kicker, page-title, lead) via `.section.stack`. Today got a breadcrumb.
- Sideways-scrolling rows (.tg-filter, .gl-tabs, .ah-tabs) get a fade on the edge that has more (fade-r / fade-l, site-extras.js).
- Small print floor: tab bar labels, course card labels, progress months, calendar/today tags etc. are at least 12px.
- Glossary on phones (≤700px): each term folds to one line; tap to open; /glossary#term opens that term; searching shows all open. Save/Copy link appear when a term is open. ~6.6 → ~3.8 phone screens.
- Calendar on phones: global `table{min-width:560px}` was making the day table wider than the screen; overridden in calendar.css.

## Tools: ease of use (Dec 2026)
- Phones: a floating answer bar (site-extras.js, .ans-bar) shows the headline result live on /risk, /prop-calculator and /simulator while the result is below the screen; tap to jump to it. Hidden on computers and once the result is in view.
- Phones: every input is at least 16px so iPhones don't zoom in on tap.
- Prop calculator: "Save this setup" moved to the bottom of the form; saved accounts show at the top only when you have some.
- Trading plan: every box has a label for screen readers.
- Glossary cards (images/glossary) recoloured from near-black to cream (one-off pixel remap; script in this commit message's session: dark→cream, light→ink, bright colours deeper, see-through fills → light tints).
- BUG FIXED: the risk calculator's count-up (site-extras.js "Small touches") read its own first animation frame back as a new result and stopped there, so the big number showed 0.00 or the previous size. It now ignores numbers it wrote itself. Lesson: any MutationObserver that writes to what it watches must ignore its own writes (takeRecords, or compare with the last text written).

## Phone-only polish (Dec 2026)
- Tools page (≤700px): screenshots replaced by line icons in each tool's colour (.tl-ic, icons in site-extras.js IC map). Computers keep the screenshots.
- Course page (≤700px): lesson rows are a grid: number | title (full width) | tick, with mastery dots and the ▶ video mark on a second line; descriptions clamp to 2 lines.
- Fixed: `.section > header` is sticky on desktop (old two-column layout); `.section.stack` headers are now position:static so they scroll away.

## "Stuck on something?" (end of every lesson)
- Box after the quick check: main button opens the ❓ ask-and-discuss forum channel (discord.com/channels/1565385965348847718/1565393456099229776, works for members) and copies "Lesson N: Title - " for the post title; second link is the invite for non-members. Built by course.py; copy logic in learn.js. GoatCounter: ask-<lesson>, ask-join-<lesson>.

## Email list: "The week ahead" (Dec 2026)
- Supabase table public.newsletter_signups (email unique, source, created_at). RLS on, no policies, no table rights for anon/authenticated; the only way in is rpc newsletter_subscribe(p_email, p_source) (security definer, validates, ignores duplicates). SQL in _build/newsletter.sql. Approved by Boris 8 Dec 2026.
- nl.js fills any <div data-nl="where">: on /links, at the end of every lesson, and on /today. Self-contained CSS. Honeypot field for bots. Remembers sign-up in localStorage bxt-nl-v1. GoatCounter: nl-signup-<where>.
- Privacy page has an "If you join the email list" section (#email).
- Nothing is sent yet. Plan: once people sign up, move the list to Kit (free up to 10k) to send, and update the privacy page first.

## Market calculator pages (for Google)
- /forex-position-size-calculator, /gold-lot-size-calculator, /futures-position-size-calculator, /crypto-position-size-calculator, /stock-position-size-calculator. Built by _build/pages.py (MKT list) from risk_main.html with its own title, intro, "The maths, in plain English", a worked example, FAQs (+ FAQPage schema) and links to the other markets.
- <main id="rk" data-m="gold"> makes risk.js open on that market even for returning visitors. Worked examples were checked against risk.js's maths and in the browser.
- Linked from /risk ("Guides for each market"), in sitemap.xml and site search. The phone answer bar works on them too.

## About, vote, "was this helpful?" (Dec 2026)
- /about (extras.py ABOUT): only facts Boris has already published (media kit, FAQ, terms): who, not funded yet / paper, what he's not, how the site is paid for (TradersScale affiliate code, labelled brand deals). Linked from the footer and the link page.
- /vote (extras.py VOTE_OPTS): pick up to 3 ideas; each vote is a GoatCounter event vote-<id>; one browser can't vote twice (localStorage bxt-vote-v1). No database. Read results in GoatCounter under "vote-…".
- Lessons: "Was this lesson helpful?" 👍/👎 above the Stuck box → GoatCounter helpful-yes-<lesson> / helpful-no-<lesson>, once per lesson per browser (bxt-helpful-v1). 👎 points to the Stuck box.

## Candle Clash: chart navigation + layout (Dec 2026)
- Earlier candles: loadHistory() stitches up to 210 candles from neighbouring WINDOWS of the same timeframe, keeping only candles strictly before the first visible one (so scrolling back can never reveal the answer), with a sanity check that the join is continuous. Charts with no neighbour just have no extra history.
- View: global index space = hist + chart. vEnd/vCount (clampView keeps vEnd ≤ end of hidden zone). draw() maps everything through gx()/xc()/dx(); hidden candles are never drawn until revealed.
- Gestures: drag (one finger / mouse) pans; pinch, Ctrl/⌘ + wheel, +/− buttons zoom around the pointer; horizontal trackpad scroll pans; hover (mouse) or press-and-hold (touch) shows a crosshair + OHLC readout (#xhRead); double-click / double-tap / ⟲ resets. #cv has touch-action:pan-y so vertical page scrolling still works over the chart. Drawing tools and trade-line dragging take priority (busy()/nearTradeLine).
- Layout: ≥1000px is a two-column grid (.cl-grid: big chart | sticky side with question, buttons, stats 2×2, weekly challenge); leaderboard + breakdown side by side (.cl-pair). Phones: taller chart, one-row toolbar with short labels, badges folded (details.bdg).
- (later the same night) Price axis drag (#axY overlay) sets a manual range yMan, shown by an "Auto" button; mouse drags then also move the chart up/down. Time axis drag (#axX) zooms keeping the right edge. Double-click either axis to reset it. New tools: Fib (0–1 levels from the 2nd point back to the 1st, 0.5–0.618 shaded, extended right) and Measure (points, %, candles, $ per NQ at $20/pt and MNQ at $2/pt). Phones: icon-only toolbar, compact header (no breadcrumb/kicker), and a pinned Higher/Lower call bar (#callBar) while the real buttons are below the screen and no call is made yet.
- Drawings can be selected (click/tap; hitDrawing() hit-tests each type), moved by dragging, and deleted with Backspace/Delete or the 🗑 button (#delBtn, phones hide Clear while it shows). Esc deselects. New drawings start selected.
- **Search pages** (`python3 _build/seo.py`, run after `_build/glossary.py`, then rebuild search): one `/what-is/<term>` page per glossary term (each needs a comparison in `_build/seo_analogies.py`), `/new-york-open-uk-time`, and the `/week/<monday>` pages plus `/week-ahead`. Re-run it after adding calendar dates or news results so the week pages pick them up. It also updates `sitemap.xml`.
- **Candle Clash charts** live in `data/clash/<timeframe>.json` (candles only, same order as that timeframe's entries in `WINDOWS` inside clash.html, which holds just timeframe, start, end and candle length). The page fetches only the timeframe it needs. When adding charts, append to both and bump `CLASH_DATA_V`.

## Bull Run (the trading game, Dec 2026)

Boris felt Candle Clash was too much like gambling, so Bull Run is a skill-based game inspired by Krillion. It lives at `/bullrun` (the old `/floor` prototype address redirects there) and isn't in the top bar yet.

**The world (full screen):** `World()` in `bullrun.js` draws a full-screen world behind everything, with a card ("the deck") floating at the bottom for questions and menus. The site's top bar, tab bar and footer are hidden on this page (`body.br-app`); the game has its own slim top bar.
- **Landscape:** distant ranges, a snow-capped peak and meadow hills sit behind the camera (`.bw-back`) and move at about a third of its speed, so the mountains sink below you as you climb (parallax). The sky gradient follows the camera.
- **climb:** a tall mountain world. Your 🐂's height is your balance, and each answer builds a green or red candle under it, so you draw your own chart. The camera follows you up, the sky goes from meadow to clouds to stars, and dashed rank flags (Calf $50k, Bull $58k, Summit $66k, Raging Bull $76k) mark the way. A 🐻 runs in and swipes on wrong answers.
- **duel:** a full-screen standoff, with the bull on the left, the bear on the right and a giant candle between them that tips towards the leader.
- **pen:** the room lobby, a fenced paddock. Everyone's bull wanders. Tap to walk yours there (broadcast `mv`) and send emotes (`emo`) that pop above your bull for everyone.

**Modes**
- 🐂 **Daily Charge**: solo, 7 questions a day (UK date), the same for everyone: 🟢 easy mc → 🟢 easy chart → 🔵 number → 🔵 "name one" (even days) or mc → ⚫ hard chart → ⚫ mc or number → 💀 boss (double stakes). Leaderboard in Supabase `floor_scores` via `floor_submit()` (see `_build/bullrun.sql`), sharing players and nicknames with Candle Clash. "Challenge a friend" makes an async link (`/bullrun?vs=...`).
- 🐂🆚🐻 **Bulls vs Bears**: a live 1v1 room. One candle between the players moves with the score gap.
- 🏁 **Stampede**: a live group room (2 to 20). Everyone's bull races up the same mountain, with standings after each question and a podium at the end.

**Public and private rooms:** creating a room asks "Who can join?". The host of a public room announces it on the shared presence channel `bullrun-lobby` (code, mode, player count, host, waiting/racing), and the home screen lists open rooms with a Join button. Private rooms are code/link only. The top bar shows 👥 the player count.

**"Name one" answers:** matching forgives plurals, filler words ("indicator", "the"…) and small typos (edit distance scales with length), and says "Close enough". Every valid answer is counted in Supabase `br_name_counts` via `br_name_hit()`. Once a prompt has 25+ answers, the rarity tier comes from what players actually said (>15% common, 5–15% less common, <5% rare), with "X% of players said this".

**Question style:** general market knowledge, like a pub quiz for markets. Hard questions are hard because they're trivia ("what year was the NYSE founded?"), not because they need a futures account. Contract maths (ticks, point values, MNQ sizing, prop-firm drawdown) was removed. Number questions are mostly Krillion-style guesses (`NUMFACT` in `_build/bullrun_bank.py`). Year answers score by years away: exact 🎯, within 2 ✅, within 6 🟡. The only maths templates left are % change, recovery from a loss, and compounding losses.

**⚡ Blitz:** 60 seconds of quick-fire multiple choice that gets harder as you go. Right = +$1,000 (+$250 more per streak step, up to +$2,000), wrong = −$1,000 and −3 seconds. The last 7 answers show as candles. Keys 1–4 work on a keyboard. Solo saves your personal best locally (`bxt-br-blitz`). In rooms everyone gets the same seeded question order and the same clock, scores broadcast live (`b` and `bd` messages), and the host ends the race when everyone's done (or after 65s).

**Wide-screen layout (900px+) during questions:** Krillion style. The question card sits across the top, the answers along the bottom, and the climb fills the middle at full width. The side panel is only used for the lobby and end screens.

**Rarity names ("name one"):** 🐑 Herd pick (common), 🐂 Lone Bull (less common), 🦄 Unicorn (rare), 💎 Diamond (under 1.5% of players, once the crowd counts exist). Shown with a pop-in reveal.

**Room chat:** a small chat in the pen (messages also pop up as speech bubbles over your bull), and a 💬 button with an unread badge during the game. Messages are filtered when sent *and* when received, so a modified client can't get round it: swear words and slurs are masked (including leetspeak, repeated letters and spaced-out letters), links are removed, "kill yourself" becomes ❤️, the 120-character limit applies, and each player can send at most 1 message per 1.2s (anything over 4 in 5s is ignored). Word lists are `BAD_SUB`/`BAD_WORD` in `bullrun.js`.

**Home, questions and lobby have no white panel:** each option is its own floating card on the world. The end screen keeps a card so the leaderboard stays readable.

**Wide screens (900px+):** the card becomes a side panel on the right, and the world uses the space to its left.

**Live rooms:** Supabase Realtime (supabase-js loaded from jsDelivr only when a room opens), channel `bullrun-CODE`. Presence lists players. The host (creator, or the longest-connected player if they leave) broadcasts `start`/`q`/`rev`/`end`/`lobby`. Everyone broadcasts their own `a` (answer) and works out standings locally. Join with a 4-letter code or `/bullrun?room=CODE`. Each browser tab gets its own player id (sessionStorage).

**Scoring:** ❌ −$2k, 🟡 close +$500, ✅ +$2k, ⚡ fast +$3.5k, 🎯 sniper +$5k. The boss doubles it. Finish ranks: 🐻 Mauled < $46k ≤ 🌱 Greenhorn < $50k ≤ 🐂 Calf < $58k ≤ 🐃 Bull < $66k ≤ 🏔️ Summit < $76k ≤ 👑 Raging Bull.

**Questions:** `_build/bullrun_bank.py` (160 multiple choice, 13 "name one" prompts with rarity tiers). Number templates are `NUMQ` in `bullrun.js` (fresh numbers each time). Chart questions come from `_build/drillgen.py` and go to `data/bullrun/charts/`. Run `python3 _build/bullrun.py` after editing; it rebuilds `data/bullrun/`, `bullrun.html` and the `/floor` redirect. Each slot walks through its own shuffled pool one step a day, so nothing repeats until that pool runs out.

**Phone:** play hides the site's top bar, tab bar and footer (`body.br-on`). The result of each answer slides up as a bottom sheet. Sound comes from a WebAudio synth (with a mute button), vibration is used on Android, and the manifest has a Bull Run shortcut.

**XP:** 15 per day played, +10 if you finish above $50k (`site-extras.js` → `compute()`, still reading the `bxt-floor-v1` storage key).

## Candle Clash → Bull Run (Dec 2026)
Bull Run replaced Candle Clash everywhere it was promoted: top nav, footer, homepage cards and FAQ, Tools, Today, Community, course "try it" links, Progress, League and the XP chip. `/clash` and `/challenge` now redirect to `/bullrun`. The "played today" dot, the welcome-back tile and the streak on Progress now read Bull Run (`bxt-floor-v1`). Old Candle Clash XP still counts, labelled "(old game)". The Candle Clash code (clash.js, Supabase tables) is still in the repo history if it is ever wanted back. The Discord `/clash` command (Supabase Edge Function in `_build/discord-bot`) still shows Candle Clash.

## Course page: premium look (Dec 2026)
Boris asked for the course page and levels to feel more premium. All of it is in `_build/course.py` (markup), the "COURSE PAGE: PREMIUM" block at the end of `pages.css`, and the ring/tag code in `learn.js` `paint()`.
- **Cover:** title and lead on the left with a stats row (lessons, levels, hours, cost, worked out from data/course.json), and a "Your progress" card on the right with a progress ring (`.c-ring`), mastery line and the one yellow button. The old `.cprog-bar` is still there for screen readers but hidden.
- **Level map:** 3×3 grid (a swipe row on phones). Each tile has a big light numeral, a status tag (`[data-lt-tag]`: "You're here" on the level with your next lesson, "Done" when finished) and a small drawing of a trading shape for that level (`GLYPH` in course.py; a new level falls back to the candles). Time per level is rough: words ÷ 200 + 2.5 min per lesson (`lesson_min`).
- **Level panel:** outlined serif numeral, meta pills, sticky on computers. Lessons sit on a timeline rail: numbers in circles, done = green tick (the rail turns green between done lessons), next lesson = yellow circle with a soft pulse and an "Up next" pill.
- **Level test:** a card with a rosette drawing and a "Take the test" pill (it turns quiet once you have a score).
- Switching levels fades the panel in and staggers the rows. All motion is off for reduced motion.
- **Lesson pages (same pass):** a level pill with that level's drawing, and a progress strip of just this level's lessons (`.cdots`, still ticked by learn.js) with "6 of 9". The lesson's idea sits in a "The big idea" card with a yellow edge. Practice drills and the quick check are cards with a round yellow badge. The end of each lesson has an "Up next" card (next lesson's title and level drawing) and, at the end of a level, the test card with the rosette.
- **Level test pages:** the start screen is a card (numeral, level drawing, pills, best score) plus "Questions come from" chips listing the level's lessons. Questions show a segmented bar (green right, red wrong, yellow current) and lettered answers; keys 1-4 or A-D answer. The result shows the same strip under the score. Data comes from `BX_TEST` (`glyph`, `icon`, `ls`) written by course.py; the logic is `_build/test.js`.

## Strategy backtester (/backtester, Dec 2026)
Boris wanted people to build their own strategies and test them automatically on real NQ data. He chose a rule builder for now (no AI yet; an AI "describe it in words" box can be added later and would fill the same rules object).
- **Files:** engine `engine/backtest.js` (`window.BXBacktest`, also `require()`-able; tests in `engine/test/backtest.test.js`, run `node --test engine/test/backtest.test.js`), page logic `backtester.js`, styles `backtester.css`, page built by `python3 _build/backtester.py`.
- **Data:** `data/nq/5m.json` (~3 months) and `data/nq/1h.json` (~2.5 years), format `{"tf":300,"c":[[t,o,h,l,c,v],...]}`, NQ=F front-month continuous from Yahoo Finance, merged with the replay simulator's candles (same feed, identical prices). 15m is built from 5m in the browser. Yahoo only keeps 60 days of 5-minute candles, so the 5m file must be topped up at least every ~6 weeks or gaps appear for good.
- **Honesty rules:** signal on candle close, fill at the next open plus slippage; stop and target in one candle = stop; costs on every trade; a 3h+ data gap closes the trade; a trade still open at the end of the data isn't counted. Results in R (plus $ for 1 contract every trade, which can disagree with R because wider-stop trades count for more). Times are New York, with UK shown.
- **Entries:** opening range breakout, liquidity sweep (yesterday's RTH or overnight high/low), fair value gap retest, EMA crossover, RSI bounce, N-candle breakout. Filters: days, window, max per day, trend EMA, max stop size. Stops: setup level, points, ATR. Targets: R, points, none. Optional breakeven.
- **Saving:** `bxt-bt-v1` (`last` + up to 20 `saved`), synced with accounts. Share links carry the rules in `#s=` (base64url JSON).
- **Phones:** results come after the form, with a floating result bar (`.bt-mini`) while the results are off screen.
- Linked from Tools (Practise), the footer, related-tool hints, the tab bar's Tools highlight, sitemap and search.

## Chart explainers (Dec 2026)
Three animated/interactive explainers in `playground.js`, same `.pgd[data-pg]` system as the playgrounds, switched on per lesson with `"play"` in data/course.json and also shown on /playground (now six):
- `candle` (Candlesticks): drag Open/High/Low/Close handles (pointer or arrow keys); names the shape (doji, hammer, shooting star, marubozu...) and shows body and range. Presets: Strong buyers, Doji, Hammer, Shooting star.
- `zoom` (Timeframes): one made-up 20-day series of 5-minute candles, aggregated live to 15m, 1h, 4h and daily with a slider; "today" is shaded so you see a "crash" shrink into a dip in an uptrend.
- `hunt` (Liquidity): play / step through 14 candles; red dots (short sellers' stops) pile above an equal high, the sweep candle triggers them, price closes back below and drops. Reduced motion jumps to the end; Back/Next still step.
They read colours at draw time and redraw on `themechange`. GoatCounter: play-candle, play-zoom, play-hunt. Homepage "Start here" now leads with the free course (big card), then Bull Run, then the cheat sheet (Boris asked, Dec 2026).
- **Second batch (same day):** `bos` (Break of structure: swings label themselves HH/HL/LH, a dashed line from the last high turns into "BOS" when a candle closes past it, and "CHoCH" when the last higher low breaks), `fvg` (Fair value gaps: candles 1-2-3 numbered, the gap shades in, price returns and bounces), `sessions` (Trading sessions: drag a line through 24h UK time over Asia 00:00-09:00, London 08:00-16:30, New York 14:30-21:00, with a "how busy" curve and the 13:30-16:30 overlap; same times as the lesson), `avg` (Moving averages: length slider, SMA/EMA, counts price crossings), `rsi` (RSI: length slider, counts candles above 70 / below 30), `fib` (Fibonacci: drag the swing low and high along the candles; levels 0, 23.6, 38.2, 50, 61.8, 100 with the 50-61.8 zone shaded, and how deep the later pullback went). /playground now has 12, grouped Price action, Indicators, Risk.

## Course: motion + premium layer (Dec 2026)
Boris asked for the free course to feel even more premium (layout and animations). It lives in its own files, loaded only on /learn, lesson pages and level tests: `course-fx.css` and `course-fx.js` (version `FX_V` in `_build/course.py`; bump it and the sw.js entries when either changes). JS adds `html.fx`, so nothing is ever hidden without JavaScript, and it does nothing for reduced motion (confetti included).
- **Course cover:** title words rise out of a mask and the yellow highlight sweeps under "Simple"; kicker, lead, stats and the progress card fade up in turn; stats count up; the ring fills from empty. Behind it: slow drifting light (`.fx-aura`) and a small uptrend chart that draws itself (`.fx-tape`, hidden on phones) and shows blurred through the progress card, which is now frosted glass with a yellow-to-green edge. Main buttons get a light sweep every few seconds.
- **Level tiles:** arrive one after another, their drawing draws itself (lines get `pathLength=1`), a soft yellow spotlight follows the mouse, a gentle 3D tilt on computers only, and the selected tile has a slow golden line running round its edge. Progress bars shimmer.
- **Level panel:** the outlined numeral rises in, the timeline rail draws down with the rows, rows get a yellow edge on hover.
- **Carry-on pill (`.fx-dock`):** once the progress card scrolls away, a frosted pill at the bottom (above the phone tab bar) shows your % and the next lesson; it hides at the footer and pushes the back-to-top button up.
- **Lesson pages:** reading progress bar along the very top (`.fx-read`), title reveal, level dots pop in, the big idea card's yellow edge grows, charts build themselves when reached (candles grow in turn, lines draw, levels fade in), drills/quiz/next cards slide up, a glowing marker slides down the "In this lesson" list, right answers pop and wrong ones shake, a solved drill gets a little burst and finishing the quiz throws candle-shaped confetti (`window.BXConfetti`). Passing a level test also throws confetti.
- **Fix in the same pass:** the premium answer style had been covering the green/red answer colours, so a right answer looked blank; `course-fx.css` restores them.

## Site-wide premium layer (Dec 2026)
Boris asked for the whole site to feel more professional and premium, with more animation. It is one extra pair of files on every page, after site-extras: `site-fx.css` and `site-fx.js` (version `site_fx` in `_build/shell.py`'s V dict; hand-written pages like index.html link them directly, so bump `?v=` in every HTML and sw.js when they change). JS adds `html.sfx`; nothing is hidden without JavaScript, and it all switches off for reduced motion.
- **Basics:** smoother font rendering, balanced headings (`text-wrap`), yellow text selection, one consistent focus ring, slim scrollbars, smooth in-page scrolling.
- **Top bar:** frosted glass (the page shows softly through it); a soft grey pill glides under whichever menu link you point at; the BX logo tilts on hover; the dark-mode button spins.
- **Every subpage:** a faint yellow/green glow across the top; the first h1 rises in word by word (the course uses its own version), with the kicker and the next few things fading up after it.
- **Cards** (tool list, Today, templates, homepage tiles, anything ending in `-card`...): lift with a soft shadow, a yellow glow follows the mouse, tool screenshots zoom gently. Below-the-screen cards and headings ease in as you scroll, staggered.
- **Buttons:** lift on hover, press down on click, the yellow button gets a light sweep and a warm glow. Chips press in. Text links draw their underline in.
- **Numbers** in the homepage proof line and `.stat`s count up the first time you see them.
- **Phones:** the bottom tab bar is frosted glass too, and the icon bounces when tapped.
- **Page changes:** with view transitions (Chrome, Safari), the old page fades up and away and the new one rises in, with the top bar and tab bar staying put.

## Clean-up pass (Dec 2026)
- Phones: the top-of-page glow in site-fx.css was wider than the screen, so most pages could wiggle sideways. It now spans exactly the page width.
- Glossary: a broken "What's next?" pick (`clash`, which no longer has a card) threw an error; it now suggests Bull Run, and missing cards fail quietly.
- Journal and prop calculator (the two older pages on tools.css, which don't load style.css): cream background, frosted top bar, normal sans-serif menu, breadcrumb spacing, and no more black buttons or black active tab (yellow, like everywhere else). site-fx.css gives them the missing colour variables.
- Phone footer: the four link groups fold up (tap a heading to open), so pages no longer end in a very long list. Keyboard works too.
- New screenshot of the course for the homepage, tools page and "What's next?" cards (`images/tools/shots/learn.webp`, now ?v=5): it showed the old "42 lessons".

## Bigger polish pass (Dec 2026)
- **Session clock:** soft 20px cards; the big status box has a tinted glow (green open, yellow quiet, red closed) instead of a thick coloured edge; session cards have a coloured dot, a thin top line and a soft pill ("Open" pulses green); clocks sit in one tidy 4-up row (2x2 on phones); the timeline has rounded bars and a dot on the "now" line, and says "No sessions open today" at weekends instead of looking empty. CSS in site-fx.css; the weekend line is in sessions.html.
- **Videos:** a shelf of 9:16 video cards (5 across on computers, 2 on phones) with rounded posters, a lift, a gentle zoom and a play button on hover. Scoped to `.episodes[data-all]`, so other episode lists are untouched.
- **Journal + prop calculator:** tools.css now points their old variable names (--bg, --surface, --line, --soft, --accent...) at the site's own colours, light and dark, so both pages finally have dark mode and match everything else. Yellow primary buttons, softer section cards (thin coloured top line, tinted header), yellow selected chips (they were black). tools.css is ?v=4.
- **Page headings:** About and Vote now have the "Home ›" trail; the journal gets the save-for-later bookmark like the other tools (it has no <main>); site-fx.js lifts the bookmark out while the title animates, so tool pages get the same title reveal as everything else.
- **Screenshots:** fresh pictures of 14 tools in images/tools/shots (?v=5), taken with the top bar hidden, starting at the breadcrumb. Quiz, Bull Run and Candle Clash kept their old ones.
- Course page: the drifting light no longer pokes past the screen edge on phones (course-fx v2).
- Found while doing this: a stray `}` in site-fx.css had been swallowing the rule after the phone footer. Check brace balance after editing it.

## Tool kit (Dec 2026)
- `tool-kit.css` loads **last** on every tool page and gives them one look: same page width and heading position, 46px input boxes with one drop-down arrow, matching choice buttons, cards and result boxes. Change it there, not in each tool. `_build/shell.py` adds it to built pages listed in `TOOL_PAGES`; static tool pages link it just before `</head>`.
- **Risk calculator:** opens on a worked example (marked "Example") until someone types their own prices, and shows a price ladder with the stop, entry and 1R/2R/3R. The money on the ladder uses the rounded size, so it's what the trade would really win or lose. Built-in exchange rates carry a date (`RATES_FROM` in risk.js): when you refresh `PER_USD`, change the date too, so saved copies of old rates are dropped. Refresh the example prices (`PH`, `PHX`) at the same time.
- **One animation per number.** Rolling numbers are owned by site-extras.js (`SEL` list) or site-fx.js, never both. A new value must always cancel the old roll, even when the new value is 0 or "–".

## Course order (Dec 2026)
- 16 levels, 81 lessons, written so someone who knows nothing can start at lesson 1 and go in order: start from zero, read a chart, first (practice) trade, protect your money, stay safe, patterns, indicators, liquidity and structure, the trading day, news, markets, four setups, psychology, putting it together, know your numbers, prop firm evals (optional). **Don't use an idea before the lesson that teaches it.** If a lesson has to mention something from later, say it in plain words instead.
- Level ids stay the same when levels move (test scores are saved under them). The certificate still opens for anyone who passed the original nine tests.
- After changing the number of lessons or levels: course.py, pdf.py (needs BX_FONTS), course.py again, extras.py, quiz.py, search_index.py, then the hand-written counts in index.html and certified.html.
- Every setup lesson uses the same five-line recipe table: Market, Place, Trigger, Stop, Target.
- Figures quoted in lessons: UK fraud reports go to Report Fraud (it replaced Action Fraud in Dec 2025); about 80% of CFD customers lose money (FCA); Topstep's 2025 disclosure, 16.8% of Combines passed and 33.3% of funded traders paid out. Refresh the Topstep ones when it publishes 2026.

## Lesson layout (lesson.css)
- Order (29 Dec 2026): level and progress, title, **the video**, the big idea as plain large text, quiet buttons (60-second version, save), the guess, the lesson, practice, quiz, **Next lesson**, and only then the optional bits, small and folded (`.l-after`: helpful, ask, email, try it, PDF, share).
- The cover counts towards the level's badge ("Lesson 2 of 7", `.l-goal`), never "of 123". Lesson numbers restart in each level everywhere on the course ("Level 2, lesson 1"). The badge comes from passing the level test, so the words say so.
- One yellow step after the quiz: Next lesson, or the level test on the last lesson of a level (`.after-test` makes Next quiet there).
- `bxt-last-lesson` is the lesson someone is part way through (40% read or video played). The homepage button uses it for "Carry on: Lesson 4". New visitors go straight to lesson 1.
- One reading column. Text, charts, boxes, practice and quiz all share the same left and right edge. Nothing in it sets its own max-width.
- One box style. A small coloured dot and label says what kind it is (grey = picture it, red = watch out, green = remember). No side stripes, tints or gradients.
- Yellow is for Next lesson, the progress bar and an explainer's Play button only.
- Labels are sentence case in Plex Sans. No mono capitals.
- Charts are drawn twice (wide, and 420 wide for phones), practice charts included. Both drawings take taps.
- Key words is a `<details>`: open on computers, folded on phones.

## Tools: phones first (Dec 2026)
- About 7 in 10 visits are on phones. Ask the fewest questions, show the answer, then a folded "More options" (prop calculator) or "Add more detail" (journal) with a one-line summary of what's inside. Computers start with it open where there's room.
- A chosen button is outlined in ink on a quiet fill. Not yellow. Yellow is the one main action, "you are here" in navigation, and the highlighter.
- Rows of choices share the width evenly on phones, so no button wraps alone.
- Replay on phones: chart, playback and buy/sell fit on one screen. Drawing tools open from the pencil; market, rules and New chart sit under Settings.
- Tools hand over to the journal through this browser only: the risk calculator adds to `bxt-journal-planned-v1` (waiting for a result), the replay adds finished trades with a stop loss straight to `bxt-journal-v1`.

## Finish (22 Dec 2026): read this first, it overrides older notes above
- `finish.css` loads last on every page and holds the shared shapes. New pages must link it as the last stylesheet (`shell.py` does this for built pages). Change a shared look there, not in a page's own file. When it changes, raise its `?v=` everywhere (and `"finish"` in `shell.py`).
- **Fonts:** Source Serif 4 for headings, IBM Plex Sans for everything else. IBM Plex Mono is gone. `--mono` now points at Plex Sans, and numbers line up with tabular figures.
- **Buttons:** 12px corners everywhere, 600 weight, no border on yellow ones. Chips and filters stay round.
- **Cards:** 16px corners, one light line, one soft shadow (`--lift`). No beige or yellow-tinted feature boxes.
- **Labels:** small sentence case. No spaced capitals on inner pages.
- **Headings:** inner page titles are all the same size and weight.
- **Removed on purpose:** the coloured strip under the top bar, moving glows, glass, light sweeps and spinning borders on the course page. Don't bring them back.
- **Course page:** one yellow button at the top. The quiz invitation is a quiet row.

### Charts you can watch (`chart-play.js`)
- Every lesson chart (not the practice drills) plays itself once when you reach it: candles print one at a time, and each label waits until price gets there, with a short pause so it can be read. Then there's a "Watch again" button. No slider: Boris didn't like seeing the drag line (22 Dec 2026).
- The page always contains the finished chart, so it works without JavaScript and prints whole. With reduced motion nothing plays by itself, but Play still works.
- It reads the drawing that `_build/charts.py` makes, so new charts get it for free. Levels appear after price has touched them once, because nobody knows a level in advance. Entry, stop and target lines are there from the start (`PLAN` in chart-play.js).
- Each level on /learn/ shows one of its charts playing. Pick which in `DEMO` in `_build/course.py`.
- GoatCounter event: `chart-play` (someone pressed Play).

### Times
- Visitors are roughly 41% US and 34% UK (Dec 2026). Pages show the visitor's own time where they can. Anything written as fixed text (emails, Discord posts) gives both: "1:30pm UK / 8:30am New York".

## Course notebook look (23 Dec 2026): overrides the older lesson notes above
Boris found the lessons "all just black text" and asked for highlights, a more distinctive layout and a more premium feel.
- **Highlighter:** one line per part is highlighted (`mark.mk-l`). The phrases are picked by hand in `_build/course_marks.txt` and must match the lesson text exactly. `course.py` stops with an error if one doesn't, so if you edit a sentence, edit its highlight too. Never highlight more than one line per part.
- **Coloured words:** buyer words (buyers, uptrend, higher high, take profit, +3R) are green and seller words (sellers, downtrend, stop loss, -1R) are red, at most three per paragraph. Done by `colour()` in `course.py`. Same meaning as the candles.
- **Level inks:** every level has its own ink (`INK` in `course.py`, `--lv` on the page): its cover, part numbers, labels, steps and its tile on /learn. A new level needs a colour there. No purple, and no bright red (it reads as a warning).
- **Cover:** each lesson opens on a tinted card with the level's drawing and what's inside (minutes, charts, practice).
- **Guess first:** every lesson has one quick two-answer question before the lesson (the `?` line in `course_marks.txt`). No score. Guessing first helps people remember. GoatCounter: `guess-<lesson>`.
- **Your turn:** the first practice question now sits in the middle of the lesson, after part 2 unless `TURN_AFTER` says otherwise. The rest stay before the quick check.
- **Boxes have different jobs, so they look different:** Picture it = level tint and serif italic; Watch out = soft red; Remember = soft green; Example = a list with the answer in bold.
- **Key words** are tap-to-check cards. **Two-column tables** stay tables on phones, and percentages get a small bar.
- Chart titles: 45 characters or fewer, or phones cut them off.
- New lessons (87 in total): trading-styles, recovering-from-losses, confluence, atr-and-volatility, trading-stocks, correlation.
- PDFs use the same highlights.

## Daily streak (23 Dec 2026)
- `window.BXStreak` in site-extras.js. A day counts when someone passes a lesson quiz, finishes a review or finishes a level test (`BXStreak.celebrate(element)` marks the day and shows the card under that element).
- Storage: `bxt-streak-v1` = `{d: {"2026-12-22": 1}}`, the visitor's own local dates. Run, best and rest days are always worked out from that list, never stored, so account.js can join two devices by joining the lists. Lessons finished before the streak existed count.
- Rest days: one to start, another every 5 days learned, 2 at most. A missed day uses one by itself.
- Shown on /learn and /progress (`data-sk`), the homepage welcome back card, and as the Learn tab dot when today isn't done.
- The reminder is a calendar file (.ics) with a daily event for 60 days. Nothing is sent to us.
- Orange (`#e08a2c`) is used for the flame and streak dots only, besides medium-impact news.
- GoatCounter: `streak-day-<n>` (30plus after 30), `streak-reminder`.

## Level badges (23 Dec 2026)
- Passing a level test (80%+) earns a badge. `/certificate` is the shelf ("Badges and certificate"), and the test result has "Share your badge". `window.BXBadge()` in site-extras.js loads share-card.js only when asked; `BXCard.badge` draws the picture on the device.
- Drawings and inks come from course.py (`_build/levels.json`), so a new level gets a badge by itself. Badges are worked out from `bxt-tests-v1`; nothing new is saved. GoatCounter: `badge-open-<n>`, plus share-card.js's own share and download events.
- /sessions: TradingView's news box only loads after "Show the news" (it can set cookies).

## Drawings and the homepage chart (23 Dec 2026)
- Boris found parts of the site too plain but likes the simple look and colours. The tools page and the homepage's three cards now have soft colours and hand-drawn pictures. **Lessons and calculators stay calm**: don't add drawings or tinted cards there.
- Drawings: ink lines over one block of colour printed slightly off. Draw them with straight paths in `ART` in `_build/art.py`; it adds the hand-drawn wobble (same every time) and puts them into tools.html and index.html. A new tool on the tools page needs an entry there. They use `--ink`, so dark mode works by itself. Styles: `art.css`, loaded after finish.css on those two pages only.
- Tools page: four across, groups of two or three get wide tiles so no row has a gap. Phones: two across.
- `hero-chart.js`: a very faint candle chart behind the homepage headline. It moves like a real chart (Boris found plain sideways drifting unrealistic): the newest candle ticks, closes, then the chart steps along. Made-up prices, decoration only. Fainter behind the words, 30 frames a second, stops off screen or in a hidden tab, still for people who turn motion off. Homepage only.
- The same canvas carries on behind the monitor as volume bars (one per candle, standing on the bottom of `#bx-desk`), which grow the first time you scroll to them. Stats beside the monitor were tried and dropped: too crowded, and the lesson and member counts are already on the page.
- Links to script.js come in two forms (`/script.js` and `script.js`). Change both when raising the version.

## Notebooks (23 Dec 2026)
- Boris loves the doodly, cartoon look, but **the course has to read as a course first**: he couldn't tell what each level was for in a mock-up of book spines. So every cover says, in words, the level number, the title, what you'll be able to do, lessons, minutes and progress. Never swap those for pictures.
- /learn/: four shelves of five notebooks (`stages` in `data/course.json`, `GOAL` in `_build/course.py`). A cover fills with colour from the bottom as lessons get done (`--p`, set in learn.js) and gets a star when they're all done. Picking one opens the notebook below: lessons as a tick list, the level test, then the sample chart. Coloured tabs jump between levels on wide screens. Phones swipe along each shelf.
- /certificate: badges look like stickers on a notebook page. /links: website, Discord and email only, with his BX logo at the top (he said no to a bull mascot there).
- Styles are in `notebook.css` (only on /learn/ and /certificate). Lesson pages stay plain.

## Doodles across the site (23 Dec 2026)
- Asked for by Boris after the course notebooks. The rule that keeps it tidy: **an ink outline means "this opens something"** (tool tiles, homepage cards, "What's next?", bio page, notebooks). Information cards keep the soft style, and calculators, charts, tables, forms and lesson text stay clean.
- Every page listed in `P` in site-extras.js gets one drawing beside its title. `_build/art.py` writes them to `images/art/`; raise `V` there when they change. The script checks for overlap: it shrinks the drawing, moves it outside a narrow page, or hides it. On phones it sits in the top corner and never pushes a tool down. Lessons, Bull Run and the replay have none.
- Course covers show progress three ways: a tick box per lesson, the words ("2 of 8 done", "Not started"), and the colour rising up the cover. Each shelf shows its own total.

## The homepage's first screen (23 Dec 2026)
- It shares the ink of the cards below, lightly: a marker stroke behind "any market" (`images/art/marker.svg`), ink outlines on the buttons, Welcome back tiles and Bull Run card, one drawing (the Bull Run mountain), and faint pen-outlined candles in `hero-chart.js`.
- Tried and dropped: four drawings floating at the sides, a handwritten "start here" with an arrow, drawings and colours on every tile. Boris asked if it was too much and looked AI-made, and it did. **Every drawing must stand for something you can open; none just to fill space.** The small capitals line above the headline went too, as it repeated the headline.

## Cheat sheets (23 Dec 2026)
- Five sheets: the basics (its words live in cheatsheet.html), candlestick patterns, chart patterns, smart money and order types (all in `_build/cheatsheets.py`). Four more were added on 24 Dec 2026 because Boris asked: indicators, four setups, news and volume profile. /cheatsheet groups all nine by course stage (`GROUPS`). Order types were checked against the SEC and CME; smart money has no official source, so it follows lessons 38 to 43 and the inversion, SMT and AMD lessons. Risk and sessions sheets were dropped because the basics already covers them (Boris spotted it). Templates stay on /templates.
- `BX_FONTS=… python3 _build/cheatsheets.py` makes the one-page landscape PDFs and previews in /cheatsheets, both pattern pages and the cards on /cheatsheet. It stops with an error if anything spills out of its box or onto a second page. Run it after changing the basics too. Raise `?v=` on cheatsheets.css when it changes.
- Up and down versions of a pattern sit side by side. Every chart pattern says when it counts and when it's wrong, and both sheets say plainly that patterns fail often. Keep that.

## Menus under the top bar (23 Dec 2026)
- Four menus on computers, all with the ink outline: Free course (four stage cards with five levels each; a ring round the number fills as you go, a tick when done, yellow for the level you're on), Cheat sheets (nine cards), News (the live list stays clean, with three cards beside it) and Tools (the nine most used). Phones keep the plain menu.
- Cards come from `tile()` in site-extras.js: link, drawing key, colour, name, one short line. Drawings load the first time a menu opens. The stages are in `STAGE` there and match `stages` in `data/course.json`. Mini notebooks were tried in this menu and Boris wanted something else: notebooks stay on the course page. A new cheat sheet needs a line in `SH`.
- No menus for Bull Run or Discord: each is one thing, so the link goes straight there.

## Deeper tools (23 Dec 2026)
- Boris wanted the tools to be genuinely useful, not space fillers. Each one answers one question, loudest number first, simple inputs unchanged. Shared styles: `pro.css` (`.px`).
- **Eval tracker** (`tracker-pro.js`, loaded before script.js): firm presets, static / end-of-day / intraday drawdown, "you can lose this much today", best day limit, day table. `BXEval.compute()` holds the rules. The firm numbers for the tracker, simulator and prop calculator all live in `firms.js` (checked 25 Dec 2026). Bump its `v` when rules change so saved visitors get the new ones, and update `_build/propfirms.py` too. `old: true` keeps a plan that is no longer sold, tracker only.
- **Journal** (`journal-pro.js`): what's costing you and what's working (groups of 5+), "Leave out" what-if, likely range for the average, spread of results.
- **Backtester** (`backtester-pro.js`): four trust checks (100+ trades, both halves, 70% of nearby settings, 95% of 2,000 random redraws) and a CSV download. A losing strategy can never pass the nearby settings check.
- **Risk calculator** (`risk-pro.js`, also on the five market pages): exit plan in parts, costs, losing streaks. Saved in this browser as `bxt-risk-tp-v1`.
- **Look** (same day): Boris wanted these premium and in the site's style. Each tool gets **one** main card like a Tools tile (ink outline, soft tint, colour printed off-register, highlighter on the one answer) plus one drawing from `pro-ink.js` that shows the visitor's own numbers: a dial for drawdown left, a leaking bucket, a rubber stamp score, and the exit plan as a price path. Never a drawing that shows nothing. Inputs and everything below stay in the calm soft style, so the ink outline here means "this is your answer".

## Find a lesson (23 Dec 2026)
- Search box on /learn/ above the notebooks (`lesson-find.js`, styles at the end of notebook.css). Reads `data/lesson-search.json`, which `_build/course.py` writes from titles, ideas, headings and key words. Raise `data-v` on `#lf` when lessons change.
- Trader shorthand (FVG, OB, BOS, SL...) lives in `ALIAS`; add new ones there. Typos are only tried when nothing matches exactly. `/learn/?find=order+blocks` links straight to results.

## Find your level (23 Dec 2026)
- /learn/find-your-level, linked under the course intro. Questions in `_build/level_check.json` (two per level, first answer is the right one, charts drawn by `level-check.js`); `_build/course.py` builds the page and checks each question belongs to its level.
- One right answer passes a level, a wrong one gets a second question. Missing both ends it there; missing both of the first two means Level 1. Two levels that needed a second go also end it, at the first of them.
- Saved as `bxt-find-level-v1` in this browser: the course page then points its start button and the right notebook at the result. It never ticks lessons off. GoatCounter: `level-check-start` and `level-check-<n>`, which show where people land.

## Stages (24 Dec 2026): overrides older notes about course order
- 117 lessons, 20 levels, four stages of five levels: **Beginner** (1-5), **Intermediate** (6-10), **Advanced** (11-15), **Trading for real** (16-20). Boris asked for groups like BabyPips. They live in `stages` in `data/course.json`; `course.py` stops if stages and levels don't match.
- The four cards at the top of /learn/ jump to their shelf and fill with colour as lessons get done (learn.js). The word next to a level is always its stage: "Beginner · Level 3".
- New levels: The bigger picture, Volume profile and order flow, Advanced smart money. Anyone who had passed everything else keeps their certificate (certificate.js).
- `charts.py` can draw a volume profile (`"profile"`, worked out from the candles) and an order book (`"type": "book"`).
- Lessons mention "Level N" in two places (pick-one-setup and paper-trade-it). Check them if levels move.
- Level numbers are in the PDF file names, so old ones must be deleted when levels move.

## Zero to first trade (24 Dec 2026)
- 11 new lessons so a complete beginner can get to a first practice trade: Level 1 and 2 got two each, Level 3 got seven. Level 3 now runs: pips, order types, practice account, order ticket, size, a simple plan, the trade, while it's open, afterwards, the next 20.
- Level 3 uses one trade the whole way through: £1,500 account, 1% risk (£15), buy at 101, stop 98, target 107, 5 units. Change one number and you have to change them all.
- `charts.py` can draw an order ticket (`"type": "ticket"`).
- The animated chart under each level's lessons on /learn/ was removed (Boris didn't think it was needed). Charts inside lessons still play.
- The TradingView steps in open-a-practice-account were checked on 24 Dec 2026. Check them again if their menus change.

## Discount wording (26 Dec 2026)
- Percentages appear only on `/deals`, always with the date they were checked. Everywhere else say "money off" and link to `/deals`. Don't say "max discount": other codes may be bigger.
- To update: put BXTRADES in at each firm's checkout, edit `data/deals.json` and its date, run `python3 _build/deals.py`. The page warns visitors by itself once the date is over 14 days old.
- Always labelled "Ad".

## Lesson videos (24 Dec 2026)
- A lesson gets a video with `"clip": {"src", "poster", "len"}` in data/course.json. Files live in /clips (720p, under about 5 MB). It sits after the guess box, loads only when tapped, and the service worker must never cache .mp4.
- Style Boris approved: clean cards on cream, real trade charts, big text, soft piano, logo end card. No doodle people. Scripts are in `_build/video` (page.html draws it, film.py films it, voice3.py records the free Pocket TTS "bria" voice, mix.py adds music). Check every take by turning it back into text: these voices sometimes skip words.
- GoatCounter: clip-play-<lesson> and clip-end-<lesson>.
- Level 1 has all 7. To make another: add the script to `_build/video/scripts.py`, record with rec.py (checks every line), draw it in `scenes/<lesson>.js` using the pieces in lib.html, look at `make.py <lesson> still`, then `make.py <lesson> film`.

## Calmer homepage top (24 Dec 2026): overrides older notes about the hero and the 3D desk
- Order: headline, one short line, the free course (big card, the only yellow button), Discord count, last-session recap strip (`#ah-recap`, from data/recap.json).
- The 3D monitor was removed: it repeated the menu, pushed "Start here" down and showed a made-up price. `desk-hero.js`, `desk-hero.css` and the still pictures are kept in the repo but nothing loads them.
- The faint candles fade out behind the words on computers and are off on phones.

## Trade review on /replay (24 Dec 2026)
- After a replay trade closes, a card scores **how it was taken**, never whether it won. Rules and points are in `engine/review.js` (stop 30, size 20, room for the stop 15, reward 15, timing 10, patience 10). One real mistake caps the score at 70. Tests: `node --test engine/test/*.test.js`.
- It only reads candles already on screen, so it can't give away what comes next. Keep that.
- "Try this trade again" uses `rewindToEntry()` in the engine. Second tries never go to the journal, because the visitor has seen the future. Trades undone by a retry can still be saved.
- The page part is `replay-review.js` and `replay-review.css`. GoatCounter: `replay-review` (first review of a visit), `replay-review-open`, `replay-retry`.

## Question on the bio page (24 Dec 2026)
- /links order (26 Dec 2026): course card with one full-width button straight to lesson 1, Discord, then the question. The question used to sit on top and pushed the course button off the first screen.
- `links-q.js` on /links: one made-up chart, three stops, then the reason and a lesson. GoatCounter: `links-q-a`, `-b`, `-c` and `links-q-lesson`. Compare `links-website` plus `links-q-lesson` with the week before (12 taps from 343 visits), and make sure `links-discord` (296) hasn't dropped.
- The button after an answer (30 Dec 2026) matches the answer they picked, shows the lesson's video still and opens `/learn/stop-loss-placement#watch`. Before the change, 4 of 27 answers led to a tap (24 to 30 Dec 2026).

## More cheat sheets (24 Dec 2026)
- Twelve sheets. The new group "Trading for real" has futures contracts (figures checked against CME specs on 24 Dec 2026), prop firm evals and in the moment (what to do when a trade goes wrong).

## Homepage top, one card (25 Dec 2026)
- Only the free course card sits under the headline. The small cheat sheets and Bull Run cards were removed, because the big cards just below repeat them.

## Level 2 videos (25 Dec 2026)
- All eight Level 2 lessons have a video: bulls push up, bears push down, one simple comparison, a quiz with a 3-second countdown, then "The bottom line". Sources in `_build/video/level2`.
- Level 3 has a video for all ten lessons too. Sources in `_build/video/level3`.
- Every one of the 121 lessons now has a video. Levels 4 to 20 are in `_build/video/level4-20`.
- Every lesson ends with the `.l-edu` line ("Education only, not financial advice"), between the quiz and Up next. Boris asked for it, so keep it. Keep the BXTRADES affiliate code out of lessons.

## Gap lessons (25 Dec 2026)
- 121 lessons now. New: going-short (Level 4), ways-to-trade and uk-tax-basics (Level 5), how-futures-contracts-work (Level 12). Extra sections: "Make sure your exits are linked" in the-order-ticket, "Clock changes and holidays" in trading-sessions.
- Check once a year: the UK tax allowance (£3,000 for 2026 to 2027, GOV.UK, each April), the 2027 clock change and US holiday dates in trading-sessions (each December), and the example roll dates in how-futures-contracts-work.

## Tools round 2 (25 Dec 2026)
- **Pass simulator, prop calculator and plan builder** now use the ink card (`.px-hero` in pro.css) with the answer first, like the risk calculator and tracker.
- Pass simulator: dial, best risk, "What would help you most?", price per attempt, and journal numbers (only shows with 5+ journal trades). It also says when small risk only looks bad because of the days limit. Accepts `/simulator#firm=topstep&size=50000&risk=200`.
- Prop calculator: six markets (`MK`), big + micro mix, losing-run table. New visitors start at 10% of the drawdown, not 1% of the balance, because 1% of a 50K is a quarter of a $2,000 drawdown.
- Plan builder: starters come from the four Level 10 setups, `plan.css` holds its styles, and "Before I trade" saves to `bxt-plan-day-v1` and resets each day.
- 15 cheat sheets. A new one needs: `SHEETS` + `GROUPS` in cheatsheets.py, a drawing in art.py, then the menu, titles, next links and art map in site-extras.js, search_index.py, sw.js and sitemap.xml.

## The tool desk (25 Dec 2026): read this for anything about how tools look
- Boris found the tools "very plain and just one big white box". Every tool now has its own colour and a desk layout. It replaces the older "calculators stay calm" notes above.
- `desk.js` (last script on the page) moves what each tool has already built into a **colour band with binder tabs**, **controls on a tinted panel** and **answers on ink-outlined cards**. Colours, tabs and what goes where are in `T` at the top. `desk.css` (last stylesheet) holds the look; `--dk` is the tool's colour.
- Colours: journal green, risk (and the five market calculators) amber, tracker teal, plan rose, simulator blue, prop calculator brick, backtester olive, session clock navy, replay slate.
- No long scroll: a second question gets a tab, not another box underneath. `#tab-name` in the address opens that tab, and so does a link to anything inside it. Charts redraw on `resize`, which the tabs fire.
- Journal: Long/Short are candle buttons (green, red), results run red to green, and `journal-live.js` draws the running total beside the form. Plan: one step at a time (`STEPS` in plan.js) with the finished plan beside it.
- A chosen button is filled with the tool's colour. Yellow stays for the one main action.

## Real days, and list-style cheat sheets (25 Dec 2026)
- `/learn/real-days` is built by `_build/realdays.py` (days, questions, answers) and played by `real-days.js`. Every number in the text has an `assert` against the candles, so keep adding those when you add a day. It isn't one of the 123 lessons, so `course.py` leaves it alone. Progress: `bxt-realdays-v1`.
- 18 cheat sheets. Win rate, slang and UK are one table or list, so they carry their own `body` in SHEETS instead of twelve drawn `rows`. **Refresh the UK sheet's tax figures and "checked" date every April.**
- PDFs need the real fonts: `BX_FONTS` must point at fontsource packages laid out as `<name>/package/files`.

## Cheat sheet pack (25 Dec 2026)
- `pack()` in `_build/cheatsheets.py` joins all the sheets into `cheatsheets/bxtrades-cheat-sheet-pack.pdf` with a clickable cover. Every sheet stays free on its own; the pack is the thank-you for joining the Sunday email. After changing or adding a sheet, rebuild it, raise `PACK ?v=` and `N` in `nl.js`.
- `data-nl="sheets"` or `data-nl="sheet-..."` shows the pack version of the sign-up box. Anywhere else it's the normal one with the pack mentioned. The download appears as soon as the sign-up is saved, and stays for people already on the list.

## Course page order (26 Dec 2026)
- Levels come first: short header with one button, "Pick a level" with search beside it, the four stages as tabs (one shelf at a time), then the open level's lessons. Boris felt there was too much to scroll past before the course.
- Streak, learning path, Real days, mastery, playgrounds and certificate live under the lessons in `.c-more`. Don't add anything between the header and the levels.

## Menu button (26 Dec 2026)
- Boris couldn't reach some pages from the top bar, so there is a "Menu" button at the far right that lists every page, in six groups. The same list sits under the big links in the phone menu. It opens on click only, not on hover.
- The list is `ALL` in site-extras.js. Every new page goes there and in the footer.

## Top bar popups and the deals code (26 Dec 2026)
- Cheat sheets: four short groups with small drawings, about 310px tall. Boris found the wall of 18 cards too much. A new sheet goes in `SH` and in one group in `SHG` (site-extras.js).
- Bull Run has its own popup (Daily Charge, Blitz, Bulls vs Bears, Stampede). `/bullrun?play=daily|blitz|bvb|stampede` opens a mode directly.
- `/deals`: the code is the biggest thing on the page, on a yellow panel, and repeated on each deal. This is the one place a big yellow panel is allowed.
- Home: the code sits in one slim yellow strip (`.hd`) under the Discord card, replacing the old ad sentence. Boris asked for the home page not to be cluttered, so no second mention of the code there.

## Tools round 3 (26 Dec 2026)
- **Import trades** (`import.js`, journal and eval tracker): reads CSV, .xlsx and MetaTrader HTML in the browser. Columns are found by name (`NAMES`), so add a new broker's heading there. Files that only list buys and sells are paired into trades using `PV` (dollars per point). If nothing matches, the visitor picks the columns. Each imported trade keeps an `imp` key so the same file can't be added twice. Pages expose `window.BXJournal` / `window.BXTracker` (`all`, `add`, `remove`). Load it before desk.js. GoatCounter events: `import-journal`, `import-tracker`.
- **Chance of passing from here** (`BXEval.odds` in tracker-pro.js, Your progress tab): replays the visitor's own trades from today's balance with the same rules as `compute()`. Needs 10 trades with 3 wins and 3 losses. Never shows 0% or 100%.
- **Stop as a distance** (risk.js, also on the five market pages): "Use distance" takes pips or points instead of two prices.
- Tests: `node --test engine/test/*.test.js`.

## Usage-led fixes (26 Dec 2026)
- Quiz explanations: every quiz question in levels 1 to 5 has `"e"` in data/course.json, shown under the answer whether it was right or wrong, and again on /review. Add `e` to levels 6 to 20 next.
- Bull Run: the end screen lists what you missed with the reason, and "Retry" replays only those (never on the leaderboard). Event: `br-retry-start`. With fewer than 3 players today, the board shows each player's best run of the last 7 days. 14 of 18 players had only played once, so watch whether that changes.
- News calendar: 2027 dates for CPI, jobs report, PPI, JOLTS (bls.gov/schedule/2027), GDP and PCE (bea.gov/news/schedule/next-year), added 26 Dec 2026. seo.py builds week pages five weeks ahead.
- Discord bot: /start, /explain (suggests words as you type) and /prop (reads data/prop-firms.json, written by propfirms.py).

## Tools round 4: gaps competitors charge for (26 Dec 2026)
- Looked at Edgeful, TradingStats, NQ Stats, Steady Turtle, TradeZella, Tradervue, TraderSync, LuxAlgo Prop Firm Sim, BabyPips. Take ideas, never their words, code, numbers or look.
- **Nasdaq odds** (`/odds`; `_build/odds.py` writes `data/odds.json` and the page, `odds.js`, `odds.css`). Guess first, then the count, the likely range (Wilson 95%) and a "So what?". Run `python3 _build/odds.py` whenever data/nq is topped up. The two 9:30 questions only have about 3 months of 5-minute candles, and the page says so. Events: `odds-<question>`.
- **Journal exits** (`exits()` in journal-pro.js): trades can hold `mfe` and `mae` in R ("Best / Worst it got to"). 8+ trades show what a fixed target or tighter stop would have made. The replay simulator fills them in.
- **Pass simulator:** best day rule (`cons`), and a Getting paid tab: chance of a first payout, and the average result of one attempt. Firm figures (`cons`, `fdd`, `split`, `fee`, `act`, `monthly`) live in firms.js and must match `_build/propfirms.py`.

## Rest of the site (26 Dec 2026)
- **Prop firm guides:** `/topstep-rules` and five more, one per firm. Text and layout in `_build/firmguides.py`, facts only in `_build/propfirms.py`, odds from the pass simulator's own code (`node _build/firm_odds.mjs` first, then `python3 _build/propfirms.py`). When a rule changes: propfirms.py, firms.js, then run both.
- **`data/course-menu.json`** (27 KB) is for menus and /today. Never fetch course.json (1 MB) in the browser.
- `shell.py` `fit()` trims Google descriptions to a full sentence under 160 characters. Titles: aim for 65 or fewer.
- The builders for /risk, the market calculators and /backtester now include pro.css, pro-ink and the -pro scripts. They used to drop them. Compare script lists before committing a rebuild.

## Tools round 5 (27 Dec 2026)

- **Several eval accounts** (`tracker-accounts.js`, `.ta-*` in pro.css): the open account stays in `bxt-eval-tracker-v1` with an `acc` id, and `bxt-eval-accounts-v1` keeps a copy of every account plus fees and payouts. Nothing is written until a second account or a payment is added. `merge()` in account.js never mixes trades from two different accounts; deleted ids go in `gone`.
- **Session clock:** "When it moves" reads `data/nq-hours.json`, made by `_build/nq_hours.py` from the 5-minute candles. Run it after those are updated. Reminders repeat on weekdays in the market's own time zone.
- **Replay:** Go to London or New York open stops one candle before it. With nothing traded, it opens another chart that has one.
- **Round clock** (`dial()` in sessions.html, `.dl-*` in desk.css): 24 hours, midnight at the top, one ring per session, spikes for how far NQ usually moves. A session with nothing today shows its next one faintly.
- **All accounts and fees:** one coloured card per account (`INKS` by firm), a track from fail level to target, a running total line and a statement by month.

## Bull Run artwork (27 Dec 2026)

- `bullrun-art.js` (`window.BRArt`, loaded before bullrun.js) draws everything as SVG: `bull(coat)`, `bear()`, `scene()` (layered mountains, `data-d` = how fast a layer slides as you climb), `meadow()` (lobby), `icon()`, `mark()` (how an answer went), `crest()` (finish badge). Colours are the `--ra1` to `--fn` variables at the end of bullrun.css, with a night set.
- Interface text has no emoji. They stay only in shared results, the live-room messages (`EMO`, matched by `BRArt.grid`) and chat emotes. Icons are HTML, so never put one through `textContent` or `esc()`.
- Panels are solid cream cards, not dark glass. On phones, the wrong options you didn't pick disappear after an answer so nothing is cut off.

## Bull Run in 3D (27 Dec 2026)
- `/bullrun-3d.js` (three.js, about 170 KB zipped) loads after the page. It hides the drawn world and draws a real 3D one that follows
  the same page elements every frame, so the game code, labels and hit areas are untouched. Source and build: `_build/objects/README.md`.
- It is skipped with data saver, on 2g, without WebGL2 and with `?3d=0`; `?3d=1` forces it. If frames are slow it lowers its resolution,
  then hands back to the drawn world. So `bullrun-art.js` must keep working on its own: test both.
- The home cards use `duel`, `stampede`, `blitz` and `bullrun` from images/obj. Small bulls in lists and chat stay drawn (each has a coat colour).

## Share pictures (27 Dec 2026)
What Discord, WhatsApp and TikTok show for a link. `python3 _build/og.py` draws all of them into `images/og` and sets every page's tag;
`pick()` decides which page gets which. White paper with a doodle for reading pages, the tool's own band colour for tools, the 3D world for
Bull Run. Short title with a gold pen stroke, one line, the address. No fake buttons, no emoji. Raise `V` when a picture changes.

## Keeping it fast (27 Dec 2026, Boris found the game and site laggy)
- No `backdrop-filter` on bars that stay on screen, no CSS mask over anything that moves, no animated `background-position` on big areas.
  Slide ready-painted layers with `transform` instead. No looping animation inside a full-screen SVG.
- Bull Run 3D: matt surfaces are Lambert (no reflections), at most 2.3M pixels, half the frames when nothing moves. It checks its speed every
  second, lowers sharpness step by step, then hands back to the drawn world and stays off for a week (`bxt-3d-level` in localStorage).
  No graphics card in use = the 3D file isn't even downloaded.
- A flex child with `overflow:hidden` shrinks instead of scrolling: give it `flex:none` (that's what cut off the end screen).

## BX Terminal (30 Dec 2026)
- `/terminal` is one self-contained dark page (styles and script inside `terminal.html`). It does NOT load the shared styles or site-extras.js on purpose: Boris asked for a cinematic, assistant-style look. Colours (changed 30 Dec 2026, Boris wanted them closer to the brand): white top bar, deep green stage, ivory below, gold for actions, the logo's red and green.
- Each section looks different on purpose, shaped by its job: News = tear-off calendar pages on pale green, Nasdaq = a tile in the day's red or green, Accounts = tanks that drain, Trades to finish = paper tickets on gold, Best hours = heat tiles, Results = a line on chart paper, Learning = a course book with week stamps, Plan = a ruled index card. A new section needs its own idea, not a copy of these.
- It reads the journal (`bxt-journal-v1`, strategies in `bxt-journal-tests-v1`), the eval tracker (`bxt-eval-tracker-v1`, `bxt-eval-accounts-v1`, maths from `BXEval.compute`), `/data/us-calendar.json` and `/data/recap.json`. With no trades or accounts it shows marked examples. The only thing it writes is a trade's strategy.
- Every section is a titled panel with one plain line under it and a link to the full tool, and is listed in the sticky section menu (`#jump`). Boris asked for the sections to be clear, so keep that for anything new.
- BX answers from `RULES` (word matching, no AI) and never calls trades. If the journal's or tracker's saved shape changes, or `firms.js`/`tracker-pro.js` get a new `?v=`, update this page too. Market holidays are in `NYX` and `LDX`: add next year's each December.
- Learning reads `bxt-streak-v1`, `bxt-course-v1`, `bxt-last-lesson` and `/data/lessons.json`, with the streak rules copied from site-extras.js (change both together). Plan reads `bxt-plan-v1` and only shows it: Boris said no to a pre-trade check tool, so don't add ticks here. Course XP and Bull Run stay on /progress.
- "Update my accounts" on /terminal reads a file with `import.js` (`window.BXImport`), splits it if it has an account column, and saves to `bxt-eval-tracker-v1` (the open account), `bxt-eval-accounts-v1` (all of them) and, if ticked, `bxt-journal-v1`. Same trade shapes and `imp` keys as the tracker and journal imports, so nothing is added twice. No trading passwords, ever: Boris's site should never ask for one.

### Terminal: day, week, reminders and MT5 (30 Dec 2026)
- **End of day** saves to `bxt-days-v1` (`{d: {date: {plan, feel, learnt, at}}}`, synced by account.js). Before 4am counts as the day before.
- **Your week** leaves out backtests, because their dates are in the past. The advice picks the first rule that fits in `advice()`: too many trades, trades straight after a loss, a tagged mistake, a broken plan. The share picture shows R only, never money.
- **Reminders** (`bxt-remind-v1`) only work while the page is open.
- **MT5**: `mt5/BXTerminalSync.mq5` sends finished trades to `mt5_push` in Supabase (`_build/mt5.sql`, run once), and the page collects them every minute. It has no order code: keep it that way. The key is only stored as a hash. If the same trade comes from a file and from MT5, `fresh()` matches them by market, side, result and date.
- **Sign in on /terminal**: the page loads `account.js` itself and has `.topbar .bar` for its button. `window.BXSynced` redraws the page when newer progress arrives, instead of reloading.
- **Sections** (`bxt-view-v1`): `SEC` lists them, `SETS` holds the first-visit choices (learning, practising, prop, everything). A new section needs an entry in `SEC`, a `data-t` tab for phones and a link in `#jump`.
- **Phones** (600px and under) show one tab at a time: Today, Market, Trades, Learn. Keep each tab short.

## Trading simulator, pass simulator and consistency calculator (31 Dec 2026)
- **/replay is now "Trading simulator"** because people search for that, not "replay". Candles come from `replay-data.js`: NQ from `data/nq` (up to 1,100 candles a chart, starting at a London or New York open), Bitcoin, Ether and gold (PAXG) fetched live from Binance's public feed, or the visitor's own CSV (read in the browser, kept in IndexedDB `bxt-replay`).
- Don't add ES or other exchange data scraped from Yahoo: it isn't ours to republish. The own-data button covers those markets.
- **Evaluations carry on** between charts and visits: `bxt-replay-eval-v1` (`open` by rules key, `past` last 20). A new chart is the next trading day. An open trade is closed, or saved at its current price, so losses can't be dodged. Rewinds are counted, and a finished attempt can't be rewound.
- Firm rules come from `firms.js` (`cons`, `min`, `fdd`, `split`, `act` are new). The engine's `consistency` and `carry` rules are tested in `engine/test/eval.test.js`; file reading in `engine/test/data.test.js`.
- **/simulator** counts the best-day rule and minimum days, and plays the funded account up to a first payout. After changing `simulate()` run `node _build/firm_odds.mjs`; the guide pages must still agree.
- **/consistency-rule-calculator** is built by `_build/consistency.py`.
- **Workspace (31 Dec 2026):** /replay is now laid out like a trading platform: `replay.css` owns everything inside `.sim` (the page no longer uses `.wrap`/`.panel`, so the shared tool styles stay out). Market search (`#mk`), indicators (`engine/indicators.js`, tested), session shading, volume, full screen, and lines you can drag (`onLine` in `engine/chart.js`). Don't put a `<footer>` or an `<h1>` inside `.sim` or its dialogs: site-extras.js attaches things to the first one it finds.
- More markets go in `ONLINE` in `replay-data.js` plus a profile in `engine/instruments.js`. FXCM's free candle files are personal use only, so they aren't used.

## BX Live (test version, 31 Dec 2026)
- `/live-test-host` is the stream screen, `/live-test?r=CODE` is what viewers open. Both are noindex and not linked, in the sitemap or in site search. Shared code and the message format are explained at the top of `live.js`; styles are in `live.css` (always light and green, no dark mode, so the stream looks the same every time).
- Nothing is stored in the database: it uses Supabase Realtime broadcasts. The free plan allows 200 phones at once and 100 messages a second.
- Phones send numbers for names, never text, so nobody can put words on the stream. The rest of the chart is sent only after voting closes.
- Before a public launch: only Boris should be able to host (today anyone with the code could send fake game messages to phones), drop the code from the address, add a line to the privacy page, then link it.
