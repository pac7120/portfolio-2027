/* Contextual, click-dismissed guidance. Revisiting a section creates a new visit. */
(()=>{
"use strict";
const body=document.body,home=document.getElementById("homePage"),clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const content={
afterWork:["NEXT","BẠN MUỐN TRAO ĐỔI?","Nếu bạn đã xem những sản phẩm phù hợp, bấm Facebook để trao đổi trực tiếp hoặc Đến liên hệ để xem đầy đủ thông tin. Hoặc tiếp tục khám phá các dự án.",["#v20-direct-contact","#v13-menu","#top .brand"]],
home:["01","WELCOME / SOUND","Chào bạn! Đây là portfolio của Bắc. Cuộn để xem hồ sơ, sản phẩm và liên hệ; menu Work / About / Background mở từng phần. Sound hoặc Space bật tắt âm thanh.",["#sound","#scrollDown",".v5-title"]],
logo:["02","MOTION LOGO","Dừng lại khoảng 3 giây để xem motion logo. Video lặp liên tục; khi sẵn sàng, cuộn tiếp xuống CV.",["#logoClip","#logoReplay"]],
cv:["03","LIÊN HỆ FACEBOOK","Muốn trao đổi về một dự án? Quét QR để mở Facebook hoặc bấm vào thông tin để sao chép. Email, điện thoại và Behance cũng có ngay bên cạnh.",["#cv .v16-facebook-qr"]],
work:["05","FIND YOUR PROJECT","Tìm đúng loại sản phẩm bạn cần: Logo là biểu trưng; Branding là bộ nhận diện thương hiệu; Media là hình ảnh và nội dung truyền thông. All xem tất cả, Tìm tra tên dự án.",["#filters","#findButton","#work .section-title h2"]],
cards:["06","EXPLORE THE WORK","Mỗi thẻ là một dự án thực tế. Bấm ảnh hoặc tên để xem ý tưởng, hạng mục thiết kế và kết quả. Bấm đúp ảnh bìa để xem nhanh toàn màn hình; kéo thả thẻ để thử tương tác.",[".editorial-card","#selected"]],
archive:["07","PROJECT ARCHIVE","Đây là danh mục dự án đầy đủ, hữu ích nếu bạn muốn tìm theo tên hoặc xem các thương hiệu tôi đã thiết kế. Bấm tên hoặc ảnh để mở.",["#archive .section-title","#archiveList"]],
contact:["08","LET’S CONNECT","Bạn muốn trao đổi về thiết kế? Bấm email, điện thoại hoặc Facebook để liên hệ; Behance xem hồ sơ và tác phẩm. Phím 1 quay lại đầu trang.",["#contactLinks","#homeFooter .v8-personal"]],
project:["01","PROJECT OVERVIEW","Đây là tổng quan dự án: tên thương hiệu, lĩnh vực, ý tưởng và các hạng mục thiết kế. Cuộn xuống để xem hình ảnh ứng dụng và thành phẩm.",["#projectPage .ed-project-metadata","#projectPage .ed-project-name","#projectPage .ed-art"]],
gallery:["02","VIEW EVERY DETAIL","Bấm một ảnh sản phẩm để xem ảnh lớn; bấm video để phát. Bấm hai mũi tên bên cạnh hoặc phím ← → để chuyển ảnh; dùng + / − để zoom, Esc đóng. Drag View đổi cách trình bày.",["#projectPage .ed-gallery .ed-art","#projectPage .ed-strip-toggle"]],
next:["03","NEXT PROJECT","Mở dự án tiếp theo hoặc bấm All Projects để quay lại danh mục Work.",["#projectPage .ed-next-go","#projectPage .ed-case-footer"]],
about:["01","ABOUT BẮC","About giới thiệu con người đứng sau các thiết kế: tư duy hình ảnh, cách tôi tiếp cận thương hiệu và tinh thần sáng tạo. Cuộn xuống để xem hồ sơ.",[".about-scene .hero-caption",".about-statement .line"]],
aboutContact:["02","LET'S WORK TOGETHER","Bạn có thể trao đổi trực tiếp về nhu cầu thiết kế qua Email hoặc Phone, xem thêm tác phẩm trên Behance. View Background mở kinh nghiệm và kỹ năng.",[".ed-about-contact",".ed-about-bg",".ed-about-copy h2"]],
background:["01","EXPERIENCE IN MOTION","Background giúp bạn hiểu kinh nghiệm và khả năng chuyên môn của tôi. Cuộn để xem các vị trí từng làm, học vấn và công cụ thiết kế.",[".bg-hero h1",".bg-list h2"]],
experience:["02","WORK EXPERIENCE","Mỗi mốc ghi thời gian, nơi làm việc, vị trí và phạm vi công việc. Bạn có thể đánh giá kinh nghiệm của tôi trong thiết kế, truyền thông và quay dựng.",[".bg-list h2",".bg-row time"]],
skills:["03","EDUCATION & SKILLS","Xem học vấn, kỹ năng nhận diện, bao bì, minh họa, motion và các công cụ sáng tạo. View Selected Work dẫn về sản phẩm để đối chiếu.",[".bg-lower h2",".bg-tags",".bg-end"]],
playground:["01","DESIGN PLAYGROUND","Bấm một hình để khám phá thử nghiệm hoặc tác phẩm toàn màn hình.",[".play-title h1",".play-item"]]
};
let enabled=true;try{enabled=(localStorage.getItem("bac-visitor-guide-disabled")===null?enabled:localStorage.getItem("bac-visitor-guide-disabled")!=="1")}catch{}
let active=null,visit=null,dismissed=false,holdStart=0,timer=0,raf=0,shown=0,offerContact=false,lastPage=body.dataset.page||"home",lastActivity=performance.now(),queueViewer=()=>{};
const toggle=document.createElement("button");toggle.id="v17-guide-toggle";toggle.type="button";toggle.innerHTML='<span aria-hidden="true">◎</span><small>Guide on</small>';document.getElementById("soundControl")?.append(toggle);
const shell=document.createElement("div");shell.id="v17-guide-note";shell.setAttribute("role","region");shell.setAttribute("aria-label","Hướng dẫn trải nghiệm");shell.innerHTML='<span id="v17-guide-num"></span><strong id="v17-guide-title"></strong><p id="v17-guide-text" aria-live="polite"></p><div class="v19-guide-actions"><a id="v20-guide-facebook" hidden href="https://www.facebook.com/best.garen.376" target="_blank" rel="noopener">Facebook ↗</a><button id="v19-contact-go" type="button" hidden>Đến liên hệ ↗</button><button id="v17-note-close" aria-label="Đã hiểu, đóng chú thích">Đã hiểu <span>↗</span></button></div>';body.append(shell);
const svg=document.createElementNS("http://www.w3.org/2000/svg","svg");svg.id="v17-guide-arrow";svg.setAttribute("aria-hidden","true");svg.innerHTML='<defs><marker id="v17-arrowhead" markerWidth="9" markerHeight="9" refX="8" refY="4.5" orient="auto"><path d="M0 0 L9 4.5 L0 9 L2.2 4.5Z" fill="#ffd9e1"/></marker></defs><path id="v17-guide-line" marker-end="url(#v17-arrowhead)"/>';body.append(svg);const line=svg.querySelector("#v17-guide-line");
function label(){toggle.setAttribute("aria-pressed",String(enabled));toggle.setAttribute("aria-label",enabled?"Tắt hướng dẫn người xem":"Bật hướng dẫn người xem");toggle.querySelector("small").textContent=enabled?"Guide on":"Guide off"}
function hide(){active=null;shell.classList.remove("on");svg.classList.remove("on");body.classList.remove("v17-guide-show")}
function dismiss(){if(active==="afterWork"){offerContact=false;hide();visit=routeKey();dismissed=true;return}if(active){dismissed=true;hide()}}
function setEnabled(value){enabled=!!value;try{localStorage.setItem("bac-visitor-guide-disabled",enabled?"0":"1")}catch{}label();hide();visit=null;dismissed=false;offerContact=false;clearTimeout(timer);lastActivity=performance.now();if(enabled)schedule()}
toggle.onclick=()=>setEnabled(!enabled);shell.querySelector("#v17-note-close").onclick=dismiss;shell.querySelector("#v19-contact-go").onclick=()=>{offerContact=false;hide();visit=null;window.V13Navigation?.to("contact")};label();
function passed(sel){const e=document.querySelector(sel);return e&&e.getClientRects().length&&e.getBoundingClientRect().top<=innerHeight*.53}
function routeKey(){const page=body.dataset.page||"home";
 if(document.getElementById("viewer")?.open||document.getElementById("editor")?.open||document.getElementById("v14-help")?.open)return null;
 if(offerContact)return "afterWork";
 if(!home.hidden){let key="home";for(const [k,sel] of [["logo","#logoMotion .v7-logo-stage"],["cv","#cv"],["intro","#intro"],["work","#work"],["cards","#selected"],["archive","#archive"],["contact","#homeFooter"]])if(passed(sel))key=k;return key}
 if(page==="project")return passed(".ed-next")?"next":passed("#case-gallery")?"gallery":"project";
 if(page==="about")return passed("#profile")?"aboutContact":"about";
 if(page==="background")return passed(".bg-lower")?"skills":passed(".bg-list")?"experience":"background";
 return content[page]?page:null
}
function chooseTarget(key){for(const sel of content[key][3])for(const el of document.querySelectorAll(sel)){if(!el.getClientRects().length)continue;const r=el.getBoundingClientRect();if(r.width>14&&r.height>12&&r.top<innerHeight-25&&r.bottom>50&&r.right>0&&r.left<innerWidth)return el}return null}
function place(target){const W=innerWidth,H=innerHeight,w=shell.offsetWidth||285,h=shell.offsetHeight||145,margin=14,top=76;
 if(!target){svg.classList.remove("on");shell.style.left=(W-w-margin)+"px";shell.style.top=Math.max(top,H-h-22)+"px";return}
 const r=target.getBoundingClientRect(),tx=clamp(r.left+Math.min(r.width*.55,250),16,W-16),ty=clamp(r.top+Math.min(r.height*.5,76),55,H-25);
 const candidates=[[r.right+34,ty-h*.50],[r.left-w-34,ty-h*.50],[tx-w*.5,r.bottom+30],[tx-w*.5,r.top-h-30],[W-w-margin,H-h-24],[margin,H-h-24]];
 let best=null,score=Infinity;
 for(const [a,b] of candidates){const x=clamp(a,margin,Math.max(margin,W-w-margin)),y=clamp(b,top,Math.max(top,H-h-18)),overlap=Math.max(0,Math.min(x+w,r.right)-Math.max(x,r.left))*Math.max(0,Math.min(y+h,r.bottom)-Math.max(y,r.top)),dist=Math.hypot(x+w/2-tx,y+h/2-ty),cost=overlap*4+dist+Math.abs(x-a)+Math.abs(y-b);if(cost<score){score=cost;best=[x,y]}}
 const [x,y]=best;shell.style.left=x+"px";shell.style.top=y+"px";
 const sx=clamp(tx,x+10,x+w-10),sy=ty<y+h*.5?y:y+h,side=tx<x+w*.5?-1:1;line.setAttribute("d","M "+sx+" "+sy+" C "+(sx+side*40)+" "+(sy+(ty-sy)*.35)+", "+(tx-side*38)+" "+(ty-12)+", "+tx+" "+ty);svg.classList.add("on");
}
function show(key,target){active=key;shown++;const t=content[key];shell.querySelector("#v17-guide-num").textContent=t[0]+" · EXPERIENCE GUIDE";shell.querySelector("#v17-guide-title").textContent=t[1];shell.querySelector("#v17-guide-text").textContent=t[2];shell.querySelector("#v17-note-close").innerHTML=key==="afterWork"?"Xem tiếp":"Đã hiểu <span>↗</span>";shell.querySelector("#v19-contact-go").hidden=key!=="afterWork";shell.querySelector("#v20-guide-facebook").hidden=key!=="afterWork";shell.classList.add("on");body.classList.add("v17-guide-show");place(target)}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(update)}
function update(now){raf=0;if(!enabled){hide();return}const key=routeKey();if(!key){hide();visit=null;return}const l=document.getElementById("loader");if(l&&!l.classList.contains("gone")){clearTimeout(timer);timer=setTimeout(schedule,300);return}
 if(key==="intro"){hide();visit=key;dismissed=true;return}
 if(key!==visit){hide();visit=key;dismissed=false;holdStart=now}
 if(dismissed)return;let current=key;let target=chooseTarget(current);
 if(active===current){place(target);return}
 const waitFor=2000-(now-Math.max(holdStart,lastActivity));if(waitFor>0){clearTimeout(timer);timer=setTimeout(schedule,Math.max(20,waitFor+12));return}if(target)show(current,target);else{clearTimeout(timer);timer=setTimeout(schedule,250)}
}
document.addEventListener("click",e=>{if(active&&!e.target.closest?.("#v17-guide-toggle,#v17-guide-note"))dismiss()},{capture:true,passive:true});
document.addEventListener("keydown",e=>{if(e.key.toLowerCase()==="g"&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.closest?.("input,textarea,select,[contenteditable],video,audio,dialog")&&!document.getElementById("viewer")?.open){e.preventDefault();setEnabled(!enabled)}else if(e.key==="Escape"&&active)dismiss()});
function activity(){lastActivity=performance.now();if(enabled){schedule();queueViewer()}}
document.addEventListener("pointermove",activity,{passive:true});document.addEventListener("touchmove",activity,{passive:true});addEventListener("scroll",activity,{passive:true});addEventListener("resize",schedule,{passive:true});document.addEventListener("visibilitychange",()=>{if(document.hidden)hide();else{lastActivity=performance.now();schedule()}});
new MutationObserver(()=>{const page=body.dataset.page||"home";offerContact=enabled&&lastPage==="project"&&(page==="home"||page==="work");lastPage=page;hide();visit=null;schedule()}).observe(body,{attributes:true,attributeFilter:["data-page"]});
for(const id of ["selected","projectPage","profile","backgroundPage"]){const el=document.getElementById(id);if(el)new MutationObserver(schedule).observe(el,{childList:true,subtree:true})}
for(const id of ["viewer","editor","v14-help"]){const el=document.getElementById(id);if(el)new MutationObserver(schedule).observe(el,{attributes:true,attributeFilter:["open"]})}
const viewer=document.getElementById("viewer");
if(viewer){
 const helper=document.createElement("aside");helper.id="v19-view-guide";helper.setAttribute("aria-label","Hướng dẫn xem sản phẩm");helper.innerHTML='<svg viewBox="0 0 112 60" aria-hidden="true"><path d="M3 53 C42 58 70 6 104 8 M92 1 L106 8 93 17" fill="none" stroke="currentColor" stroke-width="1.6" stroke-dasharray="5 4"/></svg><div><small>VIEWING GUIDE</small><strong>Khám phá từng chi tiết</strong><p>Bấm ← / → hai bên hoặc dùng phím mũi tên để chuyển ảnh. + / − hay con lăn để zoom; Esc hoặc × để thoát.</p><button type="button">Đã hiểu ↗</button></div>';viewer.append(helper);
 let modalTimer=0,modalDismissed=false,wasOpen=false;
 const closeViewGuide=()=>{clearTimeout(modalTimer);modalDismissed=true;helper.classList.remove("on");viewer.classList.remove("v19-view-guiding")};
 const checkModal=()=>{if(!viewer.open||!enabled||modalDismissed||document.hidden||helper.classList.contains("on"))return;const wait=2000-(performance.now()-lastActivity);if(wait>0){modalTimer=setTimeout(checkModal,wait+12);return}helper.classList.add("on");viewer.classList.add("v19-view-guiding")};
 queueViewer=()=>{if(viewer.open&&!modalDismissed&&!helper.classList.contains("on")){clearTimeout(modalTimer);modalTimer=setTimeout(checkModal,2012)}};
 helper.querySelector("button").onclick=closeViewGuide;
 new MutationObserver(()=>{if(viewer.open&&!wasOpen){offerContact=false;modalDismissed=false;lastActivity=performance.now();if(enabled)queueViewer()}else if(!viewer.open&&wasOpen){closeViewGuide();if(enabled){offerContact=true;lastActivity=performance.now();hide();visit=null;schedule()}}wasOpen=viewer.open}).observe(viewer,{attributes:true,attributeFilter:["open"]});
 viewer.addEventListener("click",e=>{if(!e.target.closest?.("#v19-view-guide"))closeViewGuide()});
 toggle.addEventListener("click",()=>{if(!enabled)closeViewGuide()});
}
const nav=document.getElementById("v13-panel");if(nav){const b=document.createElement("button");b.type="button";b.textContent="Visitor guide / G";b.onclick=()=>{setEnabled(!enabled);nav.hidden=true;document.getElementById("v13-menu")?.setAttribute("aria-expanded","false")};nav.append(b)}
schedule();window.V18Guide={setEnabled,showAgain:()=>{hide();visit=null;dismissed=false;schedule()},status:()=>({enabled,active,visit,dismissed,shown,offerContact})}
})();
