# Deep Reserve — Onyx v5

Open **index.html** in Safari, Chrome or Firefox. No build process, server, JSON import, or external library is necessary. Keep the folder structure together.

## Editing the website

The content is ordinary HTML, with one file per page:

- `index.html` — Game overview and executive summary.
- `pages/onyx.html` — Onyx geography and scientific references, including the revised opening.
- `pages/campaign.html` — Campaign overview.
- `pages/chapter-1.html` through `chapter-6.html` — chapters.
- `pages/mission-01.html`, etc. — individual missions, including alternate routes.
- `pages/world-*.html` — world/narrative specifications.
- `pages/characters.html` and `pages/branches.html` — character and branching information.
- `assets/site.css` — shared site styling.
- `assets/navigation.js` — shared sidebar links, written as a readable HTML list.
- `assets/editor.js` — page editor and scroll restoration; does not contain game content.
- `media/` — all artwork and three standalone technical SVG diagrams.

Edit files directly in VS Code or any text editor. Save the file and reload the corresponding browser page. Navigation links use actual files, so the URL stays on that page when reloaded. The browser stores scroll position independently for each page and restores it on reload/back when available. If storage is disabled, normal browser history restoration still applies.

## Editing in the browser

1. Open the page you want to edit.
2. Click **Edit page**. Click outlined headings, paragraphs, bullet lists, cells or captions to change text in place.
3. Click **Done editing** to preview.
4. Click **Save HTML**. This downloads the current page's normal HTML source (not JSON).
5. Replace that page's original file in this folder. For example, replace `pages/onyx.html` when editing the geography. Keep its original filename so links continue working. Your browser may save to Downloads, or append a suffix if a file exists.

Browser drafts can survive a reload if local storage is enabled. **Save HTML** is still necessary to make the edit part of the portable website. Drafts are ignored if the original HTML source changes, so code edits are not overridden by stale local data. **Discard draft** restores the source file. For changing images, links, layouts or navigation labels, edit the normal HTML or shared navigation/style files directly.

The six chapters, 50 mission entries, all characters, narratives and branches from v4 have been preserved. The campaign still reflects its pre-geography-revision draft. This package is a new version; changes you made only in an unshared local v4 copy are not incorporated automatically.
