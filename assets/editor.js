/*
 * Deep Reserve — local page editing and reload continuity.
 * Content lives in normal HTML files, not in this script.
 * The only browser data stored is an optional per-page draft and scroll position.
 */
(() => {
  "use strict";
  const main = document.getElementById("main");
  const sidebar = document.getElementById("side");
  const editButton = document.getElementById("editPage");
  const saveButton = document.getElementById("saveHtml");
  const discardButton = document.getElementById("discardDraft");
  const status = document.getElementById("saveStatus");
  const filename = document.body.dataset.page.split("/").pop();
  const pathname = location.origin + location.pathname;
  const draftKey = "deep-reserve-draft-v5:" + pathname;
  const original = main.innerHTML;
  // A source fingerprint prevents older browser drafts from masking direct HTML edits.
  function fingerprint(text) {
    let h = 2166136261;
    for (let i=0; i<text.length; i++) {
      h ^= text.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return (h>>>0).toString(36) + ":" + text.length;
  }
  const sourceId = fingerprint(original);
  let editing = false;
  let dirty = false;
  let draftStored = false;
  let draftTimer;
  let lastStatus = "";

  function setStatus(text) { lastStatus = text; status.textContent = text; }
  function cleanMain(node) {
    const copy = node.cloneNode(true);
    copy.querySelectorAll("[data-dr-editable]").forEach(el => {
      el.removeAttribute("contenteditable");
      el.removeAttribute("data-dr-editable");
      el.removeAttribute("spellcheck");
    });
    copy.querySelectorAll("[data-dr-editor-bar]").forEach(el => el.remove());
    return copy;
  }
  function restoreDraft() {
    try {
      const stored = localStorage.getItem(draftKey);
      if (!stored) return;
      const split = stored.indexOf("\n");
      if (split < 0 || stored.slice(0,split) !== sourceId) {
        // New source file: only the actual HTML is authoritative.
        localStorage.removeItem(draftKey);
        return;
      }
      main.innerHTML = stored.slice(split+1);
      dirty = main.innerHTML !== original;
      draftStored = dirty;
      discardButton.hidden = !dirty;
      if (dirty) setStatus("Browser draft restored");
    } catch (_) { /* Private/file storage may be unavailable. */ }
  }
  function storeDraft(announce=true) {
    clearTimeout(draftTimer);
    const current = cleanMain(main).innerHTML;
    dirty = current !== original;
    discardButton.hidden = !dirty;
    try {
      if (dirty) localStorage.setItem(draftKey, sourceId+"\n"+current);
      else localStorage.removeItem(draftKey);
      draftStored = dirty;
      if (announce) setStatus(dirty ? "Draft saved locally · Save HTML to keep" : "");
    } catch (_) {
      draftStored = false;
      if (announce) setStatus(dirty ? "Unsaved changes · use Save HTML" : "");
    }
    return current;
  }
  restoreDraft();

  const editSelector = "h1,h2,h3,h4,p,ul,ol,th,td,figcaption,.eyebrow,.crumb,.art-caption,.tag,.geo-mini,.math,.geo-source a";
  function toggleEditing(value) {
    editing = value;
    document.body.classList.toggle("editing",value);
    editButton.textContent = value ? "Done editing" : "Edit page";
    editButton.setAttribute("aria-pressed", String(value));
    if (value) {
      const bar = document.createElement("div");
      bar.className = "page-editor-bar";
      bar.dataset.drEditorBar = "";
      bar.textContent = "Click text to edit it directly. Press Enter in a list to add a point. Done editing returns to reading view; Save HTML downloads this actual page.";
      main.prepend(bar);
      for (const el of main.querySelectorAll(editSelector)) {
        // Don't create nested editing regions.
        if (el.parentElement.closest(editSelector)) continue;
        el.setAttribute("contenteditable","true");
        el.setAttribute("data-dr-editable","");
        el.setAttribute("spellcheck","true");
      }
      if (!dirty) setStatus("Editing this page");
    } else {
      for (const el of main.querySelectorAll("[data-dr-editable]")) {
        el.removeAttribute("contenteditable");
        el.removeAttribute("data-dr-editable");
        el.removeAttribute("spellcheck");
      }
      main.querySelector("[data-dr-editor-bar]")?.remove();
      storeDraft();
    }
  }
  editButton.addEventListener("click", () => toggleEditing(!editing));
  main.addEventListener("input", () => {
    if (!editing) return;
    dirty = true;
    setStatus("Editing…");
    clearTimeout(draftTimer);
    draftTimer = setTimeout(storeDraft,180);
  });
  main.addEventListener("click", e => {
    if (editing && e.target.closest("a")) e.preventDefault();
  });
  // Paste plain text to avoid importing Office/website markup into the source.
  main.addEventListener("paste", e => {
    if (!editing || !e.target.closest("[data-dr-editable]")) return;
    const text = e.clipboardData?.getData("text/plain");
    if (typeof text !== "string") return;
    e.preventDefault();
    if (!document.execCommand("insertText", false, text)) {
      const s = getSelection();
      if (s?.rangeCount) {
        const r = s.getRangeAt(0);
        r.deleteContents();
        r.insertNode(document.createTextNode(text));
        r.collapse(false);
        s.removeAllRanges();
        s.addRange(r);
      }
      storeDraft();
    }
  });
  discardButton.addEventListener("click", () => {
    if (!confirm("Discard changes to this page and restore its saved HTML source?")) return;
    if (editing) toggleEditing(false);
    main.innerHTML = original;
    storeDraft(false);
    setStatus("Restored original source");
  });

  saveButton.addEventListener("click", () => {
    if (editing) toggleEditing(false);
    storeDraft(false);
    const copy = document.documentElement.cloneNode(true);
    copy.querySelector("#main").replaceWith(cleanMain(main));
    copy.querySelector("#side").innerHTML = "";
    copy.querySelector("#side").classList.remove("hide-mobile");
    copy.querySelector("body").classList.remove("editing");
    copy.querySelector("#editPage").textContent = "Edit page";
    copy.querySelector("#editPage").removeAttribute("aria-pressed");
    copy.querySelector("#saveStatus").textContent = "";
    copy.querySelector("#discardDraft").setAttribute("hidden","");
    copy.querySelector("#mobileNav").setAttribute("aria-expanded","true");
    const title = copy.querySelector("#main h1")?.textContent.trim();
    if (title) copy.querySelector("title").textContent = title + " — Deep Reserve";
    const blob = new Blob(["<!doctype html>\n"+copy.outerHTML], {type:"text/html;charset=utf-8"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url; a.download = filename;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url),1500);
    setStatus("Saved " + filename + " · replace " + document.body.dataset.page);
  });
  document.getElementById("print").addEventListener("click",()=>window.print());

  // Each tab is a real URL. History state is the primary scroll store, with
  // per-URL session storage as a backup. No JSON navigation or default-page reset.
  const scrollKey = () => "deep-reserve-scroll-v5:" + pathname + location.hash;
  let pending = false;
  let restoring = false;
  let restoredFrom = null;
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
    restoredFrom=record;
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
        restoredFrom=null;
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
  function cancelRestore() { if (restoring) {restoring=false;restoredFrom=null;} }
  for (const name of ["wheel","touchstart","pointerdown","keydown"]) {
    window.addEventListener(name,cancelRestore,{passive:true});
  }
  window.addEventListener("scroll",requestRemember,{passive:true});
  sidebar.addEventListener("scroll",requestRemember,{passive:true});
  window.addEventListener("pagehide",()=>{
    if (editing || dirty) storeDraft(false);
    rememberScroll();
  });
  document.addEventListener("visibilitychange",()=>{
    if (document.visibilityState==="hidden") {
      if (editing || dirty) storeDraft(false);
      rememberScroll();
    }
  });
  window.addEventListener("beforeunload",e=>{
    if (editing || dirty) storeDraft(false);
    rememberScroll();
    if (dirty&&!draftStored&&lastStatus.indexOf("Saved ")!==0) {
      e.preventDefault(); e.returnValue="";
    }
  });
  restoreScroll();
})();
