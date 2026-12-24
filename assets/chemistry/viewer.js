(() => {
"use strict";
const base = new URL(".", document.currentScript.src);
const canvases = [...document.querySelectorAll("canvas[data-molecule]")];
const rgb = (hex, a) => {const n=parseInt(hex.slice(1),16);return "rgba("+(n>>16)+","+((n>>8)&255)+","+(n&255)+","+a+")";};
const len=(a,b)=>Math.hypot(a[1]-b[1],a[2]-b[2],a[3]-b[3]);
const $=(sel,root=document)=>root.querySelector(sel);
function button(label,fn){const b=document.createElement("button");b.type="button";b.textContent=label;b.addEventListener("click",fn);return b;}
function mount(canvas,model,data,large=false){
 const ctx=canvas.getContext("2d"), E=data.elements,S=data.style;
 let yaw=model.kind==="illustration"?.38:model.geometry==="Bent"||model.geometry==="Linear"?0.08:.20,pitch=model.geometry==="Bent"?.06:.48,zoom=1,mode="hologram",labels=large,measure=false,common=false,vibration="off",frame=0,drag=null;
 const initial=[yaw,pitch];const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 function render(time=0){
  // Read only the CSS content box (no borders or intrinsic bitmap dimensions).
  const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
  const dpr=Math.min(devicePixelRatio||1,2);
  if(canvas.width!==Math.round(w*dpr)||canvas.height!==Math.round(h*dpr)){canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);}
  ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
  const a=model.atoms.map(x=>x.slice()), phase=vibration==="off"?0:Math.sin(time*.004)*.12;
  if(vibration==="stretch")for(const atom of a)for(let k=1;k<4;k++)atom[k]*=1+phase;
  if(vibration==="bend"&&a.length===3&&model.geometry==="Bent"){for(let i=1;i<3;i++){const r=Math.hypot(a[i][1],a[i][2]),ang=Math.atan2(Math.abs(a[i][1]),-a[i][2])+phase;a[i][1]=Math.sign(a[i][1])*r*Math.sin(ang);a[i][2]=-r*Math.cos(ang);}}
  const cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  function rotate(x,y,z){const rx=x*cy+z*sy,rz=-x*sy+z*cy;return [rx,y*cp-rz*sp,y*sp+rz*cp];}
  const p=a.map(([element,x,y,z,size])=>{let q=rotate(x,y,z);let r=size??(mode==="space"?E[element].vdw:E[element].covalent*S.ball_radius_factor);if(model.kind==="illustration"&&!size)r=element==="Fe"?.24:element==="O"?.13:.085;return {element,x:q[0],y:-q[1],z:q[2],r};});
  const minX=Math.min(...p.map(v=>v.x-v.r)),maxX=Math.max(...p.map(v=>v.x+v.r)),minY=Math.min(...p.map(v=>v.y-v.r)),maxY=Math.max(...p.map(v=>v.y+v.r));
  const scale=(common&&model.kind==="molecule"?Math.min(w,h)/6.0:Math.min((w-34)/(maxX-minX),(h-38)/(maxY-minY)))*zoom*(large?.88:.86),cx=(minX+maxX)/2,cy2=(minY+maxY)/2;
  for(const v of p){v.x=w/2+(v.x-cx)*scale;v.y=h/2+(v.y-cy2)*scale;v.r*=scale;}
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
      const bondDepth=u.z+(v.z-u.z)*t;
      const nearDepth=shell.z+Math.max(0,shell.r/scale);
      if(k!==i&&k!==j&&nearDepth<=bondDepth)continue;
      const radius=Math.max(2,shell.r);
      ctx.beginPath();ctx.rect(0,0,w,h);ctx.moveTo(shell.x+radius,shell.y);ctx.arc(shell.x,shell.y,radius,0,Math.PI*2);
      ctx.clip("evenodd");
    }
    for(let n=0;n<order;n++){const off=(n-(order-1)/2)*spacing,ox=-dy/L*off,oy=dx/L*off;
      ctx.shadowColor=S.accent;ctx.shadowBlur=large?9:5;line(u.x+ox,u.y+oy,v.x+ox,v.y+oy,rgb(S.bond_color,.65),stroke+1.2);ctx.shadowBlur=0;
      line(u.x+ox,u.y+oy,v.x+ox,v.y+oy,rgb(S.bond_color,.97),Math.max(.8,stroke*.48));}
    ctx.restore();
  }
  if(mode!=="space") for(const [i,j,o] of [...model.bonds].sort((a,b)=>(p[a[0]].z+p[a[1]].z)-(p[b[0]].z+p[b[1]].z)))bond(i,j,o);
  function sphere(v){
   const col=E[v.element].color,r=Math.max(v.r,2),alpha=mode==="space"?S.space_opacity:S.atom_opacity;
   const g=ctx.createRadialGradient(v.x,v.y,0,v.x,v.y,r*1.04);
   g.addColorStop(0,rgb(col,mode==="wire"?.015:alpha*.13));g.addColorStop(.70,rgb(col,mode==="wire"?.05:alpha*.45));g.addColorStop(.94,rgb(col,mode==="wire"?.18:alpha*.90));g.addColorStop(1,rgb(col,.12));
   ctx.beginPath();ctx.arc(v.x,v.y,r,0,Math.PI*2);ctx.fillStyle=g;ctx.fill();
   // Bright element-colored rim with a pale luminous core, preserving transparency.
   ctx.shadowColor=col;ctx.shadowBlur=large?16:9;ctx.strokeStyle=rgb(col,1);ctx.lineWidth=large?2.8:1.9;ctx.stroke();ctx.shadowBlur=0;
   const tint=parseInt(col.slice(1),16),light=v=>Math.round(v+(255-v)*.45);
   ctx.strokeStyle="rgb("+light(tint>>16)+","+light((tint>>8)&255)+","+light(tint&255)+")";
   ctx.lineWidth=large?1.35:.9;ctx.stroke();
   if(mode!=="space"&&r>5){ctx.save();ctx.translate(v.x,v.y);ctx.rotate(-.28+yaw*.3);ctx.strokeStyle=rgb(col,.38);ctx.lineWidth=.65;
     for(const ratio of [.35,.72]){ctx.beginPath();ctx.ellipse(0,0,r*ratio,r*.98,0,0,Math.PI*2);ctx.stroke();ctx.beginPath();ctx.ellipse(0,0,r*.98,r*ratio,0,0,Math.PI*2);ctx.stroke();}ctx.restore();}
   if(labels&&v.element!=="A"&&v.element!=="P"){ctx.font="600 "+Math.max(9,Math.min(16,r*.85))+"px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";ctx.shadowColor="#071221";ctx.shadowBlur=4;ctx.fillStyle="#F2FAFF";ctx.fillText(v.element,v.x,v.y);ctx.shadowBlur=0;}
  }
  [...p].sort((a,b)=>a.z-b.z).forEach(sphere);
  if(measure&&model.kind==="molecule"){
   ctx.font="11px system-ui";ctx.textAlign="center";ctx.textBaseline="middle";
   for(const [i,j] of model.bonds){const u=p[i],v=p[j],dx=v.x-u.x,dy=v.y-u.y,L=Math.hypot(dx,dy)||1,x=(u.x+v.x)/2-dy/L*14,y=(u.y+v.y)/2+dx/L*14;const text=len(model.atoms[i],model.atoms[j]).toFixed(3)+" Å";ctx.fillStyle="#071726dd";ctx.fillRect(x-23,y-8,46,16);ctx.fillStyle="#b6ecff";ctx.fillText(text,x,y);}
   if(model.angle_deg!==null&&a.length>2){const center=p[0],u=p[1],v=p[2],a1=Math.atan2(u.y-center.y,u.x-center.x),a2=Math.atan2(v.y-center.y,v.x-center.x);let delta=(a2-a1+3*Math.PI)%(2*Math.PI)-Math.PI;const r=Math.min(25,Math.hypot(u.x-center.x,u.y-center.y)*.40,Math.hypot(v.x-center.x,v.y-center.y)*.40);ctx.strokeStyle="#79d6ff";ctx.beginPath();ctx.arc(center.x,center.y,r,a1,a1+delta,delta<0);ctx.stroke();ctx.fillStyle="#b6ecff";ctx.fillText(model.angle_deg.toFixed(1)+"°",center.x+Math.cos(a1+delta/2)*(r+17),center.y+Math.sin(a1+delta/2)*(r+17));}
  }
 }
 const redraw=()=>{if(!frame)render();};
 function reset(){[yaw,pitch]=initial;zoom=1;redraw();}
 canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;drag=[e.pointerId,e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drag||drag[0]!==e.pointerId)return;yaw+=(e.clientX-drag[1])*.015;pitch+=(e.clientY-drag[2])*.015;drag=[e.pointerId,e.clientX,e.clientY];redraw();});
 for(const ev of ["pointerup","pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>drag=null);
 canvas.addEventListener("dblclick",reset);
 canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft")yaw-=.14;else if(e.key==="ArrowRight")yaw+=.14;else if(e.key==="ArrowUp")pitch-=.14;else if(e.key==="ArrowDown")pitch+=.14;else if(e.key==="Home")reset();else if(large&&(e.key==="+"||e.key==="="))zoom=Math.min(2,zoom*1.1);else if(large&&e.key==="-")zoom=Math.max(.5,zoom/1.1);else return;e.preventDefault();redraw();});
 if(large)canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.5,Math.min(2,zoom*Math.exp(-e.deltaY*.001)));redraw();},{passive:false});
 const ro=new ResizeObserver(redraw);ro.observe(canvas);redraw();
 function tick(t){render(t);frame=requestAnimationFrame(tick);}
 return {set(key,value){if(key==="mode")mode=value;if(key==="labels")labels=value;if(key==="measure")measure=value;if(key==="common")common=value;if(key==="zoom")zoom=value;if(key==="vibration"){vibration=value;if(frame)cancelAnimationFrame(frame);frame=0;if(value!=="off"&&!reduced)frame=requestAnimationFrame(tick);}redraw();},reset,destroy(){ro.disconnect();if(frame)cancelAnimationFrame(frame);}};
}
function inspect(model,data){
 const dialog=document.createElement("dialog");dialog.className="chem-dialog";dialog.setAttribute("aria-label",model.name+" molecular analysis");
 dialog.innerHTML='<div class="chem-head"><div><span class="chem-overline">ONYX // CHEMISTRY ANALYSIS</span><h2></h2></div><button type="button" class="chem-close" aria-label="Close analysis">✕</button></div><div class="chem-body"><div><canvas class="chem-large" tabindex="0" role="img" aria-label="Interactive 3D model"></canvas><div class="chem-tip">Drag to rotate · Scroll to zoom · Home to reset</div><div class="chem-controls"></div></div><aside class="chem-info"></aside></div>';
 $("h2",dialog).textContent=model.name+" · "+model.formula;
 const canvas=$("canvas",dialog),controls=$(".chem-controls",dialog),info=$(".chem-info",dialog);
 document.body.append(dialog);dialog.showModal();const view=mount(canvas,model,data,true);
 const mode=document.createElement("select");mode.setAttribute("aria-label","Representation");
 for(const [v,l] of [["hologram","Holographic ball-and-stick"],["space","Van der Waals space-filling"],["wire","Transparent wireframe"]]){if(model.kind==="illustration"&&v==="space")continue;mode.add(new Option(l,v));}
 mode.addEventListener("change",()=>view.set("mode",mode.value));controls.append(mode);
 function toggle(label,key,checked){const l=document.createElement("label"),c=document.createElement("input");c.type="checkbox";c.checked=checked;c.addEventListener("change",()=>view.set(key,c.checked));l.append(c,document.createTextNode(label));controls.append(l);}
 toggle("Atom symbols","labels",true);
 if(model.kind==="molecule"){toggle("Bond measurements","measure",false);toggle("Common Å scale","common",false);const vib=document.createElement("select");vib.setAttribute("aria-label","Illustrative vibration");vib.add(new Option("Vibration: off","off"));vib.add(new Option("Illustrative stretch","stretch"));if(model.geometry==="Bent")vib.add(new Option("Illustrative bend","bend"));vib.addEventListener("change",()=>view.set("vibration",vib.value));controls.append(vib);}
 controls.append(button("Reset view",()=>view.reset()));
 const add=(label,value)=>{const row=document.createElement("div");row.className="chem-stat";const small=document.createElement("span");small.textContent=label;const strong=document.createElement("strong");strong.textContent=value;row.append(small,strong);info.append(row);};
 add("Geometry",model.geometry);if(model.kind==="molecule"){add("Molar mass",model.molar_mass_g_mol+" g/mol");add("Polarity",model.polarity);add("Atoms",String(model.atoms.length));if(model.angle_deg!==null)add("Bond angle",model.angle_deg+"°");add("Bond lengths",[...new Set(model.bonds.map(([i,j])=>len(model.atoms[i],model.atoms[j]).toFixed(3)+" Å"))].join(" / "));}
 const n=document.createElement("p");n.className="chem-note";n.textContent=(model.note?model.note+" ":"")+(model.kind==="molecule"?"Glowing shells are display geometry, not measured electron density. Vibrations are slowed schematic demonstrations. Angle arcs are projections; labels report the reference geometry.":"Mixture geometry is illustrative; no Å scale is implied.");info.append(n);
 if(model.source){const link=document.createElement("a");link.href=model.source;link.target="_blank";link.rel="noopener";link.textContent="NIST experimental geometry ↗";info.append(link);}
 $("button.chem-close",dialog).addEventListener("click",()=>dialog.close());dialog.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});dialog.addEventListener("close",()=>{view.destroy();dialog.remove();});canvas.focus();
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
