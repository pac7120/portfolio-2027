/* Original procedural motion graphics: shaded 3D ribbon mesh, orbital lens,
   faceted assemblies. One lightweight Canvas2D per visible prop, no WebGL context. */
(()=>{
"use strict";
const root=document.documentElement,TAU=Math.PI*2,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,ease=t=>{t=clamp(t,0,1);return t*t*(3-2*t)},reduced=()=>root.dataset.motion==="reduced"||matchMedia("(prefers-reduced-motion: reduce)").matches;
const designs=[
 ["#cv",[{type:"lens",x:91,y:"4%",w:"min(38vw,475px)",alpha:.64,z:1.2},{type:"prism",x:6,y:"72%",w:"min(23vw,280px)",alpha:.51,z:.65}]],
 ["#intro",[{type:"ribbon",x:2,y:"8%",w:"min(42vw,510px)",alpha:.59,z:1.45},{type:"lens",x:94,y:"61%",w:"min(29vw,345px)",alpha:.43,z:.82}]],
 ["#work",[{type:"prism",x:93,y:"50px",w:"min(31vw,365px)",alpha:.60,z:1.25},{type:"ribbon",x:1,y:"440px",w:"min(33vw,390px)",alpha:.43,z:.80},{type:"lens",x:99,y:"1240px",w:"min(30vw,345px)",alpha:.40,z:.65}]],
 [".about-body",[{type:"lens",x:98,y:"15%",w:"min(38vw,460px)",alpha:.55,z:1.16},{type:"prism",x:2,y:"64%",w:"min(25vw,290px)",alpha:.47,z:.65}]],
 ["#backgroundPage",[{type:"ribbon",x:97,y:"25px",w:"min(36vw,440px)",alpha:.48,z:1.1},{type:"prism",x:2,y:"53%",w:"min(24vw,290px)",alpha:.45,z:.75}]]
];
const fallback={lens:"orbital-lens.svg",ribbon:"crystal-ribbon.svg",prism:"prismatic-fragments.svg"};
const props=[];let raf=0,last=0,mx=0,my=0,px=0,py=0,frames=0;
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],sub=(a,b)=>a.map((x,i)=>x-b[i]),cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],norm=v=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)};
function rotate(p,ax,ay,az){const [x,y,z]=p,ca=Math.cos(ax),sa=Math.sin(ax),cb=Math.cos(ay),sb=Math.sin(ay),cc=Math.cos(az),sc=Math.sin(az);const yy=y*ca-z*sa,zz=y*sa+z*ca,xx=x*cb+zz*sb,zzz=-x*sb+zz*cb;return [xx*cc-yy*sc,xx*sc+yy*cc,zzz]}
function project(p,size){const f=4.8/(4.8-p[2]),s=size*.255;return [size*.5+p[0]*s*f,size*.5-p[1]*s*f,p[2]]}
function poly(c,pts,fill,stroke=null,width=.6){c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.closePath();c.fillStyle=fill;c.fill();if(stroke){c.strokeStyle=stroke;c.lineWidth=width;c.stroke()}}
function path(c,pts,color,width=1){if(!pts.length)return;c.beginPath();pts.forEach((p,i)=>i?c.lineTo(p[0],p[1]):c.moveTo(p[0],p[1]));c.strokeStyle=color;c.lineWidth=width;c.stroke()}
function lit(n,z,t){let d=clamp(dot(norm(n),norm([-.46,.8,1.05]))*.5+.5,0,1),spec=Math.pow(clamp(dot(norm(n),norm([-.18,.7,1])),0,1),12);let r=Math.round(38+d*170+spec*40),g=Math.round(4+d*40+spec*160),b=Math.round(19+d*51+spec*160);return "rgba("+r+","+g+","+b+","+(clamp(.71+z*.07,.60,.96)).toFixed(2)+")"}
function glint(c,x,y,s,a=.7){const gr=c.createRadialGradient(x,y,0,x,y,s*4);gr.addColorStop(0,"rgba(255,246,249,"+a+")");gr.addColorStop(.25,"rgba(255,112,151,"+(a*.38)+")");gr.addColorStop(1,"#ff658500");c.fillStyle=gr;c.beginPath();c.arc(x,y,s*4,0,TAU);c.fill();c.strokeStyle="rgba(255,239,242,"+(a*.65)+")";c.lineWidth=.65;c.beginPath();c.moveTo(x-s*2,y);c.lineTo(x+s*2,y);c.moveTo(x,y-s*2);c.lineTo(x,y+s*2);c.stroke()}
function ribbon(c,S,t,rx,ry,entry,seed){const N=92,quads=[],edgesA=[],edgesB=[],twist=t*.50+seed,open=mix(.60,1.0,entry),yaw=t*.27+rx*.36,tilt=.50+Math.sin(t*.42)*.32+ry*.25;
 function vertex(i,side){const q=i/N*TAU,fold=Math.sin(3*q+t*.78)*.10,rad=1.25+.13*Math.sin(3*q+t*.60),curl=q*.5+twist;const p=[Math.cos(q)*rad*open+side*.25*Math.cos(curl)*Math.cos(q),Math.sin(q)*.86*open+side*.25*Math.cos(curl)*Math.sin(q),.38*Math.sin(2*q+t*.62)+side*.29*Math.sin(curl)+fold];return rotate(p,tilt,yaw,.25+Math.sin(t*.23)*.16)}
 for(let i=0;i<=N;i++){edgesA.push(vertex(i,-1));edgesB.push(vertex(i,1))}
 for(let i=0;i<N;i++){const v=[edgesA[i],edgesA[i+1],edgesB[i+1],edgesB[i]],z=v.reduce((n,p)=>n+p[2],0)/4;let n=cross(sub(v[1],v[0]),sub(v[3],v[0]));if(n[2]<0)n=n.map(x=>-x);quads.push({v,z,n})}
 quads.sort((a,b)=>a.z-b.z);for(const q of quads){const pts=q.v.map(p=>project(p,S));const fill=lit(q.n,q.z,t);poly(c,pts,fill,fill,.48)}
 for(const edge of [edgesA,edgesB]){for(let i=0;i<N;i++){const a=edge[i],b=edge[i+1];if(a[2]>.01&&b[2]>.01)path(c,[project(a,S),project(b,S)],"rgba(255,221,232,.50)",.65)}}
 const filament=[];for(let i=0;i<=100;i++){const a=i/100*TAU;filament.push(rotate([Math.cos(a)*1.54,Math.sin(a)*1.02,.22*Math.sin(3*a+t*.9)],tilt*.69,yaw*.80,.24))}for(let i=0;i<100;i++)if(filament[i][2]>.05)path(c,[project(filament[i],S),project(filament[i+1],S)],"rgba(255,167,204,.40)",.7);
 for(let i=0;i<2;i++){const ix=Math.floor(((t*.45+i*.49+seed*.05)%1+1)%1*N),p=edgesB[ix];if(p[2]>.08){const q=project(p,S);glint(c,q[0],q[1],S*.014,.70)}}
}
function lens(c,S,t,rx,ry,entry,seed){const yaw=t*.24+rx*.40,tilt=.38+ry*.27,center=[S*.5,S*.5],R=S*.235*mix(.72,1,entry),all=[];
 for(let j=0;j<3;j++){const points=[];for(let i=0;i<=96;i++){const a=i/96*TAU,rr=1.45+j*.11,p=rotate([Math.cos(a)*rr,Math.sin(a)*rr,0],tilt+j*.88,yaw+j*.50,t*.10+j*.45);points.push(p)}for(let i=0;i<96;i++)all.push({a:points[i],b:points[i+1],z:(points[i][2]+points[i+1][2])*.5,j});}
 function orbit(zfront){for(const o of all){if((o.z>=0)!==zfront)continue;const a=project(o.a,S),b=project(o.b,S),light=.20+.43*clamp(o.z*.5+.5,0,1);path(c,[a,b],o.j===1?"rgba(255,205,221,"+light+")":"rgba(255,92,140,"+light+")",o.j===0?2.2:1.0)}}
 orbit(false);const g=c.createRadialGradient(center[0]-R*.43,center[1]-R*.43,R*.02,center[0],center[1],R);g.addColorStop(0,"#fff5f8c8");g.addColorStop(.16,"#ff8eafb4");g.addColorStop(.37,"#e8297988");g.addColorStop(.67,"#5e0b3467");g.addColorStop(.86,"#1e0515bc");g.addColorStop(1,"#ff99c5b8");c.fillStyle=g;c.beginPath();c.arc(...center,R,0,TAU);c.fill();c.strokeStyle="#ffd6e8d0";c.lineWidth=1.4;c.stroke();c.beginPath();c.arc(center[0],center[1],R*1.045,0,TAU);c.strokeStyle="#ffabc655";c.lineWidth=.85;c.stroke();
 c.beginPath();c.ellipse(center[0]-R*.10,center[1]-R*.13,R*.82,R*.77,-.33,3.45,5.38);c.strokeStyle="#ffe1ef70";c.lineWidth=2.1;c.stroke();orbit(true);
 for(let j=0;j<3;j++){let a=t*(.75+j*.16)+seed+j*2.1,p=rotate([Math.cos(a)*(1.45+j*.11),Math.sin(a)*(1.45+j*.11),0],tilt+j*.88,yaw+j*.50,t*.10+j*.45);if(p[2]>-.12){p=project(p,S);glint(c,p[0],p[1],S*.012,.85)}}
}
// A cut crystal is an open faceted jewel, not a cube. Three radial rings and
// two points give a crown, polished belt and long taper; each facet reflects light.
function crystalGeometry(sides,stretch=1){const v=[],f=[];for(let ring=0;ring<3;ring++){const radius=[.33,.66,.22][ring],y=[.65,.05,-.60][ring]*stretch;for(let i=0;i<sides;i++){const a=i/sides*TAU+(ring===1?0:Math.PI/sides);v.push([Math.cos(a)*radius,y,Math.sin(a)*radius])}}
 const top=v.length;v.push([0,.83*stretch,0]);const bottom=v.length;v.push([0,-.83*stretch,0]);
 for(let i=0;i<sides;i++){const j=(i+1)%sides;f.push([top,i,j]);f.push([i,sides+i,sides+j]);f.push([i,sides+j,j]);f.push([sides+i,2*sides+i,sides+j]);f.push([sides+j,2*sides+i,2*sides+j]);f.push([2*sides+i,bottom,2*sides+j])}
 return {v,f}}
const crystals=[crystalGeometry(6,1.10),crystalGeometry(5,.91),crystalGeometry(4,1.22),crystalGeometry(6,.78)];
function prisms(c,S,t,rx,ry,entry,seed){let polys=[];const phase=(Math.sin(t*.67+seed)+1)*.5,scatter=mix(.54,1.15,ease(phase)),centers=[[-.56,.40,0],[.62,-.25,.18],[-.35,-.74,-.24],[.73,.65,-.40]];
 for(let j=0;j<4;j++){const scale=[1.02,.72,.43,.34][j],d=centers[j],translation=d.map(x=>x*scatter*entry),yaw=t*(.32+j*.06)+j*.83+rx*.44,ax=.42+t*.18+ry*.25+j*.43,g=crystals[j];
 const v=g.v.map(p=>{const a=rotate(p.map(x=>x*scale),ax,yaw,j*.40+t*.13);return a.map((x,k)=>x+translation[k])});
 for(const ids of g.f){const q=ids.map(i=>v[i]),z=q.reduce((a,p)=>a+p[2],0)/q.length,n=cross(sub(q[1],q[0]),sub(q[2],q[0]));polys.push({q,z,n})}}
 polys.sort((a,b)=>a.z-b.z);for(const a of polys){const pts=a.q.map(p=>project(p,S)),normal=norm(a.n),d=clamp(dot(normal,norm([-.65,.65,1]))*.5+.5,0,1),ref=Math.pow(clamp(dot(normal,norm([.10,.79,1])),0,1),6);
 const g=c.createLinearGradient(pts[0][0],pts[0][1],pts[1][0]+1,pts[1][1]+1);g.addColorStop(0,"rgba(255,205,226,"+(.10+ref*.42)+")");g.addColorStop(.28,"rgba(225,76,131,"+(.17+d*.35)+")");g.addColorStop(1,"rgba(65,9,39,"+(.26+d*.28)+")");
 poly(c,pts,g,"rgba(255,195,222,"+(.18+d*.43)+")",.75);}
 if(phase>.54){const q=project([.55*scatter,.38,.9],S);glint(c,q[0],q[1],S*.024,(phase-.54)*1.55)}
}
function mount(){for(const [sel,list] of designs){const section=document.querySelector(sel);if(!section)continue;section.classList.add("v14-decorated");const host=document.createElement("div");host.className="v14-layer-root v15-stage";host.setAttribute("aria-hidden","true");
 for(const [i,d] of list.entries()){const el=document.createElement("div");el.className="v14-object v15-prop v15-"+d.type;el.style.setProperty("--ox",d.x+"%");el.style.setProperty("--oy",d.y);el.style.setProperty("--ow",d.w);el.style.setProperty("--oa",String(d.alpha));el.style.setProperty("--od",String(d.z));const img=document.createElement("img");img.alt="";img.src="assets/v14/"+fallback[d.type];img.className="v15-fallback";img.loading="lazy";const canvas=document.createElement("canvas");canvas.setAttribute("aria-hidden","true");canvas.className="v15-canvas";const c=canvas.getContext("2d");el.append(img,canvas);host.append(el);props.push({el,canvas,c,img,d,seed:i*.87+props.length*.51,live:false,size:0})}section.prepend(host)}}
function schedule(){if(!raf&&!document.hidden)raf=requestAnimationFrame(tick)}
function tick(now){raf=0;if(document.hidden)return;const still=reduced(),interval=last?now-last:40;if(interval<31&&!still){raf=requestAnimationFrame(tick);return}last=now;px+=(mx-px)*.10;py+=(my-py)*.10;let running=false;
 for(const p of props){if(!p.live||!p.el.getClientRects().length)continue;const r=p.el.getBoundingClientRect(),H=innerHeight;if(r.bottom<-80||r.top>H+80)continue;const e=ease((H-r.top)/(H*.53)),par=clamp((H*.5-r.top)/H,-1.2,1.3);
 p.el.style.setProperty("--dx",still?"0px":(px*p.d.z*14+par*p.d.z*10).toFixed(1)+"px");p.el.style.setProperty("--dy",still?"0px":(py*p.d.z*11+par*p.d.z*28).toFixed(1)+"px");p.el.style.setProperty("--dr",still?"0deg":(par*p.d.z*5+px*2).toFixed(1)+"deg");p.el.style.setProperty("--v15-enter",String(mix(.4,1,e)));
 if(!p.c||still){p.el.classList.remove("v15-rendered");continue}
 let S=Math.min(430,Math.max(160,Math.round(r.width*Math.min(devicePixelRatio||1,1.1))));if(Math.abs(S-p.size)>10||!p.size){p.canvas.width=p.canvas.height=S;p.size=S}S=p.size;p.c.clearRect(0,0,S,S);const t=now*.001+p.seed;
 if(p.d.type==="ribbon")ribbon(p.c,S,t,px,py,e,p.seed);else if(p.d.type==="lens")lens(p.c,S,t,px,py,e,p.seed);else prisms(p.c,S,t,px,py,e,p.seed);
 p.el.classList.add("v15-rendered");running=true;frames++}
 if(running&&!still)schedule()
}
mount();if("IntersectionObserver"in window){const io=new IntersectionObserver(entries=>{for(const e of entries){const p=props.find(x=>x.el===e.target);if(p)p.live=e.isIntersecting}schedule()},{rootMargin:"100px 0px 100px 0px"});props.forEach(p=>io.observe(p.el))}
else props.forEach(p=>p.live=true);
document.addEventListener("pointermove",e=>{if(e.pointerType!=="mouse")return;mx=(e.clientX/innerWidth-.5)*2;my=(e.clientY/innerHeight-.5)*2;schedule()},{passive:true});addEventListener("scroll",schedule,{passive:true});addEventListener("resize",schedule,{passive:true});document.addEventListener("visibilitychange",()=>{if(!document.hidden)schedule()});new MutationObserver(schedule).observe(root,{attributes:true,attributeFilter:["data-motion"]});
schedule();window.V15Effects={status:()=>({objects:props.length,visible:props.filter(p=>p.live).length,frames,types:[...new Set(props.map(x=>x.d.type))]})};
})();
