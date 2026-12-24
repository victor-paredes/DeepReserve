/* Shared Three.js rendering service. One WebGL context for every Onyx view.
   Canvas 2D remains available for labels, charts and weather; all model geometry
   is rendered by Three.js and composited in its correct visual layer. */
import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.js";
let renderer;
const getRenderer=()=>{
 if(!renderer){
  renderer=new THREE.WebGLRenderer({alpha:true,antialias:true,powerPreference:"low-power",preserveDrawingBuffer:false});
  renderer.setClearColor(0x000000,0);renderer.setPixelRatio(1);renderer.outputColorSpace=THREE.SRGBColorSpace;
 }
 return renderer;
};
function render(scene,camera,canvas,ctx=canvas.getContext("2d")){
 const r=getRenderer(),w=canvas.width,h=canvas.height;if(!w||!h)return;
 if(r.domElement.width!==w||r.domElement.height!==h)r.setSize(w,h,false);
 r.render(scene,camera);
 ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.drawImage(r.domElement,0,0);ctx.restore();
}
function available(){try{getRenderer();return true;}catch(err){console.warn("Onyx WebGL unavailable",err);return false;}}
const sphere=new THREE.SphereGeometry(1,32,20), cylinder=new THREE.CylinderGeometry(1,1,1,16,1,false);
const material=(color,opts={})=>new THREE.MeshStandardMaterial({color,roughness:.58,metalness:.08,...opts});
function lights(scene){scene.add(new THREE.HemisphereLight(0xcceaff,0x344457,2.05));const key=new THREE.DirectionalLight(0xe7f5ff,2.6);key.position.set(3,7,5);scene.add(key);const fill=new THREE.DirectionalLight(0x8ccfff,1.3);fill.position.set(-4,1,-5);scene.add(fill);}
function rod(mesh,a,b,radius){let d=new THREE.Vector3().subVectors(b,a);mesh.position.copy(a).addScaledVector(d,.5);mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.clone().normalize());mesh.scale.set(radius,d.length(),radius);return mesh;}
function rim(color){return new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(color)},dark:{value:new THREE.Color("#101e30")}},vertexShader:`varying vec3 n;varying vec3 v;void main(){vec4 p=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}`,fragmentShader:`uniform vec3 tint;uniform vec3 dark;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),3.);float l=.3+.7*max(dot(normalize(n),normalize(vec3(-.3,.7,1.))),0.);gl_FragColor=vec4(mix(dark,tint,.12+.12*l)+tint*f*.97,1.); #include <colorspace_fragment> }`.replace(" #include","\n#include").replace("> }",">\n}")});}
function dispose(scene){const gs=new Set(),ms=new Set();scene.traverse(o=>{if(o.geometry&&o.geometry!==sphere&&o.geometry!==cylinder)gs.add(o.geometry);if(o.material)for(const m of Array.isArray(o.material)?o.material:[o.material])ms.add(m);});gs.forEach(g=>g.dispose());ms.forEach(m=>m.dispose());}
function viewport(canvas,{draw,update=()=>false,yaw=.55,pitch=.35,distance=10,onPick,onHover}={}){
 const ctx=canvas.getContext("2d"),initial={yaw,pitch,distance};let visible=false,frame=0,drag=null,dirty=true,alive=true,w=0,h=0;
 const state={yaw,pitch,distance,ctx,canvas};
 const request=()=>{dirty=true;if(visible&&alive&&!document.hidden&&!frame)frame=requestAnimationFrame(tick);};
 function tick(t){frame=0;if(!visible||!alive||document.hidden)return;const active=update(t,state);if(dirty||active){dirty=false;ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,w,h);draw(state);}if(active)request();}
 function resize(){const q=window.OnyxSettings?.get("quality"),dpr=Math.min(devicePixelRatio||1,q==="economy"?1:1.5,Math.sqrt(1800000/Math.max(1,canvas.clientWidth*canvas.clientHeight)));w=Math.max(1,Math.round(canvas.clientWidth*dpr));h=Math.max(1,Math.round(canvas.clientHeight*dpr));if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}request();}
 const ro=new ResizeObserver(resize);ro.observe(canvas);
 const io=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(visible)request();else if(frame){cancelAnimationFrame(frame);frame=0;}});io.observe(canvas);
 function reset(){Object.assign(state,initial);request();}
 function zoom(f){state.distance=THREE.MathUtils.clamp(state.distance*f,initial.distance*.4,initial.distance*2.5);request();}
 canvas.addEventListener("pointerdown",e=>{if(e.button!==0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,total:0};canvas.setPointerCapture(e.pointerId);window.OnyxTooltip?.hide();});
 canvas.addEventListener("pointermove",e=>{if(!drag){if(e.pointerType!=="touch")onHover?.(e);return;}if(drag.id!==e.pointerId)return;let dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.total+=Math.abs(dx)+Math.abs(dy);state.yaw-=dx*.008;state.pitch=THREE.MathUtils.clamp(state.pitch+dy*.008,-1.48,1.48);request();});
 canvas.addEventListener("pointerup",e=>{if(drag?.id===e.pointerId&&drag.total<5)onPick?.(e);drag=null;});
 for(const event of ["pointercancel","lostpointercapture"])canvas.addEventListener(event,()=>drag=null);
 canvas.addEventListener("pointerleave",()=>window.OnyxTooltip?.hide());canvas.addEventListener("dblclick",reset);
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001));},{passive:false});
 canvas.addEventListener("keydown",e=>{switch(e.key){case "ArrowLeft":state.yaw+=.12;break;case "ArrowRight":state.yaw-=.12;break;case "ArrowUp":state.pitch=Math.min(1.48,state.pitch+.12);break;case "ArrowDown":state.pitch=Math.max(-1.48,state.pitch-.12);break;case "Home":reset();break;case "+":case "=":zoom(.9);break;case "-":zoom(1.1);break;default:return;}e.preventDefault();request();});
 const visibility=()=>{if(!document.hidden)request();};document.addEventListener("visibilitychange",visibility);window.addEventListener("onyx:settings",resize);resize();
 return {state,request,reset,zoom,destroy(){alive=false;ro.disconnect();io.disconnect();document.removeEventListener("visibilitychange",visibility);window.removeEventListener("onyx:settings",resize);if(frame)cancelAnimationFrame(frame);}};
}
export {THREE,render,available,sphere,cylinder,material,lights,rod,rim,dispose,viewport};
