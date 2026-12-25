/* Copy CV details by click, preserving the separate direct Facebook navigation. */
(()=>{
"use strict";
const cv=document.querySelector("#cv .v16-contact-wrap");if(!cv)return;
const note=document.createElement("div");note.id="v20-copy-toast";note.setAttribute("role","status");note.setAttribute("aria-live","polite");note.textContent="Đã sao chép";document.body.append(note);
let timer=0;
function fallback(value){const box=document.createElement("textarea");box.value=value;box.readOnly=true;box.style.cssText="position:fixed;left:-2000px;top:0;opacity:0";document.body.append(box);box.select();box.setSelectionRange(0,box.value.length);let ok=false;try{ok=document.execCommand("copy")}catch{}box.remove();return ok}
async function copy(value){try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(value);return true}}catch{}return fallback(value)}
function valueOf(el){const href=el.getAttribute("href");if(href){if(href.startsWith("mailto:"))return href.slice(7);if(href.startsWith("tel:"))return href.slice(4);return href}const clone=el.cloneNode(true);clone.querySelectorAll("b,.v20-copy-icon").forEach(n=>n.remove());return clone.textContent.trim()}
function flash(el,ok){clearTimeout(timer);el.classList.toggle("v20-copied",ok);note.textContent=ok?"✓ Đã sao chép":"Không thể sao chép — thử lại";note.classList.add("on");if(ok)window.CrimsonAudio?.confirm?.();timer=setTimeout(()=>{note.classList.remove("on");el.classList.remove("v20-copied")},1600)}
for(const el of cv.querySelectorAll(".v6-cv-contacts > a,.v6-cv-contacts > span,.v16-facebook-qr")){
 const value=valueOf(el);el.dataset.copyValue=value;el.classList.add("v20-copyable");el.setAttribute("aria-label","Sao chép "+(el.classList.contains("v16-facebook-qr")?"link Facebook":value));if(el.tagName==="SPAN"){el.setAttribute("role","button");el.tabIndex=0}
 const handle=async e=>{e.preventDefault();flash(el,await copy(value))};el.addEventListener("click",handle);el.addEventListener("keydown",e=>{if(e.key===" "|| (el.tagName==="SPAN"&&e.key==="Enter"))handle(e)})
}
const panel=document.getElementById("v13-panel");if(panel){const a=document.createElement("a");a.href="https://www.facebook.com/best.garen.376";a.target="_blank";a.rel="noopener";a.className="v20-panel-contact";a.textContent="Liên hệ trực tiếp ↗";panel.append(a)}
window.V20Contacts={copy,valueOf};
})();
