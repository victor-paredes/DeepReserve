/* Shared Onyx Three.js integration: original schematic fauna and geological meshes.
   No visual-language encoding; diagnostic overlays are explicitly human instruments. */
import {THREE as T,render,available,material,lights,sphere,viewport,dispose} from "./three-runtime.js";
const V=(x,y,z)=>new T.Vector3(x,y,z), clamp=T.MathUtils.clamp;
const rand=n=>{const x=Math.sin(n*127.1+311.7)*43758.5453;return x-Math.floor(x)};
const colors={shell:"#d6b586",gas:"#ba9263",neural:"#e5c8a2",ganglia:"#e9d5b8",regulator:"#b0b5a4",sensory:"#a8c1b6",feeders:"#d4d6c7",connect:"#a6a9a2",resonator:"#c5a67e"};
const info={
 overview:["Complete anatomy","Three distinct gas-filled pods connected by sparse filaments; no eyes or rigid central body. Click a part or choose one here.","#d6b586"],
 shell:["Gas-retaining membrane","Thin, flexible amber membrane, translucent enough to reveal internal structures. Each pod is separately buoyant.","#d6b586"],
 gas:["Buoyancy chamber","Low molecular-weight gas held inside each pod. Gas retention and volume regulation control lift; this chamber is not a luminous organ.","#ba9263"],
 regulator:["Gas regulation & nutrient-processing tissue","Proposed tissue near the pod base processes aerosols and condensates, regulates gas reserves and detects pressure. Actual metabolism remains undefined.","#b0b5a4"],
 neural:["Neurons & branching fibers","Fine, distributed excitable pathways. Localized flashes indicate incidental light-producing tissue responding to neural activity; they do not convey optical messages.","#e5c8a2"],
 ganglia:["Ganglia & synaptic junctions","Small irregular neural clusters integrate input. Asynchronous flashes occur at localized junctions and propagate along some nearby branches. No eyes or central human-like brain.","#e9d5b8"],
 sensory:["Sensory receptors","Chemical-sensitive and mechanosensitive receptor tissue along pod margins and feeders samples atmospheric composition, pressure waves, vibration and tension. No optical sensors.","#a8c1b6"],
 resonator:["Resonant membrane","Proposed pressure-wave-producing tissue integrated in the membrane, not an external speaker. May deform rhythmically to create low resonances.","#c5a67e"],
 feeders:["Feeding filaments","Fine translucent strands intercept droplets and aerosol particles and sample the local chemical environment; each moves with air currents.","#d4d6c7"],
 connect:["Inter-pod connection","Sparse flexible filaments connect the three pods, transferring mechanical tension, chemical resources and neural signals without creating a solid frame.","#a6a9a2"]
};
function mesh(parent,geo,mat,pos,scale,region){const o=new T.Mesh(geo,mat);o.position.set(...pos);if(scale)o.scale.set(...scale);o.userData.region=region;parent.add(o);return o;}
function ell(p,pos,scale,mat,region){return mesh(p,sphere,mat,pos,scale,region);}
function tube(p,points,r,mat,region){const o=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points.map(v=>V(...v))),Math.max(8,points.length*6),r,5,false),mat);o.userData.region=region;p.add(o);return o;}
function luminousTexture(){const c=document.createElement("canvas");c.width=c.height=64;const g=c.getContext("2d"),grad=g.createRadialGradient(32,32,0,32,32,31);grad.addColorStop(0,"rgba(255,250,230,1)");grad.addColorStop(.20,"rgba(255,235,192,.65)");grad.addColorStop(.52,"rgba(240,188,107,.12)");grad.addColorStop(1,"rgba(240,188,107,0)");g.fillStyle=grad;g.fillRect(0,0,64,64);return new T.CanvasTexture(c);}
function drifter(parent,{scale=1,neural=true,seed=1}={}){
 const root=new T.Group(),shellGroup=new T.Group(),gasGroup=new T.Group(),neuralGroup=new T.Group(),normal=new T.Group();root.add(gasGroup,shellGroup,normal,neuralGroup);parent.add(root);root.scale.setScalar(scale);
 const shell=material(colors.shell,{transparent:true,opacity:.17,roughness:.34,depthWrite:false,side:T.DoubleSide}),gas=material(colors.gas,{transparent:true,opacity:.055,depthWrite:false,roughness:.75});
 const nerveMat=material(colors.neural,{transparent:true,opacity:.36,depthWrite:false,roughness:.6,emissive:0x95704e,emissiveIntensity:.18});
 const receptorMat=material(colors.sensory,{transparent:true,opacity:.48,depthWrite:false,roughness:.65});
 const feederMat=material(colors.feeders,{transparent:true,opacity:.44,depthWrite:false,roughness:.8});
 const linkMat=material(colors.connect,{transparent:true,opacity:.29,depthWrite:false,roughness:.72});
 const regMat=material(colors.regulator,{transparent:true,opacity:.45,depthWrite:false});
 const resonateMat=material(colors.resonator,{transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide});
 const dotMat=material(colors.ganglia,{transparent:true,opacity:.75,depthWrite:false,emissive:0xb79874,emissiveIntensity:.18});
 const texture=luminousTexture(),nodes=[],nerveFlashes=[],feedGroups=[];
 const pods=[[-1.51,.52,.08],[.05,.78,-.34],[1.56,.36,.22]],sizes=[[.65,.87,.60],[.70,.99,.68],[.58,.79,.56]];
 for(let i=0;i<3;i++){
   const [x,y,z]=pods[i], [sx,sy,sz]=sizes[i], k=seed+i*100;
   const o=ell(shellGroup,[x,y,z],[sx,sy,sz],shell,"shell");o.rotation.z=[.15,-.1,-.18][i];o.renderOrder=3;
   ell(gasGroup,[x,y,z],[sx*.88,sy*.89,sz*.87],gas,"gas");
   // Thin natural membrane reinforcement, not simulated lights or glyphs.
   for(let j=0;j<4;j++){
     const a=j*Math.PI*.5+.25*i;const pts=Array.from({length:9},(_,n)=>{const b=.19+2.76*n/8;return [x+sx*Math.sin(b)*Math.cos(a),y+sy*Math.cos(b),z+sz*Math.sin(b)*Math.sin(a)]});
     tube(shellGroup,pts,.007,resonateMat,"shell");
   }
   const base=[x,y-sy*.72,z],center=[x+.07*Math.sin(i),y-sy*.16,z+.03];
   ell(normal,base,[sx*.25,sy*.13,sz*.24],regMat,"regulator");
   // Distributed gas regulation and sensing tissue, no front-facing eye-like organs.
   for(let j=0;j<5;j++){const a=j*2.4;ell(normal,[x+.30*Math.cos(a),y-sy*.55+.10*Math.sin(a),z+.27*Math.sin(a)],[.06,.11,.065],regMat,"regulator");}
   for(let j=0;j<3;j++){
     const a=j*2.094,pts=Array.from({length:12},(_,n)=>{const b=.4+n*.16;return [x+sx*.82*Math.sin(b)*Math.cos(a),y+sy*.83*Math.cos(b),z+sz*.82*Math.sin(b)*Math.sin(a)]});
     tube(normal,pts,.012,resonateMat,"resonator");
   }
   // Rounded distributed neural plexus. Curved branches lead to small synaptic sites.
   for(let j=0;j<11;j++){
     const a=rand(k+j*11)*Math.PI*2, h=(rand(k+j*11+2)-.5)*1.42,rad=Math.sqrt(Math.max(.02,1-h*h))*(.24+rand(k+j*11+4)*.41);
     const end=[x+sx*rad*Math.cos(a),y+sy*h,z+sz*rad*Math.sin(a)],mid=[(center[0]+end[0])*.5+.07*(rand(k+j*11+5)-.5),(center[1]+end[1])*.5,(center[2]+end[2])*.5+.10*(rand(k+j*11+6)-.5)];
     tube(neuralGroup,[center,mid,end],.006,nerveMat,"neural");
     for(let n=0;n<2;n++){
       const e=[end[0]+.10*(rand(k+j*13+n)-.5),end[1]+.14*(rand(k+j*13+n+3)-.5),end[2]+.13*(rand(k+j*13+n+5)-.5)];
       tube(neuralGroup,[mid,end,e],.004,nerveMat,"neural");
       const q=.017+rand(k+j*13+n+20)*.014;ell(neuralGroup,e,[q,q*.83,q],dotMat,"ganglia");
     }
     const glowMat=new T.SpriteMaterial({map:texture,color:0xffe2b0,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending});const sprite=new T.Sprite(glowMat);sprite.position.set(...end);sprite.scale.set(.115,.115,1);sprite.renderOrder=4;neuralGroup.add(sprite);
     const glowPoint=ell(neuralGroup,end,[.019,.019,.019],new T.MeshBasicMaterial({color:0xffe9ce,transparent:true,opacity:0,depthWrite:false}),"ganglia");
     const pulse={sprite,point:glowPoint,phase:rand(k+j*23+9)*10,period:3.2+rand(k+j*16+3)*8.6,speed:.36+rand(k+j*11)*.2,end:V(...end),mid:V(...mid)};
     nodes.push(pulse);
     const bead=ell(neuralGroup,mid,[.013,.013,.013],new T.MeshBasicMaterial({color:0xf7ddad,transparent:true,opacity:0,depthWrite:false}),"neural");nerveFlashes.push({bead,from:V(...center),via:V(...mid),to:V(...end),pulse});
   }
   // Pale fine feeders, varying lengths, no solid marine-animal arms.
   const feederGroup=new T.Group();feederGroup.position.set(...base);root.add(feederGroup);feedGroups.push({g:feederGroup,base,phase:i*1.8});
   for(let j=0;j<10;j++){
     const a=rand(k+j*5)*Math.PI*2,len=.65+rand(k+j*9+1)*1.15,ox=Math.cos(a)*sx*.31,oz=Math.sin(a)*sz*.31;
     const pts=[[ox,.02,oz],[ox*1.12+.06,-len*.28,oz*1.12],[ox*1.65-.07,-len*.60,oz*1.48],[ox*2.2+.14*(rand(k+j*10)-.5),-len,oz*1.85]];
     tube(feederGroup,pts,.006+rand(k+j*27)*.003,feederMat,"feeders");
     if(j%2===0){ell(feederGroup,pts[2],[.023,.037,.023],receptorMat,"sensory");tube(feederGroup,[pts[1],[pts[2][0]+.10,pts[2][1]-.14,pts[2][2]+.06],[pts[3][0]+.10,pts[3][1]+.16,pts[3][2]-.02]],.003,feederMat,"feeders");}
   }
   for(let j=0;j<10;j++){const a=j*2*Math.PI/10;ell(normal,[x+sx*.69*Math.cos(a),y-sy*.46,z+sz*.69*Math.sin(a)],[.023,.035,.022],receptorMat,"sensory");}
 }
 for(let i=0;i<2;i++){const [a,b]=[pods[i],pods[i+1]];for(let j=0;j<4;j++){let yoff=(j-1.5)*.16;const pts=[[a[0]+sizes[i][0]*.85,a[1]+yoff,a[2]],[a[0]+.81,a[1]+yoff-.09-(j%2)*.08,(a[2]+b[2])/2],[b[0]-.82,b[1]+yoff+.09,(a[2]+b[2])/2],[b[0]-sizes[i+1][0]*.83,b[1]+yoff,b[2]]];tube(normal,pts,.006,linkMat,"connect");}}
 function animate(t,enabled=true){
   for(const {g,phase} of feedGroups){g.rotation.z=.035*Math.sin(t*.74+phase);g.rotation.x=.040*Math.cos(t*.54+phase);}
   for(const n of nodes){const p=((t+n.phase)%n.period)/n.period,v=enabled?Math.max(0,1-Math.abs(p-.095)/.095):0;n.sprite.material.opacity=v*.70;n.point.material.opacity=v*.93;n.sprite.scale.setScalar(.065+.12*v);}
   for(const n of nerveFlashes){const phase=((t+n.pulse.phase+.21)%n.pulse.period)/n.pulse.period,v=enabled?Math.max(0,1-Math.abs(phase-.065)/.065):0;n.bead.material.opacity=v*.7;n.bead.position.copy(n.from).lerp(n.to,clamp(phase/.13,0,1));}
 }
 if(!neural)neuralGroup.visible=false;
 return {root,shellGroup,gasGroup,neuralGroup,normal,nodes,animate,texture};
}
function setup(root,scene,{center=[0,0,0],distance=8,yaw=.15,pitch=.15,animate=()=>false,onPick,onReset}={}){
 const canvas=root.querySelector("canvas"),status=root.querySelector(".fauna-model-status"),stage=root.querySelector(".fauna-stage"),camera=new T.PerspectiveCamera(36,1,.03,60);
 let paused=false,elapsed=0,last=null,view;
 const action=(key,fn)=>root.querySelector("[data-action="+key+"]")?.addEventListener("click",fn);
 const setStatus=s=>{status.textContent=s;};
 const detail=(title,desc)=>{root.querySelector(".fauna-selected").textContent=title;root.querySelector(".fauna-detail").textContent=desc;};
 const ray=new T.Raycaster();
 function pick(e){if(!onPick)return;const b=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),camera);const hit=ray.intersectObjects(scene.children,true).find(h=>h.object.userData.region&&visible(h.object));if(hit)onPick(hit.object.userData.region);}
 function visible(o){while(o){if(!o.visible)return false;o=o.parent;}return true;}
 const reduced=()=>window.OnyxSettings?.reduced()??matchMedia("(prefers-reduced-motion: reduce)").matches;
 view=viewport(canvas,{yaw,pitch,distance,draw:s=>{const a=canvas.width/Math.max(1,canvas.height),d=s.distance*Math.max(1,.83/a);camera.aspect=a;camera.position.set(center[0]+d*Math.sin(s.yaw)*Math.cos(s.pitch),center[1]+d*Math.sin(s.pitch),center[2]+d*Math.cos(s.yaw)*Math.cos(s.pitch));camera.lookAt(...center);camera.updateProjectionMatrix();camera.updateMatrixWorld();render(scene,camera,canvas,s.ctx);},update:t=>{if(last===null)last=t;const dt=Math.min(.08,(t-last)/1000);last=t;if(paused||reduced())return false;elapsed+=dt;return animate(elapsed,dt)!==false;},onPick:pick});
 action("reset",()=>{view.reset();onReset?.();});action("zoom-in",()=>view.zoom(.86));action("zoom-out",()=>view.zoom(1.16));
 const pause=root.querySelector("[data-action=pause]");action("pause",()=>{paused=!paused;last=null;pause.setAttribute("aria-pressed",String(paused));pause.textContent=paused?"Resume activity":"Pause activity";view.request();});
 const reduceChanged=()=>{last=null;view.request();};window.addEventListener("onyx:settings",reduceChanged);stage.setAttribute("aria-busy","false");root.classList.add("is-ready");setStatus("Interactive 3D · drag to rotate");
 window.addEventListener("pagehide",e=>{if(!e.persisted){view.destroy();window.removeEventListener("onyx:settings",reduceChanged);const textures=new Set();scene.traverse(o=>{if(o.material?.map)textures.add(o.material.map);});dispose(scene);textures.forEach(t=>t.dispose());}},{once:true});
 return {view,action,detail,setStatus,request:()=>view.request(),reduced};
}
function list(root,entries,select){
 const list=root.querySelector(".fauna-parts"),buttons=new Map();
 for(const [id,entry] of Object.entries(entries)){const b=document.createElement("button");b.type="button";b.setAttribute("aria-pressed","false");const dot=document.createElement("i");dot.style.background=entry[2]||"#b7d4dc";dot.setAttribute("aria-hidden","true");const label=document.createElement("span");label.textContent=entry[0];b.append(dot,label);b.addEventListener("click",()=>select(id));list.append(b);buttons.set(id,b);}
 return id=>buttons.forEach((b,k)=>b.setAttribute("aria-pressed",String(k===id)));
}
function anatomy(root){
 const scene=new T.Scene();lights(scene);const d=drifter(scene);let neural=true,membranes=true,selected="overview",mark,control;
 const choose=id=>{if(!info[id])return;selected=id;mark(id);control.detail(info[id][0],info[id][1]);if(id==="neural"||id==="ganglia"){neural=true;d.neuralGroup.visible=true;root.querySelector("[data-action=neural]").setAttribute("aria-pressed","true");}if(id==="shell"){membranes=true;d.shellGroup.visible=true;root.querySelector("[data-action=shell]").setAttribute("aria-pressed","true");}control.setStatus("Selected: "+info[id][0]);control.request();};
 mark=list(root,info,choose);
 control=setup(root,scene,{center:[0,-.41,0],distance:8.2,yaw:.16,pitch:.07,animate:t=>{d.animate(t,neural);return true;},onPick:choose});
 control.action("shell",()=>{membranes=!membranes;d.shellGroup.visible=membranes;root.querySelector("[data-action=shell]").setAttribute("aria-pressed",String(membranes));control.setStatus(membranes?"Membranes visible":"Membranes hidden · internal anatomy");control.request();});
 control.action("neural",()=>{neural=!neural;d.neuralGroup.visible=neural;root.querySelector("[data-action=neural]").setAttribute("aria-pressed",String(neural));control.setStatus(neural?"Neural pathways and incidental flashes visible":"Neural pathways hidden");control.request();});
 choose(selected);d.animate(.3,true);
}
function communication(root){
 const scene=new T.Scene();lights(scene);const a=drifter(scene,{scale:.56,seed:9}),b=drifter(scene,{scale:.56,seed:23});
 a.root.position.set(-2,.15,0);b.root.position.set(2,-.05,.25);b.root.rotation.y=.25;
 const acoustic=new T.Group(),chemical=new T.Group(),electric=new T.Group();scene.add(acoustic,chemical,electric);
 const rings=[];for(let i=0;i<5;i++){const ring=new T.Mesh(new T.TorusGeometry(.65,.012,6,64),new T.MeshBasicMaterial({color:0x9ebfca,transparent:true,opacity:.4,depthWrite:false}));ring.rotation.y=Math.PI/2;ring.position.set(-1+i*.55,.4,-.02);acoustic.add(ring);rings.push(ring);}
 const particles=[];for(let i=0;i<34;i++){const p=ell(chemical,[0,0,0],[.023,.023,.023],new T.MeshBasicMaterial({color:0xa5c1a1,transparent:true,opacity:.45,depthWrite:false}),"chemical");particles.push(p);}
 // Local near-organ electric sensing radius; never a directed long-range beam.
 for(const x of [-2,2]){const e=new T.Mesh(new T.SphereGeometry(.70,16,9),new T.MeshBasicMaterial({color:0xc6aa79,wireframe:true,transparent:true,opacity:.13,depthWrite:false}));e.position.set(x,.35,0);electric.add(e);}
 const entries={all:["All channels","Two independent organisms float apart. Overlays show invisible, hypothetical human-instrument measurements, not colors or signals the organisms see.","#dce5e8"],acoustic:["Acoustic resonance","Pressure waves travel through the gas; ring motion is a schematic instrument overlay, not an optical emission or a measured range.","#9ebfca"],chemical:["Chemical plume","Volatile ratios and charged particles disperse with wind. Dots are artificial tracers; the actual signal is nonvisual and affected by mixing.","#a5c1a1"],electric:["Local field sensing","Short-range electric/electrochemical sensing near each organism; ordinary atmospheric gas does not support an assumed long-range electric link.","#c6aa79"]};
 let mark,control;const choose=id=>{acoustic.visible=id==="all"||id==="acoustic";chemical.visible=id==="all"||id==="chemical";electric.visible=id==="all"||id==="electric";mark(id);control.detail(...entries[id].slice(0,2));control.request();};
 mark=list(root,entries,choose);
 const update=t=>{a.animate(t);b.animate(t+1.9);rings.forEach((o,i)=>{const p=(t*.32+i*.2)%1;o.position.x=-1.25+p*2.5;o.scale.setScalar(.7+p*.65);o.material.opacity=.12+.26*Math.sin(Math.PI*p);});particles.forEach((p,i)=>{const n=(t*.18+rand(i+20))%1;p.position.set(-1.3+n*2.7,.45+(rand(i*3+2)-.5)*(.35+n*.75),.25+Math.sin(i*2)*(.15+n*.4));p.material.opacity=.16+.31*(1-n);});return true;};
 control=setup(root,scene,{center:[0,-.15,0],distance:10.8,yaw:.2,pitch:.08,animate:update});update(0);choose("all");
}
function hexRing(outer,inner,depth){
 const shape=new T.Shape(),hole=new T.Path();for(let i=0;i<6;i++){const a=Math.PI/2+i*Math.PI/3,x=Math.cos(a)*outer,y=Math.sin(a)*outer; i?shape.lineTo(x,y):shape.moveTo(x,y);}shape.closePath();for(let i=5;i>=0;i--){const a=Math.PI/2+i*Math.PI/3,x=Math.cos(a)*inner,y=Math.sin(a)*inner;i===5?hole.moveTo(x,y):hole.lineTo(x,y);}hole.closePath();shape.holes.push(hole);return new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
}
function lattice(root){
 const scene=new T.Scene();lights(scene);const rock=new T.Group(),diag=new T.Group();scene.add(rock,diag);const frames=hexRing(.40,.32,.34),cellGeo=new T.CylinderGeometry(.305,.305,.24,6,1,false);cellGeo.rotateX(Math.PI/2);cellGeo.rotateZ(Math.PI/6);
 const frameMat=material("#4a414a",{roughness:.95,metalness:.06}),dark=material("#211e28",{roughness:.91}),pale=material("#827a80",{roughness:.88}),stone=material("#353039",{roughness:.96});
 const cells=[],nodes=[],connections=[];
 for(let r=0;r<5;r++){for(let c=0;c<6;c++){
   if((r===0&&(c===0||c===5))||(r===4&&(c===0||c===5))||(r===1&&c===0))continue;
   const x=(c-2.7)*.70+(r%2)*.35,y=(2-r)*.60,z=(rand(r*79+c*13)-.5)*.17,id=cells.length,cell=new T.Group();cell.position.set(x,y,z);rock.add(cell);
   mesh(cell,frames,frameMat,[0,0,0],null,"cell");mesh(cell,cellGeo,rand(id*17+4)>.47?pale:dark,[0,0,.11],null,"cell");
   if(rand(id*19)>.42)tube(cell,[[-.14,.19,.246],[-.06,.05,.246],[.10,-.03,.246],[.14,-.20,.246]],.009,stone,"cell");
   const dot=ell(diag,[x,y,z+.46],[.10,.10,.10],new T.MeshBasicMaterial({color:0x93bdb7,transparent:true,opacity:.70,depthWrite:false}),"diagnostic");
   cells.push({x,y,z,r,c,dot,id});nodes.push(dot);
 }}
 for(let i=0;i<18;i++){const a=i*Math.PI*2/18,rad=1+rand(i*81)*.22,x=Math.cos(a)*2.28*rad,y=Math.sin(a)*1.56*rad,z=-.22+rand(i*15)*.13;const g=new T.DodecahedronGeometry(.49+rand(i+9)*.44,0);const o=mesh(rock,g,stone,[x,y,z],[1,.73+rand(i)*.7,.83],"rock");o.rotation.set(rand(i+4),rand(i+7),rand(i+9));}
 // Diagnostic connections are displayed only when enabled, not part of optical lattice appearance.
 for(let i=0;i<cells.length;i++)for(let j=i+1;j<cells.length;j++){const a=cells[i],b=cells[j],dist=Math.hypot(a.x-b.x,a.y-b.y);if(dist<.76){const mid=[(a.x+b.x)/2,(a.y+b.y)/2,.53];const line=tube(diag,[[a.x,a.y,a.z+.46],mid,[b.x,b.y,b.z+.46]],.009,new T.MeshBasicMaterial({color:0xb9c7a4,transparent:true,opacity:.22,depthWrite:false}),"diagnostic");connections.push({a:i,b:j,line});}}
 diag.visible=false;let sample="a",diagnostic=false,contaminated=false,phase=0,active=false,lastRead=-1,control;
 const readouts=root.querySelector(".fauna-readouts"),data=[];
 for(const name of ["Sample","Gas response α (normalized)","Gas response β (normalized)","Coupling quality (illustrative)"]){const div=document.createElement("div"),label=document.createElement("span"),value=document.createElement("strong");label.textContent=name;value.textContent="—";div.append(label,value);readouts.append(div);data.push(value);}
 function field(i,t){const v=sample==="a"?rand(i*17+43):rand(i*31+109);const excited=(Math.sin(t*3-i*.30)+1)/2;const pollution=contaminated?.29*rand(i*23+7):0;return clamp(v*(.65+.35*excited)+pollution,0,1);}
 function read(t){
   const vals=cells.map((_,i)=>field(i,t)),a=vals.reduce((p,v)=>p+v,0)/vals.length,b=vals.reduce((p,v,i)=>p+v*(i%2===0?1:.4),0)/vals.length;
   data[0].textContent=sample==="a"?"State A · same optical surface":"State B · same optical surface";
   data[1].textContent=active?a.toFixed(2):"Await stimulus";data[2].textContent=active?b.toFixed(2):"Await stimulus";data[3].textContent=contaminated?"Perturbed · comparison may be unreliable":"Baseline · schematic";
   for(let i=0;i<nodes.length;i++){const v=vals[i];nodes[i].material.color.setHSL(.48+.12*v,.34,.35+.23*v);nodes[i].scale.setScalar(.08+.09*v);}
   connections.forEach(({a,b,line})=>{line.material.opacity=.08+.26*vals[a]*vals[b]});
 }
 function button(k,on){root.querySelector("[data-action="+k+"]").setAttribute("aria-pressed",String(on));}
 function choose(s){sample=s;active=false;phase=0;button("sample-a",s==="a");button("sample-b",s==="b");control.detail("Optically identical samples","State "+s.toUpperCase()+" has unchanged visible rock. Instrument response is separate from outward appearance; no visual decipherment is possible.");read(0);control.request();}
 control=setup(root,scene,{center:[0,0,0],distance:8.4,yaw:.25,pitch:.17,animate:(t,dt)=>{if(!active)return false;phase+=dt;const frame=Math.floor(phase*5);if(frame!==lastRead){lastRead=frame;read(phase);}return true;},onPick:region=>{if(region==="diagnostic")control.detail("Diagnostic measurement","Pseudocolor belongs to human instrumentation, not a visual message. The underlying lattice remains nonliving and unchanged in optical appearance.");else control.detail("Nonliving mineral chamber", "A naturally occurring geological gas reservoir. The response depends on its hidden chemical state and adjoining chambers, not its visible color.");}});
 control.action("sample-a",()=>choose("a"));control.action("sample-b",()=>choose("b"));
 control.action("diagnostic",()=>{diagnostic=!diagnostic;diag.visible=diagnostic;button("diagnostic",diagnostic);control.setStatus(diagnostic?"Instrument pseudocolor shown · not visible in-world":"Natural geological view · no information visible");control.request();});
 control.action("stimulate",()=>{phase=0;active=true;lastRead=-1;read(control.reduced()?1.3:0);control.setStatus("Stimulated sample · schematic chemical response");control.request();});
 control.action("pollution",()=>{contaminated=!contaminated;button("pollution",contaminated);read(phase);control.setStatus(contaminated?"Contamination perturbs the instrument response":"Baseline restored in experiment");control.request();});
 choose("a");
}
for(const root of document.querySelectorAll("[data-fauna-model]")){
 const mode=root.dataset.faunaModel;const mount=()=>{if(root.classList.contains("is-ready"))return;try{if(!available())throw Error("WebGL unavailable");({anatomy,communication,lattice})[mode](root);}catch(err){console.error(err);root.querySelector(".fauna-model-status").textContent="3D unavailable. The complete text reference remains accessible.";root.querySelector(".fauna-stage").setAttribute("aria-busy","false");}};
 const spoiler=root.closest("details");if(spoiler&&!spoiler.open){spoiler.addEventListener("toggle",()=>{if(spoiler.open)mount();});}else mount();
}
