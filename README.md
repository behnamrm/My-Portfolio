# Portfolio

A static site with its own editor. No build step and no server.

- **Site:** `index.html`. All text and projects are in `content.json`.
- **Editor (CMS):** `/admin/`. Edit text, pictures and case studies next to a live preview, then press Publish. It saves to this repository as one commit.
- **PDF:** `portfolio.pdf`, made from the same content. It does not update by itself: run `npm install && npx playwright install chromium` once, then `npm run pdf`.
- **Preview locally:** `npm start`, then open the address it prints (add `/admin/` for the editor).

## Editor access

The editor page can be opened by anyone, but publishing needs a GitHub fine-grained access key with **Contents: Read and write** for this repository only. The key stays in the browser and is sent only to `api.github.com`. Never commit it. If it leaks, delete it in GitHub's settings.

`admin/config.js` holds the repository and the **branch** the editor saves to. Set it to the branch the site is published from.

## Coded prototypes

Habit Land and Detris live in `js/prototypes.js`, styled in `prototypes.css`. A step points to a named moment listed in `MOMENTS`. New coded prototypes need code; pictures, screens, videos and Figma embeds do not.

## Publish

- **Vercel:** import the repository, preset "Other", no build command.
- **GitHub Pages:** Settings, Pages, Deploy from a branch, `/ (root)`.

Font: Schibsted Grotesk, licence in `fonts/`.
