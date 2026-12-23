# Your Year Planner branding

The mark combines a calendar, a rising sun and two landscape shapes. It uses a fixed palette across all themes.

| Colour | Value |
| --- | --- |
| Deep green | `#173D35` |
| Ivory | `#F8EEDB` |
| Gold | `#F5BE62` |
| Sage | `#79B99A` |
| Teal | `#43A183` |

![Planner mark](../app/brand-mark.svg)

## Assets

- `app/brand-mark.svg` and `app/brand-lockup.svg` provide the mark and horizontal wordmark.
- `app/favicon.svg` and `app/favicon.ico` serve browser tabs.
- `app/icon-*.png`, `app/maskable-*.png` and `app/apple-touch-icon.png` serve web installation.
- Android launcher vectors, density-specific icons and splash images live under `android/app/src/main/res/`.

## Regeneration

The generated assets are committed and require no image tooling during normal builds. To change the mark or colours, edit `tools/generate-brand-assets.py`, install Pillow and run

```powershell
python -m pip install Pillow
python tools/generate-brand-assets.py
```

Review the generated assets, then prepare the web and Android builds as usual.
