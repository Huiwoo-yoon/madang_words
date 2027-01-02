"use strict";
const $=id=>document.getElementById(id);
const W=112,H=10;let D=144,BE=76,world=new Uint8Array(W*H*D);
const inB=(x,y,z)=>x>=0&&y>=0&&z>=0&&x<W&&y<H&&z<D;
const get=(x,y,z)=>inB(x,y,z)?world[x+W*(z+D*y)]:(y<0?3:0);
const set=(x,y,z,t)=>{if(inB(x,y,z))world[x+W*(z+D*y)]=t};
const key=(x,y,z)=>x+","+y+","+z;
const B={GRASS:1,FLOOR:2,BRICK:3,ROOF:4,BARS:5,CRACK:6,PLANK:7,CHEST:8,BLUE:9,CODE:10,GATE:11,LEVER:12,LEVERON:13,NOTE:14,LAMP:15,LEAF:16,LOG:17,WHITE:18,RED:19,SAND:20,CELL:21,METAL:22,OPEN:23,GREEN:24};
const MAXLV=30;
const rng=seed=>{let s=(seed*7919+12345)%2147483647||1;const r=()=>(s=(s*16807)%2147483647)/2147483647;r();r();return r};
const pick=(r,a)=>a[r()*a.length|0];
const shuffle=(r,a)=>{for(let i=a.length-1;i>0;i--){const j=r()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

/* ---------- 테마: 5레벨마다 바뀜 ---------- */
const THEMES=[
 {name:"돌 감옥",sky:0x8ec5ff,brick:[122,122,128],floor:[128,128,132],roof:[68,68,76],grass:[92,156,62],sand:[190,172,126]},
 {name:"사막 감옥",sky:0xf3cf94,brick:[196,160,98],floor:[164,138,96],roof:[120,92,58],grass:[214,190,128],sand:[222,200,140]},
 {name:"얼음 감옥",sky:0xcfe8f7,brick:[140,178,210],floor:[176,198,214],roof:[92,124,156],grass:[232,240,246],sand:[206,222,234]},
 {name:"정글 감옥",sky:0x7fb89a,brick:[98,120,84],floor:[108,112,92],roof:[52,70,48],grass:[44,118,48],sand:[120,104,66]},
 {name:"화산 감옥",sky:0x5a2018,brick:[104,50,46],floor:[84,70,72],roof:[48,26,28],grass:[74,40,36],sand:[112,62,44]},
 {name:"우주 감옥",sky:0x0b0c24,brick:[108,104,150],floor:[92,96,124],roof:[46,44,78],grass:[74,72,96],sand:[116,112,142]}];
const themeOf=lv=>THEMES[(lv-1)/5|0];

/* ---------- 레벨 생성 ---------- */
const box=(x1,y1,z1,x2,y2,z2,t)=>{for(let y=y1;y<=y2;y++)for(let z=z1;z<=z2;z++)for(let x=x1;x<=x2;x++)set(x,y,z,t)};
const walls=(x1,z1,x2,z2,top=4)=>{const t=B.BRICK;box(x1,1,z1,x2,top,z1,t);box(x1,1,z2,x2,top,z2,t);box(x1,1,z1,x1,top,z2,t);box(x2,1,z1,x2,top,z2,t)};
const doorway=(x1,z1,x2,z2,t=0)=>box(x1,1,z1,x2,3,z2,t);
const ROOMTYPES={
 "식당":(x,z)=>{for(let k=4;k<=16;k+=4)box(x+4,1,z+k,x+17,1,z+k,B.PLANK)},
 "세탁실":(x,z)=>{for(let k=4;k<=16;k+=4)box(x+k,1,z+5,x+k+1,2,z+15,B.WHITE)},
 "도서관":(x,z)=>{for(let k=4;k<=16;k+=4){box(x+3,1,z+k,x+8,3,z+k,B.PLANK);box(x+12,1,z+k,x+18,3,z+k,B.PLANK)}},
 "의무실":(x,z)=>{for(let k=4;k<=16;k+=6)for(const j of[5,12]){box(x+k,1,z+j,x+k+1,1,z+j+3,B.WHITE);box(x+k,1,z+j,x+k+1,1,z+j,B.RED)}},
 "작업장":(x,z)=>{for(let k=4;k<=16;k+=6){box(x+k,1,z+5,x+k+2,1,z+6,B.PLANK);box(x+k,1,z+12,x+k+2,2,z+13,B.METAL)}},
 "경비실":(x,z)=>{box(x+4,1,z+8,x+16,1,z+9,B.PLANK);box(x+6,1,z+14,x+14,3,z+14,B.METAL)},
 "창고":(x,z,r)=>{for(let k=0;k<16;k++){const a=x+4+(r()*13|0),b=z+4+(r()*12|0);box(a,1,b,a+1,1+(r()*3|0),b+1,B.PLANK)}},
 "체육관":(x,z)=>{box(x+4,0,z+4,x+17,0,z+16,B.RED);for(const k of[5,15])box(x+k,1,z+9,x+k,3,z+11,B.METAL)},
 "주방":(x,z)=>{box(x+4,1,z+5,x+16,1,z+6,B.METAL);box(x+4,1,z+12,x+16,1,z+13,B.WHITE)},
 "무기고":(x,z)=>{for(let k=4;k<=16;k+=3)box(x+k,1,z+5,x+k,3,z+15,B.METAL)},
 "샤워실":(x,z)=>{box(x+1,0,z+1,x+19,0,z+19,B.WHITE);for(let k=4;k<=16;k+=4)box(x+k,1,z+4,x+k,3,z+9,B.WHITE)},
 "온실":(x,z)=>{for(let k=4;k<=16;k+=4){box(x+4,0,z+k,x+17,0,z+k,B.GRASS);box(x+4,1,z+k,x+17,2,z+k,B.LEAF)}},
 "음악실":(x,z)=>{box(x+5,1,z+12,x+15,1,z+16,B.PLANK);box(x+7,2,z+14,x+10,2,z+15,B.METAL)},
 "면회실":(x,z)=>{box(x+4,1,z+10,x+17,4,z+10,B.BARS);box(x+4,1,z+9,x+17,1,z+9,B.PLANK)},
 "발전실":(x,z)=>{for(let k=4;k<=16;k+=6)box(x+k,1,z+5,x+k+1,3,z+12,B.METAL)},
 "교도소장실":(x,z)=>{box(x+4,0,z+5,x+17,0,z+15,B.RED);box(x+7,1,z+10,x+14,1,z+11,B.PLANK)}};
let L=null,original=null;
function generate(lv,seed){
  const r=rng(seed*31+lv*977),R=lv<=10?2:lv<=20?3:4;
  BE=50+26*(R-1);D=Math.ceil((BE+54)/16)*16;world=new Uint8Array(W*H*D);
  const o=BE-74,th={},rooms=[];
  L={lv,R,o,things:th,rooms,where:{},routes:[],cams:[],lasers:[],coins:[]};
  const put=(x,y,z,t,info)=>{set(x,y,z,t);th[key(x,y,z)]=info};
  let code="";for(let i=0;i<4;i++)code+=1+(r()*9|0);L.code=code;
  box(0,0,0,W-1,0,D-1,B.GRASS);box(8,0,8,103,0,104+o,B.SAND);
  box(10,0,10,101,0,BE,B.FLOOR);box(10,5,10,101,5,BE,B.ROOF);walls(10,10,101,BE);
  // 감방
  const block=r()<.5?10:59,ci=r()*6|0,cells=[];
  for(const x0 of[10,59]){
    walls(x0,10,x0+42,24);
    for(let i=0;i<7;i++){
      const x=x0+i*6,mine=x0===block&&i===ci;
      box(x,1,10,x,4,17,B.BRICK);box(x+1,1,17,x+5,4,17,B.BARS);doorway(x+2,17,x+3,17,mine?B.CELL:0);
      box(x+4,1,11,x+5,1,12,B.WHITE);box(x+4,1,13,x+5,1,13,B.RED);set(x+3,5,13,B.LAMP);
      if(!mine)cells.push(x);
    }
    box(x0+42,1,10,x0+42,4,17,B.BRICK);
    doorway(x0+18,24,x0+21,24);
  }
  doorway(52,20,52,22);doorway(59,20,59,22);
  const cx=block+ci*6;L.spawn=[cx+3.5,1,14.5];L.crack=[cx+6,14];
  box(cx+6,1,14,cx+6,2,15,B.CRACK);put(cx+1,1,11,B.CHEST,{q:"spoon"});
  shuffle(r,cells);put(cells[0]+1,1,11,B.CHEST,{digit:3});
  L.where.cell=(cells[0]<53?"A동":"B동")+" "+((cells[0]-(cells[0]<53?10:59))/6+1)+"번 감방";
  const nl=3+(lv/10|0);for(let i=1;i<=nl;i++)put(cells[i]+1,1,11,B.CHEST,{loot:1});
  // 방
  const slots=[];for(let q=0;q<R;q++)for(const x of[10,31,59,80])slots.push([x,30+26*q,q]);
  shuffle(r,slots);
  const names=shuffle(r,Object.keys(ROOMTYPES).slice(0,14));
  const green=lv>=11,two=lv>=21;
  slots.forEach(([x,z,q],i)=>{
    const role=i===0?"power":i===1?"warden":i===2?"blue":i<6?"note":i===6&&green?"green":i===7&&two?"power2":"";
    const name=role.startsWith("power")?"발전실":role==="warden"?"교도소장실":names.pop(),c=x+10;
    rooms.push({x,z,name,role});
    walls(x,z,x+21,z+20);
  });
  rooms.forEach((m,i)=>{
    const {x,z,role}=m,c=x+10,q=slots[i][2];
    const lock=role.startsWith("power")?B.BLUE:role==="warden"?B.CODE:role==="blue"&&green?B.GREEN:0;
    doorway(c-1,z,c+1,z,lock);
    if(!lock&&q<R-1)doorway(c-1,z+20,c+1,z+20);
    ROOMTYPES[m.name](x,z,r);
    const qx=x+20,qz=z+18;
    if(role==="blue"||role==="green"){put(qx,1,qz,B.CHEST,{q:role});L.where[role]=m.name}
    if(role==="note")put(qx,2,qz,B.NOTE,{digit:i-3}),L.where["n"+(i-3)]=m.name;
    if(role.startsWith("power"))put(x+10,2,z+19,B.LEVER,{lever:1});
    if(role==="warden")put(x+10,1,z+18,B.CHEST,{q:"card"});
    put(x+1,1,z+18,B.CHEST,{loot:1});
    if(r()<.45||lock)put(x+1,1,z+2,B.CHEST,{loot:lock?2:1});
  });
  for(let x=13;x<101;x+=6)for(let z=20;z<BE;z+=6)set(x,5,z,B.LAMP);
  doorway(54,BE,57,BE);
  // 마당
  const mir=r()<.5;
  for(const [x,z,w,d] of[[18,82,8,2],[34,92,2,8],[45,83,6,2],[62,88,2,8],[72,80,10,2],[88,90,8,2],[24,96,6,2],[76,97,8,2],[47,96,5,2],[61,98,5,2]]){const a=mir?112-x-w:x;box(a,1,z+o,a+w-1,3,z+o+d-1,B.BRICK)}
  walls(5,5,106,107+o,8);walls(6,6,105,106+o,8);
  for(const [x,z] of[[5,5],[102,5],[5,103+o],[102,103+o],[45,103+o],[62,103+o]]){box(x,1,z,x+4,9,z+4,B.BRICK);box(x+1,7,z,x+3,8,z+4,B.LAMP)}
  box(54,1,106+o,57,4,107+o,B.GATE);box(53,0,BE+1,58,0,D-1,B.FLOOR);
  for(let i=0;i<90;i++){const x=2+(r()*108|0),z=111+o+(r()*(D-113-o)|0);if(x>49&&x<62)continue;box(x-1,4,z-1,x+1,5,z+1,B.LEAF);set(x,6,z,B.LEAF);box(x,1,z,x,4,z,B.LOG)}
  // 경비 배치
  const Y=a=>a.map(([x,z])=>[mir?112-x:x,z+o]);
  const cor=[];for(let q=0;q<R;q++){const z=27.5+26*q;cor.push([[13,z],[50,z]],[[98,z],[62,z]])}
  const yard=[Y([[14,78],[52,78],[52,90],[14,90]]),Y([[60,78],[98,78],[98,94],[70,94],[70,78]]),Y([[43,101],[43,88],[58,88],[58,101]]),Y([[40,101.5],[14,101.5]]),Y([[70,101.5],[98,101.5]])];
  const mid=[[55.5,14],[55.5,BE-4]];
  const order=[cor[0],yard[2],cor[3],mid,yard[0],cor[1],yard[1],cor[2],...cor.slice(4),yard[3],yard[4]];
  order.slice(0,3+Math.ceil(lv*.5)).forEach(p=>L.routes.push({type:"guard",p}));
  const open=rooms.filter(m=>m.role===""||m.role==="note");
  for(let i=0;i<Math.min(open.length,Math.max(0,(lv-5)/4|0));i++){const {x,z}=open[i];L.routes.push({type:"guard",p:[[x+2.5,z+2.5],[x+19.5,z+2.5],[x+19.5,z+17.5],[x+2.5,z+17.5]]})}
  for(let i=0;i<Math.max(0,(lv-7)/4|0);i++){const q=i%R,z=26.3+26*q+(i>=R?2.2:0);L.routes.push({type:"dog",p:i%2?[[98,z],[13,z]]:[[13,z],[98,z]]})}
  const cs=[];for(let q=0;q<R;q++)cs.push([11.5,27.5+26*q,1],[100.5,27.5+26*q,-1]);
  shuffle(r,cs).slice(0,Math.max(0,(lv-1)/3|0)).forEach(c=>L.cams.push(c));
  const ls=[];for(let q=0;q<R;q++){const z=26*q;ls.push({x:47.5,z1:25+z,z2:30+z,ax:"x"},{x:64.5,z1:25+z,z2:30+z,ax:"x"},{z:38.5+z,x1:53,x2:59,ax:"z"})}
  shuffle(r,ls).slice(0,Math.max(0,(lv-4)/3|0)).forEach((l,i)=>{l.ph=i*.9;L.lasers.push(l)});
  // 코인: 걸어서 갈 수 있는 칸에만
  const pass=(x,z)=>[1,2].every(y=>[0,B.CRACK,B.BLUE,B.GREEN,B.CODE,B.CELL].includes(get(x,y,z)));
  const seen=new Set([cx+3+14*W]),st=[[cx+3,14]],free=[];
  while(st.length){const [x,z]=st.pop();if(!get(x,1,z))free.push([x,z]);for(const [a,b] of[[1,0],[-1,0],[0,1],[0,-1]]){const i=x+a,k=z+b,id=i+k*W;if(inB(i,1,k)&&!seen.has(id)&&pass(i,k)){seen.add(id);st.push([i,k])}}}
  for(let i=0;i<40+lv;i++)L.coins.push(pick(r,free));
  L.free=free;
  original=world.slice();
}

/* ---------- 텍스처 (직접 그림) ---------- */
const TS=16,NT=32,atlas=document.createElement("canvas");atlas.width=TS*NT;atlas.height=TS;
const a=atlas.getContext("2d");
function tex(i,base,noise,deco){
  const ox=i*TS;let s=i*97+13;a.clearRect(ox,0,TS,TS);const r=()=>(s=(s*16807)%2147483647)/2147483647;
  for(let y=0;y<TS;y++)for(let x=0;x<TS;x++){const n=(r()-.5)*noise;a.fillStyle=`rgb(${base.map(c=>Math.max(0,Math.min(255,c+n))|0)})`;a.fillRect(ox+x,y,1,1)}
  const R=(c,x,y,w,h)=>{a.fillStyle=c;a.fillRect(ox+x,y,w,h)};
  if(deco)deco(R,ox);
}

function drawAtlas(T){
const bricks=R=>{for(let y=3;y<16;y+=4)R("#4a4a4e",0,y,16,1);for(let y=0;y<16;y+=4)R("#4a4a4e",(y%8)?4:11,y,1,3)};
tex(1,T.grass,45);
tex(2,T.floor,22,R=>{R("#6a6a6e",0,0,16,1);R("#6a6a6e",0,0,1,16)});
tex(3,T.brick,28,bricks);
tex(4,T.roof,20);
tex(5,[0,0,0],0,(R,ox)=>{a.clearRect(ox,0,16,16);for(const x of[1,6,11]){R("#9aa0a8",x,0,2,16);R("#5b6068",x+2,0,1,16)}R("#7b8088",0,2,16,1);R("#7b8088",0,13,16,1)});
tex(6,T.brick,28,R=>{bricks(R);[[7,1],[8,2],[8,3],[9,4],[8,5],[7,6],[6,7],[7,8],[8,9],[10,10],[11,11],[10,12],[9,13],[9,14],[5,8],[4,9],[3,9],[11,5],[12,4]].forEach(p=>R("#151515",p[0],p[1],2,1))});
tex(7,[164,122,70],24,R=>{for(let y=3;y<16;y+=4)R("#6d4f2a",0,y,16,1)});
tex(8,[170,115,45],20,R=>{R("#4a3010",0,0,16,1);R("#4a3010",0,15,16,1);R("#4a3010",0,0,1,16);R("#4a3010",15,0,1,16);R("#4a3010",0,6,16,1);R("#ffd94a",6,5,4,4)});
tex(9,[50,95,200],25,R=>{R("#17306e",1,1,14,1);R("#17306e",1,1,1,14);R("#ffd94a",11,8,3,3)});
tex(10,[105,108,118],18,R=>{R("#222",4,3,8,10);for(let x=5;x<11;x+=2)for(let y=6;y<12;y+=2)R("#eee",x,y,1,1);R("#4f4",5,4,6,1)});
tex(11,[70,74,80],15,R=>{for(let i=-16;i<16;i+=8)for(let y=0;y<16;y++)R("#e8b91c",((i+y)%16+16)%16,y,3,1);R("#222",0,0,16,2)});
tex(12,[122,122,128],25,R=>{R("#333",4,9,8,5);R("#8a5a2a",9,3,2,7);R("#e33",8,2,4,3)});
tex(13,[122,122,128],25,R=>{R("#333",4,9,8,5);R("#8a5a2a",5,3,2,7);R("#3e3",4,2,4,3)});
tex(14,[122,122,128],25,R=>{R("#f4edd0",3,2,10,12);for(let y=4;y<13;y+=2)R("#555",5,y,6,1)});
tex(15,[255,224,130],50);
tex(16,[52,110,44],70);
tex(17,[100,74,44],30,R=>{for(let x=2;x<16;x+=4)R("#4d371f",x,0,1,16)});
tex(18,[218,220,226],14);
tex(19,[170,45,45],20);
tex(20,T.sand,26);
tex(21,[0,0,0],0,(R,ox)=>{a.clearRect(ox,0,16,16);for(const x of[0,4,8,12])R("#c9a227",x,0,2,16);R("#8c6d12",0,7,16,3);R("#222",7,7,2,3)});
tex(22,[92,102,108],14,R=>{R("#333",2,3,12,1);R("#333",2,6,12,1);R("#333",2,9,12,1);R("#fc3",3,12,2,2);R("#3f6",7,12,2,2)});
tex(23,[95,70,40],20,R=>{R("#1c1208",2,2,12,11);R("#4a3010",0,0,16,1);R("#4a3010",0,15,16,1)});
tex(24,[45,150,70],25,R=>{R("#16592a",1,1,14,1);R("#16592a",1,1,1,14);R("#ffd94a",11,8,3,3)});

atex.needsUpdate=true}
const atex=new THREE.CanvasTexture(atlas);atex.magFilter=atex.minFilter=THREE.NearestFilter;atex.generateMipmaps=false;

/* ---------- 화면 ---------- */
const renderer=new THREE.WebGLRenderer({antialias:false});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.setSize(innerWidth,innerHeight);$("view").appendChild(renderer.domElement);
const scene=new THREE.Scene();scene.background=new THREE.Color(0x8ec5ff);scene.fog=new THREE.Fog(0x8ec5ff,45,95);
const camera=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,.08,140);camera.rotation.order="YXZ";
addEventListener("resize",()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)});
const mat=new THREE.MeshBasicMaterial({map:atex,vertexColors:true,alphaTest:.5,side:THREE.DoubleSide});
const FACES=[[[1,0,0],[[1,0,1],[1,0,0],[1,1,0],[1,1,1]],.72],[[-1,0,0],[[0,0,0],[0,0,1],[0,1,1],[0,1,0]],.72],[[0,1,0],[[0,1,1],[1,1,1],[1,1,0],[0,1,0]],1],[[0,-1,0],[[0,0,0],[1,0,0],[1,0,1],[0,0,1]],.5],[[0,0,1],[[0,0,1],[1,0,1],[1,1,1],[0,1,1]],.86],[[0,0,-1],[[1,0,0],[0,0,0],[0,1,0],[1,1,0]],.86]];
const clear=t=>t===0||t===B.BARS||t===B.CELL;
const chunks={};
function build(cx,cz){
  const id=cx+"_"+cz;if(chunks[id]){scene.remove(chunks[id]);chunks[id].geometry.dispose()}
  const p=[],uv=[],col=[],ix=[];
  for(let y=0;y<H;y++)for(let z=cz*16;z<cz*16+16;z++)for(let x=cx*16;x<cx*16+16;x++){
    const t=get(x,y,z);if(!t||!inB(x,y,z))continue;
    for(const [n,vs,sh] of FACES){
      const nb=get(x+n[0],y+n[1],z+n[2]);
      if(!clear(nb)||(nb===t&&clear(t)))continue;
      if(y===0&&n[1]<0)continue;
      const b=p.length/3,u0=(t+.002)/NT,u1=(t+.998)/NT;
      vs.forEach(v=>{p.push(x+v[0],y+v[1],z+v[2]);const s=t===B.LAMP?1:sh;col.push(s,s,s)});
      uv.push(u0,0,u1,0,u1,1,u0,1);ix.push(b,b+1,b+2,b,b+2,b+3);
    }
  }
  const g=new THREE.BufferGeometry();
  g.setAttribute("position",new THREE.Float32BufferAttribute(p,3));g.setAttribute("uv",new THREE.Float32BufferAttribute(uv,2));g.setAttribute("color",new THREE.Float32BufferAttribute(col,3));g.setIndex(ix);
  g.computeBoundingSphere();
  scene.add(chunks[id]=new THREE.Mesh(g,mat));
}
const buildAll=()=>{for(let cx=0;cx<W/16;cx++)for(let cz=0;cz<D/16;cz++)build(cx,cz)};
function change(x,y,z,t){set(x,y,z,t);const s=new Set();for(const [dx,dz] of[[0,0],[1,0],[-1,0],[0,1],[0,-1]])s.add(((x+dx)>>4)+"_"+((z+dz)>>4));s.forEach(k=>{const [i,j]=k.split("_").map(Number);if(chunks[k])build(i,j)})}


function clearChunks(){for(const k in chunks){scene.remove(chunks[k]);chunks[k].geometry.dispose();delete chunks[k]}}

/* ---------- 업그레이드 20종 ---------- */
const UP=[
 ["speed","👟","운동화","이동 속도 +6%",5,30],
 ["jump","🦘","점프 훈련","더 높이 점프",3,40],
 ["sneak","🐾","살금살금 달인","살금살금 걷는 속도 +15%",5,20],
 ["camo","🦎","위장술","경비 시야 거리 -4%",5,40],
 ["calm","🧘","침착함","발각 게이지 상승 -7%",5,40],
 ["recover","💨","빠른 회복","발각 게이지 감소 +25%",5,25],
 ["dig","🥄","숟가락 강화","벽 파는 속도 +30%",5,15],
 ["bag","🎒","큰 가방","같은 아이템 보관 +1개",5,25],
 ["coin","💰","코인 지갑","얻는 코인 +15%",5,35],
 ["chest","📦","보물 감각","지도에 상자와 쪽지 표시",1,80],
 ["radar","📡","경비 레이더","지도에 경비 표시 (25칸 → 50칸 → 전체)",3,45],
 ["reach","🦾","긴 팔","손 닿는 거리 +0.7칸",3,25],
 ["long","⏳","지속 시간","아이템 효과 시간 +12%",5,35],
 ["luck","🍀","행운","상자에서 아이템이 하나 더 나올 확률 +12%",5,35],
 ["grace","🛡️","보호 시간","잡힌 뒤 들키지 않는 시간 +1.5초",3,25],
 ["starter","🎁","시작 선물","레벨 시작 때 무작위 아이템 +1개",3,60],
 ["lock","🔓","자물쇠 기술","레벨마다 색깔 문을 열쇠 없이 +1번 열기",2,120],
 ["memory","🧠","암기력","시작부터 비밀번호 숫자를 +1개 알기",2,90],
 ["hack","💻","카메라 해킹","카메라 감지 거리 -12%",5,25],
 ["laser","🥽","레이저 저항","레이저에 닿을 때 게이지 -15%",5,25],
 /* 추가 19종 */
 ["wage","💼","알바 수당","모든 알바비 +15%",Infinity,30],
 ["overtime","⏱️","연장 근무","알바 시간 +2초",Infinity,25],
 ["tip","🎩","단골 손님","알바비 한 번 더 받을 확률 +8% (100%가 넘으면 확정)",Infinity,35],
 ["discount","🏷️","단골 할인","상점 가격 -4%",5,45],
 ["clear","🏆","탈출 상금","레벨 탈출 보상 +10%",5,40],
 ["perfect","🌟","완벽한 탈출","한 번도 안 잡히면 코인 +15",5,30],
 ["interest","🏦","은행 이자","탈출할 때 가진 코인의 +2% (최대 100)",5,50],
 ["pickup","🫳","넓은 손","코인 줍는 거리 +0.6칸",5,20],
 ["more","✨","코인 풍년","감옥에 놓인 코인 +8개",5,40],
 ["lootc","🗃️","상자 전문가","상자에서 나오는 코인 +30%",5,25],
 ["insure","🚑","보험","레벨마다 처음 잡혔을 때 코인 +15",5,20],
 ["reuse","♻️","알뜰살뜰","아이템이 닳지 않을 확률 +4%",5,45],
 ["stunU","🌙","깊은 잠","경비가 기절하거나 자는 시간 +10%",5,35],
 ["slowG","🦥","게으른 경비","경비 이동 속도 -3%",5,40],
 ["nap","😴","경비 낮잠","레벨 시작 때 경비 +1명이 40초 동안 잠",5,35],
 ["dogU","🐕","개 조련사","경비견 시야 거리 -10%",5,30],
 ["camS","📷","녹슨 카메라","카메라 도는 속도 -10%",5,20],
 ["lasT","🔻","레이저 방전","레이저가 꺼져 있는 시간 +0.3초",5,25],
 ["air","🪂","멀리뛰기","공중에서 움직이는 속도 +8%",5,20]];
/* ---------- 아이템 30종 ---------- */
const sec=(k,t)=>()=>{S.fx[k]=t*(1+.12*u("long"));return true};
const near=(R,f)=>{let n=0;for(const g of guards)if(Math.hypot(g.x-S.pos[0],g.z-S.pos[2])<R&&f(g)!==false)n++;return n};
const dur=t=>t*(1+.12*u("long"));
const sdur=t=>dur(t)*(1+.1*u("stunU"));
const lure=(x,z,R,t)=>{for(const g of guards)if(g.type!=="cam"&&Math.hypot(g.x-x,g.z-z)<R){g.lure=dur(t);const l=Math.hypot(x-g.x,z-g.z)||1;g.dx=(x-g.x)/l;g.dz=(z-g.z)/l}};
const SOFT=[B.BRICK,B.CRACK,B.BARS,B.PLANK,B.CELL,B.METAL,B.WHITE,B.RED,B.LEAF];
const inside=(x,y,z)=>y>0&&y<5&&x>9&&x<102&&z>9&&z<103+L.o;
const ITEMS=[
 ["choco","🍫","초코바","15초 동안 속도 +40%",15,sec("fast",15)],
 ["energy","🥤","에너지 음료","8초 동안 속도 +80%",25,sec("turbo",8)],
 ["jumpP","🧪","점프 물약","12초 동안 두 칸 높이 점프",20,sec("jump",12)],
 ["invis","👻","투명 물약","8초 동안 아무도 나를 못 봄",50,sec("invis",8)],
 ["uniform","🥸","경비 제복","20초 동안 시야 거리 절반",40,sec("uniform",20)],
 ["smoke","🌫️","연막탄","주변 12칸 경비의 눈을 8초 가림",30,()=>near(12,g=>{g.blind=dur(8)})||no("주변에 경비가 없습니다.")],
 ["flash","💥","섬광탄","주변 10칸 경비를 6초 기절",35,()=>near(10,g=>{g.stun=sdur(6)})||no("주변에 경비가 없습니다.")],
 ["dart","🎯","수면 다트","바라보는 경비 한 명을 20초 재움",30,()=>{let best=null,bd=26;const d=lookDir();for(const g of guards){if(g.type==="cam")continue;const x=g.x-camera.position.x,y=g.type==="dog"?1.5-camera.position.y:2-camera.position.y,z=g.z-camera.position.z,l=Math.hypot(x,y,z);if(l<bd&&(x*d.x+y*d.y+z*d.z)/l>.9&&lineClear(g.x,2,g.z)){bd=l;best=g}}if(!best)return no("경비를 바라보고 사용하세요.");best.stun=sdur(20);return true}],
 ["emp","🔌","EMP 장치","20초 동안 카메라와 레이저 정지",35,sec("emp",20)],
 ["stone","🪨","돌멩이","바라보는 곳에 던져 경비 시선을 7초 끌기",8,()=>{const t=rayEnd(18);lure(t.x,t.z,20,7);return true}],
 ["clock","⏰","자명종","여기 두면 5초 뒤 울려 30칸 경비의 시선을 끎",15,()=>{S.alarm={x:S.pos[0],z:S.pos[2],t:5};return true}],
 ["bone","🦴","뼈다귀","주변 25칸 경비견을 20초 멈춤",15,()=>near(25,g=>{if(g.type!=="dog")return false;g.stun=sdur(20)})||no("주변에 경비견이 없습니다.")],
 ["pick1","🗝️","만능열쇠","바라보는 파란 문·초록 문 열기",70,()=>{const h=target();if(!h||(h.b!==B.BLUE&&h.b!==B.GREEN))return no("색깔 문을 바라보고 사용하세요.");openDoor(h);return true}],
 ["tnt","🧨","다이너마이트","바라보는 벽을 3칸 넓이로 폭파 (외벽 제외)",60,()=>{const h=target();if(!h)return no("벽을 바라보고 사용하세요.");let n=0;for(let x=-1;x<2;x++)for(let y=-1;y<2;y++)for(let z=-1;z<2;z++){const p=[h.x+x,h.y+y,h.z+z];if(inside(...p)&&SOFT.includes(get(...p))){alter(...p,0);n++}}if(!n)return no("이건 부술 수 없습니다.");beep(60,.6);lure(h.x,h.z,15,4);return true}],
 ["pickaxe","⛏️","곡괭이","바라보는 블록 한 개를 조용히 부숨",20,()=>{const h=target();if(!h||!inside(h.x,h.y,h.z)||!SOFT.includes(h.b))return no("부술 수 있는 블록을 바라보세요.");alter(h.x,h.y,h.z,0);return true}],
 ["block","🟫","나무 블록","바라보는 곳에 블록 놓기",5,()=>{const h=target();if(!h||!h.prev)return no("블록을 놓을 곳을 바라보세요.");const [x,y,z]=h.prev;if(get(x,y,z)||y<1)return no("여기에는 놓을 수 없습니다.");set(x,y,z,B.PLANK);const bad=solid(...S.pos);set(x,y,z,0);if(bad)return no("너무 가깝습니다.");alter(x,y,z,B.PLANK);return true}],
 ["pearl","🔮","순간이동 구슬","바라보는 방향으로 최대 14칸 순간이동",40,()=>{const t=rayEnd(14),d=lookDir();for(let k=.5;k<4;k+=.25){const p=[t.x-d.x*k,Math.max(1,Math.floor(t.y-d.y*k-.5)),t.z-d.z*k];if(!solid(...p)){S.pos=p;vy=0;return true}}return no("이동할 자리가 없습니다.")}],
 ["flag","🚩","귀환 깃발","여기에 꽂으면 다음에 잡혔을 때 여기서 부활",35,()=>{S.flag=S.pos.slice();return true}],
 ["bail","📜","석방 증서","잡히는 순간 자동으로 한 번 막아 줌",60,()=>no("가지고만 있으면 자동으로 쓰입니다.")],
 ["xray","🕶️","투시 안경","25초 동안 벽 너머 경비가 보임",20,sec("xray",25)],
 ["radio","📻","무전기","40초 동안 모든 경비를 지도에 표시",15,sec("radio",40)],
 ["detector","🧭","보물 탐지기","60초 동안 상자와 쪽지를 지도에 표시",15,sec("detect",60)],
 ["hint","💡","비밀 쪽지","비밀번호 숫자 하나를 바로 알아냄",50,()=>{const i=S.digits.findIndex(v=>v==null);if(i<0)return no("이미 모두 알고 있습니다.");learn(i);return true}],
 ["slow","🐌","느림보 가루","15초 동안 경비 속도 절반",30,sec("slow",15)],
 ["freeze","🧊","얼음 폭탄","모든 경비를 5초 동안 얼림",45,()=>{guards.forEach(g=>g.stun=Math.max(g.stun,sdur(5)));return true}],
 ["carton","📦","종이 상자","25초 동안 가만히 있으면 들키지 않음",25,sec("carton",25)],
 ["socks","🧦","조용한 양말","20초 동안 발각 게이지가 60% 천천히 오름",20,sec("socks",20)],
 ["magnet","🧲","자석","30초 동안 10칸 안의 코인을 끌어옴",15,sec("magnet",30)],
 ["lucky","🪙","행운의 동전","60초 동안 코인 2배",20,sec("double",60)],
 ["tea","🍵","진정차","발각 게이지를 바로 0으로",15,()=>{alertLv=0;return true}],
 /* 추가 40종 */
 ["chili","🌶️","매운 고추","5초 동안 속도 2.2배",20,sec("fire",5)],
 ["coffee","☕","커피","40초 동안 속도 +20%",15,sec("coffee",40)],
 ["banana","🍌","바나나 껍질","밟은 경비가 미끄러져 10초 기절",10,()=>trap("🍌",1.2,10,0xffe040)],
 ["glue","🍯","끈끈이","밟은 경비가 25초 동안 붙음",20,()=>trap("🍯",1.3,25,0xd08a20)],
 ["net","🕸️","그물 덫","한 명이 밟으면 3칸 안 모두 15초 묶임",25,()=>trap("🕸️",1.5,15,0xeeeeee,3)],
 ["donut","🍩","도넛 미끼","경비원이 발견하면 30초 동안 먹음 (경비견 제외)",15,()=>trap("🍩",2.5,30,0xff8ac0,0,"guard")],
 ["spring","🌀","스프링 신발","15초 동안 네 칸 높이 점프",30,sec("spring",15)],
 ["feather","🪶","깃털","25초 동안 천천히 떨어져 멀리 뛰기",12,sec("feather",25)],
 ["jet","🚀","제트팩","점프를 누르고 있으면 5초 동안 날기",45,sec("jet",5)],
 ["holo","🧍","홀로그램","바라보는 곳에 분신을 띄워 30칸 경비 시선을 12초 끎",25,()=>{const t=rayEnd(22);lure(t.x,t.z,30,12);return true}],
 ["firework","🎆","폭죽","모든 경비가 7초 동안 하늘만 봄",45,()=>{guards.forEach(g=>{if(g.type!=="cam")g.blind=dur(7)});beep(1500,.4);return true}],
 ["pepper","🌬️","후추 가루","모든 경비견이 20초 동안 못 봄",18,()=>{const d=guards.filter(g=>g.type==="dog");if(!d.length)return no("이 레벨에는 경비견이 없습니다.");d.forEach(g=>g.blind=dur(20));return true}],
 ["whistle","📯","교대 나팔","30칸 안 경비를 순찰 시작점으로 돌려보냄",25,()=>near(30,g=>{if(!g.route)return false;g.x=g.route[0][0];g.z=g.route[0][1];g.i=1})||no("주변에 경비가 없습니다.")],
 ["gas","💤","수면 가스","주변 15칸 경비를 15초 재움",50,()=>near(15,g=>{if(g.type==="cam")return false;g.stun=sdur(15)})||no("주변에 경비가 없습니다.")],
 ["taser","⚡","전기 장갑","5칸 안 경비를 35초 기절",30,()=>near(5,g=>{if(g.type==="cam")return false;g.stun=sdur(35)})||no("경비에게 더 가까이 가야 합니다.")],
 ["laptop","💻","해킹 노트북","가장 가까운 카메라를 이 레벨 동안 끔",25,()=>{const c=nearest(guards.filter(g=>g.type==="cam"&&!g.dead));if(!c)return no("끌 카메라가 없습니다.");c.dead=true;S.dead.push(c.id);return true}],
 ["mirror","🪞","거울","가장 가까운 레이저를 이 레벨 동안 없앰",25,()=>{const l=nearest(lasers.filter(l=>!l.dead));if(!l)return no("없앨 레이저가 없습니다.");l.dead=true;S.dead.push(l.id);return true}],
 ["remote","🎮","레이저 리모컨","60초 동안 모든 레이저 끄기",25,sec("laserOff",60)],
 ["spray","🎨","스프레이","60초 동안 모든 카메라 가리기",25,sec("camOff",60)],
 ["pill","🫀","강심장","40초 동안 발각 게이지가 3배 빨리 줄어듦",15,sec("heart",40)],
 ["mask","🎭","가면","8초 동안 발각 게이지가 오르지 않음",35,sec("mask",8)],
 ["shadow","🌑","그림자 망토","20초 동안 살금살금 걸으면 안 보임",35,sec("shadow",20)],
 ["drill","🪛","전동 드릴","바라보는 쪽으로 5칸 길이 굴 뚫기",55,()=>{const h=target();if(!h)return no("벽을 바라보고 사용하세요.");const [dx,dz]=axis();let n=0;for(let k=0;k<5;k++){const x=h.x+dx*k,z=h.z+dz*k;if([1,2].some(y=>{const b=get(x,y,z);return !inside(x,y,z)||(b&&!SOFT.includes(b))}))break;for(const y of[1,2])if(get(x,y,z)){alter(x,y,z,0);n++}}return n>0||no("이건 뚫을 수 없습니다.")}],
 ["wall","🧱","조립식 벽","앞에 3칸 넓이 벽을 세워 시야 막기",15,()=>{const [dx,dz]=axis(),x0=Math.floor(S.pos[0])+dx*2,z0=Math.floor(S.pos[2])+dz*2;let n=0;for(let k=-1;k<2;k++)for(const y of[1,2,3]){const x=x0+(dz?k:0),z=z0+(dx?k:0);if(inside(x,y,z)&&!get(x,y,z)){alter(x,y,z,B.PLANK);n++}}return n>0||no("여기에는 세울 수 없습니다.")}],
 ["hammer","🔨","왕망치","20초 동안 벽을 클릭 한 번에 부숨",80,sec("hammer",20)],
 ["hackcard","💳","해킹 카드","교도소장실 문을 비밀번호 없이 열기",110,()=>{const h=target();if(!h||h.b!==B.CODE)return no("교도소장실 문을 바라보고 사용하세요.");openDoor(h);return true}],
 ["fuse","🔧","원격 차단기","발전기 레버 하나를 멀리서 내리기",120,()=>{for(const k in L.things){const [x,y,z]=k.split(",").map(Number);if(get(x,y,z)===B.LEVER){alter(x,y,z,B.LEVERON);S.power--;return true}}return no("이미 전원이 꺼져 있습니다.")}],
 ["compass","🧿","목표 나침반","60초 동안 열쇠·쪽지·레버를 지도에 표시",20,sec("goal",60)],
 ["scope","🔭","망원경","20초 동안 멀리 크게 보기",8,sec("zoom",20)],
 ["lamp","🔦","손전등","90초 동안 더 먼 곳까지 보기",8,sec("lamp",90)],
 ["exit","🚪","비밀 통로","마당으로 나가는 문 앞으로 순간이동",55,()=>{const p=[56,1,BE-2.5];if(solid(...p))return no("통로가 막혀 있습니다.");S.pos=p;vy=0;return true}],
 ["rewind","⏪","되감기 시계","5초 전 자리로 돌아가고 게이지 0",35,()=>{if(!hist.length)return no("아직 되감을 수 없습니다.");const p=hist[0];if(solid(...p))return no("돌아갈 자리가 막혔습니다.");S.pos=p.slice();hist=[];vy=0;alertLv=0;return true}],
 ["pig","🐷","돼지 저금통","이 레벨을 탈출하면 80코인",45,()=>{S.pig++;return true}],
 ["treasure","🗺️","보물 지도","감옥에 코인 20개가 더 나타남",25,()=>{if(S.extra.length>90)return no("코인이 이미 가득합니다.");moreCoins(20);return true}],
 ["juice","🧃","연장 주스","지금 켜진 모든 효과 +8초",20,()=>{let n=0;for(const k in S.fx)if(S.fx[k]>0){S.fx[k]+=8;n++}return n>0||no("켜진 효과가 없습니다.")}],
 ["stop","⌛","시간 정지","6초 동안 경비·카메라·레이저 모두 정지",80,sec("stop",6)],
 ["robot","🤖","로봇 친구","40초 동안 따라다니며 4칸 안 경비를 기절시킴",60,sec("robot",40)],
 ["charm","🪬","행운 부적","이 레벨에서 한 번은 잡혀도 횟수에 안 들어감",25,()=>{S.charm++;return true}],
 ["fogm","☁️","안개 기계","30초 동안 모든 감시 거리 -40%",35,sec("fog",30)],
 ["coinmap","🔍","코인 돋보기","45초 동안 코인을 지도에 표시",10,sec("coinmap",45)]];
const nearest=a=>{let b=null,m=1e9;for(const g of a){const d=Math.hypot((g.x??(g.x1+g.x2)/2)-S.pos[0],(g.z??(g.z1+g.z2)/2)-S.pos[2]);if(d<m){m=d;b=g}}return b};
const axis=()=>{const d=lookDir();return Math.abs(d.x)>Math.abs(d.z)?[Math.sign(d.x),0]:[0,Math.sign(d.z)]};
const trap=(ic,r,t,c,area=0,who="")=>{S.traps.push({x:S.pos[0],z:S.pos[2],y:S.pos[1],ic,r,t,c,area,who});return true};
let hist=[],histT=0,sneaking=false;
function moreCoins(n){for(let i=0;i<n;i++){const c=pick(Math.random,L.free);S.extra.push(c);coins.push({x:c[0]+.5,z:c[1]+.5,got:false})}}
const IT=Object.fromEntries(ITEMS.map(i=>[i[0],i]));
const FXN={fast:"🍫 빠름",turbo:"🥤 질주",jump:"🧪 점프",invis:"👻 투명",uniform:"🥸 제복",emp:"🔌 EMP",xray:"🕶️ 투시",radio:"📻 무전",detect:"🧭 탐지",slow:"🐌 느림",carton:"📦 상자",socks:"🧦 양말",magnet:"🧲 자석",double:"🪙 2배",fire:"🌶️ 불꽃 질주",coffee:"☕ 커피",spring:"🌀 스프링",feather:"🪶 깃털",jet:"🚀 제트팩",laserOff:"🎮 레이저 끔",camOff:"🎨 카메라 가림",heart:"🫀 강심장",mask:"🎭 가면",shadow:"🌑 그림자",hammer:"🔨 왕망치",goal:"🧿 나침반",zoom:"🔭 망원경",lamp:"🔦 손전등",stop:"⌛ 시간 정지",robot:"🤖 로봇",fog:"☁️ 안개",coinmap:"🔍 돋보기"};

/* ---------- 저장 ---------- */
const SAVE="block-prison-save-1";
let P={unlocked:1,coins:30,up:{},bag:{choco:1,stone:2,smoke:1},diff:1,best:{},fav:[],job:{},jobLv:{}};
try{const d=JSON.parse(localStorage.getItem(SAVE));if(d)P=Object.assign(P,d)}catch(e){}
const save=()=>{try{localStorage.setItem(SAVE,JSON.stringify(P))}catch(e){}};
const u=k=>P.up[k]||0,cap=()=>3+u("bag");
const addCoins=n=>{n=Math.round(n*(1+.15*u("coin"))*(S.fx.double>0?2:1));P.coins+=n;return n};
const won=n=>Math.round(n).toLocaleString("ko-KR");
const price=c=>Math.ceil(c*(1-.04*u("discount")));
const owned=()=>{const o=ITEMS.filter(i=>P.bag[i[0]]>0),f=i=>P.fav.includes(i[0])?0:1;return o.sort((a,b)=>f(a)-f(b))};
const addItem=(k,n=1)=>{const c=P.bag[k]||0,m=Math.min(n,cap()-c);if(m>0)P.bag[k]=c+m;return m>0};

/* ---------- 진행 상태 ---------- */
const fresh=(lv,seed)=>({lv,seed,inv:{},digits:[null,null,null,null],power:lv>=21?2:1,picks:u("lock"),caught:0,time:0,pos:[0,1,0],yaw:-Math.PI/2,pitch:0,changed:[],got:[],fx:{},flag:null,alarm:null,earn:0,traps:[],dead:[],extra:[],pig:0,charm:0,on:false});
let S=fresh(1,1),paused=true,vy=0,ground=false,alertLv=0,mine=0,grace=0,moving=false,laserCd=0;
function alter(x,y,z,t){change(x,y,z,t);S.changed.push([x,y,z,t]);mapDirty=true}
const no=s=>{say(s);return false};
const DM=[.78,1,1.2];
const stats=()=>({spd:(1.6+S.lv*.045)*DM[P.diff]*(1-.03*u("slowG")),range:(7.5+S.lv*.2)*DM[P.diff]*(1-.04*u("camo"))*(S.fx.uniform>0?.5:1)*(S.fx.fog>0?.6:1),rate:(.5+S.lv*.03)*DM[P.diff]*(1-.07*u("calm"))*(S.fx.socks>0?.4:1)});

/* ---------- 경비·경비견·카메라·레이저 ---------- */
const cube=(w,h,d,c,x,y,z,g)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),new THREE.MeshBasicMaterial({color:c}));m.position.set(x,y,z);g.add(m);return m};
let guards=[],lasers=[],coins=[],coinMesh=null,actors=new THREE.Group();scene.add(actors);
const flagM=new THREE.Group();cube(.08,1.6,.08,0x7a5a30,0,.8,0,flagM);cube(.6,.4,.05,0xe03030,.33,1.35,0,flagM);scene.add(flagM);
const trapM=Array.from({length:12},()=>{const m=cube(.7,.14,.7,0xffffff,0,0,0,scene);m.visible=false;return m});
const robotM=new THREE.Group();cube(.5,.45,.4,0xb8c4d0,0,0,0,robotM);cube(.12,.12,.04,0x20e0ff,-.12,.05,.21,robotM);cube(.12,.12,.04,0x20e0ff,.12,.05,.21,robotM);cube(.05,.25,.05,0x555555,0,.33,0,robotM);cube(.12,.12,.12,0xff4040,0,.48,0,robotM);robotM.visible=false;scene.add(robotM);
function spawnActors(){
  scene.remove(actors);actors.traverse(m=>{if(m.geometry){m.geometry.dispose();m.material.dispose()}});
  actors=new THREE.Group();scene.add(actors);guards=[];lasers=[];
  const mk=(type,x,z)=>{
    const g=new THREE.Group(),legs=[];
    if(type==="guard"){
      legs.push(cube(.24,.75,.28,0x22262e,-.14,.38,0,g),cube(.24,.75,.28,0x22262e,.14,.38,0,g));
      cube(.58,.68,.32,0x24477d,0,1.09,0,g);cube(.16,.62,.2,0x1b355e,-.38,1.1,0,g);cube(.16,.62,.2,0x1b355e,.38,1.1,0,g);
      cube(.46,.42,.46,0xd9a77c,0,1.66,0,g);cube(.52,.14,.52,0x14233f,0,1.93,0,g);
      cube(.08,.08,.02,0x111111,-.11,1.7,.24,g);cube(.08,.08,.02,0x111111,.11,1.7,.24,g);cube(.1,.1,.02,0xffd94a,-.15,1.25,.17,g);
    }else if(type==="dog"){
      legs.push(cube(.12,.4,.12,0x4a3018,-.15,.2,.3,g),cube(.12,.4,.12,0x4a3018,.15,.2,.3,g));cube(.12,.4,.12,0x4a3018,-.15,.2,-.3,g);cube(.12,.4,.12,0x4a3018,.15,.2,-.3,g);
      cube(.42,.38,.9,0x8a5c2e,0,.58,0,g);cube(.38,.36,.36,0x6b4420,0,.85,.55,g);cube(.2,.16,.2,0x2a1a0c,0,.78,.8,g);cube(.1,.16,.06,0x2a1a0c,-.13,1.08,.5,g);cube(.1,.16,.06,0x2a1a0c,.13,1.08,.5,g);cube(.44,.08,.1,0xd02020,0,.72,.36,g);
    }else{cube(.35,.3,.6,0x3a3f48,0,.45,0,g);cube(.2,.2,.06,0xff3030,0,.45,.32,g);cube(.1,.4,.1,0x222222,0,.8,-.1,g)}
    const cone=new THREE.Mesh(new THREE.CircleGeometry(1,20,-Math.PI/2-.9,1.8),new THREE.MeshBasicMaterial({color:0xffee55,transparent:true,opacity:.15,depthWrite:false,side:THREE.DoubleSide}));
    cone.rotation.x=-Math.PI/2;cone.position.y=type==="cam"?-2.96:.04;g.add(cone);
    const mark=new THREE.Mesh(new THREE.BoxGeometry(.5,1,.5),new THREE.MeshBasicMaterial({color:0xff3344,transparent:true,opacity:.55,depthTest:false}));mark.position.y=type==="cam"?.5:1;mark.visible=false;g.add(mark);
    actors.add(g);
    const o={type,g,legs,cone,mark,x,z,dx:0,dz:1,i:1,wait:0,t:0,stun:0,blind:0,lure:0};guards.push(o);return o;
  };
  L.routes.forEach(r=>{mk(r.type,r.p[0][0],r.p[0][1]).route=r.p});
  L.cams.forEach(([x,z,d])=>{const c=mk("cam",x,z);c.id="c"+x+"_"+z;c.dead=S.dead.includes(c.id);c.base=d>0?Math.PI/2:-Math.PI/2;c.t=x+z});
  L.lasers.forEach(l=>{
    const g=new THREE.Group();
    for(let y=1.3;y<4;y+=.6){const m=l.ax==="x"?cube(.06,.06,l.z2-l.z1,0xff2020,l.x,y,(l.z1+l.z2)/2,g):cube(l.x2-l.x1,.06,.06,0xff2020,(l.x1+l.x2)/2,y,l.z,g)}
    const id="l"+l.ph;actors.add(g);lasers.push({...l,g,id,dead:S.dead.includes(id)});
  });
  const geo=new THREE.BoxGeometry(.32,.32,.08);
  coinMesh=new THREE.InstancedMesh(geo,new THREE.MeshBasicMaterial({color:0xffd23c}),L.coins.length+130);coinMesh.frustumCulled=false;actors.add(coinMesh);
  coins=L.coins.concat(S.extra).map(([x,z],i)=>({x:x+.5,z:z+.5,got:S.got.includes(i)}));
}
function resetGuards(){guards.forEach(g=>{if(g.route){g.x=g.route[0][0];g.z=g.route[0][1];g.i=1}g.wait=g.stun=g.lure=g.blind=0})}
const opaque=(x,y,z)=>{const t=get(Math.floor(x),Math.floor(y),Math.floor(z));return t&&!clear(t)};
function lineClear(x,y,z){const c=camera.position,d=Math.hypot(x-c.x,y-c.y,z-c.z),n=Math.ceil(d*5);for(let i=1;i<n;i++){const k=i/n;if(opaque(c.x+(x-c.x)*k,c.y+(y-c.y)*k,c.z+(z-c.z)*k))return false}return true}
function sees(g,R){
  if(g.stun>0||g.blind>0||S.fx.stop>0||(S.fx.shadow>0&&sneaking)||S.fx.invis>0||(S.fx.carton>0&&!moving))return 0;
  const ey=g.type==="cam"?4.4:g.type==="dog"?1.9:2.6,p=S.pos,tx=p[0]-g.x,ty=p[1]+1.2-ey,tz=p[2]-g.z,dist=Math.hypot(tx,tz);
  if(dist>R)return 0;
  if((g.type==="cam"||dist>1.4)&&(tx*g.dx+tz*g.dz)/(dist||1)<.62)return 0;
  const n=Math.ceil(dist*5);
  for(let i=1;i<n;i++){const k=i/n;if(opaque(g.x+tx*k,ey+ty*k,g.z+tz*k))return 0}
  return 1.5-dist/R;
}
function updateGuards(dt,sneak){
  const d=stats();let seen=0;const stop=S.fx.stop>0,emp=S.fx.emp>0||stop;
  for(const g of guards){
    for(const k of["stun","blind","lure"])if(g[k]>0)g[k]-=dt;
    const R=(g.type==="cam"?(9+S.lv*.1)*(1-.12*u("hack"))*(S.fx.fog>0?.6:1):d.range*(g.type==="dog"?.65*(1-.1*u("dogU")):1))*(sneak?.7:1);
    const off=g.type==="cam"&&(emp||g.dead||S.fx.camOff>0);
    if(S.fx.robot>0&&g.type!=="cam"&&g.stun<=0&&Math.hypot(g.x-S.pos[0],g.z-S.pos[2])<4){g.stun=sdur(6);beep(700,.1)}
    if(g.type==="cam"){
      if(!off&&g.stun<=0){g.t+=dt*.7*(1-.1*u("camS"));const a=g.base+Math.sin(g.t)*.95;g.dx=Math.sin(a);g.dz=Math.cos(a)}
    }else if(stop||g.stun>0||g.lure>0||g.watch){}
    else if(g.wait>0)g.wait-=dt;
    else{
      const [tx,tz]=g.route[g.i],dx=tx-g.x,dz=tz-g.z,l=Math.hypot(dx,dz),sp=d.spd*(g.type==="dog"?1.7:1)*(S.fx.slow>0?.5:1);
      if(l<.15){g.i=(g.i+1)%g.route.length;g.wait=g.type==="dog"?.4:1.2}
      else{const m=Math.min(l,sp*dt);g.dx=dx/l;g.dz=dz/l;g.x+=g.dx*m;g.z+=g.dz*m;g.t+=dt*sp*4}
    }
    g.g.position.set(g.x,g.type==="cam"?4:1,g.z);g.g.rotation.y=Math.atan2(g.dx,g.dz);
    g.g.rotation.z=g.stun>0&&g.type!=="cam"?.5:0;
    if(g.legs.length){g.legs[0].rotation.x=Math.sin(g.t)*.6;g.legs[1].rotation.x=-g.legs[0].rotation.x}
    g.cone.visible=!(off||g.stun>0||g.blind>0);g.cone.scale.setScalar(R);g.mark.visible=S.fx.xray>0;
    const s=off||grace>0?0:sees(g,R);
    g.watch=s>0;if(s&&g.type!=="cam"){const x=S.pos[0]-g.x,z=S.pos[2]-g.z,l=Math.hypot(x,z)||1;g.dx=x/l;g.dz=z/l}
    g.cone.material.color.setHex(s?0xff3322:0xffee55);seen=Math.max(seen,s);
  }
  laserCd-=dt;
  for(const l of lasers){
    const on=!emp&&!l.dead&&!(S.fx.laserOff>0)&&(S.time+l.ph)%(4.2+.3*u("lasT"))<2.3;l.g.visible=on;
    if(on&&laserCd<=0&&grace<=0&&!(S.fx.invis>0)&&!(S.fx.mask>0)){
      const [x,,z]=S.pos,hit=l.ax==="x"?Math.abs(x-l.x)<.35&&z>l.z1&&z<l.z2:Math.abs(z-l.z)<.35&&x>l.x1&&x<l.x2;
      if(hit){laserCd=1;alertLv+=.55*(1-.15*u("laser"));beep(1200,.25);say("🔴 레이저에 닿았다!",1.5)}
    }
  }
  if(grace>0)grace-=dt;if(S.fx.mask>0)seen=0;
  alertLv=Math.max(0,alertLv+(seen?seen*d.rate*(sneak?.6:1):-.6*(1+.25*u("recover"))*(S.fx.heart>0?3:1))*dt);
  $("alert").style.display=alertLv>.02?"block":"none";$("fill").style.width=Math.min(100,alertLv*100)+"%";
  if(alertLv>=1)caught();
}
function toCell(){S.pos=(S.flag||L.spawn).slice();S.yaw=-Math.PI/2;S.pitch=0;vy=0;alertLv=0;grace=3+1.5*u("grace")}
function caught(){
  if(P.bag.bail>0){P.bag.bail--;alertLv=0;grace=4+1.5*u("grace");guards.forEach(g=>{if(g.type!=="cam")g.stun=4});say("📜 석방 증서가 나를 구했다! 지금 도망치자!",4);ui();return}
  const safe=S.charm>0;if(safe)S.charm--;else{if(!S.caught&&u("insure")){P.coins+=15*u("insure");save()}S.caught++}const f=S.flag;toCell();S.flag=null;resetGuards();beep(90,.5);
  say(f?"🚨 붙잡혔지만 귀환 깃발 자리에서 부활했습니다!":"🚨 붙잡혔습니다! 독방으로 끌려왔어요. (모은 물건과 열어 둔 길은 그대로입니다)",5);ui();
}

/* ---------- 상호작용 ---------- */
let msgT;
function say(s,t=3.5){const m=$("msg");m.innerHTML=s;m.style.display="block";clearTimeout(msgT);msgT=setTimeout(()=>m.style.display="none",t*1000)}
function beep(f,d=.12){try{beep.c=beep.c||new AudioContext();const c=beep.c,o=c.createOscillator(),g=c.createGain();o.type="square";o.frequency.value=f;g.gain.setValueAtTime(.04,c.currentTime);g.gain.exponentialRampToValueAtTime(.001,c.currentTime+d);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+d)}catch(e){}}
const _d=new THREE.Vector3(),lookDir=()=>camera.getWorldDirection(_d);
function ray(max){
  const d=lookDir(),c=camera.position;let prev=null;
  for(let t=0;t<max;t+=.04){const x=Math.floor(c.x+d.x*t),y=Math.floor(c.y+d.y*t),z=Math.floor(c.z+d.z*t),b=get(x,y,z);if(b)return{x,y,z,b,prev,t};prev=[x,y,z]}
  return null;
}
const target=()=>ray(4+.7*u("reach"));
function rayEnd(max){const h=ray(max),t=h?h.t:max,d=lookDir(),c=camera.position;return{x:c.x+d.x*t,y:c.y+d.y*t,z:c.z+d.z*t}}
const HINT={[B.CHEST]:"상자 열기",[B.NOTE]:"쪽지 읽기",[B.BLUE]:"파란 문 열기",[B.GREEN]:"초록 문 열기",[B.CODE]:"비밀번호 입력",[B.GATE]:"정문 열기",[B.LEVER]:"전원 레버 내리기",[B.LEVERON]:"전원 꺼짐",[B.CELL]:"잠긴 감방 문",[B.OPEN]:"빈 상자"};
const hintFor=h=>!h?"":h.b===B.CRACK?(S.inv.spoon?"꾹 눌러서 파기":"금이 간 벽… 팔 도구가 필요해"):HINT[h.b]||"";
function openDoor(h){
  const q=[[h.x,h.y,h.z]],t=h.b;alter(h.x,h.y,h.z,0);
  while(q.length){const [x,y,z]=q.pop();for(const f of FACES){const n=f[0],i=x+n[0],j=y+n[1],k=z+n[2];if(get(i,j,k)===t){alter(i,j,k,0);q.push([i,j,k])}}}
  beep(220,.3);
}
const QN={spoon:"튼튼한 <b>숟가락</b>을 찾았다! 감방 벽의 금 간 곳을 꾹 눌러 파 보자.",blue:"<b>파란 열쇠</b> 획득! 파란 문을 열 수 있다.",green:"<b>초록 열쇠</b> 획득! 초록 문을 열 수 있다.",card:"<b>빨간 카드</b> 획득! 정문을 열 수 있는 카드다."};
function use(){
  const h=target();if(!h)return;
  const info=L.things[key(h.x,h.y,h.z)];
  if(S.fx.hammer>0&&SOFT.includes(h.b)&&inside(h.x,h.y,h.z)){alter(h.x,h.y,h.z,0);beep(120,.1);return ui()}
  if(h.b===B.CHEST&&info){
    alter(h.x,h.y,h.z,B.OPEN);beep(880,.2);
    if(info.digit!=null)learn(info.digit);
    else if(info.q){S.inv[info.q]=1;say(QN[info.q],5)}
    else{
      const n=info.loot+(Math.random()<.12*u("luck")?1:0),out=[];
      for(let i=0;i<n;i++){const it=pick(Math.random,ITEMS);if(addItem(it[0]))out.push(it[1]+" "+it[2]);else out.push("💰 "+addCoins(10)+"코인 (가방이 꽉 참)")}
      const c=addCoins((5+S.lv+(Math.random()*6|0))*(1+.3*u("lootc")));out.push("💰 "+c+"코인");say("상자: "+out.join(" · "),4);save();
    }
  }else if(h.b===B.NOTE){learn(info.digit);alter(h.x,h.y,h.z,0)}
  else if(h.b===B.BLUE||h.b===B.GREEN){
    const k=h.b===B.BLUE?"blue":"green",n=k==="blue"?"파란":"초록";
    if(S.inv[k]){openDoor(h);say(n+" 문이 열렸다.")}
    else if(S.picks>0){S.picks--;openDoor(h);say("🔓 자물쇠 기술로 "+n+" 문을 땄다!")}
    else say(`잠겨 있다. ${n} 열쇠가 필요하다. (${L.where[k]}을 찾아보자)`);
  }
  else if(h.b===B.CODE){entry="";$("code").textContent="____";padDoor=h;show("pad")}
  else if(h.b===B.LEVER){alter(h.x,h.y,h.z,B.LEVERON);S.power--;beep(110,.6);say(S.power?"⚡ 발전기 하나가 꺼졌다. 하나 더 남았다!":"⚡ 철컥! 정문의 전원이 꺼졌다.")}
  else if(h.b===B.GATE){
    if(S.power)say("정문에 전기가 흐른다! 발전실의 레버를 먼저 내려야 한다.");
    else if(!S.inv.card)say("카드 인식기가 있다. 교도소장의 빨간 카드가 필요하다.");
    else{openDoor(h);say("정문이 열렸다! 밖으로 달려!",5)}
  }else if(h.b===B.CELL)say("단단히 잠겨 있다. 다른 길을 찾아야 한다…");
  ui();
}
function learn(i){S.digits[i]=L.code[i];beep(660,.2);say(`쪽지: "비밀번호 <b>${i+1}번째</b> 숫자는 <b>${L.code[i]}</b>"`,5)}
function useItem(k){
  if(!(P.bag[k]>0)||!S.on)return;
  if(IT[k][5]()){if(Math.random()>=.04*u("reuse"))P.bag[k]--;beep(520,.15);if(k!=="hint")say(IT[k][1]+" "+IT[k][2]+" 사용!",1.8);save()}
  ui();
}
let entry="",padDoor=null;
function press(k){
  if(k==="닫기")return play();
  entry=k==="지움"?"":entry+k;beep(500,.05);$("code").textContent=(entry+"____").slice(0,4);
  if(entry.length>=4){
    if(entry===L.code){openDoor(padDoor);play();say("삐빅! 교도소장실 문이 열렸다.");ui()}
    else{beep(90,.4);entry="";$("code").textContent="땡!"}
  }
}
for(const k of[1,2,3,4,5,6,7,8,9,"지움",0,"닫기"]){const b=document.createElement("button");b.textContent=k;b.style.width="64px";$("keys").appendChild(b);b.onclick=()=>press(k)}

/* ---------- 화면 전환 ---------- */
const SCREENS=["start","menu","shop","pad","end","job"];
function show(id){paused=true;holding=false;SCREENS.forEach(s=>$(s).classList.toggle("hidden",s!==id));if(document.pointerLockElement)document.exitPointerLock();if(id==="start")levelUI()}
function play(){SCREENS.forEach(s=>$(s).classList.add("hidden"));paused=false;document.activeElement&&document.activeElement.blur();ui()}
let shopBack="start",tab="U",bagMode=false;
function openShop(back,t,bag){shopBack=back;tab=t;bagMode=!!bag;show("shop");shopUI()}
function shopUI(){
  $("tabU").textContent="업그레이드 "+UP.length;$("tabI").textContent="아이템 "+ITEMS.length;$("shT").textContent=bagMode?"🎒 가방":"🛒 상점";$("shC").textContent="💰 "+won(P.coins);
  $("tabU").style.display=$("tabI").style.display=bagMode?"none":"";$("tabU").classList.toggle("sel",tab==="U");$("tabI").classList.toggle("sel",tab==="I");
  const g=$("shG");g.innerHTML="";
  const card=(ic,name,sub,desc,label,dis,fn,ex)=>{const d=document.createElement("div");d.className="card";d.innerHTML=`<span class="ic">${ic}</span><span class="tx"><b>${name}</b> <small>${sub}</small><br>${desc}</span>`;const b=document.createElement("button");b.textContent=label;b.disabled=dis;b.onclick=fn;if(ex){const e=document.createElement("button");e.textContent=ex[0];e.title="빠른 칸에 놓기";e.onclick=ex[1];d.appendChild(e)}d.appendChild(b);g.appendChild(d)};
  if(bagMode){
    const own=owned();
    if(!own.length)g.textContent="가방이 비어 있습니다. 상자를 열거나 상점에서 사 보세요.";
    own.forEach(i=>card(i[1],i[2],"×"+P.bag[i[0]],i[3],i[0]==="bail"?"자동":"사용",i[0]==="bail",()=>{play();useItem(i[0])},[P.fav.includes(i[0])?"⭐":"☆",()=>{const f=P.fav.indexOf(i[0]);f<0?P.fav.push(i[0]):P.fav.splice(f,1);save();shopUI()}]));
    if(own.length){const t=document.createElement("div");t.textContent="☆를 누르면 그 아이템이 1~8번 칸 앞쪽에 놓입니다.";t.style.gridColumn="1/-1";g.prepend(t)}
  }else if(tab==="U")UP.forEach(([k,ic,n,d,max,c])=>{const l=u(k),cost=price(c*(l+1)),full=l>=max;card(ic,n,max===Infinity?"Lv "+l+" · 무한":l+"/"+max,d,full?"최대":"💰"+won(cost),full||P.coins<cost,()=>{P.coins-=cost;P.up[k]=l+1;beep(900,.15);save();shopUI()})});
  else ITEMS.forEach(([k,ic,n,d,c])=>{const h=P.bag[k]||0,full=h>=cap();card(ic,n,h+"/"+cap(),d,full?"가득":"💰"+price(c),full||P.coins<price(c),()=>{P.coins-=price(c);addItem(k);beep(900,.1);save();shopUI()})});
}
function levelUI(){
  $("coin0").textContent="💰 "+won(P.coins);
  $("diffs").innerHTML="";["쉬움","보통","어려움"].forEach((n,i)=>{const b=document.createElement("button");b.textContent=n;b.className=P.diff===i?"sel":"";b.onclick=()=>{P.diff=i;save();levelUI()};$("diffs").appendChild(b)});
  $("lvls").innerHTML="";
  for(let i=1;i<=MAXLV;i++){const b=document.createElement("button"),t=themeOf(i);b.dataset.lv=i;b.disabled=i>P.unlocked;b.textContent=i>P.unlocked?"🔒"+i:i;b.title=t.name;b.style.background=`rgb(${t.brick.map(c=>c*.7|0)})`;if(i===P.unlocked)b.className="sel";b.onclick=()=>startLevel(i);$("lvls").appendChild(b)}
}
$("shop0").onclick=()=>openShop("start","U");$("eShop").onclick=()=>openShop("end","U");$("mShop").onclick=()=>openShop("menu","U");$("mBag").onclick=()=>openShop("menu","I",true);
$("tabU").onclick=()=>{tab="U";shopUI()};$("tabI").onclick=()=>{tab="I";shopUI()};
$("shX").onclick=()=>shopBack==="play"?play():show(shopBack);
$("mGo").onclick=play;$("mCell").onclick=()=>{S.flag=null;toCell();resetGuards();play()};$("mRe").onclick=()=>startLevel(S.lv);$("mLv").onclick=$("eLv").onclick=()=>show("start");
$("eNext").onclick=()=>startLevel(Math.min(MAXLV,S.lv+1));$("menuB").onclick=()=>{if(!paused)show("menu")};
document.addEventListener("pointerlockchange",()=>{if(!document.pointerLockElement&&!paused)show("menu")});

/* ---------- 알바 6종 ---------- */
let jobBack="start",J=null;
const el=(t,c,p)=>{const e=document.createElement(t);if(c)e.className=c;p&&p.appendChild(e);return e};
const tap=(b,f)=>{b.onpointerdown=e=>{e.preventDefault();f()};b.onkeydown=e=>{if(!e.repeat&&(e.key==="Enter"||e.key===" ")){e.preventDefault();f()}}};
const pts=n=>{if(!J)return;J.score=Math.max(0,J.score+n);beep(n>0?760:140,.06)};
const grid=(A,cols,n)=>{const g=el("div","g",A);g.style.gridTemplateColumns=`repeat(${cols},1fr)`;return Array.from({length:n},()=>el("button","",g))};
const JOBS=[
 ["dish","🍽️","설거지","더러운 접시를 세 번 눌러 반짝이게 닦기",.9,A=>{
  grid(A,4,12).forEach(b=>{let d=3;const draw=()=>{b.textContent=d?"🍽️":"✨";b.style.background=["#3a7","#8a7a50","#75562c","#56380f"][d]};draw();tap(b,()=>{if(!d)return;d--;draw();if(d)beep(400,.03);else{pts(1);setTimeout(()=>{d=3;draw()},450)}})})}],
 ["laundry","🧺","빨래 분류","빨래에 적힌 색 바구니를 누르기 (키보드 1·2·3)",1,A=>{
  const C=[["빨강","#c33"],["파랑","#36c"],["초록","#2a8a3a"]],big=el("div","big",A);let c=0;const next=()=>{c=Math.random()*3|0;big.textContent=pick(Math.random,["👕","👖","🧦","🧤","👗"]);const l=el("div","",big);l.textContent=C[c][0];l.style.cssText="font-size:26px;font-weight:700;background:"+C[c][1]};
  const go=i=>{pts(i===c?1:-1);next()};grid(A,3,3).forEach((b,i)=>{b.textContent=C[i][0];b.style.fontSize="20px";b.style.background=C[i][1];tap(b,()=>go(i))});J.key=e=>{const i="123".indexOf(e.key);if(i>=0&&e.key)go(i)};next()}],
 ["book","📚","책 정리","1번부터 12번까지 순서대로 누르기",.8,A=>{
  const bs=grid(A,4,12);let n=1;const deal=()=>{n=1;const o=shuffle(Math.random,[1,2,3,4,5,6,7,8,9,10,11,12]);bs.forEach((b,i)=>{b.textContent=o[i];b.style.visibility="visible"})};
  bs.forEach(b=>tap(b,()=>{if(+b.textContent===n){b.style.visibility="hidden";pts(1);if(++n>12){pts(3);deal()}}else pts(-1)}));deal()}],
 ["cook","🍳","주방 보조","주문서에 나온 재료를 왼쪽부터 차례로 누르기",.9,A=>{
  const F=["🥕","🥚","🧅","🍅","🧀","🥩"],big=el("div","big",A);big.style.fontSize="42px";let o=[],n=0;const draw=()=>{big.innerHTML=o.map((f,i)=>`<span style="opacity:${i<n?.2:1}">${f}</span>`).join(" ")},next=()=>{n=0;o=Array.from({length:3+Math.random()*3|0},()=>pick(Math.random,F));draw()};
  grid(A,3,6).forEach((b,i)=>{b.textContent=F[i];tap(b,()=>{if(o[n]===F[i]){n++;pts(1);if(n===o.length)next();else draw()}else{n=0;pts(-1);draw()}})});next()}],
 ["brick","🧱","벽돌 쌓기","벽돌이 초록 칸에 올 때 누르기 (스페이스 가능)",2,A=>{
  const t=el("div","",A),z=el("div","",t),k=el("div","",t),b=el("button","",A);t.id="track";z.id="zone";k.id="brk";b.textContent="놓기!";b.style.cssText="display:block;margin:auto;padding:18px 60px;font-size:22px";
  let x=0,v=70,a=40,w=22;const next=()=>{w=Math.max(10,22-J.score*.35);a=5+Math.random()*(88-w);v=Math.sign(v)*Math.min(150,70+J.score*2.5);z.style.left=a+"%";z.style.width=w+"%"};
  const hit=()=>{const c=x+2;if(c>=a&&c<=a+w){pts(Math.abs(c-a-w/2)<w/6?2:1);next()}else pts(-1)};tap(b,hit);J.key=e=>{if(e.code==="Space"&&e.target!==b){e.preventDefault();hit()}};
  J.tick=dt=>{x+=v*dt;if(x>95){x=95;v=-Math.abs(v)}if(x<0){x=0;v=Math.abs(v)}k.style.left=x+"%"};next()}],
 ["mouse","🐭","쥐 잡기","쥐만 누르기! 고양이를 누르면 감점",1.4,A=>{
  const bs=grid(A,3,9),st=bs.map(()=>({t:0,k:""}));let n=.3;const draw=i=>bs[i].textContent=st[i].k||"⚫";bs.forEach((b,i)=>{draw(i);tap(b,()=>{const k=st[i].k;if(!k)return;pts(k==="🐭"?1:-2);st[i].k="";draw(i)})});
  J.tick=dt=>{st.forEach((s,i)=>{if(s.k&&(s.t-=dt)<=0){s.k="";draw(i)}});if((n-=dt)<=0){n=.38+Math.random()*.25;const i=Math.random()*9|0;if(!st[i].k){st[i].k=Math.random()<.22?"🐱":"🐭";st[i].t=.95;draw(i)}}}}]];
const payRate=()=>(1+.15*u("wage"))*(1+.04*(P.unlocked-1));
/* 알바 구매 가격, 알바별 무한 업그레이드: 레벨마다 알바비 +20% */
const JOBCOST={dish:30,laundry:80,book:150,cook:250,brick:400,mouse:600};
const jl=k=>P.jobLv[k]||0,jobPay=j=>j[4]*(1+.2*(jl(j[0])-1))*payRate(),jobUp=k=>Math.round((20+JOBCOST[k]*.1)*Math.pow(jl(k),1.4));
function openJobs(back){jobBack=back;show("job");jobList()}
function jobList(msg){
  J=null;$("jT").textContent="💼 알바";$("jC").textContent="💰 "+won(P.coins);$("jX").textContent="닫기";$("jobInfo").innerHTML=msg||"알바를 코인으로 사면 계속 일할 수 있어요. ⬆ 버튼은 그 알바의 알바비 +20%이고, 끝없이 올릴 수 있습니다.";
  const A=$("jobA");A.innerHTML="";const g=el("div","grid",A);
  JOBS.forEach(j=>{
    const k=j[0],l=jl(k),d=el("div","card",g),buy=(c,f)=>()=>{if(P.coins<c)return;P.coins-=c;P.jobLv[k]=l+1;beep(900,.15);save();ui();jobList(f)};
    d.innerHTML=`<span class="ic">${l?j[1]:"🔒"}</span><span class="tx"><b>${j[2]}</b> <small>${l?`Lv ${l} · 최고 ${P.job[k]||0}점`:"아직 안 산 알바"}</small><br>${j[3]}<br><small>1점에 💰 ${(l?jobPay(j):j[4]*payRate()).toFixed(1)}</small></span>`;
    const v=el("span","",d);v.style.cssText="display:grid;gap:4px;flex:none";
    if(!l){const c=JOBCOST[k],b=el("button","",v);b.textContent="구매 💰"+won(c);b.disabled=P.coins<c;b.dataset.buy=k;b.onclick=buy(c,`${j[1]} ${j[2]} 알바를 샀습니다! 이제 시작할 수 있어요.`);return}
    const b=el("button","",v);b.textContent="시작";b.dataset.job=k;b.onclick=()=>startJob(j);
    const c=jobUp(k),q=el("button","",v);q.textContent="⬆ 💰"+won(c);q.title="알바비 +20%";q.disabled=P.coins<c;q.dataset.up=k;q.onclick=buy(c,`${j[1]} ${j[2]} Lv ${l+1}! 알바비가 올랐습니다.`);
  });
}
function startJob(j){
  J={j,score:0,t:20+2*u("overtime"),key:null,tick:null,w:0};$("jT").textContent=j[1]+" "+j[2];$("jX").textContent="끝내고 받기";$("jobA").innerHTML="";j[5]($("jobA"));
  if(document.activeElement)document.activeElement.blur();
}
function jobStep(dt){
  if(J.tick)J.tick(dt);J.t-=dt;$("jobInfo").innerHTML=`<span>⏱ ${Math.max(0,J.t).toFixed(1)}초</span><span>점수 ${J.score}</span>`;
  if(J.t<=0){const j=J.j,sc=J.score,ch=.08*u("tip"),tip=sc>0?Math.floor(ch)+(Math.random()<ch%1?1:0):0,pay=Math.round(sc*jobPay(j)*(1+tip));P.coins+=pay;P.job[j[0]]=Math.max(P.job[j[0]]||0,sc);save();ui();beep(1000,.3);jobList(`<span>${j[1]} ${j[2]} 끝! ${sc}점 → 알바비 💰 ${won(pay)}${tip?` (단골 손님 ${tip+1}배!)`:""}</span>`)}
}
addEventListener("keydown",e=>{if(J&&J.key&&!e.repeat)J.key(e)});
$("jX").onclick=()=>{if(J){J.t=0;return}jobBack==="end"?show("end"):show(jobBack)};
$("job0").onclick=()=>openJobs("start");$("mJob").onclick=()=>openJobs("menu");$("eJob").onclick=()=>openJobs("end");

function ui(){
  const own=owned().slice(0,8);
  $("inv").innerHTML="";own.forEach((i,n)=>{const b=document.createElement("button");b.className="slot";b.title=i[2]+": "+i[3];b.innerHTML=`<i>${n+1}</i><span class="ic">${i[1]}</span><em>${P.bag[i[0]]}</em>`;b.onclick=()=>{if(!paused)useItem(i[0]);b.blur()};$("inv").appendChild(b)});
  const miss=S.digits.map((v,i)=>v==null?(i===3?L.where.cell:L.where["n"+i]):0).filter(Boolean),w=L.where;
  const [cx,cz]=L.crack;let g;
  if(!S.inv.spoon)g="내 감방의 상자를 열자";
  else if(get(cx,1,cz)===B.CRACK&&get(cx,1,cz+1)===B.CRACK)g="금 간 벽을 꾹 눌러 파고 옆 감방으로 나가자";
  else if(S.lv>=11&&!S.inv.green&&!S.inv.blue)g=w.green+"에서 초록 열쇠를 찾자";
  else if(!S.inv.blue&&S.power)g=w.blue+"에서 파란 열쇠를 찾자";
  else if(S.power)g="발전실(파란 문)의 레버를 내리자"+(S.lv>=21?` (남은 ${S.power}개)`:"");
  else if(!S.inv.card&&miss.length)g="비밀번호 쪽지를 모으자: "+miss.join(", ");
  else if(!S.inv.card)g="교도소장실에서 빨간 카드를 챙기자";
  else g="남쪽 정문으로 탈출!";
  const ks=[["spoon","🥄"],["green","🟢"],["blue","🔵"],["card","🟥"]].filter(k=>S.inv[k[0]]).map(k=>k[1]).join(" ");
  $("goal").innerHTML=`<b>레벨 ${S.lv}</b> ${themeOf(S.lv).name} · 💰 ${won(P.coins)}<br><b>목표</b> ${g}<br>비밀번호 <b style="letter-spacing:4px">${S.digits.map(v=>v??"?").join("")}</b> ${ks}`;
}

/* ---------- 지도 ---------- */
const mapC=$("map"),mc=mapC.getContext("2d"),baseC=document.createElement("canvas"),bc=baseC.getContext("2d");let mapDirty=true,mapShow=null;
function drawMap(){
  const loot=u("chest")||S.fx.detect>0;
  if(mapDirty||mapShow!==!!loot){
    mapDirty=false;mapShow=!!loot;
    for(let z=0;z<D;z++)for(let x=0;x<W;x++){
      const t=get(x,1,z),f=get(x,0,z),lt=t===B.CHEST||get(x,2,z)===B.NOTE;
      bc.fillStyle=t===B.BLUE?"#37f":t===B.GREEN?"#2c6":t===B.CODE?"#f80":t===B.GATE?"#fd0":t===B.CRACK?"#f5f":lt&&loot?"#fe3":t&&t!==B.CHEST&&t!==B.OPEN?"#ccc":f===B.GRASS?"#3c6b30":f===B.SAND?"#8d815f":"#444";
      bc.fillRect(x,z,1,1);
    }
  }
  const k=3;mc.setTransform(k,0,0,k,0,0);mc.imageSmoothingEnabled=false;mc.drawImage(baseC,0,0);
  mc.font="bold 4.6px sans-serif";mc.textAlign="center";mc.lineWidth=1.2;mc.strokeStyle="#000";mc.fillStyle="#fff";
  const txt=(s,x,y)=>{mc.strokeText(s,x,y);mc.fillText(s,x,y)};
  L.rooms.forEach(r=>txt(r.name,r.x+10.5,r.z+12));txt("A동 감방",31,16);txt("B동 감방",80,16);txt("정문 ▼",56,BE+28);
  const rr=S.fx.radio>0?999:[0,25,50,999][u("radar")];
  if(rr)guards.forEach(g=>{if(Math.hypot(g.x-S.pos[0],g.z-S.pos[2])<rr){mc.fillStyle=g.type==="cam"?"#f9f":g.type==="dog"?"#fa4":"#f33";mc.fillRect(g.x-1.5,g.z-1.5,3,3)}});
  if(S.fx.coinmap>0){mc.fillStyle="#ffd23c";coins.forEach(c=>c.got||mc.fillRect(c.x-.8,c.z-.8,1.6,1.6))}
  if(S.fx.goal>0)for(const k in L.things){const i=L.things[k],[x,y,z]=k.split(",").map(Number),b=get(x,y,z);if((i.q||i.lever||i.digit!=null)&&[B.CHEST,B.NOTE,B.LEVER].includes(b)){mc.fillStyle="#f4f";mc.beginPath();mc.arc(x+.5,z+.5,2.2,0,7);mc.fill()}}
  if(S.flag){mc.fillStyle="#f0f";mc.fillRect(S.flag[0]-1,S.flag[2]-1,3,3)}
  const [x,,z]=S.pos,fx=-Math.sin(S.yaw),fz=-Math.cos(S.yaw);
  mc.fillStyle="#0ff";mc.beginPath();mc.moveTo(x+fx*5,z+fz*5);mc.lineTo(x-fx*2-fz*3,z-fz*2+fx*3);mc.lineTo(x-fx*2+fz*3,z-fz*2-fx*3);mc.fill();
}
const toggleMap=()=>mapC.classList.toggle("big");mapC.onclick=toggleMap;

/* ---------- 조작 ---------- */
const keys={};let holding=false,joy=[0,0],sneakT=false;
addEventListener("keydown",e=>{
  if(e.code==="Space"&&!paused)e.preventDefault();
  if(!$("pad").classList.contains("hidden")&&!e.repeat){if(/^[0-9]$/.test(e.key))press(e.key);else if(e.key==="Backspace")press("지움");else if(e.key==="Escape")play();return}
  if(e.repeat)return;
  if(e.code==="KeyP"&&!$("menu").classList.contains("hidden"))return play();
  if(e.code==="KeyI"&&bagMode&&!$("shop").classList.contains("hidden"))return $("shX").click();
  if(paused)return;
  keys[e.code]=true;
  if(e.code==="KeyE"){holding=true;use()}
  if(e.code==="KeyM")toggleMap();
  if(e.code==="KeyP"||e.code==="Escape")show("menu");
  if(e.code==="KeyI")openShop("play","I",true);
  const n=/^Digit([1-8])$/.exec(e.code);if(n){const i=owned()[n[1]-1];if(i)useItem(i[0])}
});
addEventListener("keyup",e=>{keys[e.code]=false;if(e.code==="KeyE")holding=false});
addEventListener("blur",()=>{for(const k in keys)keys[k]=false;holding=false});
const look=(dx,dy,s)=>{S.yaw-=dx*s;S.pitch=Math.max(-1.5,Math.min(1.5,S.pitch-dy*s))};
const cv=renderer.domElement;let drag=null;
const locked=()=>document.pointerLockElement===cv;
cv.addEventListener("pointerdown",e=>{
  if(paused)return;
  if(locked()){holding=true;use();return}
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,moved:0,t:performance.now()};holding=e.pointerType!=="touch";try{cv.setPointerCapture(e.pointerId)}catch(_){}
  if(e.pointerType==="mouse"&&cv.requestPointerLock){try{const p=cv.requestPointerLock();p&&p.catch&&p.catch(()=>{})}catch(_){}}
});
cv.addEventListener("pointermove",e=>{
  if(locked()||!drag||e.pointerId!==drag.id)return;
  const dx=e.clientX-drag.x,dy=e.clientY-drag.y;drag.x=e.clientX;drag.y=e.clientY;drag.moved+=Math.abs(dx)+Math.abs(dy);
  if(drag.moved>8)holding=false;
  look(dx,dy,.005);
});
const up=e=>{if(drag&&e.pointerId===drag.id){if(drag.moved<8&&performance.now()-drag.t<400&&!paused)use();drag=null;holding=false}else if(locked())holding=false};
addEventListener("pointerup",up);addEventListener("pointercancel",up);
addEventListener("mousemove",e=>{if(locked()&&!paused)look(e.movementX,e.movementY,.0025)});
if(matchMedia("(pointer:coarse)").matches){
  $("touch").classList.remove("hidden");$("menuB").textContent="☰ 메뉴";
  const st=$("stick");let sid=null;
  const move=e=>{if(e.pointerId!==sid)return;const r=st.getBoundingClientRect();let x=(e.clientX-r.left-60)/45,y=(e.clientY-r.top-60)/45;const l=Math.hypot(x,y);if(l>1){x/=l;y/=l}joy=[x,y];$("knob").style.transform=`translate(${x*36}px,${y*36}px)`};
  const stop=e=>{if(e.pointerId!==sid)return;sid=null;joy=[0,0];$("knob").style.transform=""};
  st.onpointerdown=e=>{sid=e.pointerId;st.setPointerCapture(sid);move(e)};st.onpointermove=move;st.onpointerup=st.onpointercancel=stop;
  $("tAct").onpointerdown=()=>{if(!paused){holding=true;use()}};$("tAct").onpointerup=$("tAct").onpointercancel=()=>holding=false;
  $("tJump").onpointerdown=()=>keys.Space=true;$("tJump").onpointerup=$("tJump").onpointercancel=()=>keys.Space=false;
  $("tSneak").onclick=()=>{sneakT=!sneakT;$("tSneak").style.background=sneakT?"#b58a00":""};
  $("tBag").onclick=()=>{if(!paused)openShop("play","I",true)};
}

/* ---------- 이동 ---------- */
function solid(x,y,z){
  for(let i=Math.floor(x-.3);i<=Math.floor(x+.3);i++)for(let j=Math.floor(y);j<=Math.floor(y+1.75);j++)for(let k=Math.floor(z-.3);k<=Math.floor(z+.3);k++)
    if(i<0||k<0||i>=W||k>=D||get(i,j,k))return true;
  return false;
}
function player(dt){
  const p=S.pos,sneak=!!(keys.ShiftLeft||keys.ShiftRight||sneakT);
  let f=(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)-joy[1],r=(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)+joy[0];
  const l=Math.hypot(f,r);if(l>1){f/=l;r/=l}moving=l>.05;
  const sp=(sneak?2.4*(1+.15*u("sneak")):5*(1+.06*u("speed")))*(S.fx.fire>0?2.2:S.fx.turbo>0?1.8:S.fx.fast>0?1.4:S.fx.coffee>0?1.2:1)*(ground?1:1+.08*u("air"))*dt,s=Math.sin(S.yaw),c=Math.cos(S.yaw);
  const n=Math.ceil(sp/.25)||1,dx=(-s*f+c*r)*sp/n,dz=(-c*f-s*r)*sp/n;
  for(let i=0;i<n;i++){if(!solid(p[0]+dx,p[1],p[2]))p[0]+=dx;if(!solid(p[0],p[1],p[2]+dz))p[2]+=dz}
  if(keys.Space&&ground){vy=S.fx.spring>0?13.5:S.fx.jump>0?11:7.6+.8*u("jump");ground=false}
  if(S.fx.jet>0&&keys.Space&&p[1]<4.3)vy=Math.min(5,vy+60*dt);
  vy=Math.max(S.fx.feather>0?-2.5:-20,vy-22*dt);
  const ny=p[1]+vy*dt;
  if(!solid(p[0],ny,p[2])){p[1]=ny;ground=false}
  else{if(vy<0){p[1]=Math.floor(p[1]+.001);ground=true}vy=0}
  camera.position.set(p[0],p[1]+(sneak?1.35:1.62),p[2]);camera.rotation.set(S.pitch,S.yaw,0);camera.updateMatrixWorld();
  return sneak;
}
const marker=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.01,1.01,1.01)),new THREE.LineBasicMaterial({color:0x000000}));marker.visible=false;scene.add(marker);
const M4=new THREE.Matrix4(),Q=new THREE.Quaternion(),V=new THREE.Vector3(),ONE=new THREE.Vector3(1,1,1),ZERO=new THREE.Vector3(0,0,0),UPV=new THREE.Vector3(0,1,0);
function updateCoins(dt){
  const [x,y,z]=S.pos,mag=S.fx.magnet>0;Q.setFromAxisAngle(UPV,S.time*2.5);let got=0;
  coins.forEach((c,i)=>{
    if(!c.got){const d=Math.hypot(c.x-x,c.z-z);
      if(mag&&d<10&&d>.3){c.x+=(x-c.x)/d*12*dt;c.z+=(z-c.z)/d*12*dt}
      if(d<1+.6*u("pickup")&&y<2.5){c.got=true;S.got.push(i);got+=addCoins(1+(S.lv/5|0))}}
    coinMesh.setMatrixAt(i,M4.compose(V.set(c.x,1.45,c.z),Q,c.got?ZERO:ONE));
  });
  coinMesh.instanceMatrix.needsUpdate=true;if(got){beep(1000,.07);ui()}
}
let last=performance.now(),mapT=0;
function step(dt){
  S.time+=dt;
  for(const k in S.fx)if(S.fx[k]>0)S.fx[k]-=dt;
  if(S.alarm&&(S.alarm.t-=dt)<=0){lure(S.alarm.x,S.alarm.z,30,8);S.alarm=null;beep(1400,.5);say("⏰ 따르릉!",1.5)}
  const sneak=sneaking=player(dt);
  if((histT+=dt)>.25){histT=0;hist.push(S.pos.slice());if(hist.length>20)hist.shift()}
  for(const t of S.traps)for(const g of guards)if(!t.hit&&g.type!=="cam"&&(!t.who||g.type===t.who)&&g.stun<=0&&Math.hypot(g.x-t.x,g.z-t.z)<t.r){
    t.hit=true;beep(300,.2);say(t.ic+" 경비가 걸렸다!",1.8);g.stun=sdur(t.t);if(t.area)for(const o of guards)if(o.type!=="cam"&&Math.hypot(o.x-t.x,o.z-t.z)<t.area)o.stun=sdur(t.t)}
  S.traps=S.traps.filter(t=>!t.hit);
  trapM.forEach((m,i)=>{const t=S.traps[i];m.visible=!!t;if(t){m.position.set(t.x,t.y+.08,t.z);m.material.color.setHex(t.c)}});
  robotM.visible=S.fx.robot>0;if(robotM.visible){const a=S.time*1.2;robotM.position.set(S.pos[0]+Math.sin(a)*1.3,S.pos[1]+.9+Math.sin(S.time*3)*.1,S.pos[2]+Math.cos(a)*1.3);robotM.rotation.y=a}
  const fov=S.fx.zoom>0?32:75;if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
  scene.fog.near=S.fx.lamp>0?100:45;scene.fog.far=S.fx.lamp>0?139:95;
  updateGuards(dt,sneak);updateCoins(dt);
  const h=target(),ht=hintFor(h);
  marker.visible=!!ht;if(ht)marker.position.set(h.x+.5,h.y+.5,h.z+.5);
  if(holding&&h&&h.b===B.CRACK&&S.inv.spoon){
    const need=1.4/(1+.3*u("dig"));mine+=dt;if((mine*6|0)!==((mine-dt)*6|0))beep(150,.05);
    $("hint").textContent="파는 중… "+Math.min(100,mine/need*100|0)+"%";
    if(mine>=need){alter(h.x,h.y,h.z,0);mine=0;ui()}
  }else{mine=0;$("hint").textContent=ht}
  flagM.visible=!!S.flag;if(S.flag)flagM.position.set(...S.flag);
  if(S.pos[2]>109.5+L.o)win();
}
function win(){
  S.on=false;const t=S.time|0,inter=Math.min(100,Math.floor(P.coins*.02*u("interest"))),bonus=addCoins((40+S.lv*12)*(1+.1*u("clear"))+(S.caught?0:20+15*u("perfect")))+inter+80*S.pig;P.coins+=inter+80*S.pig;
  P.unlocked=Math.max(P.unlocked,Math.min(MAXLV,S.lv+1));const b=P.best[S.lv];P.best[S.lv]=b?Math.min(b,t):t;save();
  const f=s=>`${s/60|0}분 ${s%60}초`,lastL=S.lv===MAXLV;
  $("endT").textContent=lastL?"👑 30개 감옥 모두 탈출!":`🎉 레벨 ${S.lv} 탈출 성공!`;
  $("result").innerHTML=`시간 ${f(t)} (최고 ${f(P.best[S.lv])}) · 붙잡힘 ${S.caught}회<br>보상 💰 ${bonus}${S.caught?"":" (한 번도 안 잡힘 보너스 포함)"} · 가진 코인 💰 ${won(P.coins)}`;
  if(!b&&typeof Escape!=="undefined")$("result").innerHTML+="<br>"+Escape.reward(20*S.lv+(lastL?1000:0),S.lv%10===0);
  $("eNext").style.display=lastL?"none":"";show("end");
}
function frame(now){
  requestAnimationFrame(frame);
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!paused)step(dt);else if(J)jobStep(dt);
  if((mapT+=dt)>.15){mapT=0;drawMap();$("fx").innerHTML=Object.keys(FXN).filter(k=>S.fx[k]>0).map(k=>FXN[k]+" "+Math.ceil(S.fx[k])+"초").join("<br>")}
  renderer.render(scene,camera);
}

/* ---------- 레벨 시작 ---------- */
function build3D(){
  const T=themeOf(S.lv);drawAtlas(T);scene.background.setHex(T.sky);scene.fog.color.setHex(T.sky);
  clearChunks();buildAll();spawnActors();alertLv=0;vy=0;mapDirty=true;
  baseC.width=W;baseC.height=D;mapC.width=W*3;mapC.height=D*3;mapC.style.setProperty("--r",W/D);
  camera.position.set(S.pos[0],S.pos[1]+1.62,S.pos[2]);camera.rotation.set(S.pitch,S.yaw,0);ui();
}
const NEWS={4:"감시 카메라가 등장합니다! 빨간 렌즈의 시야를 피하세요.",7:"레이저가 등장합니다! 꺼지는 순간에 지나가세요.",11:"감옥이 더 커지고 경비견과 초록 문이 등장합니다!",21:"가장 큰 감옥입니다! 발전기 두 개를 모두 꺼야 합니다."};
function startLevel(lv){
  S=fresh(lv,1+Math.random()*9999|0);generate(lv,S.seed);S.pos=L.spawn.slice();S.yaw=.59;S.pitch=-.28;S.on=true;
  for(let i=0;i<u("starter");i++)addItem(pick(Math.random,ITEMS)[0]);
  shuffle(Math.random,[0,1,2,3]).slice(0,u("memory")).forEach(i=>S.digits[i]=L.code[i]);
  save();build3D();moreCoins(8*u("more"));hist=[];shuffle(Math.random,guards.filter(g=>g.type!=="cam")).slice(0,u("nap")).forEach(g=>g.stun=40);grace=3;play();
  say(`<b>레벨 ${lv} · ${themeOf(lv).name}</b><br>${NEWS[lv]||"감방 안의 상자를 바라보고 클릭(또는 행동 버튼)하세요."}`,6);
}
function load(d){
  if(d&&d.S){S=Object.assign(fresh(d.S.lv,d.S.seed),d.S);P=Object.assign(P,d.P);generate(S.lv,S.seed);S.changed.forEach(([x,y,z,t])=>set(x,y,z,t))}
  else{S=fresh(1,1);generate(1,1);S.pos=L.spawn.slice()}
  build3D();show(S.on?"menu":"start");requestAnimationFrame(frame);
}
window.claude?.hot?.snapshot(()=>({S,P}));
window.claude?.hot?.ready?window.claude.hot.ready(load):load(window.claude?.hot?.data);

