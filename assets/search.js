/* Full-text page search. The static index is generated from every authored HTML page. */
(() => {
  "use strict";
  const script=document.currentScript,root=new URL("../",script.src);
  const header=document.querySelector("header"),main=document.querySelector("main");
  if(!header||!main||header.querySelector(".site-search"))return;
  const stylesheet=document.createElement("link");
  stylesheet.rel="stylesheet";stylesheet.href=new URL("assets/search.css?v=1",root).href;document.head.append(stylesheet);
  const make=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
  const finder=make("div","site-search");finder.setAttribute("role","search");finder.setAttribute("aria-label","Search all pages");
  const field=make("div","site-search-field");
  const icon=make("span","site-search-icon");icon.setAttribute("aria-hidden","true");
  const input=make("input","site-search-input");input.type="search";input.placeholder="Search all pages…";input.setAttribute("aria-label","Search all page content");input.autocomplete="off";input.spellcheck=false;input.maxLength=160;
  input.setAttribute("role","combobox");input.setAttribute("aria-autocomplete","list");input.setAttribute("aria-expanded","false");input.setAttribute("aria-controls","site-search-results");
  const reset=make("button","site-search-reset","×");reset.type="button";reset.setAttribute("aria-label","Clear search");reset.hidden=true;
  const panel=make("div","site-search-panel");panel.hidden=true;
  const status=make("div","site-search-status");status.setAttribute("role","status");
  const list=make("div","site-search-results");list.id="site-search-results";list.setAttribute("role","listbox");
  panel.append(status,list);field.append(icon,input,reset);finder.append(field,panel);
  const toolbar=header.querySelector(".toolbar");if(toolbar)toolbar.before(finder);else header.append(finder);header.classList.add("with-site-search");

  const clearBar=make("div","site-highlight-control");clearBar.hidden=true;
  const clearStatus=make("span","site-highlight-count");clearStatus.setAttribute("role","status");
  const clearButton=make("button","site-highlight-clear","Clear highlights");clearButton.type="button";
  clearBar.append(clearStatus,clearButton);document.body.append(clearBar);
  const param="find";
  const wordChar=/[\p{L}\p{N}]/u;
  function fold(source,withMap=false){
    let text="",starts=[],ends=[],offset=0;
    for(const ch of String(source||"")){
      const next=offset+ch.length;
      for(const part of ch.normalize("NFKD").toLowerCase()){
        if(/\p{M}/u.test(part))continue;
        const val=wordChar.test(part)?part:" ";
        if(val===" "&&text.endsWith(" ")){if(withMap)ends[ends.length-1]=next;continue;}
        text+=val;
        if(withMap)for(let j=0;j<val.length;j++){starts.push(offset);ends.push(next);}
      }
      offset=next;
    }
    return withMap?{text,starts,ends}:text;
  }
  function queryParts(query){
    const phrase=fold(query).trim();
    return {phrase,tokens:[...new Set(phrase.split(" ").filter(Boolean))]};
  }
  function matchPositions(text,needle){
    const found=[];if(!needle)return found;
    let i=0;
    while((i=text.indexOf(needle,i))!==-1){
      // Short terms such as "in" or "O2" should match whole words, not every substring.
      if(needle.length>2||(!wordChar.test(text[i-1]||"")&&!wordChar.test(text[i+needle.length]||"")))found.push(i);
      i+=Math.max(1,needle.length);
    }
    return found;
  }
  function rangesFor(text,query){
    const {phrase,tokens}=queryParts(query);const mapped=fold(text,true),ranges=[];
    for(const needle of [...new Set([phrase,...tokens].filter(Boolean))]){
      for(const i of matchPositions(mapped.text,needle)){
        const start=mapped.starts[i],end=mapped.ends[i+needle.length-1];
        if(Number.isFinite(start)&&end>start)ranges.push([start,end]);
      }
    }
    ranges.sort((a,b)=>a[0]-b[0]||b[1]-a[1]);
    const merged=[];
    for(const r of ranges){const prev=merged.at(-1);if(prev&&r[0]<prev[1])prev[1]=Math.max(prev[1],r[1]);else merged.push(r);}
    return merged;
  }
  function fragmentForRanges(text,ranges,cls){
    const fragment=document.createDocumentFragment();let cursor=0;
    for(const [start,end] of ranges){
      if(start>cursor)fragment.append(document.createTextNode(text.slice(cursor,start)));
      fragment.append(make("mark",cls,text.slice(start,end)));cursor=end;
    }
    if(cursor<text.length)fragment.append(document.createTextNode(text.slice(cursor)));
    return fragment;
  }
  function markedFragment(text,query,cls){return fragmentForRanges(text,rangesFor(text,query),cls);}
  function makeExcerpt(record,query){
    const body=record.text||"",{phrase,tokens}=queryParts(query);
    if(!body)return "";
    const mapped=fold(body,true);
    let found=matchPositions(mapped.text,phrase)[0];
    if(found===undefined){
      for(const t of [...tokens].sort((a,b)=>b.length-a.length)){const pos=matchPositions(mapped.text,t)[0];if(pos!==undefined){found=pos;break;}}
    }
    if(found===undefined)return "";
    const hit=mapped.starts[found]||0,from=Math.max(0,hit-68),to=Math.min(body.length,hit+150);
    const start=from===0?0:(body.indexOf(" ",from)>=0?Math.min(hit,body.indexOf(" ",from)+1):from);
    let end=to===body.length?to:body.lastIndexOf(" ",to);if(end<=hit)end=to;
    return (start>0?"…":"")+body.slice(start,end)+(end<body.length?"…":"");
  }
  let indexTask=null;
  function loadIndex(){
    if(!indexTask)indexTask=fetch(new URL("assets/search-index.json?v=1",root),{credentials:"same-origin",cache:"no-cache"}).then(r=>{
      if(!r.ok)throw Error("Search index unavailable");return r.json();
    }).then(data=>data.pages.map(r=>({...r,foldTitle:fold(r.title),foldBody:fold(r.text),foldMeta:fold([r.title,r.pageTitle,r.group,r.aliases,r.number].join(" "))}))).catch(err=>{indexTask=null;throw err;});
    return indexTask;
  }
  let resultLinks=[],selected=-1,requestId=0,debounce=0,activeQuery="";
  function showPanel(on){
    panel.hidden=!on;input.setAttribute("aria-expanded",String(on));
    if(!on){input.removeAttribute("aria-activedescendant");selected=-1;}
  }
  function select(index,scroll=true){
    if(!resultLinks.length){selected=-1;return;}
    selected=Math.max(0,Math.min(index,resultLinks.length-1));
    resultLinks.forEach((link,i)=>link.setAttribute("aria-selected",String(i===selected)));
    input.setAttribute("aria-activedescendant",resultLinks[selected].id);
    if(scroll)resultLinks[selected].scrollIntoView({block:"nearest"});
  }
  function resultURL(record,query){
    const url=new URL(record.path,root),{phrase,tokens}=queryParts(query);
    let target=(record.sections||[]).find(s=>{
      const label=fold(s.title+" "+(s.aliases||""));
      return phrase.length>=3&&(label===phrase||label.includes(phrase)||tokens.every(t=>matchPositions(label,t).length));
    });
    if(target)url.hash=target.id;
    url.searchParams.set(param,query);return url.href;
  }
  async function search(){
    const query=input.value.trim(),{phrase,tokens}=queryParts(query),id=++requestId;
    reset.hidden=!input.value;
    resultLinks=[];list.replaceChildren();selected=-1;input.removeAttribute("aria-activedescendant");
    if(phrase.length<2){showPanel(false);return;}
    showPanel(true);status.textContent="Searching all pages…";
    try{
      const records=await loadIndex();if(id!==requestId||panel.hidden)return;
      const matches=records.filter(r=>tokens.every(t=>matchPositions(r.foldMeta+" "+r.foldBody,t).length));
      const score=r=>{
        let n=r.foldTitle===phrase?100:r.foldTitle.startsWith(phrase)?75:r.foldTitle.includes(phrase)?60:0;
        if(r.foldMeta.includes(phrase))n+=35;
        if(r.foldBody.includes(phrase))n+=20;
        n+=tokens.filter(t=>matchPositions(r.foldTitle,t).length).length*8;
        n+=Math.min(10,matchPositions(r.foldBody,phrase).length);
        return n;
      };
      matches.sort((a,b)=>score(b)-score(a)||a.title.localeCompare(b.title));
      status.textContent=matches.length?matches.length+" matching "+(matches.length===1?"page":"pages"):"No matching pages";
      for(const [i,r] of matches.entries()){
        const link=make("a","site-search-result");link.href=resultURL(r,query);link.id="site-search-result-"+i;link.setAttribute("role","option");link.setAttribute("aria-selected","false");
        const title=make("strong","site-search-result-title");title.append(markedFragment((r.number?r.number+" · ":"")+r.title,query,"site-search-preview-mark"));
        const group=make("small","site-search-result-context",r.group);
        const excerpt=make("span","site-search-excerpt");const snippet=makeExcerpt(r,query);
        if(snippet)excerpt.append(markedFragment(snippet,query,"site-search-preview-mark"));else excerpt.textContent="Matched page title or topic keyword";
        link.append(title,group,excerpt);list.append(link);resultLinks.push(link);
      }
      if(resultLinks.length)select(0,false);
    }catch(error){if(id===requestId){status.textContent="Search is unavailable. Try again shortly.";console.warn("Deep Reserve search",error);}}
  }
  function dismiss(){clearTimeout(debounce);requestId++;showPanel(false);}
  function queueSearch(){clearTimeout(debounce);reset.hidden=!input.value;debounce=setTimeout(search,100);}
  input.addEventListener("input",queueSearch);
  input.addEventListener("focus",()=>{if(input.value.trim().length>=2)queueSearch();else loadIndex().catch(()=>{});});
  input.addEventListener("keydown",event=>{
    if(event.key==="Escape"){event.preventDefault();dismiss();return;}
    if(event.key==="ArrowDown"){event.preventDefault();if(panel.hidden)search();else select(selected+1);return;}
    if(event.key==="ArrowUp"){event.preventDefault();if(!panel.hidden)select(selected-1);return;}
    if(event.key==="Enter"){event.preventDefault();if(!panel.hidden&&resultLinks[selected])location.href=resultLinks[selected].href;else search();}
  });
  document.addEventListener("pointerdown",e=>{if(!finder.contains(e.target))dismiss();});
  finder.addEventListener("focusout",e=>{if(e.relatedTarget&&!finder.contains(e.relatedTarget))dismiss();});

  // Highlight text nodes rather than replacing HTML. Existing event listeners,
  // heading IDs, interactive models and links remain intact.
  function removeMarks(){
    const parents=new Set();
    for(const mark of main.querySelectorAll("mark.site-content-highlight")){
      const parent=mark.parentNode;parents.add(parent);mark.replaceWith(document.createTextNode(mark.textContent));
    }
    for(const parent of parents)parent.normalize();
  }
  function clearHighlights(){
    activeQuery="";removeMarks();clearBar.hidden=true;
    const url=new URL(location.href);if(url.searchParams.has(param)){url.searchParams.delete(param);history.replaceState(history.state,"",url.href);}
    input.value="";reset.hidden=true;showPanel(false);requestId++;clearTimeout(debounce);
  }
  clearButton.addEventListener("click",()=>{clearHighlights();main.focus({preventScroll:true});});
  reset.addEventListener("click",()=>{clearHighlights();input.focus();});
  function revealDetails(mark){
    const ancestors=[];for(let d=mark.closest("details:not([open])");d;d=d.parentElement?.closest("details:not([open])"))ancestors.unshift(d);
    for(const d of ancestors)d.open=true;
  }
  function applyHighlights(query,scroll){
    removeMarks();activeQuery=query;
    const parts=queryParts(query);if(parts.phrase.length<2){clearBar.hidden=true;return;}
    // Match entire text runs inside semantic blocks. Inline elements such as
    // a subscript (CO<sub>2</sub>) or an emphasized word may split a query
    // across several DOM text nodes, so map each match back to its original
    // nodes without replacing markup or event listeners.
    const walker=document.createTreeWalker(main,NodeFilter.SHOW_TEXT,{
      acceptNode(n){const p=n.parentElement;if(!p||p.closest("script,style,noscript,nav,aside,header,footer,button,input,select,textarea,svg,canvas,dialog,[contenteditable],.crumb,.nav-breadcrumb,mark.site-content-highlight"))return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;}
    });
    const runs=[];
    while(walker.nextNode()){
      const n=walker.currentNode,block=n.parentElement.closest("p,li,td,th,h1,h2,h3,h4,h5,h6,figcaption,dt,dd,blockquote,pre,div,section,article,main")||main;
      let run=runs.at(-1);if(!run||run.block!==block){run={block,text:"",nodes:[]};runs.push(run);}
      const start=run.text.length;run.text+=n.textContent;run.nodes.push({node:n,start,end:run.text.length});
    }
    let matchCount=0;
    for(const run of runs){
      const ranges=rangesFor(run.text,query);matchCount+=ranges.length;
      for(const item of run.nodes){
        const local=ranges.filter(([a,b])=>a<item.end&&b>item.start).map(([a,b])=>[Math.max(a,item.start)-item.start,Math.min(b,item.end)-item.start]);
        if(local.length)item.node.replaceWith(fragmentForRanges(item.node.textContent,local,"site-content-highlight"));
      }
    }
    const marks=[...main.querySelectorAll("mark.site-content-highlight")];
    clearStatus.textContent=matchCount?matchCount+" highlighted "+(matchCount===1?"match":"matches"):"Topic match · no text highlights";
    clearBar.hidden=false;
    if(!scroll||!marks.length)return;
    let target=null;try{const hash=decodeURIComponent(location.hash.slice(1));if(hash)target=document.getElementById(hash);}catch{}
    const first=target||marks.find(m=>fold(m.textContent).includes(parts.phrase))||marks[0];
    revealDetails(first);
    // Let the newly opened accordion and highlighted text take their layout.
    requestAnimationFrame(()=>requestAnimationFrame(()=>first.scrollIntoView({block:target?"start":"center",behavior:"instant"})));
  }
  function readQuery(scroll){
    const q=(new URL(location.href).searchParams.get(param)||"").slice(0,160);
    if(q===activeQuery)return;
    input.value=q;reset.hidden=!q;applyHighlights(q,scroll);
  }
  readQuery(true);window.addEventListener("popstate",()=>readQuery(true));
})();