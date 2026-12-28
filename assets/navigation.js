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
/* Register top-level pages and authored campaign relationships here. The
   shared navigation engine discovers each page’s nested headings automatically. */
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
<a class="navbtn" data-link="pages/onyx.html" href="pages/onyx.html">Onyx geography &amp; science</a>
<a class="navbtn" data-link="pages/geography.html" href="pages/geography.html">Geography</a>
<a class="navbtn" data-link="pages/fauna.html" href="pages/fauna.html">Fauna</a>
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
    <a class="navbtn" data-link="pages/mission-01.html" href="pages/mission-01.html"><span class="num">01</span><span class="role-dot" style="background:#7ab9c4"></span>First Light</a>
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
  // Version the actual HTML navigation as well as its assets: cached older
  // documents can otherwise reintroduce the old sidebar on the next click.
  const PAGE_REVISION="whorl-grazer-1";
  try {
    const clean=new URL(location.href);
    if(clean.searchParams.has("__onyx_nav")){
      clean.searchParams.delete("__onyx_nav");
      history.replaceState(history.state,"",clean.href);
    }
  } catch {}
  const current = document.body.dataset.page;
  const navKey = "deep-reserve-nav-v3:" + siteRoot.href;
  const pageBranches = new Map();
  const headingLinks = new Map();
  const navState = new Set();
  try { for (const key of JSON.parse(sessionStorage.getItem(navKey)||"[]")) navState.add(key); } catch {}
  const node = (tag,cls,content) => {const el=document.createElement(tag);if(cls)el.className=cls;if(content!==undefined)el.textContent=content;return el;};
  const directBranches = parent => [...parent.children].filter(el=>el.matches("details[data-nav-key]"));
  const managed = el => el?.matches?.("details[data-nav-key]");
  const slug = title => title.normalize("NFKD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"section";

  /* The HTML heading outline is the source of truth. Existing section IDs
     take precedence; headings without IDs receive deterministic anchors.
     Exclude UI-component/internal headings and hero subtitles, not content. */
  function discoverSections(doc){
    const main=doc.querySelector("main");if(!main)return [];
    const used=new Set([...doc.querySelectorAll("[id]")].map(el=>el.id)),root=[],stack=[];
    for(const heading of main.querySelectorAll("h2,h3,h4,h5,h6")){
      if(heading.closest("nav,aside,dialog,header,footer,[data-nav-ignore],[data-onyx-atlas],.hero,.game-hero,.tech-hero"))continue;
      const section=heading.closest("section"),first=section?.querySelector("h1,h2,h3,h4,h5,h6");
      const sectionTarget=section&&first===heading&&section.id&&!section.hasAttribute("data-page-body")?section:null;
      const target=sectionTarget||heading;
      const title=(heading.dataset.navTitle||(sectionTarget?.dataset.navTitle)||heading.textContent).trim().replace(/\s+/g," ");
      if(!title)continue;
      if(!target.id){let id="nav-"+slug(title),n=2;while(used.has(id))id="nav-"+slug(title)+"-"+n++;target.id=id;used.add(id);target.classList.add("nav-auto-anchor");}
      const level=Number(heading.tagName.slice(1)),item={id:target.id,title,level,children:[],element:target};
      while(stack.length&&stack.at(-1).level>=level)stack.pop();
      (stack.length?stack.at(-1).children:root).push(item);stack.push(item);
    }
    return root;
  }
  const flatten = items => items.flatMap(item=>[item,...flatten(item.children)]);
  const localOutline=discoverSections(document);
  const localItems=flatten(localOutline);
  const outlineCache=new Map([[current,Promise.resolve(localOutline)]]);
  /* Remote pages are read only when their disclosure is opened. Template
     parsing keeps scripts and images inert; links resolve to real HTML pages. */
  function getOutline(path){
    if(!outlineCache.has(path)){
      const task=fetch(new URL(path,siteRoot),{credentials:"same-origin"}).then(response=>{
        if(!response.ok)throw new Error("Page unavailable");
        return response.text();
      }).then(html=>{
        const template=document.createElement("template");template.innerHTML=html;
        return discoverSections(template.content);
      }).catch(err=>{outlineCache.delete(path);throw err;});
      outlineCache.set(path,task);
    }
    return outlineCache.get(path);
  }
  // All generated levels share the same disclosure controller. Keep the
  // native details open during exit so its content can animate to zero.
  // Native named-details exclusivity is deliberately replaced with logical
  // sibling state; otherwise the browser hides the previous branch instantly.
  const disclosureStates=new WeakMap();
  let animateNavigation=false;
  const motionQuery=matchMedia("(prefers-reduced-motion: reduce)");
  const reduceMotion=()=>window.OnyxSettings?.reduced()??motionQuery.matches;
  const expanded=d=>d.dataset.navExpanded==="true";
  const animateNow=()=>animateNavigation&&!reduceMotion();
  function assignBranch(details,key){
    details.dataset.navKey=key;details.removeAttribute("name");
    const summary=details.querySelector(":scope > summary");
    const content=details.querySelector(":scope > .missionlist");
    const shell=node("div","nav-disclosure"),clip=node("div","nav-disclosure-clip");
    content.before(shell);shell.append(clip);clip.append(content);
    const initial=details.open;
    details.dataset.navExpanded=String(initial);
    summary.setAttribute("aria-expanded",String(initial));shell.inert=!initial;
    const state={summary,shell,timer:0};disclosureStates.set(details,state);
    shell.addEventListener("transitionend",e=>{
      if(e.target===shell&&e.propertyName==="grid-template-rows"&&!expanded(details))finishClose(details);
    });
  }
  function finishClose(details){
    const state=disclosureStates.get(details);if(!state||expanded(details))return;
    clearTimeout(state.timer);state.timer=0;details.open=false;
  }
  function setBranch(details,on){
    if(!managed(details))return;
    const state=disclosureStates.get(details);if(!state||expanded(details)===on)return;
    clearTimeout(state.timer);state.timer=0;
    if(on){
      if(!details.open){
        details.open=true;
        // Establish the collapsed geometry before entering; prevents first-open
        // flashes and works with Safari's native details content box.
        if(animateNow())state.shell.getBoundingClientRect();
      }
      details.dataset.navExpanded="true";
      state.summary.setAttribute("aria-expanded","true");state.shell.inert=false;
      const record=pageBranches.get(details.dataset.navKey);
      if(record&&record.path!==current)loadBranch(record);
    }else{
      if(state.shell.contains(document.activeElement))state.summary.focus({preventScroll:true});
      details.dataset.navExpanded="false";
      state.summary.setAttribute("aria-expanded","false");state.shell.inert=true;
      if(animateNow()&&details.open)state.timer=setTimeout(()=>finishClose(details),440);
      else finishClose(details);
    }
    if(animateNavigation)saveState();
  }
  function closePeers(details){
    for(const peer of directBranches(details.parentElement))if(peer!==details&&expanded(peer))setBranch(peer,false);
  }
  function openBranch(details){if(!managed(details))return;closePeers(details);setBranch(details,true);}
  function toggleBranch(details){if(expanded(details))setBranch(details,false);else openBranch(details);}
  function reveal(el){
    const parents=[];for(let d=el.closest("details[data-nav-key]");d;d=d.parentElement.closest("details[data-nav-key]"))parents.unshift(d);
    for(const d of parents)openBranch(d);
  }
  function saveState(){
    try{sessionStorage.setItem(navKey,JSON.stringify([...sidebar.querySelectorAll('details[data-nav-key][data-nav-expanded="true"]')].map(d=>d.dataset.navKey)));}catch{}
  }
  function showOutline(record,show){
    const shell=record.outlineShell;
    if(show&&shell.dataset.revealed!=="true"){
      record.outline.hidden=false;
      if(animateNow())shell.getBoundingClientRect();
      shell.dataset.revealed="true";
    }else if(!show){shell.dataset.revealed="false";record.outline.hidden=true;}
  }

  function renderOutline(items,parent,path){
    for(const item of items){
      const link=node("a","navbtn nav-section-link",item.title);
      const url=new URL(path,siteRoot);url.hash=item.id;link.href=url.href;
      link.dataset.section=item.id;link.dataset.sectionPage=path;
      if(path===current)headingLinks.set(item.id,link);
      if(!item.children.length){parent.append(link);continue;}
      const details=node("details","chapter nav-section-branch"),summary=node("summary"),children=node("div","missionlist nav-section-list");
      summary.append(link);details.append(summary,children);parent.append(details);
      assignBranch(details,path+"#"+item.id);
      renderOutline(item.children,children,path);
    }
  }
  function installOutline(record,items){
    if(record.loaded)return;
    record.loaded=true;record.loading=false;
    record.outline.replaceChildren();
    renderOutline(items,record.outline,record.path);
    showOutline(record,!!items.length);record.branch.removeAttribute("data-nav-loading");record.branch.querySelector(":scope > summary")?.removeAttribute("aria-busy");
    if(!items.length&&!record.hasChildren){
      // An empty page remains a normal navigation destination, with no
      // misleading disclosure or placeholder.
      const {branch,link}=record;branch.replaceWith(link);pageBranches.delete(record.path);
      return;
    }
    if(record.path===current){
      for(const d of record.outline.querySelectorAll("details[data-nav-key]"))if(navState.has(d.dataset.navKey))openBranch(d);
      const hash=decodedHash();
      if(hash&&headingLinks.has(hash))reveal(headingLinks.get(hash));
      refreshSection();
    }
  }
  function loadBranch(record){
    if(record.loaded||record.loading)return;
    record.loading=true;record.branch.dataset.navLoading="true";record.branch.querySelector(":scope > summary")?.setAttribute("aria-busy","true");
    getOutline(record.path).then(items=>installOutline(record,items)).catch(()=>{
      record.loading=false;record.branch.removeAttribute("data-nav-loading");record.branch.querySelector(":scope > summary")?.removeAttribute("aria-busy");record.outline.replaceChildren();
      const retry=node("button","navbtn nav-section-retry","Retry loading sections");retry.type="button";
      retry.addEventListener("click",()=>loadBranch(record));
      record.outline.append(node("span","nav-section-status","Sections unavailable here. Open the page to see its headings."),retry);showOutline(record,true);
    });
  }

  // Each directory item is a real child document, not a same-page heading.
  const contentPages = {"index.html":[{"path":"pages/overview-executive.html","title":"Onyx at a glance"},{"path":"pages/overview-game-roles.html","title":"Four roles, one organization"},{"path":"pages/overview-game-setting.html","title":"The frontier: Onyx"},{"path":"pages/overview-game-scales.html","title":"Two interconnected maps"},{"path":"pages/overview-game-loop.html","title":"The operating cycle"},{"path":"pages/overview-game-environment.html","title":"Environment as an active system"},{"path":"pages/overview-game-economy.html","title":"Resources, logistics and industry"},{"path":"pages/overview-game-science.html","title":"Research and technological discovery"},{"path":"pages/overview-game-citizens.html","title":"People, settlements and workforce"},{"path":"pages/overview-game-combat.html","title":"Deliberate tactical control"},{"path":"pages/overview-game-stakeholders.html","title":"Stakeholders, rights and consequences"},{"path":"pages/overview-game-modes.html","title":"Campaign and persistent multiplayer"},{"path":"pages/overview-game-identity.html","title":"What makes Deep Reserve different"}],"pages/onyx.html":[{"path":"pages/onyx-executive.html","title":"Onyx at a glance"},{"path":"pages/onyx-origin.html","title":"Planetary origin"},{"path":"pages/onyx-layers.html","title":"Vertical geography"},{"path":"pages/onyx-aeroliths.html","title":"Aerolith anatomy and buoyancy"},{"path":"pages/onyx-chemistry.html","title":"Atmospheric chemistry and visual identity"},{"path":"pages/onyx-luminescence.html","title":"The luminous biosphere — why light matters on Onyx"},{"path":"pages/onyx-resources.html","title":"Two modes of mineralization"},{"path":"pages/onyx-mechanics.html","title":"Operational systems and terraforming"},{"path":"pages/onyx-equipment.html","title":"Personnel and equipment"},{"path":"pages/onyx-sources.html","title":"Scientific basis and references"}],"pages/geography.html":[{"path":"pages/geography-brine-pools.html","title":"Brine Pools"}],"pages/fauna.html":[{"path":"pages/fauna-veil-drifters.html","title":"Veil Drifters"},{"path":"pages/fauna-brine-leech.html","title":"Brine Leech"},{"path":"pages/fauna-whorl-grazer.html","title":"Whorl Grazer"}],"pages/technology.html":[{"path":"pages/technology-materials.html","title":"Peryn™ structural composites"},{"path":"pages/technology-performance.html","title":"Strength, durability and service life"},{"path":"pages/technology-construction.html","title":"Rail-based robotic construction"},{"path":"pages/technology-power.html","title":"Cable-based power distribution"},{"path":"pages/technology-mobility.html","title":"Mobile settlements and expedition mechanics"},{"path":"pages/technology-suits.html","title":"Environmental protection suits (EPS)"},{"path":"pages/technology-maintenance.html","title":"Modular damage, repair and reuse"},{"path":"pages/technology-development.html","title":"Technology development"},{"path":"pages/technology-research.html","title":"Scientific basis and design status"}],"pages/campaign.html":[{"path":"pages/campaign-structure.html","title":"Structure"},{"path":"pages/campaign-chapters.html","title":"Chapters"}],"pages/characters.html":[{"path":"pages/characters-elias-varden.html","title":"Elias Varden"},{"path":"pages/characters-the-independent-landowner.html","title":"The Independent Landowner"},{"path":"pages/characters-deep-reserve-administrator.html","title":"Deep Reserve Administrator"},{"path":"pages/characters-r-d-director.html","title":"R&D Director"},{"path":"pages/characters-security-advisor.html","title":"Security Advisor"},{"path":"pages/characters-civilian-affairs-director.html","title":"Civilian Affairs Director"},{"path":"pages/characters-government-representative.html","title":"Government Representative"},{"path":"pages/characters-independent-research-institution.html","title":"Independent Research Institution"},{"path":"pages/characters-conservation-and-scientific-groups.html","title":"Conservation and scientific groups"}],"pages/branches.html":[{"path":"pages/branches-b1-the-settlement-question.html","title":"B1 · The settlement question"},{"path":"pages/branches-b2-purchasing-or-producing.html","title":"B2 · Purchasing or producing"},{"path":"pages/branches-b3-recognition-or-opposition.html","title":"B3 · Recognition or opposition"},{"path":"pages/branches-b4-preserve-or-relocate.html","title":"B4 · Preserve or relocate"},{"path":"pages/branches-b5-the-political-question.html","title":"B5 · The political question"}]};
  for(const [parent,entries] of Object.entries(contentPages)){
    const link=[...sidebar.querySelectorAll("a[data-link]")].find(a=>a.dataset.link===parent);
    if(!link)continue;
    const branch=node("details","chapter"),summary=node("summary"),children=node("div","missionlist");
    link.before(branch);summary.append(link);branch.append(summary,children);
    for(const entry of entries){const a=node("a","navbtn",entry.title);a.dataset.link=entry.path;a.href=new URL(entry.path,siteRoot).href;children.append(a);}
  }
  // Upgrade every registered page link, including mission and narrative
  // pages. Existing campaign chapter branches keep their authored missions.
  const links=[...sidebar.querySelectorAll("a[data-link]")];
  for(const link of links){
    const path=link.dataset.link;link.href=new URL(path,siteRoot).href;
    let branch=link.closest("summary")?.parentElement;
    const hasChildren=branch?.matches("details.chapter")||false;
    if(!hasChildren){
      branch=node("details","chapter nav-page-branch");
      const summary=node("summary"),children=node("div","missionlist nav-page-children");
      link.before(branch);summary.append(link);branch.append(summary,children);
    }else branch.classList.add("nav-page-branch");
    const children=branch.querySelector(":scope > .missionlist");
    const outline=node("nav","nav-page-outline");outline.setAttribute("aria-label","Page sections");
    const outlineShell=node("div","nav-outline-reveal"),outlineClip=node("div","nav-disclosure-clip");outlineShell.dataset.revealed="false";outlineShell.append(outlineClip);outlineClip.append(outline);outline.hidden=true;children.prepend(outlineShell);
    assignBranch(branch,path);
    const record={path,branch,link,outline,outlineShell,hasChildren,loaded:false,loading:false};
    pageBranches.set(path,record);
    if(path===current){link.classList.add("active");link.setAttribute("aria-current","page");}
  }

  let queued=false;
  function decodedHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return "";}}
  function updateSection(){
    queued=false;if(!localItems.length)return;
    const header=document.querySelector("header");
    const threshold=(header?.getBoundingClientRect().height||0)+28;
    let active=localItems[0]?.id;
    for(const item of localItems){if(item.element.getBoundingClientRect().top<=threshold)active=item.id;}
    if(window.scrollY+window.innerHeight>=document.documentElement.scrollHeight-2)active=localItems.at(-1)?.id;
    for(const [id,link] of headingLinks){
      const selected=id===active;link.classList.toggle("active",selected);
      if(selected)link.setAttribute("aria-current","location");else link.removeAttribute("aria-current");
    }
    // Highlight ancestor branches without reopening a branch deliberately
    // closed by the user while scrolling or inspecting another page.
    for(const d of sidebar.querySelectorAll(".nav-section-branch"))d.classList.toggle("contains-active",!!d.querySelector(".nav-section-link.active"));
  }
  function refreshSection(){if(!queued){queued=true;requestAnimationFrame(updateSection);}}
  function revealHash(){const link=headingLinks.get(decodedHash());if(link){reveal(link);saveState();}refreshSection();}
  const currentRecord=pageBranches.get(current);
  if(currentRecord){
    // The current page wins over any previously expanded sibling.
    reveal(currentRecord.link);
    installOutline(currentRecord,localOutline);
    revealHash();
  }
  // Initial restored state is laid out immediately, before enabling motion.
  saveState();requestAnimationFrame(()=>{animateNavigation=true;sidebar.classList.add("nav-motion-ready");});
  const settleReducedMotion=()=>{if(reduceMotion())for(const d of sidebar.querySelectorAll('details[data-nav-key][data-nav-expanded="false"][open]'))finishClose(d);};
  motionQuery.addEventListener("change",settleReducedMotion);window.addEventListener("onyx:settings",settleReducedMotion);
  window.addEventListener("scroll",refreshSection,{passive:true});
  window.addEventListener("hashchange",revealHash);
  window.addEventListener("resize",refreshSection);
  window.addEventListener("load",()=>{refreshSection();const hash=decodedHash(),target=hash&&document.getElementById(hash);if(hash.startsWith("nav-")&&target&&performance.getEntriesByType("navigation")[0]?.type==="navigate"&&Math.abs(target.getBoundingClientRect().top)>window.innerHeight)target.scrollIntoView({block:"start"});},{once:true});
  refreshSection();
  // Native documents still own their URLs and history. For a cross-page
  // TOC selection, prepare the destination outline in the *current* sidebar,
  // finish its accordion transition, then navigate; the destination page
  // already has the matching outline on first paint.
  let navigationIntent=0;
  const transferKey="deep-reserve-nav-transfer:"+siteRoot.href;
  const plainActivation=e=>e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey;
  function cancelPageTransition(){navigationIntent++;document.body.classList.remove("nav-page-leaving");}
  function restoreTransferredSidebar(){
    try{
      const raw=sessionStorage.getItem(transferKey);if(!raw)return;
      const record=JSON.parse(raw);
      if(record.href===location.href&&Date.now()-record.time<15000){
        sessionStorage.removeItem(transferKey);
        sidebar.scrollTop=record.top;
      }
    }catch{}
  }
  restoreTransferredSidebar();
  function delay(ms){return new Promise(resolve=>setTimeout(resolve,ms));}
  function disclosureTime(){
    const text=getComputedStyle(document.documentElement).getPropertyValue("--onyx-disclosure-duration").trim();
    const value=parseFloat(text);return Number.isFinite(value)?(text.endsWith("ms")?value:value*1000):340;
  }
  async function navigateFromSidebar(link,path){
    cancelPageTransition();const intent=navigationIntent,url=new URL(link.href,location.href);
    if(!animateNow()){const fresh=new URL(url);fresh.searchParams.set("__onyx_nav",PAGE_REVISION);location.assign(fresh.href);return;}
    const record=pageBranches.get(path);
    // Prepare offscreen. A closed destination grows from zero with all its
    // real headings, not an expanding placeholder followed by a sudden swap.
    if(record&&!record.loaded){
      try{
        const items=await Promise.race([getOutline(path),delay(850).then(()=>null)]);
        if(intent!==navigationIntent)return;
        if(items)installOutline(record,items);
      }catch{}
    }
    if(intent!==navigationIntent)return;
    reveal(link);
    // Apply the destination's selection styling before leaving this document.
    for(const a of sidebar.querySelectorAll("a[data-link].active,a[data-section].active"))a.classList.remove("active");
    const pageLink=pageBranches.get(path)?.link||link;
    pageLink.classList.add("active");if(link!==pageLink)link.classList.add("active");
    document.body.classList.add("nav-page-leaving");
    // Wait for both sibling collapse and destination expansion. CSS owns the
    // easing; this is only a bounded navigation gate.
    await delay(Math.max(200,disclosureTime()+48));
    if(intent!==navigationIntent)return;
    saveState();
    try{sessionStorage.setItem(transferKey,JSON.stringify({href:url.href,top:sidebar.scrollTop,time:Date.now()}));}catch{}
    const fresh=new URL(url);fresh.searchParams.set("__onyx_nav",PAGE_REVISION);location.assign(fresh.href);
  }
  // Prewarm outlines only when the pointer actually rests on a destination.
  let warmTimer=0;
  sidebar.addEventListener("pointerover",e=>{
    const link=e.target.closest("a[data-link]");if(!link||link.contains(e.relatedTarget))return;
    clearTimeout(warmTimer);const path=link.dataset.link;
    if(path&&path!==current)warmTimer=setTimeout(()=>getOutline(path).catch(()=>{}),120);
  });
  sidebar.addEventListener("pointerout",e=>{const link=e.target.closest("a[data-link]");if(link&&!link.contains(e.relatedTarget))clearTimeout(warmTimer);});
  window.addEventListener("pageshow",e=>{if(e.persisted){cancelPageTransition();restoreTransferredSidebar();refreshSection();}});
  sidebar.addEventListener("click",e=>{
    const summary=e.target.closest("summary"),branch=summary?.parentElement,link=e.target.closest("a[href]");
    if(!link){if(managed(branch)){e.preventDefault();cancelPageTransition();toggleBranch(branch);}return;}
    if(!plainActivation(e)||link.hasAttribute("download")||(link.target&&link.target!=="_self"))return;
    const path=link.dataset.link||link.dataset.sectionPage;
    if(path&&path!==current){
      e.preventDefault();navigateFromSidebar(link,path);return;
    }
    cancelPageTransition();
    if(link.dataset.link===current&&managed(branch)){e.preventDefault();toggleBranch(branch);}
    else if(link.dataset.sectionPage===current){reveal(link);saveState();}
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
    if (narrow.matches && !e.defaultPrevented && e.target.closest("a[href]")) setMobileNav(false);
  });
  // Wide tables remain locally scrollable, never force page-level scrolling.
  for (const wrap of document.querySelectorAll(".geo-table-wrap")) {
    wrap.tabIndex = 0;
    wrap.setAttribute("role", "region");
    wrap.setAttribute("aria-label", "Scrollable reference table");
  }
})();



