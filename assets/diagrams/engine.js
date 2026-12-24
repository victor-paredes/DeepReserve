/* Onyx diagram engine — reusable projection, asset catalog, visibility transitions,
   scene lifecycle, hit testing and bounded rendering. No rendering dependencies. */
(() => {
"use strict";
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const rgba=(color,alpha)=>{if(!color||!color.startsWith("#"))return color||"#fff";let n=parseInt(color.slice(1),16);return "rgba("+(n>>16)+","+((n>>8)&255)+","+(n&255)+","+clamp(alpha,0,1)+")";};
const ease=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t;
const load=async url=>{const response=await fetch(url);if(!response.ok)throw Error("Unable to load "+url);return response.json();};
async function loadScene(url){const scene=await load(url),registryURL=new URL(scene.registry,url),registry=await load(registryURL);const chemistry=await load(new URL(registry.catalogs.chemistry,registryURL));return{scene,registry,palette:{...registry.theme.colors,accent:chemistry.style.accent,bond:chemistry.style.bond_color,background:chemistry.style.background},chemistry};}
class Diagram{
 constructor(canvas,bundle,options){
  this.canvas=canvas;this.ctx=canvas.getContext("2d");if(!this.ctx)throw Error("Canvas unavailable");
  Object.assign(this,bundle);this.options=options;this.layers=new Map();this.hits=[];this.cache=new Map();
  this.yaw=-.18;this.time=0;this.speed=1;this.paused=false;this.quality="standard";this.visible=false;this.frame=0;this.timer=0;this.last=0;this.dirty=true;this.destroyed=false;this.w=0;this.h=0;this.dpr=1;this.drag=null;this.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  for(const group of this.scene.groups)for(const item of group.items)this.layers.set(item.id,{value:+item.initial,target:+item.initial,from:+item.initial,start:0});
  if(this.reduced)this.paused=true;
  this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);
  this.intersectionObserver=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.last=0;if(this.visible)this.request();else this.stop();});this.intersectionObserver.observe(canvas);
  this.onVisibility=()=>{this.last=0;if(document.hidden)this.stop();else this.request();};document.addEventListener("visibilitychange",this.onVisibility);
  canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;canvas.setPointerCapture(e.pointerId);this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0};this.request();});
  canvas.addEventListener("pointermove",e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;const dx=e.clientX-d.x,dy=e.clientY-d.y;d.total+=Math.hypot(dx,dy);d.x=e.clientX;d.y=e.clientY;if(d.total>4){this.yaw=clamp(this.yaw+dx*.009,-Math.PI,Math.PI);this.request();}});
  canvas.addEventListener("pointerup",e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;this.drag=null;if(d.total<=4){const r=canvas.getBoundingClientRect();this.pick(e.clientX-r.left,e.clientY-r.top);}this.request();});
  for(const ev of ["pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>{this.drag=null;this.request();});
  canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();this.yaw=clamp(this.yaw+(e.key==="ArrowLeft"?-.12:.12),-Math.PI,Math.PI);this.request();}else if(e.key==="Home"){e.preventDefault();this.resetCamera();}});
  this.resize();
 }
 color(key){return this.palette[key]||this.palette.accent;}
 setLayer(id,on){const layer=this.layers.get(id);if(!layer)return;const target=+!!on;if(layer.target===target)return;layer.from=layer.value;layer.target=target;layer.start=performance.now();if(this.reduced||!this.visible)layer.value=target;this.request();}
 layer(id){return this.layers.get(id)?.value??0;}
 setQuality(value){this.quality=value;this.resize();}
 setPaused(on){this.paused=!!on;this.last=0;this.request();}
 setSpeed(value){this.speed=Number(value)||1;this.request();}
 resetCamera(){this.yaw=-.18;this.request();}
 resize(){this.w=this.canvas.clientWidth;this.h=this.canvas.clientHeight;if(!this.w||!this.h)return;this.dpr=Math.min(devicePixelRatio||1,this.quality==="economy"?1:1.5,Math.sqrt(2200000/(this.w*this.h)));const w=Math.round(this.w*this.dpr),h=Math.round(this.h*this.dpr);if(this.canvas.width!==w||this.canvas.height!==h){this.canvas.width=w;this.canvas.height=h;}this.request();}
 stop(){if(this.frame)cancelAnimationFrame(this.frame);if(this.timer)clearTimeout(this.timer);this.frame=this.timer=0;}
 request(){if(this.destroyed||!this.visible||document.hidden)return;if(this.timer){clearTimeout(this.timer);this.timer=0;}if(!this.frame)this.frame=requestAnimationFrame(t=>this.tick(t));}
 tick(t){
  this.frame=0;if(this.destroyed||!this.visible||document.hidden||!this.w||!this.h)return;
  let transition=false;for(const l of this.layers.values()){if(l.value===l.target)continue;const f=clamp((t-l.start)/330,0,1);l.value=f===1?l.target:mix(l.from,l.target,ease(f));transition ||= f<1;}
  const dt=this.last?Math.min(80,t-this.last):0;this.last=t;if(!this.paused)this.time+=dt/1000*this.speed;
  this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0);this.ctx.clearRect(0,0,this.w,this.h);this.hits.length=0;
  this.options.render(this,this.ctx,this.time);
  if(transition||this.drag){this.request();return;}
  if(!this.paused&&this.options.animate(this)){let fps=this.quality==="economy"?15:24;this.timer=setTimeout(()=>{this.timer=0;this.request();},1000/fps);}
  else this.last=0;
 }
 pick(x,y){for(let i=this.hits.length-1;i>=0;i--){const hit=this.hits[i];if(Math.hypot(hit.x-x,hit.y-y)<=hit.r){this.options.onPick?.(hit.object);return;}}this.options.onEmpty?.(x,y);}
 // The vertical coordinate is normalized by the scene. Horizontal X/Z are projected
 // orthographically with a shallow elevation angle to preserve readable altitude bands.
 project(x,y,z,box){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),rx=x*c+z*s,rz=-x*s+z*c;return{x:box.cx+rx*box.scale,y:box.top+y*box.height+rz*box.scale*.18,z:rz};}
 mesh(modelId,object,box,alpha=1,opts={}){
  const model=this.registry.models[modelId];if(!model||alpha<=.003)return;
  const ctx=this.ctx,scale=object.size*(.82+.18*alpha),base=this.project(object.x,object.y,object.z,box);
  const pts=model.vertices.map(([x,y,z])=>this.project(object.x+x*scale,object.y+y*scale*box.scale/box.height,object.z+z*scale,box));
  const faces=model.faces.map(f=>({f,depth:f.v.reduce((r,i)=>r+pts[i].z,0)/f.v.length})).sort((a,b)=>a.depth-b.depth);
  for(const {f} of faces){const material=this.registry.materials[f.material]||{color:"lattice"},col=this.color(material.color);ctx.beginPath();f.v.forEach((id,i)=>i?ctx.lineTo(pts[id].x,pts[id].y):ctx.moveTo(pts[id].x,pts[id].y));ctx.closePath();ctx.fillStyle=rgba(col,alpha*this.registry.theme.material_style.face_opacity);ctx.fill();ctx.strokeStyle=rgba(this.color("lattice"),alpha*.70);ctx.lineWidth=.8;ctx.stroke();}
  ctx.strokeStyle=rgba(this.color("accent"),alpha*this.registry.theme.material_style.wire_opacity);ctx.lineWidth=.8;
  for(const [a,b] of model.edges||[]){ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y);ctx.stroke();}
  if(opts.selected){ctx.strokeStyle=rgba(this.color("accent"),alpha*.92);ctx.lineWidth=1;ctx.beginPath();ctx.arc(base.x,base.y,Math.max(8,scale*box.scale*.90),0,Math.PI*2);ctx.stroke();}
  if(opts.pick&&alpha>.5)this.hits.push({object:opts.pick,x:base.x,y:base.y,r:Math.max(13,scale*box.scale*.9)});
  return base;
 }
 sprite(key,create){if(!this.cache.has(key)){const c=document.createElement("canvas");create(c,c.getContext("2d"));this.cache.set(key,c);}return this.cache.get(key);}
 destroy(){this.destroyed=true;this.stop();this.resizeObserver.disconnect();this.intersectionObserver.disconnect();document.removeEventListener("visibilitychange",this.onVisibility);this.cache.clear();}
}
window.OnyxDiagram=Object.freeze({Diagram,loadScene,rgba,clamp,mix});
})();
