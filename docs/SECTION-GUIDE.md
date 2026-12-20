# Section guide (for people changing the app)

Each screen is one pair of files in `app/sections/`: `<id>.js` registers it with `A.screen('<id>', {...})` and `<id>.css` styles it. Both are listed in `index.html`; the script order is the order screens register.

- Use the shared pieces in `app/kit.js` and `app/main.js` (`A.page`, `A.card`, `A.modal`, `A.toast`, `A.sparkle`, `A.go`, `A.check`, `A.empty`). Do not copy them.
- Action names live in one global `App.act`. Prefix every name with the section id (`goalsAdd`, not `add`). A name defined twice is reported in the console.
- Scope CSS to the view (`.view-<id> ...`) or a section prefix (`.hab-`, `.trv-`, `.lb-`), and write each theme as `[data-theme="blush"] ...`, so nothing leaks into other screens.
- Save section state with `C.store.obj('s_<id>')` (or another key documented in `docs/schema.md`). Content from `my-planner.js` stays the base; in-app edits sit on top.
- Shared utilities in `app/styles.css`: `.sr-only` (hidden but read aloud), `.go-link` (header link from `A.go`), base field styles for text, number, date, search, email, url and tel inputs.
- `A.modal` focuses `[data-autofocus]` if there is one. Re-rendering the same screen skips the entrance fade (`.view.again`).
- Every animation must stop under `prefers-reduced-motion`; the shared rule in `styles.css` handles CSS animations.
- Check every theme (meadow, blush, summit) at 1440x900 and 390x844 with `tools/shot.sh`, and keep the `.log` files empty.
