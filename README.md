# Your Year Planner

A calm, beautiful planner for your year, made personal by Claude in about ten minutes.

![Your Year Planner in the Meadow, Blush and Summit themes](docs/screens/readme-hero.png)

## Make yours in 3 steps

1. **Get it.** Download this folder (green "Code" button, then "Download ZIP") or clone it:
   `git clone https://github.com/canwebuildthis/your-year-planner.git`
2. **Open Claude Code in the folder.** `cd your-year-planner` then `claude`
3. **Say "make my planner".** Claude asks about ten friendly questions, then fills in the planner with your year and opens it in your browser.

## Download the Android app

Download the latest APK from [GitHub Releases](https://github.com/PeterEjeh/your-year-planner/releases/latest). Release files are named `Your-Year-Planner-vMAJOR.MINOR.PATCH.apk`, and the Android app version matches the release tag. To publish a new version, push a version tag such as `v1.0.0`; GitHub Actions builds the APK and attaches it to that release.

These are debug-signed APKs for testing and direct installation, not Google Play releases. Because GitHub Actions may generate a different debug signing key for each build, installing a later version may require uninstalling the previous one first.

Want to peek first? Double-click `index.html` to see the demo planner.

## What you get

- **Today**: a little illustrated world whose sky follows the time of day, your top three, habits that plant flowers (or light lanterns), a water glass that fills as you pour, a mood check and a journal prompt.
- **Your goals, planned out**: each goal broken into four quarters with milestones and a first step for January.
- **Year at a glance**, habit heatmaps and streaks, a vision board, a journal and a gentle Sunday reset.
- **Extras you can switch on**: look back at last year, a life wheel, travel plans and packing lists, a "things to do this year" list, monthly resets and a year in review, money jars, health, people and birthdays, meals, learning, a bookshelf and a gratitude jar.
- **Three themes**: Meadow (soft and illustrated), Blush (a paper notebook on pink fabric) and Summit (mountains, navy and pine). Or describe your own colours.
- Works on your laptop and your phone's browser. No account, no app store, no install.

<p>
  <img src="docs/screens/summit-goals-desktop.png" width="49%" alt="Goals by quarter in Summit, with a You are here marker">
  <img src="docs/screens/blush-goals-desktop.png" width="49%" alt="Goals in the Blush notebook, tied with a ribbon">
  <img src="docs/screens/meadow-habits-desktop.png" width="49%" alt="Habits as flowers that grow with each day of a streak">
  <img src="docs/screens/summit-gratitude-desktop.png" width="49%" alt="A gratitude jar of fireflies in Summit">
  <img src="docs/screens/blush-year-desktop.png" width="49%" alt="Year at a glance in the Blush notebook">
  <img src="docs/screens/meadow-months-desktop.png" width="49%" alt="A monthly reset page with June's meadow">
  <img src="docs/screens/summit-review-year-desktop.png" width="49%" alt="Year in review as an expedition report">
  <img src="docs/screens/meadow-travel-desktop.png" width="49%" alt="A boarding pass countdown to the next trip">
  <img src="docs/screens/blush-things-desktop.png" width="49%" alt="27 things for 2027 as a sheet of stamps">
  <img src="docs/screens/summit-vision-desktop.png" width="49%" alt="A vision board under lanterns in Summit">
  <img src="docs/screens/meadow-wheel-desktop.png" width="49%" alt="A life wheel you can drag, drawn as a flower">
  <img src="docs/screens/blush-library-desktop.png" width="49%" alt="A bookshelf in the Blush notebook">
</p>

## Private by design

Everything stays on your computer. Your plan is a small file (`my-planner.js`) in this folder, and what you tick and write is saved in your browser. Nothing is uploaded anywhere. Use **Settings > Download backup** now and then. If you share your copy on GitHub, your own planner and photos are left out automatically.

## Change it any time

Just ask Claude in this folder: "add a habit", "make it more purple", "switch to Summit", "add mum's birthday on 14 March", "add a trip to Rome in May".

Details of the planner file are in [docs/schema.md](docs/schema.md).

---

Made by [Can We Build This](https://canwebuildthis.dev). Free and open source under the MIT licence.
