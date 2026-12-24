/* Onyx atmospheric atlas scene. All UI controls use OnyxUI, all 3D geometry
   and layer transitions use OnyxDiagram; scientific/scenario data is JSON. */
(() => {
"use strict";
const root=document.querySelector("[data-onyx-atlas]");if(!root)return;
const ui=window.OnyxUI,core=window.OnyxDiagram;if(!ui||!core){root.querySelector(".atlas-loading").textContent="Atlas framework unavailable.";return;}
const {rgba,clamp,mix}=core;
const $=(s)=>root.querySelector(s);
const text=(tag,cls,value)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(value!==undefined)e.textContent=value;return e;};
const fract=n=>n-Math.floor(n);
const hash=n=>fract(Math.sin(n*127.1+45.4)*43758.5453);
const base=new URL(".",document.currentScript.src);
core.loadScene(new URL("atmosphere.json",base)).then(init).catch(err=>{console.error(err);$(".atlas-loading").textContent="Atlas data unavailable. The reference table remains below.";});
function init(bundle){
 const {scene,palette}=bundle,items=scene.groups.flatMap(g=>g.items),byId=Object.fromEntries(items.map(i=>[i.id,i]));
 let depth=.31,selected=null,scenario=scene.scenarios[0],diagram;
 const technicalFont=getComputedStyle(root).getPropertyValue("--body-font").trim()||"system-ui";
 const checks=new Map(),bands=new Map(),readings=new Map();
 const canvas=$(".atlas-canvas"),controls=$(".atlas-groups"),probe=$(".atlas-depth"),stage=$(".atlas-stage");
 function updateDetails(){
  const band=scene.layers.find(l=>depth>=l.range[0]&&depth<l.range[1])||scene.layers.at(-1);
  $(".atlas-region").textContent=band.name;$(".atlas-environment").textContent=band.environment;$(".atlas-operations").textContent=band.operations;$(".atlas-hazard").textContent=band.hazard;
  $(".atlas-depth-value").textContent=Math.round(depth*100)+"% · "+band.name;probe.value=String(Math.round(depth*100));probe.setAttribute("aria-valuetext",band.name+", "+Math.round(depth*100)+" percent schematic descent");
  $(".atlas-scenario-note").textContent=scenario.note;
  for(const [id,row] of readings){const on=checks.get(id)?.checked;let v=band[id]||"Unspecified";if(id==="visibility"&&scenario.id!=="frontier")v+=" · scenario adjusted";if(id==="aerosols"&&scenario.id!=="frontier")v+=" · scenario adjusted";row.value.textContent=on?v:"Off";row.element.classList.toggle("is-off",!on);}
  for(const [id,button] of bands){const active=id===band.id;button.classList.toggle("is-selected",active);button.setAttribute("aria-pressed",String(active));}
  const detail=$(".atlas-object");detail.hidden=!selected;
  if(selected){$(".atlas-object-name").textContent=selected.name;$(".atlas-object-detail").textContent=selected.detail;}
 }
 function selectDepth(v){depth=clamp(v,0,.999);selected=null;updateDetails();diagram.request();}
 function selectObject(obj){selected=obj;depth=clamp(obj.y,0,.999);updateDetails();diagram.request();}
 for(const band of scene.layers){const b=ui.button({label:band.name,className:"atlas-band",onClick:()=>selectDepth((band.range[0]+band.range[1])/2)});b.style.top=(band.range[0]*100)+"%";b.style.height=((band.range[1]-band.range[0])*100)+"%";b.setAttribute("aria-pressed","false");b.setAttribute("aria-label",band.name);b.replaceChildren(text("span","atlas-band-title",band.name),text("span","atlas-band-short",({upper:"Upper air",archipelago:"Archipelago",veil:"The Veil",deep:"Deep air",crust:"Crust"})[band.id]||band.name));const sub=text("span","atlas-band-note",band.id==="archipelago"?"~1–2 bar":band.id==="crust"?"Solid terrain":band.id==="upper"?"Thinner air":band.id==="veil"?"Dense haze":"High pressure");b.append(sub);$(".atlas-bands").append(b);bands.set(band.id,b);}
 for(const group of scene.groups){const fieldset=text("fieldset","atlas-group"),legend=text("legend","",group.name);fieldset.append(legend);for(const item of group.items){const tile=ui.checkbox({label:item.label,checked:item.initial,onChange:on=>{diagram.setLayer(item.id,on);if(selected&&selected.layer===item.id&&!on)selected=null;updateDetails();}});const input=tile.querySelector("input");checks.set(item.id,input);const dot=text("i","atlas-color");dot.style.background=palette[item.color]||palette.accent;dot.setAttribute("aria-hidden","true");tile.append(dot);fieldset.append(tile);}controls.append(fieldset);}
 for(const id of scene.profiles){const row=text("div","atlas-reading"),label=text("span","",byId[id].label),dot=text("i","atlas-color"),value=text("strong","","Off");dot.style.background=palette[byId[id].color];label.prepend(dot);row.append(label,value);$(".atlas-readings").append(row);readings.set(id,{element:row,value});}
 $(".atlas-scenario").append(ui.selectField({label:"Scenario",options:scene.scenarios.map(s=>({value:s.id,label:s.label})),value:scenario.id,onChange:id=>{scenario=scene.scenarios.find(s=>s.id===id);updateDetails();diagram.request();}}));
 $(".atlas-quality").append(ui.selectField({label:"Effect quality",options:[{value:"standard",label:"Standard"},{value:"economy",label:"Economy"}],value:"standard",onChange:v=>diagram.setQuality(v)}));
 $(".atlas-speed").append(ui.selectField({label:"Weather speed",options:[{value:"0.5",label:"0.5×"},{value:"1",label:"1×"},{value:"2",label:"2×"}],value:"1",onChange:v=>diagram.setSpeed(v)}));
 const pause=ui.button({label:"Pause weather",className:"atlas-pause",onClick:()=>{diagram.setPaused(!diagram.paused);pause.textContent=diagram.paused?"Resume weather":"Pause weather";pause.setAttribute("aria-pressed",String(diagram.paused));}});
 const reset=ui.button({label:"Reset view",className:"atlas-reset",onClick:()=>{diagram.resetCamera();selectDepth(.31);}});
 const defaults=ui.button({label:"Default overlays",className:"atlas-defaults",onClick:()=>{for(const item of items){checks.get(item.id).checked=item.initial;diagram.setLayer(item.id,item.initial);}selected=null;updateDetails();}});
 $(".atlas-actions").append(pause,reset,defaults);
 probe.addEventListener("input",()=>selectDepth(Number(probe.value)/100));
 const moving=["clouds","winds","aurora","storms","precipitation","turbulence","flora","islands","settlements","vehicles"];
 diagram=new core.Diagram(canvas,bundle,{render,animate:d=>moving.some(id=>d.layer(id)>.003),onPick:selectObject,onEmpty:(x,y)=>{const box=layout(diagram);selectDepth((y-box.top)/box.height);}});
 pause.textContent=diagram.paused?"Resume weather":"Pause weather";pause.setAttribute("aria-pressed",String(diagram.paused));
 $(".atlas-loading").hidden=true;stage.classList.add("is-ready");updateDetails();
 function layout(d){
  const w=d.w,h=d.h, left=Math.max(64,Math.min(132,w*.24)), right=Math.max(48,Math.min(108,w*.19)), top=18,bottom=18;
  const plot=w-right-left,height=Math.max(1,h-top-bottom),modelScale=clamp(Math.min(height/490,Math.max(1.12,plot/280)),.9,1.55);
  return {left,right:w-right,top,height:h-top-bottom,cx:(left+w-right)/2,scale:Math.max(25,plot/2.14),modelScale,profileLeft:w-right+7,profileWidth:right-14};
 }
 const line=(ctx,x1,y1,x2,y2,color,width=1)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
 const path=(ctx,points,color,width=1)=>{if(points.length<2)return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
 function cloudSprite(d){return d.sprite("cloud-v1",(c,g)=>{c.width=256;c.height=72;for(let i=0;i<8;i++){const x=30+hash(i+2)*196,y=22+hash(i+35)*28,r=22+hash(i+11)*24;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,rgba(d.color("fog"),.38));grad.addColorStop(.55,rgba(d.color("haze"),.14));grad.addColorStop(1,rgba(d.color("fog"),0));g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}});}
 function render(d,ctx,t){
  const {w,h}=d,b=layout(d),H=b.height,Y=v=>b.top+v*H,X=v=>b.cx+v*b.scale,L=id=>d.layer(id),C=id=>d.color(id);
  const bg=ctx.createLinearGradient(0,0,0,h);bg.addColorStop(0,C("sky"));bg.addColorStop(.28,C("midSky"));bg.addColorStop(.56,C("midVeil"));bg.addColorStop(1,C("deep"));ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  ctx.fillStyle=rgba(C("panel"),.63);ctx.fillRect(0,0,b.left,h);ctx.fillStyle=rgba(C("panel"),.5);ctx.fillRect(b.right,0,w-b.right,h);
  ctx.lineWidth=.7;ctx.strokeStyle=rgba(C("accent"),.10);ctx.beginPath();for(let i=0;i<=6;i++){const x=mix(b.left,b.right,i/6);ctx.moveTo(x,b.top);ctx.lineTo(x,Y(1));}for(let i=0;i<=10;i++){const y=Y(i/10);ctx.moveTo(b.left,y);ctx.lineTo(b.right,y);}ctx.stroke();
  for(const band of scene.layers){const y=Y(band.range[0]);line(ctx,0,y,w,y,rgba(C("accent"),.28),.8);}
  line(ctx,b.left,b.top,b.left,Y(1),rgba(C("accent"),.35));line(ctx,b.right,b.top,b.right,Y(1),rgba(C("accent"),.35));line(ctx,0,Y(1),w,Y(1),rgba(C("accent"),.25));
  ctx.save();ctx.beginPath();ctx.rect(b.left,b.top,b.right-b.left,H);ctx.clip();
  if(L("temperature")>.003){
   const thermal=ctx.createLinearGradient(0,Y(0),0,Y(1));
   thermal.addColorStop(0,rgba(C("cold"),L("temperature")*.16));thermal.addColorStop(.43,rgba(C("temperatureNeutral"),L("temperature")*.05));thermal.addColorStop(1,rgba(C("heat"),L("temperature")*.24));
   ctx.fillStyle=thermal;ctx.fillRect(b.left,b.top,b.right-b.left,H);
  }
  // Profile overlays have both a spatial representation and a trace.
  const span=b.right-b.left;
  for(const band of scene.layers){
   const [lo,hi]=band.range,y=Y(lo),bh=(hi-lo)*H,levels=band.levels;
   if(levels.density!=null&&L("density")>.003){
    ctx.fillStyle=rgba(C("density"),L("density")*levels.density*.066);ctx.fillRect(b.left,y,span,bh);
    const n=Math.ceil(4+levels.density*14);ctx.fillStyle=rgba(C("density"),L("density")*.38);
    for(let i=0;i<n;i++){const x=b.left+hash(i+lo*123)*span,py=y+hash(i+hi*91)*bh;ctx.fillRect(x,py,1.3,1.3);}
   }
   if(levels.aerosols!=null&&L("aerosols")>.003){ctx.fillStyle=rgba(C("haze"),L("aerosols")*clamp(levels.aerosols*scenario.pollution,0,1)*.16);ctx.fillRect(b.left,y,span,bh);}
   if(L("pressure")>.003){ctx.setLineDash([2,6]);const count=1+Math.floor(levels.pressure*3);for(let i=1;i<=count;i++){const py=y+bh*i/(count+1);line(ctx,b.left,py,b.right,py,rgba(C("pressure"),L("pressure")*(.09+levels.pressure*.12)),.8);}ctx.setLineDash([]);}
   if(L("chemistry")>.003){ctx.strokeStyle=rgba(C("chemistry"),L("chemistry")*.54);ctx.lineWidth=.9;for(let i=0;i<Math.ceil(2+levels.chemistry*5);i++){const x=b.left+hash(i+lo*192)*span,py=y+hash(i+hi*147)*bh;ctx.beginPath();ctx.moveTo(x-2.5,py);ctx.lineTo(x+2.5,py);ctx.moveTo(x,py-2.5);ctx.lineTo(x,py+2.5);ctx.stroke();}}
   if(levels.visibility!=null&&L("visibility")>.003){const v=clamp(levels.visibility*scenario.visibility,0,1),x=b.left+8,py=y+bh*.12;line(ctx,x,py,x+Math.max(4,(span-16)*v),py,rgba(C("visibility"),L("visibility")*.36),1.3);line(ctx,x+Math.max(4,(span-16)*v),py-3,x+Math.max(4,(span-16)*v),py+3,rgba(C("visibility"),L("visibility")*.45));}
  }
  // Atmospheric backgrounds, weather, then depth-sorted 3D meshes.
  if(L("aurora")>.003){
   for(let ribbon=0;ribbon<3;ribbon++){const points=[];for(let i=0;i<=32;i++){const x=mix(b.left-12,b.right+12,i/32),y=Y(.052+ribbon*.017+Math.sin(i/7+t*.24+ribbon*.4)*.027);points.push([x,y]);}path(ctx,points,rgba(C("aurora"),L("aurora")*(.09+ribbon*.035)),11-ribbon*3);path(ctx,points,rgba(C("aurora"),L("aurora")*.53),.9);}
  }
  function clouds(front){
   if(L("clouds")<=.003)return;
   const img=cloudSprite(d),count=d.quality==="economy"?7:12;
   ctx.save();
   for(let i=0;i<count;i++){const y=Y(.40+hash(i+24)*.40),width=(b.right-b.left)*(.65+hash(i+5)*.68),height=width*.23,phase=fract(hash(i+10)+(t*scenario.wind*(i%3===0?-.012:.009)));const x=b.left+phase*(b.right-b.left+width)-width;ctx.globalAlpha=L("clouds")*Math.min(1,scenario.cloud*(front?.24:.63));ctx.drawImage(img,x,y-height/2,width,height);}
   ctx.restore();
  }
  clouds(false);
  if(L("winds")>.003){
   const rows=[.135,.335,.50,.69,.805];for(let j=0;j<rows.length;j++){const y=Y(rows[j]),dir=j%2?-1:1,flow=fract(t*.12*scenario.wind*dir+hash(j));for(let k=0;k<4;k++){const x=b.left+fract(flow+k/4)*(b.right-b.left),len=13+b.scale*.12;line(ctx,x-dir*len,y,x,y,rgba(C("cold"),L("winds")*.42),.9);path(ctx,[[x-dir*5,y-3],[x,y],[x-dir*5,y+3]],rgba(C("cold"),L("winds")*.7),1);}}
  }
  if(L("turbulence")>.003){for(let i=0;i<5;i++){const p=d.project(-.6+hash(i+3)*1.2,.49+hash(i+21)*.26,0,b),r=8+hash(i+4)*9;ctx.strokeStyle=rgba(C("warm"),L("turbulence")*.65);ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,r,t*.7+i,t*.7+i+Math.PI*1.5);ctx.stroke();}}
  if(L("hazards")>.003){for(const [a,z] of [[.47,.60],[.70,.84]]){ctx.fillStyle=rgba(C("risk"),L("hazards")*.10);ctx.fillRect(b.left,Y(a),b.right-b.left,Y(z)-Y(a));ctx.strokeStyle=rgba(C("risk"),L("hazards")*.34);ctx.setLineDash([4,5]);ctx.strokeRect(b.left+2,Y(a)+2,b.right-b.left-4,Y(z)-Y(a)-4);ctx.setLineDash([]);}}
  if(L("terrain")>.003){const ridge=[];for(let i=0;i<=16;i++){const x=mix(b.left,b.right,i/16),y=Y(.91+hash(i+80)*.065);ridge.push([x,y]);}ctx.beginPath();ridge.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(b.right,Y(1));ctx.lineTo(b.left,Y(1));ctx.closePath();ctx.fillStyle=rgba(C("rock"),L("terrain")*.72);ctx.fill();path(ctx,ridge,rgba(C("lattice"),L("terrain")*.8),1.2);for(let i=0;i<3;i++){const x=mix(b.left,b.right,.2+i*.3);path(ctx,[[x,Y(.94)],[x+7,Y(.97)],[x-10,Y(.985)],[x+17,Y(1)]],rgba(C("warm"),L("terrain")*.8),2);}}
  const objList=[];
  for(const obj of scene.objects){const drift=(obj.layer==="islands"||obj.layer==="vehicles")?Math.sin(t*.12+obj.x*6)*.025*scenario.wind:0;const o={...obj,size:obj.size*b.modelScale,x:obj.x+drift,y:obj.y+Math.sin(t*.09+obj.z*9)*.003};objList.push({original:obj,object:o,layer:obj.layer});for(const child of obj.children||[]){objList.push({original:{...obj,name:child.layer==="settlements"?"Settlement installation":"Communications relay",detail:child.layer==="settlements"?"Illustrative industrial or residential structure on an aerolith.":"Illustrative line-of-sight signal repeater.",layer:child.layer,y:obj.y},object:{...child,x:o.x+child.x*o.size,y:o.y+child.y*o.size*b.scale/b.height,z:o.z+child.z*o.size,size:child.size*o.size},layer:child.layer});}}
  if(L("routes")>.003){const pts=scene.objects.filter(o=>["harbor","east","satellite","veil-island","descent"].includes(o.id)).map(o=>d.project(o.x,o.y,o.z,b));ctx.setLineDash([4,5]);for(let i=1;i<pts.length;i++)line(ctx,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y,rgba(C("cold"),L("routes")*.70),1);ctx.setLineDash([]);}
  if(L("sensors")>.003){for(const o of objList.filter(o=>o.layer==="relays"||o.layer==="vehicles")){const p=d.project(o.object.x,o.object.y,o.object.z,b);ctx.strokeStyle=rgba(C("density"),L("sensors")*.5);ctx.lineWidth=.9;ctx.setLineDash([2,4]);ctx.beginPath();ctx.ellipse(p.x,p.y,25+b.scale*.15,13+b.scale*.09,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);}}
  objList.sort((a,z)=>d.project(a.object.x,a.object.y,a.object.z,b).z-d.project(z.object.x,z.object.y,z.object.z,b).z);
  for(const o of objList){const alpha=L(o.layer);if(alpha<.003)continue;const size=o.object.size*(o.layer==="settlements"?Math.sqrt(scenario.settlement):1);d.mesh(o.object.model,{...o.object,size},b,alpha,{pick:o.original,selected:selected?.id===o.original.id&&selected?.layer===o.layer});}
  if(L("flora")>.003){const count=d.quality==="economy"?12:24;for(let i=0;i<count;i++){const p=d.project(-.83+hash(i+55)*1.66,.20+hash(i+47)*.38,Math.sin(t*.12+i)*.10,b),r=1.2+hash(i+5)*2.1;ctx.fillStyle=rgba(C("flora"),L("flora")*(.25+.32*(.5+.5*Math.sin(t*.58+i))));ctx.beginPath();ctx.arc(p.x,p.y,r*2.4,0,Math.PI*2);ctx.fill();ctx.fillStyle=rgba(C("flora"),L("flora")*.9);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();}}
  clouds(true);
  if(L("precipitation")>.003){const n=d.quality==="economy"?18:34;for(let i=0;i<n;i++){const x=mix(b.left,b.right,hash(i+4)),y=Y(.46+fract(hash(i+20)+t*.095*scenario.wind)*.37);line(ctx,x,y,x-4,y+8,rgba(C("cold"),L("precipitation")*.28),.8);}}
  if(L("storms")>.003){const n=Math.floor(t/3.7),phase=fract(t/3.7),a=(phase<.08?1-phase/.08:0)*L("storms")*scenario.storm;
   for(let i=0;i<2;i++){const x=X((i? .48:-.46)+Math.sin(t*.07+i)*.04),y=Y(i?.72:.52),r=Math.min(24,span*.075);ctx.strokeStyle=rgba(C("risk"),L("storms")*.56);ctx.lineWidth=1;ctx.setLineDash([4,3]);ctx.beginPath();ctx.ellipse(x,y,r,r*.62,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);path(ctx,[[x+2,y-8],[x-3,y],[x+3,y],[x-2,y+8]],rgba(C("risk"),L("storms")*.72),1.2);}
   if(a>0){const x=X(-.5+hash(n+3)),y=Y(.49+hash(n+13)*.17);path(ctx,[[x,y],[x-7,y+13],[x+3,y+16],[x-9,y+31],[x-3,y+38]],rgba(C("risk"),Math.min(1,a)),1.5);}}
  if(L("probe")>.003){const y=Y(depth),alpha=L("probe");line(ctx,b.left,y,b.right,y,rgba(C("accent"),alpha*.7),1);ctx.setLineDash([3,3]);line(ctx,b.left,y-6,b.right,y-6,rgba(C("accent"),alpha*.12),.7);ctx.setLineDash([]);const p={x:b.cx,y};ctx.beginPath();ctx.arc(p.x,p.y,9,0,Math.PI*2);ctx.strokeStyle=rgba(C("accent"),alpha);ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle=rgba(C("accent"),alpha);ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();}
  ctx.restore();
  // Independent profile traces use normalized illustrative amplitudes, never faux data units.
  for(const id of scene.profiles){const a=L(id);if(a<=.003)continue;const points=[];for(const band of scene.layers){let v=band.levels[id];if(v===null||v===undefined)continue;if(id==="aerosols")v=clamp(v*scenario.pollution,0,1);if(id==="visibility")v=clamp(v*scenario.visibility,0,1);points.push([b.profileLeft+v*b.profileWidth,Y((band.range[0]+band.range[1])/2)]);}const col=C(byId[id].color),dash=({temperature:[],pressure:[6,2],density:[2,2],aerosols:[1,4],chemistry:[5,3,1,3],visibility:[9,4]})[id]||[];ctx.setLineDash(dash);path(ctx,points,rgba(col,a*.93),1.5);ctx.setLineDash([]);for(const [x,y] of points){ctx.fillStyle=rgba(col,a);ctx.beginPath();ctx.arc(x,y,2,0,Math.PI*2);ctx.fill();}}
  ctx.fillStyle=rgba(C("accent"),.73);ctx.font="10px "+technicalFont;ctx.textAlign="center";ctx.fillText(b.profileWidth<48?"DATA":"PROFILE",b.profileLeft+b.profileWidth/2,12);
  if(L("probe")>.003){const y=Y(depth);ctx.fillStyle=rgba(C("accent"),L("probe"));ctx.beginPath();ctx.moveTo(b.right+1,y);ctx.lineTo(b.right+7,y-4);ctx.lineTo(b.right+7,y+4);ctx.closePath();ctx.fill();}
 }
}
})();
