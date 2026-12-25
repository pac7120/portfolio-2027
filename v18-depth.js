/* About/Background motion: scroll-driven reflected glints, a growing timeline and depth parallax. */
(()=>{"use strict";
let raf=0,dirty=true,items=[],px=.5,py=.5,dx=0,dy=0;const body=document.body,root=document.documentElement;
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),smooth=t=>t*t*(3-2*t),reduced=()=>root.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
function draw(){raf=0;const page=body.dataset.page;if(page!=="about"&&page!=="background")return;
 if(dirty){items=[...document.querySelectorAll(page==="about"?"#aboutPage .ed-portrait,#aboutPage .v9-contact-card":"#backgroundPage .bg-row,#backgroundPage .bg-entry,#backgroundPage .bg-tags")];dirty=false}
 const rdm=reduced(),nx=rdm?0:(px-.5)*14,ny=rdm?0:(py-.5)*10;dx+=(nx-dx)*.10;dy+=(ny-dy)*.10;
 for(const e of items){const r=e.getBoundingClientRect();if(r.bottom< -80||r.top>innerHeight+80)continue;const t=rdm?1:smooth(clamp((innerHeight-r.top)/(innerHeight*.66),0,1));e.style.setProperty("--v18-x",dx.toFixed(2)+"px");e.style.setProperty("--v18-y",dy.toFixed(2)+"px");e.style.setProperty("--v18-shine",(rdm?30:Math.round(t*78+px*22))+"%");e.style.setProperty("--v18-node",String(.6+t*.4))}
 const list=document.querySelector("#backgroundPage .bg-list");if(page==="background"&&list){const r=list.getBoundingClientRect(),p=rdm?1:clamp((innerHeight*.72-r.top)/Math.max(1,r.height),0,1);list.style.setProperty("--v18-timeline",p.toFixed(3))}
 if(Math.abs(dx-nx)+Math.abs(dy-ny)>.04&&!rdm)schedule()
}
document.addEventListener("pointermove",e=>{if(e.pointerType==="mouse"){px=clamp(e.clientX/innerWidth,0,1);py=clamp(e.clientY/innerHeight,0,1);schedule()}},{passive:true});
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});new MutationObserver(()=>{dirty=true;schedule()}).observe(body,{attributes:true,attributeFilter:["data-page"]});for(const id of ["profile","backgroundPage"]){const el=document.getElementById(id);if(el)new MutationObserver(()=>{dirty=true;schedule()}).observe(el,{childList:true,subtree:true})}schedule();
})();
