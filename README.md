# Little Space Bookmarks (PWA)

Installable bookmarks launchpad. Static files only, no build step.

## Deploy on GitHub Pages
1. Create a new repository and upload everything in this folder (keep `icons/` and the hidden `.nojekyll`).
2. Repo **Settings → Pages → Build and deployment**: Source = *Deploy from a branch*, Branch = `main`, folder = `/ (root)`.
3. After a minute, open `https://<username>.github.io/<repo>/` in Chrome.
4. Chrome menu → **Install app** (or *Add to Home screen*).

## Updating
After changing `index.html` (or any file in `sw.js` SHELL list), raise `CACHE_VERSION` in `sw.js` so installed copies refresh.

## Files
- `index.html`: the whole app (HTML, CSS, JS in one file)
- `sw.js`: offline cache (your Supabase data is never cached)
- `manifest-bookmarks.webmanifest`, `icons/`: install metadata
