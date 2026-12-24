(() => {
"use strict";
const base = new URL(".", document.currentScript.src);
let ThreeMolecule=null;const gpuViews=new Set();
Promise.all([import(new URL("../diagrams/three-runtime.js",base)),import(new URL("../diagrams/three-models.js",base))]).then(([runtime,models])=>{if(runtime.available()){ThreeMolecule=models.MoleculeScene;gpuViews.forEach(f=>f());}}).catch(err=>console.warn("Three.js unavailable; molecular preview fallback active",err));
const canvases = [...document.querySelectorAll("canvas[data-molecule]")];
const rgb = (hex, a) => {const n=parseInt(hex.slice(1),16);return "rgba("+(n>>16)+","+((n>>8)&255)+","+(n&255)+","+a+")";};
const pref=(k,fallback)=>window.OnyxSettings?.get(k)??fallback;
const measure=(k,n,d=3)=>window.OnyxSettings?.format(k,n,d,false)??(n.toFixed(d)+" "+({molecularLength:"Å",molarMass:"g/mol",angle:"°"})[k]);
const len=(a,b)=>Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3]);
const $=(sel,root=document)=>root.querySelector(sel);
// Shared raster cache: expensive soft glows and wire shells are baked once per
// element/style, then composited as small images. No per-frame shadow filters.
const atomSprites=new Map();
function atomSprite(col,mode,alpha){
 const key=[col,mode,alpha].join("|");if(atomSprites.has(key))return atomSprites.get(key);
 const c=document.createElement("canvas");c.width=c.height=192;const g=c.getContext("2d"),r=72,x=96,y=96;
 const fill=g.createRadialGradient(x,y,0,x,y,r);
 fill.addColorStop(0,rgb(col,mode==="wire"?.015:alpha*.13));fill.addColorStop(.70,rgb(col,mode==="wire"?.05:alpha*.45));fill.addColorStop(.94,rgb(col,mode==="wire"?.18:alpha*.9));fill.addColorStop(1,rgb(col,.12));
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=fill;g.fill();
 const glow=g.createRadialGradient(x,y,r-3,x,y,r+17);glow.addColorStop(0,rgb(col,.0));glow.addColorStop(.18,rgb(col,.40));glow.addColorStop(.45,rgb(col,.12));glow.addColorStop(1,rgb(col,0));g.fillStyle=glow;g.fillRect(0,0,192,192);
 if(mode!=="space"){g.save();g.translate(x,y);g.rotate(-.28);g.strokeStyle=rgb(col,.40);g.lineWidth=.8;for(const ratio of [.35,.72]){g.beginPath();g.ellipse(0,0,r*ratio,r*.98,0,0,Math.PI*2);g.stroke();g.beginPath();g.ellipse(0,0,r*.98,r*ratio,0,0,Math.PI*2);g.stroke();}g.restore();}
 const tint=parseInt(col.slice(1),16),light=v=>Math.round(v+(255-v)*.45);
 g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.lineWidth=2.5;g.strokeStyle=col;g.stroke();g.lineWidth=1.2;g.strokeStyle="rgb("+light(tint>>16)+","+light((tint>>8)&255)+","+light(tint&255)+")";g.stroke();
 atomSprites.set(key,c);return c;
}
function mount(canvas,model,data,large=false){
 const ctx=canvas.getContext("2d"), E=data.elements,S=data.style;
 let yaw=model.kind==="illustration"?.38:model.geometry==="Bent"||model.geometry==="Linear"?0.08:.20,pitch=model.geometry==="Bent"?.06:.48,zoom=1,mode="hologram",labels=large,measure=false,common=false,vibration="off",frame=0,drag=null;
 const initial=[yaw,pitch];let reduced=window.OnyxSettings?.reduced()??matchMedia("(prefers-reduced-motion: reduce)").matches;
 let gpuScene=null;let w=0,h=0,dpr=1,visible=large||!("IntersectionObserver" in window),disposed=false;
 const center=[0,0,0];for(const a of model.atoms)for(let k=0;k<3;k++)center[k]+=a[k+1]/model.atoms.length;
 function radius(a){let [element,x,y,z,size]=a;let r=size??(mode==="space"?E[element].vdw:E[element].covalent*S.ball_radius_factor);if(model.kind==="illustration"&&!size)r=element==="Fe"?.24:element==="O"?.13:.085;return r;}
 function updateSize(){w=canvas.clientWidth;h=canvas.clientHeight;dpr=Math.min(devicePixelRatio||1,pref("quality","standard")==="economy"?1:large?1.5:1.25);const pw=Math.round(w*dpr),ph=Math.round(h*dpr);if(canvas.width!==pw||canvas.height!==ph){canvas.width=pw;canvas.height=ph;}redraw();}
 function isAnimating(){return vibration!=="off"&&!reduced&&visible&&!document.hidden;}
 function render(time=0){
  if(!w||!h)return;
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const a=model.atoms.map(x=>x.slice()), phase=vibration==="off"||reduced?0:Math.sin(time*.004)*.12;
  if(vibration==="stretch")for(const atom of a)for(let k=1;k<4;k++)atom[k]*=1+phase;
  if(vibration==="bend"&&a.length===3&&model.geometry==="Bent"){for(let i=1;i<3;i++){const r=Math.hypot(a[i][1],a[i][2]),ang=Math.atan2(Math.abs(a[i][1]),-a[i][2])+phase;a[i][1]=Math.sign(a[i][1])*r*Math.sin(ang);a[i][2]=-r*Math.cos(ang);}}
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function rotate(x,y,z){const rx=x*cy+z*sy,rz=-x*sy+z*cy;return [rx,y*cp-rz*sp,y*sp+rz*cp];}
  const p=a.map(atom=>{const [element,x,y,z]=atom,q=rotate(x-center[0],y-center[1],z-center[2]);return {element,x:q[0],y:-q[1],z:q[2],r:radius(atom)};});
  // A single bounding radius fits every orientation without the previous zoom pumping.
  const extent=Math.max(...model.atoms.map(atom=>Math.hypot(atom[1]-center[0],atom[2]-center[1],atom[3]-center[2])+radius(atom)));
  const scale=(common&&model.kind==="molecule"?Math.min(w,h)/6.0:Math.max(1,Math.min(w,h)-24)/(2*Math.max(.1,extent)))*zoom*(large?.92:.9);
  for(const v of p){v.x=w/2+v.x*scale;v.y=h/2+v.y*scale;v.r*=scale;}
  // Fine instrument reticle; all glow is an interface material, not emission by the molecule.
  ctx.strokeStyle=rgb(S.accent,.09);ctx.lineWidth=.7;
  for(let i=1;i<5;i++){ctx.beginPath();ctx.moveTo(w*i/5,0);ctx.lineTo(w*i/5,h);ctx.stroke();ctx.beginPath();ctx.moveTo(0,h*i/5);ctx.lineTo(w,h*i/5);ctx.stroke();}
  ctx.strokeStyle=rgb(S.accent,.28);for(const [x,y,sx,sy] of [[7,7,1,1],[w-7,7,-1,1],[7,h-7,1,-1],[w-7,h-7,-1,-1]]){ctx.beginPath();ctx.moveTo(x+sx*10,y);ctx.lineTo(x,y);ctx.lineTo(x,y+sy*10);ctx.stroke();}
  const line=(x,y,x2,y2,color,width)=>{ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap="round";ctx.stroke();};
  function bond(i,j,order){
    const u=p[i],v=p[j],dx=v.x-u.x,dy=v.y-u.y,L=Math.hypot(dx,dy);if(L<.1)return;
    const spacing=Math.max(2,scale*.105),stroke=Math.max(1.25,scale*S.stick_radius_angstrom*1.5);
    // Clip each bond to the space outside its two atoms and any nearer shell.
    // Successive inverse clips also handle overlapping silhouettes correctly.
    ctx.save();
    for(let k=0;k<p.length;k++){
      const shell=p[k];
      const t=Math.max(0,Math.min(1,((shell.x-u.x)*dx+(shell.y-u.y)*dy)/(L*L)));
      const reach=shell.r+spacing*order+stroke+3;
      if(Math.hypot(shell.x-(u.x+t*dx),shell.y-(u.y+t*dy))>reach)continue;
      const bondDepth=u.z+(v.z-u.z)*t;
      const nearDepth=shell.z+Math.max(0,shell.r/scale);
      if(k!==i&&k!==j&&nearDepth<=bondDepth)continue;
      const radius=Math.max(2,shell.r);
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.moveTo(shell.x+radius,shell.y);ctx.arc(shell.x,shell.y,radius,0,Math.PI*2);
      ctx.clip("evenodd");
    }
    for(let n=0;n<order;n++){const off=(n-(order-1)/2)*spacing,ox=-dy/L*off,oy=dx/L*off;
      line(u.x+ox,u.y+oy,v.x+ox,v.y+oy,rgb(S.accent,.07),stroke+6);
      line(u.x+ox,u.y+oy,v.x+ox,v.y+oy,rgb(S.accent,.16),stroke+3);
      line(u.x+ox,u.y+oy,v.x+ox,v.y+oy,rgb(S.bond_color,.68),stroke+1.2);
      line(u.x+ox,u.y+oy,v.x+ox,v.y+oy,rgb(S.bond_color,.97),Math.max(.8,stroke*.48));}
    ctx.restore();
  }
  if(ThreeMolecule){
   try{gpuScene ||= new ThreeMolecule(model,data);gpuScene.draw(canvas,ctx,w,h,p,scale,mode,yaw,pitch);
    if(labels){const sorted=[...p].sort((a,b)=>a.z-b.z);for(const v of sorted){if(v.element==="A"||v.element==="P")continue;if(sorted.some(q=>q!==v&&q.z>v.z&&Math.hypot(q.x-v.x,q.y-v.y)<q.r))continue;ctx.font="600 "+Math.max(9,Math.min(16,v.r*.85))+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=2;ctx.strokeStyle="#071221";ctx.strokeText(v.element,v.x,v.y);ctx.fillStyle="#f2faff";ctx.fillText(v.element,v.x,v.y);}}
   }catch(err){console.warn("Molecular GPU fallback",err);gpuScene?.destroy();gpuScene=null;ThreeMolecule=null;}
  }
  if(!ThreeMolecule){
  if(mode!=="space") for(const [i,j,o] of [...model.bonds].sort((a,b)=>(p[a[0]].z+p[a[1]].z)-(p[b[0]].z+p[b[1]].z)))bond(i,j,o);
  // Layer rear-to-front, excluding each nearer sphere's silhouette. This masks
  // the rear atom's shell, its wire lines and its label, but not the background grid.
  const ordered=[...p].sort((a,b)=>a.z-b.z);
  for(let i=0;i<ordered.length;i++){
   const v=ordered[i],r=Math.max(v.r,2),col=E[v.element].color,alpha=mode==="space"?S.space_opacity:S.atom_opacity;
   ctx.save();
   for(let j=i+1;j<ordered.length;j++){
    const front=ordered[j],fr=Math.max(front.r,2);
    if(Math.hypot(front.x-v.x,front.y-v.y)>fr+r*1.34)continue;
    ctx.beginPath();ctx.rect(0,0,w,h);ctx.moveTo(front.x+fr,front.y);ctx.arc(front.x,front.y,fr,0,Math.PI*2);ctx.clip("evenodd");
   }
   const s=atomSprite(col,mode,alpha),half=r*(96/72);
   ctx.drawImage(s,v.x-half,v.y-half,half*2,half*2);
   ctx.beginPath();ctx.arc(v.x,v.y,r,0,Math.PI*2);ctx.strokeStyle=rgb(col,.96);ctx.lineWidth=large?1.1:.8;ctx.stroke();
   if(labels&&v.element!=="A"&&v.element!=="P"){
    ctx.font="600 "+Math.max(9,Math.min(16,r*.85))+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineWidth=2;ctx.strokeStyle="#071221";ctx.strokeText(v.element,v.x,v.y);ctx.fillStyle="#f2faff";ctx.fillText(v.element,v.x,v.y);
   }
   ctx.restore();
  }

  }
  if(measure&&model.kind==="molecule"){
   ctx.font="11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
   for(const [i,j] of model.bonds){const u=p[i],v=p[j],dx=v.x-u.x,dy=v.y-u.y,L=Math.hypot(dx,dy)||1,x=(u.x+v.x)/2-dy/L*14,y=(u.y+v.y)/2+dx/L*14;const text=window.OnyxSettings?.format("molecularLength",len(model.atoms[i],model.atoms[j]),3,false)??(len(model.atoms[i],model.atoms[j]).toFixed(3)+" Å");const tw=ctx.measureText(text).width+10;ctx.fillStyle="#071726dd";ctx.fillRect(x-tw/2,y-8,tw,16);ctx.fillStyle="#b6ecff";ctx.fillText(text,x,y);}
   if(model.angle_deg!==null&&a.length>2){const center=p[0],u=p[1],v=p[2],a1=Math.atan2(u.y-center.y,u.x-center.x),a2=Math.atan2(v.y-center.y,v.x-center.x);let delta=(a2-a1+3*Math.PI)%(2*Math.PI)-Math.PI;const r=Math.min(25,Math.hypot(u.x-center.x,u.y-center.y)*.40,Math.hypot(v.x-center.x,v.y-center.y)*.40);ctx.strokeStyle="#79d6ff";ctx.beginPath();ctx.arc(center.x,center.y,r,a1,a1+delta,delta<0);ctx.stroke();ctx.fillStyle="#b6ecff";ctx.fillText(window.OnyxSettings?.format("angle",model.angle_deg,2,false)??(model.angle_deg.toFixed(1)+"°"),center.x+Math.cos(a1+delta/2)*(r+17),center.y+Math.sin(a1+delta/2)*(r+17));}
  }
 }
 const redraw=()=>{if(!frame&&!disposed&&visible&&!document.hidden)frame=requestAnimationFrame(tick);};
 function tick(t){frame=0;if(disposed||!visible||document.hidden)return;render(t);if(isAnimating())redraw();}
 function reset(){[yaw,pitch]=initial;zoom=1;redraw();}
 canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drag||drag[0]!==e.pointerId)return;yaw+=(e.clientX-drag[1])*.015;pitch+=(e.clientY-drag[2])*.015;drag=[e.pointerId,e.clientX,e.clientY];redraw();});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>drag=null);
 canvas.addEventListener("dblclick",reset);
 canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")yaw-=.14;else if(e.key==="ArrowRight")yaw+=.14;else if(e.key==="ArrowUp")pitch-=.14;else if(e.key==="ArrowDown")pitch+=.14;else if(e.key==="Home")reset();else if(large&&(e.key==="+"||e.key==="="))zoom=Math.min(2,zoom*1.1);else if(large&&e.key==="-")zoom=Math.max(.5,zoom/1.1);else return;e.preventDefault();redraw();});
 if(large)canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.5,Math.min(2,zoom*Math.exp(-e.deltaY*.001)));redraw();},{passive:false});
 gpuViews.add(redraw);const ro=new ResizeObserver(updateSize);ro.observe(canvas);
 const io=typeof IntersectionObserver!=="undefined"?new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;if(visible)redraw();else if(frame){cancelAnimationFrame(frame);frame=0;}}):null;
 io?.observe(canvas);updateSize();
 const visibility=()=>{if(document.hidden&&frame){cancelAnimationFrame(frame);frame=0;}else redraw();};
 document.addEventListener("visibilitychange",visibility);const preferenceChange=()=>{reduced=window.OnyxSettings?.reduced()??matchMedia("(prefers-reduced-motion: reduce)").matches;updateSize();};window.addEventListener("onyx:settings",preferenceChange);
 return {set(key,value){if(key==="mode")mode=value;if(key==="labels")labels=value;if(key==="measure")measure=value;if(key==="common")common=value;if(key==="zoom")zoom=value;if(key==="vibration")vibration=value;redraw();},reset,destroy(){disposed=true;gpuViews.delete(redraw);gpuScene?.destroy();ro.disconnect();io?.disconnect();document.removeEventListener("visibilitychange",visibility);window.removeEventListener("onyx:settings",preferenceChange);if(frame)cancelAnimationFrame(frame);}};
}
function inspect(model,data){
 const dialog=document.createElement("dialog");dialog.className="chem-dialog";dialog.setAttribute("aria-label",model.name+" molecular analysis");
 dialog.innerHTML='<div class="chem-head"><div><span class="chem-overline">ONYX // CHEMISTRY ANALYSIS</span><h2></h2></div><button type="button" class="chem-close" aria-label="Close analysis">✕</button></div><div class="chem-body"><div class="chem-view"><canvas class="chem-large" tabindex="0" role="img" aria-label="Interactive 3D model"></canvas><div class="chem-viewbar"><div class="chem-tip">Drag to rotate · Scroll to zoom · Home to reset</div></div><div class="chem-controls"><div class="chem-fields"></div><fieldset class="chem-overlays"><legend>Display overlays</legend><div class="chem-toggle-grid"></div></fieldset></div></div><aside class="chem-info" aria-label="Molecular properties"><h3>Molecular properties</h3></aside></div>';
 $("h2",dialog).textContent=model.name+" · "+model.formula;
 const canvas=$("canvas",dialog),fields=$(".chem-fields",dialog),checks=$(".chem-toggle-grid",dialog),info=$(".chem-info",dialog);
 const ui=window.OnyxUI;
 if(!ui){console.error("Onyx UI controls failed to load.");return;}
 document.body.append(dialog);dialog.showModal();const view=mount(canvas,model,data,true);
 const options=[{value:"hologram",label:"Holographic ball-and-stick"},{value:"wire",label:"Transparent wireframe"}];
 if(model.kind==="molecule")options.splice(1,0,{value:"space",label:"Van der Waals space-filling"});
 fields.append(ui.selectField({label:"Representation",options,value:"hologram",onChange:value=>view.set("mode",value)}));
 if(model.kind==="molecule"){
   const modes=[{value:"off",label:"Off"},{value:"stretch",label:"Illustrative stretch"}];
   if(model.geometry==="Bent")modes.push({value:"bend",label:"Illustrative bend"});
   fields.append(ui.selectField({label:"Vibration",options:modes,value:"off",onChange:value=>view.set("vibration",value)}));
 }
 view.set("labels",pref("atomSymbols",true));checks.append(ui.checkbox({label:"Atom symbols",checked:pref("atomSymbols",true),onChange:value=>view.set("labels",value)}));
 if(model.kind==="molecule"){
  view.set("measure",pref("bondMeasurements",false));view.set("common",pref("commonScale",false));checks.append(ui.checkbox({label:"Bond measurements",checked:pref("bondMeasurements",false),onChange:value=>view.set("measure",value)}));
  checks.append(ui.checkbox({label:"Common molecular scale",checked:pref("commonScale",false),onChange:value=>view.set("common",value)}));
 }
 $(".chem-viewbar",dialog).append(ui.button({label:"Reset view",className:"chem-reset",onClick:()=>view.reset()}));
 const propertyRows=new Map();const add=(label,value)=>{const row=document.createElement("div");row.className="chem-stat";const small=document.createElement("span");small.textContent=label;const strong=document.createElement("strong");strong.textContent=value;row.append(small,strong);info.append(row);propertyRows.set(label,strong);};
 add("Geometry",model.geometry);if(model.kind==="molecule"){add("Molar mass",measure("molarMass",model.molar_mass_g_mol,3));add("Polarity",model.polarity);add("Atoms",String(model.atoms.length));if(model.angle_deg!==null)add("Bond angle",measure("angle",model.angle_deg,2));add("Bond lengths",[...new Set(model.bonds.map(([i,j])=>measure("molecularLength",len(model.atoms[i],model.atoms[j]),3)))].join(" / "));}
 const n=document.createElement("p");n.className="chem-note";n.textContent=(model.note?model.note+" ":"")+(model.kind==="molecule"?"Glowing shells are display geometry, not measured electron density. Vibrations are slowed schematic demonstrations. Angle arcs are projections; labels report the reference geometry.":"Mixture geometry is illustrative; no Å scale is implied.");info.append(n);
 if(model.source){const link=document.createElement("a");link.href=model.source;link.target="_blank";link.rel="noopener";link.textContent="NIST experimental geometry ↗";info.append(link);}
 const updateUnits=()=>{if(model.kind==="molecule"){propertyRows.get("Molar mass").textContent=measure("molarMass",model.molar_mass_g_mol,3);if(model.angle_deg!==null)propertyRows.get("Bond angle").textContent=measure("angle",model.angle_deg,2);propertyRows.get("Bond lengths").textContent=[...new Set(model.bonds.map(([i,j])=>measure("molecularLength",len(model.atoms[i],model.atoms[j]),3)))].join(" / ");}};window.addEventListener("onyx:settings",updateUnits);$("button.chem-close",dialog).addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener("close",()=>{window.removeEventListener("onyx:settings",updateUnits);view.destroy();dialog.remove();});$("button.chem-close",dialog).focus({preventScroll:true});
}
fetch(new URL("catalog.json",base)).then(r=>{if(!r.ok)throw Error("Catalog unavailable");return r.json();}).then(data=>{
 for(const c of canvases){
  const figure=c.closest("figure"),status=$(".chem-preview-status",figure),b=$(".chem-inspect",figure),model=data.species[c.dataset.molecule];
  if(!model){status.textContent="Model unavailable";continue;}
  try{
   mount(c,model,data);
   status.hidden=true;
   b.setAttribute("aria-label","Inspect "+model.name);
   b.addEventListener("click",()=>inspect(model,data));
   b.disabled=false;
  }catch(err){console.error(err);status.textContent="Model unavailable";}
 }
}).catch(err=>{console.error(err);for(const c of canvases){const status=$(".chem-preview-status",c.closest("figure"));status.hidden=false;status.textContent="Model catalog unavailable";}});
})();
