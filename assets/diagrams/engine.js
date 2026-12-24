/* Onyx diagram engine — reusable projection, asset catalog, visibility transitions,
   scene lifecycle, hit testing and bounded rendering. No rendering dependencies. */
(() => {
"use strict";
let ThreeAtlas=null;const gpuDiagrams=new Set();const base=new URL(".",document.currentScript.src);
Promise.all([import(new URL("three-runtime.js",base)),import(new URL("three-models.js",base))]).then(([runtime,models])=>{if(runtime.available()){ThreeAtlas=models.AtlasScene;gpuDiagrams.forEach(d=>d.request());}}).catch(err=>console.warn("Three.js unavailable; atlas fallback active",err));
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
  this.yaw=-.18;this.time=0;this.speed=1;this.paused=false;this.quality="standard";this.visible=false;this.frame=0;this.timer=0;this.last=0;this.dirty=true;this.destroyed=false;this.w=0;this.h=0;this.dpr=1;this.drag=null;this.hoverPoint=null;this.hoverKey=null;this.reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
  for(const group of this.scene.groups)for(const item of group.items)this.layers.set(item.id,{value:+item.initial,target:+item.initial,from:+item.initial,start:0});
  if(this.reduced)this.paused=true;
  this.resizeObserver=new ResizeObserver(()=>this.resize());this.resizeObserver.observe(canvas);
  this.intersectionObserver=new IntersectionObserver(entries=>{this.visible=entries[0].isIntersecting;this.last=0;if(this.visible)this.request();else this.stop();});this.intersectionObserver.observe(canvas);
  this.onVisibility=()=>{this.last=0;if(document.hidden)this.stop();else this.request();};document.addEventListener("visibilitychange",this.onVisibility);
  canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;this.clearHover();canvas.setPointerCapture(e.pointerId);this.drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0};this.request();});
  canvas.addEventListener("pointermove",e=>{const d=this.drag;if(!d||d.id!==e.pointerId){if(e.pointerType!=="touch"){const r=canvas.getBoundingClientRect();this.hoverPoint={x:e.clientX-r.left,y:e.clientY-r.top};this.refreshHover(true);}return;}const dx=e.clientX-d.x,dy=e.clientY-d.y;d.total+=Math.hypot(dx,dy);d.x=e.clientX;d.y=e.clientY;if(d.total>4){this.yaw=clamp(this.yaw+dx*.009,-Math.PI,Math.PI);this.request();}});
  canvas.addEventListener("pointerup",e=>{const d=this.drag;if(!d||d.id!==e.pointerId)return;this.drag=null;if(d.total<=4){const r=canvas.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;this.pick(x,y);if(e.pointerType==="touch")this.options.onHover?.(this.hitTest(x,y)?.object||null,x,y);}this.request();});
  for(const ev of ["pointercancel","lostpointercapture"])canvas.addEventListener(ev,()=>{if(this.drag){this.drag=null;this.clearHover();this.request();}});
  canvas.addEventListener("pointerleave",e=>{if(e.pointerType!=="touch")this.clearHover();});
  canvas.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();this.yaw=clamp(this.yaw+(e.key==="ArrowLeft"?-.12:.12),-Math.PI,Math.PI);this.request();}else if(e.key==="Home"){e.preventDefault();this.resetCamera();}});
  gpuDiagrams.add(this);this.resize();
 }
 color(key){return this.palette[key]||this.palette.accent;}
 setLayer(id,on){const layer=this.layers.get(id);if(!layer)return;const target=+!!on;if(layer.target===target)return;layer.from=layer.value;layer.target=target;layer.start=performance.now();if(this.reduced||!this.visible)layer.value=target;this.request();}
 layer(id){return this.layers.get(id)?.value??0;}
 setQuality(value){this.quality=value;this.resize();}
 setReduced(on){this.reduced=!!on;if(this.reduced){for(const l of this.layers.values())l.value=l.target;this.paused=true;}this.request();}
 setPaused(on){this.paused=!!on||this.reduced;this.last=0;this.request();}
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
  this.options.render(this,this.ctx,this.time);if(this.hoverPoint&&!this.drag)this.refreshHover(false);
  if(transition||this.drag){this.request();return;}
  if(!this.paused&&this.options.animate(this)){let fps=this.quality==="economy"?15:24;this.timer=setTimeout(()=>{this.timer=0;this.request();},1000/fps);}
  else this.last=0;
 }
 // Canvas hit regions share the same projected coordinates as their geometry.
 hitPoint(object,x,y,r,priority=20){this.hits.push({shape:"point",object,x,y,r,priority});}
 hitLine(object,x,y,x2,y2,r=5,priority=15){this.hits.push({shape:"line",object,x,y,x2,y2,r,priority});}
 hitRect(object,x,y,w,h,priority=1){if(w>0&&h>0)this.hits.push({shape:"rect",object,x,y,w,h,priority});}
 hitEllipse(object,x,y,rx,ry,r=6,priority=16){this.hits.push({shape:"ellipse",object,x,y,rx,ry,r,priority});}
 hitTest(x,y){let best=null,rank=-Infinity;for(let i=this.hits.length-1;i>=0;i--){const hit=this.hits[i];if(hit.priority<rank)continue;let distance=Infinity;
  if(hit.shape==="rect"){if(x>=hit.x&&x<=hit.x+hit.w&&y>=hit.y&&y<=hit.y+hit.h)distance=0;}
  else if(hit.shape==="line"){const dx=hit.x2-hit.x,dy=hit.y2-hit.y,t=clamp(((x-hit.x)*dx+(y-hit.y)*dy)/(dx*dx+dy*dy||1),0,1);distance=Math.hypot(x-hit.x-dx*t,y-hit.y-dy*t);}
  else if(hit.shape==="ellipse"){distance=Math.abs(Math.hypot((x-hit.x)/hit.rx,(y-hit.y)/hit.ry)-1)*Math.min(hit.rx,hit.ry);}
  else distance=Math.hypot(hit.x-x,hit.y-y);
  if(distance<=(hit.r??0)&&hit.priority>rank){best=hit;rank=hit.priority;}
 }return best;}
 refreshHover(force){if(!this.hoverPoint||this.drag)return;const {x,y}=this.hoverPoint,hit=this.hitTest(x,y),obj=hit?.object||null,key=obj?obj.id+"|"+obj.layer+"|"+obj.name:"ambient";if(force||key!==this.hoverKey){this.hoverKey=key;this.canvas.classList.toggle("is-hovering",!!obj);this.options.onHover?.(obj,x,y);}}
 clearHover(){this.hoverPoint=null;this.hoverKey=null;this.canvas.classList.remove("is-hovering");this.options.onHover?.(null,-1,-1);}
 pick(x,y){const hit=this.hitTest(x,y);if(hit){const object=hit.object;if(object.overlay&&this.options.resolvePick)this.options.onPick?.(this.options.resolvePick(object,x,y));else this.options.onPick?.(object);return;}this.options.onEmpty?.(x,y);}
 // The vertical coordinate is normalized by the scene. Horizontal X/Z are projected
 // orthographically with a shallow elevation angle to preserve readable altitude bands.
 project(x,y,z,box){const c=Math.cos(this.yaw),s=Math.sin(this.yaw),rx=x*c+z*s,rz=-x*s+z*c;return{x:box.cx+rx*box.scale,y:box.top+y*box.height+rz*box.scale*.18,z:rz};}
 beginMeshes(){if(ThreeAtlas){this.gpu ||= new ThreeAtlas(this.registry,this.palette);this.gpu.begin();}}
 flushMeshes(){if(this.gpu&&ThreeAtlas)try{this.gpu.draw(this.canvas,this.ctx,this.w,this.h);}catch(err){console.warn("Atlas GPU fallback",err);this.gpu.destroy();this.gpu=null;ThreeAtlas=null;this.request();}}
 mesh(modelId,object,box,alpha=1,opts={}){
  const model=this.registry.models[modelId];if(!model||alpha<=.003)return;
  const ctx=this.ctx,scale=object.size*(.82+.18*alpha),base=this.project(object.x,object.y,object.z,box);
  if(this.gpu&&ThreeAtlas){this.gpu.add(modelId,base.x,this.h-base.y,base.z*box.scale,scale*box.scale,this.yaw,alpha);
   if(opts.pick&&alpha>.5)this.hitPoint(opts.pick,base.x,base.y,Math.max(13,scale*box.scale*.9),30);
   if(opts.selected){ctx.strokeStyle=rgba(this.color("accent"),alpha*.92);ctx.lineWidth=1;ctx.beginPath();ctx.arc(base.x,base.y,Math.max(8,scale*box.scale*.90),0,Math.PI*2);ctx.stroke();}
   return base;
  }
  const pts=model.vertices.map(([x,y,z])=>this.project(object.x+x*scale,object.y+y*scale*box.scale/box.height,object.z+z*scale,box));
  const faces=model.faces.map(f=>({f,depth:f.v.reduce((r,i)=>r+pts[i].z,0)/f.v.length})).sort((a,b)=>a.depth-b.depth);
  for(const {f} of faces){const material=this.registry.materials[f.material]||{color:"lattice"},col=this.color(material.color);ctx.beginPath();f.v.forEach((id,i)=>i?ctx.lineTo(pts[id].x,pts[id].y):ctx.moveTo(pts[id].x,pts[id].y));ctx.closePath();ctx.fillStyle=rgba(col,alpha*this.registry.theme.material_style.face_opacity);ctx.fill();ctx.strokeStyle=rgba(this.color("lattice"),alpha*.70);ctx.lineWidth=.8;ctx.stroke();}
  ctx.strokeStyle=rgba(this.color("accent"),alpha*this.registry.theme.material_style.wire_opacity);ctx.lineWidth=.8;
  for(const [a,b] of model.edges||[]){ctx.beginPath();ctx.moveTo(pts[a].x,pts[a].y);ctx.lineTo(pts[b].x,pts[b].y);ctx.stroke();}
  if(opts.selected){ctx.strokeStyle=rgba(this.color("accent"),alpha*.92);ctx.lineWidth=1;ctx.beginPath();ctx.arc(base.x,base.y,Math.max(8,scale*box.scale*.90),0,Math.PI*2);ctx.stroke();}
  if(opts.pick&&alpha>.5)this.hitPoint(opts.pick,base.x,base.y,Math.max(13,scale*box.scale*.9),30);
  return base;
 }
 sprite(key,create){if(!this.cache.has(key)){const c=document.createElement("canvas");create(c,c.getContext("2d"));this.cache.set(key,c);}return this.cache.get(key);}
 destroy(){this.destroyed=true;gpuDiagrams.delete(this);this.gpu?.destroy();this.stop();this.resizeObserver.disconnect();this.intersectionObserver.disconnect();document.removeEventListener("visibilitychange",this.onVisibility);this.cache.clear();}
}
window.OnyxDiagram=Object.freeze({Diagram,loadScene,rgba,clamp,mix});
})();
