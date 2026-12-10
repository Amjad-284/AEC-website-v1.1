# AEC – Amin Engineering Consultancy · Website

Static website (HTML + CSS + vanilla JavaScript). Arabic (RTL, default) and English (LTR). No build step, no backend, no dashboard.

## Deploy on GitHub Pages
1. Create a new repository on GitHub.
2. Upload the **contents** of this folder (not the folder itself) so `index.html` is at the repository root. Keep the `.nojekyll` file.
3. Go to **Settings → Pages → Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
4. After a minute the site is live at `https://<username>.github.io/<repository>/`.

## Run locally
Double-click `index.html`, or serve the folder with any static server (`python3 -m http.server`).

## Structure
- `index.html` – the page
- `css/style.css` – styling (colors come from the data file)
- `js/store.js`, `js/app.js` – logic
- `data/site-data.js` (+ identical `.json` copy) – all Arabic/English content, settings and colors
- `assets/logos/` – logo
- `media/` – uploaded project images / certificate files (appears when the content has any)

All projects, numbers, phones, links and certificates are fictional placeholders.
