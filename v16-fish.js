/* Crimson Waters — autonomous versions of the original WebGL koi.
   One shared overlay, no deformation of the portfolio underneath. */
(() => {
'use strict';
const body=document.body,home=document.getElementById('homePage'),sections=['cv','intro','work'].map(id=>document.getElementById(id));
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rand=(a,b)=>a+Math.random()*(b-a),T=window.THREE;
const reduced=()=>document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion:reduce)').matches;
let W=innerWidth,H=innerHeight,D=Math.min(devicePixelRatio||1,1.25),renderer,scene,camera,raf=0,last=0,active=null,bites=0,rings=[],activeFish=null,nextSpawn=0,wakeTimer=0;
const feed=document.createElement('canvas');feed.id='v10-feed';feed.setAttribute('aria-hidden','true');body.append(feed);const ctx=feed.getContext('2d');
let fishCanvas=null,fallback=null;
try{if(T&&window.A1Scenes?.makeFish){renderer=new T.WebGLRenderer({alpha:true,antialias:true,powerPreference:'low-power'});renderer.setClearColor(0x000000,0);renderer.outputColorSpace=T.SRGBColorSpace;fishCanvas=renderer.domElement;scene=new T.Scene();camera=new T.OrthographicCamera(-W/2,W/2,H/2,-H/2,.1,3000);camera.position.z=1200;
 scene.add(new T.AmbientLight(0xffb6b2,2.6));const l=new T.DirectionalLight(0xff6867,3.1);l.position.set(-70,110,300);scene.add(l);const white=new T.DirectionalLight(0xffeeee,1.4);white.position.set(120,-60,160);scene.add(white);
}}catch(e){renderer=null;scene=null}
if(!renderer){fishCanvas=document.createElement('canvas');fallback=fishCanvas.getContext('2d')}
fishCanvas.id='v10-fishes';fishCanvas.setAttribute('aria-hidden','true');body.append(fishCanvas);
const fish=Array.from({length:3},(_,i)=>{const obj=renderer?window.A1Scenes.makeFish(i):null;if(obj){scene.add(obj.group);obj.group.visible=false}return {i,obj,x:0,y:0,angle:0,phase:i*1.8,scale:0,food:null,wait:0}});
function resize(){W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,1.25);feed.width=Math.round(W*D);feed.height=Math.round(H*D);ctx?.setTransform(D,0,0,D,0,0);
 if(renderer){renderer.setPixelRatio(D);renderer.setSize(W,H,false);camera.left=-W/2;camera.right=W/2;camera.top=H/2;camera.bottom=-H/2;camera.updateProjectionMatrix()}
 else{fishCanvas.width=Math.round(W*D);fishCanvas.height=Math.round(H*D);fallback?.setTransform(D,0,0,D,0,0)}
 active=null;schedule()}
function zone(){if(home.hidden||reduced())return null;const y=H*.52;return sections.find(e=>{const r=e.getBoundingClientRect();return r.top<y&&r.bottom>y})||null}
function target(f,first=false){
 // Food starts near the body on first appearance. Later locations make koi
 // travel around and across typography, CV and project cards.
 const angle=first?f.angle+rand(-.28,.28):rand(-Math.PI,Math.PI),dist=first?rand(85,145):rand(W*.17,W*.40);
 f.food={x:clamp(f.x+Math.cos(angle)*dist,W*.09,W*.91),y:clamp(f.y+Math.sin(angle)*dist,H*.17,H*.86),born:performance.now()}
}
function hideFish(){for(const f of fish)if(f.obj)f.obj.group.visible=false;activeFish=null}
function reset(z){active=z;rings=[];hideFish();clearTimeout(wakeTimer);nextSpawn=performance.now()+rand(1100,3800)}
function spawnFish(now){const f=fish[Math.floor(Math.random()*fish.length)],left=Math.random()>.5;f.x=left?5:W-5;f.y=rand(H*.22,H*.80);f.angle=left?rand(-.22,.22):Math.PI+rand(-.22,.22);f.scale=Math.min(W<700?23:36,Math.max(18,H*.044))*rand(.86,1.04);f.wait=0;f.until=now+rand(10000,17000);f.exiting=false;target(f,true);
 if(f.obj){f.obj.group.visible=true;f.obj.group.scale.setScalar(f.scale)}activeFish=f;visible(true)}
function visible(on){fishCanvas.classList.toggle('on',on);feed.classList.toggle('on',on)}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function circle(x,y,r,alpha){ctx.strokeStyle='rgba(255,183,195,'+alpha+')';ctx.lineWidth=1.1;ctx.beginPath();ctx.ellipse(x,y,r,r*.85,0,0,6.283);ctx.stroke()}
function drawFallback(f,t){if(!fallback)return;const c=fallback;c.save();c.translate(f.x,f.y);c.rotate(f.angle);c.scale(f.scale,f.scale);const g=c.createLinearGradient(0,-.25,0,.22);g.addColorStop(0,'#ff7b83');g.addColorStop(.24,'#ac1d31');g.addColorStop(.7,'#3a0817');g.addColorStop(1,'#a52b44');c.fillStyle=g;c.shadowBlur=6;c.shadowColor='#f9435d66';c.beginPath();c.moveTo(-.8,0);c.bezierCurveTo(-.55,-.28,.28,-.31,.8,0);c.bezierCurveTo(.27,.25,-.53,.26,-.8,0);c.fill();c.shadowBlur=0;c.fillStyle='#6d1028';c.beginPath();c.moveTo(-.64,0);let wave=Math.sin(t*4+f.phase)*.12;c.bezierCurveTo(-1.0,-.33+wave,-1.55,-.42+wave,-1.67,-.29+wave);c.lineTo(-1.25,0);c.lineTo(-1.67,.35+wave);c.bezierCurveTo(-1.22,.44+wave,-.85,.1,-.64,0);c.fill();c.beginPath();c.moveTo(.18,.02);c.quadraticCurveTo(-.25,.57,-.59,.31);c.quadraticCurveTo(-.28,.04,.18,.02);c.fill();c.fillStyle='#f2b4b8';c.beginPath();c.arc(.52,-.07,.04,0,6.283);c.fill();c.restore()}
function tick(now){raf=0;if(document.hidden)return;const dt=Math.min(.045,Math.max(.008,(now-(last||now-16))/1000));last=now;
 const z=zone();if(!z){if(active){visible(false);active=null;hideFish();clearTimeout(wakeTimer);rings=[];ctx?.clearRect(0,0,W,H);fallback?.clearRect(0,0,W,H)}return}
 if(z!==active){reset(z);visible(false)}if(!activeFish){if(now>=nextSpawn)spawnFish(now);else{clearTimeout(wakeTimer);wakeTimer=setTimeout(schedule,Math.min(1600,Math.max(60,nextSpawn-now)));return}}if(!ctx){schedule();return}ctx.clearRect(0,0,W,H);fallback?.clearRect(0,0,W,H);
 const t=now/1000;
 for(const f of activeFish?[activeFish]:[]){if(now>f.until&&!f.exiting){f.exiting=true;f.exitDir=f.x<W*.5?-1:1;f.food=null}
 if(f.exiting){const a=f.exitDir>0?0:Math.PI,turn=Math.atan2(Math.sin(a-f.angle),Math.cos(a-f.angle));f.angle+=turn*Math.min(1,dt*3.6);f.x+=Math.cos(f.angle)*82*dt;f.y+=Math.sin(f.angle)*25*dt;if(f.x<-f.scale*2||f.x>W+f.scale*2){hideFish();visible(false);nextSpawn=now+rand(7000,15500);clearTimeout(wakeTimer);wakeTimer=setTimeout(schedule,Math.min(1600,nextSpawn-now));return}}
 else if(f.food){const dx=f.food.x-f.x,dy=f.food.y-f.y,dist=Math.hypot(dx,dy),desired=Math.atan2(dy,dx),diff=Math.atan2(Math.sin(desired-f.angle),Math.cos(desired-f.angle));f.angle+=diff*Math.min(1,dt*2.6);
 const v=(29+f.i*4)*(dist<65?1.23:1);f.x+=Math.cos(f.angle)*v*dt;f.y+=Math.sin(f.angle)*v*dt;
 const mouthX=f.x+Math.cos(f.angle)*f.scale*.79,mouthY=f.y+Math.sin(f.angle)*f.scale*.79;
 if(Math.hypot(f.food.x-mouthX,f.food.y-mouthY)<Math.max(8,f.scale*.28)||dist<9){rings.push({x:f.food.x,y:f.food.y,t:now});f.food=null;f.wait=now+rand(750,1600);bites++;window.CrimsonAudio?.bite()}
 else{const g=ctx.createRadialGradient(f.food.x,f.food.y,0,f.food.x,f.food.y,9);g.addColorStop(0,'#fff');g.addColorStop(.3,'#ffc1cd');g.addColorStop(1,'#ff315500');ctx.fillStyle=g;const r=5+Math.sin(t*3+f.phase)*1.3;ctx.globalAlpha=.65;ctx.beginPath();ctx.arc(f.food.x,f.food.y,r,0,6.283);ctx.fill();ctx.globalAlpha=1}
 }else{f.x+=Math.cos(f.angle)*17*dt;f.y+=Math.sin(f.angle)*17*dt;f.angle+=Math.sin(t+f.phase)*dt*.28;if(now>f.wait)target(f)}
 if(!f.exiting)f.x=clamp(f.x,8,W-8);f.y=clamp(f.y,36,H-36);
 if(f.obj){const g=f.obj.group;g.position.set(f.x-W/2,H/2-f.y,0);g.rotation.set(0,Math.sin(t*1.6+f.phase)*.12,-f.angle);f.obj.tail.rotation.y=Math.sin(t*5+f.phase)*.45;f.obj.tail.rotation.z=Math.sin(t*4.2+f.phase)*.16;f.obj.belly.rotation.x=.25+Math.sin(t*2+f.phase)*.16}
 else drawFallback(f,t)
 }
 rings=rings.filter(q=>now-q.t<1350);for(const q of rings){const f=(now-q.t)/1350;circle(q.x,q.y,5+f*62,(1-f)**1.5*.57);if(f>.09)circle(q.x,q.y,2+f*45,(1-f)**1.8*.25)}
 if(renderer)renderer.render(scene,camera);schedule()
}
document.addEventListener('visibilitychange',()=>{if(document.hidden){visible(false);active=null;hideFish();clearTimeout(wakeTimer)}else schedule()});addEventListener('resize',resize,{passive:true});addEventListener('scroll',schedule,{passive:true});new MutationObserver(schedule).observe(body,{attributes:true,attributeFilter:['data-page']});new MutationObserver(schedule).observe(document.documentElement,{attributes:true,attributeFilter:['data-motion']});
window.V16Fish={status:()=>({zone:active?.id||null,bites,rings:rings.length,render:renderer?'3D':'canvas',visibleCount:activeFish?1:0,nextSpawn,fish:activeFish?[{x:activeFish.x,y:activeFish.y,food:!!activeFish.food}]:[]})};
resize()
})();
