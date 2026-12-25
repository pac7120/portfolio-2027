/* V5 original procedural WebGL scenes. No A4 code. */
(() => {
const T=window.THREE;if(!T){document.querySelector('#home')?.classList.add('v5-fallback');return}
const scenes=[];let raf=0,px=0,py=0,visible=!document.hidden;
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),lerp=(a,b,t)=>a+(b-a)*t;
const reduced=()=>document.documentElement.dataset.motion==='reduced'||matchMedia('(prefers-reduced-motion: reduce)').matches;
function mat(color,roughness=.62,metalness=.03){return new T.MeshStandardMaterial({color,roughness,metalness,side:T.DoubleSide})}
function mesh(g,m,x=0,y=0,z=0){let o=new T.Mesh(g,m);o.position.set(x,y,z);return o}
function fin(points,m){const s=new T.Shape();points.forEach((p,i)=>i?s.lineTo(...p):s.moveTo(...p));s.closePath();return mesh(new T.ExtrudeGeometry(s,{depth:.025,bevelEnabled:false,curveSegments:12}),m)}
function fish(i){
 const group=new T.Group(),bodyMat=mat(i%2?0x460510:0x260309,.83),finMat=mat(0x390511,.86);
 const profile=[[-.83,.025],[-.62,.10],[-.35,.20],[0,.245],[.28,.21],[.54,.145],[.72,.06],[.79,0]].map(p=>new T.Vector2(p[1],p[0]));
 const body=mesh(new T.LatheGeometry(profile,40),bodyMat);body.rotation.z=-Math.PI/2;body.scale.set(1,1,.47);group.add(body);
 const tail=new T.Group();tail.position.x=-.68;
 const shape=new T.Shape();shape.moveTo(0,.025);shape.bezierCurveTo(-.34,.14,-.88,.50,-1.18,.34);shape.bezierCurveTo(-1.0,.12,-.76,.02,-.58,0);shape.bezierCurveTo(-.80,-.10,-1.02,-.36,-1.20,-.46);shape.bezierCurveTo(-.70,-.47,-.25,-.13,0,-.025);shape.closePath();
 const f=mesh(new T.ExtrudeGeometry(shape,{depth:.018,bevelEnabled:false,curveSegments:20}),finMat);tail.add(f);group.add(tail);
 const dorsal=new T.Shape();dorsal.moveTo(-.52,.10);dorsal.bezierCurveTo(-.68,.34,-.18,.45,.30,.18);dorsal.lineTo(.12,.09);dorsal.closePath();group.add(mesh(new T.ExtrudeGeometry(dorsal,{depth:.015,bevelEnabled:false}),finMat));
 const bellyShape=new T.Shape();bellyShape.moveTo(.35,-.04);bellyShape.bezierCurveTo(.06,-.15,-.42,-.63,-.66,-.39);bellyShape.bezierCurveTo(-.32,-.22,-.14,-.05,.35,-.04);const belly=mesh(new T.ExtrudeGeometry(bellyShape,{depth:.012,bevelEnabled:false}),finMat);belly.rotation.x=.25;group.add(belly);
 group.add(mesh(new T.SphereGeometry(.025,10,8),mat(0x741015),.53,.055,.11));
 return {group,tail,belly,phase:i*1.54}
}
function waters(s){
 s.add(new T.AmbientLight(0xd14446,1.4));let light=new T.DirectionalLight(0xff624c,1.1);light.position.set(4,5,8);s.add(light);
 const fishes=Array.from({length:5},(_,i)=>fish(i));fishes.forEach(f=>s.add(f.group));
 return {fishes}
}
function paper(s){
 s.background=new T.Color(0xc9ad8f);s.fog=new T.Fog(0xc9ad8f,16,32);
 s.add(new T.AmbientLight(0xffe8ce,1.6));let l=new T.DirectionalLight(0xffe7c0,2.4);l.position.set(-5,9,8);s.add(l);
 const cream=mat(0xf9e5bd),rust=mat(0xa24636),brown=mat(0x5c312c),blue=mat(0x26586a);
 const floor=mesh(new T.PlaneGeometry(60,60),mat(0xbba386),0,-2,-5);floor.rotation.x=-Math.PI/2;s.add(floor);
 const pieces=new T.Group();s.add(pieces);
 for(let i=0;i<16;i++){let a=i*.34,box=mesh(new T.BoxGeometry(2.4,.065,3.1),[cream,cream,rust,brown,blue][i%5],-.65+Math.cos(a)*2.5,-.8+i*.18,Math.sin(a)*1.7);box.rotation.set(.10*Math.sin(a),a,.14*Math.cos(a));pieces.add(box)}
 for(let i=0;i<5;i++){let r=mesh(new T.TorusGeometry(.9+i*.10,.05,9,54,Math.PI*1.65),i%2?rust:cream,3.4,.1+i*.4,-2.4+i*.12);r.rotation.set(.1,.25,.6+i*.3);pieces.add(r)}
 const ring=mesh(new T.TorusGeometry(1.8,.14,14,72),blue,-3.4,.4,-2.2);ring.rotation.set(.3,.8,.2);pieces.add(ring);return {pieces}
}
function ocean(s){
 s.background=null;s.fog=new T.Fog(0xe4070b,13,30);
 s.add(new T.AmbientLight(0xffe5e5,.55));let l=new T.DirectionalLight(0xff455b,3.4);l.position.set(-5,7,5);s.add(l);let rim=new T.PointLight(0xfff7f2,12,20,1.7);rim.position.set(3,2,4);s.add(rim);
 const shell=new T.Group();s.add(shell);const teal=mat(0xcb172e,.24,.66),darker=mat(0x400613,.28,.48),white=mat(0xffede9,.32,.35);
 for(let i=0;i<9;i++){
  const path=new T.CatmullRomCurve3(Array.from({length:31},(_,j)=>{let t=j/30,a=t*Math.PI*1.6+i*.38;return new T.Vector3(Math.cos(a)*(1.2+t*1.95),t*4-2+Math.sin(a*2)*.22,Math.sin(a)*(1.0+t*1.55));}));
  shell.add(mesh(new T.TubeGeometry(path,68,.065,10,false),i%3?teal:white));
 }
 for(let i=0;i<13;i++){const a=i*2.4,p=mesh(new T.IcosahedronGeometry(.13+(i%3)*.08,1),i%2?white:darker,Math.cos(a)*(2.1+(i%3)*.75),Math.sin(a*1.3)*1.9,Math.sin(a)*2.8);shell.add(p)}
 const orb=mesh(new T.SphereGeometry(.75,36,24),mat(0x8c1025,.17,.67),0,.12,0);shell.add(orb);
 return {shell,rim}
}
function makeScene(host){
 if(!host||scenes.some(o=>o.host===host))return;
 const mode=host.dataset.mode;
 if(!['waters','paper','ocean'].includes(mode))return;
 let renderer;try{renderer=new T.WebGLRenderer({alpha:mode!=='paper',antialias:true,powerPreference:'high-performance'})}catch(e){host.classList.add('fallback');if(mode==='waters')document.querySelector('#home')?.classList.add('v5-fallback');return}
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.setClearColor(0x000000,mode==='paper'?1:0);
 renderer.domElement.setAttribute('aria-hidden','true');host.append(renderer.domElement);
 const s=new T.Scene(),camera=new T.PerspectiveCamera(44,1,.1,70),object=mode==='waters'?waters(s):mode==='paper'?paper(s):ocean(s);
 const o={host,mode,renderer,s,camera,object,active:false,first:true,x:0,y:0};scenes.push(o);
 const resize=()=>{let w=host.clientWidth,h=host.clientHeight;if(w<2||h<2)return;renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();o.first=true;schedule()};
 o.ro=new ResizeObserver(resize);o.ro.observe(host);resize();
 o.io=new IntersectionObserver(e=>{o.active=!!e[0].isIntersecting;if(o.active)schedule()},{rootMargin:'80px'});o.io.observe(host);return o
}
function dispose(o){o.io?.disconnect();o.ro?.disconnect();o.s.traverse(n=>{n.geometry?.dispose();if(n.material){(Array.isArray(n.material)?n.material:[n.material]).forEach(m=>m.dispose())}});o.renderer.dispose()}
function schedule(){if(!raf&&visible)raf=requestAnimationFrame(tick)}
function tick(ms){raf=0;if(!visible)return;const still=reduced(),t=still?0:ms*.001;let run=false;
 for(let i=scenes.length-1;i>=0;i--){let o=scenes[i];if(!o.host.isConnected){dispose(o);scenes.splice(i,1);continue}if(!o.active&&!o.first)continue;let r=o.host.getBoundingClientRect();if(r.height<2||r.width<2)continue;const c=o.camera;const p=still?0:clamp((innerHeight*.6-r.top)/(innerHeight*.6+r.height),0,1);o.x=lerp(o.x,still?0:px,.035);o.y=lerp(o.y,still?0:py,.035);
 if(o.mode==='waters'){
  const track=document.querySelector('#home'),hp=still?0:clamp(-track.getBoundingClientRect().top/(track.offsetHeight-innerHeight||1),0,1);
  c.position.set(o.x*.12,o.y*.08,10-hp*1.65);c.lookAt(0,0,0);
  const w=4.0*c.aspect;
  o.object.fishes.forEach((f,j)=>{const ph=f.phase+t*(.14+j*.014),mobile=c.aspect<.8;const cx=mobile?.1:w*.45,cy=mobile?-1.2:.10;
    let x=cx+Math.cos(ph)*(mobile?1.24:w*.35),y=cy+Math.sin(ph*1.17+j)*1.85,z=Math.sin(ph)*1.4-j*.15;
    const wx=o.x*w,wy=-o.y*4,dx=x-wx,dy=y-wy,dist=Math.sqrt(dx*dx+dy*dy),push=Math.max(0,1-dist/2.1); x+=o.x*(.08+j*.012)+dx*push*.12;y-=o.y*.08;y+=dy*push*.12+hp*(j%2?2:-1.6);z+=push*.16;
    const g=f.group,dir=-Math.sin(ph);
    g.position.set(x,y,z);g.rotation.set(.12*Math.sin(ph*1.5),dir<0?Math.PI-.24:.24,.18*Math.cos(ph*1.2)*(dir<0?-1:1));
    const k=[.55,.36,.38,.28,.25][j]*(mobile?.8:1);g.scale.setScalar(k);
    f.tail.rotation.y=Math.sin(t*2.9+j)*.47;f.belly.rotation.x=.22+Math.sin(t*3+j)*.22;
  })
 }else{
  const d=c.aspect<.8?12:10.5;let y=o.mode==='paper'?2.2:1.1;
  c.position.set((o.x*.75)+(p-.4)*2.6,y+o.y*.35-p*.9,d-p*2.1);c.lookAt(0,0,0);
  if(o.object.pieces){o.object.pieces.rotation.y=(p-.4)*.36+(still?0:Math.sin(t*.28)*.08)}
  if(o.object.shell){o.object.shell.rotation.y=(p-.4)*.8+(still?0:t*.12);o.object.shell.rotation.x=(p-.4)*.30;if(o.object.rim){o.object.rim.position.set(2.6+o.x*2.9,2.1-o.y*2.0,4.6-p);o.object.rim.intensity=12+Math.abs(o.x)*8}}
 }
 o.renderer.render(o.s,c);o.first=false;if(o.active&&!still)run=true;
 }if(run)schedule()
}
document.addEventListener('pointermove',e=>{px=(e.clientX/innerWidth-.5)*2;py=(e.clientY/innerHeight-.5)*2;schedule()},{passive:true});
addEventListener('resize',schedule,{passive:true});addEventListener('scroll',schedule,{passive:true});document.addEventListener('visibilitychange',()=>{visible=!document.hidden;if(visible)schedule()});
window.A1Scenes={makeFish:fish,add:makeScene,refresh:()=>{scenes.forEach(o=>o.first=true);schedule()},count:()=>scenes.length};
requestAnimationFrame(()=>{document.querySelectorAll('.scene-canvas').forEach(makeScene);schedule()})
})();
