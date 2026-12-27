/* Original Onyx suit meshes, using shared on-demand Three.js renderer. */
import {THREE as T,render,available,material,lights,sphere,cylinder,rod,viewport,dispose} from "./three-runtime.js";
const V=(x,y,z)=>new T.Vector3(x,y,z);
const M=(c,metalness=0,roughness=.62,extra={})=>material(c,{metalness,roughness,...extra});
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e;};
const layers=[
 ["Comfort and cooling liner","#809fa8","Wicking, flame-resistant fabric with ventilation and circulating coolant channels; manages sweat, heat and comfort."],
 ["Thermal and cushioning textile","#cead72","Flexible insulating textile and cushioning. Active cooling handles exertion and heat rejection."],
 ["Gas-retaining garment","#8eaa81","Flexible gas barrier. A separate pressure-rated configuration is needed where differential pressure exceeds the approved range."],
 ["Restraining textile","#79849e","High-tenacity woven reinforcement supports joints and limits deformation of the gas barrier."],
 ["Chemical barrier laminate","#e2c79c","Proposed nonporous PFA/FEP-family film bonded to a flexible support. Validated seams, gloves and seals complete the barrier."],
 ["Weather and abrasion cover","#e9e9de","PTFE-rich or fluoropolymer-faced reinforced textile; sacrificial protection for the underlying membrane."],
 ["Vanguard protective modules","#aab6b9","Removable rounded armor-grade Peryn™ composite plates and resilient padding for environmental, industrial, rescue and security hazards. No validated ballistic rating."]
];
const info={
 helmet:["Helmet and neck seal","Broad optical shield, replaceable scratch cover, anti-fog airflow, microphones and sealed neck interface."],
 backpack:["Independent life support","Protected breathing-gas cylinders, regulation, CO₂ removal for recirculation, ventilation, coolant system, battery and emergency reserve."],
 chest:["Chest status","Seal and pressure warnings, environmental telemetry and accessible service connector."],
 wrist:["Wrist computer","Glove-compatible readouts for reserve gas, battery, CO₂, temperature, alarms and research or incident information."],
 gloves:["Sealed gloves","Replaceable abrasion cover and gas/chemical barrier. Science prioritizes dexterity; Vanguard adds protection and grip."],
 boots:["Field boots","Sealed interfaces, insulation, replaceable traction and toe protection."],
 tools:["External modules","Sampling tubes and instruments for science; radio, rescue equipment and emergency reserve for Vanguard. External to the gas envelope."],
 armor:["Vanguard protective modules","Replaceable rounded Peryn™ shoulder, limb, shin and chest covers backed by resilient padding; no claim of invulnerability."],
 joints:["Flexible joints and seals","Segmented joint covers maintain motion. Interfaces are inspected separately for cyclic wear and leaks."]
};
function mesh(g,geo,m,p,s,region){const o=new T.Mesh(geo,m);o.position.set(...p);if(s)o.scale.set(...s);o.userData.region=region;g.add(o);return o;}
function ell(g,p,s,m,r){return mesh(g,sphere,m,p,s,r);}
function block(g,p,s,m,r){return mesh(g,new T.BoxGeometry(...s),m,p,null,r);}
function bar(g,a,b,r,m,region){const o=new T.Mesh(cylinder,m);rod(o,V(...a),V(...b),r);o.userData.region=region;g.add(o);return o;}
function ring(g,p,r,t,m,axis=[0,1,0],region){const o=mesh(g,new T.TorusGeometry(r,t,8,28),m,p,null,region);o.quaternion.setFromUnitVectors(V(0,0,1),V(...axis).normalize());return o;}
function tube(g,pts,r,m,region){return mesh(g,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),24,r,8,false),m,[0,0,0],null,region);}
function profile(g,a,b,r1,r2,m,depth,r){
 const d=V(...b).sub(V(...a)),L=d.length(),pts=[[0,0],[r1*.7,0],[r1,.1*L],[r1*.98,.22*L],[r1*.45+r2*.55,.55*L],[r2,.89*L],[r2*.72,L],[0,L]].map(p=>new T.Vector2(...p));
 const o=mesh(g,new T.LatheGeometry(pts,28),m,a,[1,1,depth],r);o.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());return o;
}
function garment(g,d,m,security){
 const w=security?1.055:1;
 const pts=[[0,.87],[.142+d,.88],[.177+d,1.02],[.159+d,1.12],[.218+d,1.32],[.235+d,1.43],[.194+d,1.51],[.098+d,1.56],[0,1.56]].map(([r,y])=>new T.Vector2(r*w,y));
 mesh(g,new T.LatheGeometry(pts,32),m,[0,0,0],[1,1,.72],"chest");
 ell(g,[0,.88,0],[.178*w+d,.123+d,.131+d*.7],m,"joints");
 for(const x of [-1,1]){
  const s=[x*.223,1.43,0],e=[x*.338,1.18,.013],w=[x*.395,.963,.047],h=[x*.095,.9,0],k=[x*.125,.515,.021],a=[x*.147,.16,0];
  ell(g,s,[.095+d,.10+d,.092+d],m,"joints");profile(g,s,e,.083+d,.065+d,m,.93,"joints");ell(g,e,[.068+d,.075+d,.068+d],m,"joints");profile(g,e,w,.071+d,.054+d,m,.91,"joints");ell(g,[x*.402,.916,.059],[.061+d,.086+d,.045+d],m,"gloves");
  ell(g,h,[.093+d,.123+d,.099+d],m,"joints");profile(g,h,k,.097+d,.068+d,m,1.10,"joints");ell(g,k,[.074+d,.081+d,.079+d],m,"joints");profile(g,k,a,.074+d,.054+d,m,.96,"joints");ell(g,[x*.149,.10,.06],[.074+d,.076+d,.132+d],m,"boots");
 }
 ell(g,[0,1.72,0],[.102+d,.13+d,.10+d],m,"helmet");profile(g,[0,1.53,0],[0,1.66,0],.073+d,.073+d,m,1,"helmet");
}
function equipment(g,security){
 const white=M("#e4e7df",.09,.42),off=M("#b6c4c7",.1,.48),dark=M("#29353e",.12,.66),black=M("#131c25",.12,.5),metal=M("#788b95",.63,.3),accent=M(security?"#c27a64":"#66b7bb",.08,.4),light=M("#b7f0ed",.1,.22,{emissive:0x67c6ca,emissiveIntensity:.45});
 ell(g,[0,1.735,0],[security?.164:.158,.192,.155],white,"helmet");
 ell(g,[0,1.738,.106],[.142,.114,.072],dark,"helmet");
 ell(g,[0,1.747,.124],[.133,.102,.055],M(security?"#354b55":"#526f7d",.52,.16),"helmet");
 ell(g,[-.039,1.789,.161],[.068,.017,.012],M("#9bbec4",.25,.24),"helmet");
 ring(g,[0,1.58,0],.103,.016,metal,[0,1,0],"helmet");
 for(const x of [-1,1]){
  ell(g,[x*.149,1.72,-.017],[.031,.070,.060],off,"helmet");ell(g,[x*.136,1.808,.059],[.023,.022,.031],dark,"helmet");ell(g,[x*.136,1.811,.083],[.016,.016,.012],light,"helmet");
  tube(g,[[x*.10,1.25,.19],[x*.20,1.19,.16],[x*.231,1.30,-.04],[x*.18,1.40,-.16]],.014,dark,"chest");
  ring(g,[x*.291,1.30,0],.090,.01,accent,[x*.36,-.93,0],"joints");
  ring(g,[x*.382,1.00,.038],.071,.009,metal,[x*.2,-.96,.14],"gloves");
  for(let y of [1.205,1.18,1.155])ring(g,[x*.338,y,.014],.075,.007,dark,[x*.30,-.95,0],"joints");
  for(let y of [.55,.525,.50])ring(g,[x*.125,y,.02],.083,.008,dark,[0,1,0],"joints");
  ell(g,[x*.408,.912,.086],[.05,.067,.034],dark,"gloves");ell(g,[x*.365,.928,.087],[.027,.039,.028],dark,"gloves");
  ell(g,[x*.15,.096,.067],[.094,.079,.152],dark,"boots");ell(g,[x*.15,.134,.08],[.087,.068,.13],white,"boots");
  block(g,[x*.15,.043,.065],[.175,.035,.261],dark,"boots");
  for(let z of [-.038,.02,.079,.138,.197])block(g,[x*.15,.027,z],[.172,.016,.031],off,"boots");
  ring(g,[x*.147,.171,0],.074,.011,metal,[0,1,0],"boots");
 }
 ell(g,[0,1.295,.170],[.132,.115,.065],white,"chest");ell(g,[0,1.327,.226],[.087,.055,.012],black,"chest");
 for(let i=0;i<3;i++)ell(g,[-.045+i*.045,1.33,.240],[.012,.011,.007],i===2?accent:light,"chest");
 block(g,[0,1.24,.225],[.075,.020,.025],accent,"chest");
 ell(g,[-.132,1.43,.134],[.051,.051,.012],dark,"chest");ell(g,[-.132,1.43,.147],[.035,.035,.01],accent,"chest");
 ell(g,[-.365,1.067,.075],[.071,.064,.036],white,"wrist");block(g,[-.365,1.069,.111],[.084,.071,.010],black,"wrist");
 for(let i=0;i<3;i++)block(g,[-.381+i*.017,1.075,.119],[.012,.011,.005],light,"wrist");
 // Protected twin gas cylinders and enclosed life support equipment on the back.
 ell(g,[0,1.275,-.198],[.189,.284,.101],dark,"backpack");ell(g,[0,1.30,-.251],[.168,.267,.094],white,"backpack");
 for(let x of [-1,1]){
  let px=x*.123;bar(g,[px,1.07,-.296],[px,1.46,-.296],.058,off,"backpack");ell(g,[px,1.46,-.296],[.058,.058,.058],off,"backpack");ell(g,[px,1.07,-.296],[.058,.058,.058],off,"backpack");
  ring(g,[px,1.35,-.296],.061,.013,accent,[0,1,0],"backpack");ring(g,[px,1.13,-.296],.061,.011,dark,[0,1,0],"backpack");bar(g,[px,1.485,-.296],[px,1.515,-.296],.026,metal,"backpack");
 }
 ell(g,[0,1.481,-.287],[.117,.074,.064],white,"backpack");for(let i=0;i<4;i++)block(g,[0,1.14+i*.062,-.351],[.07,.018,.018],dark,"backpack");
 ring(g,[0,.925,0],.180,.022,dark,[0,1,0],"tools").scale.y=.78;
 for(let x of [-1,1]){ell(g,[x*.181,.933,.015],[.064,.104,.071],dark,"tools");ell(g,[x*.195,.945,.068],[.055,.092,.036],white,"tools");block(g,[x*.192,.972,.105],[.063,.024,.009],accent,"tools");}
 if(!security){
  for(let x of [-.052,0,.052]){bar(g,[x,.80,.138],[x,.925,.138],.026,off,"tools");ell(g,[x,.91,.138],[.026,.021,.026],accent,"tools");ring(g,[x,.83,.138],.028,.005,metal,[0,1,0],"tools");}
  ell(g,[.20,1.41,.118],[.046,.073,.042],white,"tools");ell(g,[.20,1.43,.154],[.025,.018,.013],light,"tools");
 }else{
  ell(g,[.195,1.382,.095],[.048,.103,.05],dark,"tools");bar(g,[.195,1.46,.095],[.195,1.58,.095],.009,black,"tools");
  ell(g,[0,.965,-.19],[.108,.100,.066],white,"backpack");block(g,[0,.965,-.257],[.104,.034,.012],accent,"backpack");
 }
}
function armor(g){
 const white=M("#ccd6d6",.14,.43),gray=M("#687780",.22,.52),dark=M("#29353c",.05,.64),accent=M("#c27a64",.07,.44);
 ell(g,[0,1.34,.158],[.218,.183,.089],dark,"armor");
 ell(g,[-.101,1.355,.204],[.114,.13,.054],white,"armor");ell(g,[.101,1.355,.204],[.114,.13,.054],white,"armor");
 for(let y of [1.21,1.15,1.09])ell(g,[0,y,.14],[.165,.042,.055],gray,"armor");
 for(let x of [-1,1]){
  ell(g,[x*.237,1.455,.008],[.124,.105,.119],dark,"armor");ell(g,[x*.247,1.47,.038],[.121,.092,.102],white,"armor");ell(g,[x*.260,1.454,.118],[.081,.03,.023],accent,"armor");
  ell(g,[x*.358,1.075,.085],[.094,.12,.054],gray,"armor");ell(g,[x*.363,1.075,.116],[.077,.104,.04],white,"armor");
  ell(g,[x*.136,.738,.103],[.099,.128,.052],dark,"armor");ell(g,[x*.136,.738,.136],[.084,.106,.038],white,"armor");
  ell(g,[x*.126,.515,.103],[.09,.092,.055],gray,"armor");ell(g,[x*.126,.515,.135],[.075,.072,.034],white,"armor");
  ell(g,[x*.144,.316,.065],[.081,.147,.063],dark,"armor");ell(g,[x*.144,.315,.108],[.077,.135,.045],white,"armor");
  ell(g,[x*.189,.897,.015],[.069,.113,.087],gray,"armor");
 }
}
function build(root,security){
 const scene=new T.Scene();lights(scene);
 const active=security?layers:layers.slice(0,6),groups=[];
 active.forEach((l,i)=>{const g=new T.Group();g.name=l[0];scene.add(g);groups.push(g);if(i===6)armor(g);else garment(g,.005+i*.006,M(l[1],0,i===4?.34:.73),security);});
 const gear=new T.Group();gear.name="Equipment and sealed interfaces";scene.add(gear);equipment(gear,security);
 mesh(scene,new T.CylinderGeometry(.58,.60,.023,64),M("#263943",.15,.74),[0,.005,0],null,null);
 ring(scene,[0,.018,0],.56,.006,M("#597582",.24),[0,1,0],null);
 const camera=new T.PerspectiveCamera(32,1,.03,30),canvas=root.querySelector("canvas"),stage=root.querySelector(".suit-stage"),status=root.querySelector(".suit-status"),list=root.querySelector(".suit-layers"),desc=root.querySelector(".suit-description"),title=root.querySelector(".suit-selected");
 let selected=active.length-1,gearOn=true,control;
 const buttons=[];
 function detail(label,description){title.textContent=label;desc.textContent=description;}
 function select(i){
  selected=i;groups.forEach((g,j)=>g.visible=j===i||(i===6&&j===5));gearOn=i===active.length-1;gear.visible=gearOn;
  root.querySelector("[data-suit-action=gear]").setAttribute("aria-pressed",String(gearOn));
  buttons.forEach((b,j)=>{b.setAttribute("aria-pressed",String(j===i));b.classList.toggle("is-removed",j>i);});
  detail(active[i][0],active[i][2]);status.textContent=i===active.length-1?"Full suit assembled.":"Exposed layer: "+active[i][0]+". Outer components removed for inspection.";control?.request();
 }
 for(let i=active.length-1;i>=0;i--){const l=active[i],b=el("button","suit-layer-btn");b.type="button";b.setAttribute("aria-pressed","false");b.title=l[2];const sw=el("span","suit-swatch");sw.style.background=l[1];sw.setAttribute("aria-hidden","true");b.append(sw,el("span","",l[0]));b.addEventListener("click",()=>select(i));list.append(b);buttons[i]=b;}
 const ray=new T.Raycaster();
 function pick(event){const r=canvas.getBoundingClientRect();ray.setFromCamera(new T.Vector2((event.clientX-r.left)/r.width*2-1,1-(event.clientY-r.top)/r.height*2),camera);
  const hit=ray.intersectObjects(scene.children,true).find(h=>h.object.userData.region&&h.object.visible&&h.object.parent.visible);
  const I=hit&&info[hit.object.userData.region];if(I){detail(...I);status.textContent="Selected component: "+I[0]+".";}}
 function draw(s){const aspect=canvas.width/canvas.height;camera.aspect=aspect;const yaw=s.yaw,pitch=s.pitch,d=s.distance*Math.max(1,.77/aspect);
  camera.position.set(d*Math.sin(yaw)*Math.cos(pitch),1+d*Math.sin(pitch),d*Math.cos(yaw)*Math.cos(pitch));camera.lookAt(0,.99,0);camera.updateProjectionMatrix();render(scene,camera,canvas,s.ctx);}
 control=viewport(canvas,{draw,yaw:.55,pitch:.10,distance:4.05,onPick:pick});
 const act=(n,fn)=>root.querySelector("[data-suit-action="+n+"]").addEventListener("click",fn);
 act("restore",()=>{select(active.length-1);detail("Assembled suit","Select a layer to expose it, or click a component on the model to inspect its function.");});
 act("gear",()=>{gearOn=!gearOn;gear.visible=gearOn;root.querySelector("[data-suit-action=gear]").setAttribute("aria-pressed",String(gearOn));status.textContent=gearOn?"External equipment shown.":"External equipment hidden.";control.request();});
 act("front",()=>{control.state.yaw=0;control.state.pitch=.08;control.request();});act("back",()=>{control.state.yaw=Math.PI;control.state.pitch=.08;control.request();});
 act("plus",()=>control.zoom(.87));act("minus",()=>control.zoom(1.15));act("reset",()=>control.reset());
 select(active.length-1);detail("Assembled suit","Drag to rotate, zoom to inspect, and click a component to view its purpose. Select a material layer to peel back the outer garment.");
 root.classList.add("is-ready");stage.setAttribute("aria-busy","false");
 window.addEventListener("pagehide",e=>{if(!e.persisted){control.destroy();dispose(scene);}});
}
for(const root of document.querySelectorAll("[data-onyx-suit]")){
 try{if(!available())throw Error("WebGL unavailable");build(root,root.dataset.onyxSuit==="vanguard");}
 catch(e){console.warn("Suit view unavailable",e);root.querySelector(".suit-status").textContent="Interactive 3D unavailable on this device. The complete layer and equipment specification is below.";root.querySelector(".suit-stage").setAttribute("aria-busy","false");}
}
