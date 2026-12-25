/* Rigid GPU-layer movement; actual artwork is never re-sampled into a canvas.
   Native scrolling remains browser-controlled. */
(()=>{
"use strict";
const page=document.getElementById("projectPage"),root=document.documentElement;
const reduced=()=>root.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));let raf=0,dirty=true,items=[],lastY=scrollY,vel=0,last=0;
function visible(){return !page.hidden&&document.body.dataset.page==="project"&&!document.querySelector("#viewer")?.open&&!reduced()}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function invalidate(){dirty=true;schedule()}
function tick(now){raf=0;if(dirty){items=[...page.querySelectorAll(".ed-art,.ed-next-image")].map(e=>({e,y:0,tilt:0}));dirty=false}
 if(!visible()){for(const i of items){i.e.style.removeProperty("--v12-gallery-y");i.e.style.removeProperty("--v12-gallery-tilt")}vel=0;last=0;return}
 const dt=last?clamp(now-last,8,40):16.7;last=now;const delta=scrollY-lastY;lastY=scrollY;vel+=(clamp(delta*16.7/dt,-65,65)-vel)*.18;if(Math.abs(vel)<.05)vel=0;const h=innerHeight,targets=[];
 for(const i of items){const r=i.e.getBoundingClientRect();if(r.bottom<-100||r.top>h+100)continue;const edge=clamp((r.top+r.height*.5-h*.5)/(h*.68),-1,1);targets.push({i,y:edge*8+vel*.11,tilt:edge*1.4})}
 let moving=Math.abs(vel)>.07;
 for(const {i,y,tilt} of targets){i.y+=(y-i.y)*.16;i.tilt+=(tilt-i.tilt)*.16;i.e.style.setProperty("--v12-gallery-y",i.y.toFixed(2)+"px");i.e.style.setProperty("--v12-gallery-tilt",i.tilt.toFixed(2)+"deg");if(Math.abs(y-i.y)>.08||Math.abs(tilt-i.tilt)>.02)moving=true}
 if(moving)schedule();else last=0
}
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",invalidate,{passive:true});document.addEventListener("visibilitychange",()=>{if(!document.hidden)invalidate()});
new MutationObserver(invalidate).observe(page,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});new MutationObserver(invalidate).observe(document.body,{attributes:true,attributeFilter:["data-page"]});new MutationObserver(invalidate).observe(root,{attributes:true,attributeFilter:["data-motion"]});
window.A3Scroll={refresh:invalidate,info:()=>({active:visible(),mode:"GPU rigid motion",canvasCount:0,velocity:vel,images:items.length})};invalidate()
})();
