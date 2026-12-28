# Deep Reserve — Onyx v6

**[View the live Deep Reserve website](https://victor-paredes.github.io/DeepReserve/)**

[Open the interactive Onyx Atmospheric Atlas](https://victor-paredes.github.io/DeepReserve/pages/onyx-layers.html) · [Fauna / Veil Drifters](https://victor-paredes.github.io/DeepReserve/pages/fauna-veil-drifters.html) · [Fauna / Whorl Grazer](https://victor-paredes.github.io/DeepReserve/pages/fauna-whorl-grazer.html) · [Technology](https://victor-paredes.github.io/DeepReserve/pages/technology.html)

Open index.html in Safari or Chrome, or deploy the folder contents to your static website host. No build process is needed.

Content is ordinary HTML. Major subsections are individual pages, with in-page anchors for deeper topics and compatibility redirects from former section URLs:
- index.html — game overview and links to the individual game design pages.
- pages/onyx.html — planetary science directory; individual topics are in pages/onyx-*.html.
- pages/fauna.html — fauna directory; pages/fauna-veil-drifters.html contains the Veil Drifter report and all three interactive models; pages/fauna-brine-leech.html describes the aquatic predator; pages/fauna-whorl-grazer.html contains the Whorl Grazer evolutionary and biological report and interactive animated game model.
- pages/ — chapters, missions, characters and narrative pages.
- assets/site.css — shared styling.
- assets/navigation.js — shared navigation and the contentPages registry for second-level documents; lower-level headings are discovered automatically.
- assets/scroll.js — per-page scroll restoration and print button.
- media/ — illustrations and diagrams.

Edit the HTML/CSS directly in a text editor and redeploy. The public site contains no browser editor or login. No JSON is needed.

For GitHub Pages, replace the website files in the configured publishing folder with the contents of this folder, not the outer folder itself. Keep repository-specific files such as .git, CNAME, .nojekyll and configuration/workflows. Remove the old assets/editor.js. Commit and push, then confirm the Pages deployment. If you made unpublished local edits to v5, retain or merge them before replacing the files.


