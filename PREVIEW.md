# GitHub Pages preview

Preview URL: https://anuk477.github.io/cosmeticfootsurgery/

GitHub Actions builds and publishes the frontend when `main` changes. The build checks out Git LFS media, runs `npm ci` and `npm run build:pages`, and publishes `dist/public`.

`client/src/data/public-preview.json` contains a snapshot of the website's public settings, treatments, pages, reviews and videos. Update this snapshot when public CMS content changes. It contains no enquiries, patient uploads, accounts or credentials.

The preview supports direct links and refreshes for all public pages. It uses a repository URL prefix for navigation and media. Search engine indexing is disabled for the preview.

GitHub Pages cannot run the clinic backend. The contact form is interactive for design review: visitors can type, select options and choose local photos. Submitting it only shows a preview message; no enquiry or photo is sent, uploaded or saved. Admin functions remain unavailable. The normal local/backend application keeps its existing form and API behavior.

The existing full-stack `npm run build` command is for the local project, whose backend is deliberately excluded from this frontend repository. Use `npm run build:pages` for this repository's static preview.
