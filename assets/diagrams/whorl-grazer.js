/* Whorl Grazer: approved textured GLB, using the shared Onyx rendering viewport.
   External anatomy only; no fabricated internal organs in the model. */
import {THREE as T,render,available,lights,viewport} from "./three-runtime.js";
import {GLTFLoader} from "https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js";
const data={
 all:["Complete animal","Three-part radial organization distributes flight forces and permits orientation without a conventional head or tail.",()=>true],
 shell:["Carapace","Light composite shell with growth contour, mottled pigment spots and finer camouflage freckles.",n=>n.startsWith("Carapace")],
 pore:["Sensory pores","Small dark rim pores sample local chemistry, pressure and vibration. Light sensitivity remains an open question.",n=>n.startsWith("Rim_Sensory")],
 stalk:["Flight stalks","Three ringed muscular stalks independently swivel, flex and change the motion of the paired paddles.",n=>n.startsWith("Flight_Stalk")],
 paddle:["Flight membranes","Six flexible leaf-shaped membranes develop aerodynamic force through their alternating strokes and adjustable pitch.",n=>n.startsWith("Paddle_Membrane")],
 leg:["Walking legs","Three jointed radial feet brace during grazing, grip the island and tuck during flight.",n=>n.startsWith("Leg_Upper")||n.startsWith("Leg_Lower")],
 oral:["Oral disc","Central underside disc transfers collected vegetation and fluid to the internal digestive chamber.",n=>n.startsWith("Grazing_Oral")],
 filament:["Feeding filaments","Nineteen fine compliant tendrils collect food and sample the brine. The actual game model includes Graze and Retract morphs.",n=>n.startsWith("Feeding_Tendrils")]
};
async function init(root){
 const stage=root.querySelector(".whorl-stage"),canvas=stage.querySelector("canvas"),status=root.querySelector(".fauna-model-status");
 const fail=()=>{stage.dataset.ready="false";status.textContent="Interactive model unavailable. Static preview shown.";};
 if(!available()){fail();return;}
 try{
 const gltf=await new GLTFLoader().loadAsync(new URL("../../media/whorl-grazer.glb",import.meta.url).href);
 const scene=new T.Scene();lights(scene);scene.add(gltf.scene);
 const model=gltf.scene,mixer=new T.AnimationMixer(model),cam=new T.PerspectiveCamera(33,1,.015,50);
 const bounds=new T.Box3().setFromObject(model),center=bounds.getCenter(new T.Vector3()),radius=Math.max(.7,bounds.getSize(new T.Vector3()).length()*.7);
 const actionMap=new Map(gltf.animations.map(c=>[c.name,mixer.clipAction(c)]));
 const original=new Map(); let active,paused=matchMedia("(prefers-reduced-motion: reduce)").matches,last=0,view;
 model.traverse(o=>{if(o.isMesh){original.set(o,o.material);}});
 const highlights=new Map();
 function select(key){
  const entry=data[key];if(!entry)return;
  for(const [o,m] of original){
   if(key==="all"||!entry[2](o.name)){o.material=m;continue;}
   if(!highlights.has(o)){const h=m.clone();h.emissive=new T.Color("#587738");h.emissiveIntensity=.62;highlights.set(o,h);}
   o.material=highlights.get(o);
  }
  root.querySelector("[data-whorl-part-title]").textContent=entry[0];root.querySelector("[data-whorl-part-description]").textContent=entry[1];
  for(const b of root.querySelectorAll("[data-whorl-part]"))b.setAttribute("aria-pressed",String(b.dataset.whorlPart===key));
  if(key==="oral"||key==="filament"||key==="leg"){view.state.pitch=-.66;view.request();}
  else if(key==="shell"){view.state.pitch=.95;view.request();}
  view.request();
 }
 function play(name){
  const next=actionMap.get(name);if(!next)return;
  if(active)active.stop();
  active=next.reset();const once=["Takeoff","Land"].includes(name);active.setLoop(once?T.LoopOnce:T.LoopRepeat,once?1:Infinity);active.clampWhenFinished=once;active.play();
  mixer.update(0);
  for(const b of root.querySelectorAll("[data-whorl-motion]"))b.setAttribute("aria-pressed",String(b.dataset.whorlMotion===name));
  status.textContent=name+" · drag to inspect";last=0;view?.request();
 }
 view=viewport(canvas,{yaw:.7,pitch:.73,distance:radius*2.7,
   draw(s){const cp=Math.cos(s.pitch);cam.position.set(center.x+s.distance*Math.sin(s.yaw)*cp,center.y+s.distance*Math.sin(s.pitch),center.z+s.distance*Math.cos(s.yaw)*cp);cam.aspect=canvas.width/Math.max(1,canvas.height);cam.updateProjectionMatrix();cam.lookAt(center);render(scene,cam,canvas,s.ctx);},
   update(t){if(paused){last=0;return false;}const dt=last?Math.min(.06,(t-last)/1000):0;last=t;mixer.update(dt);return true;}
 });
 for(const b of root.querySelectorAll("[data-whorl-part]"))b.addEventListener("click",()=>select(b.dataset.whorlPart));
 for(const b of root.querySelectorAll("[data-whorl-motion]"))b.addEventListener("click",()=>play(b.dataset.whorlMotion));
 for(const b of root.querySelectorAll("[data-whorl-view]"))b.addEventListener("click",()=>{switch(b.dataset.whorlView){case"top":view.state.pitch=1.45;break;case"under":view.state.pitch=-1.25;break;case"reset":view.reset();break;case"in":view.zoom(.83);break;case"out":view.zoom(1.2);break;}view.request();});
 const pause=root.querySelector("[data-whorl-pause]");function setPause(){pause.textContent=paused?"Resume":"Pause";pause.setAttribute("aria-pressed",String(paused));}
 pause.addEventListener("click",()=>{paused=!paused;setPause();last=0;view.request();});setPause();
 root.querySelectorAll(".whorl-controls").forEach(el=>el.hidden=false);
 stage.dataset.ready="true";play("Idle");
 window.addEventListener("pagehide",()=>{view.destroy();for(const h of highlights.values())h.dispose();},{once:true});
 }catch(err){console.warn("Whorl Grazer model:",err);fail();}
}
for(const root of document.querySelectorAll("[data-whorl-model]"))init(root);
