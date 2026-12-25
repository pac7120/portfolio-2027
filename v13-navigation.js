/* Compact chapter navigator, visible only when useful; no scroll hijacking. */
(()=>{
"use strict";
const body=document.body,root=document.documentElement,home=document.getElementById("homePage");
const chapters=[["home","Portfolio"],["cv","CV / Profile"],["intro","Graphic Designer"],["work","Selected Projects"],["contact","Thank you"],["about","About"],["background","Background"]];
const nav=document.createElement("aside");nav.id="v13-nav";nav.setAttribute("aria-label","Điều hướng nhanh");nav.innerHTML='<button id="v13-menu" type="button" aria-expanded="false" aria-controls="v13-panel"><span class="v13-dot"></span><span id="v13-current">Portfolio</span><span class="v13-chev">⌃</span></button><div id="v13-panel" hidden><div class="v13-panel-label">EXPLORE THE PORTFOLIO</div></div><button id="v13-back" type="button" hidden>← Projects</button><div class="v13-progress" aria-hidden="true"><i></i></div>';body.append(nav);
const menu=nav.querySelector("#v13-menu"),panel=nav.querySelector("#v13-panel"),current=nav.querySelector("#v13-current"),back=nav.querySelector("#v13-back"),progress=nav.querySelector(".v13-progress i");let active="",pending=0;
for(const [id,label] of chapters){const b=document.createElement("button");b.type="button";b.dataset.chapter=id;b.textContent=label;b.onclick=()=>{close();window.V13Navigation?.to(id)};panel.append(b)}
function close(){panel.hidden=true;menu.setAttribute("aria-expanded","false")}menu.onclick=()=>{panel.hidden=!panel.hidden;menu.setAttribute("aria-expanded",String(!panel.hidden))};back.onclick=()=>window.V13Navigation?.to("work");
document.addEventListener("pointerdown",e=>{if(!nav.contains(e.target))close()},{passive:true});document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){close();menu.focus()}});
function update(){pending=0;const page=body.dataset.page||"home";let id=page,txt;
 if(!home.hidden){const line=innerHeight*.47;id="home";for(const k of ["home","cv","intro","work","contact"]){const el=document.getElementById(k==="contact"?"homeFooter":k);if(el?.getBoundingClientRect().top<line)id=k}txt=chapters.find(c=>c[0]===id)?.[1]||"Portfolio";
 }else if(page==="project"){id="work";txt="Project view"}else txt=chapters.find(c=>c[0]===page)?.[1]||"Portfolio";
 if(active!==id||current.textContent!==txt){active=id;current.textContent=txt;for(const b of panel.querySelectorAll("button")){if(b.dataset.chapter===id)b.setAttribute("aria-current","location");else b.removeAttribute("aria-current")}}
 const footer=document.getElementById("homeFooter"),footerInView=!home.hidden&&footer.getBoundingClientRect().top<innerHeight*.82;nav.classList.toggle("v132-footer-clear",footerInView);if(footerInView&&!panel.hidden)close();back.hidden=page!=="project";const max=Math.max(1,root.scrollHeight-innerHeight);progress.style.width=Math.max(0,Math.min(100,scrollY/max*100))+"%";
}
const schedule=()=>{if(!pending)pending=requestAnimationFrame(update)};
addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});new MutationObserver(()=>{close();schedule()}).observe(body,{attributes:true,attributeFilter:["data-page"]});new MutationObserver(schedule).observe(document.getElementById("selected"),{childList:true,subtree:true});schedule()
})();
