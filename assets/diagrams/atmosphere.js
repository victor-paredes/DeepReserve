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
core.loadScene(new URL("atmosphere.json?v=gravity-1",base)).then(init).catch(err=>{console.error(err);$(".atlas-loading").textContent="Atlas data unavailable. The reference table remains below.";});
function init(bundle){
 const {scene,palette}=bundle,items=scene.groups.flatMap(g=>g.items),byId=Object.fromEntries(items.map(i=>[i.id,i]));
 let depth=.31,selected=null,scenario=scene.scenarios[0],diagram,focusProfile="pressure",bandSamples=[],profilePoints=[],currentSample=null;
 const model=scene.science,meta=model.profiles,referenceRows=new Map(), earthG=9.80665,refRadius=model.reference_radius_km*1000,GM=model.gravity_m_s2*refRadius**2;
 const drifter=model.veil_drifter;let liftGas="hydrogen",ambientMix="reference",intactPods=3,podVolume=drifter.default_volume_m3,bodyMass=drifter.default_body_mass_kg;
 const fmt=(n,d=2)=>Number.isFinite(n)?Number(n.toFixed(d)).toLocaleString("en-US",{maximumFractionDigits:d}):"—";
 const prefs=()=>window.OnyxSettings,setting=(key,fallback)=>prefs()?.get(key)??fallback;
 const F=(k,v,d=2,dual=true)=>prefs()?.format(k,v,d,dual)??(fmt(v,d)+" "+({temperature:"K",pressure:"bar",altitude:"km",distance:"km",density:"kg/m³",aerosol:"mg/m³",concentration:"ppmv",speed:"m/s",extinction:"km⁻¹",wavelength:"nm",acceleration:"m/s²",mass:"kg",volume:"m³",force:"N"})[k]);
 const profileKind={temperature:"temperature",pressure:"pressure",density:"density",aerosols:"aerosol",chemistry:"concentration",visibility:"distance",gravity:"acceleration",lift:"density"};
 const P=(id,v,d=2)=>prefs()?.number(profileKind[id],v,d)??fmt(v,d),PU=id=>prefs()?.unit(profileKind[id])??meta[id].unit;
 const tAt=p=>model.reference_temperature_K*Math.pow(p/model.reference_pressure_bar,model.thermal_exponent);
 const radiusAt=p=>1/(1/refRadius-model.gas_constant*(model.reference_temperature_K-tAt(p))/(model.mean_molar_mass_kg_mol*model.thermal_exponent*GM));
 const crustRadius=radiusAt(model.surface_pressure_bar);
 const bandAt=v=>scene.layers.find(l=>v>=l.range[0]&&v<l.range[1])||scene.layers.at(-1);
 const sample=(v,band=bandAt(v))=>{
  const m=band.model,[p0,p1]=m.pressure_bar,[lo,hi]=band.range,p=p0*Math.pow(p1/p0,clamp((v-lo)/(hi-lo),0,1));
  const temperature=tAt(p),R=model.gas_constant,M=model.mean_molar_mass_kg_mol,density=p*1e5*M/(R*temperature),
  radius=radiusAt(p),altitude=Math.max(0,(radius-crustRadius)/1000),relativeAltitude=(radius-refRadius)/1000,gravity=GM/radius**2;
  const aerosols=m.aerosol_mg_m3*scenario.pollution/scene.scenarios[0].pollution,
  ap=model.aerosol,ext=ap.background_extinction_km_inverse+3*ap.extinction_efficiency*(aerosols*1e-6)/(4*ap.effective_radius_um*1e-6*ap.particle_density_kg_m3)*1000,
  visibility=-Math.log(ap.contrast_threshold)/ext;
  return {temperature,pressure:p,density,aerosols,chemistry:m.SO2_ppmv+m.H2S_ppmv,visibility,altitude,relativeAltitude,gravity,ext,lift:density-p*1e5*.002016/(R*temperature),SO2:m.SO2_ppmv,H2S:m.H2S_ppmv,wind:m.wind_m_s*scenario.wind/scene.scenarios[0].wind,gust:m.gust_increment_m_s*scenario.wind/scene.scenarios[0].wind,direction:m.wind_direction,band};
 };
 const norm=(id,v)=>{const m=meta[id];return clamp(m.scale==="log"?Math.log(Math.max(v,m.min)/m.min)/Math.log(m.max/m.min):(v-m.min)/(m.max-m.min),0,1);};
 function rebuildSamples(){
  bandSamples=scene.layers.map(b=>sample(b.id==="crust"?b.range[0]:(b.range[0]+b.range[1])/2,b));
  // Continuous P/T/density samples, stepped design-input bands shown with midpoint markers.
  profilePoints=Array.from({length:49},(_,i)=>{const v=scene.layers.at(-1).range[0]*i/48;return {v,s:sample(v)};});
 }
 rebuildSamples();
 const valueFor=(id,s)=>{
  switch(id){
   case "temperature":return F("temperature",s.temperature,0);
   case "pressure":return F("pressure",s.pressure);
   case "density":return F("density",s.density);
   case "gravity":return F("acceleration",s.gravity,4)+(prefs()?.unit("acceleration")==="g"?"":" · "+fmt(s.gravity/earthG,4)+" g");
   case "lift":return F("density",s.lift,3)+" gross H₂ lift";
   case "drifters":return drifter.ecology_by_band[s.band.id];
   case "aerosols":return F("aerosol",s.aerosols);
   case "chemistry":return F("concentration",s.chemistry,0)+" sulfur gases (SO₂ "+F("concentration",s.SO2,0)+" + H₂S "+F("concentration",s.H2S,0)+")";
   case "visibility":return F("distance",s.visibility)+" MOR · "+F("extinction",s.ext)+" extinction";
   case "clouds":return F("aerosol",s.aerosols)+" local aerosol · "+F("extinction",s.ext)+" optical extinction";
   case "winds":return F("speed",s.wind,1)+" · "+s.direction;
   case "aurora":return F("wavelength",557.7,1)+" candidate emission · upper ionosphere; altitude and intensity unknown";
   case "storms":return "2 schematic cells · "+(s.band.id==="veil"||s.band.id==="deep"?"potential local storm exposure":"outside illustrated storm bands");
   case "precipitation":return s.band.id==="veil"||s.band.id==="deep"?"Possible falling aerosol/condensate · rate unknown":"No modeled precipitation rate";
   case "turbulence":return "+"+F("speed",s.gust,1)+" assumed gust increment";
   case "islands":return "6 depicted formations · "+F("density",s.lift)+" gross H₂ lift at selected air level";
   case "settlements":return "4 illustrated modules on 2 aeroliths · actual capacity unknown";
   case "flora":return "Speculative local colonies · abundance and luminosity not quantified";
   case "terrain":return "Crust datum "+F("altitude",0,0)+" · "+F("pressure",model.surface_pressure_bar,0,false)+" surface air";
   case "minerals":return "2 schematic prospect markers · ore grade and reserves unknown";
   case "vehicles":return "2 illustrated craft · local design load "+F("pressure",s.pressure,2,false)+", "+F("temperature",s.temperature,0);
   case "routes":return "4 schematic route segments · distances undefined";
   case "relays":return "2 repeater installations · range undefined";
   case "sensors":return "4 coverage markers · actual range undefined";
   case "hazards":return "Non-breathable · "+F("pressure",s.pressure,2,false)+" / "+F("temperature",s.temperature,0)+" / "+F("concentration",s.chemistry,0)+" sulfur tracers";
   case "probe":return F("altitude",s.altitude,1)+" above crust · "+F("pressure",s.pressure,2,false);
   default:return "Not established";
  }
 };
 function activeFocus(){return checks.get(focusProfile)?.checked?focusProfile:scene.profiles.find(id=>checks.get(id)?.checked)||null;}
 function setMultiple(mode){for(const item of items){const on=mode==="default"?item.initial:mode==="all";checks.get(item.id).checked=on;diagram.setLayer(item.id,on);}selected=null;updateDetails();}
 function updateDrifter(s){
  const R=model.gas_constant,T=s.temperature,p=s.pressure*1e5;
  const ambient=ambientMix==="reference"?s.density:p*(ambientMix==="air"?.02897:.04401)/(R*T);
  const gas=liftGas==="heated"?ambient/2:p*drifter.gas_molar_mass_kg_mol[liftGas]/(R*T);
  const volume=podVolume*intactPods/drifter.pod_count,capacity=(ambient-gas)*volume,margin=capacity-bodyMass,force=margin*s.gravity;
  const set=(k,v)=>{const el=$(".atlas-drifter-"+k);if(el)el.textContent=v;};
  set("volume-value",F("volume",podVolume,0));set("mass-value",F("mass",bodyMass,0));set("ambient",F("density",ambient,3));set("gas",F("density",gas,3));set("capacity",F("mass",capacity,0));set("margin",(margin>0?"+":"")+F("mass",margin,0));set("force",(force>0?"+":"")+F("force",force,0));set("direction",Math.abs(margin)<bodyMass*.01?"Nearly neutral":margin>0?"Positive buoyancy · tends to rise":"Negative buoyancy · tends to sink");set("ecology",drifter.ecology_by_band[s.band.id]);
  $(".atlas-drifter-panel").dataset.pods=String(intactPods);
 }
 const technicalFont=getComputedStyle(root).getPropertyValue("--body-font").trim()||"system-ui";
 const checks=new Map(),bands=new Map(),readings=new Map();
 const canvas=$(".atlas-canvas"),controls=$(".atlas-groups"),probe=$(".atlas-depth"),stage=$(".atlas-stage");
 function updateDetails(){
  const band=scene.layers.find(l=>depth>=l.range[0]&&depth<l.range[1])||scene.layers.at(-1);
  $(".atlas-region").textContent=band.name;$(".atlas-environment").textContent=band.id==="archipelago"?"Provisional "+(prefs()?.range("pressure",1,2)??"1–2 bar")+" working band; buoyant islands and settlements.":band.environment;$(".atlas-operations").textContent=band.operations;$(".atlas-hazard").textContent=band.hazard;
  const s=sample(depth,band),focus=activeFocus();currentSample=s;updateDrifter(s);$(".atlas-depth-value").textContent=F("altitude",s.altitude,1)+" · "+F("pressure",s.pressure,2,false)+" · "+fmt(s.gravity/earthG,4)+" g";probe.value=String(Math.round(depth*100));probe.setAttribute("aria-valuetext",band.name+", "+F("altitude",s.altitude,1)+" above crust, "+F("pressure",s.pressure,2,false)+", "+valueFor("gravity",s));
  $(".atlas-probe-location").textContent=band.id==="crust"? "Surface air · "+F("altitude",0,0)+" above crust":F("altitude",s.altitude,1)+" above crust · "+Math.round(depth*100)+"% schematic depth";
  $(".atlas-probe-location").textContent+=" · "+(s.relativeAltitude>=0?"+":"")+F("altitude",s.relativeAltitude,2,false)+" from settlement datum";
  $(".atlas-scenario-note").textContent=scenario.note;
  for(const [id,row] of readings){const on=checks.get(id)?.checked;row.value.textContent=valueFor(id,s);row.element.classList.toggle("is-off",!on);row.element.classList.toggle("is-focused",focus===id);row.element.setAttribute("aria-pressed",String(focus===id));row.element.dataset.onyxTip=byId[id].label;row.element.dataset.onyxTipValue=valueFor(id,s);row.element.dataset.onyxTipDetail=meta[id].legend+(on?" · Select to focus axis":" · Hidden; select to enable and focus");}
  $(".atlas-profile-caption").textContent=focus?byId[focus].label+" · "+PU(focus)+" · "+(meta[focus].scale==="log"?"logarithmic":"linear")+" axis"+(focus==="gravity"?" (magnified, not zero-based)":"")+". Points are band midpoints or surface air; other enabled traces have independent axes. Select a reading to change scale.":"No profiles visible. Select a reading to enable its trace.";
  for(const [id,row] of referenceRows){row.value.textContent=valueFor(id,s);row.status.textContent=checks.get(id).checked?"Visible":"Hidden";row.status.classList.toggle("is-off",!checks.get(id).checked);}
  for(const [i,layer] of scene.layers.entries()){const note=bands.get(layer.id)?.querySelector(".atlas-band-note");if(note){const v=bandSamples[i];bands.get(layer.id).dataset.onyxTipValue=F("altitude",v.altitude,1)+" · "+F("pressure",v.pressure,2,false)+" · "+valueFor("gravity",v);note.textContent=layer.id==="crust"?"Surface "+F("pressure",v.pressure,0,false):focus?P(focus,v[focus],focus==="gravity"?4:focus==="temperature"||focus==="chemistry"?0:2)+" "+PU(focus):(prefs()?.range("pressure",...layer.model.pressure_bar)??fmt(layer.model.pressure_bar[0])+"–"+fmt(layer.model.pressure_bar[1])+" bar");}}
  $(".atlas-overlay-count").textContent=items.filter(i=>checks.get(i.id).checked).length+" / "+items.length+" enabled";
  for(const [id,button] of bands){const active=id===band.id;button.classList.toggle("is-selected",active);button.setAttribute("aria-pressed",String(active));}
  const detail=$(".atlas-object");detail.hidden=!selected;
  if(selected){$(".atlas-object-name").textContent=selected.name;$(".atlas-object-detail").textContent=" "+(selected.overlay?valueFor(selected.layer,s)+" · ":"")+selected.detail+" · Local model: "+F("pressure",s.pressure,2,false)+", "+F("temperature",s.temperature,0)+", "+F("altitude",s.altitude,1)+" above crust · "+valueFor("gravity",s)+".";}
 }
 function selectDepth(v){depth=clamp(v,0,.999);selected=null;updateDetails();diagram.request();}
 function selectObject(obj){selected=obj;depth=clamp(obj.y,0,.999);if(obj.overlay&&scene.profiles.includes(obj.layer))focusProfile=obj.layer;updateDetails();diagram.request();}
 function showMapTooltip(hit,x,y){
  const tip=window.OnyxTooltip;if(!tip)return;
  const box=layout(diagram),v=clamp((y-box.top)/box.height,0,.999),s=sample(v);
  if(hit){const item=byId[hit.layer],local=sample(clamp(hit.overlay?v:(hit.y??v),0,.999));tip.show({title:hit.name||item?.label||"Map feature",value:item?valueFor(hit.layer,local):"",detail:hit.overlay?item.reference.glyph+(hit.layer==="clouds"||hit.layer==="hazards"?" · "+["temperature","aerosols","density","gravity"].filter(id=>checks.get(id).checked).map(id=>byId[id].label+": "+valueFor(id,s)).join(" · "):""):hit.detail,x:canvas.getBoundingClientRect().left+x,y:canvas.getBoundingClientRect().top+y});return;}
  if(x<box.left||x>box.right||y<box.top||y>box.top+box.height){tip.hide();return;}
  const fields=["temperature","aerosols","density"].filter(id=>checks.get(id).checked).map(id=>byId[id].label+": "+valueFor(id,s));
  if(!fields.length){tip.hide();return;}tip.show({title:s.band.name+" · ambient field",value:fields.join(" · "),detail:"Click to move the research probe; select overlay readings to isolate profile data.",x:canvas.getBoundingClientRect().left+x,y:canvas.getBoundingClientRect().top+y});
 }
 const overlayTargets=new Map(items.map(item=>[item.id,{id:"overlay-"+item.id,layer:item.id,name:item.label,detail:item.reference.glyph+" "+item.reference.description,overlay:true}]));
 function overlayTarget(id){return overlayTargets.get(id);}
 for(const band of scene.layers){const b=ui.button({label:band.name,className:"atlas-band",onClick:()=>selectDepth((band.range[0]+band.range[1])/2)});b.style.top=(band.range[0]*100)+"%";b.style.height=((band.range[1]-band.range[0])*100)+"%";b.setAttribute("aria-pressed","false");b.setAttribute("aria-label",band.name);b.replaceChildren(text("span","atlas-band-title",band.name),text("span","atlas-band-short",({upper:"Upper air",archipelago:"Archipelago",veil:"The Veil",deep:"Deep air",crust:"Crust"})[band.id]||band.name));const sub=text("span","atlas-band-note",band.id==="archipelago"?"~1–2 bar":band.id==="crust"?"Solid terrain":band.id==="upper"?"Thinner air":band.id==="veil"?"Dense haze":"High pressure");b.append(sub);b.dataset.onyxTip=band.name;b.dataset.onyxTipDetail=band.environment;$(".atlas-bands").append(b);bands.set(band.id,b);}
 for(const group of scene.groups){const fieldset=text("fieldset","atlas-group"),legend=text("legend","",group.name);fieldset.append(legend);for(const item of group.items){const tile=ui.checkbox({label:item.label,checked:item.initial,onChange:on=>{diagram.setLayer(item.id,on);if(selected&&selected.layer===item.id&&!on)selected=null;updateDetails();}});const input=tile.querySelector("input");checks.set(item.id,input);tile.dataset.onyxTip=item.label;tile.dataset.onyxTipDetail=item.reference.glyph;const dot=text("i","atlas-color");dot.style.background=palette[item.color]||palette.accent;dot.setAttribute("aria-hidden","true");tile.append(dot);fieldset.append(tile);}controls.append(fieldset);}
 for(const id of scene.profiles){const row=ui.button({label:byId[id].label,className:"atlas-reading",onClick:()=>{focusProfile=id;checks.get(id).checked=true;diagram.setLayer(id,true);updateDetails();diagram.request();}}),label=text("span","",byId[id].label),dot=text("i","atlas-color"),value=text("strong","","—");dot.style.background=palette[byId[id].color];label.prepend(dot);row.replaceChildren(label,value);$(".atlas-readings").append(row);readings.set(id,{element:row,value});}
 // One data-driven reference component for all present and future overlay definitions.
 const refs=$(".atlas-reference-groups"),sources=new Map(model.reference_sources.map(s=>[s.id,s]));
 for(const group of scene.groups){const details=text("details","atlas-reference-group"),summary=text("summary","",group.name),grid=text("div","atlas-reference-grid");details.append(summary,grid);
  for(const item of group.items){const r=item.reference,card=text("article","atlas-reference-card"),head=text("div","atlas-ref-head"),dot=text("i","atlas-color"),label=text("h4","",item.label),status=text("span","atlas-ref-status","Visible"),value=text("strong","atlas-ref-value","—");dot.style.background=palette[item.color]||palette.accent;head.append(dot,label,status);card.append(head,value,text("span","atlas-ref-basis",r.basis),text("p","",r.glyph),text("p","",r.description));
   if(r.source_ids.length){const links=text("div","atlas-ref-links");for(const id of r.source_ids){const source=sources.get(id);if(!source)continue;const link=text("a","",source.title);link.href=source.url;link.target="_blank";link.rel="noopener noreferrer";links.append(link);}card.append(links);}grid.append(card);referenceRows.set(item.id,{value,status});}
  refs.append(details);
 }
 const assumptions=$(".atlas-model-assumptions");for(const note of model.notes)assumptions.append(text("li","",note));
 const modelSources=$(".atlas-model-sources");for(const source of model.reference_sources){const li=text("li"),link=text("a","",source.title);link.href=source.url;link.target="_blank";link.rel="noopener noreferrer";li.append(link);modelSources.append(li);}
 $(".atlas-scenario").append(ui.selectField({label:"Scenario",options:scene.scenarios.map(s=>({value:s.id,label:s.label})),value:scenario.id,onChange:id=>{scenario=scene.scenarios.find(s=>s.id===id);rebuildSamples();updateDetails();diagram.request();}}));
 $(".atlas-quality").append(ui.selectField({label:"Effect quality",options:[{value:"standard",label:"Standard"},{value:"economy",label:"Economy"}],value:setting("quality","standard"),onChange:v=>diagram.setQuality(v)}));
 $(".atlas-speed").append(ui.selectField({label:"Weather speed",options:[{value:"0.5",label:"0.5×"},{value:"1",label:"1×"},{value:"2",label:"2×"}],value:setting("weatherSpeed","1"),onChange:v=>diagram.setSpeed(v)}));
 const pause=ui.button({label:"Pause weather",className:"atlas-pause",onClick:()=>{diagram.setPaused(!diagram.paused);pause.textContent=diagram.reduced?"Weather paused":diagram.paused?"Resume weather":"Pause weather";pause.disabled=diagram.reduced;pause.setAttribute("aria-pressed",String(diagram.paused));}});
 const reset=ui.button({label:"Reset view",className:"atlas-reset",onClick:()=>{diagram.resetCamera();selectDepth(.31);}});
 const defaults=ui.button({label:"Default overlays",className:"atlas-defaults",onClick:()=>setMultiple("default")});
 const all=ui.button({label:"All overlays",className:"atlas-all",onClick:()=>setMultiple("all")});
 const none=ui.button({label:"No overlays",className:"atlas-none",onClick:()=>setMultiple("none")});
 $(".atlas-actions").append(pause,reset,defaults,all,none);
 probe.addEventListener("input",()=>selectDepth(Number(probe.value)/100));
 const drifterSelect=(selector,label,options,value,onChange)=>$(selector).append(ui.selectField({label,options:options.map(([value,label])=>({value,label})),value,onChange:v=>{onChange(v);updateDrifter(currentSample);diagram.request();}}));
 drifterSelect(".atlas-drifter-gas-select","Lifting gas",[["hydrogen","Hydrogen"],["helium","Helium"],["air","Earth-like air"],["heated","Heated ambient (half density)"]],liftGas,v=>liftGas=v);
 drifterSelect(".atlas-drifter-mix-select","Ambient composition experiment",[["reference","Onyx reference mixture"],["air","Earth-like air"],["co2","Pure CO₂"]],ambientMix,v=>ambientMix=v);
 drifterSelect(".atlas-drifter-pod-select","Intact pods",[["3","3 · intact"],["2","2 · one deflated"],["1","1 · two deflated"],["0","0 · all deflated"]],"3",v=>intactPods=Number(v));
 $(".atlas-drifter-volume-input").addEventListener("input",e=>{podVolume=Number(e.target.value);updateDrifter(currentSample);diagram.request();});
 $(".atlas-drifter-mass-input").addEventListener("input",e=>{bodyMass=Number(e.target.value);updateDrifter(currentSample);diagram.request();});
 const moving=["drifters","clouds","winds","aurora","storms","precipitation","turbulence","flora","islands","settlements","vehicles"];
 diagram=new core.Diagram(canvas,bundle,{render,animate:d=>moving.some(id=>d.layer(id)>.003),onPick:selectObject,onHover:showMapTooltip,resolvePick:(object,x,y)=>({...object,y:clamp((y-layout(diagram).top)/layout(diagram).height,0,.999)}),onEmpty:(x,y)=>{const box=layout(diagram);selectDepth((y-box.top)/box.height);}});
 function syncPref(changed=["quality","weatherSpeed","weather","motion"]){if(changed.includes("quality"))diagram.setQuality(setting("quality","standard"));if(changed.includes("weatherSpeed"))diagram.setSpeed(setting("weatherSpeed","1"));if(changed.includes("motion"))diagram.setReduced(prefs()?.reduced()??matchMedia("(prefers-reduced-motion: reduce)").matches);if(changed.includes("weather")||changed.includes("motion"))diagram.setPaused(!setting("weather",true)||diagram.reduced);
 for(const [sel,k] of [[".atlas-quality","quality"],[".atlas-speed","weatherSpeed"]]){const input=$(sel).querySelector("select");if(input){input.value=setting(k,input.value);ui.dropdown(input)?.sync();}}
 pause.textContent=diagram.reduced?"Weather paused":diagram.paused?"Resume weather":"Pause weather";pause.disabled=diagram.reduced;pause.setAttribute("aria-pressed",String(diagram.paused));}
 syncPref();window.addEventListener("onyx:settings",e=>{if(e.detail.changed.some(k=>["quality","weatherSpeed","weather","motion"].includes(k)))syncPref(e.detail.changed);updateDetails();diagram.request();});
 $(".atlas-loading").hidden=true;stage.classList.add("is-ready");updateDetails();
 function layout(d){
  const w=d.w,h=d.h, left=Math.max(64,Math.min(132,w*.24)), right=Math.max(48,Math.min(108,w*.19)), top=30,bottom=18;
  const plot=w-right-left,height=Math.max(1,h-top-bottom),modelScale=clamp(Math.min(height/490,Math.max(1.12,plot/280)),.9,1.55);
  return {left,right:w-right,top,height:h-top-bottom,cx:(left+w-right)/2,scale:Math.max(25,plot/2.14),modelScale,profileLeft:w-right+7,profileWidth:right-14};
 }
 const line=(ctx,x1,y1,x2,y2,color,width=1)=>{ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
 const path=(ctx,points,color,width=1)=>{if(points.length<2)return;ctx.beginPath();points.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke();};
 function cloudSprite(d){return d.sprite("cloud-v1",(c,g)=>{c.width=256;c.height=72;for(let i=0;i<8;i++){const x=30+hash(i+2)*196,y=22+hash(i+35)*28,r=22+hash(i+11)*24;const grad=g.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,rgba(d.color("fog"),.38));grad.addColorStop(.55,rgba(d.color("haze"),.14));grad.addColorStop(1,rgba(d.color("fog"),0));g.fillStyle=grad;g.fillRect(x-r,y-r,r*2,r*2);}});}
 function render(d,ctx,t){
  const {w,h}=d,b=layout(d),H=b.height,Y=v=>b.top+v*H,X=v=>b.cx+v*b.scale,L=id=>d.layer(id),C=id=>d.color(id);
  const hit=(id,x,y,r,priority=20)=>d.hitPoint(overlayTarget(id,(y-b.top)/H),x,y,r,priority),seg=(id,x1,y1,x2,y2,r=5,priority=15)=>d.hitLine(overlayTarget(id,((y1+y2)/2-b.top)/H),x1,y1,x2,y2,r,priority),rect=(id,x1,y1,w,h,priority=1)=>d.hitRect(overlayTarget(id,(y1+h/2-b.top)/H),x1,y1,w,h,priority);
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
  for(const [i,band] of scene.layers.entries()){
   if(band.id==="crust")continue;
   const [lo,hi]=band.range,y=Y(lo),bh=(hi-lo)*H,s=bandSamples[i],levels=Object.fromEntries(scene.profiles.map(id=>[id,norm(id,s[id])]));
   if(levels.density!=null&&L("density")>.003){
    ctx.fillStyle=rgba(C("density"),L("density")*levels.density*.066);ctx.fillRect(b.left,y,span,bh);
    const n=Math.ceil(4+levels.density*14);ctx.fillStyle=rgba(C("density"),L("density")*.38);
    for(let i=0;i<n;i++){const x=b.left+hash(i+lo*123)*span,py=y+hash(i+hi*91)*bh;ctx.fillRect(x,py,1.3,1.3);hit("density",x,py,5,10);}
   }
   if(levels.aerosols!=null&&L("aerosols")>.003){ctx.fillStyle=rgba(C("haze"),L("aerosols")*levels.aerosols*.16);ctx.fillRect(b.left,y,span,bh);}
   if(L("pressure")>.003){ctx.setLineDash([2,6]);const count=1+Math.floor(levels.pressure*3);for(let i=1;i<=count;i++){const py=y+bh*i/(count+1);line(ctx,b.left,py,b.right,py,rgba(C("pressure"),L("pressure")*(.09+levels.pressure*.12)),.8);seg("pressure",b.left,py,b.right,py,3,3);}ctx.setLineDash([]);}
   if(L("chemistry")>.003){ctx.strokeStyle=rgba(C("chemistry"),L("chemistry")*.54);ctx.lineWidth=.9;for(let i=0;i<Math.ceil(2+levels.chemistry*5);i++){const x=b.left+hash(i+lo*192)*span,py=y+hash(i+hi*147)*bh;ctx.beginPath();ctx.moveTo(x-2.5,py);ctx.lineTo(x+2.5,py);ctx.moveTo(x,py-2.5);ctx.lineTo(x,py+2.5);ctx.stroke();hit("chemistry",x,py,7,22);}}
   if(levels.visibility!=null&&L("visibility")>.003){const v=levels.visibility,x=b.left+8,py=y+bh*.12;line(ctx,x,py,x+Math.max(4,(span-16)*v),py,rgba(C("visibility"),L("visibility")*.36),1.3);line(ctx,x+Math.max(4,(span-16)*v),py-3,x+Math.max(4,(span-16)*v),py+3,rgba(C("visibility"),L("visibility")*.45));seg("visibility",x,py,x+Math.max(4,(span-16)*v),py,6,14);}
  }
  // Atmospheric backgrounds, weather, then depth-sorted 3D meshes.
  if(L("aurora")>.003){
   for(let ribbon=0;ribbon<3;ribbon++){const points=[];for(let i=0;i<=32;i++){const x=mix(b.left-12,b.right+12,i/32),y=Y(.052+ribbon*.017+Math.sin(i/7+t*.24+ribbon*.4)*.027);points.push([x,y]);}path(ctx,points,rgba(C("aurora"),L("aurora")*(.09+ribbon*.035)),11-ribbon*3);path(ctx,points,rgba(C("aurora"),L("aurora")*.53),.9);for(let i=2;i<points.length;i+=2)seg("aurora",...points[i-2],...points[i],7,17);}
  }
  function clouds(front){
   if(L("clouds")<=.003)return;
   const img=cloudSprite(d),count=d.quality==="economy"?7:12;
   ctx.save();
   for(let i=0;i<count;i++){const y=Y(.40+hash(i+24)*.40),width=(b.right-b.left)*(.65+hash(i+5)*.68),height=width*.23,phase=fract(hash(i+10)+(t*scenario.wind*(i%3===0?-.012:.009)));const x=b.left+phase*(b.right-b.left+width)-width;ctx.globalAlpha=L("clouds")*Math.min(1,scenario.cloud*(front?.24:.63));ctx.drawImage(img,x,y-height/2,width,height);if(!front)rect("clouds",Math.max(b.left,x+width*.2),y-height*.3,Math.max(0,Math.min(b.right,x+width*.8)-Math.max(b.left,x+width*.2)),height*.6,1);}
   ctx.restore();
  }
  clouds(false);
  if(L("winds")>.003){
   const rows=[.135,.335,.50,.69,.805];for(let j=0;j<rows.length;j++){const local=bandSamples[Math.min(j,3)],y=Y(rows[j]),dir=j%2?-1:1,flow=fract(t*.12*(local.wind/35)*dir+hash(j));for(let k=0;k<4;k++){const x=b.left+fract(flow+k/4)*(b.right-b.left),len=9+(b.scale*.13)*Math.min(1.6,local.wind/35);line(ctx,x-dir*len,y,x,y,rgba(C("cold"),L("winds")*.42),.9);path(ctx,[[x-dir*5,y-3],[x,y],[x-dir*5,y+3]],rgba(C("cold"),L("winds")*.7),1);seg("winds",x-dir*len,y,x,y,7,22);}}
  }
  if(L("turbulence")>.003){for(let i=0;i<5;i++){const p=d.project(-.6+hash(i+3)*1.2,.49+hash(i+21)*.26,0,b),r=8+hash(i+4)*9;ctx.strokeStyle=rgba(C("warm"),L("turbulence")*.65);ctx.lineWidth=1;ctx.beginPath();ctx.arc(p.x,p.y,r,t*.7+i,t*.7+i+Math.PI*1.5);ctx.stroke();hit("turbulence",p.x,p.y,r+6,27);}}
  if(L("hazards")>.003){for(const [a,z] of [[.47,.60],[.70,.84]]){ctx.fillStyle=rgba(C("risk"),L("hazards")*.10);ctx.fillRect(b.left,Y(a),b.right-b.left,Y(z)-Y(a));ctx.strokeStyle=rgba(C("risk"),L("hazards")*.34);ctx.setLineDash([4,5]);ctx.strokeRect(b.left+2,Y(a)+2,b.right-b.left-4,Y(z)-Y(a)-4);ctx.setLineDash([]);rect("hazards",b.left,Y(a),span,Y(z)-Y(a),2);}}
  if(L("terrain")>.003){const ridge=[];for(let i=0;i<=16;i++){const x=mix(b.left,b.right,i/16),y=Y(.91+hash(i+80)*.065);ridge.push([x,y]);}ctx.beginPath();ridge.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.lineTo(b.right,Y(1));ctx.lineTo(b.left,Y(1));ctx.closePath();ctx.fillStyle=rgba(C("rock"),L("terrain")*.72);ctx.fill();rect("terrain",b.left,Y(.91),span,Y(1)-Y(.91),4);path(ctx,ridge,rgba(C("lattice"),L("terrain")*.8),1.2);for(let i=0;i<3;i++){const x=mix(b.left,b.right,.2+i*.3);path(ctx,[[x,Y(.94)],[x+7,Y(.97)],[x-10,Y(.985)],[x+17,Y(1)]],rgba(C("warm"),L("terrain")*.8),2);}}
  const objList=[];
  for(const obj of scene.objects){const drift=(obj.layer==="islands"||obj.layer==="vehicles")?Math.sin(t*.12+obj.x*6)*.025*scenario.wind:0;const o={...obj,size:obj.size*b.modelScale,x:obj.x+drift,y:obj.y+Math.sin(t*.09+obj.z*9)*.003};objList.push({original:obj,object:o,layer:obj.layer});for(const child of obj.children||[]){objList.push({original:{...obj,name:child.layer==="settlements"?"Settlement installation":"Communications relay",detail:child.layer==="settlements"?"Illustrative industrial or residential structure on an aerolith.":"Illustrative line-of-sight signal repeater.",layer:child.layer,y:obj.y},object:{...child,x:o.x+child.x*o.size,y:o.y+child.y*o.size*b.scale/b.height,z:o.z+child.z*o.size,size:child.size*o.size},layer:child.layer});}}
  if(L("routes")>.003){const pts=scene.objects.filter(o=>["harbor","east","satellite","veil-island","descent"].includes(o.id)).map(o=>d.project(o.x,o.y,o.z,b));ctx.setLineDash([4,5]);for(let i=1;i<pts.length;i++){line(ctx,pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y,rgba(C("cold"),L("routes")*.70),1);seg("routes",pts[i-1].x,pts[i-1].y,pts[i].x,pts[i].y,5,19);}ctx.setLineDash([]);}
  if(L("sensors")>.003){for(const o of objList.filter(o=>o.layer==="relays"||o.layer==="vehicles")){const p=d.project(o.object.x,o.object.y,o.object.z,b);ctx.strokeStyle=rgba(C("density"),L("sensors")*.5);ctx.lineWidth=.9;ctx.setLineDash([2,4]);ctx.beginPath();ctx.ellipse(p.x,p.y,25+b.scale*.15,13+b.scale*.09,0,0,Math.PI*2);ctx.stroke();d.hitEllipse(overlayTarget("sensors",(p.y-b.top)/H),p.x,p.y,25+b.scale*.15,13+b.scale*.09,6,16);ctx.setLineDash([]);}}
  objList.sort((a,z)=>d.project(a.object.x,a.object.y,a.object.z,b).z-d.project(z.object.x,z.object.y,z.object.z,b).z);
  d.beginMeshes();
  for(const o of objList){const alpha=L(o.layer);if(alpha<.003)continue;const size=o.object.size*(o.layer==="settlements"?Math.sqrt(scenario.settlement):1);d.mesh(o.object.model,{...o.object,size},b,alpha,{pick:o.original,selected:selected?.id===o.original.id&&selected?.layer===o.layer});}
  d.flushMeshes();
  if(L("flora")>.003){const count=d.quality==="economy"?12:24;for(let i=0;i<count;i++){const p=d.project(-.83+hash(i+55)*1.66,.20+hash(i+47)*.38,Math.sin(t*.12+i)*.10,b),r=1.2+hash(i+5)*2.1;ctx.fillStyle=rgba(C("flora"),L("flora")*(.25+.32*(.5+.5*Math.sin(t*.58+i))));ctx.beginPath();ctx.arc(p.x,p.y,r*2.4,0,Math.PI*2);ctx.fill();ctx.fillStyle=rgba(C("flora"),L("flora")*.9);ctx.beginPath();ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill();hit("flora",p.x,p.y,r*2.4+4,23);}}
  if(L("drifters")>.003){for(let i=0;i<3;i++){
   const p=d.project(-.52+i*.47+Math.sin(t*.12+i)*.035,.23+i*.105+Math.sin(t*.19+i)*.007,Math.sin(i)*.15,b),alpha=L("drifters"),r=Math.max(5,b.scale*.043);
   ctx.save();ctx.globalAlpha=alpha;for(let j=0;j<3;j++){const x=p.x+(j-1)*r*1.5,y=p.y+Math.sin(j*2)*r*.25,pr=j<intactPods?r:r*.27;
    const grad=ctx.createRadialGradient(x-pr*.3,y-pr*.4,0,x,y,pr*1.4);grad.addColorStop(0,"rgba(255,224,165,.75)");grad.addColorStop(1,"rgba(204,144,81,.08)");ctx.fillStyle=grad;ctx.strokeStyle="rgba(243,205,147,.75)";ctx.lineWidth=.7;ctx.beginPath();ctx.ellipse(x,y,pr*.73,pr,0,0,Math.PI*2);ctx.fill();ctx.stroke();
    for(let k=0;k<3;k++){ctx.beginPath();ctx.moveTo(x+(k-1)*pr*.3,y+pr);ctx.quadraticCurveTo(x+(k-1)*pr*.9+Math.sin(t*.5+i+j)*3,y+pr*1.7,x+(k-1)*pr*.7,y+pr*(2.3+k*.2));ctx.strokeStyle="rgba(236,223,190,.48)";ctx.stroke();}
   }ctx.restore();hit("drifters",p.x,p.y,r*3,32);
  }}
  clouds(true);
  if(L("precipitation")>.003){const n=d.quality==="economy"?18:34;for(let i=0;i<n;i++){const x=mix(b.left,b.right,hash(i+4)),y=Y(.46+fract(hash(i+20)+t*.095*scenario.wind)*.37);line(ctx,x,y,x-4,y+8,rgba(C("cold"),L("precipitation")*.28),.8);seg("precipitation",x,y,x-4,y+8,5,12);}}
  if(L("storms")>.003){const n=Math.floor(t/3.7),phase=fract(t/3.7),a=(phase<.08?1-phase/.08:0)*L("storms")*scenario.storm;
   for(let i=0;i<2;i++){const x=X((i? .48:-.46)+Math.sin(t*.07+i)*.04),y=Y(i?.72:.52),r=Math.min(24,span*.075);ctx.strokeStyle=rgba(C("risk"),L("storms")*.56);ctx.lineWidth=1;ctx.setLineDash([4,3]);ctx.beginPath();ctx.ellipse(x,y,r,r*.62,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);path(ctx,[[x+2,y-8],[x-3,y],[x+3,y],[x-2,y+8]],rgba(C("risk"),L("storms")*.72),1.2);hit("storms",x,y,r+6,28);}
   if(a>0){const x=X(-.5+hash(n+3)),y=Y(.49+hash(n+13)*.17);path(ctx,[[x,y],[x-7,y+13],[x+3,y+16],[x-9,y+31],[x-3,y+38]],rgba(C("risk"),Math.min(1,a)),1.5);}}
  if(L("probe")>.003){const y=Y(depth),alpha=L("probe");line(ctx,b.left,y,b.right,y,rgba(C("accent"),alpha*.7),1);ctx.setLineDash([3,3]);line(ctx,b.left,y-6,b.right,y-6,rgba(C("accent"),alpha*.12),.7);ctx.setLineDash([]);const p={x:b.cx,y};ctx.beginPath();ctx.arc(p.x,p.y,9,0,Math.PI*2);ctx.strokeStyle=rgba(C("accent"),alpha);ctx.lineWidth=1.2;ctx.stroke();ctx.fillStyle=rgba(C("accent"),alpha);ctx.beginPath();ctx.arc(p.x,p.y,2.5,0,Math.PI*2);ctx.fill();hit("probe",p.x,p.y,13,35);seg("probe",b.left,y,b.right,y,4,8);}
  ctx.restore();
  // Each trace has an independent scale. The selected profile owns the visible axis.
  const focus=activeFocus(),axis=focus?meta[focus]:null;
  for(const id of [...scene.profiles.filter(id=>id!==focus),...(focus?[focus]:[])]){
   const alpha=L(id);if(alpha<=.003)continue;
   const col=C(byId[id].color),isFocus=id===focus,dash=({temperature:[],pressure:[6,2],density:[2,2],aerosols:[1,4],chemistry:[5,3,1,3],visibility:[9,4],gravity:[],lift:[3,4]})[id]||[];
   const points=profilePoints.map(({v,s})=>[b.profileLeft+norm(id,s[id])*b.profileWidth,Y(v)]);
   ctx.setLineDash(dash);path(ctx,points,rgba(col,alpha*(isFocus?.98:.42)),isFocus?1.8:1);ctx.setLineDash([]);
   for(let i=1;i<points.length;i+=2)seg(id,...points[i-1],...points[Math.min(i+1,points.length-1)],5,isFocus?24:18);
   for(const [i,s] of bandSamples.entries()){
    const depth=s.band.id==="crust"?s.band.range[0]:(s.band.range[0]+s.band.range[1])/2,x=b.profileLeft+norm(id,s[id])*b.profileWidth,y=Y(depth);
    ctx.fillStyle=rgba(col,alpha*(isFocus?1:.53));ctx.beginPath();ctx.arc(x,y,isFocus?2.7:1.6,0,Math.PI*2);ctx.fill();hit(id,x,y,7,isFocus?29:20);
    if(isFocus&&b.profileWidth>48){const label=P(id,s[id],id==="gravity"?4:id==="temperature"||id==="chemistry"?0:2);ctx.font="10px "+technicalFont;ctx.textAlign=x>b.profileLeft+b.profileWidth*.48?"right":"left";const lx=x+(ctx.textAlign==="right"?-5:5);ctx.lineWidth=3;ctx.strokeStyle=rgba(C("panel"),.94);ctx.strokeText(label,lx,y-5);ctx.fillStyle=rgba(col,alpha);ctx.fillText(label,lx,y-5);}
   }
  }
  ctx.font="10px "+technicalFont;ctx.textAlign="center";ctx.fillStyle=rgba(C("accent"),.78);
  ctx.fillText(axis?(b.profileWidth>65?axis.short+" · "+PU(focus):PU(focus)):"DATA",b.profileLeft+b.profileWidth/2,11);
  if(axis&&currentSample&&L("probe")>.003){const x=b.profileLeft+norm(focus,currentSample[focus])*b.profileWidth,y=Y(Math.min(depth,scene.layers.at(-1).range[0]));ctx.strokeStyle=rgba(C("accent"),L("probe"));ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(x,y,5,0,Math.PI*2);ctx.stroke();}
  if(axis){ctx.font="9px "+technicalFont;ctx.textAlign="left";ctx.fillText(P(focus,axis.min,focus==="gravity"?3:2),b.profileLeft,23);ctx.textAlign="right";ctx.fillText(P(focus,axis.max,focus==="gravity"?3:2),b.profileLeft+b.profileWidth,23);line(ctx,b.profileLeft,b.top-2,b.profileLeft+b.profileWidth,b.top-2,rgba(C("accent"),.4),.8);}
  if(L("probe")>.003){const y=Y(depth);ctx.fillStyle=rgba(C("accent"),L("probe"));ctx.beginPath();ctx.moveTo(b.right+1,y);ctx.lineTo(b.right+7,y-4);ctx.lineTo(b.right+7,y+4);ctx.closePath();ctx.fill();}
 }
}
})();

