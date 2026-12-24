/* Onyx UI components — shared by every page. Native select values remain form-compatible;
   the visible combobox and its menu are entirely drawn by the website. */
(() => {
"use strict";
if(window.OnyxUI)return;
const enhanced=new WeakMap(), live=new Set();
let uid=0, opened=null;
const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e;};
function dropdown(select){
 if(enhanced.has(select)||select.multiple||select.size>1)return enhanced.get(select);
 const wrap=el("div","onyx-select"), trigger=el("button","onyx-select-trigger"),value=el("span","onyx-select-value"),arrow=el("span","onyx-select-arrow");
 const menu=el("div","onyx-select-menu");
 trigger.type="button";trigger.setAttribute("role","combobox");trigger.setAttribute("aria-haspopup","listbox");trigger.setAttribute("aria-expanded","false");
 menu.id="onyx-list-"+(++uid);menu.setAttribute("role","listbox");menu.hidden=true;menu.tabIndex=-1;
 trigger.setAttribute("aria-controls",menu.id);arrow.setAttribute("aria-hidden","true");trigger.append(value,arrow);
 const associated=[...select.labels||[]];
 const label=select.getAttribute("aria-label")||associated.map(l=>l.textContent.trim()).join(" ")||select.name||"Choose an option";
 trigger.id="onyx-trigger-"+(++uid);for(const l of associated)if(l.htmlFor)l.htmlFor=trigger.id;
 trigger.setAttribute("aria-label",label);menu.setAttribute("aria-label",label);
 if(select.hasAttribute("aria-labelledby"))trigger.setAttribute("aria-labelledby",select.getAttribute("aria-labelledby"));
 select.before(wrap);wrap.append(select,trigger,menu);
 select.classList.add("onyx-select-native");select.tabIndex=-1;select.setAttribute("aria-hidden","true");
 let items=[],active=-1,typeBuffer="",lastType=0;
 function resetItems(){items=[];menu.replaceChildren();
  for(const child of select.children){
   const options=child.tagName==="OPTGROUP"?[...child.children]:[child];
   if(child.tagName==="OPTGROUP"){const group=el("div","onyx-select-group",child.label);group.setAttribute("role","presentation");menu.append(group);}
   for(const opt of options){if(opt.tagName!=="OPTION"||opt.hidden)continue;
    const item=el("div","onyx-select-option",opt.label),index=[...select.options].indexOf(opt);
    const disabled=opt.disabled||opt.parentElement.disabled===true&&opt.parentElement.tagName==="OPTGROUP";
    item.id=menu.id+"-option-"+index;item.dataset.index=String(index);item.setAttribute("role","option");item.setAttribute("aria-disabled",String(disabled));menu.append(item);
    items.push({node:item,index,disabled});
   }
  }
  sync();
 }
 function sync(){
  const opt=select.options[select.selectedIndex];value.textContent=opt?opt.label:"Select an option";
  trigger.disabled=select.disabled;trigger.setAttribute("aria-expanded",String(!menu.hidden));trigger.setAttribute("aria-required",String(select.required));
  for(const item of items)item.node.setAttribute("aria-selected",String(item.index===select.selectedIndex));
  if(select.disabled)close();
 }
 function setActive(i){
  active=i;for(let n=0;n<items.length;n++)items[n].node.classList.toggle("is-active",n===i);
  if(i<0){trigger.removeAttribute("aria-activedescendant");return;}
  const node=items[i].node;trigger.setAttribute("aria-activedescendant",node.id);
  if(node.offsetTop<menu.scrollTop)menu.scrollTop=node.offsetTop;
  else if(node.offsetTop+node.offsetHeight>menu.scrollTop+menu.clientHeight)menu.scrollTop=node.offsetTop+node.offsetHeight-menu.clientHeight;
 }
 function move(dir){let i=active;for(let n=0;n<items.length;n++){i=(i+dir+items.length)%items.length;if(!items[i].disabled){setActive(i);return;}}}
 function position(){
  const r=trigger.getBoundingClientRect(), dialog=wrap.closest(".onyx-settings-body")||wrap.closest("dialog"),bounds=dialog?dialog.getBoundingClientRect():{top:0,bottom:innerHeight};
  const below=Math.max(0,Math.min(innerHeight,bounds.bottom)-r.bottom-12),above=Math.max(0,r.top-Math.max(0,bounds.top)-12);
  const preferred=Math.min(260,Math.max(64,menu.scrollHeight+2));const flip=below<preferred&&above>below;
  wrap.classList.toggle("opens-up",flip);menu.style.maxHeight=Math.max(54,Math.min(260,flip?above:below))+"px";
 }
 function open(){
  if(trigger.disabled||!items.some(x=>!x.disabled))return;
  if(opened&&opened!==api)opened.close();
  opened=api;menu.hidden=false;wrap.classList.add("is-open");sync();position();
  let selected=items.findIndex(x=>x.index===select.selectedIndex&&!x.disabled);
  setActive(selected>=0?selected:items.findIndex(x=>!x.disabled));
 }
 function close(){
  if(menu.hidden)return;
  menu.hidden=true;wrap.classList.remove("is-open","opens-up");trigger.setAttribute("aria-expanded","false");trigger.removeAttribute("aria-activedescendant");
  if(opened===api)opened=null;
 }
 function choose(i){
  const item=items[i];if(!item||item.disabled)return;
  if(select.selectedIndex!==item.index){select.selectedIndex=item.index;select.dispatchEvent(new Event("input",{bubbles:true}));select.dispatchEvent(new Event("change",{bubbles:true}));}
  sync();close();trigger.focus({preventScroll:true});
 }
 const api={element:wrap,select,trigger,close,sync,position};
 enhanced.set(select,api);live.add(api);resetItems();
 trigger.addEventListener("click",()=>menu.hidden?open():close());
 trigger.addEventListener("keydown",e=>{
  const k=e.key;
  if(k==="Tab"){close();return;}if(k==="Escape"&&!menu.hidden){e.preventDefault();e.stopPropagation();close();return;}
  if(["ArrowDown","ArrowUp","Home","End","Enter"," "].includes(k)){
   e.preventDefault();
   if(menu.hidden){open();if(k==="Home")setActive(items.findIndex(x=>!x.disabled));if(k==="End")setActive(items.findLastIndex(x=>!x.disabled));return;}
   if(k==="Enter"||k===" "){choose(active);return;}
   if(k==="Home")setActive(items.findIndex(x=>!x.disabled));else if(k==="End")setActive(items.findLastIndex(x=>!x.disabled));else move(k==="ArrowDown"?1:-1);return;
  }
  if(k.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey){e.preventDefault();if(menu.hidden)open();if(Date.now()-lastType>700)typeBuffer="";typeBuffer+=k.toLowerCase();lastType=Date.now();const i=items.findIndex(x=>!x.disabled&&x.node.textContent.toLowerCase().startsWith(typeBuffer));if(i!==-1)setActive(i);}
 });
 menu.addEventListener("pointerdown",e=>{if(e.pointerType==="mouse")e.preventDefault();});
 menu.addEventListener("click",e=>{const n=e.target.closest(".onyx-select-option");if(n)choose(items.findIndex(x=>x.node===n));});
 menu.addEventListener("pointermove",e=>{const n=e.target.closest(".onyx-select-option"),i=items.findIndex(x=>x.node===n);if(i>=0&&!items[i].disabled&&active!==i)setActive(i);});
 select.addEventListener("change",sync);select.addEventListener("input",sync);
 select.addEventListener("invalid",e=>{e.preventDefault();trigger.focus();trigger.setAttribute("aria-invalid","true");});
 select.addEventListener("change",()=>trigger.removeAttribute("aria-invalid"));
 const observer=new MutationObserver(resetItems);observer.observe(select,{childList:true,subtree:true,attributes:true,attributeFilter:["disabled","label","selected","hidden","required"]});
 api.destroy=()=>{observer.disconnect();live.delete(api);if(opened===api)close();};
 return api;
}
function selectField({label,options,value,onChange}){
 const field=el("div","onyx-field"),caption=el("label","onyx-field-label",label),s=el("select");s.id="onyx-field-"+(++uid);s.setAttribute("aria-label",label);caption.htmlFor=s.id;
 for(const option of options){const o=new Option(option.label,option.value);o.disabled=!!option.disabled;s.add(o);}
 if(value!==undefined)s.value=value;
 s.addEventListener("change",()=>onChange?.(s.value));field.append(caption,s);const api=dropdown(s);caption.htmlFor=api.trigger.id;
 caption.addEventListener("click",()=>api.trigger.focus());return field;
}
function checkbox({label,checked=false,onChange,disabled=false}){
 const tile=el("label","onyx-check"),input=el("input"),caption=el("span","onyx-check-text",label);input.type="checkbox";input.checked=checked;input.disabled=disabled;input.addEventListener("change",()=>onChange?.(input.checked));tile.append(input,caption);return tile;
}
function button({label,onClick,variant="",className=""}){
 const b=el("button",["onyx-button",variant,className].filter(Boolean).join(" "),label);b.type="button";b.addEventListener("click",()=>onClick?.());return b;
}
function scan(root=document){if(root.matches?.("select"))dropdown(root);root.querySelectorAll?.("select").forEach(dropdown);}
 document.addEventListener("pointerdown",e=>{if(opened&&!opened.element.contains(e.target))opened.close();});
 document.addEventListener("focusin",e=>{if(opened&&!opened.element.contains(e.target))opened.close();});
 document.addEventListener("scroll",()=>opened?.position(),true);window.addEventListener("resize",()=>opened?.position());
 document.addEventListener("reset",()=>requestAnimationFrame(()=>live.forEach(x=>x.sync())));
 document.addEventListener("close",()=>opened?.close(),true);
 function init(){scan();new MutationObserver(records=>{for(const r of records)for(const n of r.addedNodes)if(n.nodeType===1)scan(n);for(const api of live)if(!api.element.isConnected)api.destroy();}).observe(document.body,{childList:true,subtree:true});}
 window.OnyxUI=Object.freeze({dropdown,selectField,checkbox,button,scan});
 if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init,{once:true});else init();
})();
