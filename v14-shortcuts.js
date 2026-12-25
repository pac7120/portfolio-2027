/* Shortcut help is private to the experience; no edits to forms or video controls. */
(()=>{
"use strict";
const sections=[["1","home","Portfolio"],["2","cv","CV / Profile"],["3","intro","Graphic Designer"],["4","work","Selected Projects"],["5","about","About"],["6","background","Background"],["7","contact","Thank you"]];
const panel=document.getElementById("v13-panel"),dialog=document.createElement("dialog");dialog.id="v14-help";dialog.setAttribute("aria-labelledby","v14-help-title");
dialog.innerHTML='<div class="v14-help-shell"><div class="v14-help-heading"><div><span>QUICK CONTROLS</span><h2 id="v14-help-title">Keyboard shortcuts</h2></div><button id="v14-help-close" aria-label="Đóng">×</button></div><div id="v14-keys"></div></div>';document.body.append(dialog);
const list=dialog.querySelector("#v14-keys");
for(const [key,id,text] of [...sections,["Space","","Play / pause music"],["/","","Find a project"],["?","","Show shortcuts"],["G","","Visitor guide on/off"],["Esc","","Close"]]){const row=document.createElement("div");row.className="v14-key-row";const label=document.createElement("span"),kbd=document.createElement("kbd");label.textContent=text;kbd.textContent=key;row.append(label,kbd);list.append(row)}
const show=()=>{if(dialog.open)dialog.close();else dialog.showModal()};
dialog.querySelector("#v14-help-close").onclick=()=>dialog.close();
if(panel){for(const b of panel.querySelectorAll("[data-chapter]")){const item=sections.find(x=>x[1]===b.dataset.chapter);if(item){const k=document.createElement("kbd");k.textContent=item[0];k.className="v14-nav-key";b.append(k)}}
 const help=document.createElement("button");help.type="button";help.id="v14-help-button";help.textContent="Keyboard shortcuts";const key=document.createElement("kbd");key.className="v14-nav-key";key.textContent="?";help.append(key);help.onclick=()=>{panel.hidden=true;document.getElementById("v13-menu")?.setAttribute("aria-expanded","false");show()};panel.append(help)}
function canHandle(e){return !e.repeat&&!e.defaultPrevented&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest?.("input,textarea,select,video,audio,dialog,[contenteditable]")&&!document.getElementById("viewer")?.open&&!document.getElementById("editor")?.open}
async function search(){await window.V13Navigation?.to("work");const wrap=document.getElementById("searchWrap"),input=document.getElementById("search");if(wrap?.hidden)document.getElementById("findButton")?.click();input?.focus({preventScroll:true})}
document.addEventListener("keydown",e=>{
 if(dialog.open){if(e.key==="Escape"||e.key==="?"){e.preventDefault();dialog.close()}return}
 if(!canHandle(e))return;
 if(e.key==="?"){e.preventDefault();show();return}
 if(e.shiftKey)return;
 const item=sections.find(x=>x[0]===e.key);if(item){e.preventDefault();window.V13Navigation?.to(item[1]);return}
 if(e.key==="/"){e.preventDefault();search()}
});
window.V14Shortcuts={sections:sections.map(x=>[x[0],x[1]]),show}
})();
