// ABC Adventure World, versi web Sunny Village (A–D). Dunia 3D: world.js, teks dan huruf: data.js
import * as T from 'three';
import {Sky} from 'three/addons/objects/Sky.js';
import * as W from './world.js';
import {THEMES,NPC,build} from './worlds.js';
import {WORDS,MSW,LINES,UI,WORLDS,STROKES,ICONS} from './data.js';
const $=i=>document.getElementById(i),META=W.META,clamp=T.MathUtils.clamp,lerp=T.MathUtils.lerp;
const ic=n=>`<svg class="i" viewBox="0 0 48 48" aria-hidden="true">${ICONS[n]}</svg>`;

/* ---------- Simpanan ---------- */
const DEF={v:1,char:'Alex',lang:1,letters:'',stars:[],chests:[],mini:[],acc:'',world:0,cur:0,time:0,mus:.5,sfx:.8,voc:1};
let P={...DEF};try{const s=JSON.parse(localStorage.getItem('abc-adventure')||'null');if(s&&s.v==1)P={...DEF,...s}}catch{}
{const h=self.claude?.hot?.data;if(h?.v==1)P={...DEF,...h}}self.claude?.hot?.snapshot?.(()=>P);
const save=()=>{try{localStorage.setItem('abc-adventure',JSON.stringify(P))}catch{}};
const total=()=>P.stars.length+P.letters.length*3+P.chests.length*5+P.mini.length*2+P.world*10;
const t=k=>UI[k][P.lang],line=k=>LINES[k][P.lang],LS=()=>META.missions.map(m=>m.l),inW=()=>LS().filter(l=>P.letters.includes(l)),cur=()=>LS().find(l=>!P.letters.includes(l)),nodeOf=l=>P.lang?MSW[l][2]:META.missions.find(m=>m.l==l).node,wd=l=>P.lang?MSW[l]:WORDS[l],tid=i=>P.cur?P.cur+'_'+i:i,doneW=()=>P.world>P.cur;
P.cur=Math.max(0,Math.min(5,P.cur|0,P.world|0));

/* ---------- Bunyi (Web Audio: Safari iOS mengabaikan audio.volume) ---------- */
const AU={},BUF={};try{for(const a of await(await fetch('audio.json')).json())AU[a.n]=a.d}catch{}
let AC,GN={},vq=[],va=null,vt=0;
function audioOn(){if(!AC){const C=self.AudioContext||self.webkitAudioContext;if(!C)return;AC=new C();try{navigator.audioSession.type='playback'}catch{}for(const k of['mus','amb','sfx','voc']){GN[k]=AC.createGain();GN[k].connect(AC.destination)}{const c=AC.createDynamicsCompressor();GN.voc.disconnect();GN.voc.connect(c).connect(AC.destination)}for(const n in AU)if(/^(ms|en|letter)_/.test(n))buf(n).catch(()=>{});vol();loop('music_village','mus');loop('ambient_village','amb')}if(AC.state!='running')AC.resume?.()}
const buf=n=>BUF[n]??=new Promise((ok,no)=>{if(!AU[n])return no();const b=atob(AU[n]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);AC.decodeAudioData(u.buffer,ok,no)});
async function start(n,k,lp=false){try{const b=await buf(n),s=AC.createBufferSource();s.buffer=b;s.loop=lp;s.connect(GN[k]);s.start();return s}catch{return null}}
const loop=(n,k)=>start(n,k,true);
function sfx(n){if(AC&&P.sfx)start('sfx_'+n,'sfx')}
function vol(){if(!AC)return;GN.mus.gain.value=P.mus*.4;GN.amb.gain.value=P.sfx*.3;GN.sfx.gain.value=P.sfx*.8;GN.voc.gain.value=P.voc*1.05}
// Suara: fail rakaman melalui Web Audio sahaja. speechSynthesis iOS kerap senyap apabila Web Audio aktif.
// item: [bahasa, teks, nama fail]. Muzik diperlahankan semasa bercakap.
const duck=on=>{if(AC)GN.mus.gain.setTargetAtTime(P.mus*(on?.1:.4),AC.currentTime,.12)};
function speak(items){vt++;if(va){va.onended=null;try{va.stop()}catch{}va=null}vq=P.voc?[...items]:[];if(vq.length&&AC)nextV(vt);else duck(false)}
async function nextV(id){if(id!=vt)return;const q=vq.shift();if(!q){duck(false);return}duck(true);const s=await start(q[2],'voc');if(id!=vt){try{s?.stop()}catch{}return}va=s;if(s)s.onended=()=>setTimeout(()=>nextV(id),220);else nextV(id)}
const LG=['en','ms'],say=k=>{speak([[LG[P.lang],line(k),LG[P.lang]+'_'+k]])};
const sayLetter=l=>speak([['en',l,'letter_'+l],[LG[P.lang],wd(l)[0],LG[P.lang]+'_word_'+l]]);

/* ---------- Pentas ---------- */
const R=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance'});let PR=Math.min(devicePixelRatio||1,2);
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=.74;
const S=new T.Scene(),cam=new T.PerspectiveCamera(48,1,.1,6000);S.fog=new T.FogExp2(0xc3d8e4,.0042);
const T0={name:'village',sun:[.5,.62,.6],sunC:0xffeccb,sunI:4,fog:0xc3d8e4,fogD:.0042,exp:.74,ray:2.1,turb:3,hemi:0,cliff:0xd8c3a4,sea:0x1d5f73,part:0xffe9a0};
const SD=new T.Vector3(),sky=new Sky();sky.scale.setScalar(5000);sky.material.uniforms.mieCoefficient.value=.003;sky.material.uniforms.mieDirectionalG.value=.8;S.add(sky);const hemi=new T.HemisphereLight(0xf2f6ff,0x8a8f70,0);S.add(hemi);
const haze=new T.Mesh(new T.SphereGeometry(4200,32,24),new T.ShaderMaterial({side:T.BackSide,transparent:true,depthWrite:false,uniforms:{c:{value:new T.Color()},k:{value:.3}},vertexShader:'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 c;uniform float k;varying vec3 d;void main(){gl_FragColor=vec4(c,1.-smoothstep(0.,k,normalize(d).y));\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}'}));haze.renderOrder=-1;S.add(haze);
const sun=new T.DirectionalLight(0xffeccb,4);sun.castShadow=true;sun.shadow.mapSize.setScalar(2048);Object.assign(sun.shadow.camera,{left:-17,right:17,top:17,bottom:-17,near:1,far:90});sun.shadow.bias=-.0005;sun.shadow.normalBias=.03;S.add(sun,sun.target);
const pmg=new T.PMREMGenerator(R);let envRT;
function setTheme(t){SD.set(...t.sun).normalize();const u=sky.material.uniforms;u.turbidity.value=t.turb;u.rayleigh.value=t.ray;u.sunPosition.value.copy(SD);sky.position.set(0,0,0);const e=new T.Scene();e.add(sky);envRT?.dispose();envRT=pmg.fromScene(e,0,.1,9000);S.environment=envRT.texture;S.environmentIntensity=.52;S.add(sky);
 S.fog.color.set(t.fog);S.fog.density=t.fogD;haze.material.uniforms.c.value.set(t.fog);haze.material.uniforms.k.value={forest:.75,candy:.6,dino:.5}[t.name]||.22;sun.color.set(t.sunC);sun.intensity=t.sunI;hemi.intensity=t.hemi;R.toneMappingExposure=t.exp;W.MATS.Cliff.color.set(t.cliff);seaM.color.set(t.sea);dustM.color.set(t.part)}
let tp=0;const texReady=W.loadTextures(Math.min(8,R.capabilities.getMaxAnisotropy()),v=>{tp=Math.max(tp,v);const l=$('lb');if(l)l.style.width=Math.round(tp*100)+'%'},['terrain']);
const TL=new T.TextureLoader(),terr={};const terrain=i=>terr[i]??=TL.loadAsync('tex/terrain'+(i||'')+'.jpg').then(t=>{t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t});
// angin pada rumput dan daun
const wind={value:0};for(const[n,k]of[['Blade',0],['BladeF',0],['BladeD',0],['Frond',1],['Leaves',1],['LeavesIn',1],['LeavesWarm',1],['LeavesWarmIn',1]]){const m=W.MATS[n];m.onBeforeCompile=q=>{q.uniforms.uT=wind;q.vertexShader='uniform float uT;\n'+q.vertexShader.replace('#include <begin_vertex>',k?`#include <begin_vertex>
float w=sin(uT*1.5+position.x*.5+position.z*.4)+.5*sin(uT*3.7+position.x*2.+position.y*2.);transformed.x+=w*.035;transformed.z+=w*.02;`:`#include <begin_vertex>
float w=sin(uT*1.9+position.x*.45+position.z*.5)+.4*sin(uT*4.3+position.x*2.);transformed.x+=w*.07*uv.y*uv.y;transformed.z+=w*.03*uv.y*uv.y;`);
 // daun yang terlalu dekat dengan kamera hilang supaya pemain sentiasa nampak
 if(k)q.fragmentShader=q.fragmentShader.replace('#include <alphatest_fragment>','#include <alphatest_fragment>\nfloat cd=length(vViewPosition);if(cd<7.&&fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5453)>smoothstep(5.,7.,cd))discard;')}}
const pondM=W.MATS.PondWater,seaM=new T.MeshStandardMaterial({color:0x1d5f73,roughness:.16});texReady.then(()=>{const n=pondM.normalMap.clone();n.repeat.set(150,150);n.needsUpdate=true;seaM.normalMap=n;seaM.normalScale.setScalar(.5);seaM.needsUpdate=true});
const sea=new T.Mesh(new T.CircleGeometry(3000,64),seaM);sea.rotation.x=-Math.PI/2;sea.position.y=-17;S.add(sea);
const dustG=new T.BufferGeometry(),dustM=new T.PointsMaterial({size:.13,transparent:true,opacity:.75,depthWrite:false});{const a=new Float32Array(270);for(let i=0;i<270;i++)a[i]=Math.random();dustG.setAttribute('position',new T.BufferAttribute(a,3));dustG.userData.o=a.slice()}{const c=document.createElement('canvas');c.width=c.height=32;const x=c.getContext('2d'),g=x.createRadialGradient(16,16,0,16,16,16);g.addColorStop(0,'#fff');g.addColorStop(.4,'#fffc');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,32,32);dustM.map=new T.CanvasTexture(c);dustM.size=.16}const dust=new T.Points(dustG,dustM);dust.frustumCulled=false;S.add(dust);
const bibi=W.bake(W.bibi());S.add(bibi);bibi.scale.setScalar(1.15);
const kids={Alex:W.bake(W.kid('Alex')),Lily:W.bake(W.kid('Lily'))};for(const k in kids)S.add(kids[k]);
const marker=W.bake(W.OBJ.Marker());S.add(marker);marker.visible=false;
/* Keadaan dunia semasa; diisi oleh load() */
let world,planks=[],br=0,grassG=[],grounds=[],prof,bun,things=[],stars=[],obs=[],rp,rb,bow,LW=-1;
const N=n=>world.getObjectByName(n);
const at=(o,x,z,r=0)=>{W.bake(o);o.position.set(x,W.height(x,z),z);o.rotation.y=r;world.add(o);return o};
async function load(i){if(world){S.remove(world);world.traverse(o=>{if(o.isMesh&&o.geometry.type=='BufferGeometry')o.geometry.dispose()})}P.cur=LW=i;save();
 const [tex]=await Promise.all([terrain(i),texReady]);world=build(i);S.add(world);W.MATS.Terrain.map=tex;W.MATS.Terrain.needsUpdate=true;setTheme(THEMES[i]||T0);
 br=0;planks=META.bridge?[...Array(META.bridge.n)].map((_,k)=>{const p=N('Plank'+String(k).padStart(2,'0'));p.userData={y:p.position.y};return p}):[];if(META.bridge)W.bake(N('Bridge'));bow=i==5?N('Rainbow'):null;
 grassG=N('Grass').children;for(const g of grassG)g.geometry.computeBoundingSphere();grounds=[N('TerrainMain'),N('TerrainForest')].filter(Boolean);
 prof=at(W.professor(),...META.professor,.1);bun=at(i?NPC[THEMES[i].npc]():W.bunny(),...META.bunny,.5);rp=rig(prof);rb=rig(bun);
 things=META.missions.map((m,k)=>{const o=at(W.OBJ[nodeOf(m.l)](),...m.pos,i?Math.atan2(-m.pos[0],-m.pos[1]):[.5,0,.6,2.6][k]);if(m.l=='A')o.position.y+=.58;o.userData={k:'obj',l:m.l,x:m.pos[0],z:m.pos[1],y:o.position.y,r:2.5,ry:o.rotation.y,s:({Elephant:1.35,Fish:1.35,Grapes:1.2,Nest:1.4,Rainbow:1.35,Star:1.7,Toffee:1.5,Xylophone:1.25,Lobster:1.25,Whale:1.3,Ayam:1.35,Cawan:1.4,Durian:1.4,Feri:1.4,Harimau:1.15,Jagung:1.25,Lobak:1.25,Mahkota:1.5,Nanas:1.2,Van:1.35,Wau:1.3})[nodeOf(m.l)]||1.1};return o});
 META.chests.forEach((c,k)=>{const o=at(W.OBJ.Chest(),...c,i?Math.atan2(-c[0],-c[1]):k?.4:1.4);o.userData={k:'chest',i:tid(k),x:c[0],z:c[1],r:2.300};things.push(o)});
 prof.userData={k:'prof',x:prof.position.x,z:prof.position.z,r:2.6};bun.userData={k:'bun',x:bun.position.x,z:bun.position.z,r:2.6};things.push(prof,bun);
 stars=META.stars.map((q,k)=>{const o=at(W.OBJ.Star(),...q);o.position.y+=.85;o.userData={i:tid(k),n:k};o.visible=!P.stars.includes(tid(k));return o});
 obs=[...META.obstacles,...things.map(o=>[o.userData.x,o.userData.z,.55])];if(!cur()){br=1}G.x=META.spawn[0];G.z=META.spawn[1];G.y=W.height(G.x,G.z);G.path=[];G.face=Math.PI;G.yaw=0;G.near=null;G.focus=null;G.cut=0;G.snap=1;G.idle=0;grid();G.grid=br>=1}
async function travel(i,then){G.mode='card';U.innerHTML=`<section class="veil" style="background:#1c84cf"><div class="logo"><small>${WORLDS[i][0]}</small></div><p style="color:#fff;font-size:22px">${WORLDS[i][1]} · ${t('loading')}…</p></section>`;await new Promise(q=>setTimeout(q,60));await load(i);step(.016);R.compile(S,cam);then()}

/* ---------- Laluan: grid A* ---------- */
const GS=.6,X0=-31,Z0=-62,GW=104,GH=156,solid=new Uint8Array(GW*GH);
const onBr=(x,z)=>META.bridge&&br>=1&&Math.abs(x)<1&&z<META.bridge.z0+1&&z>META.bridge.z1-1;
function grid(){for(let j=0;j<GH;j++)for(let i=0;i<GW;i++){const x=X0+i*GS,z=Z0+j*GS;solid[j*GW+i]=onBr(x,z)?0:!W.land(x,z)||obs.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+.28)?1:0}}
const gi=(x,z)=>[clamp(Math.round((x-X0)/GS),0,GW-1),clamp(Math.round((z-Z0)/GS),0,GH-1)];
function near(x,z){const[a,b]=gi(x,z);let best=null,bd=1e9;for(let r=0;r<14&&(best==null||r<3);r++)for(let j=-r;j<=r;j++)for(let i=-r;i<=r;i++){const u=a+i,v=b+j;if(u<0||v<0||u>=GW||v>=GH||solid[v*GW+u])continue;const d=Math.hypot(X0+u*GS-x,Z0+v*GS-z);if(d<bd){bd=d;best=v*GW+u}}return best}
const clear=(ax,az,bx,bz)=>{const d=Math.hypot(bx-ax,bz-az),n=Math.ceil(d/.2);for(let i=1;i<=n;i++){const[a,b]=gi(ax+(bx-ax)*i/n,az+(bz-az)*i/n);if(solid[b*GW+a])return false}return true};
function route(ax,az,bx,bz){const s=near(ax,az),e=near(bx,bz);if(s==null||e==null)return[];const g=new Float32Array(GW*GH).fill(1e9),from=new Int32Array(GW*GH).fill(-1),ex=e%GW,ez=e/GW|0,h=q=>Math.hypot(q%GW-ex,(q/GW|0)-ez),open=[[h(s),s]];g[s]=0;let last=s,ld=h(s);
 while(open.length){let m=0;for(let i=1;i<open.length;i++)if(open[i][0]<open[m][0])m=i;const q=open[m][1];open[m]=open[open.length-1];open.pop();if(h(q)<ld){ld=h(q);last=q}if(q==e)break;const a=q%GW,b=q/GW|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const u=a+i,v=b+j,k=v*GW+u;if((!i&&!j)||u<0||v<0||u>=GW||v>=GH||solid[k]||(i&&j&&(solid[b*GW+u]||solid[v*GW+a])))continue;const c=g[q]+(i&&j?1.414:1);if(c<g[k]-1e-4){g[k]=c;from[k]=q;open.push([c+h(k),k])}}}
 const p=[];for(let q=last;q>=0;q=from[q])p.unshift([X0+q%GW*GS,Z0+(q/GW|0)*GS]);const o=[];let cx=ax,cz=az,i=0;while(i<p.length){let j=p.length-1;while(j>i&&!clear(cx,cz,...p[j]))j--;o.push(p[j]);[cx,cz]=p[j];i=j+1}return o}
const floor=(x,z)=>{const b=META.bridge;if(!b)return W.height(x,z);if(z<b.z0+.6&&z>b.z1-.6&&Math.abs(x)<1.4&&br>=1)return Math.max(W.land(x,z)?W.height(x,z):-9,W.deckY((b.z0-z)/(b.z0-b.z1)));return z<-38?.22:W.height(x,z)};

/* ---------- Pemain, kamera, animasi ---------- */
const G={mode:'menu',x:META.spawn[0],z:META.spawn[1],y:0,face:Math.PI,path:[],want:null,sp:0,ph:0,t:0,yaw:0,dist:8.400,pit:.55,focus:null,cheer:0,idle:0,cut:0,near:null,vol:0};
const rig=o=>({b:o.getObjectByName('Body'),h:o.getObjectByName('Head'),al:o.getObjectByName('ArmL'),ar:o.getObjectByName('ArmR'),ll:o.getObjectByName('LegL'),lr:o.getObjectByName('LegR'),fl:o.getObjectByName('ForeL'),fr:o.getObjectByName('ForeR'),kl:o.getObjectByName('KneeL'),kr:o.getObjectByName('KneeR')});
const rk={Alex:rig(kids.Alex),Lily:rig(kids.Lily)},ri=rig(bibi);
function pose(r,sp,ph,cheer,tm){const k=Math.min(1,sp/3.4),s=Math.sin(ph)*k,c=Math.cos(ph)*k,br=Math.sin(tm*1.8)*.02;r.ll.rotation.x=-s*.62;r.lr.rotation.x=s*.62;r.kl.rotation.x=Math.max(0,-c)*1.05+k*.12;r.kr.rotation.x=Math.max(0,c)*1.05+k*.12;r.al.rotation.x=s*.6;r.ar.rotation.x=-s*.6;r.fl.rotation.x=-.18-k*.75-Math.max(0,-s)*.35;r.fr.rotation.x=-.18-k*.75-Math.max(0,s)*.35;r.al.rotation.z=-.12-br;r.ar.rotation.z=.12+br;r.b.position.y=Math.abs(Math.cos(ph))*.035*k;r.b.rotation.x=k*.09;r.b.rotation.y=s*.09;r.b.scale.y=1+br*.12;r.h.rotation.z=Math.sin(tm*1.1)*.03;r.h.rotation.y=(1-k)*Math.sin(tm*.6)*.16-s*.07;
 if(cheer>0){r.b.position.y+=Math.abs(Math.sin(cheer*6))*.26;r.al.rotation.z=-2.55+Math.sin(cheer*12)*.2;r.ar.rotation.z=2.55-Math.sin(cheer*12)*.2;r.al.rotation.x=r.ar.rotation.x=0;r.fl.rotation.x=r.fr.rotation.x=-.25}}
const V=new T.Vector3(),L=new T.Vector3(0,1,0),cp=new T.Vector3(0,9,28);
function look(){for(const k in kids){const o=kids[k];o.getObjectByName('Acc_Cap').visible=P.acc=='cap';o.getObjectByName('Acc_Crown').visible=P.acc=='crown';o.getObjectByName('Acc_Glasses').visible=P.acc=='glasses'}}
function step(dt){G.t+=dt;wind.value=G.t;if(pondM.normalMap)pondM.normalMap.offset.set(G.t*.018,G.t*.011);if(seaM.normalMap)seaM.normalMap.offset.set(G.t*.012,G.t*.02);for(const g of grassG){const c=g.geometry.boundingSphere.center;g.visible=Math.hypot(c.x-cam.position.x,c.z-cam.position.z)<(PR<1.1?27:38)}const pick=G.mode=='pick',menu=G.mode=='menu';
 for(const k in kids)kids[k].visible=menu||pick||k==P.char;
 if(menu||pick){['Alex','Lily'].forEach((k,i)=>{const o=kids[k];o.position.set(i?1.05:-1.05,W.height(i?1.05:-1.05,15.5),15.5);o.rotation.y=(i?-.2:.2)+(pick&&P.char==k?Math.sin(G.t*1.5)*.5:0);pose(rk[k],0,0,pick&&P.char==k?(G.t%2.4<.8?G.t%2.4:0):0,G.t+i)})}
 else{let sp=0;if(G.mode=='play'&&G.path.length){const[tx,tz]=G.path[0],dx=tx-G.x,dz=tz-G.z,d=Math.hypot(dx,dz),v=G.path.length>1||d>3?4.6:3.200;if(d<v*dt+.05){G.x=tx;G.z=tz;G.path.shift();if(!G.path.length)arrive()}else{G.x+=dx/d*v*dt;G.z+=dz/d*v*dt;let df=Math.atan2(dx,dz)-G.face;df=Math.atan2(Math.sin(df),Math.cos(df));G.face+=df*Math.min(1,dt*10)}sp=v}
  G.sp=lerp(G.sp,sp,Math.min(1,dt*9));G.ph+=G.sp*dt*2.350;G.y=lerp(G.y,floor(G.x,G.z),Math.min(1,dt*14));G.cheer=Math.max(0,G.cheer-dt);const o=kids[P.char];o.position.set(G.x,G.y,G.z);o.rotation.y=G.face;pose(rk[P.char],G.sp,G.ph,G.cheer,G.t)}
 marker.visible=G.path.length>0&&G.mode=='play';if(marker.visible){const[a,b]=G.path[G.path.length-1];marker.position.set(a,floor(a,b),b);marker.scale.setScalar(1+Math.sin(G.t*7)*.13)}
 // NPC dan Bibi
 rp.al.rotation.z=-.1-Math.max(0,Math.sin(G.t*2))*.5;rp.ar.rotation.z=.1;rp.b.rotation.z=Math.sin(G.t*1.4)*.03;if(!P.cur||['Fox','DinoKid','Ginger'].includes(bun.name))rb.ar.rotation.z=1.900+Math.sin(G.t*7)*.4;rb.b.position.y=Math.abs(Math.sin(G.t*2.500))*(P.cur==5||P.cur==2?.04:.12);
 ri.al.rotation.z=Math.sin(G.t*20)*.5;ri.ar.rotation.z=-Math.sin(G.t*20)*.5;
 const c=cur(),tg=G.mode=='play'&&G.idle>9?(c?things.find(o=>o.userData.l==c).userData:doneW()?null:{x:0,z:META.portal[1]}):null;
 let bx=menu||pick?0:G.x+Math.cos(G.yaw)*1.1,bz=menu||pick?14.8:G.z-Math.sin(G.yaw)*1.1;if(tg){const d=Math.hypot(tg.x-G.x,tg.z-G.z)||1,q=Math.min(d,2.7+Math.sin(G.t*4)*.6);bx=G.x+(tg.x-G.x)/d*q;bz=G.z+(tg.z-G.z)/d*q}
 if(G.focus){const u=G.focus.userData;bx=G.x+(G.x-u.x)*.55;bz=G.z+(G.z-u.z)*.55}
 bibi.position.lerp(V.set(bx,(menu||pick?W.height(0,15):G.y)+1.900+Math.sin(G.t*2.4)*.13,bz),Math.min(1,dt*4));bibi.rotation.y=Math.atan2(cam.position.x-bibi.position.x,cam.position.z-bibi.position.z);
 for(const s of stars)if(s.visible){s.rotation.y=G.t*2+s.userData.n;if(G.mode=='play'&&Math.hypot(s.position.x-G.x,s.position.z-G.z)<1.1){s.visible=false;P.stars.push(s.userData.i);save();sfx('star');hud()}}
 things.forEach((o,i)=>{const u=o.userData;if(u.k=='obj'){const got=P.letters.includes(u.l),f=G.focus==o;o.position.y=lerp(o.position.y,f?floor(u.x,u.z)+1.15:u.y+(got?0:Math.abs(Math.sin(G.t*2.2+i))*.14),Math.min(1,dt*5));{const q=f?Math.atan2(G.x-u.x,G.z-u.z)+1.2+Math.sin(G.t*1.3)*.65:u.ry,e=q-o.rotation.y;o.rotation.y+=Math.atan2(Math.sin(e),Math.cos(e))*Math.min(1,dt*5)}o.scale.setScalar(lerp(o.scale.x,u.s*(f?1.1:1),dt*4))}
  if(u.k=='chest'){const l=o.getObjectByName('Lid');l.rotation.x=lerp(l.rotation.x,P.chests.includes(u.i)?-1.7:0,Math.min(1,dt*5))}});
 // jambatan
 if(!cur()&&br<1&&G.mode!='card')br=Math.min(1,br+dt/3.200);if(bow){bow.visible=br>0;bow.scale.y=Math.max(.01,1-(1-br)**3)}planks.forEach((p,i)=>{const a=clamp(br*(planks.length+4)/4-i/4,0,1),e=1-(1-a)**3;p.visible=a>0;p.position.y=p.userData.y+(1-e)*6;if(a>0&&!p.userData.on){p.userData.on=1;if(G.mode!='menu')sfx('plank')}});
 if(br>=1&&!G.grid){G.grid=1;grid()}
 if(G.cut>0){G.cut-=dt;if(G.cut<=0){G.mode='play';hud();say(META.bridge?'bridge':'castle')}}
 // dekat dengan sesuatu
 if(G.mode=='play'){G.idle+=dt;P.time+=dt;const n=things.filter(o=>o.userData.k!='chest'||!P.chests.includes(o.userData.i)).map(o=>[Math.hypot(o.userData.x-G.x,o.userData.z-G.z),o]).filter(a=>a[0]<a[1].userData.r).sort((a,b)=>a[0]-b[0])[0]?.[1]||null;if(n!=G.near){G.near=n;hud()}if(!doneW()&&!cur()&&br>=1&&G.z<META.portal[1]+3.200&&Math.abs(G.x)<4)worldDone()}
 // kamera
 const wide=cam.aspect<1;let k=3.5;
 if(menu){V.set(Math.sin(G.t*.1)*3,3.300,wide?25.5:22.300);L.lerp(cp.set(0,wide?3.300:1.700,8),Math.min(1,dt*3))}
 else if(pick){V.set(0,2.200,wide?23.500:20.800);L.lerp(cp.set(0,wide?.6:.9,15),Math.min(1,dt*3))}
 else if(G.cut>0){if(bow)V.set(0,7,19);else V.set(9,8,-20);L.lerp(bow?cp.set(0,8,-22):cp.set(0,1,-35),Math.min(1,dt*3));k=2}
 else if(G.focus){const u=G.focus.userData,a=Math.atan2(G.x-u.x,G.z-u.z)+1.2,D=wide?5.400:4.500;V.set(u.x+Math.sin(a)*D,floor(u.x,u.z)+2.300,u.z+Math.cos(a)*D);const sx=wide?0:1.150;L.lerp(cp.set(u.x+Math.cos(a)*sx,floor(u.x,u.z)+(wide?.35:1.5),u.z-Math.sin(a)*sx),Math.min(1,dt*4))}
 else{const D=G.dist*(wide?1.150:1);V.set(G.x+Math.sin(G.yaw)*Math.cos(G.pit)*D,G.y+1+Math.sin(G.pit)*D,G.z+Math.cos(G.yaw)*Math.cos(G.pit)*D);L.lerp(cp.set(G.x,G.y+1.1,G.z),Math.min(1,dt*7));k=6}
 G.snap?cam.position.copy(V):cam.position.lerp(V,1-Math.exp(-dt*k));if(G.snap){L.copy(cp);G.snap=0}cam.lookAt(L);
 sun.target.position.set(Math.round(L.x),0,Math.round(L.z));sun.position.copy(sun.target.position).addScaledVector(SD,45);sky.position.copy(cam.position);haze.position.copy(cam.position);{const o=dustG.userData.o,p=dustG.attributes.position;for(let i=0;i<90;i++){p.setXYZ(i,L.x+((o[i*3]*30+G.t*.25)%30)-15,G.y+.3+((o[i*3+1]*6+Math.sin(G.t*.7+i)*.4+6)%6),L.z+o[i*3+2]*30-15+Math.sin(G.t*.4+i)*.8)}p.needsUpdate=true}}

/* ---------- Kawalan sentuh ---------- */
const ray=new T.Raycaster(),ptr=new Map();let moved=0,pinch=0;
function go(x,z,want=null){G.want=want;G.path=route(G.x,G.z,x,z);G.idle=0;if(want&&Math.hypot(want.userData.x-G.x,want.userData.z-G.z)<want.userData.r-.4){G.path=[];arrive()}}
function arrive(){const w=G.want;G.want=null;if(w){G.face=Math.atan2(w.userData.x-G.x,w.userData.z-G.z);G.near=w;hud()}}
function tap(px,py){const h=new T.Vector2(px/innerWidth*2-1,1-py/innerHeight*2);let best=null,bd=Math.max(46,innerHeight*.07);for(const o of things){V.set(o.userData.x,o.position.y+.6,o.userData.z).project(cam);if(V.z>1)continue;const d=Math.hypot((V.x+1)/2*innerWidth-px,(1-V.y)/2*innerHeight-py);if(d<bd){bd=d;best=o}}
 sfx('tap');if(best){if(G.near==best)return act();return go(best.userData.x,best.userData.z,best)}ray.setFromCamera(h,cam);const p=ray.intersectObjects([...grounds,...(br>=1?planks:[])],true)[0]?.point;if(p)go(p.x,p.z)}
const C=$('c');C.addEventListener('pointerdown',e=>{if(G.mode!='play')return;try{C.setPointerCapture(e.pointerId)}catch{}ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size==1)moved=0;else moved=99;pinch=0});
C.addEventListener('pointermove',e=>{const p=ptr.get(e.pointerId);if(!p)return;const dx=e.clientX-p[0],dy=e.clientY-p[1];moved+=Math.hypot(dx,dy);if(ptr.size==1&&moved>14){G.yaw-=dx*.006;G.pit=clamp(G.pit+dy*.004,.25,1.1)}ptr.set(e.pointerId,[e.clientX,e.clientY]);if(ptr.size==2){const[a,b]=[...ptr.values()],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pinch)G.dist=clamp(G.dist*pinch/d,4.5,15);pinch=d}});
C.addEventListener('pointerup',e=>{if(ptr.delete(e.pointerId)&&!ptr.size&&moved<=14&&G.mode=='play')tap(e.clientX,e.clientY)});C.addEventListener('pointercancel',e=>ptr.delete(e.pointerId));
C.addEventListener('wheel',e=>{G.dist=clamp(G.dist*(1+e.deltaY*.001),4.5,15)},{passive:true});

/* ---------- Skrin ---------- */
const U=$('ui');let done=null;
function show(html,on={},cls=''){U.innerHTML=html?`<section class="${cls}">${html}</section>`:'';for(const b of U.querySelectorAll('[data-a]'))b.onclick=()=>{sfx('tap');const[a,...r]=b.dataset.a.split(':');(on[a]||nav[a])(...r)}}
const btn=(a,i,txt='',c='')=>`<button class="${c}${txt?'':' rd'}" data-a="${a}" aria-label="${txt||a}">${ic(i)}${txt?` <span>${txt}</span>`:''}</button>`;
const head=(h,a='menu')=>`<div class="top"><h2>${h}</h2>${btn(a,'close')}</div>`;
let capT;function caption(s){const c=$('cap');if(!c)return;c.textContent=s;c.hidden=false;clearTimeout(capT);capT=setTimeout(()=>{if($('cap'))$('cap').hidden=true},5200)}
function hud(cap){if(G.mode!='play')return;const c=cur(),n=G.near?.userData,k=n&&{obj:'touch',chest:'open',prof:'talk',bun:'talk'}[n.k];
 U.innerHTML=`<div id="hud"><button class="rd" id="tl" aria-label="${t('map')}">${ic('map')}</button><button class="rd" id="tr" aria-label="Menu">${ic('pause')}</button><div id="obj">${c?`<img src="img/${nodeOf(c)}.png" alt="">`:ic('star')}<span>${c?line('brief_'+c):doneW()?t('keep'):line(META.bridge?'bridge':'castle')}</span></div><div id="bag">${LS().map(l=>`<b class="${P.letters.includes(l)?'on':''}">${l}</b>`).join('')}</div><div id="st">${ic('star')}${total()}</div>${k?`<button class="sun" id="act">${ic('hand')} ${t(k)}</button>`:''}<div id="cap" role="status" hidden></div></div>`;
 $('tl').onclick=()=>{sfx('tap');pause();nav.map()};$('tr').onclick=()=>{sfx('tap');pause();nav.menu()};$('obj').onclick=()=>c&&say('brief_'+c);if(k)$('act').onclick=act;if(cap)caption(cap)}
function pause(){G.mode='card';G.path=[]}
function play(cap){G.mode='play';G.focus=null;G.idle=0;hud(cap)}
function act(){const o=G.near;if(!o)return;const u=o.userData;sfx('tap');G.path=[];G.face=Math.atan2(u.x-G.x,u.z-G.z);
 if(u.k=='obj')discover(o);else if(u.k=='chest'){P.chests.push(u.i);save();sfx('chest');G.cheer=1.200;G.near=null;hud(line('chest'));say('chest')}else if(u.k=='bun')match();else inW().length?trace(inW().pop()):(say('hello'),caption(line('hello')))}
function discover(o){const l=o.userData.l,got=P.letters.includes(l);G.mode='card';G.focus=o;const w=wd(l);show(`<div class="disc"><div class="L">${l}${l.toLowerCase()}</div><div class="W">${w[0].toUpperCase()}<small style="font-size:.62em;font-weight:600">${P.lang?'English':'BM'}: ${w[1].toLowerCase()}</small></div><div class="row">${btn('hear','sound',t('listen'))}${btn('take',got?'check':'bag',got?t('keep'):t('collect'),'sun')}</div></div>`,{hear:()=>sayLetter(l),take(){if(got)return play();P.letters+=l;save();sfx('win');G.focus=null;G.cheer=2.200;complete(l)}},'side');sayLetter(l)}
function complete(l){const n=cur();say('great');show(`<div class="disc"><div class="L">${l}</div><div class="W">${line('great')}</div><div class="row">${ic('star').repeat(3)}</div>${btn('go','play',t('next'),'sun big')}</div>`,{go(){if(n)brief(n);else if(br>=1)play();else{show('');G.mode='cut';G.cut=5}}},'side')}
function brief(l){G.mode='card';show(`<div class="panel" style="max-width:520px;justify-items:center;text-align:center"><div class="row"><img src="img/Professor.png" alt="Professor ABC" width="120" height="120"><img src="img/${nodeOf(l)}.png" alt="" width="120" height="120"></div><h2>${t('mission')} ${l}</h2><p style="font-size:20px">${line('brief_'+l)}</p><div class="row">${btn('hear','sound')}${btn('go','play',t('start'),'sun big')}</div></div>`,{hear:()=>say('brief_'+l),go:()=>play(line('tap'))},'veil');say('brief_'+l)}
function worldDone(){const i=P.cur;P.world=Math.max(P.world,i+1);save();G.mode='card';G.path=[];G.cheer=6;sfx('win');if(i==5){say('final');return cert()}
 const k=i?'done_'+i:'world';say(k);show(`<div class="disc" style="max-width:460px"><h2>${WORLDS[i][0]}</h2><img src="img/Star.png" width="100" height="100" alt=""><div class="W" style="font-size:22px">${line(k)}</div>${btn('go','play',t('go')+' '+WORLDS[i+1][0],'sun')}${btn('stay','map',t('keep'))}</div>`,{go:()=>enter(i+1),stay:()=>play()},'side')}
function enter(i){travel(i,()=>{G.on=1;const c=cur();c?brief(c):play()})}
function cert(){const d=new Date().toLocaleDateString(P.lang?'ms-MY':'en-GB',{day:'numeric',month:'long',year:'numeric'});show(`<div class="panel" style="max-width:600px;text-align:center;justify-items:center;gap:6px;padding:12px 20px;border:8px double #cf8a00"><h2 style="font-size:30px">${t('cert')}</h2><div class="row"><img src="img/Star.png" width="70" height="70" alt=""><img src="img/${P.char}.png" width="96" height="96" alt="${P.char}"><img src="img/Star.png" width="70" height="70" alt=""></div><h2 style="color:var(--coral);font-size:32px">${P.char}</h2><p style="font-size:20px">${t('certby')}</p><p style="font-weight:800;letter-spacing:.12em;word-break:break-all">ABCDEFGHIJKLM NOPQRSTUVWXYZ</p><p>${d} · ${ic('star')} ${total()}</p>${btn('go','play',t('keep'),'sun')}</div>`,{go:()=>play()},'veil')}
function gate(fn){const a=6+Math.random()*4|0,b=6+Math.random()*4|0,r=a*b,o=[r,r+a,r-b,r+3].sort(()=>Math.random()-.5);show(`<div class="panel" style="max-width:440px">${head(t('parents'))}<p>${t('gate')} ${a} × ${b}?</p><div class="row">${o.map(v=>`<button data-a="a:${v}">${v}</button>`).join('')}</div></div>`,{a:v=>v==r?fn():nav.menu()},'veil')}
const RANGE=[...'ABCD|EFGH|IJKL|MNOP|QRST|UVWXYZ'.split('|')].map(x=>[...x]);
const nav={
 menu(){const inG=G.on;G.mode=inG?'card':'menu';show(`<div class="logo"><b><span>A</span><span>B</span><span>C</span></b><small>Adventure World</small></div>${btn('play','play',t('play'),'sun big')}<div class="row">${btn('pick','face',t('explorer'))}${btn('abc','bag',t('letters'))}${btn('rew','gift',t('rewards'))}${btn('set','gear',t('settings'))}${btn('par','parent',t('parents'))}</div>`,{},(inG?'veil ':'')+'main')},
 play(){audioOn();if(!G.on){nav.map()}else play()},
 pick(){const was=G.on;G.mode='pick';const d=()=>show(`<div class="row" style="margin-top:auto">${['Alex','Lily'].map(k=>`<button data-a="s:${k}" class="${P.char==k?'on':''}" style="font-size:24px;min-width:130px">${k}</button>`).join('')}</div>${btn('ok','check',t('choose'),'sun big')}`,{s(k){P.char=k;save();d()},ok(){if(was)G.snap=1;nav.menu()}});d()},
 map(){if(!G.on)G.mode='menu';show(`<div class="panel">${head(t('map'))}<div class="worlds">${WORLDS.map((w,i)=>{const ls=RANGE[i],n=ls.filter(l=>P.letters.includes(l)).length,ok=i<=P.world;return`<button class="w" data-a="go:${i}" style="background:${w[2]};${G.on&&i==P.cur?'outline:4px solid #133c5e':''}" ${ok?'':'disabled'}><b>${w[0]}</b><span class="row" style="justify-content:space-between">${w[1]} ${ok?`${n} / ${ls.length}`:''}${!ok?ic('lock'):i<P.world?ic('star'):''}</span></button>`}).join('')}</div></div>`,{go(q){const i=+q;audioOn();if(G.on&&i==P.cur)return play();const f=()=>{G.on=1;G.snap=1;const c=cur();if(!P.letters){G.mode='card';show(`<div class="disc" style="max-width:420px"><img src="img/Professor.png" width="130" height="130" alt="Professor ABC"><div class="W" style="font-size:22px">${line('intro')}</div>${btn('go','play',t('next'),'sun big')}</div>`,{go:()=>brief('A')},'side');say('intro')}else if(c)brief(c);else play()};i==LW?f():travel(i,f)}},'veil')},
 abc(){show(`<div class="panel">${head(t('letters')+` ${P.letters.length} / 26`)}<div class="az">${Object.keys(WORDS).map(l=>`<button ${P.letters.includes(l)?`class="on" data-a="l:${l}"`:'disabled'}>${l}</button>`).join('')}</div><p id="ld" style="min-height:1.4em;text-align:center;font-size:22px"></p></div>`,{l(l){sayLetter(l);$('ld').textContent=`${l}${l.toLowerCase()}: ${wd(l)[0]} · ${wd(l)[1]}`}},'veil')},
 rew(){const s=total(),A=[['','worn',0],['cap','cap',8],['crown','crown',20],['glasses','glasses',45]];show(`<div class="panel">${head(t('rewards'))}<div class="row" style="font-size:30px;font-weight:800">${ic('star')} ${s}</div><div class="row">${A.map(([k,n,c])=>`<button data-a="w:${k}" class="${P.acc==k?'on':''}" ${s<c?'disabled style="opacity:.5"':''}>${t(n)}${s<c?` ${ic('lock')} ${c}`:''}</button>`).join('')}</div><div class="row">${WORLDS.map((w,i)=>`<span style="background:${i<P.world?w[2]:'#e4dbc0'};color:${i<P.world?'#fff':'#a99b76'};border-radius:14px;padding:6px 12px;display:inline-flex;gap:6px;align-items:center">${ic(i<P.world?'star':'lock')}${w[0]}</span>`).join('')}</div>${P.world>5?btn('ct','star',t('cert'),'sun'):`<p style="text-align:center">${t('need')}</p>`}</div>`,{w(k){P.acc=k||'';save();look();nav.rew()},ct:()=>cert()},'veil')},
 set(){show(`<div class="panel" style="max-width:520px">${head(t('settings'))}<div class="row">${['English','Bahasa Melayu'].map((n,i)=>`<button data-a="g:${i}" class="${P.lang==i?'on':''}">${n}</button>`).join('')}</div>${[['mus','music'],['sfx','sfx'],['voc','voice']].map(([k,n])=>`<label class="s">${t(n)}<input type="range" id="r-${k}" min="0" max="1" step=".1" value="${P[k]}"></label>`).join('')}<button data-a="rs">${t('reset')}</button></div>`,{async g(i){if(P.lang==+i)return;P.lang=+i;document.documentElement.lang=LG[P.lang];save();const on=G.on;await load(P.cur);G.on=on;nav.set()},rs:()=>gate(()=>show(`<div class="panel" style="max-width:420px"><h2>${t('sure')}</h2><div class="row"><button data-a="y">${t('yes')}</button><button class="sun" data-a="menu">${t('no')}</button></div></div>`,{y(){P={...DEF,lang:P.lang};save();location.reload()}},'veil'))},'veil');for(const k of['mus','sfx','voc'])$('r-'+k).oninput=e=>{P[k]=+e.target.value;vol();save()}},
 par(){gate(()=>show(`<div class="panel" style="max-width:520px">${head(t('parents'))}<table>${[[t('found'),P.letters.length+' / 26'],[t('missions'),P.letters.length+' / 26'],[t('stars'),total()],[t('time'),Math.round(P.time/60)]].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>`,{},'veil'))}};

/* ---------- Mini game ---------- */
function match(){G.mode='card';say('match');const ls=(P.cur==5?LS().sort(()=>Math.random()-.5).slice(0,4).sort():LS()),o=[2,0,3,1],ok=new Set();let sel=null;const d=()=>show(`<div class="panel" style="max-width:520px">${head(line('match'),'x')}<div class="mt">${ls.map(l=>`<button data-a="l:${l}" class="${ok.has(l)?'ok':sel==l?'sel':''}">${l}</button>`).join('')}${o.map(i=>`<button data-a="p:${ls[i]}" class="${ok.has(ls[i])?'ok':''}" style="background:#fff" aria-label="${wd(ls[i])[0]}"><img src="img/${nodeOf(ls[i])}.png" alt=""></button>`).join('')}</div></div>`,{x:()=>play(),l(l){if(ok.has(l))return;sel=l;speak([['en',l,'letter_'+l]]);d()},p(l){if(!sel||ok.has(l))return;if(l==sel){ok.add(l);sel=null;sfx('star');sayLetter(l);d();if(ok.size==4)prize('match'+(P.cur||''))}else say('again')}},'veil');d()}
function prize(id){if(!P.mini.includes(id))P.mini.push(id);save();setTimeout(()=>{sfx('win');G.cheer=2;play('+2 '+t('stars'))},1100)}
function trace(l){G.mode='card';say('trace');const all=inW();show(`<div class="panel" style="max-width:480px">${head(line('trace'),'x')}<canvas id="tc" width="420" height="420" aria-label="${l}"></canvas><div class="row">${[...all].map(q=>`<button data-a="l:${q}" class="${q==l?'on':''}">${q}</button>`).join('')}</div></div>`,{x:()=>play(),l:q=>trace(q)},'veil');
 const c=$('tc'),x=c.getContext('2d'),pts=STROKES[l].map(s=>{const o=[];for(let i=1;i<s.length;i++){const[a,b]=[s[i-1],s[i]],n=Math.max(1,Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])/.06));for(let k=i>1?1:0;k<=n;k++)o.push([a[0]+(b[0]-a[0])*k/n,a[1]+(b[1]-a[1])*k/n])}return o});let si=0,pi=0,dn=false;
 const ln=(p,w,col)=>{if(p.length<1)return;x.lineWidth=w;x.strokeStyle=col;x.lineCap=x.lineJoin='round';x.beginPath();p.forEach((q,i)=>x[i?'lineTo':'moveTo'](q[0]*420,q[1]*420));x.stroke()};
 const dr=()=>{x.clearRect(0,0,420,420);pts.forEach(p=>ln(p,58,'#e2ecf3'));pts.forEach((p,i)=>ln(i<si?p:i==si?p.slice(0,pi):[],46,'#ff6b4a'));if(si<pts.length){const q=pts[si][pi];x.fillStyle='#3f9f3c';x.beginPath();x.arc(q[0]*420,q[1]*420,19,0,7);x.fill();const e=pts[si][Math.min(pi+3,pts[si].length-1)],a=Math.atan2(e[1]-q[1],e[0]-q[0]);x.save();x.translate(q[0]*420,q[1]*420);x.rotate(a);x.fillStyle='#fff';x.beginPath();x.moveTo(-6,-8);x.lineTo(10,0);x.lineTo(-6,8);x.fill();x.restore()}};dr();
 const mv=e=>{if(!dn||si>=pts.length)return;const r=c.getBoundingClientRect(),a=(e.clientX-r.left)/r.width,b=(e.clientY-r.top)/r.height;let ch=0;while(si<pts.length&&Math.hypot(pts[si][pi][0]-a,pts[si][pi][1]-b)<.1){ch=1;if(++pi>=pts[si].length){si++;pi=0;sfx('star');break}}if(ch)dr();if(si>=pts.length){sayLetter(l);prize('trace'+l)}};
 c.onpointerdown=e=>{dn=true;try{c.setPointerCapture(e.pointerId)}catch{}mv(e)};c.onpointermove=mv;c.onpointerup=c.onpointercancel=()=>dn=false}

/* ---------- Mula ---------- */
function size(){R.setPixelRatio(PR);R.setSize(innerWidth,innerHeight,false);cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?58:46;cam.updateProjectionMatrix()}addEventListener('resize',size);size();
look();await load(P.cur);document.documentElement.lang=LG[P.lang];nav.menu();G.snap=1;
addEventListener('visibilitychange',()=>{if(document.hidden){save();AC?.suspend?.();speak([])}else if(AC)AC.resume?.()});setInterval(save,15000);
let last=0,acc=0,fr=0,stop=0,tune={last:0,pr:PR};R.setAnimationLoop(tm=>{if(stop)return;const raw=tm-last;last=tm;step(Math.min(.05,raw/1000||.016));R.render(S,cam);$('load')?.remove();if(raw<400){acc+=raw;if(++fr==90){const f=acc/90;if(tune&&f>21){if(tune.last&&f>tune.last*.9){PR=tune.pr;tune=null}else{tune={last:f,pr:PR};PR=Math.max(.9,PR*.84);if(PR==tune.pr)tune=null}size()}acc=fr=0}}});
for(const e of['touchend','click'])addEventListener(e,()=>audioOn(),true);document.addEventListener('gesturestart',e=>e.preventDefault());document.addEventListener('dblclick',e=>e.preventDefault());
self.abc={GN,META,get stars(){return stars},get AC(){return AC},G,step,get P(){return P},tap,go,act,get things(){return things},cam,info:R.info,pause(){stop=1},render(){R.render(S,cam);$('load')?.remove()}};
