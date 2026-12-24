/* Restore the scroll position of each native HTML page. */
(() => {
  "use strict";
  const sidebar = document.getElementById("side");
  const pathname = location.origin + location.pathname;
  document.getElementById("print").addEventListener("click",()=>window.print());
  // Each tab is a real URL. History state is the primary scroll store, with
  // per-URL session storage as a backup. No JSON navigation or default-page reset.
  const scrollKey = () => "deep-reserve-scroll-v5:" + pathname + location.hash;
  let pending = false;
  let restoring = false;
  function rememberScroll() {
    if (restoring) return;
    const record = {path:pathname, hash:location.hash, y:window.scrollY, x:window.scrollX, sidebar:sidebar.scrollTop};
    try { history.replaceState({...history.state, deepReserveViewport:record},""); } catch {}
    try { sessionStorage.setItem(scrollKey(),[record.x,record.y,record.sidebar].join(",")); } catch {}
  }
  function requestRemember() {
    if (restoring || pending) return;
    pending = true;
    requestAnimationFrame(() => {pending=false; rememberScroll();});
  }
  function getSavedScroll() {
    const h = history.state?.deepReserveViewport;
    if (h && h.path === pathname && h.hash === location.hash &&
        [h.x,h.y,h.sidebar].every(Number.isFinite)) return h;
    const navType = performance.getEntriesByType("navigation")[0]?.type;
    // For ordinary new navigation, browser opens normally; reload/back restores.
    if (navType === "reload" || navType === "back_forward") {
      try {
        const v = sessionStorage.getItem(scrollKey());
        if (v) {
          const [x,y,s] = v.split(",").map(Number);
          if ([x,y,s].every(Number.isFinite)) return {x,y,sidebar:s};
        }
      } catch {}
    }
    return null;
  }
  function jumpToSaved(record) {
    window.scrollTo(record.x,record.y);
    sidebar.scrollTop = record.sidebar;
  }
  function restoreScroll() {
    const record = getSavedScroll();
    if (!record) return;
    restoring=true;
    try { history.scrollRestoration="manual"; } catch {}
    // Explicit width/height on every source image reserves space before loading.
    // First restore immediately, then after layout; last restore when load completes.
    jumpToSaved(record);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!restoring) return;
      jumpToSaved(record);
      const finish=()=>{
        if (!restoring) return;
        jumpToSaved(record);
        restoring=false;
        rememberScroll();
      };
      if (document.readyState==="complete") finish();
      else {
        window.addEventListener("load",finish,{once:true});
        setTimeout(finish,1000);
      }
    }));
  }
  // Animate only deliberate navigation to a section on the current page.
  // Saved positions, reloads, cross-page links and browser history stay native.
  document.addEventListener("click", event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey ||
        event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
    if (!link || link.hasAttribute("download") ||
        (link.target && link.target !== "_self")) return;
    const url = new URL(link.href, location.href);
    const canonicalPath = value => value.replace(/\/index\.html$/, "/");
    if (!url.hash || url.origin !== location.origin ||
        canonicalPath(url.pathname) !== canonicalPath(location.pathname) ||
        url.search !== location.search) return;

    let id;
    try { id = decodeURIComponent(url.hash.slice(1)); } catch { return; }
    const target = document.getElementById(id);
    if (!target) return;

    event.preventDefault();
    cancelRestore();
    rememberScroll();
    if (location.hash !== url.hash) {
      // Retain the current pathname so the root and index.html are interchangeable.
      try { history.pushState(null, "", location.pathname + location.search + url.hash); }
      catch { location.hash = url.hash; return; }
    }

    // Match the current header height instead of hiding a heading beneath it.
    const header = document.querySelector("header");
    const headerPosition = header ? getComputedStyle(header).position : "";
    const headerOffset = header && (headerPosition === "sticky" || headerPosition === "fixed")
      ? header.getBoundingClientRect().height + 16 : 12;
    const margin = parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
    const top = Math.max(0, window.scrollY + target.getBoundingClientRect().top -
      Math.max(headerOffset, margin));
    const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({top, behavior: reduceMotion ? "instant" : "smooth"});
  });

  // If user starts interacting before a delayed image load, never yank the view back.
  function cancelRestore() { if (restoring) {restoring=false;} }
  for (const name of ["wheel","touchstart","pointerdown","keydown"]) {
    window.addEventListener(name,cancelRestore,{passive:true});
  }
  window.addEventListener("scroll",requestRemember,{passive:true});
  sidebar.addEventListener("scroll",requestRemember,{passive:true});
  window.addEventListener("pagehide",()=>{
    rememberScroll();
  });
  document.addEventListener("visibilitychange",()=>{
    if (document.visibilityState==="hidden") {
        rememberScroll();
    }
  });
  window.addEventListener("beforeunload",rememberScroll);
  restoreScroll();
})();
