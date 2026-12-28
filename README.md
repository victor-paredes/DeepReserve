# Deep Reserve — Onyx v6

**[View the live Deep Reserve website](https://victor-paredes.github.io/DeepReserve/)**

[Open the interactive Onyx Atmospheric Atlas](https://victor-paredes.github.io/DeepReserve/pages/onyx-layers.html) · [Fauna / Veil Drifters](https://victor-paredes.github.io/DeepReserve/pages/fauna-veil-drifters.html) · [Fauna / Whorl Grazer](https://victor-paredes.github.io/DeepReserve/pages/fauna-whorl-grazer.html) · [Technology](https://victor-paredes.github.io/DeepReserve/pages/technology.html) · [Outrider suit](https://victor-paredes.github.io/DeepReserve/pages/technology-suits.html#outrider-suit)

Open index.html in Safari or Chrome, or deploy the folder contents to your static website host. No build process is needed.

Content is ordinary HTML. Major subsections are individual pages, with in-page anchors for deeper topics and compatibility redirects from former section URLs:
- index.html — subject dashboard with direct links to game design, Onyx, technology & equipment, story and campaign.
- pages/onyx.html — planetary science directory; individual topics are in pages/onyx-*.html.
- pages/fauna.html — fauna directory; pages/fauna-veil-drifters.html contains the Veil Drifter report and all three interactive models; pages/fauna-brine-leech.html describes the aquatic predator; pages/fauna-whorl-grazer.html contains the Whorl Grazer evolutionary and biological report and interactive animated game model.
- pages/ — chapters, missions, characters and narrative pages.
- assets/site.css — shared styling.
- assets/navigation.js — shared page catalogue, subject-based accordion, breadcrumb and separate local heading outline. Each HTML document has one primary place in the catalogue. Local scroll navigation is opt-in: add `data-nav-section` to substantial content headings or to their named sections only. Short paragraphs, summary cards, bullet points, diagram controls and small headings are not navigation destinations. Existing heading anchors remain valid.
- assets/scroll.js — per-page scroll restoration and print button.
- media/ — illustrations and diagrams.

Edit the HTML/CSS directly in a text editor and redeploy. The public site contains no browser editor or login. No JSON is needed.

For GitHub Pages, replace the website files in the configured publishing folder with the contents of this folder, not the outer folder itself. Keep repository-specific files such as .git, CNAME, .nojekyll and configuration/workflows. Remove the old assets/editor.js. Commit and push, then confirm the Pages deployment. If you made unpublished local edits to v5, retain or merge them before replacing the files.



### Full-text search
The header search uses `assets/search-index.json`, generated from the authored content of every page in the navigation catalogue. After any page-content or catalogue edit, run `python3 scripts/build-search-index.py` from the site repository and commit the regenerated JSON alongside the content change. No build step is required for visitors. Search result links carry `?find=` and highlight matching page text; Clear highlights removes the query and marks without reloading.
