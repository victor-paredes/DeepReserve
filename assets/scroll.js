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
