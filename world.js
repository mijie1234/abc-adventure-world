// Dunia Sunny Village: satu sumber untuk versi web dan Unity (export.mjs menukar semua ini kepada mesh Unity).
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

let seed=11;export const rnd=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
const rr=(a,b)=>a+rnd()*(b-a),lerp=(a,b,t)=>a+(b-a)*t,sm=(x,a,b)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x)};
const P=Array.from({length:4096},rnd),cell=(x,y)=>P[(x*57+y*131)&4095];
export function vn(x,y){const a=Math.floor(x),b=Math.floor(y);let u=x-a,v=y-b;u=u*u*(3-2*u);v=v*v*(3-2*v);return lerp(lerp(cell(a,b),cell(a+1,b),u),lerp(cell(a,b+1),cell(a+1,b+1),u),v)}
export const fbm=(x,y)=>(vn(x,y)*.5+vn(x*2,y*2)*.25+vn(x*4,y*4)*.125)/.875;

/* Data dunia: kedudukan (x,z), jejari halangan, misi */
export const META={
 spawn:[0,12.8],pond:[14,-10,5.2],bridge:{z0:-26.5,z1:-42.5,n:16},portal:[0,-52],
 missions:[{l:'A',node:'Apple',pos:[-18,8]},{l:'B',node:'Ball',pos:[18.5,6]},{l:'C',node:'Cat',pos:[-9.6,-14.500]},{l:'D',node:'Duck',pos:[9.6,-6.2]}],
 professor:[3.4,11],bunny:[-5.5,2.5],
 stars:[[0,8],[-8,9],[-22,2],[9,8],[22,12],[-4,-9],[-21,-9],[5,-14],[21,-4],[0,-21],[-12,18],[12,18]],
 chests:[[-23.5,-3],[8,-20]],
 obstacles:[]};
let EK=0;const PATH0=[[0,24,0,-28],[0,8,-17,9],[0,8,17,7],[0,-4,-13,-9],[0,-4,9,-6]];let paths=PATH0;
const seg=(x,z,[a,b,c,d])=>{const u=c-a,v=d-b,t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v)));return Math.hypot(x-a-u*t,z-b-v*t)};
export const pathD=(x,z)=>Math.min(...paths.map(p=>seg(x,z,p)),Math.max(0,Math.hypot(x,z)-4.200));
const ISL0=[{x:0,z:0,r:29.5,n:2.6},{x:0,z:-51,r:10.500,n:1}];let ISL=ISL0;const META0={...META};
/* Tukar susun atur sebelum membina dunia: height, land, pathD dan META ikut dunia semasa */
export function applyLayout(L){const d=L||{};Object.assign(META,META0,d,{obstacles:[]});paths=d.paths||PATH0;EK=d.k||0;ISL=d.bridge===null?[ISL0[0]]:ISL0;seed=77+EK*13}

const edge=(s,a)=>s.r+(fbm(Math.cos(a)*2.4+30+s.z+EK*9,Math.sin(a)*2.4+90)-.5)*2*s.n;
export function height(x,z){const p=META.pond,d=Math.hypot(x-p[0],z-p[1]);return (fbm(x*.13+20+EK*17,z*.13+70)-.4)*1.5*sm(pathD(x,z),1.6,6)*sm(d,p[2]+.5,p[2]+3)-1.3*(1-sm(d,p[2]-2,p[2]+.4))}
export function land(x,z){for(const s of ISL){const dx=x-s.x,dz=z-s.z;if(Math.hypot(dx,dz)<edge(s,Math.atan2(dz,dx))-1.3)return true}return false}

/* Bahan */
const M={};const mat=(n,c,o={})=>M[n]=Object.assign(new T.MeshStandardMaterial({color:c,roughness:.75,...o}),{name:n});
// TX: peta tekstur setiap bahan. t=warna, n=normal, r=ulangan UV (UV kotak dalam meter jika box)
export const TX={};const tx=(n,t,rx=1,ry=rx,o={})=>TX[n]={t,n:t,r:[rx,ry],s:1,...o};
mat('Terrain',0xffffff,{roughness:.97});tx('Terrain','terrain',1,1,{n:'ground',nr:[30,44],s:.9});mat('Cliff',0xd8c3a4,{roughness:.95});tx('Cliff','rock',.2,.2,{box:1,s:1.4});mat('Rock',0xc9c4ba,{roughness:.92});tx('Rock','rock',.55,.55,{box:1,s:1.3});
mat('Bark',0xffffff,{roughness:.95});tx('Bark','bark',2,2,{s:1.3});
for(const[n,c,t]of[['Leaves',0xffffff,'leaf'],['LeavesIn',0x6f7a62,'leaf'],['LeavesWarm',0xffffff,'leafwarm'],['LeavesWarmIn',0x857060,'leafwarm']]){mat(n,c,{roughness:.7,side:T.DoubleSide,alphaTest:.42});tx(n,t,1,1,{n:null,cut:1})}
mat('Blade',0xffffff,{roughness:.8,side:T.DoubleSide});tx('Blade','blade',1,1,{n:null});M.Cloud=Object.assign(new T.MeshBasicMaterial({color:0xffffff,transparent:true,depthWrite:false,fog:false}),{name:'Cloud'});tx('Cloud','cloud',1,1,{n:null,unlit:1});mat('Far',0x5d8577,{roughness:1});
for(const[n,c]of[['Orange',0xb5532c],['Teal',0x3f6f73],['Purple',0x6b4b78]]){mat('Roof'+n,c,{roughness:.85});tx('Roof'+n,'roof',3,1.5,{s:1.3})}
for(const[n,c]of[['Red',0xc94a3c],['Orange',0xdf8a3f],['Yellow',0xe8c04e],['Green',0x5e9a50],['Blue',0x4682b8],['Purple',0x8461a8]]){mat('P'+n,c,{roughness:.7});tx('P'+n,'wood',.5,.5,{box:1})}
for(const[n,c]of[['Teal',0x2f8f8b],['Purple',0x8a5fb5],['Navy',0x33496e],['Khaki',0xb59a68],['Pink',0xd97f98],['Red',0xc2473d],['Orange',0xe0803a],['Yellow',0xe3b843]]){mat('C'+n,c,{roughness:.92});tx('C'+n,'cloth',6,6,{s:.55})}
mat('Lip',0xc06a5e,{roughness:.45});mat('Sock',0xeeeae0,{roughness:.95});mat('AppleSkin',0xffffff,{roughness:.28});tx('AppleSkin','apple',2,1,{n:null});
mat('Wood',0xa5683a);mat('WoodDark',0x6e4126);mat('WoodLight',0xd9a566);mat('Stone',0xa9a49a);mat('StoneDark',0x7b776f);mat('Cream',0xfff0cf);mat('White',0xffffff,{roughness:.5});
mat('Red',0xe0392f,{roughness:.35});mat('Orange',0xff8a24,{roughness:.5});mat('Yellow',0xffc928,{roughness:.45});mat('Blue',0x2a7fe0,{roughness:.4});mat('Teal',0x159a93);mat('Green',0x3f9b3a);mat('Leaf',0x59b63f);mat('Pink',0xf77fa8);mat('Purple',0x8656c9);
mat('Black',0x1b1512,{roughness:.25});mat('SkinA',0xd99a6c,{roughness:.6});mat('SkinB',0xf0bd93,{roughness:.6});mat('HairA',0x35200f,{roughness:.5});mat('HairB',0x7a3c1a,{roughness:.5});mat('Khaki',0xc7a566);mat('Navy',0x2c426b);mat('Leather',0x7a4623);mat('IrisA',0x2f7a46,{roughness:.15});mat('IrisB',0x3a78c9,{roughness:.15});mat('Cheek',0xdc8468,{transparent:true,opacity:.38,roughness:.6});mat('Fur',0xf0963c);mat('Owl',0x8a5a34);mat('OwlLight',0xe9cf9f);
mat('Gold',0xffc531,{roughness:.25,metalness:.35,emissive:0xff9d00,emissiveIntensity:.25});mat('Glow',0xffe58a,{emissive:0xffc040,emissiveIntensity:1.1});mat('Bibi',0x7fe3ff,{emissive:0x2bb4f0,emissiveIntensity:.55,roughness:.3});mat('PondWater',0x49b9dc,{roughness:.08,transparent:true,opacity:.86});
mat('Wood',0xb98a63,{roughness:.8});mat('WoodDark',0x7d5a41,{roughness:.85});mat('WoodLight',0xf0cfa0,{roughness:.8});for(const n of['Wood','WoodDark','WoodLight'])tx(n,'wood',.55,.55,{box:1,s:1.1});
mat('Stone',0xd8d4ca,{roughness:.9});tx('Stone','stone',.42,.42,{box:1,s:1.4});mat('Cream',0xf6ead0,{roughness:.93});tx('Cream','plaster',.4,.4,{box:1});mat('Leather',0x7a4a2a,{roughness:.6});tx('Leather','ground',2,2,{t:null,s:.6});
mat('HairA',0x3a271a,{roughness:.5});mat('HairB',0x8a4d28,{roughness:.5});for(const n of['HairA','HairB'])tx(n,'hair',1.5,1,{s:1.2});mat('Fur',0xe39a52,{roughness:.95});tx('Fur','fur',2,2);mat('Owl',0x8d6547,{roughness:.95});tx('Owl','fur',3,3,{s:1.5});mat('OwlLight',0xe8d5ae,{roughness:.95});tx('OwlLight','fur',2,2);mat('White',0xf7f5f0,{roughness:.45});mat('BunFur',0xf3efe8,{roughness:.97});tx('BunFur','fur',2,2);mat('Down',0xffc22e,{roughness:.95});tx('Down','fur',2,2);mat('PondWater',0x2f7f8c,{roughness:.06,transparent:true,opacity:.8});tx('PondWater','water',.3,.3,{t:null,box:1,s:.35});
mat('SkinA',0xc98e63,{roughness:.58});mat('SkinB',0xeab994,{roughness:.58});mat('IrisA',0x4a3018,{roughness:.08});mat('IrisB',0x3f6d8f,{roughness:.08});mat('Black',0x100c0a,{roughness:.12});mat('Red',0xc8352c,{roughness:.35});mat('Green',0x4d8a38);mat('Leaf',0x5b9a3c);
export {M as MATS};
export const SPAN=[-33,-63,66,96];

/* Pembantu bentuk */
const Gs={};const memo=(k,f)=>Gs[k]??=f();
const sph=(q=22)=>memo('s'+q,()=>new T.SphereGeometry(1,q,Math.round(q*.7)));
const cyl=(a=1,b=1,q=18)=>memo(`c${a},${b},${q}`,()=>new T.CylinderGeometry(a,b,1,q));
const cap=(r,l)=>memo(`k${r},${l}`,()=>new T.CapsuleGeometry(r,l,6,16));
const box=(w,h,d,r=.06)=>memo(`b${w},${h},${d},${r}`,()=>new RoundedBoxGeometry(w,h,d,2,Math.min(r,w/2.01,h/2.01,d/2.01)));
const tor=(r,t,a=6.2832)=>memo(`t${r},${t},${a}`,()=>new T.TorusGeometry(r,t,8,24,a));
const lathe=(k,pts)=>memo('L'+k,()=>new T.LatheGeometry(new T.SplineCurve(pts.map(p=>new T.Vector2(...p))).getPoints(26),26));
const grp=(n,p,x=0,y=0,z=0)=>{const g=new T.Group();g.name=n;g.position.set(x,y,z);p?.add(g);return g};
function put(p,g,m,x=0,y=0,z=0,s=1,rx=0,ry=0,rz=0){const o=new T.Mesh(g,M[m]);o.position.set(x,y,z);Array.isArray(s)?o.scale.set(...s):o.scale.setScalar(s);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const paint=(g,f)=>{const p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++)c.set(f(p.getX(i),p.getY(i),p.getZ(i)),i*3);g.setAttribute('color',new T.BufferAttribute(c,3));return g};
export const RAMPS=[];const ramp=(a,b)=>{const k=a+'-'+b;let i=RAMPS.findIndex(x=>x.k==k);if(i<0){i=RAMPS.length;RAMPS.push({k,a,b})}return i};
const lin=h=>new T.Color(h).toArray(),mx=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
const blob=(k,a,b)=>memo('blob'+k,()=>{const kk=typeof k=="number"?k:k.charCodeAt(1)-40;const g=new T.SphereGeometry(1,24,16),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=1+(fbm(x*2.2+kk*7+20,y*2.2+z*2.2+20)-.5)*.42;p.setXYZ(i,x*n,y*n,z*n)}
 // cantum jahitan sfera supaya normal licin
 g.computeVertexNormals();const n=g.attributes.normal;for(let r=0;r<=16;r++){const u=r*25,v=u+24;const q=new T.Vector3(n.getX(u)+n.getX(v),n.getY(u)+n.getY(v),n.getZ(u)+n.getZ(v)).normalize();n.setXYZ(u,q.x,q.y,q.z);n.setXYZ(v,q.x,q.y,q.z)}
 const A=lin(a),B=lin(b);const row=ramp(a,b),uv=g.attributes.uv,F=(x,y,z)=>sm(y+fbm(x*4+9,z*4+9)*.4,-.7,1.1);for(let i=0;i<p.count;i++)uv.setXY(i,F(p.getX(i),p.getY(i),p.getZ(i)),row);return paint(g,(x,y,z)=>mx(A,B,F(x,y,z)))});

/* Pulau */
function weld(g,A,rows,poles){g.computeVertexNormals();const nn=g.attributes.normal,n=A+1;for(let r=0;r<rows;r++){const u=r*n,v=u+A,q=new T.Vector3(nn.getX(u)+nn.getX(v),nn.getY(u)+nn.getY(v),nn.getZ(u)+nn.getZ(v)).normalize();nn.setXYZ(u,q.x,q.y,q.z);nn.setXYZ(v,q.x,q.y,q.z)}return g}
function island(s,main){const A=main?144:72,top=main?46:16,k=main?1:.55,prof=[[1.004,-.2],[1,-.8],[.965,-1.6],[.99,-2.500],[.93,-3.300],[.9,-4.2],[.92,-5.200],[.8,-6.600],[.68,-8],[.5,-10],[.3,-12],[.04,-14.500]],nR=top+prof.length+1;
 const build=(r0,r1,terr)=>{const V=[],U=[],I=[],n=A+1;for(let r=r0;r<=r1;r++)for(let a=0;a<=A;a++){const t=(a%A)/A*6.28318,e=edge(s,t),cx=Math.cos(t),sz=Math.sin(t);let x,y,z;if(r<=top){const d=e*r/top;x=cx*d+s.x;z=sz*d+s.z;y=main?height(x,z)*(1-sm(d,e-3,e)):.25*(1-sm(d,e-3,e))}else{const q=prof[r-top-1],j=1+(fbm(cx*7+40,sz*7+40+r*.9)-.5)*.3*Math.min(1,(r-top)/3);x=cx*e*q[0]*j+s.x;z=sz*e*q[0]*j+s.z;y=q[1]*k+(fbm(cx*9+80,sz*9+r)-.5)*.9*k*Math.min(1,(r-top-1)/2)}
   V.push(x,y,z);U.push((x-SPAN[0])/SPAN[2],(z-SPAN[1])/SPAN[3])}
  for(let r=0;r<r1-r0;r++)for(let a=0;a<A;a++){const i=r*n+a;I.push(i,i+1,i+n,i+1,i+n+1,i+n)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(V,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(I);weld(g,A,r1-r0+1);if(!r0)for(let a=0;a<=A;a++)g.attributes.normal.setXYZ(a,0,1,0);return g};
 return[build(0,top+1),build(top+1,nR-1)]}

/* Prop kampung (semua statik, digabung ikut bahan) */
const ob=(x,z,r)=>META.obstacles.push([x,z,r]);
const crown=(k,inner)=>memo('crown'+k+inner,()=>{const gs=[],q=new T.Vector3();for(const[a,b,d,r]of[[0,3.95,0,1.25],[1.15,3.3,.35,.95],[-1.1,3.4,-.35,1],[.2,3.1,1.1,.9],[-.15,3.3,-1.1,.92],[.1,4.7,.1,.85]])for(let i=0;i<(inner?7:27);i++){q.set(rnd()-.5,rnd()-.36,rnd()-.5).normalize();const g=new T.PlaneGeometry(1.35,1.35),o=inner?.35:.82;g.rotateZ(rnd()*6);g.lookAt(new T.Vector3(q.x+(rnd()-.5)*1.1,q.y+(rnd()-.5)*1.1,q.z+(rnd()-.5)*1.1));g.translate(a+q.x*r*o,b+q.y*r*o,d+q.z*r*o);const p=g.attributes.position,n=g.attributes.normal;for(let j=0;j<4;j++){q.set(p.getX(j),(p.getY(j)-3.1)*.9,p.getZ(j)).normalize();n.setXYZ(j,q.x,q.y,q.z)}gs.push(g)}return mergeGeometries(gs)});
const trunkG=()=>memo('trunk',()=>{const g=new T.CylinderGeometry(1,1,1,14,10,true),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,a=Math.atan2(p.getZ(i),p.getX(i)),q=(.21+.3*Math.pow(1-t,5)*(1+.35*Math.sin(a*5))+.05*(1-t))*(1+(fbm(Math.cos(a)*2+30,t*4+Math.sin(a)*2+30)-.5)*.35);p.setXYZ(i,Math.cos(a)*q+Math.sin(t*2.2)*.12,t*3.300,Math.sin(a)*q)}return weld(g,14,11)});
function tree(v,x,z,s=1,kind=0){const g=grp('t',v,x,height(x,z)-.12,z);g.scale.setScalar(s*1.08);g.rotation.y=rnd()*6;
 put(g,trunkG(),'Bark');for(const[a,b,c,e]of[[.45,2.700,.15,-.75],[-.45,2.800,-.12,.75],[.1,2.700,.42,0]])put(g,cyl(.55,1,8),'Bark',a,b,c,[.11,1.3,.11],e?0:.75,0,e);
 const w=kind==1||kind==3?'LeavesWarm':'Leaves',k=rnd()*2|0;put(g,crown(k,1),w+'In');put(g,crown(k,0),w);ob(x,z,.5*s);return g}
function flower(v,x,z){const c=['Red','Yellow','Pink','Purple','White'][rnd()*5|0],y=height(x,z);put(v,cyl(1,1,6),'Green',x,y+.17,z,[.022,.36,.022]);for(let i=0;i<5;i++){const a=i*1.2566;put(v,sph(8),c,x+Math.cos(a)*.085,y+.37,z+Math.sin(a)*.085,[.065,.03,.065])}put(v,sph(8),'Yellow',x,y+.39,z,[.05,.04,.05])}
function mushroom(v,x,z,s){const y=height(x,z);put(v,lathe('stem',[[.16,0],[.12,.2],[.13,.45]]),'Cream',x,y,z,s);put(v,lathe('capm',[[.001,.78],[.24,.7],[.42,.5],[.4,.4],[.1,.42]]),'Red',x,y,z,s);for(let i=0;i<6;i++){const a=i*1.05+.3;put(v,sph(8),'White',x+Math.cos(a)*.29*s,y+.645*s,z+Math.sin(a)*.29*s,[.065*s,.035*s,.065*s],0,0,0)}}
function fence(v,x0,z0,x1,z1){const d=Math.hypot(x1-x0,z1-z0),n=Math.round(d/1.1),a=-Math.atan2(z1-z0,x1-x0);for(let i=0;i<=n;i++){const x=lerp(x0,x1,i/n),z=lerp(z0,z1,i/n),y=height(x,z);put(v,box(.17,.95,.17,.05),'Cream',x,y+.42,z);ob(x,z,.4);if(i<n){const X=lerp(x0,x1,(i+.5)/n),Z=lerp(z0,z1,(i+.5)/n);for(const h of[.32,.65])put(v,box(1.1,.12,.07,.03),'Cream',X,height(X,Z)+h,Z,[d/n/1.1*1.02,1,1],0,a)}}}
function house(v,x,z,ry,roof,cat){const g=grp('h',v,x,0,z);g.rotation.y=ry;
 put(g,lathe('hbase'+cat,[[2.5,-.3],[2.35,.4],[2.25,1.4],[2.35,2.500]]),'Cream');put(g,lathe('hstone',[[2.62,-.3],[2.66,.15],[2.5,.42],[2.3,.45]]),'Stone');
 put(g,lathe('hroof',[[3.15,2.12],[3.25,2.2],[3.15,2.32],[2.5,2.95],[1.7,3.7],[.95,4.65],[.35,5.300],[.001,5.55]]),'Roof'+roof);
 put(g,box(1.25,1.95,.3,.12),'WoodDark',0,.95,2.28);put(g,box(1,1.75,.34,.12),'Wood',0,.9,2.3);put(g,sph(10),'Gold',.32,.9,2.5,.07);put(g,box(1.8,.2,.9,.08),'Stone',0,.02,2.75);
 for(const s of[-1,1]){const w=grp('w',g);w.rotation.y=s*.95;put(w,cyl(),'WoodDark',0,1.5,2.29,[.5,.12,.5],Math.PI/2);put(w,cyl(),'Glow',0,1.5,2.33,[.39,.12,.39],Math.PI/2);put(w,box(.07,.8,.08,.02),'WoodDark',0,1.5,2.41);put(w,box(.8,.07,.08,.02),'WoodDark',0,1.5,2.41)}
 put(g,box(.55,1.5,.55,.08),'Stone',1.35,4,-.5);
 if(cat)for(const s of[-1,1]){put(g,cyl(.001,1,4),'Roof'+roof,s*1.15,5.05,0,[.75,1.300,.42],0,0,-s*.35)}
 ob(x,z,3)}
const stoneG=k=>memo('stone'+k,()=>{const g=new T.SphereGeometry(1,20,14),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),n=.72+.6*fbm(x*1.5+k*7+20,y*1.5+z*1.700+20);p.setXYZ(i,x*n,y*n,z*n)}return weld(g,20,15)});
export function village(){applyLayout(null);const root=grp('Village');const v=grp('Static',root);seed=77;
 const[g1,c1]=island(ISL[0],true),[g2,c2]=island(ISL[1],false),t1=new T.Mesh(g1,M.Terrain),t2=new T.Mesh(g2,M.Terrain);for(const c of[c1,c2])put(v,c,'Cliff');for(let i=0;i<7;i++){const f=new T.ConeGeometry(rr(60,130),rr(30,70),36,12,true),p=f.attributes.position,a=[2.2,2.700,3.3,3.900,4.300,.9,5.300][i],d=rr(330,430);for(let k=0;k<p.count;k++){const n=fbm(p.getX(k)*.035+i*20+100,p.getZ(k)*.035+100+p.getY(k)*.02)-.5;p.setXYZ(k,p.getX(k)*(1+n*.8),p.getY(k)+n*42,p.getZ(k)*(1+n*.8))}weld(f,36,13);put(v,f,'Far',Math.cos(a)*d,-8,Math.sin(a)*d)}t1.name='TerrainMain';t2.name='TerrainForest';for(const t of[t1,t2]){t.receiveShadow=true;t.castShadow=true;root.add(t)}
 // Gerbang kampung
 for(const s of[-1,1]){put(v,lathe('gate',[[.5,-.2],[.42,.3],[.34,1],[.34,3.3]]),'Wood',s*2.4,0,22);put(v,sph(),'Gold',s*2.4,3.5,22,.33);ob(s*2.4,22,.7)}
 put(v,tor(2.4,.26,Math.PI),'Wood',0,3,22);put(v,box(3.6,.95,.22,.1),'WoodLight',0,4.2,22);
 // Dataran: air pancut
 put(v,lathe('basin',[[1.75,-.1],[1.8,.35],[1.7,.6],[1.5,.6],[1.45,.25],[.3,.2]]),'Stone');put(v,cyl(),'PondWater',0,.44,0,[1.5,.04,1.5]);put(v,lathe('pillar',[[.4,.2],[.2,.6],[.18,1.2],[.75,1.55],[.7,1.62],[.15,1.5]]),'Stone');put(v,sph(),'Gold',0,1.95,0,.32);ob(0,0,2.1);
 // Kebun epal
 for(const[x,z]of[[-21,10],[-16,13],[-21.5,5.2],[-13.5,4.6]]){const t=tree(v,x,z,1,0);for(let i=0;i<7;i++){const a=i*.9;put(t,sph(12),'Red',Math.cos(a)*1.5,2.75+(i%3)*.45,Math.sin(a)*1.5,.17)}}
 put(v,cyl(.9,1.15),'Wood',-18,.25+height(-18,8),8,[.6,.6,.6]);put(v,cyl(),'WoodLight',-18,.56+height(-18,8),8,[.5,.03,.5]);ob(-18,8,.8);
 fence(v,-24.500,8,-20,14.500);fence(v,-12.8,11,-11.8,14);
 for(const[x,z]of[[-15.5,7],[-15,9.8]]){const y=height(x,z);put(v,cyl(1.1,.85),'WoodLight',x,y+.25,z,[.42,.5,.42]);for(let i=0;i<5;i++)put(v,sph(12),'Red',x+Math.cos(i*1.26)*.2,y+.54,z+Math.sin(i*1.26)*.2,.15);ob(x,z,.6)}
 // Taman bola
 {const x=21,z=10,y=height(x,z),g=grp('slide',v,x,y,z);g.rotation.y=-.9;for(const a of[-.6,.6])for(const b of[-.5,.5])put(g,cap(.08,2.300),'Blue',a,1.15,b-1);put(g,box(1.5,.15,1.3),'Yellow',0,1.75,-1);put(g,cyl(.001,1.25,4),'Red',0,3,-1,[1,.9,1],0,.785);const s=put(g,box(.95,.1,3.300,.05),'Orange',0,.95,.95,1,.57);for(const a of[-.5,.5])put(g,box(.1,.35,3.300,.05),'Red',a,1.08,.95,1,.57);for(let i=0;i<4;i++)put(g,box(.9,.1,.16,.04),'Yellow',0,.35+i*.4,-1.95+i*.05);ob(x,z,1.5);ob(x-1.2,z+.9,1)}
 {const x=14.500,z=11.5,y=height(x,z),g=grp('swing',v,x,y,z);g.rotation.y=.5;for(const s of[-1.4,1.4])for(const q of[-1,1])put(g,cap(.08,2.500),'Purple',s,1.25,q*.45,1,q*.33);put(g,cap(.08,2.8),'Purple',0,2.500,0,1,0,0,Math.PI/2);for(const s of[-.6,.6]){for(const q of[-.22,.22])put(g,cyl(1,1,6),'White',s+q,1.55,0,[.02,1.900,.02]);put(g,box(.6,.08,.32,.03),'Yellow',s,.6,0)}ob(x,z,1.5)}
 put(v,tor(1.5,.17),'Orange',16.500,height(16.5,2.500)+.08,2.500,1,Math.PI/2);put(v,cyl(),'WoodLight',16.500,height(16.5,2.500)+.04,2.500,[1.45,.08,1.45]);put(v,cyl(1.1,.8),'Blue',16.900,.3+height(16.5,2.5),2.3,[.2,.32,.2]);ob(16.5,2.5,1.7);
 // Rumah
 house(v,-14.500,-12,.7,'Orange',true);house(v,-8.500,16.500,2.5,'Teal',false);house(v,9,16.500,-2.500,'Purple',false);
 put(v,cyl(1.05,.9),'Wood',-10.8,.5,-15.3,[.42,1,.42]);ob(-10.8,-15.3,.6);
 // Kolam
 const p=META.pond;put(v,cyl(1,1,40),'PondWater',p[0],-.33,p[1],[p[2]+.35,.03,p[2]+.35]);for(let i=0;i<30;i++){const a=i/30*6.283;if(a>2.2&&a<2.95)continue;const q=p[2]+.55+rr(-.12,.15);put(v,stoneG(i%3),'Rock',p[0]+Math.cos(a)*q,.05,p[1]+Math.sin(a)*q,[rr(.42,.62),rr(.26,.42),rr(.4,.55)],0,rnd()*6)}
 for(let i=0;i<7;i++){const a=rr(0,6),q=rr(1.5,3.8),x=p[0]+Math.cos(a)*q,z=p[1]+Math.sin(a)*q;put(v,cyl(1,1,20),'Leaf',x,-.29,z,[.45,.03,.45]);if(i%2)for(let k=0;k<6;k++)put(v,sph(8),'Pink',x+Math.cos(k*1.05)*.12,-.18,z+Math.sin(k*1.05)*.12,[.1,.12,.1])}ob(p[0],p[1],p[2]+.35);
 for(let i=0;i<14;i++){const a=rr(-.9,1.500),x=p[0]+Math.cos(a)*(p[2]-.2),z=p[1]+Math.sin(a)*(p[2]-.2);put(v,cyl(.4,1,6),'Green',x,.35,z,[.035,1.5,.035]);put(v,cap(.07,.25),'WoodDark',x,1.1,z)}
 // Pokok hiasan
 for(const[x,z,s,k]of[[-25,-7,1.25,0],[-20.5,-17,1.4,1],[-13,-20,1.2,0],[-5.500,-22,1.15,3],[13,-19.5,1.3,0],[20,-16.5,1.35,1],[24.500,-7,1.2,0],[24.500,3,1.1,3],[24,15.500,1.25,0],[16,20.500,1.3,1],[-15,20.500,1.3,0],[-22,14.500,1.1,3],[-6.500,-5.8,.9,1],[-26,1.500,1,0]])tree(v,x,z,s,k);
 for(const[x,z,s,k]of[[-5,-49,1.1,2],[5,-50,1.25,3],[-4.500,-56,1.35,1],[4.200,-57,1.3,2],[-7,-52.5,1,0]])tree(v,x,z,s,k);
 for(let i=0;i<26;i++){const a=rnd()*6.283,d=rr(6,27),x=Math.cos(a)*d,z=Math.sin(a)*d;if(pathD(x,z)<1.8||Math.hypot(x-p[0],z-p[1])<7||META.missions.some(m=>Math.hypot(m.pos[0]-x,m.pos[1]-z)<2))continue;put(v,stoneG(i%3),'Rock',x,height(x,z)+.05,z,[rr(.25,.6),rr(.2,.45),rr(.25,.5)],0,rnd()*6)}
 for(let i=0;i<190;i++){const a=rnd()*6.283,d=Math.sqrt(rnd())*27,x=Math.cos(a)*d,z=Math.sin(a)*d;if(pathD(x,z)<1.600||Math.hypot(x-p[0],z-p[1])<6.500||META.obstacles.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]+.3))continue;i%16?flower(v,x,z):mushroom(v,x,z,rr(.45,.7))}
 {const cells=new Map(),grass=grp('Grass',root),C=11;for(let i=0;i<13500;i++){const far=i>12300,a=rnd()*6.283,d=Math.sqrt(rnd())*(far?9.200:28.300),x=Math.cos(a)*d,z=Math.sin(a)*d-(far?51:0),pd=far?Math.abs(x)-.4:pathD(x,z);if(pd<1.15+rnd()*.5||(!far&&(Math.hypot(x-p[0],z-p[1])<6||META.obstacles.some(o=>Math.hypot(o[0]-x,o[1]-z)<o[2]*.8))))continue;const n=vn(x*.35+77,z*.35+177),y=far?.22:height(x,z)-.03,V=[],U=[],I=[],tone=rnd();for(let k=0;k<5;k++){const q=rnd()*6.28,c=Math.cos(q),s=Math.sin(q),h=rr(.13,.3)*(.6+n),w=rr(.012,.022),l=h*rr(.2,.7),ox=x+rr(-.14,.14),oz=z+rr(-.14,.14),b=V.length/3;V.push(ox-c*w,y,oz-s*w,ox+c*w,y,oz+s*w,ox-c*w*.7+s*l*.3,y+h*.6,oz-s*w*.7-c*l*.3,ox+c*w*.7+s*l*.3,y+h*.6,oz+s*w*.7-c*l*.3,ox+s*l,y+h,oz-c*l);U.push(tone,0,tone,0,tone,.6,tone,.6,tone,1);I.push(b,b+1,b+2,b+1,b+3,b+2,b+2,b+3,b+4)}
   const key=Math.floor(x/C)+','+Math.floor(z/C),e=cells.get(key)||cells.set(key,{V:[],U:[],I:[]}).get(key),o=e.V.length/3;e.V.push(...V);e.U.push(...U);e.I.push(...I.map(q=>q+o))}
  let j=0;for(const e of cells.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(e.V,3));g.setAttribute('uv',new T.Float32BufferAttribute(e.U,2));g.setAttribute('normal',new T.Float32BufferAttribute(e.V.map((_,i)=>i%3==1?1:0),3));g.setIndex(e.I);const m=new T.Mesh(g,M.Blade);m.name='Grass'+String(j++).padStart(2,'0');m.receiveShadow=true;grass.add(m)}}
 // Papan tanda & gerbang Hutan Ajaib
 for(const s of[-1,1]){put(v,lathe('arch',[[.7,-.2],[.5,.6],[.42,2],[.5,3.200]]),'Stone',s*2,.2,-52);ob(s*2,-52,.8)}put(v,tor(2,.42,Math.PI),'Stone',0,3.300,-52);for(let i=0;i<9;i++){const a=i/8*Math.PI;put(v,sph(12),['Red','Orange','Yellow','Green','Blue','Purple'][i%6],Math.cos(a)*2,3.300+Math.sin(a)*2,-51.600,.22)}
 for(const z of[-26.6,-42.4])for(const s of[-1,1]){put(v,lathe('post',[[.42,-.3],[.34,.2],[.26,1.3]]),'Stone',s*1.6,0,z);put(v,sph(),'Glow',s*1.6,1.55,z,.27);ob(s*1.6,z,.35)}
 // Awan
 for(let i=0;i<15;i++){const a=i/15*6.283+.2,d=rr(150,210),w=rr(55,105),q=put(v,memo('cl',()=>new T.PlaneGeometry(1,1)),'Cloud',Math.cos(a)*d,rr(26,72),-10+Math.sin(a)*d,[w*(i%2?1:-1)*(i%2?1:-1),w*.8,1]);q.rotation.y=Math.atan2(-Math.cos(a),-Math.sin(a))}
 merge(v);bridge(root);return root}
export function boxUV(g){const p=g.attributes.position,U=new Float32Array(p.count*2),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i);b.fromBufferAttribute(p,i+1).sub(a);c.fromBufferAttribute(p,i+2).sub(a);b.cross(c);const x=Math.abs(b.x),y=Math.abs(b.y),z=Math.abs(b.z);for(let k=0;k<3;k++){const q=i+k,X=p.getX(q),Y=p.getY(q),Z=p.getZ(q);U[q*2]=x>y&&x>z?Z:X;U[q*2+1]=y>=x&&y>=z?Z:Y}}g.setAttribute('uv',new T.BufferAttribute(U,2));return g}
export {put,grp,sph,cyl,cap,box,tor,lathe,memo,tree,flower,mushroom,fence,house,island,merge,bridge,ob,rr,weld,stoneG,mat,tx,eyes,edge};export const isles=()=>ISL,reseed=k=>{seed=k};
function merge(v){v.updateMatrixWorld(true);const by=new Map();v.traverse(o=>{if(!o.isMesh)return;const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone();g.applyMatrix4(o.matrixWorld);const k=o.material,X=TX[k.name];if(!X)g.deleteAttribute('uv');else if(X.box)boxUV(g);(by.get(k)||by.set(k,[]).get(k)).push(g)});v.clear();for(const[k,gs]of by){gs.forEach(g=>g.deleteAttribute('color'));const o=new T.Mesh(mergeGeometries(gs.map(q=>q.index?q.toNonIndexed():q)),k);o.name='S_'+k.name;o.castShadow=!['Cloud','PondWater','Far'].includes(k.name);o.receiveShadow=true;v.add(o)}}
export const deckY=t=>Math.sin(Math.PI*Math.min(1,Math.max(0,t)))*1.500+.12;
function bridge(root){const b=grp('Bridge',root),{z0,z1,n}=META.bridge,L=(z0-z1)/n,cs=['Red','Orange','Yellow','Green','Blue','Purple'];for(let i=0;i<n;i++){const t=(i+.5)/n,p=grp('Plank'+String(i).padStart(2,'0'),b,0,deckY(t),z0-(i+.5)*L);p.rotation.x=Math.atan2(deckY((i+1)/n)-deckY(i/n),L);put(p,box(2.700,.24,L+.02,.09),'P'+cs[i%6],0,-.12);for(const s of[-1,1]){put(p,cap(.07,.7),'WoodDark',s*1.25,.4);put(p,cap(.035,L),'CKhaki',s*1.25,.8,0,1,Math.PI/2);put(p,cap(.022,L),'CKhaki',s*1.25,.45,0,1,Math.PI/2)}}}

/* ---------- Watak ---------- */
const headG=()=>memo('head',()=>{const g=new T.SphereGeometry(1,64,48),p=g.attributes.position;g.rotateY(-Math.PI/2);const e=(x,y,a,b)=>Math.exp(-(x*x/a+y*y/b));for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const ax=Math.abs(x),f=z>0?1:0;if(z>.6)z=.6+(z-.6)*.82;if(y<0){const j=Math.pow(-y,1.4);x*=1-.2*j;z*=1-(f?.08:.3)*j}
  if(f){z+=.115*e(x,y+.2,.009,.009)+.02*e(x,y,.01,.04)+.02*e(ax-.07,y+.22,.004,.005)-.05*e(ax-.42,y-.02,.05,.04)+.055*e(ax-.45,y+.34,.05,.05)+.03*e(x,y+.84,.05,.02)+.03*e(x,y+.52,.05,.008)}p.setXYZ(i,x*.146,y*.166+.2,z*.152)}return weld(g,64,49)});
export function kid(name){const a=name=='Alex',sk=a?'SkinA':'SkinB',hr=a?'HairA':'HairB',top=a?'CTeal':'CPurple',r=grp(name),b=grp('Body',r),fl=[1,1,.76];
 put(b,lathe('pelvis',[[.001,.55],[.1,.555],[.15,.63],[.152,.7],[.14,.75],[.001,.76]]),a?'CKhaki':'CNavy',0,0,0,fl);
 put(b,lathe('tor'+a,a?[[.001,.65],[.157,.65],[.163,.7],[.148,.84],[.166,.97],[.15,1.055],[.075,1.11],[.052,1.125]]:[[.001,.5],[.238,.495],[.236,.52],[.19,.64],[.137,.8],[.15,.95],[.14,1.045],[.07,1.105],[.05,1.12]]),top,0,0,0,fl);
 if(a){put(b,lathe('vest',[[.17,.68],[.174,.72],[.159,.84],[.177,.97],[.162,1.04],[.13,1.075]]),'CKhaki',0,0,0,[1,1,.78]);put(b,box(.05,.44,.03,.01),'CTeal',0,.87,.13);for(const s of[-1,1])put(b,box(.075,.07,.02,.01),'CKhaki',s*.085,.8,.118)}
 put(b,tor(a?.158:.142,.013),'Leather',0,a?.7:.8,0,[1,.78,1.5],Math.PI/2);put(b,box(.045,.036,.014,.005),'Gold',0,a?.7:.8,a?.127:.115);
 put(b,tor(.068,.026),a?'COrange':'CYellow',0,1.1,.004,[1,.95,1],Math.PI/2+.12);put(b,cyl(.001,1,4),a?'COrange':'CYellow',.012,1.035,.105,[.045,.1,.014],Math.PI-.2,.2);
 put(b,box(.26,.32,.13,.05),a?'CNavy':'CPink',0,.89,-.19);put(b,box(.2,.13,.05,.02),a?'Leather':'CRed',0,.82,-.265);put(b,box(.25,.09,.14,.03),a?'Leather':'CRed',0,1.02,-.19);put(b,cap(.042,.2),a?'CRed':'CTeal',0,1.1,-.19,1,0,0,Math.PI/2);for(const s of[-1,1])put(b,tor(.135,.013,Math.PI),'Leather',s*.092,.92,-.01,[1.05,1.2,1.6],0,-Math.PI/2,0);
 const h=grp('Head',b,0,1.085,0);h.scale.setScalar(1.42);put(h,cyl(.92,1,16),sk,0,.03,-.008,[.036,.1,.036]);put(h,headG(),sk);
 for(const s of[-1,1]){put(h,sph(14),sk,s*.143,.19,-.012,[.014,.034,.024],0,s*.35);put(h,sph(10),'Lip',s*.148,.188,-.004,[.007,.018,.012],0,s*.35);
  const E=(...q)=>put(h,...q),X=s*.0615,Y=.2,Z=.0935,yw=s*.16,ox=s*.006;
  E(sph(28),'White',X,Y,Z,[.0405,.0405,.034],0,yw);E(sph(24),a?'IrisA':'IrisB',X+ox*.55,Y,Z+.0212,[.0245,.0268,.0158],0,yw);E(sph(18),'Black',X+ox*.7,Y,Z+.0296,[.0135,.0152,.0092],0,yw);E(sph(8),'White',X+ox+.008,Y+.0105,Z+.0372,.005);E(sph(8),'White',X+ox-.006,Y-.008,Z+.0372,.0025);
  E(memo('lid',()=>new T.SphereGeometry(1,28,10,0,6.2832,0,.98)),sk,X,Y,Z,[.0415,.0425,.0368],.12,yw,-s*.06);E(memo('lidb',()=>new T.SphereGeometry(1,28,8,0,6.2832,0,.62)),sk,X,Y,Z,[.0408,.0415,.036],Math.PI-.2,-yw,0);
  E(tor(.0375,a?.0021:.0032,2.3),'Black',X+ox*.3,Y+.0045,Z+.0125,[1,.72,1],-.3,yw,.42);if(!a)for(const q of[0,1])E(cap(.0018,.011),'Black',X+s*(.036+q*.002),Y+.019-q*.007,Z+.014,1,0,0,-s*(.8+q*.25));
  E(cap(.0065,.036),hr,s*.064,.2555,.121,[.8,1,.7],-.3,s*.4,Math.PI/2-s*.16);E(sph(14),'Cheek',s*.088,.143,.092,[.024,.016,.008],.1,s*.72)}
 put(h,tor(.036,.0046,2),'Lip',0,.139,.1235,[1,.82,1],.12,0,Math.PI+.57);put(h,sph(14),'Lip',0,.1065,.123,[.017,.005,.006]);
 // rambut: lapisan asas + helaian
 put(h,memo('scalp',()=>new T.SphereGeometry(1,36,20,0,6.2832,0,1.72)),hr,0,.212,-.012,[.156,.176,.164],-.56);
 const lock=(az,el,len,w,out=.0,tw=0)=>{const c=Math.cos(el);put(h,sph(12),hr,Math.sin(az)*c*(.149+out),.21+Math.sin(el)*.168,-.01+Math.cos(az)*c*(.161+out),[w,len,.017],-(Math.PI/2-el)*.0+.5*Math.max(0,el),az,tw)};
 if(a){for(let i=0;i<11;i++)lock((i-5)*.2,.78+(i%2)*.08,.055,.03,.004,(i%2?.35:-.25)+.25);for(let i=0;i<22;i++)lock(1.3+i*.173,.4+(i%3)*.16,.058,.034,-.01,(i%2?.15:-.15));for(let i=0;i<14;i++)lock(i*.45,1.05+(i%2)*.18,.05,.036,.006,.5)}
 else{for(let i=0;i<13;i++)lock((i-6.500)*.17-.05,.74+(i%2)*.07,.066,.026,.004,-.45+(i%2)*.12);for(let i=0;i<24;i++)lock(1.35+i*.158,.22+(i%3)*.12,.085,.034,-.008,(i%2?.08:-.08));for(const s of[-1,1]){put(h,lathe('side',[[.001,-.17],[.016,-.15],[.03,-.08],[.032,.02],[.022,.12],[.001,.16]]),hr,s*.133,.1,.028,[.8,1,1],0,0,s*.05);put(h,lathe('side',[]),hr,s*.142,.09,-.03,[1,1,1.2],0,0,s*.06)}
  for(let i=0;i<7;i++)put(h,lathe('side',[]),hr,(i-3)*.034,.06-Math.abs(i-3)*-.006,-.125-(3-Math.abs(i-3))*.008,[1,1.05,1],.06,0,(i-3)*.03);for(let i=0;i<5;i++)put(h,sph(10),'CYellow',.112+Math.cos(i*1.257)*.017,.3+Math.sin(i*1.257)*.017,.075,[.013,.013,.007],0,.95);put(h,sph(10),'COrange',.116,.3,.079,.009)}
 // aksesori ganjaran
 const c0=grp('Acc_Cap',h);put(c0,memo('capd',()=>new T.SphereGeometry(1,28,14,0,6.2832,0,1.5)),a?'Red':'Teal',0,.46,-.03,[.47,.4,.45],-.15);put(c0,cyl(1,1,28),a?'Red':'Teal',0,.53,.35,[.28,.03,.24],.12);put(c0,sph(10),'Yellow',0,.86,-.08,.045);
 const c2=grp('Acc_Glasses',h,0,.2,.135);for(const s of[-1,1]){put(c2,tor(.042,.0065),'Pink',s*.0615,0,0,1,0,s*.16);put(c2,cap(.004,.13),'Pink',s*.128,.004,-.075,1,Math.PI/2,-s*.12)}put(c2,cap(.0045,.03),'Pink',0,.006,.006,1,0,0,Math.PI/2);
 const c1=grp('Acc_Crown',h,0,.315,-.012);c0.scale.setScalar(.365);c0.position.set(0,.068,-.004);c1.scale.setScalar(.42);c1.rotation.x=-.12;put(c1,memo('crn',()=>new T.CylinderGeometry(1.06,.95,1,28,1,true)),'Gold',0,.06,0,[.27,.16,.27]).material=M.Gold;put(c1,tor(.262,.025),'Gold',0,-.02,0,1,Math.PI/2);for(let i=0;i<7;i++){const q=i*.8976;put(c1,cyl(.001,1,12),'Gold',Math.sin(q)*.275,.2,Math.cos(q)*.275,[.06,.16,.03],0,q);put(c1,sph(10),i%2?'Red':'Blue',Math.sin(q)*.285,.07,Math.cos(q)*.285,.032)}
 for(const s of[-1,1]){const S=s<0?'L':'R',A=grp('Arm'+S,b,s*.158,1.035,0);put(A,sph(16),top,s*.012,-.012,0,[.058,.056,.056]);put(A,cyl(.86,1,14),top,s*.022,-.07,0,[.053,.12,.053],0,0,s*.06);put(A,cap(.036,.13),sk,s*.026,-.14,0);
  const F=grp('Fore'+S,A,s*.03,-.235,0);put(F,sph(12),sk,0,0,0,.036);put(F,cyl(1,.72,14),sk,0,-.095,0,[.035,.19,.035]);put(F,sph(14),sk,0,-.215,.002,[.021,.042,.034]);for(let i=0;i<4;i++)put(F,cap(.0085,.03),sk,-s*.003,-.264-(i==1||i==2?.006:0),.024-i*.016,1,0,0,-s*.12);put(F,cap(.0095,.024),sk,-s*.008,-.222,.038,1,-.55);
  const L=grp('Leg'+S,b,s*.078,.62,0);put(L,cyl(1,.8,16),a?'CKhaki':'CNavy',0,-.1,0,[.079,.26,.079]);if(a)put(L,sph(14),sk,0,-.27,0,[.05,.06,.052]);const K=grp('Knee'+S,L,0,-.28,0);
  put(K,lathe('shin',[[.03,-.27],[.034,-.2],[.05,-.1],[.046,.01],[.001,.04]]),a?sk:'CNavy');put(K,cyl(1.1,1,14),'Sock',0,-.235,0,[.038,.08,.038]);put(K,box(.098,.075,.125,.034),'Leather',0,-.288,.0);put(K,box(.1,.056,.13,.027),'Leather',0,-.3,.08);put(K,box(.108,.024,.225,.01),'WoodDark',0,-.33,.035);for(let i=0;i<3;i++)put(K,cap(.004,.04),'Sock',0,-.262-i*.006,.052+i*.022,1,0,0,Math.PI/2)}
 r.scale.setScalar(1.22);return r}
const eyes=(p,x,y,z,s,m='IrisA')=>{for(const q of[-1,1]){put(p,sph(16),'White',q*x,y,z,[s,s*1.15,s*.6]);put(p,sph(14),m,q*x,y,z+s*.3,[s*.66,s*.76,s*.45]);put(p,sph(12),'Black',q*x,y,z+s*.52,[s*.42,s*.5,s*.3]);put(p,sph(8),'White',q*x+s*.2,y+s*.25,z+s*.78,s*.15)}};
export function professor(){const r=grp('Professor'),b=grp('Body',r);put(b,lathe('owl',[[.001,.05],[.34,.12],[.5,.45],[.48,.85],[.44,1.2],[.25,1.5],[.001,1.58]]),'Owl');put(b,sph(24),'OwlLight',0,.6,.2,[.36,.45,.32]);for(const s of[-1,1]){put(b,cyl(.001,1,10),'Owl',s*.27,1.55,0,[.12,.32,.1],0,0,-s*.3);put(b,sph(20),'OwlLight',s*.18,1.12,.3,[.21,.22,.12]);put(b,tor(.185,.026),'Gold',s*.19,1.12,.46);for(const q of[-.1,0,.1])put(b,sph(8),'Orange',s*.18+q,.05,.24,[.05,.05,.12]);const w=grp(s<0?'ArmL':'ArmR',b,s*.44,.95,0);put(w,sph(18),'Owl',s*.05,-.3,0,[.1,.38,.24],0,0,s*.12)}eyes(b,.18,1.12,.36,.12,'Yellow');put(b,cap(.018,.03),'Gold',0,1.12,.47,1,0,0,1.57);put(b,cyl(1,.001,10),'Orange',0,.98,.46,[.06,.14,.06],-.3);
 put(b,cyl(1,1,20),'Navy',0,1.55,0,[.26,.16,.26]);put(b,box(.75,.05,.75,.02),'Navy',0,1.65,0,1,0,.6);put(b,cyl(1,1,6),'Gold',.3,1.54,.22,[.012,.24,.012]);put(b,sph(8),'Gold',.3,1.41,.22,.045);put(b,cyl(.001,1,4),'Red',-.08,.86,.5,[.08,.12,.04],0,0,-1.57);put(b,cyl(.001,1,4),'Red',.08,.86,.5,[.08,.12,.04],0,0,1.57);return r}
export function bibi(){const r=grp('Bibi'),b=grp('Body',r);put(b,sph(24),'Bibi',0,0,0,[.25,.24,.23]);eyes(b,.09,.03,.19,.062,'IrisB');put(b,tor(.045,.01,2.6),'Black',0,-.05,.222,1,0,0,Math.PI+.27);for(const s of[-1,1]){put(b,sph(10),'Pink',s*.17,-.04,.165,[.035,.022,.015]);const w=grp(s<0?'ArmL':'ArmR',b,s*.2,.05,-.08);put(w,sph(16),'White',s*.15,.06,0,[.17,.1,.02],0,0,s*.4);put(b,cap(.01,.12),'Bibi',s*.08,.28,0,1,0,0,-s*.3);put(b,sph(12),'Glow',s*.105,.38,0,.045)}return r}
export function bunny(){const r=grp('Bunny'),b=grp('Body',r);put(b,lathe('bun',[[.001,0],[.26,.06],[.3,.3],[.2,.55],[.001,.62]]),'BunFur');put(b,sph(20),'Pink',0,.28,.16,[.17,.2,.14]);const h=grp('Head',b,0,.62,0);put(h,sph(22),'BunFur',0,.2,0,[.29,.26,.26]);eyes(h,.11,.23,.21,.065,'IrisB');put(h,sph(10),'Pink',0,.15,.26,[.035,.025,.02]);for(const s of[-1,1]){put(h,sph(14),'BunFur',s*.12,.62,-.02,[.08,.27,.05],0,0,-s*.14);put(h,sph(14),'Pink',s*.12,.61,.02,[.045,.2,.03],0,0,-s*.14);const w=grp(s<0?'ArmL':'ArmR',b,s*.24,.42,.05);put(w,cap(.065,.13),'BunFur',s*.04,-.1,0,1,0,0,s*.4);put(b,sph(12),'BunFur',s*.15,.05,.15,[.1,.07,.17])}return r}
/* ---------- Objek pembelajaran ---------- */
export const OBJ={
 Apple(){const r=grp('Apple');put(r,lathe('apple',[[.001,.12],[.16,.02],[.36,.12],[.47,.42],[.4,.72],[.2,.8],[.001,.68]]),'AppleSkin');put(r,cyl(1,.7,8),'WoodDark',.03,.84,0,[.03,.26,.03],0,0,-.2);put(r,sph(14),'Leaf',.18,.9,0,[.17,.03,.09],0,0,.35);put(r,sph(10),'White',-.27,.56,.26,[.05,.09,.03],0,-.7,.3);return r},
 Ball(){const r=grp('Ball');const cs=['Red','White','Blue','White','Yellow','White'];cs.forEach((c,i)=>put(r,memo('sl'+i,()=>new T.SphereGeometry(1,8,24,i*1.0472,1.0472)),c,0,.45,0,.45));for(const s of[-1,1])put(r,sph(14),'White',0,.45+s*.43,0,[.12,.03,.12]);return r},
 Cat(){const r=grp('Cat');put(r,lathe('catb',[[.001,0],[.3,.05],[.32,.25],[.22,.55],[.001,.66]]),'Fur');put(r,sph(16),'Cream',0,.28,.17,[.17,.22,.15]);put(r,sph(24),'Fur',0,.78,.05,[.33,.28,.28]);eyes(r,.13,.81,.27,.075,'IrisA');put(r,sph(12),'Cream',0,.68,.28,[.13,.08,.07]);put(r,sph(8),'Pink',0,.72,.345,[.03,.022,.02]);for(const s of[-1,1]){put(r,cyl(.001,1,4),'Fur',s*.2,1.08,.03,[.13,.24,.08],0,0,-s*.25);put(r,cyl(.001,1,4),'Pink',s*.2,1.06,.07,[.075,.15,.05],0,0,-s*.25);put(r,sph(12),'Cream',s*.14,.05,.27,[.09,.07,.13]);for(const q of[-.03,.03])put(r,cyl(1,1,5),'White',s*.26,.69+q,.27,[.007,.24,.007],0,0,1.57+q*4)}for(const q of[-.1,0,.1])put(r,cap(.015,.09),'Orange',q,1.02,.17,1,-1);for(let i=0;i<8;i++){const t=i/7;put(r,sph(12),i>5?'Cream':'Fur',.26+t*.2+Math.sin(t*3)*.1,.12+t*.62,-.18-Math.sin(t*3)*.12,.075)}put(r,tor(.2,.03),'Blue',0,.55,.04,1,1.4);put(r,sph(10),'Gold',0,.5,.25,.05);return r},
 Duck(){const r=grp('Duck');put(r,sph(24),'Down',0,.3,0,[.32,.27,.42]);put(r,cyl(.001,1,12),'Down',0,.44,-.42,[.13,.28,.09],-.8);put(r,sph(24),'Down',0,.75,.22,[.25,.25,.25]);put(r,sph(16),'Orange',0,.7,.5,[.13,.035,.13]);put(r,sph(16),'Orange',0,.665,.47,[.1,.025,.1]);eyes(r,.11,.82,.41,.06,'Black');for(const s of[-1,1]){put(r,sph(16),'Down',s*.3,.34,-.05,[.06,.17,.27],.3);put(r,sph(10),'Orange',s*.13,.02,.08,[.09,.03,.14])}put(r,sph(8),'Down',.02,1.02,.18,[.03,.08,.04],-.4);return r},
 Star(){const r=grp('Star');const s=new T.Shape();for(let i=0;i<10;i++){const a=i*.6283+1.5708,q=i%2?.17:.34;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}put(r,memo('star',()=>{const g=new T.ExtrudeGeometry(s,{depth:.09,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:4});g.translate(0,0,-.045);return g}),'Gold');return r},
 Chest(){const r=grp('Chest');put(r,box(1,.5,.68,.07),'Wood',0,.25,0);for(const x of[-.36,.36])put(r,box(.11,.52,.72,.03),'Gold',x,.25,0);const l=grp('Lid',r,0,.5,-.32);const g=memo('lid',()=>{const q=new T.CylinderGeometry(.34,.34,1,22,1,false,0,Math.PI);q.rotateZ(Math.PI/2);q.rotateX(0);return q});put(l,g,'WoodLight',0,0,.32,1,-Math.PI/2*0);for(const x of[-.36,.36])put(l,g,'Gold',x,0,.32,[.11,1.05,1.05]);put(l,box(.16,.2,.08,.03),'Gold',0,-.02,.67);return r},
 Marker(){const r=grp('Marker');put(r,tor(.42,.05),'Glow',0,.06,0,1,Math.PI/2);put(r,sph(12),'Glow',0,.06,0,[.13,.03,.13]);return r}};
/* Gabung bahagian badan ikut bahan supaya kurang draw call di telefon */
export function bake(root){const gr=[];root.traverse(o=>{if(!o.isMesh)gr.push(o)});for(const g of gr){const by=new Map();for(const c of[...g.children])if(c.isMesh&&!c.name){c.updateMatrix();const q=c.geometry.index?c.geometry.toNonIndexed():c.geometry.clone();q.applyMatrix4(c.matrix);q.deleteAttribute('color');if(TX[c.material.name]?.box)boxUV(q);(by.get(c.material)||by.set(c.material,[]).get(c.material)).push(q);g.remove(c)}for(const[m,l]of by){const o=new T.Mesh(mergeGeometries(l),m);o.castShadow=o.receiveShadow=true;g.add(o)}}return root}
/* Tekstur (web). Unity memakai jadual TX yang sama melalui export.mjs */
export function loadTextures(aniso=8,onp=()=>{},skip=[]){const L=new T.TextureLoader(),C={},jobs=[];let done=0;const get=(f,srgb,r)=>{const k=f+srgb+r;if(C[k])return C[k];let ok;jobs.push(new Promise(q=>ok=q));const t=L.load('tex/'+f,()=>{onp(++done/jobs.length);ok()},undefined,()=>ok());t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(...r);t.anisotropy=aniso;if(srgb)t.colorSpace=T.SRGBColorSpace;return C[k]=t};
 for(const[n,x]of Object.entries(TX)){const m=M[n];if(x.t&&!skip.includes(x.t)){m.map=get(x.t+(x.cut||x.unlit?'.png':'.jpg'),true,x.r);if(x.cut||x.unlit||x.t=='terrain'||x.t=='blade')m.map.wrapS=m.map.wrapT=T.ClampToEdgeWrapping}if(x.n){m.normalMap=get(x.n+'_n.jpg',false,x.nr||x.r);m.normalScale.setScalar(x.s)}m.needsUpdate=true}return Promise.all(jobs)}
