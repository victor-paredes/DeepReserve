/* Shared Onyx UI controls are loaded for all content pages. */
(() => {
 if(document.querySelector("script[data-onyx-ui]")||window.OnyxUI)return;
 const s=document.createElement("script");s.src=new URL("ui.js?v=2",document.currentScript.src).href;s.dataset.onyxUi="";s.defer=true;document.head.append(s);
})();
/* Shared settings are loaded on every page, once. */
(() => {
 if(document.querySelector("script[data-onyx-settings]")||window.OnyxSettings)return;
 const s=document.createElement("script");s.src=new URL("settings.js?v=1",document.currentScript.src).href;s.dataset.onyxSettings="";s.async=false;document.head.append(s);
})();
/* Edit the navigation labels and links here, in ordinary HTML markup.
   All content pages are real HTML files, so links also work on file://. */
(() => {
  const scriptURL = document.currentScript.src;
  const siteRoot = new URL("../", scriptURL);
  const sidebar = document.getElementById("side");
  // Shared header branding: one accessible, clickable logo on all pages.
  const brand = document.querySelector("header .brand");
  if (brand) {
    const home = document.createElement("a");
    home.href = new URL("index.html",siteRoot).href;
    home.setAttribute("aria-label","Deep Reserve: The Age of Onyx — Game overview");
    const logo = document.createElement("img");
    logo.src = new URL("media/deep-reserve-logo.webp",siteRoot).href;
    logo.alt = "Deep Reserve: The Age of Onyx";
    logo.width = 1200;
    logo.height = 229;
    home.appendChild(logo);
    const caption = document.createElement("small");
    caption.textContent = "Game overview · Onyx campaign";
    brand.replaceChildren(home,caption);
  }

  sidebar.innerHTML = `
<div class="navlabel">Deep Reserve</div>
<a class="navbtn" data-link="index.html" href="index.html">Game overview</a>
<details class="chapter" data-chapter="onyx" id="onyx-toc">
  <summary><span class="actbtn"><span>Onyx geography &amp; science<br><small id="onyx-section-count"></small></span></span></summary>
  <nav class="missionlist" id="onyx-section-links" aria-label="Onyx page sections"></nav>
</details>
<a class="navbtn" data-link="pages/technology.html" href="pages/technology.html">Technology</a>
<section class="role-key" aria-labelledby="role-key-title">
  <h2 id="role-key-title">Role key</h2>
  <ul>
    <li><span class="role-dot" style="background:#d4a94f" aria-hidden="true"></span>Administrator</li>
    <li><span class="role-dot" style="background:#7ab9c4" aria-hidden="true"></span>Research &amp; Development</li>
    <li><span class="role-dot" style="background:#ce7866" aria-hidden="true"></span>Security Advisor</li>
    <li><span class="role-dot" style="background:#85b47d" aria-hidden="true"></span>Civilian Affairs</li>
  </ul>
</section>
<div class="navlabel">Campaign</div>
<a class="navbtn" data-link="pages/campaign.html" href="pages/campaign.html">Campaign overview</a>
<details class="chapter" data-chapter="1">
  <summary><a class="actbtn" data-link="pages/chapter-1.html" href="pages/chapter-1.html"><span>A Foothold on Onyx<br><small>Winter · 01–10</small></span></a></summary>
  <div class="missionlist">
    <a class="navbtn" data-link="pages/mission-01.html" href="pages/mission-01.html"><span class="num">01</span><span class="role-dot" style="background:#ce7866"></span>The Last Rotation</a>
    <a class="navbtn" data-link="pages/mission-02.html" href="pages/mission-02.html"><span class="num">02</span><span class="role-dot" style="background:#ce7866"></span>Whiteout</a>
    <a class="navbtn" data-link="pages/mission-03.html" href="pages/mission-03.html"><span class="num">03</span><span class="role-dot" style="background:#ce7866"></span>Something in the Snow</a>
    <a class="navbtn" data-link="pages/mission-04.html" href="pages/mission-04.html"><span class="num">04</span><span class="role-dot" style="background:#7ab9c4"></span>A Breath of Onyx</a>
    <a class="navbtn" data-link="pages/mission-05.html" href="pages/mission-05.html"><span class="num">05</span><span class="role-dot" style="background:#d4a94f"></span>The First Foothold</a>
    <a class="navbtn" data-link="pages/mission-06.html" href="pages/mission-06.html"><span class="num">06</span><span class="role-dot" style="background:#d4a94f"></span>A Private Discovery</a>
    <a class="navbtn" data-link="pages/mission-07.html" href="pages/mission-07.html"><span class="num">07</span><span class="role-dot" style="background:#7ab9c4"></span>Beneath the Snow</a>
    <a class="navbtn" data-link="pages/mission-08.html" href="pages/mission-08.html"><span class="num">08</span><span class="role-dot" style="background:#7ab9c4"></span>Proof of Concept</a>
    <a class="navbtn" data-link="pages/mission-09.html" href="pages/mission-09.html"><span class="num">09</span><span class="role-dot" style="background:#d4a94f"></span>A Commercial Interest</a>
    <a class="navbtn" data-link="pages/mission-10.html" href="pages/mission-10.html"><span class="num">10</span><span class="role-dot" style="background:#85b47d"></span>Winter Quarters</a>
  </div>
</details>
<details class="chapter" data-chapter="2">
  <summary><a class="actbtn" data-link="pages/chapter-2.html" href="pages/chapter-2.html"><span>The Thaw<br><small>Early spring · 11–16</small></span></a></summary>
  <div class="missionlist">
    <div class="branch-name">B1 · Route A</div>
    <a class="navbtn" data-link="pages/mission-11a.html" href="pages/mission-11a.html"><span class="num">11A</span><span class="role-dot" style="background:#85b47d"></span>A Shared Future</a>
    <a class="navbtn" data-link="pages/mission-12a.html" href="pages/mission-12a.html"><span class="num">12A</span><span class="role-dot" style="background:#d4a94f"></span>Mutual Obligations</a>
    <div class="branch-name">B1 · Route B</div>
    <a class="navbtn" data-link="pages/mission-11b.html" href="pages/mission-11b.html"><span class="num">11B</span><span class="role-dot" style="background:#85b47d"></span>Beyond the Outpost</a>
    <a class="navbtn" data-link="pages/mission-12b.html" href="pages/mission-12b.html"><span class="num">12B</span><span class="role-dot" style="background:#ce7866"></span>The Supply Route</a>
    <a class="navbtn" data-link="pages/mission-13.html" href="pages/mission-13.html"><span class="num">13</span><span class="role-dot" style="background:#7ab9c4"></span>An Unexpected Reaction</a>
    <a class="navbtn" data-link="pages/mission-14.html" href="pages/mission-14.html"><span class="num">14</span><span class="role-dot" style="background:#7ab9c4"></span>Seasonal Chemistry</a>
    <div class="branch-name">B2 · Route A</div>
    <a class="navbtn" data-link="pages/mission-15a.html" href="pages/mission-15a.html"><span class="num">15A</span><span class="role-dot" style="background:#d4a94f"></span>Terms of Delivery</a>
    <a class="navbtn" data-link="pages/mission-16a.html" href="pages/mission-16a.html"><span class="num">16A</span><span class="role-dot" style="background:#ce7866"></span>The Freight Corridor</a>
    <div class="branch-name">B2 · Route B</div>
    <a class="navbtn" data-link="pages/mission-15b.html" href="pages/mission-15b.html"><span class="num">15B</span><span class="role-dot" style="background:#7ab9c4"></span>Experimental Production</a>
    <a class="navbtn" data-link="pages/mission-16b.html" href="pages/mission-16b.html"><span class="num">16B</span><span class="role-dot" style="background:#d4a94f"></span>Commercial Scale</a>
  </div>
</details>
<details class="chapter" data-chapter="3">
  <summary><a class="actbtn" data-link="pages/chapter-3.html" href="pages/chapter-3.html"><span>The Opening Frontier<br><small>Late spring · 17–22</small></span></a></summary>
  <div class="missionlist">
    <a class="navbtn" data-link="pages/mission-17.html" href="pages/mission-17.html"><span class="num">17</span><span class="role-dot" style="background:#85b47d"></span>New Arrivals</a>
    <a class="navbtn" data-link="pages/mission-18.html" href="pages/mission-18.html"><span class="num">18</span><span class="role-dot" style="background:#85b47d"></span>The Habitable Frontier</a>
    <a class="navbtn" data-link="pages/mission-19.html" href="pages/mission-19.html"><span class="num">19</span><span class="role-dot" style="background:#d4a94f"></span>A Place on the Map</a>
    <a class="navbtn" data-link="pages/mission-20.html" href="pages/mission-20.html"><span class="num">20</span><span class="role-dot" style="background:#d4a94f"></span>Competing Claims</a>
    <div class="branch-name">B3 · Route A</div>
    <a class="navbtn" data-link="pages/mission-21a.html" href="pages/mission-21a.html"><span class="num">21A</span><span class="role-dot" style="background:#85b47d"></span>Public Commitments</a>
    <a class="navbtn" data-link="pages/mission-22a.html" href="pages/mission-22a.html"><span class="num">22A</span><span class="role-dot" style="background:#d4a94f"></span>Recognized Rights</a>
    <div class="branch-name">B3 · Route B</div>
    <a class="navbtn" data-link="pages/mission-21b.html" href="pages/mission-21b.html"><span class="num">21B</span><span class="role-dot" style="background:#ce7866"></span>Contested Property</a>
    <a class="navbtn" data-link="pages/mission-22b.html" href="pages/mission-22b.html"><span class="num">22B</span><span class="role-dot" style="background:#ce7866"></span>Maintaining Operations</a>
  </div>
</details>
<details class="chapter" data-chapter="4">
  <summary><a class="actbtn" data-link="pages/chapter-4.html" href="pages/chapter-4.html"><span>The Heat of Industry<br><small>Summer · 23–28</small></span></a></summary>
  <div class="missionlist">
    <a class="navbtn" data-link="pages/mission-23.html" href="pages/mission-23.html"><span class="num">23</span><span class="role-dot" style="background:#7ab9c4"></span>The Changing Ground</a>
    <a class="navbtn" data-link="pages/mission-24.html" href="pages/mission-24.html"><span class="num">24</span><span class="role-dot" style="background:#7ab9c4"></span>A Living Frontier</a>
    <a class="navbtn" data-link="pages/mission-25.html" href="pages/mission-25.html"><span class="num">25</span><span class="role-dot" style="background:#85b47d"></span>Downwind</a>
    <a class="navbtn" data-link="pages/mission-26.html" href="pages/mission-26.html"><span class="num">26</span><span class="role-dot" style="background:#85b47d"></span>The Summer Rains</a>
    <div class="branch-name">B4 · Route A</div>
    <a class="navbtn" data-link="pages/mission-27a.html" href="pages/mission-27a.html"><span class="num">27A</span><span class="role-dot" style="background:#d4a94f"></span>The Cost of Recovery</a>
    <a class="navbtn" data-link="pages/mission-28a.html" href="pages/mission-28a.html"><span class="num">28A</span><span class="role-dot" style="background:#85b47d"></span>A Community Preserved</a>
    <div class="branch-name">B4 · Route B</div>
    <a class="navbtn" data-link="pages/mission-27b.html" href="pages/mission-27b.html"><span class="num">27B</span><span class="role-dot" style="background:#ce7866"></span>The Withdrawal</a>
    <a class="navbtn" data-link="pages/mission-28b.html" href="pages/mission-28b.html"><span class="num">28B</span><span class="role-dot" style="background:#85b47d"></span>Higher Ground</a>
  </div>
</details>
<details class="chapter" data-chapter="5">
  <summary><a class="actbtn" data-link="pages/chapter-5.html" href="pages/chapter-5.html"><span>Interests Beyond Commerce<br><small>Early autumn · 29–34</small></span></a></summary>
  <div class="missionlist">
    <a class="navbtn" data-link="pages/mission-29.html" href="pages/mission-29.html"><span class="num">29</span><span class="role-dot" style="background:#7ab9c4"></span>Before the Settlements</a>
    <a class="navbtn" data-link="pages/mission-30.html" href="pages/mission-30.html"><span class="num">30</span><span class="role-dot" style="background:#7ab9c4"></span>The Deep Network</a>
    <a class="navbtn" data-link="pages/mission-31.html" href="pages/mission-31.html"><span class="num">31</span><span class="role-dot" style="background:#d4a94f"></span>A Network of Interests</a>
    <a class="navbtn" data-link="pages/mission-32.html" href="pages/mission-32.html"><span class="num">32</span><span class="role-dot" style="background:#d4a94f"></span>The Proposal</a>
    <div class="branch-name">B5 · Route A</div>
    <a class="navbtn" data-link="pages/mission-33a.html" href="pages/mission-33a.html"><span class="num">33A</span><span class="role-dot" style="background:#d4a94f"></span>Founding Interests</a>
    <a class="navbtn" data-link="pages/mission-34a.html" href="pages/mission-34a.html"><span class="num">34A</span><span class="role-dot" style="background:#ce7866"></span>A Common Responsibility</a>
    <div class="branch-name">B5 · Route B</div>
    <a class="navbtn" data-link="pages/mission-33b.html" href="pages/mission-33b.html"><span class="num">33B</span><span class="role-dot" style="background:#d4a94f"></span>Our Own Position</a>
    <a class="navbtn" data-link="pages/mission-34b.html" href="pages/mission-34b.html"><span class="num">34B</span><span class="role-dot" style="background:#ce7866"></span>Independent Interests</a>
  </div>
</details>
<details class="chapter" data-chapter="6">
  <summary><a class="actbtn" data-link="pages/chapter-6.html" href="pages/chapter-6.html"><span>A Permanent Presence<br><small>Late autumn · 35–40</small></span></a></summary>
  <div class="missionlist">
    <a class="navbtn" data-link="pages/mission-35.html" href="pages/mission-35.html"><span class="num">35</span><span class="role-dot" style="background:#85b47d"></span>The People Who Stayed</a>
    <a class="navbtn" data-link="pages/mission-36.html" href="pages/mission-36.html"><span class="num">36</span><span class="role-dot" style="background:#85b47d"></span>A Permanent Community</a>
    <a class="navbtn" data-link="pages/mission-37.html" href="pages/mission-37.html"><span class="num">37</span><span class="role-dot" style="background:#ce7866"></span>The Territories Between</a>
    <a class="navbtn" data-link="pages/mission-38.html" href="pages/mission-38.html"><span class="num">38</span><span class="role-dot" style="background:#7ab9c4"></span>The Next Generation</a>
    <a class="navbtn" data-link="pages/mission-39.html" href="pages/mission-39.html"><span class="num">39</span><span class="role-dot" style="background:#d4a94f"></span>The Regional Charter</a>
    <a class="navbtn" data-link="pages/mission-40.html" href="pages/mission-40.html"><span class="num">40</span><span class="role-dot" style="background:#d4a94f"></span>Deep Reserve</a>
  </div>
</details>
<div class="navlabel">World and narrative</div>
<a class="navbtn" data-link="pages/world-premise.html" href="pages/world-premise.html">Premise and historical scope</a>
<a class="navbtn" data-link="pages/world-architecture.html" href="pages/world-architecture.html">Campaign architecture</a>
<a class="navbtn" data-link="pages/world-canon.html" href="pages/world-canon.html">Fixed events vs. simulated consequences</a>
<a class="navbtn" data-link="pages/world-worldstate.html" href="pages/world-worldstate.html">World state, economy and agency</a>
<a class="navbtn" data-link="pages/world-philosophy.html" href="pages/world-philosophy.html">Varden’s philosophy and narrative function</a>
<a class="navbtn" data-link="pages/world-relationships.html" href="pages/world-relationships.html">Hidden stakeholder relationships</a>
<a class="navbtn" data-link="pages/world-ending.html" href="pages/world-ending.html">Closing and sequel continuity</a>
<a class="navbtn" data-link="pages/world-onyx.html" href="pages/world-onyx.html">Onyx: deep conduits and terraforming</a>
<a class="navbtn" data-link="pages/world-narration.html" href="pages/world-narration.html">Opening narrative device</a>
<a class="navbtn" data-link="pages/characters.html" href="pages/characters.html">Characters &amp; stakeholders</a>
<a class="navbtn" data-link="pages/branches.html" href="pages/branches.html">Branching paths</a>
  `;
  const current = document.body.dataset.page;
  for (const link of sidebar.querySelectorAll("a[data-link]")) {
    link.href = new URL(link.dataset.link, siteRoot).href;
    if (link.dataset.link === current) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
      const chapter = link.closest("details");
      if (chapter) chapter.open = true;
    }
  }
  // Onyx table of contents: use the actual page headings whenever available.
  // The fallback makes the same expandable navigation available on other pages.
  const onyxPage = "pages/onyx.html";
  const onyxContents = sidebar.querySelector("#onyx-toc");
  const onyxLinks = sidebar.querySelector("#onyx-section-links");
  const onyxLabels = {
    "executive": "Onyx at a glance",
    "origin": "Planetary origin",
    "layers": "Vertical geography",
    "aeroliths": "Aerolith anatomy and buoyancy",
    "chemistry": "Atmospheric chemistry and visual identity",
    "luminescence": "The luminous biosphere",
    "resources": "Two modes of mineralization",
    "mechanics": "Operational systems and terraforming",
    "equipment": "Personnel and equipment",
    "sources": "Scientific basis and references"
  };
  const isOnyx = current === onyxPage;
  const onyxSections = isOnyx
    ? [...document.querySelectorAll("main > section[id]")].map(section => ({
        id: section.id,
        title: onyxLabels[section.id] || section.querySelector("h2")?.textContent.trim() || section.id,
        element: section
      }))
    : Object.entries(onyxLabels).map(([id,title]) => ({id,title}));
  sidebar.querySelector("#onyx-section-count").textContent = onyxSections.length + " sections";
  if (isOnyx) {
    onyxContents.open = true;
    onyxContents.querySelector("summary .actbtn").classList.add("active");
    const executive = document.getElementById("executive");
    if (executive) executive.style.scrollMarginTop = "96px";
  }
  for (const {id,title} of onyxSections) {
    const a = document.createElement("a");
    a.className = "navbtn";
    const url = new URL(onyxPage,siteRoot);
    url.hash = id;
    a.href = url.href;
    a.dataset.section = id;
    a.textContent = title;
    onyxLinks.appendChild(a);
  }
  if (isOnyx) {
    // Highlight the section currently in view, including after an anchor jump.
    let queued = false;
    function updateOnyxSection() {
      queued = false;
      let active = onyxSections[0]?.id;
      const threshold = document.querySelector("header").getBoundingClientRect().height + 28;
      for (const {id,element} of onyxSections) {
        if (element.getBoundingClientRect().top <= threshold) active = id;
        else break;
      }
      // At the end of a page, select the final section if it has come into view.
      if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2) {
        active = onyxSections.at(-1)?.id;
      }
      for (const a of onyxLinks.querySelectorAll("a")) {
        const selected = a.dataset.section === active;
        a.classList.toggle("active",selected);
        if (selected) a.setAttribute("aria-current","location");
        else a.removeAttribute("aria-current");
      }
    }
    function refreshOnyxSection() {
      if (!queued) { queued = true; requestAnimationFrame(updateOnyxSection); }
    }
    window.addEventListener("scroll",refreshOnyxSection,{passive:true});
    window.addEventListener("hashchange",refreshOnyxSection);
    window.addEventListener("resize",refreshOnyxSection);
    window.addEventListener("load",refreshOnyxSection,{once:true});
    refreshOnyxSection();
  }
  const navKey = "deep-reserve-nav:" + siteRoot.href;
  let expanded = "";
  try { expanded = sessionStorage.getItem(navKey) || ""; } catch {}
  const chapters = sidebar.querySelectorAll("details");
  for (const chapter of chapters) {
    if (expanded.split(",").includes(chapter.dataset.chapter)) chapter.open = true;
    chapter.addEventListener("toggle", () => {
      try {
        sessionStorage.setItem(navKey, [...chapters].filter(x => x.open).map(x => x.dataset.chapter).join(","));
      } catch {}
    });
  }
  // Anchor in the summary navigates; the rest of the summary expands/collapses.
  sidebar.addEventListener("click", e => {
    if (e.target.closest("summary a")) e.stopPropagation();
  });
  const mobileNav = document.getElementById("mobileNav");
  const narrow = matchMedia("(max-width:810px)");
  function setMobileNav(open) {
    sidebar.classList.toggle("hide-mobile", narrow.matches && !open);
    mobileNav.setAttribute("aria-expanded", String(!narrow.matches || open));
  }
  setMobileNav(false);
  narrow.addEventListener("change", () => setMobileNav(false));
  mobileNav.addEventListener("click", () => setMobileNav(sidebar.classList.contains("hide-mobile")));
  sidebar.addEventListener("click", e => {
    if (narrow.matches && e.target.closest("a[href]")) setMobileNav(false);
  });
  // Wide tables remain locally scrollable, never force page-level scrolling.
  for (const wrap of document.querySelectorAll(".geo-table-wrap")) {
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Scrollable reference table");
  }
})();

