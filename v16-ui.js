/* Sound callout plus heading and image hover, no overlays blocking selection. */
(()=>{
"use strict";
const body=document.body,root=document.documentElement,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),reduced=()=>root.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;
const sound=document.getElementById("sound"),home=document.getElementById("homePage"),hero=document.getElementById("home");
const guide=document.createElement("div");guide.id="v16-sound-guide";guide.setAttribute("aria-hidden","true");guide.innerHTML='<svg class="v16-sound-arrow" viewBox="0 0 90 65"><defs><marker id="v16-arrowhead" orient="auto" markerWidth="8" markerHeight="8" refX="7" refY="4"><path d="M0 0L8 4 0 8 2 4Z" fill="#fff4ef"/></marker></defs><path d="M10 59 C13 30 66 37 76 6" marker-end="url(#v16-arrowhead)"/></svg><div><strong>TURN ON SOUND</strong><small>SPACE TO TOGGLE</small></div>';body.append(guide);
function guidePosition(){const visible=!home.hidden&&hero.getBoundingClientRect().bottom>innerHeight*.82&&scrollY<innerHeight*.83;if(!visible){guide.classList.remove("on");return}const r=sound.getBoundingClientRect();guide.style.left=Math.max(8,Math.min(innerWidth-145,r.left+r.width/2-80))+"px";guide.style.top=(r.bottom+8)+"px";guide.querySelector("strong").textContent=sound.getAttribute("aria-pressed")==="true"?"SOUND ON":"TURN ON SOUND";guide.classList.add("on")}
const selector='#cv h2,.v16-specialty,#statement .line,#work .section-title h2,.ed-project-name,.ed-case-toolbar,.bg-hero h1,.bg-list h2,.bg-lower h2,.about-statement .line,.ed-about-copy h2,.v6-thanks-letters,.v6-thanks-name,.ed-next h2';
const mediaSelector='.ec-image,.ed-art,.v12-index-tile,.ed-next-image,.v6-cv-photo,.ed-portrait';
let headings=[],media=[],dirty=true,raf=0,px=-1000,py=-1000,hoverMedia=null;const state=new WeakMap();
function discover(){dirty=false;headings=[...document.querySelectorAll(selector)];media=[...document.querySelectorAll(mediaSelector)];headings.forEach(e=>{e.classList.add("v16-heading");if(!state.has(e))state.set(e,{x:0,y:0,g:0})});media.forEach(e=>e.classList.add("v16-media"))}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
function draw(){raf=0;if(dirty)discover();guidePosition();const H=innerHeight,still=reduced(),reads=[];
 for(const e of headings){if(!e.isConnected||!e.getClientRects().length)continue;const r=e.getBoundingClientRect();if(r.bottom<-180||r.top>H+180)continue;reads.push([e,r])}
 let moving=false;
 for(const [e,r] of reads){const q=state.get(e),cx=r.left+r.width*.5,cy=r.top+r.height*.5,d=Math.hypot((px-cx)*.7,py-cy),near=still?0:clamp(1-d/(Math.min(r.width,600)*.65+160),0,1),entry=still?1:clamp((H-r.top)/(H*.38),0,1),tx=clamp((px-cx)*.018*near,-6,6),ty=clamp((py-cy)*.025*near,-5,5);q.x+=(tx-q.x)*.17;q.y+=(ty-q.y)*.17;q.g+=(near-q.g)*.14;
 e.style.setProperty("--v16-hx",q.x.toFixed(2)+"px");e.style.setProperty("--v16-hy",q.y.toFixed(2)+"px");e.style.setProperty("--v16-hg",q.g.toFixed(3));e.style.setProperty("--v16-entry",entry.toFixed(3));if(Math.abs(tx-q.x)+Math.abs(ty-q.y)+Math.abs(near-q.g)>.04)moving=true}
 if(moving&&!still)schedule()}
document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;px=e.clientX;py=e.clientY;const m=e.target.closest(mediaSelector);if(m!==hoverMedia){hoverMedia?.classList.remove("v16-media-hot");hoverMedia=m;if(m)m.classList.add("v16-media-hot")}
 if(m&&!reduced()){const r=m.getBoundingClientRect();m.style.setProperty("--v16-mx",clamp((px-r.left)/Math.max(1,r.width)*100,0,100)+"%");m.style.setProperty("--v16-my",clamp((py-r.top)/Math.max(1,r.height)*100,0,100)+"%")}schedule()},{passive:true});
document.addEventListener("pointerleave",()=>{px=py=-1000;hoverMedia?.classList.remove("v16-media-hot");hoverMedia=null;schedule()});
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});new MutationObserver(schedule).observe(sound,{attributes:true,attributeFilter:["aria-pressed"]});new MutationObserver(()=>{dirty=true;schedule()}).observe(document.getElementById("projectPage"),{childList:true,subtree:true});new MutationObserver(()=>{dirty=true;schedule()}).observe(document.getElementById("selected"),{childList:true,subtree:true});new MutationObserver(()=>{dirty=true;schedule()}).observe(body,{attributes:true,attributeFilter:["data-page"]});
schedule();window.V16UI={status:()=>({headings:headings.length,media:media.length,soundCallout:guide.classList.contains("on")})}
})();
