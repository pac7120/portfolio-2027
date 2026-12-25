/* V12 Crimson Atelier: V10 visuals, cached layout and adaptive frame pacing. */
(() => {
'use strict';
const root=document.documentElement,body=document.body,home=document.getElementById('homePage'),hero=document.getElementById('home'),intro=document.getElementById('intro'),stage=document.querySelector('.v5-hero-stage'),portrait=document.querySelector('.v5-portrait'),top=document.getElementById('top'),work=document.getElementById('work'),clip=document.getElementById('logoClip'),logo=document.getElementById('logoMotion'),logoStage=logo.querySelector('.v7-logo-stage'),replay=document.getElementById('logoReplay');
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),smooth=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},lerp=(a,b,t)=>a+(b-a)*t,snap=(a,b,t=.23)=>Math.abs(a-b)<.03?b:lerp(a,b,t);
const media=matchMedia('(prefers-reduced-motion: reduce)'),coarse=matchMedia('(pointer:coarse)'),still=()=>root.dataset.motion==='reduced'||media.matches;
function layer(id){const c=document.createElement('canvas');c.id=id;c.setAttribute('aria-hidden','true');body.append(c);return {c,ctx:c.getContext('2d')}}
const stars=layer('v8-stars'),wind=layer('v8-particles');
body.insertAdjacentHTML('beforeend','<svg id="v9-pointer-link" aria-hidden="true"><defs><marker id="v9-arrowhead" markerWidth="8" markerHeight="8" refX="7" refY="4" orient="auto"><polygon points="0,0 8,4 0,8 2,4" fill="#ffe2e7"/></marker></defs><path id="v9-pointer-path" marker-end="url(#v9-arrowhead)"/></svg><div id="v9-project-tip" aria-hidden="true"><small></small><strong></strong></div>');
const tip=document.getElementById('v9-project-tip'),tipLine=document.getElementById('v9-pointer-link'),tipPath=document.getElementById('v9-pointer-path');let tipX=0,tipY=0,tipCard=null,lastLayout=0;

let W=innerWidth,H=innerHeight,D=1,mx=W/2,my=H/2,px=mx,py=my,vx=0,vy=0,strength=0,lastPointer=0,lastWave=0,raf=0,then=0,prevY=scrollY,scrollVel=0,rings=[],trails=[],particles=[],starAlpha=0,hover=null,prevTarget=null,heroMotion=0,videoTimer=0,videoActive=false;
let layoutDirty=true,revealNodes=[],lineNodes=[],lastHoverRead=0,hoverNode=null;
const points=Array.from({length:105},(_,i)=>({u:Math.random(),v:Math.random(),depth:.4+Math.random()*1.5,r:.45+Math.random()*1.3,phase:Math.random()*6.28,h:i%8===0})),states=new WeakMap();
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.15);layoutDirty=true;for(const x of [stars,wind]){x.c.width=Math.round(W*D);x.c.height=Math.round(H*D);x.c.style.width=W+'px';x.c.style.height=H+'px';x.ctx?.setTransform(D,0,0,D,0,0)}schedule()}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(draw)}
function docY(el){let y=0;for(;el;el=el.offsetParent)y+=el.offsetTop;return y}
const RED=[228,7,11],BLACK=[10,6,8],WHITE=[247,241,239];
const mix=(a,b,t)=>a.map((v,i)=>Math.round(lerp(v,b[i],t))),css=c=>'rgb('+c.join(',')+')';
function palette(){const page=body.dataset.page||'home';
 if(home.hidden){const isRed=page==='about';return {color:isRed?RED:BLACK,dark:isRed?0:1,light:false,hero:false,p:0,fade:0};}
 const r=hero.getBoundingClientRect(),sy=scrollY,p=clamp(-r.top/Math.max(1,hero.offsetHeight-H),0,1);
 const start=docY(hero)+hero.offsetHeight-H*1.06,end=docY(logo)+logo.querySelector('.v7-logo-band').offsetHeight-H*.32;
 let fade=smooth((sy-start)/Math.max(H*1.65,end-start)),color=mix(RED,BLACK,fade),light=0;
 const iy=docY(intro),ib=iy+intro.offsetHeight;
 if(sy>=end){
  // One solid viewport background. Enter and leave the white scene only as the
  // reader crosses it; the scroll coordinate, not elapsed time, drives it.
  const transition=document.getElementById('cvTransition'),lightStart=docY(transition)-H*.60,lightEnd=iy-H*.14;light=smooth((sy-lightStart)/Math.max(H*1.45,lightEnd-lightStart))*(1-smooth((sy-(ib-H*.52))/(H*1.02)));
  color=mix(BLACK,WHITE,light);
  const fy=docY(document.getElementById('homeFooter'));
  if(sy>fy-H*.55)color=mix(BLACK,RED,smooth((sy-(fy-H*.55))/(H*.95)));
 }
 return {color,dark:fade*(1-light)*(1-smooth((sy-(docY(document.getElementById('homeFooter'))-H*.55))/(H*.95))),light:light>.54,lightAmount:light,hero:r.bottom>top.offsetHeight+5,p,fade};
}
function refreshLayout(){
 if(!layoutDirty)return;layoutDirty=false;
 const current=home.hidden?document.getElementById((body.dataset.page||"about")+"Page"):home;
 if(!current){revealNodes=[];lineNodes=[];return}
 const sel='.editorial-card,.v6-enter,.bg-row,.bg-entry,.bg-hero h1,.bg-tags,.ed-about-copy,.ed-portrait,.about-statement .line';
 revealNodes=[...current.querySelectorAll(sel)].filter(e=>e.getClientRects().length).map(el=>({el,y:docY(el),height:el.offsetHeight,isCard:el.classList.contains('editorial-card')}));
 lineNodes=[...current.querySelectorAll('#statement .line,.work>.section-title,.v8-workhint,.work-dock nav button,.work-dock #findButton,.ed-work-head')].filter(e=>e.getClientRects().length).map(el=>{const isLine=el.matches('#statement .line'),i=isLine?[...el.parentNode.querySelectorAll('.line')].indexOf(el):el.matches('.work-dock nav button')?[...el.parentNode.children].indexOf(el):0;return {el,isLine,i,y:el.closest('.work-dock')?docY(work)+work.querySelector('.section-title').offsetHeight+70:docY(el)}});
}
function reveal(now){refreshLayout();let activeCard=null,near=1e6;
 // Read all visible boxes first, then write transforms. Far-away cards do not
 // take part in the per-frame layout or rendering work.
 const visible=[];
 for(const item of revealNodes){const {el,y,height,isCard}=item,t=y-scrollY,b=t+height;if(!el.isConnected){layoutDirty=true;continue}
 if(t>H+500||b<-500){if(isCard&&(flying.has(el)||drag?.el===el)){visible.push({el,t,b,isCard,rect:el.getBoundingClientRect()});continue}if(isCard&&el.classList.contains('v7-in-range')){el.classList.remove('v7-in-range');el.style.setProperty('--entry-alpha','0')}continue}
 visible.push({el,t,b,isCard,rect:el.getBoundingClientRect()});}
 for(const {el,t,b,isCard,rect} of visible){
  const st=states.get(el)||{p:0,shine:0,wx:0,wy:0};
  const entry=still()?1:smooth((H+H*.15-t)/(H*.68));const exit=still()?1:smooth((b+H*.09)/(H*.46));
  let e=isCard?Math.min(entry,exit):entry;st.p=e;if(isCard&&drag?.el===el&&!drag.moved)continue;
  const move=isCard?205:72,entrance=(1-entry),departure=isCard?1-exit:0;
  const X=isCard?-move*entrance+move*.82*departure:-move*(1-e);
  el.style.setProperty('--entry-x',X.toFixed(2)+'px');el.style.setProperty('--entry-y',((1-e)*24).toFixed(2)+'px');el.style.setProperty('--entry-z',isCard?(-(1-e)*105).toFixed(2)+'px':'0px');el.style.setProperty('--entry-ry',isCard?(-entrance*13+departure*11).toFixed(2)+'deg':'0deg');el.style.setProperty('--entry-alpha',String(isCard?e:Math.max(.18,e)));
  if(isCard){el.classList.toggle('v7-in-range',e>.035);let d=Math.abs(t+el.offsetHeight/2-H*.5);if(d<near&&e>.4){near=d;activeCard=el}}
  const r=rect,dx=r.left+r.width*.5-px,dy=r.top+r.height*.5-py;const influence=still()?0:Math.max(0,1-Math.hypot(dx,dy)/(Math.max(r.width,r.height)*.70+80))*strength;
  let targetX=clamp(dx*.04*influence+vx*.08,-5,5),targetY=clamp(dy*.04*influence+vy*.08,-4,4);if(strength<.025){targetX=0;targetY=0}
  st.wx=snap(st.wx,targetX,.24);st.wy=snap(st.wy,targetY,.24);el.style.setProperty('--wind-x',st.wx.toFixed(2)+'px');el.style.setProperty('--wind-y',st.wy.toFixed(2)+'px');el.style.setProperty('--wind-rx',(st.wy*.28).toFixed(2)+'deg');
  const hovering=el.matches(':hover')&&!coarse.matches&&!still();let desired=still()?0:hovering?.85:(e>.14&&e<.985?.78:0);st.shine=snap(st.shine,desired,.2);el.style.setProperty('--shine-alpha',st.shine.toFixed(3));el.style.setProperty('--shine',hovering?((Math.sin(now*.0024)+1)*65+10).toFixed(1)+'%':(175-entry*230+departure*100).toFixed(1)+'%');states.set(el,st);
 }
 const tint=(hover?.closest('.editorial-card')||activeCard)?.style.getPropertyValue('--card-color')||'#d6293b';if(work.style.getPropertyValue('--v5-tint')!==tint)work.style.setProperty('--v5-tint',tint)
}
function scrollMotion(){
 refreshLayout();
 for(const {el,isLine,i,y:layoutY} of lineNodes){const y=layoutY-scrollY,raw=still()?1:clamp((H*1.05-y-i*20)/(H*.53),0,1);
 const e=raw===0?0:raw===1?1:1-Math.pow(1-raw,3)*Math.cos(raw*2.2);
 el.style.setProperty('--line-alpha',String(smooth(raw)));el.style.setProperty('--line-x',((i%2?1:-1)*(1-e)*(isLine?130:72)).toFixed(2)+'px');el.style.setProperty('--line-y',((1-e)*(isLine?76:24)).toFixed(2)+'px');
 }
}
function draw(now){raf=0;if(document.hidden)return;const interval=then?now-then:34;const targetFrame=(now-lastPointer<650||Math.abs(scrollVel)>.15||flying.size)?15:31;if(interval<targetFrame){raf=requestAnimationFrame(draw);return}then=now;const red=still(),pal=palette();
 const tx=mx-px,ty=my-py;px=snap(px,mx,.055);py=snap(py,my,.055);vx=snap(vx,tx*.17,.09);vy=snap(vy,ty*.17,.09);
 strength=red?0:snap(strength,clamp(Math.hypot(vx,vy)/18,0,1),.19);if(now-lastPointer>260)strength*=.91;if(strength<.012)strength=0;
 scrollVel=snap(scrollVel,clamp(scrollY-prevY,-50,50),.2);prevY=scrollY;
 root.style.setProperty('--glow-x',(px/W*100).toFixed(2)+'%');root.style.setProperty('--glow-y',(py/H*100).toFixed(2)+'%');
 root.style.setProperty('--wind-bg-x',((px/W-.5)*24).toFixed(1)+'px');root.style.setProperty('--wind-bg-y',((py/H-.5)*18).toFixed(1)+'px');
 const p0=red?0:pal.p;heroMotion=snap(heroMotion,p0,.035);const p=heroMotion;
 root.style.setProperty('--v8-bg',css(pal.color));root.style.setProperty('--v8-hero-art',String(1-pal.fade));root.style.setProperty('--v8-intro-ink',pal.light?'#251013':'#fff');root.style.setProperty('--v8-intro-accent',pal.light?'#b40c1e':'#ff8d98');document.querySelector('meta[name=theme-color]').content=css(pal.color);
 stage.style.setProperty('--hero-progress',String(p));stage.classList.toggle('v10-title-hidden',p>.91);
 // Restore the V6 camera/typography movement, independent of color.
 stage.style.setProperty('--px',((px/W-.5)*17).toFixed(2)+'px');stage.style.setProperty('--py',((py/H-.5)*12-p*24).toFixed(2)+'px');stage.style.setProperty('--zoom',String(1+p*.29));stage.style.setProperty('--tx',(-(px/W-.5)*13-p*W*.06).toFixed(2)+'px');stage.style.setProperty('--ty',(-(py/H-.5)*8-p*47).toFixed(2)+'px');stage.style.setProperty('--ts',String(1+p*.20));stage.style.setProperty('--title-opacity',String(1-clamp((p-.34)/.60,0,1)));stage.style.setProperty('--v6-drift-x',red?'0px':(vx*.43).toFixed(2)+'px');stage.style.setProperty('--v6-drift-y',red?'0px':(vy*.4).toFixed(2)+'px');
 top.classList.toggle('v6-hero-nav',pal.hero);top.classList.toggle('v6-light-nav',pal.light&&!pal.hero);
 if(now-lastLayout>30||red){reveal(now);scrollMotion();lastLayout=now}flyTick(now);
 const sc=stars.ctx,wc=wind.ctx;starAlpha=pal.dark;
 if(sc){sc.clearRect(0,0,W,H);if(starAlpha>.01){for(const st of points){const t=red?0:now*.000018*st.depth;let xx=((st.u*W+(px-W*.5)*st.depth*.10+Math.sin(st.phase+t)*10)%W+W)%W,yy=((st.v*H+(py-H*.5)*st.depth*.09+Math.cos(st.phase+t)*8+scrollY*st.depth*.035)%H+H)%H;const d=Math.hypot(xx-px,yy-py),push=red?0:Math.max(0,1-d/170)*strength*35;if(d>1){xx+=(xx-px)/d*push;yy+=(yy-py)/d*push}const tw=red?.8:.64+.36*Math.sin(st.phase+now*.0022),a=starAlpha*(st.h?.64:.35)*tw;sc.fillStyle=st.h?'rgba(255,136,163,'+a+')':'rgba(255,238,240,'+a+')';sc.beginPath();sc.arc(xx,yy,st.r,0,6.284);sc.fill();if(st.h&&tw>.9&&!red){sc.strokeStyle='rgba(255,210,224,'+(a*.6)+')';sc.beginPath();sc.moveTo(xx-3.2,yy);sc.lineTo(xx+3.2,yy);sc.moveTo(xx,yy-3.2);sc.lineTo(xx,yy+3.2);sc.stroke()}}}}
 if(wc){wc.clearRect(0,0,W,H);particles=particles.filter(q=>!red&&now-q.t<q.life);
  for(const q of particles){const f=(now-q.t)/q.life,xx=q.x+q.dx*(1-(1-f)**2),yy=q.y+q.dy*(1-(1-f)**2),a=(1-f)**1.6;wc.fillStyle='rgba(255,'+Math.round(65+190*(1-f))+','+Math.round(89+166*(1-f))+','+(a*.95)+')';wc.shadowColor='#ff314c';wc.shadowBlur=3;wc.beginPath();wc.arc(xx,yy,Math.max(.18,q.r*(1-f*.72)),0,6.283);wc.fill()}
  if(!red&&body.classList.contains('v8-cursor-active')){wc.shadowBlur=4;wc.shadowColor='#ff5c74';const grad=wc.createRadialGradient(mx,my,0,mx,my,9);grad.addColorStop(0,'#ffffff');grad.addColorStop(.18,'#fff8f7');grad.addColorStop(.38,'#ffbacb');grad.addColorStop(.65,'#f53d6566');grad.addColorStop(1,'#f52b4800');wc.fillStyle=grad;wc.beginPath();wc.arc(mx,my,9,0,6.283);wc.fill();wc.strokeStyle='rgba(255,238,242,.85)';wc.lineWidth=.7;wc.beginPath();wc.arc(mx,my,3.8,0,6.283);wc.stroke();if(pointerInteractive){wc.shadowBlur=2;wc.strokeStyle='rgba(255,151,178,.78)';wc.lineWidth=.8;wc.beginPath();wc.arc(mx,my,10.5,0,6.283);wc.stroke();wc.shadowBlur=0}}
  wc.shadowBlur=0;
 }
 if(!red)raf=requestAnimationFrame(draw)
}
let last=null,pointerInteractive=false;
function spark(x,y,dx,dy,n=3,burst=false){let t=performance.now();for(let i=0;i<n;i++){let a=burst?i/n*Math.PI*2+Math.random()*.2:Math.random()*Math.PI*2,v=burst?24+Math.random()*66:6+Math.random()*23;particles.push({x,y,dx:Math.cos(a)*v-dx*.42,dy:Math.sin(a)*v-dy*.42,t,life:burst?450+Math.random()*460:300+Math.random()*240,r:burst?1+Math.random()*1.6:.50+Math.random()*.88})}if(particles.length>250)particles.splice(0,particles.length-250)}
function updateTip(){tip.classList.remove('on');tipLine.classList.remove('on');tipCard=null}
document.addEventListener('pointermove',e=>{if(e.pointerType!=='mouse'||still())return;mx=e.clientX;my=e.clientY;lastPointer=performance.now();pointerInteractive=!!e.target.closest('a,button,[role=button],.editorial-card,input,.ed-art');hover=e.target.closest('.editorial-card,.ed-index-row,.ed-art');hoverNode=e.target.closest('.editorial-card,[data-tip-text]');lastHoverRead=performance.now();body.classList.add('v8-cursor-active');
 if(last){let dx=clamp(mx-last.x,-42,42),dy=clamp(my-last.y,-42,42);if(Math.hypot(dx,dy)>2)spark(mx,my,dx,dy,Math.min(4,1+Math.floor(Math.hypot(dx,dy)/16)))}last={x:mx,y:my};schedule()
},{passive:true});
document.addEventListener('pointerdown',e=>{if(e.button===0&&e.pointerType==='mouse'&&!still())spark(e.clientX,e.clientY,0,0,21,true)},{passive:true});
document.addEventListener('pointerleave',()=>{last=null;strength=0;hover=null;hoverNode=null;body.classList.remove('v8-cursor-active');schedule()});
addEventListener('blur',()=>body.classList.remove('v8-cursor-active'));
/* Free-flight cards: small pointer travel remains a real project click.
   Dragged cards have momentum, yaw, spring return and a click guard. */
const flying=new Map();let drag=null,blocked=null;
function paintFlight(el,q){el.style.setProperty('--throw-x',q.x.toFixed(1)+'px');el.style.setProperty('--throw-y',q.y.toFixed(1)+'px');el.style.setProperty('--throw-z',q.z.toFixed(1)+'px');el.style.setProperty('--throw-ry',q.ry.toFixed(1)+'deg');el.style.setProperty('--throw-rx',q.rx.toFixed(1)+'deg');el.style.setProperty('--throw-rz',q.rz.toFixed(1)+'deg')}
function clearFlight(el){el.classList.remove('v8-flying','v8-grabbed');for(const k of ['x','y','z','rx','ry','rz'])el.style.removeProperty('--throw-'+k);flying.delete(el)}
const impactTimes=new Map();
function collide(el,q,now) {
 if(Math.abs(q.x)+Math.abs(q.y)<20)return;
 const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 for(const other of document.querySelectorAll('.editorial-card.v7-in-range')){
  if(other===el||other===drag?.el)continue;
  const k=[el.dataset.project,other.dataset.project].sort().join('|');if(now-(impactTimes.get(k)||-1000)<320)continue;
  const t=other.getBoundingClientRect(),ox=t.left+t.width/2,oy=t.top+t.height/2,dx=ox-cx,dy=oy-cy;
  const overlapX=(r.width+t.width)*.43-Math.abs(dx),overlapY=(r.height+t.height)*.43-Math.abs(dy);
  if(overlapX<=0||overlapY<=0)continue;
  const nx=overlapX<overlapY?Math.sign(dx)||1:0,ny=overlapY<=overlapX?Math.sign(dy)||1:0;
  const approach=q.vx*nx+q.vy*ny;if(approach<.8)continue;
  impactTimes.set(k,now);const force=clamp(approach*.40+Math.min(overlapX,overlapY)*.06,2,19);
  const neighbor=flying.get(other)||{x:0,y:0,z:0,rx:0,ry:0,rz:0,vx:0,vy:0};neighbor.vx+=nx*force;neighbor.vy+=ny*force;neighbor.z=Math.min(42,neighbor.z+18);neighbor.release=neighbor.last=now;flying.set(other,neighbor);other.classList.add('v8-flying');
  if(drag?.el!==el){q.vx-=nx*force*.75;q.vy-=ny*force*.75}
  spark((cx+ox)*.5,(cy+oy)*.5,0,0,5)
 }
}
function flyTick(now){for(const [el,q] of [...flying]){if(still()||!el.isConnected){clearFlight(el);continue}
 if(drag?.el===el){if(drag.moved)collide(el,q,now);continue}
 const dt=clamp((now-(q.last||now-16))/16.67,.2,2.3);q.last=now;const time=now-q.release;
 const spring=time<320?.0015:.012,damp=time<320?.982:.90;
 q.vx=(q.vx-q.x*spring*dt)*Math.pow(damp,dt);q.vy=(q.vy-q.y*spring*dt)*Math.pow(damp,dt);q.x+=q.vx*dt;q.y+=q.vy*dt;
 // Cushion the viewport edges rather than let cards fly out of reach.
 const limX=W*.66,limY=H*.59;if(Math.abs(q.x)>limX){q.x=Math.sign(q.x)*limX;q.vx*=-.48}if(Math.abs(q.y)>limY){q.y=Math.sign(q.y)*limY;q.vy*=-.48}
 q.z=snap(q.z,0,.045*dt);q.ry=snap(q.ry,clamp(q.vx*.44,-13,13),.075*dt);q.rx=snap(q.rx,clamp(-q.vy*.38,-10,10),.075*dt);q.rz=snap(q.rz,clamp(q.vx*.18,-7,7),.075*dt);paintFlight(el,q);collide(el,q,now);
 if(time>800&&(Math.abs(q.x)+Math.abs(q.y)+Math.abs(q.vx)+Math.abs(q.vy)<1.3||time>6200))clearFlight(el)
 }}
document.addEventListener('dragstart',e=>{if(e.target.closest('.editorial-card'))e.preventDefault()});
document.addEventListener('pointerdown',e=>{const el=e.target.closest('.editorial-card');if(!el||e.button!==0||e.pointerType!=='mouse'||still())return;
 const q=flying.get(el)||{x:0,y:0,z:0,rx:0,ry:0,rz:0,vx:0,vy:0};drag={el,q,id:e.pointerId,sx:e.clientX,sy:e.clientY,ox:q.x,oy:q.y,lx:e.clientX,ly:e.clientY,t:performance.now(),moved:false};blocked=null;
});
document.addEventListener('pointermove',e=>{const d=drag;if(!d||e.pointerId!==d.id)return;const dx=e.clientX-d.sx,dy=e.clientY-d.sy;if(!d.moved&&Math.hypot(dx,dy)<12)return;
 if(!d.moved){d.moved=true;try{d.el.setPointerCapture(e.pointerId)}catch{};d.el.classList.add('v8-grabbed','v8-flying');flying.set(d.el,d.q)}
 e.preventDefault();let now=performance.now(),dt=Math.max(8,now-d.t),q=d.q;
 q.vx=lerp(q.vx,clamp((e.clientX-d.lx)*16.67/dt,-44,44),.40);q.vy=lerp(q.vy,clamp((e.clientY-d.ly)*16.67/dt,-44,44),.40);q.x=d.ox+dx;q.y=d.oy+dy;q.z=44;q.ry=clamp(q.vx*.6,-14,14);q.rx=clamp(-q.vy*.45,-10,10);q.rz=clamp(q.vx*.3,-6,6);d.lx=e.clientX;d.ly=e.clientY;d.t=now;paintFlight(d.el,q);schedule()
},{passive:false});
function release(e){const d=drag;if(!d||e.pointerId!==d.id)return;drag=null;if(!d.moved)return;const q=d.q;d.el.classList.remove('v8-grabbed');try{if(d.el.hasPointerCapture(e.pointerId))d.el.releasePointerCapture(e.pointerId)}catch{};blocked={el:d.el,until:performance.now()+450};if(performance.now()-d.t>100)q.vx=q.vy=0;q.release=q.last=performance.now();spark(e.clientX,e.clientY,q.vx,q.vy,12,true);schedule()}
document.addEventListener('pointerup',release);document.addEventListener('pointercancel',release);
document.addEventListener('click',e=>{if(blocked&&performance.now()<blocked.until&&e.target.closest('.editorial-card')===blocked.el){e.preventDefault();e.stopImmediatePropagation();blocked=null}},true);
function startVideo(){clearTimeout(videoTimer);clip.playbackRate=.93;clip.muted=true;clip.loop=true;clip.play().catch(()=>{});}
function logoIn(){let r=logoStage.getBoundingClientRect();return !home.hidden&&r.top<H*.90&&r.bottom>H*.22}
function handleVideo(){const active=logoIn();if(active&&!videoActive){videoActive=true;clip.currentTime=0;if(!still())videoTimer=setTimeout(()=>{if(logoIn())startVideo()},350)}else if(!active&&videoActive){videoActive=false;clearTimeout(videoTimer);clip.pause();}}
replay.onclick=()=>{clip.currentTime=0;startVideo()};
addEventListener('resize',resize,{passive:true});addEventListener('scroll',()=>{handleVideo();schedule()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clip.pause();clearTimeout(videoTimer);videoActive=false}else{then=0;handleVideo();schedule()}});
new MutationObserver(()=>{handleVideo();schedule()}).observe(root,{attributes:true,attributeFilter:['data-motion']});new MutationObserver(()=>{hover=null;hoverNode=null;layoutDirty=true;for(const el of flying.keys())clearFlight(el);handleVideo();schedule()}).observe(body,{attributes:true,attributeFilter:['data-page']});new MutationObserver(()=>{layoutDirty=true;schedule()}).observe(document.getElementById('selected'),{subtree:true,childList:true});if('ResizeObserver' in window){const ro=new ResizeObserver(()=>{layoutDirty=true;schedule()});for(const e of [home,hero,intro,work,document.getElementById('selected'),document.getElementById('aboutPage'),document.getElementById('backgroundPage')])if(e)ro.observe(e)}document.fonts?.ready.then(()=>{layoutDirty=true;schedule()});
resize();handleVideo();window.V12Motion={status:()=>({palette:palette(),particles:particles.length,tooltip:tipCard?.dataset.project||tipCard?.dataset.tipLabel||null,flying:flying.size,wind:Math.round(strength*100),cards:document.querySelectorAll('.editorial-card').length,video:{active:videoActive,paused:clip.paused,time:clip.currentTime,rate:clip.playbackRate},reduced:still()})}
})();
