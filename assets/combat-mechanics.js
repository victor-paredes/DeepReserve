(() => {
"use strict";
const $=id=>document.getElementById(id);
const theme=()=>{const s=getComputedStyle(document.documentElement);return {green:s.getPropertyValue("--green").trim()||"#85b47d",muted:s.getPropertyValue("--muted").trim()||"#a9b8be",line:s.getPropertyValue("--line").trim()||"#34454a",text:s.color||"#e0e5e9",red:"#ce7866"}};
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));
function renderRecovery(){
 const b=+$("base-accuracy").value,d=+$("recovery-duration").value,t=+$("elapsed-time").value;
 const value=b*(.35+.65*clamp(t/d,0,1));
 $("base-value").textContent=b+"%";$("duration-value").textContent=d.toFixed(1)+" s";$("elapsed-value").textContent=t.toFixed(1)+" s";$("effective-accuracy").textContent=Math.round(value)+"%";$("recovery-state").textContent=t>=d?"Fully recovered":"Recovering";
 const canvas=$("recovery-chart"),c=canvas.getContext("2d"),w=canvas.width,h=canvas.height,colors=theme();
 const x=v=>58+(w-90)*v/6,y=v=>h-42-(h-67)*v/100;
 c.clearRect(0,0,w,h);c.font="15px system-ui";c.lineWidth=1;
 for(let n=0;n<=100;n+=25){c.strokeStyle=colors.line;c.beginPath();c.moveTo(x(0),y(n));c.lineTo(x(6),y(n));c.stroke();c.fillStyle=colors.muted;c.textAlign="right";c.fillText(n+"%",x(0)-10,y(n)+5);}
 for(let n=0;n<=6;n++){c.fillStyle=colors.muted;c.textAlign="center";c.fillText(n+"s",x(n),h-15);}
 c.strokeStyle=colors.green;c.lineWidth=3;c.beginPath();c.moveTo(x(0),y(b*.35));c.lineTo(x(d),y(b));c.lineTo(x(6),y(b));c.stroke();
 c.setLineDash([6,6]);c.strokeStyle=colors.muted;c.lineWidth=1;c.beginPath();c.moveTo(x(t),y(100));c.lineTo(x(t),y(0));c.stroke();c.setLineDash([]);
 c.fillStyle=colors.green;c.beginPath();c.arc(x(t),y(value),7,0,Math.PI*2);c.fill();
 canvas.setAttribute("aria-label","Accuracy "+Math.round(value)+" percent, "+t.toFixed(1)+" seconds since movement; normal accuracy "+b+" percent.");
}
function renderCover(){
 const angle=+$("cover-angle").value,rad=angle*Math.PI/180,canvas=$("cover-chart"),c=canvas.getContext("2d"),colors=theme();
 const dx=350,dy=170,r=125,ax=dx+r*Math.cos(rad),ay=dy+r*Math.sin(rad),wallX=305,wallTop=111,wallBottom=229;
 const u=(wallX-dx)/(ax-dx),iy=dy+(ay-dy)*u,blocked=Number.isFinite(u)&&u>=0&&u<=1&&iy>=wallTop&&iy<=wallBottom;
 $("cover-angle-value").textContent=angle+"°";$("cover-state").textContent=blocked?"Protected":"Exposed";$("cover-state").classList.toggle("is-exposed",!blocked);$("cover-description").textContent=blocked?"Barrier intersects the line of fire.":"Barrier does not intersect the line of fire.";
 c.clearRect(0,0,canvas.width,canvas.height);
 c.strokeStyle=colors.line;c.lineWidth=1;c.beginPath();c.arc(dx,dy,r,0,Math.PI*2);c.stroke();
 const upper=Math.atan2(wallTop-dy,wallX-dx),lower=Math.atan2(wallBottom-dy,wallX-dx);
 c.fillStyle=colors.green;c.globalAlpha=.13;c.beginPath();c.moveTo(dx,dy);c.arc(dx,dy,r,lower,upper+Math.PI*2);c.closePath();c.fill();c.globalAlpha=1;
 c.strokeStyle=blocked?colors.green:colors.red;c.setLineDash([7,6]);c.lineWidth=2;c.beginPath();c.moveTo(ax,ay);c.lineTo(dx,dy);c.stroke();c.setLineDash([]);
 c.fillStyle=colors.muted;c.fillRect(wallX-8,wallTop,16,wallBottom-wallTop);
 for(const [x,y,color] of [[dx,dy,colors.green],[ax,ay,colors.red]]){c.fillStyle=color;c.beginPath();c.arc(x,y,10,0,Math.PI*2);c.fill();}
 c.font="16px system-ui";c.textAlign="center";c.fillStyle=colors.text;c.fillText("Defender",dx,dy+32);c.fillText("Barrier",wallX,wallTop-12);c.fillText("Opponent",ax,ay+(ay>dy?30:-18));
 canvas.setAttribute("aria-label","Directional cover demonstration, "+angle+" degrees: "+(blocked?"protected":"exposed"));
}
for(const id of ["base-accuracy","recovery-duration","elapsed-time"]){$(id).addEventListener("input",renderRecovery);}
$("simulate-movement").addEventListener("click",()=>{$("elapsed-time").value=0;renderRecovery();});
$("cover-angle").addEventListener("input",renderCover);
renderRecovery();renderCover();window.addEventListener("onyx:settings",()=>{renderRecovery();renderCover();});
})();
