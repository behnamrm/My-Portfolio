# Portfolio

A static site: no build step.

- **Change text and projects:** `content.js`. The website and the PDF both read it.
- **Add screenshots:** `kind: "screens"`, with images in `media/work/`.
- **Add a video:** put the file in `media/` and use `kind: "video"`, `src: "media/film.mp4"`.
- **Add a Figma prototype:** use `kind: "embed"` with its embed link.
- **Add a coded prototype:** write a function in `js/prototypes.js`, style it in `prototypes.css`, and use its name as `proto`.
- **Preview:** `npm start`
- **Rebuild the PDF:** `npm install && npx playwright install chromium`, then `npm run pdf`. Do this after changing content; the PDF does not update by itself.

## Publish

- **GitHub Pages:** Settings, Pages, Deploy from a branch, then choose the branch and `/ (root)`.
- **Vercel:** import the repository, preset "Other", no build command.

Fonts are Anybody and Schibsted Grotesk; licences are in `fonts/`.
