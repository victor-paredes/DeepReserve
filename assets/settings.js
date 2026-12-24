/* Shared Onyx preferences and unit conversion. Canonical science stays unchanged.
   All consumers use OnyxSettings.format/number/unit; no dependencies on the DOM for conversion. */
(() => {
"use strict";
if(window.OnyxSettings)return;
const U=(label,symbol,factor=1,offset=0)=>({label,symbol,factor,offset});
const units={
 temperature:{label:"Temperature",choices:{KC:U("Kelvin + Celsius","K"),K:U("Kelvin","K"),C:U("Celsius","°C",1,-273.15),F:U("Fahrenheit","°F",1.8,-459.67),R:U("Rankine","°R",1.8)}},
 pressure:{label:"Pressure",choices:{barKpa:U("Bar + kilopascals","bar"),bar:U("Bar","bar"),Pa:U("Pascals","Pa",100000),kPa:U("Kilopascals","kPa",100),MPa:U("Megapascals","MPa",.1),psi:U("Pounds per square inch","psi",14.503773773),atm:U("Standard atmospheres","atm",.986923267),torr:U("Torr","Torr",750.061683),mbar:U("Millibar / hectopascal","mbar",1000)}},
 length:{label:"Object dimensions / length",choices:{mm:U("Millimetres","mm",1000),cm:U("Centimetres","cm",100),m:U("Metres","m"),km:U("Kilometres","km",.001),in:U("Inches","in",39.37007874),ft:U("Feet","ft",3.280839895),yd:U("Yards","yd",1.093613298)}},
 distance:{label:"Distance / optical range",choices:{km:U("Kilometres","km"),m:U("Metres","m",1000),mi:U("Miles","mi",.621371192),nmi:U("Nautical miles","nmi",.539956803),ft:U("Feet","ft",3280.839895)}},
 altitude:{label:"Altitude / depth",choices:{km:U("Kilometres","km"),m:U("Metres","m",1000),ft:U("Feet","ft",3280.839895),mi:U("Miles","mi",.621371192)}},
 area:{label:"Area",choices:{m2:U("Square metres","m²"),km2:U("Square kilometres","km²",1e-6),ha:U("Hectares","ha",.0001),ft2:U("Square feet","ft²",10.76391042),acre:U("Acres","ac",.000247105381),mi2:U("Square miles","mi²",3.861021585e-7)}},
 volume:{label:"Volume",choices:{m3:U("Cubic metres","m³"),L:U("Litres","L",1000),mL:U("Millilitres","mL",1e6),ft3:U("Cubic feet","ft³",35.31466672),galUS:U("US gallons","US gal",264.1720524),galUK:U("Imperial gallons","imp gal",219.9692483)}},
 mass:{label:"Mass",choices:{kg:U("Kilograms","kg"),g:U("Grams","g",1000),t:U("Metric tonnes","t",.001),lb:U("Pounds","lb",2.204622622),oz:U("Ounces","oz",35.27396195),shortTon:U("US short tons","US ton",.00110231131),longTon:U("Imperial long tons","imp ton",.000984206528)}},
 speed:{label:"Speed / wind",choices:{ms:U("Metres per second","m/s"),kmh:U("Kilometres per hour","km/h",3.6),mph:U("Miles per hour","mph",2.236936292),kn:U("Knots","kn",1.943844492),fts:U("Feet per second","ft/s",3.280839895)}},
 acceleration:{label:"Acceleration / gravity",choices:{ms2:U("Metres per second²","m/s²"),fts2:U("Feet per second²","ft/s²",3.280839895),g:U("Earth gravity (standard g)","g",1/9.80665)}},
 density:{label:"Gas / bulk density & lift",choices:{kgm3:U("Kilograms per cubic metre","kg/m³"),gL:U("Grams per litre","g/L"),gcm3:U("Grams per cubic centimetre","g/cm³",.001),lbft3:U("Pounds per cubic foot","lb/ft³",.0624279606),lbgal:U("Pounds per US gallon","lb/US gal",.00834540445)}},
 aerosol:{label:"Aerosol mass concentration",choices:{mgm3:U("Milligrams per cubic metre","mg/m³"),ugm3:U("Micrograms per cubic metre","µg/m³",1000),gm3:U("Grams per cubic metre","g/m³",.001),mgft3:U("Milligrams per cubic foot","mg/ft³",.028316846592),grft3:U("Grains per cubic foot","gr/ft³",.000437021)}},
 concentration:{label:"Gas mixing ratio",choices:{ppm:U("Parts per million, volume","ppmv"),ppb:U("Parts per billion, volume","ppbv",1000),pct:U("Volume percent","% vol",.0001),fraction:U("Mole fraction","mol/mol",1e-6)}},
 molecularLength:{label:"Molecular bond length",choices:{A:U("Ångströms","Å"),pm:U("Picometres","pm",100),nm:U("Nanometres","nm",.1),m:U("Metres","m",1e-10)}},
 wavelength:{label:"Wavelength / particle scale",choices:{nm:U("Nanometres","nm"),um:U("Micrometres","µm",.001),A:U("Ångströms","Å",10),pm:U("Picometres","pm",1000)}},
 molarMass:{label:"Molar mass",choices:{gmol:U("Grams per mole","g/mol"),kgmol:U("Kilograms per mole","kg/mol",.001),lbmol:U("Pounds per pound-mole","lb/lbmol")}},
 angle:{label:"Angle",choices:{deg:U("Degrees","°"),rad:U("Radians","rad",Math.PI/180)}},
 force:{label:"Force",choices:{N:U("Newtons","N"),kN:U("Kilonewtons","kN",.001),lbf:U("Pounds-force","lbf",.2248089431)}},
 energy:{label:"Energy",choices:{J:U("Joules","J"),kJ:U("Kilojoules","kJ",.001),MJ:U("Megajoules","MJ",1e-6),kWh:U("Kilowatt-hours","kWh",1/3600000),BTU:U("British thermal units","BTU",1/1055.05585262)}},
 power:{label:"Power",choices:{W:U("Watts","W"),kW:U("Kilowatts","kW",.001),MW:U("Megawatts","MW",1e-6),hp:U("Mechanical horsepower","hp",1/745.699871582)}},
 time:{label:"Duration",choices:{s:U("Seconds","s"),min:U("Minutes","min",1/60),h:U("Hours","h",1/3600),day:U("Days","d",1/86400)}},
 flow:{label:"Volume flow",choices:{m3s:U("Cubic metres per second","m³/s"),Ls:U("Litres per second","L/s",1000),cfm:U("Cubic feet per minute","cfm",2118.880003),gpm:U("US gallons per minute","US gpm",15850.32314)}},
 frequency:{label:"Frequency",choices:{Hz:U("Hertz","Hz"),kHz:U("Kilohertz","kHz",.001),MHz:U("Megahertz","MHz",1e-6),GHz:U("Gigahertz","GHz",1e-9)}}
};
const scientific={temperature:"KC",pressure:"barKpa",length:"m",distance:"km",altitude:"km",area:"m2",volume:"m3",mass:"kg",speed:"ms",acceleration:"ms2",density:"kgm3",aerosol:"mgm3",concentration:"ppm",molecularLength:"A",wavelength:"nm",molarMass:"gmol",angle:"deg",force:"N",energy:"J",power:"W",time:"s",flow:"m3s",frequency:"Hz"};
const metric={...scientific,temperature:"C",pressure:"kPa",speed:"kmh",molecularLength:"pm",energy:"kJ",power:"kW"};
const imperial={...scientific,temperature:"F",pressure:"psi",length:"ft",distance:"mi",altitude:"ft",area:"ft2",volume:"ft3",mass:"lb",speed:"mph",acceleration:"fts2",density:"lbft3",aerosol:"mgft3",force:"lbf",energy:"BTU",power:"hp",flow:"cfm"};
const defaults={...scientific,precision:"auto",quality:"standard",weatherSpeed:"1",weather:true,motion:"system",smoothScroll:true,hints:true,contrast:false,atomSymbols:true,bondMeasurements:false,commonScale:false};
const choices={precision:["auto","1","2","3"],quality:["standard","economy"],weatherSpeed:["0.5","1","2"],motion:["system","reduce"]};
const key="deep-reserve-settings-v1";let state={...defaults};
function sanitize(value){const n={...defaults};for(const k of Object.keys(defaults)){const v=value?.[k];if(units[k]&&Object.hasOwn(units[k].choices,v))n[k]=v;else if(choices[k]?.includes(v))n[k]=v;else if(typeof defaults[k]==="boolean"&&typeof v==="boolean")n[k]=v;}return n;}
try{state=sanitize(JSON.parse(localStorage.getItem(key)));}catch{}
const preference=k=>state[k]??defaults[k];
const reduced=()=>state.motion==="reduce"||matchMedia("(prefers-reduced-motion: reduce)").matches;
function spec(kind){if(kind==="extinction"){const d=units.distance.choices[state.distance];return U("Inverse "+d.label,d.symbol+"⁻¹",1/d.factor);}return units[kind]?.choices[state[kind]];}
function convert(kind,v){const u=spec(kind);return u?v*u.factor+u.offset:v;}
const unit=kind=>spec(kind)?.symbol||"";
const formatters=new Map();
function number(kind,v,d=2){const n=convert(kind,v);if(!Number.isFinite(n))return "—";let digits=state.precision==="auto"?d:Number(state.precision);digits=Math.max(0,Math.min(12,digits));if(n!==0&&Math.abs(n)<Math.pow(10,-digits))digits=Math.min(12,Math.max(digits,Math.ceil(-Math.log10(Math.abs(n)))+1));if(n!==0&&(Math.abs(n)<1e-10||Math.abs(n)>=1e12))return n.toExponential(2);const id=digits+"|"+state.precision;let f=formatters.get(id);if(!f){f=new Intl.NumberFormat("en-US",{maximumFractionDigits:digits,minimumFractionDigits:state.precision==="auto"?0:Math.min(Number(state.precision),digits)});formatters.set(id,f);}return f.format(n);}
function format(kind,v,d=2,dual=true){let s=number(kind,v,d)+(unit(kind)==="°"?"":" ")+unit(kind);if(dual&&kind==="temperature"&&state.temperature==="KC")s+=" / "+Math.round(v-273.15)+" °C";if(dual&&kind==="pressure"&&state.pressure==="barKpa")s+=" · "+Math.round(v*100).toLocaleString("en-US")+" kPa";return s.trim();}
function range(kind,min,max,d=2){return number(kind,min,d)+"–"+number(kind,max,d)+" "+unit(kind);}
function updateMeasurements(root=document){for(const el of root.querySelectorAll("[data-onyx-unit]")){const kind=el.dataset.onyxUnit,value=Number(el.dataset.value),end=el.dataset.end,d=Number(el.dataset.digits??2);if(!Number.isFinite(value))continue;el.textContent=end!==undefined?range(kind,value,Number(end),d):format(kind,value,d,false);}}
function apply(){document.documentElement.dataset.onyxMotion=reduced()?"reduce":"normal";document.documentElement.dataset.onyxContrast=state.contrast?"high":"normal";document.documentElement.dataset.onyxHints=state.hints?"on":"off";updateMeasurements();}
let dialog,button,controls=new Map(),presetField,notice;
function emit(changed){apply();window.dispatchEvent(new CustomEvent("onyx:settings",{detail:{values:{...state},changed}}));}
function change(patch){const next=sanitize({...state,...patch}),changed=Object.keys(defaults).filter(k=>state[k]!==next[k]);state=next;try{localStorage.setItem(key,JSON.stringify(state));if(notice)notice.textContent="Preferences saved on this browser.";}catch{if(notice)notice.textContent="Preferences applied for this session; storage unavailable.";}syncControls();if(changed.length)emit(changed);}
function syncControls(){for(const [k,el] of controls){if(el.type==="checkbox")el.checked=state[k];else{el.value=state[k];window.OnyxUI?.dropdown(el)?.sync();}}if(presetField){presetField.value=[["scientific",scientific],["metric",metric],["imperial",imperial]].find(([,p])=>Object.keys(p).every(k=>p[k]===state[k]))?.[0]||"custom";window.OnyxUI?.dropdown(presetField)?.sync();}}
const create=(tag,cls,content)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(content!==undefined)e.textContent=content;return e;};
function section(title,description){const field=create("section","onyx-settings-section"),heading=create("h3","",title);field.append(heading);if(description)field.append(create("p","onyx-settings-desc",description));const grid=create("div","onyx-settings-grid");field.append(grid);return {field,grid};}
function openSettings(){
 const ui=window.OnyxUI;if(!ui){button.disabled=true;const script=document.querySelector("script[data-onyx-ui]");script?.addEventListener("load",()=>{button.disabled=false;openSettings();},{once:true});return;}
 if(dialog){syncControls();dialog.showModal();return;}
 dialog=create("dialog","onyx-settings-dialog");dialog.setAttribute("aria-labelledby","onyx-settings-title");
 const header=create("div","onyx-settings-head"),heading=create("h2","","Settings");heading.id="onyx-settings-title";
 const x=ui.button({label:"×",className:"onyx-settings-close",onClick:()=>dialog.close()});x.setAttribute("aria-label","Close settings");header.append(heading,x);
 const body=create("div","onyx-settings-body"),foot=create("div","onyx-settings-footer");
 const addSelect=(grid,k,label,options)=>{const el=ui.selectField({label,options:options.map(([value,label])=>({value,label})),value:state[k],onChange:v=>change({[k]:v})});controls.set(k,el.querySelector("select"));grid.append(el);};
 const addCheck=(grid,k,label)=>{const el=ui.checkbox({label,checked:state[k],onChange:v=>change({[k]:v})});controls.set(k,el.querySelector("input"));grid.append(el);};
 const p=section("Measurement units","Choose a preset, then adjust individual units. Source data and scientific equations keep their canonical units.");
 const preset=ui.selectField({label:"Unit system",options:[["scientific","Scientific / Onyx default"],["metric","Metric / SI"],["imperial","US customary"],["custom","Custom"]].map(([value,label])=>({value,label})),value:"scientific",onChange:v=>{if(v!=="custom")change(({scientific,metric,imperial})[v]);else syncControls();}});presetField=preset.querySelector("select");p.grid.append(preset);
 addSelect(p.grid,"precision","Number precision",[["auto","Automatic"],["1","1 decimal"],["2","2 decimals"],["3","3 decimals"]]);
 for(const k of ["temperature","pressure","length","distance","altitude","area","volume","mass","speed","acceleration","density","aerosol","concentration","molecularLength","wavelength","molarMass","angle","force","energy","power","time","flow","frequency"]){addSelect(p.grid,k,units[k].label,Object.entries(units[k].choices).map(([k,u])=>[k,u.label+" ("+u.symbol+")"]));}
 const v=section("Display and accessibility","These preferences apply across the site.");
 addSelect(v.grid,"motion","Animation accessibility",[["system","Follow system preference"],["reduce","Reduce motion"]]);addCheck(v.grid,"smoothScroll","Smooth section navigation");addCheck(v.grid,"hints","Map and control tooltips");addCheck(v.grid,"contrast","Enhanced UI contrast");
 const performance=section("Diagram performance","Animation and rendering defaults for interactive diagrams.");
 addSelect(performance.grid,"quality","Rendering quality",[["standard","Standard"],["economy","Economy / reduced resolution"]]);addSelect(performance.grid,"weatherSpeed","Weather animation speed",[["0.5","0.5×"],["1","1×"],["2","2×"]]);addCheck(performance.grid,"weather","Animate weather by default");
 const chemistry=section("Molecular analysis","Defaults when opening a chemistry inspector.");
 addCheck(chemistry.grid,"atomSymbols","Show atom symbols");addCheck(chemistry.grid,"bondMeasurements","Show bond measurements");addCheck(chemistry.grid,"commonScale","Use common molecular scale");
 body.append(p.field,v.field,performance.field,chemistry.field);
 notice=create("p","onyx-settings-status","Preferences are saved on this browser.");notice.setAttribute("role","status");
 foot.append(notice,ui.button({label:"Reset defaults",className:"onyx-settings-reset",onClick:()=>change(defaults)}),ui.button({label:"Done",className:"onyx-settings-done",onClick:()=>dialog.close()}));
 dialog.append(header,body,foot);document.body.append(dialog);dialog.addEventListener("close",()=>button.focus({preventScroll:true}));dialog.addEventListener("click",e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}});syncControls();dialog.showModal();x.focus({preventScroll:true});
}
function mount(){const toolbar=document.querySelector("header .toolbar");if(!toolbar||toolbar.querySelector(".onyx-settings-button"))return;button=create("button","onyx-button onyx-settings-button");button.type="button";button.setAttribute("aria-label","Settings");button.setAttribute("aria-haspopup","dialog");button.dataset.onyxTip="Settings";
 const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.setAttribute("viewBox","0 0 24 24");svg.setAttribute("aria-hidden","true");svg.setAttribute("fill","none");svg.setAttribute("stroke","currentColor");svg.setAttribute("stroke-width","1.7");svg.setAttribute("stroke-linecap","round");svg.setAttribute("stroke-linejoin","round");const path=document.createElementNS(svg.namespaceURI,"path");path.setAttribute("d","M12 2.5l1.7 2.7 3.1.5 2.4-1 2 3.4-2 2.2.1 3.2 2 2.2-2 3.4-2.5-1-3.1.5L12 21.5l-1.7-2.9-3.1-.5-2.5 1-2-3.4 2-2.2.1-3.2-2-2.2 2-3.4 2.4 1 3.1-.5z");const c=document.createElementNS(svg.namespaceURI,"circle");c.setAttribute("cx","12");c.setAttribute("cy","12");c.setAttribute("r","3.3");svg.append(path,c);button.append(svg);button.addEventListener("click",openSettings);toolbar.append(button);}
// Reusable fixed tooltip for HTML controls and canvas hit regions.
let tip,tipTitle,tipValue,tipDetail,lastTip="",activeTip=null,tipWidth=0,tipHeight=0;
function hideTip(){if(tip)tip.hidden=true;activeTip=null;lastTip="";}
function showTip({title,value="",detail="",x,y}){if(!state.hints){hideTip();return;}if(!tip){tip=create("div","onyx-tooltip");tip.setAttribute("role","tooltip");tipTitle=create("strong");tipValue=create("span","onyx-tip-value");tipDetail=create("span");tip.append(tipTitle,tipValue,tipDetail);document.body.append(tip);}
 const signature=[title,value,detail].join("|");if(signature!==lastTip){tipTitle.textContent=title;tipValue.textContent=value;tipValue.hidden=!value;tipDetail.textContent=detail;tipDetail.hidden=!detail;lastTip=signature;tip.hidden=false;tipWidth=tip.offsetWidth;tipHeight=tip.offsetHeight;}tip.hidden=false;const w=tipWidth||tip.offsetWidth,h=tipHeight||tip.offsetHeight;
 tip.style.left=Math.max(8,Math.min(innerWidth-w-8,x+14))+"px";tip.style.top=Math.max(8,Math.min(innerHeight-h-8,y+15))+"px";
}
function hoverControl(e){const target=e.target.closest?.("[data-onyx-tip]");if(!target)return;activeTip=target;const r=target.getBoundingClientRect();showTip({title:target.dataset.onyxTip,value:target.dataset.onyxTipValue||"",detail:target.dataset.onyxTipDetail||"",x:e.clientX??r.left,y:e.clientY??r.bottom});}
document.addEventListener("pointerover",hoverControl);document.addEventListener("focusin",hoverControl);
document.addEventListener("pointerout",e=>{if(activeTip&&activeTip.contains(e.target)&&!activeTip.contains(e.relatedTarget))hideTip();});
document.addEventListener("focusout",e=>{if(activeTip&&activeTip.contains(e.target))hideTip();});
document.addEventListener("scroll",hideTip,true);window.addEventListener("blur",hideTip);window.addEventListener("onyx:settings",hideTip);
window.OnyxTooltip=Object.freeze({show:showTip,hide:hideTip});
window.OnyxSettings=Object.freeze({get:preference,convert,number,unit,format,range,reduced,updateMeasurements,units,defaults:Object.freeze(defaults)});
window.addEventListener("storage",e=>{if(e.key!==key)return;try{const before=state;state=sanitize(JSON.parse(e.newValue));syncControls();emit(Object.keys(defaults).filter(k=>before[k]!==state[k]));}catch{}});
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change",()=>emit(["motion"]));
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",()=>{mount();emit(Object.keys(defaults));},{once:true});else {mount();emit(Object.keys(defaults));}
})();
