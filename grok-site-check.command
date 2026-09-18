#!/bin/zsh
cd /Users/clancybooher/peak-view-windows || exit 1
exec grok --fullscreen --always-approve "$(cat <<'PROMPT'
The live site peakvieworegon.com is broken on every page except /. Pretty URLs (/windows, /blog, /andersen, etc.) resolve relative assets as /windows/styles.css — those 404. Home works because / + styles.css = /styles.css.

Fix in this repo (do not clone):
- Make CSS/JS/logo/photo hrefs and srcs root-relative (/styles.css, /script.js, /logo.png, /photos/...).
- Fix mcp/templates.js the same way so the next blog rebuild stays correct.
- Rebuild generated blog HTML from templates.
- Deploy with wrangler deploy from the repo root when it looks right. Clancy already said to ship site fixes.
- Then actually open the live pages (home, /windows, /andersen, /blog, a post, /gallery, /about, /faq, /contract, www to apex) and confirm CSS, images, and nav load. Use playwright if connected.

Do not invent reviews. Do not change post dates. Do not commit unless he asks.
PROMPT
)"
