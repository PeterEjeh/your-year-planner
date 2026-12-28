# Your Year Planner branding

The supplied teal and gold circular mark is used consistently across web and Android. The transparent source is stored in `branding/yyp-logo.png`, cropped to the artwork. White backgrounds are used for installed app icons and splash screens.

![Planner mark](../app/brand-mark.svg)

## Assets

- `app/brand-mark.svg` and `app/brand-lockup.svg` provide the transparent mark and wordmark.
- `app/favicon.svg` and `app/favicon.ico` serve browser tabs.
- `app/icon-*.png`, `app/maskable-*.png` and `app/apple-touch-icon.png` serve web installation.
- Android adaptive foregrounds, legacy icons and splash images live under `android/app/src/main/res/`.

## Regeneration

Replace `branding/yyp-logo.png` with a tightly cropped transparent PNG, then run

```powershell
python -m pip install Pillow
python tools/generate-brand-assets.py
```

Generated assets are committed and require no image tooling during normal builds. Prepare the web and Android builds after regenerating.
