# The planner file (`my-planner.js`)

`index.html` loads `my-planner.js` if it exists, otherwise the demo (`planner.demo.js`). Both files set one object:

```js
window.PLANNER = {
  name: "Sam",
  // ...everything below
};
```

It is plain JavaScript, so text goes in "double quotes", lists go in [square brackets], and every item except the last is followed by a comma. Leave out anything you don't need: every field has a sensible default.

Your ticks, notes and numbers are **not** stored here. They live in the browser (localStorage) and can be saved with Settings > Download backup. So you can rewrite `my-planner.js` at any time without losing tracking, as long as goal titles and habit names stay the same (their ids are made from them, or you can set `id` yourself).

## Top level

| Field | Type | Notes |
|---|---|---|
| `name` | text | First name, used in the greeting. |
| `year` | number | Optional. If missing: next year from October to December, otherwise this year. |
| `theme` | `"meadow"`, `"blush"` or `"summit"` | Meadow: soft illustrated hills. Blush: paper notebook on pink fabric. Summit: mountains, navy and pine. |
| `custom_colors` | true/false | Turns on `themes/custom.css` (see Themes below). |
| `word_of_the_year` | text | One word. |
| `intro` | text | A short line, e.g. `"Calm, strong, free."` Shown on the vision board. |
| `look_back` | object | Last year: `word`, `line`, `best` (list), `learned` (list), `stop` (text). This is the first draft of the Look back letter; the user can edit every line in the app afterwards. |
| `areas` | list | Life areas: `{ name, color, icon, score }`. `score` (1 to 10) is the starting life-wheel rating. |
| `goals` | list | See Goals. |
| `habits` | list | See Habits. |
| `week` | object | `busy_days` (e.g. `["mon", "wed"]`), `note`, `blocks`: `{ day: "mon", start: "09:00", end: "17:30", title, color }`. |
| `vision` | list | `{ caption, art }` or `{ caption, image: "vision/beach.jpg" }`. |
| `journal_prompts` | list of text | One is shown each day, in order. The Journal also has a shuffle button that mixes in a dozen built-in prompts. |
| `sunday_review` | list of text | Questions for the Sunday reset, asked one at a time. Three to five short questions work best. |
| `dates` | list | `{ date: "03-14", title, kind }`. `"MM-DD"` repeats every year, `"YYYY-MM-DD"` happens once. `kind`: `birthday`, `anniversary` or `event`. Dates in the next 60 days show on Today. |
| `modules` | object | Which optional parts are on. See Modules. |

**Colours** (for areas, goals, habits, week blocks): `blue`, `pink`, `lilac`, `sage`, `sand`, `peach`. Each theme draws them in its own palette.

**Icons**: `sun`, `moon`, `heart`, `walk`, `shoe`, `dumbbell`, `lotus`, `drop`, `book`, `pen`, `sleep`, `apple`, `cup`, `phone`, `music`, `brush`, `camera`, `globe`, `code`, `people`, `home`, `jar`, `plane`, `sprout`, `leaf`, `flower`, `star`, `spark`, `clock`, `pin`, `calendar`, `goals`.

**Vision art** (built-in drawings): `sea`, `mountains`, `city`, `garden`, `books`, `path`, `home`, `flight`, `plant`, `moon`, `cafe`, `run`, `desert`, `snow`. For a real photo, put it in the `vision/` folder and use `image: "vision/name.jpg"`. People can also add their own photos, drawings and captions on the vision board itself and drag them into any order; those stay in the browser.

## Goals

```js
{
  title: "Run a 10K race",
  area: "Health",               // matches an area name
  color: "sage",
  why: "To feel strong again.",
  target: { value: 12, unit: "books" },   // optional: adds a + / - counter
  quarters: {
    Q1: ["Run three times a week for four weeks", "Run 3K without stopping"],
    Q2: ["Run 5K comfortably", "Sign up for an autumn 10K"],
    Q3: ["Run 8K"],
    Q4: ["Race day"]
  },
  first_step: "Lay out your running shoes on Sunday night."
}
```

Two or three milestones a quarter is the sweet spot. Progress is the share of milestones ticked (averaged with the counter when there is a target).

Goals can also be added, edited and deleted in the app (Goals > Add a goal, or Edit on a goal). Those changes are saved in the browser on top of this file, so a goal you edit in the app keeps your edits even if `my-planner.js` changes. Ticks stay attached to a milestone's text when you reorder or rename others.

## Habits

```js
{ name: "Read 20 pages", icon: "book", color: "lilac", target: { per: "day", times: 1 } }
{ name: "Run", icon: "shoe", color: "peach", target: { per: "week", times: 3 } }
```

Up to about eight habits look best. Each one done today plants a flower in the Meadow hero, lights a lantern on the Summit trail, or gets ticked in the Blush notebook.

The Habits page can also add, rename, recolour, reorder and delete habits from the app itself (Add a habit, tap a habit's name, or Arrange). Those edits are saved in the browser and win over this list; a habit you add here later still appears. Each habit gets a full-year heatmap, its current and best streak, and badges at 3, 7, 14, 21, 30, 50, 75, 100 days and more (2, 4, 8, 12... weeks for weekly habits).

## Modules

Switch a module on with `true` (or an object with its settings) and off with `false` or by leaving it out. The sidebar only shows what is on.

| Module | Default | Settings |
|---|---|---|
| `water` | on | `{ glasses: 8 }` |
| `mood` | on | |
| `journal` | on | |
| `sunday_review` | on | |
| `look_back` | off | Content comes from top-level `look_back`. |
| `life_wheel` | off | Uses `areas`; `score` is the starting rating. Areas can also be renamed, added or removed in the app, and rated at the start and at the end of each quarter (drag a petal or use the sliders). |
| `travel` | off | `{ dreams: [text], trips: [{ place, art, start, end, budget, packing, plan: [text, one per day], memory }] }`. `art`: any vision art name (best: `sea`, `mountains`, `city`, `desert`, `snow`, `path`, `garden`, `cafe`). Dates `"MM-DD"` (in the planner year) or `"YYYY-MM-DD"`. `packing` is a list of text (sorted into Documents, Clothes, Wash bag, Tech and Bits and bobs automatically) or an object by bag, e.g. `{ Clothes: ["Rain jacket"], Tech: ["Charger"] }`. `memory`: an optional note for a trip already taken. Everything can also be added, edited and ticked in the app; photos are added in the app only. |
| `things` | off | `{ items: [text] }`. The list is as long as the last two digits of the year (so 30 things for 2030). Things can be added, edited, deleted and filtered in the app; each one ticked fills the jar (Meadow), a stamp sheet (Blush) or the night sky (Summit). |
| `monthly` | off | `{ intentions: { "1": "Begin gently", "2": "..." }, focus: { "1": ["Two early nights a week", "..."] } }`. `focus` is two or three small things per month (optional). Each month gets its own page with seasonal art, a moment-of-the-month picture, the month in numbers and a closing reflection, all editable in the app. Turns on Year in review too. |
| `year_review` | with `monthly` | A story-like recap built from everything you track; nothing to configure. Year at a glance always shows your `dates`, trips and any milestones you add by tapping a day. |
| `money` | off | `{ currency: "£", jars: [{ name, target, color }], budget: { income, plan: [{ label, amount }] } }`. Jars fill as money is added; `color` is optional. Jars and budget lines can also be added, edited and removed in the app. |
| `health` | off | `{ workouts: [text], weekly_minutes: 150, sleep_goal: 8, steps_goal: 8000, cycle: false }`. Quick-log workouts, sleep and steps with two-week charts. `cycle: true` adds a private period tracker with a gentle estimate of the next one; it can also be turned on or hidden from the Health page. Goals and workout types can be changed in the app too. |
| `people` | off | `{ see_more: [text or { name, every }], gifts: { "Mum": [text] } }`. `every` is how many days between visits before a gentle nudge (7, 14, 30 or 90; default 30). Dates come from top-level `dates`; a birthday titled "Mum's birthday" is linked to the person "Mum". People, dates and gift ideas can also be added in the app. |
| `home` | off | `{ meals: true, meal_ideas: [{ name, ingredients: [text] }], projects: [text or { name, steps: [text] }] }`. Meals planned in the app add their ingredients to the shopping list. Without `meal_ideas` a starter set of eight simple dinners is used. |
| `learning` | off | `{ skills: [{ name, total, unit, color }] }`. `total` is how many pieces to count towards (lessons, songs, chapters); every quarter of the way is a new level. `color` is optional. Skills, progress and a practice log can also be added and edited in the planner. |
| `books` | off | `{ goal: 12, shelf: [{ title, author, status: "want" / "reading" / "done", rating: 1-5, pages }], watch: [{ title, kind: "film" / "show", seen: true }] }`. Only `title` is required. Spine colours come from the title. Books and films can also be added, rated and moved along in the planner. |
| `gratitude` | off | Three good things a day, on Today and in its own jar. Shake the jar to reread a random past entry, fill in missed days from the calendar, search and delete entries. |

## Themes

- `meadow`, `blush`, `summit` are built in.
- Custom colours: set `custom_colors: true` and add CSS variables to `themes/custom.css` under `:root.custom[data-theme="meadow"]` (or blush / summit). Useful variables: `--bg`, `--ink`, `--ink-2`, `--card`, `--t-<colour>` (soft tile colour) and `--a-<colour>` (strong accent) for each of the six colours, `--tick-on`, `--heat-1` to `--heat-4`.
- Coming later: Night owl, Seaside, Terracotta dusk, Minimal ink. A new theme is one CSS file in `themes/` with the same variables, plus (optionally) its own hero drawing in `app/`.

## Testing addresses

Add these to the end of the `index.html` address: `?demo` (show the demo), `?theme=summit`, `?time=dawn|day|golden|night`, `?today=YYYY-MM-DD` (pretend it is another day), `?screen=goals`. They can be combined with `&`.
