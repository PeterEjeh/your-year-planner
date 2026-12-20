#!/bin/sh
# Headless screenshot of one planner screen.
#   tools/shot.sh <meadow|blush|summit> <screen> <width> <height> <out.png> [dawn|day|golden|night] [extra query]
# Examples:
#   tools/shot.sh summit goals 1440 900 /tmp/goals.png
#   tools/shot.sh blush today 390 844 /tmp/phone.png golden today=2027-03-14
#   FULL=1 tools/shot.sh meadow habits 1440 900 /tmp/habits-full.png     # whole scrolling page
# Console messages and page errors are written next to the image as <out>.log.
# Shows the demo planner (Maya) unless NODEMO=1. Needs Node 22+ and a headless Chromium
# (the Playwright headless shell in ~/Library/Caches/ms-playwright is found automatically; or set CHROME=...).
# In Claude Code, Chrome may need the Bash sandbox disabled.
DIR="$(cd "$(dirname "$0")" && pwd)"
exec node "$DIR/shot.js" "$@"
