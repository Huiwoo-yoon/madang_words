{
const $=i=>document.getElementById(i),cv=$('c'),g=cv.getContext('2d'),TAU=Math.PI*2;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const SAVE='island-escape-v1';

/* ---------- 데이터 ---------- */
const NAME={wood:'나무',stone:'돌',vine:'덩굴',coco:'코코넛',berry:'열매',meat:'생고기',cook:'구운 고기',cloth:'돛천',coal:'석탄',iron:'철광석',gold:'금광석',gem:'보석',star:'별빛석'};
const ICON={
wood:'<path d="M6 30l26-18 6 8-26 18z" fill="#9a5b38"/><path d="M6 30l26-18 2 3L8 33z" fill="#c9854f"/><ellipse cx="35" cy="16" rx="4" ry="5.5" transform="rotate(-35 35 16)" fill="#f0c78a"/>',
stone:'<path d="M7 30l5-14 13-6 12 9 2 13-9 5H12z" fill="#7d8388"/><path d="M7 30l5-14 13-6 3 9-10 6-3 12h-3z" fill="#b3b8b8"/>',
vine:'<path d="M10 36c22-2-6-14 10-16s2-12 14-12" fill="none" stroke="#4f9a4c" stroke-width="5" stroke-linecap="round"/><path d="M20 20q-12-2-10-10 10 0 10 10zM26 30q12 2 10-8-10 0-10 8z" fill="#86c65c"/>',
coco:'<circle cx="22" cy="23" r="14" fill="#6b3b26"/><path d="M10 17a14 14 0 0120-6q-8 2-20 6z" fill="#9a5f3d"/><g fill="#33180f"><circle cx="21" cy="18" r="2"/><circle cx="27" cy="20" r="2"/><circle cx="22" cy="24" r="2"/></g>',
berry:'<path d="M22 20q2-12 12-12-2 10-12 12z" fill="#6db34e"/><circle cx="15" cy="25" r="8" fill="#d63a5e"/><circle cx="28" cy="25" r="8" fill="#b62850"/><circle cx="21" cy="33" r="7" fill="#e85475"/>',
meat:'<path d="M8 25c0-12 18-18 26-9s-4 21-15 21S8 33 8 25z" fill="#e8717a"/><path d="M14 25c0-7 10-11 15-6" fill="none" stroke="#ffd0cb" stroke-width="4" stroke-linecap="round"/>',
cook:'<path d="M8 25c0-12 18-18 26-9s-4 21-15 21S8 33 8 25z" fill="#8a4522"/><path d="M14 22l12 10M20 17l12 9" stroke="#532511" stroke-width="3"/><path d="M12 24c0-7 8-12 14-10" fill="none" stroke="#d08a4c" stroke-width="3"/>',
cloth:'<path d="M8 10h28v24q-7-5-14 0t-14 0z" fill="#fbeecb"/><path d="M22 10h14v24q-7-5-14 0z" fill="#ddc48e"/>',
axe:'<path d="M12 38L29 9l4 3-17 28z" fill="#9a5b38"/><path d="M22 10l12-5 7 12-8 5z" fill="#a9b0b1"/><path d="M34 5l7 12-4 2-7-12z" fill="#dfe5e3"/>',
torch:'<path d="M18 40l3-20h5l-2 20z" fill="#9a5b38"/><path d="M23 4q14 12 4 18h-8Q11 15 23 4z" fill="#ff8a3c"/><path d="M23 12q6 6 1 9h-3q-4-3 2-9z" fill="#ffe28a"/>',
spear:'<path d="M9 39L31 12l3 3-22 26z" fill="#9a5b38"/><path d="M28 15L38 4l-1 15z" fill="#dfe5e3"/>',
fire:'<path d="M8 36l26-7M36 36L10 29" stroke="#8a4c2e" stroke-width="6" stroke-linecap="round"/><path d="M22 5q14 14 5 24H16Q8 19 22 5z" fill="#ff8a3c"/><path d="M22 16q7 7 2 13h-5q-4-5 3-13z" fill="#ffe28a"/>',
bottle:'<path d="M12 17h20l2 16q-12 9-24 0z" fill="#6b3b26"/><path d="M12 17q10 5 20 0-10-6-20 0z" fill="#5fd0e6"/><path d="M12 17Q10 4 22 5t10 12" fill="none" stroke="#4f9a4c" stroke-width="3"/>',
raft:'<g fill="#a5663d"><rect x="5" y="12" width="34" height="6" rx="3"/><rect x="3" y="20" width="38" height="6" rx="3"/><rect x="5" y="28" width="34" height="6" rx="3"/></g><path d="M13 10v26M31 10v26" stroke="#e8d08f" stroke-width="3"/>',
sail:'<path d="M21 4h3v34h-3z" fill="#9a5b38"/><path d="M25 6q16 10 12 24H25z" fill="#fbeecb"/><path d="M20 10v20H8q2-12 12-20z" fill="#ddc48e"/>',
can:'<path d="M8 14h28v18q-14 8-28 0z" fill="#8fa3a8"/><path d="M8 19h28v8q-14 7-28 0z" fill="#ff6b4a"/><ellipse cx="22" cy="14" rx="14" ry="5" fill="#dfe5e3"/><path d="M14 25q7-6 13 0l4-3v6l-4-3q-6 5-13 0z" fill="#fff3d2"/>',
med:'<path d="M15 10V6h14v4" fill="none" stroke="#ddc48e" stroke-width="3"/><path d="M6 11h32v25H6z" fill="#fff3d2"/><path d="M19 15h6v6h6v6h-6v6h-6v-6h-6v-6h6z" fill="#e0452f"/>',
coat:'<path d="M14 7l8 5 8-5 10 9-5 9-4-3v17H13V22l-4 3-5-9z" fill="#9a5b38"/><path d="M14 7l8 9 8-9 3 3-9 12v17h-4V22L11 10z" fill="#fff3d2"/>',
boots:'<path d="M12 6h13v18l12 6v7H12z" fill="#9a5b38"/><path d="M12 33h25v5H12z" fill="#4d2a1e"/><path d="M12 6h13v5H12z" fill="#ddc48e"/>',
ticket:'<path d="M4 13h36v6q-5 3 0 7v6H4v-6q5-4 0-7z" fill="#ffc658"/><path d="M14 25h17l-3 5H17zM21 15h2v9h-2zM24 16l6 8h-6z" fill="#8c2f3d"/>',
house:'<path d="M8 20h28v18H8z" fill="#c9854f"/><path d="M4 21L22 6l18 15z" fill="#e0452f"/><path d="M22 6l18 15H22z" fill="#a83322"/><path d="M18 26h8v12h-8z" fill="#5d3728"/>',
box:'<path d="M6 14l16-7 16 7v18l-16 7-16-7z" fill="#c9854f"/><path d="M22 21l16-7v18l-16 7z" fill="#9a5b38"/><path d="M12 11l16 7v6l4-2v-6L16 9z" fill="#ffe9b8"/>',
crab:'<ellipse cx="22" cy="26" rx="13" ry="9" fill="#d9482f"/><path d="M9 21Q0 16 5 7l4 6 5-6q4 8-1 13zM35 21q9-5 4-14l-4 6-5-6q-4 8 1 13z" fill="#d9482f"/><circle cx="18" cy="18" r="3" fill="#fff"/><circle cx="26" cy="18" r="3" fill="#fff"/><circle cx="18" cy="18" r="1.4"/><circle cx="26" cy="18" r="1.4"/>',
fish:'<path d="M4 22q14-16 27 0l9-8v16l-9-8Q18 38 4 22z" fill="#5fb6d0"/><path d="M4 22q14 16 27 0z" fill="#d8f0f2"/><circle cx="12" cy="20" r="2" fill="#07333d"/>',
flag:'<path d="M10 5h4v35h-4z" fill="#9a5b38"/><path d="M14 7h23l-7 8 7 8H14z" fill="#ff6b4a"/>',
note:'<path d="M17 9l19-4v23h-4V13l-11 2v18h-4z" fill="#ffc658"/><ellipse cx="15" cy="34" rx="7" ry="5" fill="#ffc658"/><ellipse cx="30" cy="29" rx="7" ry="5" fill="#ffc658"/>',
shield:'<path d="M22 4l15 5v12q0 13-15 19Q7 34 7 21V9z" fill="#dfe5e3"/><path d="M22 9l10 3.500v9q0 9-10 13z" fill="#4f8fd0"/><path d="M22 9l-10 3.500v9q0 9 10 13z" fill="#7fb4e6"/>',
shell:'<path d="M22 37L6 21Q8 7 22 7t16 14z" fill="#ffc9b5"/><path d="M22 37L14 9M22 37V7M22 37l8-28M22 37L7 17M22 37l15-20" stroke="#e58a78" stroke-width="2"/>',
tray:'<path d="M8 27Q9 11 22 11t14 16z" fill="#dfe5e3"/><circle cx="22" cy="9" r="3" fill="#ffc658"/><path d="M4 28h36l-4 6H8z" fill="#ffc658"/>',
pick:'<path d="M20 12h5l-3 29h-4z" fill="#9a5b38"/><path d="M3 20Q20 0 41 18l-3 3Q21 9 6 23z" fill="#b9c1c0"/>',
coal:'<path d="M7 30l5-14 13-6 12 9 2 13-9 5H12z" fill="#26262e"/><path d="M12 16l13-6 3 9-10 6z" fill="#565664"/>',
iron:'<path d="M7 30l5-14 13-6 12 9 2 13-9 5H12z" fill="#8b9392"/><path d="M14 20l7-4 4 6-8 4zM26 24l8-2 1 7-7 2zM13 29l7-1 1 5h-6z" fill="#d07840"/>',
gold:'<path d="M7 30l5-14 13-6 12 9 2 13-9 5H12z" fill="#8b9392"/><path d="M14 20l7-4 4 6-8 4zM26 24l8-2 1 7-7 2zM13 29l7-1 1 5h-6z" fill="#ffc22e"/>',
gem:'<path d="M12 9h20l8 10-18 20L4 19z" fill="#4fd0e8"/><path d="M12 9l5 10h10l5-10zM17 19l5 20 5-20z" fill="#b8f4fc"/>',
down:'<path d="M5 6h34v6H5z" fill="#6db556"/><path d="M5 12h34v27H5z" fill="#7a4a33"/><path d="M15 12h14v14h7L22 39 8 26h7z" fill="#ffe9b8"/>',
book:'<path d="M6 9q9-4 16 2v26q-7-6-16-2z" fill="#4f8fd0"/><path d="M38 9q-9-4-16 2v26q7-6 16-2z" fill="#7fb4e6"/><path d="M10 15q5-2 9 1M10 22q5-2 9 1M34 15q-5-2-9 1M34 22q-5-2-9 1" fill="none" stroke="#fff3d2" stroke-width="2"/>',
dart:'<circle cx="22" cy="22" r="17" fill="#33201c"/><circle cx="22" cy="22" r="14" fill="#fff3d2"/><circle cx="22" cy="22" r="9" fill="#e0452f"/><circle cx="22" cy="22" r="4" fill="#ffc658"/>',
bed:'<path d="M4 10h4v26H4zM36 22h4v14h-4z" fill="#9a5b38"/><path d="M8 24h28v8H8z" fill="#e0452f"/><path d="M9 17h11v7H9z" fill="#fff3d2"/>',
bath:'<path d="M5 22h34q0 15-10 15H15Q5 37 5 22z" fill="#fff8e6"/><path d="M8 22q0-6 7-5 4-7 10-1 8-3 10 6z" fill="#bfe8f2"/><path d="M3 20h38v4H3z" fill="#5fd0e6"/>',
star:'<path d="M22 4l5.500 12 13 1.500-9.700 8.800 2.700 12.700L22 32.500 10.500 39l2.700-12.700L3.500 17.500l13-1.500z" fill="#ffc658"/>',
paw:'<ellipse cx="22" cy="29" rx="10" ry="8" fill="#d9965c"/><circle cx="9" cy="20" r="4.500" fill="#d9965c"/><circle cx="17" cy="12" r="4.500" fill="#d9965c"/><circle cx="27" cy="12" r="4.500" fill="#d9965c"/><circle cx="35" cy="20" r="4.500" fill="#d9965c"/>',
brush:'<path d="M5 24Q5 8 22 8t17 14q0 8-9 7-5 0-4 5 0 5-6 4Q5 37 5 24z" fill="#e0b27a"/><circle cx="14" cy="18" r="3.500" fill="#e0452f"/><circle cx="23" cy="14" r="3.500" fill="#ffc658"/><circle cx="32" cy="19" r="3.500" fill="#4f8fd0"/><circle cx="13" cy="27" r="3.500" fill="#4a994c"/>',
coin:'<circle cx="22" cy="22" r="16" fill="#d8962c"/><circle cx="21" cy="21" r="14" fill="#ffc658"/><path d="M21 12l3 6 6 1-4 5 1 6-6-3-6 3 1-6-4-5 6-1z" fill="#d8962c"/>',
signal:'<path d="M12 40l8-22M32 40l-8-22M14 32h16" stroke="#9a5b38" stroke-width="4" stroke-linecap="round"/><path d="M22 3q12 9 4 16h-8Q11 12 22 3z" fill="#ff6b4a"/>'};
const ic=k=>`<svg viewBox="0 0 44 44" aria-hidden="true">${ICON[k]}</svg>`;
const REC=[
{k:'axe',n:'돌도끼',d:'큰 나무를 벨 수 있어요',c:{wood:3,stone:2,vine:1},one:1},
{k:'fire',n:'모닥불',d:'지금 서 있는 곳에 피워요. 추위와 짐승을 막고, 고기를 굽고, 밤에 잘 수 있어요',c:{wood:4,stone:3}},
{k:'torch',n:'횃불',d:'밤길과 동굴을 밝혀요',c:{wood:2,vine:2},one:1},
{k:'spear',n:'돌창',d:'멧돼지를 두 번 만에 잡아요',c:{wood:3,stone:2,vine:1},one:1},
{k:'pick',n:'곡괭이',d:'집 지하에서 광석을 캘 수 있어요',c:{wood:3,stone:4,vine:1},one:1},
{k:'bottle',n:'코코넛 물통',d:'샘물을 세 번 마실 만큼 담아요',c:{coco:1,vine:1},one:1}];
const BUILD={raft:{n:'뗏목 몸체',c:{wood:14,vine:6},d:'출항 해변에서 만들어요'},sail:{n:'돛대와 돛',c:{wood:4,vine:3,cloth:1},d:'돛천은 옛 야영지 상자 안에 있어요'},signal:{n:'봉화대',c:{wood:10,stone:6},d:'산 정상에 쌓고, 배가 지나갈 때 불을 붙여요'}};
const SEAS=[
{n:'봄',d:'덩굴과 열매가 잘 자라요',gr:'#9cc45c',gs:'#c9a866',js:'#639a4a',jg:'#66a955',tf:['#79a847','#4a8c48'],leaf:[['#8f4467','#d97fa4','#e795b5','#f6bfd2','#ffe3ec'],['#1f4f38','#357f4b','#418c4e','#63ad5a','#8fcc6c']],fall:['#ffc4d8','#ffe3ec']},
{n:'여름',d:'목이 빨리 마르지만 코코넛이 많아요',gr:'#86b545',gs:'#c9a866',js:'#3f7d3d',jg:'#3f8f46',tf:['#5f9434','#2f7238'],leaf:[['#1f4f38','#2b6b45','#2f7a48','#4c9f50','#76bd5c'],['#1f4f38','#2f7a48','#3b8347','#5aa556','#83c367']],fall:null},
{n:'가을',d:'나무와 열매를 넉넉히 얻어요',gr:'#d0aa52',gs:'#b98c4c',js:'#a86a35',jg:'#c07f3c',tf:['#b1863a','#96582c'],leaf:[['#7d2f22','#c14a2b','#d1592f','#e9803c','#f7ab55'],['#8a5420','#cf8a2c','#dc9c35','#edbb4c','#f8d877']],fall:['#e9803c','#edbb4c']},
{n:'겨울',d:'열매가 없고 낮에도 추워요. 외투나 불이 필요해요',gr:'#e6eeee',gs:'#b7c4c6',js:'#a9bfc4',jg:'#cfdee0',tf:['#b9cbcd','#9fb6ba'],leaf:[['#5d7f86','#9dbcc0','#c4d8da','#e9f2f2','#ffffff'],['#2c5548','#3f7362','#5b8c7a','#e3eeee','#ffffff']],fall:['#ffffff','#e6f2f6']}];
const sea4=()=>Math.floor((S.day-1)/2)%4;
const yieldOf=k=>{const s=sea4();return({palm:[2,3,2,1],tree:[4,4,5,4],vine:[3,2,2,1],berry:[3,2,3,0]}[k]||[])[s]??MAX[k]};
const LIM=15,SELLER=10,HIRE={
wood:{n:'나무꾼',i:'axe',d:'나무를 베어 팔아요',p:60,u:30,s:10,g:['wood']},
stone:{n:'광부',i:'stone',d:'돌을 캐서 팔아요',p:60,u:30,s:12,g:['stone']},
pick:{n:'채집꾼',i:'berry',d:'덩굴, 코코넛, 열매를 따서 팔아요',p:70,u:35,s:9,g:['vine','coco','berry']},
hunt:{n:'사냥꾼',i:'spear',d:'생고기를 구해 팔아요',p:90,u:45,s:18,g:['meat']},
sell:{n:'판매원',i:'coin',d:'상점에서 돈을 벌고, 내 하루 판매 한도도 10개 늘려요',p:120,u:60,s:5},
fish:{n:'어부',i:'fish',d:'바닷가에서 물고기를 잡아 팔아요',p:80,u:40,s:4},
music:{n:'악사',i:'note',d:'해변에서 연주하고 공연비를 받아요',p:110,u:55,s:3},
guard:{n:'경비원',i:'shield',d:'섬을 지켜요. 한 명마다 멧돼지가 한 마리씩 줄어요 (최대 4마리)',p:130,u:65,s:5},
cook:{n:'요리사',i:'cook',d:'음식을 팔고, 아침마다 배고픔을 25 채워 줘요',p:150,u:75,s:5,c:2},
nurse:{n:'간호사',i:'med',d:'진료비를 벌고, 체력이 더 빨리 회복돼요 (최대 3명)',p:160,u:80,s:4},
build:{n:'목수',i:'house',d:'일당을 벌고, 한 명마다 집값을 3% 깎아요 (최대 30%)',p:180,u:90,s:4},
guide:{n:'관광 안내원',i:'flag',d:'관광객에게 섬을 안내하고 큰돈을 벌어요',p:200,u:100,s:5,c:3}},hired=k=>S.hire[k]||0,hireCost=k=>HIRE[k].p+HIRE[k].u*hired(k),DAY=190,PRICE={wood:[2,2,2,4],stone:[2,2,2,2],vine:[2,3,3,5],coco:[4,3,4,8],berry:[3,3,3,9],meat:[5,5,5,7],cook:[9,9,9,13],coal:[4,4,4,7],iron:[7,7,7,8],gold:[13,13,13,14],gem:[24,24,24,26],star:[45,45,45,48]};
const price=k=>PRICE[k][sea4()],left=k=>LIM+SELLER*hired('sell')-(S.sold[k]||0);
const GOODS=[
{k:'can',n:'생선 통조림',d:'배고픔 50 회복. 바로 먹어요',p:12},
{k:'med',n:'구급약',d:'체력 50 회복. 바로 써요',p:18},
{k:'coat',n:'털외투',d:'겨울 낮의 추위를 막고 밤 추위를 줄여요',p:45,one:1},
{k:'boots',n:'가죽 장화',d:'걷는 속도가 20% 빨라져요',p:60,one:1},
{k:'ticket',n:'상인 배 승선권',d:'사는 즉시 섬을 떠나요. 탈출한 뒤에도 돌아와 계속할 수 있어요',p:500}];
const PN=['출항 해변','난파선','맑은 샘','옛 야영지','산 정상','어두운 동굴'];
const PAGE=[
['난파선에서 찾은 일기','폭풍에 배가 부서졌다. 남은 돛천은 야영지 상자에 넣고 세 자리 자물쇠를 채웠다. 첫 번째 숫자는 <b>난파선 옆 모래에 꽂아 둔 노의 개수</b>다.'],
['동굴에서 찾은 일기','비를 피해 동굴에서 지냈다. 날마다 입구 바위에 줄을 그었다. 두 번째 숫자는 <b>동굴 바위에 그은 줄의 수</b>다.'],
['정상에서 찾은 일기','둘째 날부터 한낮이 지나면 배가 섬 앞을 지난다. 여기서 불을 피우면 볼 것이다. 세 번째 숫자는 <b>정상에 쌓은 돌탑의 수</b>다.']];

/* ---------- 섬 만들기 ---------- */
let S,W,mode='title',sheet=null;
const COUNT={palm:30,tree:64,rock:26,vine:26,berry:16,drift:16};
const MAX={palm:2,tree:4,rock:3,vine:2,berry:2,drift:2},RAD={palm:9,tree:15,rock:20,vine:0,berry:15,drift:0};
function make(seed){
 const r=rng(seed),a=[0,0,0,0,0,0].map(()=>r()*TAU),rot=r()*TAU,w={};
 w.edge=t=>1060*(1+.07*Math.sin(2*t+a[0])+.05*Math.sin(3*t+a[1])+.035*Math.sin(5*t+a[2])+.014*Math.sin(9*t+a[3]));
 w.grass=t=>w.edge(t)*.82*(1+.03*Math.sin(7*t+a[4]));
 w.jung=t=>w.edge(t)*.6*(1+.06*Math.sin(4*t+a[5]));
 const at=(deg,f)=>{const t=rot+deg*Math.PI/180,R=w.edge(t)*f;return{x:Math.cos(t)*R,y:Math.sin(t)*R,a:t}};
 w.p=[at(0,.9),at(55,.9),at(115,.42),at(170,.66),at(230,.5),at(300,.6)];w.shop=at(27,.72);w.home=at(350,.42);
 const path=(f,cx=0,cy=0)=>{const p=new Path2D;for(let i=0;i<180;i++){const t=i/180*TAU,R=f(t);p[i?'lineTo':'moveTo'](cx+Math.cos(t)*R,cy+Math.sin(t)*R)}p.closePath();return p};
 const wob=(R,k)=>t=>R*(1+.07*Math.sin(3*t+a[k])+.04*Math.sin(5*t+a[k+1]));
 const pk=w.p[4],pd=w.p[2];
 w.sh2=path(t=>w.edge(t)*1.17);w.sh=path(t=>w.edge(t)*1.08);w.wet=path(t=>w.edge(t));w.sand=path(t=>w.edge(t)*.975);w.gs=path(w.grass,5,8);w.gr=path(w.grass);w.js=path(w.jung,6,9);w.jg=path(w.jung);
 w.hill=[[215,0,0,'#5d6a55'],[205,0,-10,'#98a08a'],[150,2,-20,'#6e7672'],[142,0,-32,'#aeb3a8'],[84,0,-40,'#878d8a'],[78,0,-50,'#c9cbbd']].map(([R,x,y,c],i)=>[path(wob(R,i>>1),pk.x+x,pk.y+y),c]);
 w.pond=[[path(wob(108,1),pd.x,pd.y),'#cdbb7c'],[path(wob(95,1),pd.x,pd.y),'#2f97a8'],[path(wob(74,1),pd.x+4,pd.y+8),'#4fc0c6']];
 w.cl=path(wob(96,2),w.p[3].x,w.p[3].y);
 // 노, 줄, 돌탑
 w.dig=[0,0,0].map(()=>2+Math.floor(r()*5));
 w.deco=[];
 for(let i=0;i<w.dig[0];i++)w.deco.push({k:'oar',x:w.p[1].x+(i-(w.dig[0]-1)/2)*24,y:w.p[1].y+92});
 for(let i=0;i<w.dig[2];i++){const t=Math.PI*(.12+.76*(i/(w.dig[2]-1)));w.deco.push({k:'cairn',x:pk.x+Math.cos(t)*118,y:pk.y-20+Math.sin(t)*84})}
 const clear=(x,y,m)=>w.p.every((p,i)=>hyp(p.x-x,p.y-y)>[120,165,150,125,235,115][i]+m)&&hyp(w.shop.x-x,w.shop.y-y)>105+m;
 w.nodes=[];
 const zone={palm:[.86,.93],tree:[.08,.6],rock:[.2,.92],vine:[.15,.76],berry:[.55,.8],drift:[.9,.955]};
 for(const k in COUNT)for(let i=0,n=0;i<COUNT[k]&&n<4000;n++){
  const t=i<2&&(k=='drift'||k=='rock'||k=='vine')?w.p[0].a+(i?1:-1)*(.16+r()*.06):r()*TAU,[lo,hi]=zone[k],f=Math.sqrt(lo*lo+r()*(hi*hi-lo*lo)),R=w.edge(t)*f,x=Math.cos(t)*R,y=Math.sin(t)*R;
  if(!clear(x,y,0)||w.nodes.some(o=>hyp(o.x-x,o.y-y)<(k=='tree'?56:50)))continue;
  w.nodes.push({k,x,y,v:r()});i++}
 for(const n of w.nodes)n.gone=hyp(w.home.x-n.x,w.home.y-n.y)<262;
 w.tuft=[];for(let i=0;i<620;i++){const t=r()*TAU,R=Math.sqrt(r())*w.edge(t)*.95,x=Math.cos(t)*R,y=Math.sin(t)*R;if(hyp(x-pd.x,y-pd.y)<118||hyp(x-pk.x,y-pk.y)<225)continue;w.tuft.push({x,y,z:R>w.grass(t)?0:R>w.jung(t)?1:2,v:r()})}
 w.reef=[];for(let i=0,n=0;i<250&&n<9000;n++){const t=r()*TAU,R=Math.sqrt(1330**2+r()*(3150**2-1330**2)),x=Math.cos(t)*R,y=Math.sin(t)*R,q=24+r()*24;if(hyp(x-w.p[0].x*1.25,y-w.p[0].y*1.25)<230||w.reef.some(o=>hyp(o.x-x,o.y-y)<o.r+q+105))continue;w.reef.push({x,y,r:q,v:r()});i++}
 return w}
const inPond=(x,y,m=0)=>hyp(x-W.p[2].x,y-W.p[2].y)<92+m;
function mobs(){const r=Math.random,o=[];
 const nb=5-Math.min(4,hired('guard'));for(let i=0;i<8+nb;i++){const boar=i<nb;for(let n=0;n<60;n++){const t=r()*TAU,R=W.edge(t)*(boar?.2+r()*.42:.87+r()*.07),x=Math.cos(t)*R,y=Math.sin(t)*R;
  if(hyp(x-S.x,y-S.y)<360||inPond(x,y,40)||inBox(x,y,60)||hyp(x-W.p[4].x,y-W.p[4].y)<230)continue;
  o.push({k:boar?'boar':'crab',x,y,hp:boar?6:2,dx:0,dy:0,w:0,st:0,cd:0,f:1,hit:0});break}}
 return o}
function fresh(seed){W=make(seed);const p=W.p[0];
 S={seed,t:.04,day:1,x:p.x*.97,y:p.y*.97,hp:100,fd:85,wt:80,inv:{},own:{},water:0,raft:0,sig:0,fires:[],pages:[0,0,0],chest:0,seen:[1,0,0,0,0,0],house:0,fl:0,dig:0,caves:{},ore:{},rooms:{},used:{},job:null,hire:{},acc:{},n:W.nodes.map(n=>n.gone?0:MAX[n.k]+(/vine|berry/.test(n.k)?1:0)),mobs:[],mode:'land',hull:3,ship:0,coin:0,sold:{},shop:0,told:{}};
 S.mobs=mobs()}

/* ---------- 저장 ---------- */
let dawn=null;
const store=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch{}},load=k=>{try{return localStorage.getItem(k)}catch{return null}};
const pack=()=>JSON.stringify(S);
function save(){if(mode=='play'&&S.hp>0)store(SAVE,pack())}
function restore(j){try{const o=JSON.parse(j);if(!o||!o.inv||!o.n)return false;W=make(o.seed);S=o;S.house??=0;S.job??=null;S.hire??={};S.fl??=0;S.dig??=0;S.caves??={};S.ore??={};S.rooms??={};S.used??={};S.fires=S.fires.filter(f=>!inBox(f.x,f.y,30));S.mobs=S.mobs.filter(m=>!inBox(m.x,m.y,20));S.acc??={};W.nodes.forEach((n,i)=>{if(n.gone)S.n[i]=0});return true}catch{return false}}
function mark(){dawn=pack();store(SAVE+'-dawn',dawn)}

/* ---------- 소리 ---------- */
let AC,mute=load(SAVE+'-mute')=='1',sea;
function audio(){if(AC){AC.resume?.();return}try{AC=new(self.AudioContext||webkitAudioContext);const b=AC.createBuffer(1,AC.sampleRate*4,AC.sampleRate),d=b.getChannelData(0);let l=0;for(let i=0;i<d.length;i++){l=l*.97+(Math.random()*2-1)*.03;d[i]=l*5*(.45+.45*Math.sin(i/d.length*TAU))}
 const s=AC.createBufferSource();s.buffer=b;s.loop=true;sea=AC.createGain();sea.gain.value=mute?0:.12;s.connect(sea).connect(AC.destination);s.start()}catch{AC=null}}
function beep(f,to=f,d=.12,type='triangle',v=.12){if(!AC||mute)return;const o=AC.createOscillator(),G=AC.createGain(),n=AC.currentTime;o.type=type;o.frequency.setValueAtTime(f,n);o.frequency.exponentialRampToValueAtTime(Math.max(30,to),n+d);G.gain.setValueAtTime(v,n);G.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(G).connect(AC.destination);o.start();o.stop(n+d)}
const SFX={get:()=>beep(520,820),hit:()=>beep(190,80,.1,'square',.07),hurt:()=>beep(240,70,.25,'sawtooth',.09),make:()=>[392,523,659].forEach((f,i)=>setTimeout(beep,i*90,f,f,.16)),no:()=>beep(180,140,.14),win:()=>[392,523,659,784].forEach((f,i)=>setTimeout(beep,i*150,f,f,.3))};
function sound(){$('on').style.display=mute?'none':'';$('off').style.display=mute?'':'none';if(sea)sea.gain.value=mute?0:.12}

/* ---------- 도우미 ---------- */
let toastT=0;
function say(s,sec=3){$('toast').textContent=s;$('toast').style.opacity=1;toastT=sec}
const inv=k=>S.inv[k]||0,add=(k,n)=>S.inv[k]=inv(k)+n;
const has=c=>Object.keys(c).every(k=>inv(k)>=c[k]);
const lack=c=>Object.keys(c).filter(k=>inv(k)<c[k]).map(k=>`${NAME[k]} ${c[k]-inv(k)}개`).join(', ');
function pay(c){if(!has(c)){say('재료가 모자라요: '+lack(c));SFX.no();return false}for(const k in c)S.inv[k]-=c[k];SFX.make();return true}
const floats=[];
function gain(k,n,x=S.x,y=S.y-50){add(k,n);floats.push({s:`${NAME[k]} +${n}`,x,y,t:1.1});SFX.get()}
const dark=()=>S.t<.05?1-S.t/.05:S.t<.6?0:S.t<.7?(S.t-.6)/.1:1;
const night=()=>S.t>.66||S.t<.01;
const FH=84,grow=()=>clamp(S.house-1,0,10),halfW=()=>120+grow()*8,halfD=()=>95+grow()*4;
const inBox=(x,y,m=0)=>S.house>0&&Math.abs(x-W.home.x)<halfW()+m&&Math.abs(y-W.home.y)<halfD()+m,inside=()=>S.mode=='land'&&(S.fl<0||inBox(S.x,S.y));
// 방 종류: n 이름, a 행동 이름, d 설명, go 행동. once면 하루 한 번
const ROOMS=[
{g:'생활',n:'손님방',i:'bed',a:()=>S.t>.6?'잠자기':'낮잠 자기',d:'밤에 자거나 낮잠을 자요',go:()=>S.t>.6?sleep():nap()},
{g:'배움',n:'서재',i:'book',a:'책 읽기',d:'다음에 직접 하는 알바 한 번의 품삯이 1.5배가 돼요',once:1,go(){S.brain=1;return'책에서 일 잘하는 비결을 배웠어요. 다음 알바 품삯이 1.5배예요'}},
{g:'자연',n:'온실',i:'berry',a:'열매 따기',d:'코코넛과 열매를 세 개씩 따요',once:1,go(){gain('coco',3);gain('berry',3,S.x,S.y-72);return'싱싱한 코코넛과 열매를 땄어요'}},
{g:'놀이',n:'놀이방',i:'dart',a:'다트 던지기',d:'다트를 던져 상금을 받아요',go:()=>play1('dart')},
{g:'생활',n:'전망 거실',i:'house',a:'경치 보기',d:'쉬면서 체력을 30 회복해요',once:1,go(){S.hp=Math.min(100,S.hp+30);return'바다를 보며 푹 쉬었어요. 체력이 30 회복됐어요'}},
{g:'생활',n:'목욕탕',i:'bath',a:'목욕하기',d:'따뜻한 물에서 체력을 50 회복해요',once:1,go(){S.hp=Math.min(100,S.hp+50);fade=.7;return'개운해요! 체력이 50 회복됐어요'}},
{g:'음식',n:'식당',i:'cook',a:'식사하기',d:'배고픔 60, 목마름 30을 회복해요',once:1,go(){S.fd=Math.min(100,S.fd+60);S.wt=Math.min(100,S.wt+30);return'든든하게 먹었어요'}},
{g:'예술',n:'음악실',i:'note',a:'피아노 치기',d:'박자에 맞춰 연주하고 돈을 벌어요',go:()=>play1('music')},
{g:'자연',n:'수족관',i:'fish',a:'밥 주기',d:'물고기를 돌보고 입장료 40코인을 받아요',once:1,go(){earn(40);return'물고기들이 신났어요. 입장료 40코인을 받았어요'}},
{g:'놀이',n:'헬스장',i:'boots',a:'운동하기',d:'오늘 하루 걷는 속도가 20% 빨라져요',once:1,go(){S.fast=S.day;return'몸이 가벼워요! 오늘 하루 20% 빨리 걸어요'}},
{g:'가게',n:'작업실',i:'axe',a:'목공 하기',d:'판자를 잘라 돈을 벌고 다음 집값을 깎아요',go:()=>play1('build')},
{g:'예술',n:'영화관',i:'ticket',a:'영화 보기',d:'시간이 흐르고 체력을 40 회복해요',once:1,go(){const q=Math.min(.1,Math.max(0,.97-S.t));labor(q*DAY);S.t+=q;S.hp=Math.min(100,S.hp+40);fade=1;return'재미있는 영화였어요. 체력이 40 회복됐어요'}},
{g:'음식',n:'카페',i:'bottle',a:'차 마시기',d:'목마름 60, 배고픔 15를 회복해요',once:1,go(){S.wt=Math.min(100,S.wt+60);S.fd=Math.min(100,S.fd+15);return'향긋한 차와 과자를 먹었어요'}},
{g:'가게',n:'금고방',i:'coin',a:'이자 받기',d:'가진 돈의 3%를 이자로 받아요 (10~200코인)',once:1,go(){const p=clamp(Math.round(S.coin*.03),10,200);earn(p);return`이자 ${won(p)}을 받았어요`}},
{g:'배움',n:'천문대',i:'star',a:'별 보기',d:'밤에 별똥별을 찾으면 30~80코인을 받아요',once:1,no:()=>dark()<.5?'별은 밤에 보여요. 해가 진 뒤 다시 오세요':'',go(){const p=30+Math.random()*51|0;earn(p);return`별똥별을 찾았어요! ${won(p)}을 받았어요`}},
{g:'자연',n:'동물방',i:'paw',a:'쓰다듬기',d:'강아지가 물어 온 자원을 네 개 받아요',once:1,go(){const k=['wood','stone','vine','coco'][Math.random()*4|0];gain(k,4);S.hp=Math.min(100,S.hp+10);return`멍멍! 강아지가 ${NAME[k]} 네 개를 물어 왔어요`}},
{g:'예술',n:'화실',i:'brush',a:'그림 그리기',d:'그림을 그려 60코인에 팔아요',once:1,go(){earn(60);return'멋진 그림이 60코인에 팔렸어요'}}];
/* 추가 방 100가지. 한 줄에: 분류|이름|행동|결과 말|효과|벽 색|바닥 색|가운데 가구|뒤 가구 셋
   효과: h 체력, f 배고픔, w 목마름, c 코인, i 자원 개수, s 걷는 속도, b 책 효과, p 미니 게임 */
const MORE=`
생활|다락방|보물 상자 뒤지기|먼지 쌓인 상자에서 쓸 만한 것을 찾았어요|i vine 5|c9a27a|8a5f3c|trunk|lampst:c9853f|crate|poster:8c4a7a
생활|옷방|옷 갈아입기|새 옷이 몸에 꼭 맞아요|s|f0cfe0|c9a0b4|mannequin:e0507a|hanger|mirror:ffc658|hanger
생활|세탁실|빨래하기|뽀송뽀송한 빨래를 맡긴 손님이 돈을 냈어요|c30|cfe8f4|9fb8c6|washer|shelf:fff:5fb0e0|basket|washer
생활|거울방|거울 보기|오늘따라 얼굴이 환해 보여요|h25|e4d8f4|a894c0|mirror:ffc658|mirror:dfe5e3|lampst:ffd0e0|mirror:e8a0b8
생활|명상실|명상하기|마음이 고요해졌어요|h45|e8e0cc|b9a888|candles|bamboo|panel:b98d68:f0e6d0|bamboo
생활|찜질방|땀 빼기|온몸이 개운해요|h55|d9a066|a86e40|sauna|barrel:5fd0e6|panel:8a5638:ffb060|barrel:5fd0e6
생활|해먹방|흔들흔들 쉬기|바람이 솔솔 불어요|h35|a8dcd0|d8b880|hammock:ff8a5c|pot|poster:4fb0c4|pot
생활|벽난로방|불 쬐기|몸이 따뜻하게 녹았어요|h40|b06a50|7a4633|fireplace|shelf:7a4633:d9583f|clock:8a5638|sofa:8c2f3d
생활|안마방|안마 받기|뭉친 어깨가 다 풀렸어요|h50|c0d8c0|8aa48a|massage|pot|lampst:ffe28a|pot
생활|향기방|향수 만들기|새 향수가 비싸게 팔렸어요|c40|f4d4ec|c8a4c0|perfume|shelf:fff8e6:e8a0d0|flowers:b070c0|shelf:fff8e6:a0c0f0
생활|시계방|태엽 감기|모든 시계가 딱 맞게 움직여요|c35|d0b890|7a5a3a|clock:a4643f|clock:5a332a|gears|clock:c9854f
음식|빵집|빵 굽기|갓 구운 빵 냄새가 고소해요|f55|ffe0b0|c48a58|oven|bread|counter:c9854f:f0c070|bread
음식|케이크 가게|케이크 먹기|달콤한 케이크 한 조각을 먹었어요|f45,h15|ffd4e0|e0a8b8|cake|counter:fff8e6:ff8aa5|cake|shelf:fff8e6:ffb3c6
음식|아이스크림 가게|아이스크림 먹기|머리가 찡하게 시원해요|w40,f20|c8f0ec|90c8c8|icecream|fridge:ffb3c6|counter:fff:8fe0d0|icecream
음식|초밥집|초밥 먹기|신선한 초밥이 입에서 녹아요|f60|f0e4d0|a87850|sushi|noren:35546f|counter:c9854f:ff8a5c|noren:35546f
음식|라면 가게|라면 먹기|뜨끈한 국물까지 다 마셨어요|f55,w10|ffcf90|9a5b38|ramen|noren:e0452f|potstove|noren:e0452f
음식|피자집|피자 굽기|치즈가 쭉 늘어나는 피자가 팔렸어요|p grill|f4b890|8c4a3a|pizza|oven|barrel:8c2f3d|counter:c9583f:ffc658
음식|사탕 가게|사탕 고르기|알록달록한 사탕을 먹고 힘이 났어요|s|ffc4e4|f4a0c8|candy|shelf:fff:ff6ba0|candy|shelf:fff:6bc0ff
음식|찻집|차 마시기|은은한 차 향기가 퍼져요|w60|d8e4b8|8a9a5c|teapot|shelf:7a4633:7fa85a|bamboo|counter:8a5638:d8e4b8
음식|초콜릿 공방|초콜릿 맛보기|진한 초콜릿에 기분이 좋아졌어요|f35,h20|c49070|5a3828|choco|shelf:7a4633:5a2c1c|barrel:5a2c1c|shelf:7a4633:fff3d2
음식|팝콘방|팝콘 튀기기|고소한 팝콘이 모두 팔렸어요|c35|ffe49a|c9583f|popcorn|crate|popcorn|barrel:ffc658
음식|치즈 창고|치즈 먹기|잘 익은 치즈가 고소해요|f50|f4dc90|b08840|cheese|shelf:8a5638:ffc658|cheese|shelf:8a5638:f0a030
음식|김치방|김치 담그기|맛있게 익은 김치를 나눠 팔았어요|c40|e0c8a8|8c6a4c|onggi|onggi|shelf:7a4633:d9402f|onggi
음식|과일 가게|과일 얻기|잘 익은 과일을 한 아름 얻었어요|i berry 6|d0f0b0|a88a58|fruit|crate|stall:5fb45a|crate
예술|도예방|도자기 빚기|매끈한 도자기가 팔렸어요|c45|e4c4a4|a4785a|wheel|vase:4f8fb0|kiln|vase:c9583f
예술|뜨개방|뜨개질하기|포근한 목도리를 떠서 팔았어요|c35|f8d8c8|c89a84|yarn|sofa:e8a0b8|shelf:fff8e6:e0507a|yarn
예술|재봉실|옷 만들기|직접 만든 옷이 팔렸어요|c45|dcd4f0|9a8cb8|sewing|mannequin:5f7fd0|hanger|mannequin:ffc658
예술|사진관|사진 찍기|멋진 기념사진이 팔렸어요|c40|d8dce0|6b7480|camera|spot|panel:fff8e6:7fc0e0|spot
예술|조각실|조각하기|돌덩이가 멋진 조각이 됐어요|c50|e8e8e4|a8a8a4|statue|statue|rocks|statue
예술|춤 연습실|춤추기|신나게 춤췄더니 몸이 가벼워요|s|7a4a9a|3a2a58|disco|speaker|mirror:dfe5e3|speaker
예술|녹음실|노래 녹음하기|새 노래가 섬 전체에 울려 퍼져요|p music|4a5a7a|2f3a52|mic|speaker|panel:2a3446:5fd0a0|speaker
예술|하프방|하프 연주하기|맑은 소리에 마음이 편해져요|p music|fff0c8|d0b478|harp|statue|candles|statue
예술|북 연습실|북 치기|둥둥둥 온몸이 울려요|p music|e8a080|8a4a3a|drum|drum|poster:e0452f|drum
예술|인형극장|인형극 보기|웃다 보니 기운이 났어요|h35|d84a5a|8a5638|puppet|teddy:c9853f|spot|teddy:e8a0b8
예술|서예방|붓글씨 쓰기|힘찬 글씨가 팔렸어요|c35|f4ecd8|8a6a4c|ink|panel:8a5638:fff8e6|bamboo|panel:8a5638:fff8e6
예술|보석 공방|보석 다듬기|반짝이는 보석이 비싸게 팔렸어요|c50|b8d8f0|5a6a8a|gem|crystal:e070b0|lampst:ffe28a|crystal:60d0a0
놀이|볼링장|볼링 치기|스트라이크! 상금을 받았어요|c35|ffd890|d8a860|bowling|shelf:fff:e0452f|panel:35546f:ffc658|shelf:fff:4f8fd0
놀이|탁구장|탁구 치기|빠른 공을 쫓다 보니 몸이 풀렸어요|s|a8d8b8|5a9a78|pingpong|basket|panel:fff:e0452f|basket
놀이|농구장|슛 던지기|깔끔하게 들어갔어요! 상금을 받았어요|c35|f0b080|c9783c|hoop|basket|poster:e8702f|basket
놀이|트램펄린방|폴짝폴짝 뛰기|하늘까지 닿을 것 같아요|s|b0e0ff|7fb0e0|tramp|blocks|balloons|blocks
놀이|미끄럼틀방|미끄럼 타기|슝! 몇 번을 타도 재미있어요|h30|ffe070|8fd07a|slide|blocks|balloons|teddy:c9853f
놀이|볼풀방|공 속에 뛰어들기|공 속에서 동전을 찾았어요|c30|ffc0d8|80c8e8|ballpit|balloons|blocks|balloons
놀이|권투장|권투 연습하기|땀을 흘리고 나니 몸이 날래졌어요|s|c0c4cc|7a3038|ring|bag|panel:33201c:e0452f|bag
놀이|오락실|게임하기|최고 점수로 상금을 받았어요|p dart|3a3070|28204a|arcade:e0452f|arcade:4f8fd0|arcade:ffc658|arcade:5fb45a
놀이|체스방|체스 두기|머리가 맑아졌어요|b|e0d8c8|5a4a3c|chess|shelf:5a332a:e8dcc0|clock:5a332a|shelf:5a332a:33201c
놀이|블록방|블록 쌓기|블록 성을 본 손님이 감탄했어요|c30|ffe8a0|7fc0e0|blocks|blocks|crate|blocks
놀이|기차놀이방|기차 운전하기|칙칙폭폭! 차비를 받았어요|c35|b8e0c8|a8845c|train|poster:4f8fd0|crate|signalp
놀이|자동차 경주방|경주하기|일등으로 들어왔어요!|c45|d0d4dc|4a4e58|car:e0452f|tires|panel:fff:33201c|tires
놀이|회전목마방|목마 타기|빙글빙글 동화 속 같아요|h35|ffd8ec|e0b0d0|carousel|balloons|lampst:ffe28a|balloons
배움|과학 실험실|실험하기|펑! 새로운 약을 만들었어요|h45|d4f0e8|9ab8b4|flask|shelf:fff:60d090|machine:8b9392|shelf:fff:b070e0
배움|로봇 연구실|로봇 부리기|로봇이 자원을 가져다줬어요|i stone 6|c4d4e4|5a6a7c|robot|machine:4f8fd0|gears|machine:e8a04a
배움|발명실|발명하기|기발한 발명품이 팔렸어요|c50|e8d0a0|7a6a50|machine:c9853f|gears|lampst:ffe28a|machine:5f9a8a
배움|컴퓨터실|코딩하기|만든 프로그램이 팔렸어요|c45|a8c0e0|4a5670|computer|server|panel:2a3446:5fd0e6|server
배움|지도방|지도 살피기|지름길을 찾아서 더 빨리 다닐 수 있어요|s|e8d4a8|8a6440|globe|panel:8a5638:d8c090|shelf:7a4633:d8b060|ship
배움|우주선방|발사 버튼 누르기|3, 2, 1, 발사! 구경 온 손님이 돈을 냈어요|c40|2a3466|3a4060|rocket|planet:e88a5c|server|planet:7fb0e0
배움|행성방|행성 바라보기|넓은 우주를 보니 마음이 탁 트여요|h35|1e2450|2e3464|planet:f0b860|planet:5fa0e0|stars|planet:d86a50
배움|공룡방|공룡 만나기|공룡이 등에 태워 줬어요|s|c8dca0|8a9a5c|dino|fern|egg:f0e0b0|fern
배움|화석방|화석 캐기|오래된 화석 옆에서 돌을 잔뜩 캤어요|i stone 7|d8c8a8|9a8464|fossil|rocks|shelf:8a5638:e0d0b0|rocks
배움|화산방|화산 관찰하기|보글보글 용암 연구로 상을 받았어요|c45|d87050|5a3a38|volcano|rocks|fern|rocks
배움|날씨 관측실|날씨 알아보기|내일 날씨를 알려 주고 돈을 받았어요|c35|b8dcf4|8aa8c0|weather|cloudp|panel:fff:5fb0e0|cloudp
배움|톱니바퀴방|톱니 맞추기|덜컹덜컹 기계가 다시 움직여요|p build|c8a878|6a5440|gears|gears|machine:b08840|gears
배움|교실|공부하기|배운 것을 알바에 써먹을 수 있겠어요|b|d8ecc8|b98d68|board|schooldesk|globe|schooldesk
자연|선인장방|선인장 돌보기|선인장 속 시원한 물을 마셨어요|w55|f4d8a0|d8b070|cactus|cactus|rocks|cactus
자연|버섯방|버섯 따기|맛있는 버섯으로 배를 채웠어요|f45|a89078|5c4a3a|mushroom:e0452f|mushroom:c98a4c|fern|mushroom:8a70c0
자연|장미 정원|장미 가꾸기|향기로운 장미가 모두 팔렸어요|c40|ffd0d4|7fae5a|flowers:e0304f|flowers:ff8aa5|trellis|flowers:fff3d2
자연|분수 정원|소원 빌기|분수 속 동전이 반짝여요|c35,w20|c8ecf0|a8c8a0|fountain|pot|statue|pot
자연|대나무방|대나무 베기|곧은 대나무를 얻었어요|i wood 6|c8e4b0|8aa868|bamboo|bamboo|panda|bamboo
자연|벚꽃방|꽃구경하기|흩날리는 꽃잎에 기분이 좋아졌어요|h40|ffe0ec|b8d090|tree:f4a0c0|tree:ffc8dc|lampst:ffb3c6|tree:f4a0c0
자연|꿀벌방|꿀 모으기|달콤한 꿀을 듬뿍 먹었어요|f40,w15|ffe08a|b89a48|hive|flowers:ffc658|hive|flowers:ff8a3c
자연|나비방|나비 쫓기|나비를 따라 뛰다 보니 발이 빨라졌어요|s|d4e4ff|90c080|butterfly|flowers:8fa0f0|fern|flowers:e88ad0
자연|토끼방|당근 주기|토끼가 덩굴을 물어 왔어요|i vine 6|e8f0c8|98b870|rabbit|flowers:ff8a3c|crate|flowers:ff8a3c
자연|고양이방|고양이와 놀기|골골골, 고양이 덕분에 기운이 났어요|h45|f4dcc4|c8a080|cat:e8a050|cat:5a5a62|sofa:7fc0c0|cat:fff3e0
자연|거북이방|거북이와 걷기|느릿느릿 산책도 좋네요|h35|b8e8d0|d8c890|turtle|fern|tank|rocks
자연|앵무새방|말 가르치기|앵무새가 구경꾼에게 돈을 받아 왔어요|c35|b8f0c0|8a6a4c|parrot|pot|cage|pot
자연|펭귄방|펭귄과 미끄러지기|차가운 물을 시원하게 마셨어요|w50,h10|d4f0ff|a8d4ec|penguin|snowman|icecube|icecube
가게|꽃집|꽃다발 만들기|예쁜 꽃다발이 팔렸어요|c40|e4f8d8|a88a68|flowers:e88ad0|stall:ff8aa5|flowers:ffc658|shelf:8a5638:ff6ba0
가게|장난감 가게|장난감 팔기|아이들이 줄을 서서 사 갔어요|c45|fff0a0|e0885c|teddy:c9853f|shelf:fff:5fb45a|blocks|teddy:8fb0e0
가게|모자 가게|모자 쓰기|멋진 모자를 쓰니 발걸음이 가벼워요|s|d8c8e8|8a7098|hats|hats|mirror:ffc658|hats
가게|우체국|편지 나르기|편지를 모두 보내고 품삯을 받았어요|c35|f8c4b4|a86a5c|mailbox|shelf:c9583f:fff8e6|crate|counter:c9583f:fff
가게|미용실|머리 자르기|머리도 마음도 산뜻해졌어요|h30|c0ecec|6a8a90|barber|mirror:fff|shelf:fff:ff8aa5|mirror:fff
가게|약초방|약초 달이기|쓴 약을 마시니 힘이 솟아요|h60|cfdcb0|7a6a44|mortar|shelf:7a4633:6aa050|onggi|fern
가게|대장간|쇠 두드리기|튼튼한 농기구가 팔렸어요|c50|a87c6a|4a4040|anvil|kiln|barrel:4f8fb0|rocks
가게|인쇄소|신문 찍기|섬 소식을 알바에도 써먹을 수 있어요|b|e0e0d8|7a746c|press|shelf:5d6b71:fff|crate|shelf:5d6b71:fff
가게|시장방|장사하기|손님이 몰려와 금방 다 팔았어요|c45|ffe4b8|b88a58|stall:e0452f|crate|fruit|crate
가게|골동품방|골동품 닦기|낡은 꽃병이 알고 보니 보물이었어요|c50|c8b49c|5a4438|vase:4f8fb0|clock:5a332a|statue|vase:c9a040
가게|배 수리소|배 고치기|고친 배의 주인이 나무를 줬어요|i wood 7|a8d0e0|8a6a4c|ship|barrel:8a5638|anchor|crate
가게|비행기 조종실|하늘 날기|하늘에서 지름길을 찾았어요|s|b0d8ff|707c8c|plane|panel:2a3446:5fd0a0|cloudp|panel:2a3446:ff8a5c
상상|왕의 방|왕좌에 앉기|백성들이 세금을 바쳤어요|c60|b03a4a|6a2a3a|throne|knight|panel:ffc658:8c2f3d|knight
상상|마법사방|주문 외우기|수리수리 마수리! 체력이 차올라요|h60|5a4090|3a2c60|orb|potstove|stars|shelf:3a2c50:b070e0
상상|유령방|유령과 놀기|착한 유령이 동전을 두고 갔어요|c35|4a4460|302c44|ghostp|pumpkin|candles|ghostp
상상|해적방|보물 나누기|해적들이 몫을 나눠 줬어요|c55|8a6a50|5a4030|treasure|barrel:8a5638|flagp|ship
상상|얼음방|얼음 깨 먹기|아드득! 속까지 시원해요|w60|d8f4ff|b0dcf0|igloo|snowman|icecube|snowman
상상|크리스마스방|선물 열기|선물 상자에 코코넛이 가득해요|i coco 5|c04848|2f6a4a|xmas|gifts|snowman|gifts
상상|핼러윈방|사탕 받기|사탕을 먹고 온몸에 힘이 넘쳐요|s|f09040|3a2a40|pumpkin|ghostp|pumpkin|candles
상상|수정 동굴방|수정 캐기|빛나는 수정이 팔렸어요|c50|6a5aa0|463c70|crystal:b080f0|crystal:60c8f0|rocks|crystal:f080c0
상상|용의 방|알 품기|아기 용이 고맙다며 돌을 줬어요|i stone 8|a05040|4a3434|dragon|egg:60b080|treasure|egg:e07050
상상|열기구방|하늘 구경하기|구름 사이로 섬이 한눈에 보여요|h40|a8e0ff|d8ecf4|balloon|cloudp|balloons|cloudp
상상|캠핑방|마시멜로 굽기|노릇한 마시멜로가 꿀맛이에요|f40,h10|4a6a5a|6a8a58|tentp|campfire|crate|lampst:ffb060
상상|무지개방|무지개 건너기|무지개 끝에서 동전을 찾았어요|c40|e8f8ff|ffe8f0|rainbow|cloudp|flowers:ffc658|cloudp
상상|구름방|구름에 눕기|폭신폭신, 잠이 솔솔 와요|h50|d8ecff|f0f8ff|cloudp|stars|cloudp|balloons
`;
const batchim=s=>(s.charCodeAt(s.length-1)-44032)%28,jo=(s,a,b)=>s+(batchim(s)?a:b),euro=s=>s+(batchim(s)%28&&batchim(s)!=8?'으로':'로');
const FX={h:['med',n=>`체력을 ${n} 회복해요`,n=>{S.hp=Math.min(100,S.hp+n);return`체력이 ${n} 회복됐어요`}],f:['cook',n=>`배고픔을 ${n} 회복해요`,n=>{S.fd=Math.min(100,S.fd+n);return`배고픔이 ${n} 회복됐어요`}],w:['bottle',n=>`목마름을 ${n} 회복해요`,n=>{S.wt=Math.min(100,S.wt+n);return`목마름이 ${n} 회복됐어요`}],
c:['coin',n=>`${n}코인을 받아요`,n=>{earn(n);return`${n}코인을 받았어요`}],s:['boots',()=>'오늘 하루 걷는 속도가 20% 빨라져요',()=>{S.fast=S.day;return'오늘 하루 20% 빨리 걸어요'}],b:['book',()=>'다음에 직접 하는 알바 한 번의 품삯이 1.5배가 돼요',()=>{S.brain=1;return'다음 알바 품삯이 1.5배예요'}]};
const TOYI={dart:'dart',music:'note',grill:'cook',build:'house'},TOYD={dart:'조준 게임을 하고 상금을 받아요',music:'박자에 맞춰 연주하고 돈을 벌어요',grill:'알맞게 구워 팔고 배고픔도 25 회복해요',build:'정확히 맞춰 돈을 벌고 다음 집값을 깎아요'};
function mkRoom(g,n,a,msg,fx,m){if(fx[0]=='p'){const k=fx.slice(2);return{g,n,a,m,i:TOYI[k],d:TOYD[k],go:()=>play1(k)}}
 const e=fx.split(',').map(x=>{if(x[0]=='i'){const[,k,c]=x.split(' ');return[k,`${NAME[k]} ${c}개를 얻어요`,()=>{gain(k,+c);return`${NAME[k]} ${c}개를 얻었어요`}]}const F=FX[x[0]],v=+x.slice(1);return[F[0],F[1](v),()=>F[2](v)]});
 return{g,n,a,m,i:e[0][0],once:1,d:e.map(x=>x[1]).join('. '),go:()=>`${msg}. `.replace('!.','!')+e.map(x=>x[2]()).join(', ')}}
const BASE=MORE.trim().split('\n').map(l=>{const[g,n,a,msg,fx,...m]=l.split('|');return{g,n,a,msg,fx,m}});
for(const b of BASE)ROOMS.push(mkRoom(b.g,b.n,b.a,b.msg,b.fx,b.m));
/* 끝없는 방: 번호만으로 이름, 색, 가구, 효과가 정해지므로 같은 번호는 언제나 같은 방이다
   분위기: 이름|벽|바닥|물들이는 색|세기 */
const MOODS=`황금|f4d480|a8782c|ffc22e|.62
은빛|d8e2ea|8494a4|dfeaf4|.62
무지개|fff0f8|a8c8f0|*|.6
달빛|4a5a90|2c3660|b8ccff|.5
별빛|2c2c64|1e2048|ffe88a|.42
햇살|ffe89a|e0b050|ffdc50|.42
노을빛|f0906a|8c4a5c|ff7a50|.45
새벽|a8b4e0|5a6490|a8b8ff|.45
한밤의|20264a|161a34|5a6ae0|.45
얼음|d4f2ff|a0d4ec|a8e8ff|.6
눈꽃|f4faff|c8dcec|ffffff|.6
불꽃|d85a30|5a2420|ff5a1e|.5
용암|8a3024|30201e|ff4a10|.55
바닷빛|7accdc|2c7c98|2cb0d0|.48
심해|143c64|0c2440|2c8cc8|.5
산호|ffb4a0|d87c74|ff7c70|.5
숲속|8ab87a|4c6a3c|4c9c4c|.45
이끼|a8b070|5c6a38|8c9c40|.48
단풍|e8a050|8c4a2c|e8601e|.48
봄꽃|ffd8e4|a8d088|ff9cc0|.48
라벤더|dcc8f4|8c74b4|b088f0|.5
장밋빛|f8b0bc|a84c64|f0406c|.48
딸기|ffc0c8|e0606c|ff3c54|.48
레몬|fff4a0|d8c040|ffe82c|.5
민트|c0f4dc|6cbca0|5ce8b4|.5
초콜릿빛|b88c6c|4c2c20|7a4024|.58
포도|b898d8|503070|8c3cc0|.5
수박|b8e8a0|3c8c50|ff4c60|.45
우윳빛|fffaf0|e0d4c0|fff6e4|.6
꿀빛|ffdc8c|c08830|ffb020|.52
에메랄드|90e0b8|1c6c50|14c080|.6
루비|e87c8c|701c34|e8143c|.6
사파이어|88b0f0|1c3c80|1c60e8|.6
자수정|c0a0f0|482c78|9040e8|.6
구릿빛|dca07c|70402c|d07840|.6
흑요석|54505c|201e26|3c3848|.62
유리|e0f6f6|a8ccd0|c0f4f4|.62
네온|30184c|180c2c|ff2cd0|.5
파스텔|fce4f0|c8dcf4|ffd0f0|.5
사막|f0d49c|c89c5c|e8b868|.48`.split('\n').map(l=>l.split('|'));
const NB=BASE.length,NM=MOODS.length,L0=NB*NM,L1=NB*(NB-1)*NM,SPEC=BASE.flatMap(b=>b.m.slice(2));
// 번호 → 분위기와 방 하나(앞 4천 가지) 또는 방 둘(다음 39만 6천 가지), 그 뒤로는 호수가 붙는다
function genes(i){let n=i-ROOMS.length;if(n<L0){n=n*1327%L0;return{m:n%NM,a:n/NM|0,b:-1,k:0}}n-=L0;const k=Math.floor(n/L1);n=(n%L1)*131071%L1;const y=Math.floor(n/NM),a=Math.floor(y/(NB-1)),b=y%(NB-1);return{m:n%NM,a,b:b>=a?b+1:b,k}}
const genName=i=>{const x=genes(i);return`${MOODS[x.m][0]} ${BASE[x.a].n}${x.b<0?'':' 겸 '+BASE[x.b].n}${x.k?` ${x.k+1}호`:''}`};
const made=new Map;
function getRoom(i){if(i<ROOMS.length)return ROOMS[i];let r=made.get(i);if(r)return r;const x=genes(i),A=BASE[x.a],B=BASE[x.b],M=MOODS[x.m],rnd=rng(i*7919+13),any=()=>SPEC[rnd()*SPEC.length|0];
 const toy=[A,B].find(b=>b?.fx[0]=='p'),fx=toy?toy.fx:[...new Set([A,B].flatMap(b=>b?b.fx.split(','):[]))].join(',');
 r=mkRoom(A.g,genName(i),(toy||A).a,A.msg,fx,[M[1],M[2],A.m[2],any(),B?B.m[2]:any(),any()]);r.t=[M[3],+M[4]];r.v=rnd()<.6?0:rnd()<.5?1:2;if(made.size>400)made.clear();made.set(i,r);return r}
const roomId=n=>S.rooms?.[n]??n-1,room=n=>n?getRoom(roomId(n)).n:'우리 방';
/* 지하: 층 번호는 -1, -2, ... 끝없이 이어지고, 깊을수록 비싼 광석이 나온다 */
const CQ=210,CD=150,CAVES=[
{n:'광산 갱도',i:'coal',a:'광차 뒤지기',d:'석탄을 네 개 얻어요',go(){gain('coal',4);return'광차에 석탄이 남아 있었어요'}},
{n:'버섯 동굴',i:'cook',a:'버섯 먹기',d:'배고픔을 50 회복해요',go(){S.fd=Math.min(100,S.fd+50);return'빛나는 버섯이 고소해요. 배고픔이 50 회복됐어요'}},
{n:'지하 호수',i:'bottle',a:'물 마시기',d:'목마름을 가득 채우고 물통도 채워요',free:1,go(){S.wt=100;if(S.own.bottle)S.water=3;SFX.get();say('시원한 지하수를 마셨어요')}},
{n:'수정 동굴',i:'gem',a:'수정 살펴보기',d:'보석을 한 개 얻어요',go(){gain('gem',1);return'수정 틈에서 보석을 찾았어요'}},
{n:'용암 동굴',i:'iron',a:'쇠 달구기',d:'철광석을 세 개 얻어요',go(){gain('iron',3);return'용암 열기로 쇳덩이를 녹여 냈어요'}},
{n:'고대 유적',i:'coin',a:'보물 상자 열기',d:'깊을수록 많은 코인을 받아요 (50~300코인)',go(l){const p=Math.min(300,45+l*5);earn(p);return`고대의 보물에서 ${won(p)}을 찾았어요`}},
{n:'얼음 동굴',i:'bottle',a:'얼음 먹기',d:'목마름 50, 체력 20을 회복해요',go(){S.wt=Math.min(100,S.wt+50);S.hp=Math.min(100,S.hp+20);return'아드득! 머리까지 시원해요'}},
{n:'화석 동굴',i:'stone',a:'뼈 조사하기',d:'박물관에서 60코인을 받아요',go(){earn(60);return'거대한 공룡 뼈를 알리고 60코인을 받았어요'}},
{n:'지하 온천',i:'bath',a:'온천욕하기',d:'체력을 80 회복해요',go(){S.hp=Math.min(100,S.hp+80);fade=.7;return'온몸이 사르르 녹아요. 체력이 80 회복됐어요'}},
{n:'반딧불 동굴',i:'star',a:'반딧불 따라가기',d:'오늘 하루 걷는 속도가 20% 빨라져요',go(){S.fast=S.day;return'반딧불을 쫓다 보니 발이 빨라졌어요. 오늘 하루 20% 빨리 걸어요'}}];
const caveId=l=>S.caves[l]??(l<=CAVES.length?l-1:rng(l*31+7)()*CAVES.length|0),digCost=()=>70+35*S.dig;
const floorName=f=>f<0?`지하 ${(-f).toLocaleString('ko-KR')}층 ${CAVES[caveId(-f)].n}`:`${(f+1).toLocaleString('ko-KR')}층 ${room(f)}`;
// 광맥: 층마다 여섯 곳, 한 곳에서 세 번 캔다. 날마다 다시 생긴다
const SLOT=[[-165,-100],[-100,-116],[-34,-120],[42,-118],[112,-112],[172,-66],[-176,-28],[-168,62],[-100,104],[-30,114],[176,10]],vmemo={};
function veins(l){if(vmemo[l])return vmemo[l];const r=rng(l*977+5),s=SLOT.map(p=>[r(),p]).sort((a,b)=>a[0]-b[0]).slice(0,6);return vmemo[l]=s.map(([,p])=>{const v=r()*100,d=Math.min(l,30);
 return{x:p[0],y:p[1],v:r(),k:l>11&&v<d*.7-5?'star':l>5&&v<d*1.3?'gem':l>2&&v<20+d*1.6?'gold':v<62+d?'iron':'coal'}})}
const vein=l=>S.ore[l]?.d==S.day?S.ore[l]:S.ore[l]={d:S.day,n:[3,3,3,3,3,3]};
function mine(l,i,o){if(!S.own.pick){say('광석을 캐려면 곡괭이가 필요해요. 가방·제작에서 만드세요');SFX.no();return}vein(l).n[i]--;SFX.hit();gain(o.k,1+Math.floor(l/10),S.x+(o.x+W.home.x-S.x)*.7,o.y+W.home.y-20)}
function useCave(){const l=-S.fl,c=CAVES[caveId(l)];if(c.free)return c.go(l);if(S.used['c'+l]==S.day){say('오늘은 이미 했어요. 내일 다시 오거나 다른 층으로 가 보세요');SFX.no();return}S.used['c'+l]=S.day;SFX.make();say(c.go(l),4);save()}
// 승강기: 집과 지하는 크기가 달라서 오갈 때 승강기 앞에 내린다
function ride(f){const q=f<0?CQ:halfW(),D=f<0?CD:halfD();if(f<0!=S.fl<0){S.x=W.home.x+q-78;S.y=W.home.y+D-34}S.fl=f;fade=.9;beep(f<0?500:420,f<0?240:760,.35);shut();say(floorName(f));if(f<0&&!S.told.dig2){S.told.dig2=1;say('지하에 왔어요. 곡괭이로 반짝이는 광맥을 캐서 상점에 파세요',5)}save()}
function play1(k){mini={...TOY[k].init(),k,m:'',home:1};open('mini')}
function useRoom(){const i=roomId(S.fl),r=getRoom(i),f='f'+S.fl;if(!r.once)return r.go();const no=S.used[i]==S.day?`${jo(r.n,'은','는')} 하루에 한 번만 쓸 수 있어요. 내일 다시 오세요`:S.used[f]==S.day?'이 층은 오늘 이미 썼어요. 다른 층에 가거나 내일 다시 오세요':r.no?.();if(no){say(no);SFX.no();return}S.used[i]=S.used[f]=S.day;SFX.make();say(r.go(),4);save()}
const lit=(x,y,r)=>inBox(x,y,60)||S.fires.some(f=>f.fuel>0&&hyp(f.x-x,f.y-y)<r);
const won=n=>n.toLocaleString('ko-KR')+'코인';
const houseCost=n=>Math.round((80+45*n)*(1-Math.min(.3,.03*(hired('build')+(S.cut||0))))),rent=n=>5*n;
const rank=n=>n<2?'오두막':n<4?'통나무집':n<7?'저택':n<12?'성':n<25?'높은 탑':n<60?'하늘탑':'구름 위의 집';
const earn=n=>{S.coin+=n;floats.push({s:'+'+won(n),x:S.x,y:S.y-60,t:1.1});SFX.make()};
const shipHere=()=>S.day>1&&S.t>.38&&S.t<.62;

/* ---------- 행동 ---------- */
function under(){let b=null,bd=1e9;const l=-S.fl,X=W.home.x,Y=W.home.y,c=CAVES[caveId(l)],put=(x,y,r,s,go)=>{const d=hyp(X+x-S.x,Y+y-S.y)-r;if(d<34&&d<bd){bd=d;b={x:X+x,y:Y+y,r,s,go}}};
 put(CQ-36,CD-38,16,'층 이동',()=>open('lift'));put(0,0,46,c.a,useCave);const n=vein(l).n;veins(l).forEach((o,i)=>n[i]&&put(o.x,o.y,20,NAME[o.k]+' 캐기',()=>mine(l,i,o)));return b}
function target(){
 if(S.mode!='land')return null;let b=null,bd=1e9;if(S.fl<0)return under();
 for(const m of S.fl?[]:S.mobs){const d=hyp(m.x-S.x,m.y-S.y);if(d<66&&d<bd){bd=d;b={x:m.x,y:m.y,s:'공격',go:()=>strike(m)}}}
 if(b)return b;
 const put=(x,y,r,s,go,off=0)=>{const d=hyp(x-S.x,y-S.y)-r;if(d<34&&d+off<bd){bd=d+off;b={x,y,r,s,go}}};
 W.nodes.forEach((n,i)=>{if(!S.n[i]||Math.abs(n.x-S.x)>80||Math.abs(n.y-S.y)>80)return;
  put(n.x,n.y,RAD[n.k],{palm:'코코넛 따기',tree:'나무 베기',rock:'돌 캐기',vine:'덩굴 뜯기',berry:'열매 따기',drift:'나무 줍기'}[n.k],()=>gather(n,i))});
 for(const f of S.fires){let s,go;const wood=()=>{S.inv.wood--;f.fuel=Math.min(240,f.fuel+70);SFX.get();say('장작을 넣었어요',1.5)};
  if(f.fuel<20){if(!inv('wood'))continue;s='장작 넣기';go=wood}
  else if(inv('meat')){s='고기 굽기';go=()=>{S.inv.meat--;gain('cook',1)}}
  else if(S.t>.6){s='잠자기';go=sleep}
  else if(inv('wood')&&f.fuel<170){s='장작 넣기';go=wood}else continue;
  put(f.x,f.y,16,s,go,-20)}
 const p=W.p;
 put(p[0].x,p[0].y,50,['뗏목 만들기','돛 달기','출항하기'][S.raft],launch);
 if(!S.pages[0])put(p[1].x,p[1].y,70,'난파선 뒤지기',()=>{page(0);gain('wood',2);gain('vine',2,S.x,S.y-72)});
 if(S.wt<97||S.own.bottle&&S.water<3)put(p[2].x,p[2].y,96,'물 마시기',()=>{S.wt=Math.min(100,S.wt+30);SFX.get();if(S.own.bottle&&S.water<3){S.water=3;say('물통도 가득 채웠어요')}});
 if(!S.chest)put(p[3].x,p[3].y,24,'상자 열기',()=>open('chest'));
 if(!S.pages[2])put(p[4].x,p[4].y-20,30,'일기 줍기',()=>page(2));
 else if(!S.sig)put(p[4].x,p[4].y-20,30,'봉화대 쌓기',()=>{if(pay(BUILD.signal.c)){S.sig=1;say('봉화대 완성! 배가 보일 때 횃불로 불을 붙이세요',5);save()}});
 else put(p[4].x,p[4].y-20,30,'봉화 피우기',()=>{if(!S.own.torch){say('불을 붙일 횃불이 필요해요');SFX.no()}else if(!shipHere()){say(S.day<2?'배는 둘째 날부터 지나가요':'지금은 배가 안 보여요. 한낮이 지나 다시 오세요');SFX.no()}else win('signal')});
 if(!S.house)put(W.home.x,W.home.y,60,'집 짓기',()=>open('house'));
 else if(!inside())put(W.home.x+66,W.home.y+halfD()+34,8,'집 넓히기',()=>open('house'));
 else{const q=halfW(),D=halfD(),X=W.home.x,Y=W.home.y;b=null;bd=1e9;
  put(X+q-36,Y+D-38,16,'층 이동',()=>open('lift'));
  if(S.fl){const r=getRoom(roomId(S.fl));put(X-30,Y+8,44,r.a.call?r.a():r.a,useRoom);return b}
  put(X-q+46,Y-D+58,40,S.t>.6?'잠자기':'낮잠 자기',S.t>.6?sleep:nap);
  put(X+q-34,Y-D+30,26,'고기 굽기',()=>{if(!inv('meat')){say('구울 생고기가 없어요');SFX.no()}else{S.inv.meat--;gain('cook',1)}});
  put(X+q-28,Y-D+92,14,'물 마시기',()=>{S.wt=Math.min(100,S.wt+30);if(S.own.bottle)S.water=3;SFX.get()});
  put(X-q+42,Y+D-40,26,'집 넓히기',()=>open('house'));return b}
 put(W.shop.x,W.shop.y,40,'상점·알바',()=>open('shop'));
 if(!S.pages[1])put(p[5].x,p[5].y+20,40,'동굴 들어가기',()=>{if(!S.own.torch){say('너무 어두워요. 횃불이 필요해요');SFX.no()}else page(1)});
 return b}
function page(i){S.pages[i]=1;SFX.make();open('page',i);save()}
function gather(n,i){
 let k={palm:'coco',tree:'wood',rock:'stone',vine:'vine',berry:'berry',drift:'wood'}[n.k];
 if(n.k=='tree'&&!S.own.axe){say('맨손으로는 안 돼요. 돌도끼가 필요해요');SFX.no();return}
 S.n[i]--;n.sh=.25;if(n.k=='tree'||n.k=='rock')SFX.hit();tally(n.k=='rock'?'mine':/vine|palm|berry/.test(n.k)?'pick':'');gain(k,n.k=='tree'&&!S.n[i]?2:1,n.x,n.y-40)}
function strike(m){swing=.25;SFX.hit();m.hp-=S.own.spear?3:S.own.axe?2:1;m.hit=.2;const d=hyp(m.x-S.x,m.y-S.y)||1;shove(m,(m.x-S.x)/d*26,(m.y-S.y)/d*26);
 if(m.k=='boar'){m.st=0;m.cd=.7}
 if(m.hp<=0){S.mobs=S.mobs.filter(o=>o!=m);if(m.k=='boar')tally('boar');const j=S.job;if(j?.k=='hunt'&&m.k=='crab'&&++j.n>=j.need){earn(j.pay);S.job=null;say(`알바 끝! ${won(j.pay)}을 받았어요`)}gain('meat',m.k=='boar'?2:1,m.x,m.y-30);if(!S.told.meat){S.told.meat=1;say('생고기는 모닥불에서 구우면 먹을 수 있어요',4)}}}
function nap(){fade=1;labor(.08*DAY);S.t+=.08;S.hp=Math.min(100,S.hp+25);say('잠깐 눈을 붙였어요. 체력이 회복됐어요')}
function hurt(n,why){if(S.hp<=0)return;S.hp-=n;flash=.3;SFX.hurt();S.why=why}
// 알바생이 dt초 동안 번 코인을 받는다. S.goods가 켜져 있으면 코인 대신 자원을 받는다
const crops=r=>r.g.length>2&&sea4()==3?['vine','coco']:r.g;
const wage=k=>{const r=HIRE[k];if(!r.g)return Math.round(DAY/r.s)*(r.c||1);const g=crops(r);return Math.round(DAY/r.s*g.reduce((a,c)=>a+price(c),0)/g.length)};
const wages=()=>Object.keys(HIRE).reduce((a,k)=>a+(S.goods&&HIRE[k].g?0:hired(k)*wage(k)),0);
const tips={};
function labor(dt){for(const k in HIRE){const r=HIRE[k],n=hired(k);if(!n)continue;S.acc[k]=(S.acc[k]||0)+dt*n/r.s;while(S.acc[k]>=1){S.acc[k]--;S.turn=(S.turn||0)+1;const g=r.g&&crops(r),c=g&&g[S.turn%g.length];
   if(c&&S.goods)add(c,1);else{const v=c?price(c):r.c||1;S.coin+=v;S.earned=(S.earned||0)+v;(tips[k]??={v:0,t:0}).v+=v}}
  const p=tips[k];if(p&&(p.t-=dt)<=0&&p.v){const c=crew.find(c=>c.k==k);if(c&&hyp(c.x-S.x,c.y-S.y)<520)floats.push({s:'+'+won(p.v),x:c.x,y:c.y-45,t:1.1});p.v=0;p.t=3}}}
let crew=[];
const SPOT={cook:()=>[W.shop.x-84,W.shop.y+20],nurse:()=>[W.shop.x-100,W.shop.y-36],music:()=>[W.p[0].x+80,W.p[0].y-50],build:()=>[W.home.x-(S.house?100:150),W.home.y+(S.house?halfD()+44:110)]};
function crewStep(dt){const want=[1,2].flatMap(n=>Object.keys(HIRE).filter(k=>hired(k)>=n&&(n<2||k!='sell'))).slice(0,18);
 if(want.join()!=crew.map(c=>c.k).join())crew=want.map((k,i)=>crew.find(c=>c.k==k&&!c.u&&(c.u=1))||{k,x:W.shop.x-40+i*9,y:W.shop.y+48,a:0,p:0,w:0,to:null});for(const c of crew)delete c.u;
 for(const c of crew){if(c.k=='sell'){c.x=W.shop.x+74;c.y=W.shop.y+16;c.w=1;c.a=0;continue}
  const st=SPOT[c.k]?.();if(st){const j=crew.indexOf(c)>crew.findIndex(o=>o.k==c.k)?30:0;c.x=st[0]+j;c.y=st[1];c.w=1;c.a=0;continue}
  if(c.w>0){c.w-=dt;if(c.w<=0)c.to=null;continue}
  if(!c.to){const ks={wood:/tree/,stone:/rock/,pick:/vine|palm|berry/,hunt:/tree|bush|berry/,fish:/drift/,guard:/rock|drift/,guide:/palm|berry/}[c.k],o=W.nodes.filter(n=>!n.gone&&ks.test(n.k)&&hyp(n.x-c.x,n.y-c.y)<520);const n=o[Math.random()*o.length|0]||W.shop;c.to={x:n.x,y:n.y+30,nx:n.x,ny:n.y}}
  const dx=c.to.x-c.x,dy=c.to.y-c.y,d=hyp(dx,dy);if(d<6){c.w=3+Math.random()*4;c.a=Math.atan2(c.to.nx-c.x,c.to.ny-c.y);continue}
  c.a=Math.atan2(dx,dy);c.p+=dt*9;c.x+=dx/d*95*dt;c.y+=dy/d*95*dt;const p=W.p[2],q=hyp(c.x-p.x,c.y-p.y);if(S.house){const hr=hyp(halfW(),halfD())+14,ex=c.x-W.home.x,ey=c.y-W.home.y,e=hyp(ex,ey)||1;if(e<hr){const s=ex*dy-ey*dx>0?1:-1;c.x=W.home.x+ex/e*hr-ey/e*60*dt*s;c.y=W.home.y+ey/e*hr+ex/e*60*dt*s}}if(q<112){c.x=p.x+(c.x-p.x)/q*112+dy/d*60*dt;c.y=p.y+(c.y-p.y)/q*112-dx/d*60*dt}}}
function sleep(){labor((1-S.t)*DAY);S.t=1;S.hp=Math.min(100,S.hp+(inBox(S.x,S.y,60)?70:35));S.fd=Math.max(8,S.fd-16);S.wt=Math.max(8,S.wt-16);fade=1;newDay();say('푹 잤어요. '+morning(),5)}
function newDay(){S.t=.02;S.day++;S.ship=0;S.ore={};for(const k in S.used)if(S.used[k]<S.day)delete S.used[k];W.nodes.forEach((n,i)=>{if(!/tree|rock/.test(n.k)||S.day%2)S.n[i]=n.gone?0:yieldOf(n.k)});S.sold={};S.coin+=rent(S.house);if(hired('cook'))S.fd=Math.min(100,S.fd+25);S.mobs=mobs();S.fires=S.fires.filter(f=>f.fuel>0);mark();save()}
const morning=()=>{const s=SEAS[sea4()];const w=S.earned?`. 알바생이 번 돈 ${won(S.earned)}`:'';S.earned=0;return(S.day%2?`${s.n}이 왔어요. ${s.d}`+rented():`${S.day}일째 아침이에요`+(sea4()==2?'. 내일부터 겨울이니 땔감과 먹을 것을 모아 두세요':'')+rented())+w};
const rented=()=>S.house?`. 민박 수입 ${won(rent(S.house))}`:'';
const PREP={coco:4};
function launch(){
 if(S.raft==0){if(pay(BUILD.raft.c)){S.raft=1;say('뗏목 몸체 완성! 이제 돛이 필요해요',4);save()}}
 else if(S.raft==1){if(pay(BUILD.sail.c)){S.raft=2;say('돛을 달았어요. 코코넛 4개와 물을 채운 물통을 챙기세요',5);save()}}
 else if(!has(PREP)||S.water<3){SFX.no();say('항해 준비물이 모자라요: '+[lack(PREP),S.water<3?(S.own.bottle?'가득 찬 물통':'코코넛 물통'):''].filter(Boolean).join(', '),4)}
 else{for(const k in PREP)S.inv[k]-=PREP[k];const p=W.p[0],R=W.edge(p.a)*1.14;S.mode='raft';S.hull=3;S.x=Math.cos(p.a)*R;S.y=Math.sin(p.a)*R;vx=vy=0;fade=1;SFX.win();say('암초를 피해 먼바다로 나가세요!',4)}}
function wrecked(){const p=W.p[0];S.mode='land';S.raft=1;add('cloth',1);S.x=p.x*.95;S.y=p.y*.95;S.hp=Math.max(15,S.hp-25);fade=1;SFX.hurt();say('암초에 부딪혀 돛대가 부러졌어요. 돛천은 건졌으니 다시 달아 보세요',6);save()}
function eat(k){if(!inv(k))return;S.inv[k]--;const e={coco:[12,16,0],berry:[14,5,0],cook:[42,0,12]}[k];S.fd=Math.min(100,S.fd+e[0]);S.wt=Math.min(100,S.wt+e[1]);S.hp=Math.min(100,S.hp+e[2]);SFX.get()}

/* ---------- 목표 ---------- */
function goal(){const p=W.p,j=S.job;
 if(j&&S.mode=='land'){if(FIELD[j.k])return FIELD[j.k].goal(j);if(j.k=='shell')return[`조개 줍기 알바: ${j.n}/${j.need}개 · ${Math.ceil(j.t)}초`,[...j.items].sort((a,b)=>hyp(a.x-S.x,a.y-S.y)-hyp(b.x-S.x,b.y-S.y))[0]];
  if(j.k=='del')return[`배달 알바: ${PN[j.to]} · ${Math.ceil(j.t)}초`,p[j.to]];
  const c=S.mobs.filter(m=>m.k=='crab').sort((a,b)=>hyp(a.x-S.x,a.y-S.y)-hyp(b.x-S.x,b.y-S.y))[0];return[`게 잡기 알바: ${j.n}/${j.need}마리`,c]}
 if(S.mode=='raft')return[`먼바다로 나가기 · 뗏목 내구도 ${S.hull}/3`,{x:S.x*2,y:S.y*2}];
 if(escapes())return[`자유로운 섬 생활 · 탈출 ${escapes()}번`,null];
 if(!S.own.axe)return[has(REC[0].c)?'가방·제작에서 돌도끼 만들기':'돌도끼 재료 모으기: '+lack(REC[0].c),null];
 if(!S.told.fire)return[has(REC[1].c)?'가방·제작에서 모닥불 피우기':'밤이 오기 전 모닥불 재료: '+lack(REC[1].c),null];
 if(!S.pages[0])return['해변을 따라 난파선 조사하기',p[1]];
 if(!S.pages[2])return['산 정상에서 일기 찾기',p[4]];
 if(!S.own.torch)return['동굴을 밝힐 횃불 만들기',null];
 if(!S.pages[1])return['횃불을 들고 동굴 들어가기',p[5]];
 if(!S.chest)return['야영지 상자의 암호 풀기',p[3]];
 if(S.raft==0)return[has(BUILD.raft.c)?'출항 해변에서 뗏목 만들기':'뗏목 재료: '+lack(BUILD.raft.c),p[0]];
 if(S.raft==1)return[has(BUILD.sail.c)?'출항 해변에서 돛 달기':'돛 재료: '+lack(BUILD.sail.c),p[0]];
 if(!S.own.bottle)return['항해용 코코넛 물통 만들기',null];
 if(S.water<3)return['샘에서 물통 채우기',p[2]];
 if(!has(PREP))return['항해 식량: '+lack(PREP),null];
 return['출항 해변에서 떠나기!',p[0]]}

/* ---------- 입력 ---------- */
const keys={};let look=null,yaw=0,pitch=.62,dist=560,dir=0,joy=null,hold=false,holdT=0;
cv.addEventListener('pointerdown',e=>{if(mode!='play')return;if(G3&&e.clientX>VW*.52){if(!look){look={id:e.pointerId,x:e.clientX,y:e.clientY};cv.setPointerCapture?.(e.pointerId)}return}if(joy)return;joy={id:e.pointerId,ox:e.clientX,oy:e.clientY,x:e.clientX,y:e.clientY};cv.setPointerCapture?.(e.pointerId)});
cv.addEventListener('wheel',e=>{dist=clamp(dist*(1+Math.sign(e.deltaY)*.08),320,900)},{passive:true});
cv.addEventListener('pointermove',e=>{if(look?.id==e.pointerId){yaw-=(e.clientX-look.x)*.007;pitch=clamp(pitch+(e.clientY-look.y)*.005,.2,1.2);look.x=e.clientX;look.y=e.clientY;return}if(joy?.id!=e.pointerId)return;joy.x=e.clientX;joy.y=e.clientY;const d=hyp(joy.x-joy.ox,joy.y-joy.oy);if(d>56){joy.ox=joy.x-(joy.x-joy.ox)/d*56;joy.oy=joy.y-(joy.y-joy.oy)/d*56}});
for(const n of['pointerup','pointercancel'])cv.addEventListener(n,e=>{if(look?.id==e.pointerId)look=null;if(joy?.id==e.pointerId)joy=null});
const act=$('act');
const doAct=()=>{if(mode!='play'||sheet||cool>0)return;const t=target();if(t){cool=.28;swing=.25;if(S.mode=='land')dir=Math.atan2(t.x-S.x,t.y-S.y);t.go()}};
act.addEventListener('pointerdown',e=>{e.preventDefault();audio();hold=true;holdT=.4;doAct()});
for(const n of['pointerup','pointercancel','pointerleave'])act.addEventListener(n,()=>hold=false);
act.addEventListener('click',e=>{if(e.detail==0)doAct()});
addEventListener('keydown',e=>{const k=e.key.toLowerCase();if(sheet){if(k=='escape'||k=='c'&&e.target.tagName!='INPUT')shut();return}
 if(mode!='play')return;if(k.startsWith('arrow')||k==' ')e.preventDefault();
 if((k==' '||k=='e')&&!e.repeat){act.blur();hold=true;holdT=.4;doAct()}else if(k=='c')open('craft');keys[k]=1});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();delete keys[k];if(k==' '||k=='e')hold=false});
const drop=()=>{for(const k in keys)delete keys[k];joy=look=null;hold=false};
addEventListener('blur',drop);document.addEventListener('visibilitychange',()=>{if(document.hidden){drop();save()}});
addEventListener('contextmenu',e=>e.preventDefault());

/* ---------- 창 ---------- */
let dial=[0,0,0];
function open(k,i){sheet=k;drop();$('sheet').hidden=false;render(i);$('x').focus({preventScroll:true})}
function shut(){sheet=null;$('sheet').hidden=true;$('x').blur();save()}
$('x').onclick=shut;$('sheet').onclick=e=>{if(e.target.id=='sheet')shut()};
const need=c=>`<div class="need">${Object.keys(c).map(k=>`<span class="${inv(k)<c[k]?'no':''}">${NAME[k]} ${inv(k)}/${c[k]}</span>`).join('')}</div>`;
function render(i){
 const T=/shop|job|hire/.test(sheet)?{shop:'사고팔기',job:'알바하기',hire:'알바생 고용'}:{craft:'제작',bag:'가방',map:'지도와 일기'},b=$('body'),tab=sheet in T;
 $('ttl').textContent=T[sheet]&&!T.shop?T[sheet]:T.shop?'앵무새 상점':(sheet=='house'?(S.house?`${rank(S.house)} ${S.house}층`:'빈 집터'):sheet=='fish'?'생선 손질':sheet=='mini'?({log:'나무꾼 · 장작 패기',till:'판매원 · 계산대',serve:'식당 서빙'}[mini.k]||TOY[mini.k].n):sheet=='deco'?(decoFl>=S.house?'만들 방 고르기':'방 꾸미기'):sheet=='cave'?'동굴 고르기':sheet=='lift'?`승강기 · ${floorName(S.fl)}`:sheet=='chest'?'잠긴 상자':PAGE[i][0]);
 $('tabs').hidden=!tab;if(tab)$('tabs').style.gridTemplateColumns=`repeat(${Object.keys(T).length},minmax(0,1fr))`,$('tabs').innerHTML=Object.keys(T).map(k=>`<button data-tab="${k}" aria-pressed="${k==sheet}">${T[k]}</button>`).join('');
 if(sheet=='craft'){
  const plan=(k,done)=>{const r=BUILD[k];return`<div class="row">${ic(k)}<div><h3>${r.n}</h3><p>${r.d}</p>${done?'':need(r.c)}</div>${done?'완성':'<span></span>'}</div>`};
  b.innerHTML=REC.map((r,n)=>{const d=r.one&&S.own[r.k];return`<div class="row">${ic(r.k)}<div><h3>${r.n}</h3><p>${r.d}</p>${d?'':need(r.c)}</div>${d?'보유 중':`<button data-make="${n}" class="${has(r.c)?'go':''}" ${has(r.c)?'':'disabled'}>만들기</button>`}</div>`}).join('')+plan('raft',S.raft>0)+plan('sail',S.raft>1)+plan('signal',S.sig)}
 else if(sheet=='bag'){
  const use={coco:'배고픔 12, 목마름 16 회복',berry:'배고픔 14, 목마름 5 회복',cook:'배고픔 42, 체력 12 회복'};
  b.innerHTML=(S.own.bottle?`<div class="row">${ic('bottle')}<div><h3>물통 ${S.water}/3</h3><p>한 번에 목마름 35 회복. 샘에서 채워요</p></div><button data-drink ${S.water?'':'disabled'}>마시기</button></div>`:'')+
  (Object.keys(NAME).filter(inv).map(k=>`<div class="row">${ic(k)}<div><h3>${NAME[k]} ${inv(k)}개</h3><p>${use[k]||{meat:'모닥불에서 구워야 먹을 수 있어요',cloth:'뗏목 돛에 써요',wood:'제작과 장작에 써요',stone:'도구와 모닥불에 써요',vine:'묶을 때 써요',coal:'상점에 팔아요. 겨울에 비싸요',iron:'상점에 팔아요',gold:'상점에 비싸게 팔아요',gem:'상점에 아주 비싸게 팔아요',star:'지하 깊은 곳에서만 나와요. 가장 비싸요'}[k]}</p></div>${use[k]?`<button data-eat="${k}">먹기</button>`:'<span></span>'}</div>`).join('')||(S.own.bottle?'':'<p>아직 비어 있어요. 해변의 나무토막과 돌부터 주워 보세요.</p>'))}
 else if(sheet=='map'){
  b.innerHTML='<canvas id="map" width="680" height="680"></canvas>'+(escapes()?`<div class="pg"><h3>탈출 기록 ${escapes()}번</h3>뗏목 ${S.esc.raft||0}번, 봉화 ${S.esc.signal||0}번, 상인 배 ${S.esc.ship||0}번</div>`:'')+(S.pages.some(Boolean)?PAGE.map((p,n)=>S.pages[n]?`<div class="pg"><h3>${p[0]}</h3>${p[1]}</div>`:'').join(''):'<p>물음표가 있는 곳을 찾아가 보세요. 일기를 찾으면 여기에 모여요.</p>');drawMap()}
 else if(sheet=='shop'){const s=SEAS[sea4()],have=Object.keys(PRICE).filter(inv);
  b.innerHTML=`<div class="pg" style="margin:0 0 6px"><h3>가진 돈 ${won(S.coin)}</h3>${s.n} 시세예요. 한 종류를 하루 ${LIM+SELLER*hired('sell')}개까지 사 드려요. 짹!</div>`+
  (have.map(k=>{const n=Math.min(inv(k),left(k));return`<div class="row">${ic(k)}<div><h3>${NAME[k]} ${inv(k)}개</h3><p>개당 ${price(k)}코인${n?`<br>오늘 ${left(k)}개 더`:'<br>오늘은 끝'}</p></div><div class="two"><button data-sell="${k}" data-n="1" ${n?'':'disabled'}>1개</button><button data-sell="${k}" data-n="${n}" class="${n?'go':''}" ${n?'':'disabled'}>전부 +${n*price(k)}</button></div></div>`}).join('')||'<p style="padding:10px 0">팔 물건이 없어요. 나무, 돌, 덩굴, 코코넛, 열매, 고기, 광석을 가져오세요.</p>')+
  '<h2 style="margin:16px 0 4px;font-size:22px">사기</h2>'+GOODS.map((r,i)=>`<div class="row">${ic(r.k)}<div><h3>${r.n}</h3><p>${r.d}</p></div>${r.one&&S.own[r.k]?'보유 중':`<button data-buy="${i}" class="${S.coin>=r.p?'go':''}" ${S.coin>=r.p?'':'disabled'}>${r.p}코인</button>`}</div>`).join('')}
 else if(sheet=='job'){const field={test:k=>/del|hunt|shell/.test(k)||k in FIELD},line=r=>{const no=S.job&&field.test(r[1]);return`<div class="row">${ic(r[0])}<div><h3>${r[2]}</h3><p>${r[3]}</p><div class="need">${r[4]}</div></div><button class="${no?'':'go'}" data-job="${r[1]}" ${no?'disabled':''}>시작</button></div>`},hd=s=>`<h2 style="font-size:22px;margin:16px 0 4px">${s}</h2>`;b.innerHTML='<p id="note" role="status" style="font-weight:600;color:var(--sand)"></p>'+(S.job?`<div class="pg" style="margin:0 0 6px">지금 하는 알바가 있어요. ${goal()[0]}</div>`:'')+hd('알바생처럼 일하기')+[
  ['axe','log','나무꾼','10초 동안 빠르게 눌러 장작을 패요','최대 55코인'],['stone','mine','광부','바위에서 돌 여덟 개를 캐요. 돌은 가져요','50코인'],['berry','pick','채집꾼','덩굴, 코코넛, 열매를 열 개 따요. 딴 것은 가져요','55코인'],['spear','boar','사냥꾼','멧돼지 두 마리를 잡아요. 고기는 가져요','75코인'],['coin','till','판매원','계산대에서 물건값을 암산으로 더해요','최대 52코인'],['fish','rod','어부','찌가 내려갈 때 낚싯대를 당겨요','최대 55코인'],['note','music','악사','박자에 맞춰 해변의 노래를 연주해요','최대 55코인'],['shield','guard','경비원','네 곳을 순찰해요. 끝나면 멧돼지 한 마리가 달아나요','40~80코인'],['cook','grill','요리사','고기를 알맞게 구워요. 끝나면 배고픔 25 회복','최대 60코인'],['med','nurse','간호사','환자에게 알맞은 처치를 해요. 끝나면 체력 25 회복','최대 55코인'],['house','build','목수','판자를 정확히 잘라요. 할 때마다 다음 집값 3% 할인 (최대 30%)','최대 60코인'],['flag','guide','관광 안내원','관광객을 데리고 두 곳을 구경시켜요','70~140코인']].map(line).join('')+hd('그 밖의 알바')+[
  ['box','del','짐 배달','시간 안에 섬 어딘가로 짐을 옮겨요. 멀수록 많이 받아요','30~90코인'],['shell','shell','조개 줍기','50초 안에 해변의 분홍 조개 열 개를 주워요','최대 55코인'],['crab','hunt','게 잡기','해변의 게 네 마리를 잡아요','50코인'],['tray','serve','식당 서빙','주문 순서를 외워서 그대로 담아요','최대 54코인'],['fish','fish','생선 손질','초록 칸에 맞춰 여덟 번 썰어요','최대 50코인']].map(line).join('')+'<p style="padding-top:8px;font-size:14px;color:var(--dim)">섬을 돌아다니지 않고 상점에서 하는 알바는 한 번 할 때마다 시간이 조금 흐르고 배가 고파져요.</p>'+(S.job?'<button class="w" style="width:100%;margin-top:8px" data-quit>지금 알바 그만두기</button>':'')}
 else if(sheet=='mini'){b.innerHTML=miniView();b.querySelector('[data-ans]')?.focus({preventScroll:true})}
 else if(sheet=='hire')b.innerHTML=`<div class="pg" style="margin:0 0 6px"><h3>가진 돈 ${won(S.coin)}</h3>${S.goods?'지금은 돈 대신 자원을 가방에 넣어 줘요.':'한 번 고용하면 계속 돈을 벌어 와요.'} 알바 수입은 하루 약 ${won(wages())}이에요.</div>`+Object.keys(HIRE).map(k=>{const r=HIRE[k],n=hired(k),c=hireCost(k);return`<div class="row">${ic(r.i)}<div><h3>${r.n}${n?` ${n}명`:''}</h3><p>${r.d}</p><div class="need">한 명이 하루에 약 ${S.goods&&r.g?Math.round(DAY/r.s)+'개':won(wage(k))}</div></div><button data-hire="${k}" class="${S.coin>=c?'go':''}" ${S.coin>=c?'':'disabled'}>${won(c)}</button></div>`}).join('')+`<button style="width:100%;margin-top:10px" data-goods>${S.goods?'돈으로 받기':'돈 대신 자원으로 받기'}</button>`;
 else if(sheet=='fish'){b.innerHTML=`<p>주황 선이 초록 칸에 들어왔을 때 누르세요. 남은 생선 ${8-fish.n}마리, 성공 ${fish.ok}마리</p><div id="fish"><i style="left:${fish.z*100}%;width:${fishW()*100}%"></i><b></b></div><button class="go w" data-chop>썰기!</button><p role="status" style="text-align:center;min-height:1.6em;margin-top:8px">${fish.m}</p>`;b.querySelector('[data-chop]').focus()}
 else if(sheet=='lift'){const top=S.house-1,B=(n,s)=>`<button data-fl="${clamp(n,-S.dig,top)}" ${clamp(n,-S.dig,top)==S.fl?'disabled':''}>${s}</button>`;b.innerHTML=`<p>모두 ${S.house.toLocaleString('ko-KR')}층${S.dig?`, 지하 ${S.dig.toLocaleString('ko-KR')}층`:''}이에요. 가고 싶은 층을 고르세요.</p><div style="display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;margin-top:10px"><input id="fn" class="inp" type="text" inputmode="text" placeholder="층 번호${S.dig?' (지하는 -1)':''}" aria-label="층 번호"><button data-jump>이동</button></div><div style="display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:12px">${B(S.fl+1,'한 층 위로')}${B(S.fl-1,'한 층 아래로')}${B(S.fl+10,'열 층 위로')}${B(S.fl-10,'열 층 아래로')}${B(top,'맨 위층')}${B(0,'1층')}${S.dig?B(-1,'지하 1층')+B(-S.dig,'지하 맨 아래'):''}</div>${S.fl<0?'<button class="w go" style="margin-top:12px" data-cavego>이 층을 다른 동굴로 바꾸기</button>':''}${digView()}${S.fl>0?`<button class="w go" style="margin-top:12px" data-deco>이 층을 다른 방으로 바꾸기</button>`:''}`;
  const at={};for(let n=1;n<=Math.min(top,300);n++)at[roomId(n)]??=n;b.innerHTML+=`<h2 style="font-size:22px;margin:16px 0 8px">방으로 바로 가기</h2>${finder()}<div class="grid2">${Object.entries(at).sort((a,c)=>a[1]-c[1]).map(([i,n])=>{const r=getRoom(+i);return`<button data-nm="${r.n}" data-g="${r.g}" data-fl="${n}" ${n==S.fl?'disabled':''}>${(n+1).toLocaleString('ko-KR')}층 ${r.n}</button>`}).join('')}</div><p style="margin-top:10px;font-size:14px;color:var(--dim)">${top>300?'여기에는 301층까지만 보여요. 더 높은 층은 층 번호로 가세요. ':''}방의 종류는 끝이 없어요. 층을 올릴 때마다 새로운 방이 나와요.</p>`}
 else if(sheet=='deco'){if(!rolled.length)roll();b.innerHTML=`<p>${decoFl>=S.house?`새로 올릴 ${decoFl+1}층에 어떤 방을 만들까요? 방을 골라도 값은 같아요.`:`${decoFl+1}층을 어떤 방으로 꾸밀까요? 돈은 들지 않아요.`}</p>`+finder()+`<div id="gen"></div>`+ROOMS.map((r,i)=>roomRow(i)).join('');showGen()}
 else if(sheet=='cave')b.innerHTML=`<p>${caveL>S.dig?`새로 팔 지하 ${caveL}층에 어떤 동굴을 만들까요? 값은 같아요.`:`지하 ${caveL}층을 어떤 동굴로 바꿀까요? 돈은 들지 않아요.`}</p>`+CAVES.map((c,i)=>{const on=i==(caveL>S.dig?S.cplan??caveId(caveL):caveId(caveL));return`<div class="row">${ic(c.i)}<div><h3>${c.n}</h3><p>${c.d}${c.free?'':'. 하루 한 번'}</p></div>${on?(caveL>S.dig?'고른 동굴':'지금 동굴'):`<button class="go" data-cave="${i}">고르기</button>`}</div>`}).join('');
 else if(sheet=='house'){const n=S.house,c=houseCost(n),pr=n?getRoom(planId()):null;b.innerHTML=`<div class="pg" style="margin:0 0 6px"><h3>가진 돈 ${won(S.coin)}</h3>${n?`민박 손님에게 아침마다 ${won(rent(n))}을 받아요.`:'집이 있으면 춥지 않고, 짐승이 못 오고, 밤에 푹 잘 수 있어요.'}</div>
  <div class="row">${ic('house')}<div><h3>${n?`${n+1}층 올리기`:'오두막 짓기'}</h3><p>${n?`민박 수입이 하루 ${won(rent(n+1))}으로 늘어요`:'첫 집을 지어요. 안으로 들어갈 수 있고, 돈만 있으면 끝없이 높일 수 있어요'}</p></div><button data-up1 class="${S.coin>=c?'go':''}" ${S.coin>=c?'':'disabled'}>${won(c)}</button></div>`+(n?`<div class="row">${ic(pr.i)}<div><h3>만들 방: ${pr.n}</h3><p>${pr.d}${pr.once?'. 하루 한 번':''}</p></div><button data-planroom>방 고르기</button></div>`:'')+(n&&S.coin>=c+houseCost(n+1)?'<button class="go w" data-upall>가진 돈으로 끝까지 올리기</button><p style="font-size:14px;color:var(--dim);padding-top:6px">고른 방은 바로 다음 층에만 만들어지고, 그 위층은 차례대로 나와요.</p>':'')+(S.coin<c?`<p style="padding-top:8px">${won(c-S.coin)}이 더 필요해요. 상점에서 자원을 팔거나 알바를 해 보세요.</p>`:'')}
 else if(sheet=='page')b.innerHTML=`<div class="pg" style="margin:0 0 14px">${PAGE[i][1]}</div><button class="go w" data-close>기억해 두기</button>`;
 else b.innerHTML=`<p>세 자리 자물쇠가 걸려 있어요. 일기 세 장에 숫자의 단서가 있어요. 지금 ${S.pages.reduce((a,c)=>a+c,0)}장을 찾았어요.</p><div id="dial">${dial.map((d,n)=>`<div><button data-up="${n}" aria-label="${n+1}번째 숫자 올리기">▲</button><span class="t">${d}</span><button data-dn="${n}" aria-label="${n+1}번째 숫자 내리기">▼</button></div>`).join('')}</div><button class="go w" data-try>열어 보기</button><p id="dm" role="status" style="text-align:center;margin-top:10px;min-height:1.5em"></p>`}
$('box').addEventListener('click',e=>{const t=e.target.closest('button');if(!t||performance.now()<quiet)return;const d=t.dataset,top=$('body').scrollTop;if(d.tab||'deco' in d||'planroom' in d||'caveplan' in d||'cavego' in d||d.cave||d.room)queueMicrotask(()=>$('body').scrollTop=0);else queueMicrotask(()=>$('body').scrollTop=top);
 if(d.tab){sheet=d.tab;render()}
 else if(d.make){const r=REC[d.make];if(!has(r.c))return;if(r.k=='fire'){if(!canFire()){shut();say('여기엔 피울 수 없어요. 조금 옮겨 보세요');return}pay(r.c);S.fires.push({x:S.x,y:S.y+30,fuel:150});S.told.fire=1;shut();say('모닥불을 피웠어요. 밤에는 곁에서 잘 수 있어요',4)}else{pay(r.c);S.own[r.k]=1;say(r.n+' 완성!');render()}}
 else if(d.eat){eat(d.eat);render()}
 else if('ans' in d)answer(d);
 else if(d.job){const was=S.job;job(d.job);if(S.job&&S.job!=was&&S.brain){S.job.pay=Math.round(S.job.pay*1.5);S.brain=0}}
 else if('goods' in d){S.goods=S.goods?0:1;save();render()}
 else if(d.hire){const c=hireCost(d.hire);if(S.coin>=c){S.coin-=c;S.hire[d.hire]=hired(d.hire)+1;if(d.hire=='guard'&&hired('guard')<5){const i=S.mobs.findIndex(m=>m.k=='boar');if(i>=0)S.mobs.splice(i,1)}SFX.make();save();render()}}
 else if('roll' in d){roll();showGen();beep(600,900,.1)}
 else if('jump' in d){const n=Math.round(+$('fn').value);if(!n||n>S.house||n<-S.dig){SFX.no();$('fn').value='';$('fn').focus();return}ride(n>0?n-1:n)}
 else if('gp' in d){fg=d.gp;sift()}
 else if('deco' in d){decoFl=S.fl;rolled=[];sheet='deco';render();$('body').scrollTop=0}
 else if(d.room&&decoFl>=S.house){S.plan=+d.room;SFX.get();sheet='house';render()}
 else if(d.room){S.rooms[S.fl]=+d.room;fade=.8;SFX.make();shut();say(`${S.fl+1}층이 ${euro(room(S.fl))} 바뀌었어요`)}
 else if(d.fl)ride(+d.fl);
 else if('dig' in d){const c=digCost();if(S.coin<c)return;S.coin-=c;S.dig++;if(S.cplan!=null){S.caves[S.dig]=S.cplan;S.cplan=null}SFX.hit();SFX.make();save();ride(-S.dig)}
 else if('caveplan' in d||'cavego' in d){caveL='cavego' in d?-S.fl:S.dig+1;sheet='cave';render();$('body').scrollTop=0}
 else if(d.cave){if(caveL>S.dig){S.cplan=+d.cave;sheet='lift';SFX.get();render()}else{S.caves[caveL]=+d.cave;fade=.8;SFX.make();shut();say(`지하 ${caveL}층이 ${euro(CAVES[d.cave].n)} 바뀌었어요`)}}
 else if('planroom' in d){decoFl=S.house;rolled=[];sheet='deco';render();$('body').scrollTop=0}
 else if('quit' in d){S.job=null;render()}
 else if('chop' in d)chop();
 else if('up1' in d||'upall' in d){let n=0;while(S.coin>=houseCost(S.house)&&(!n||'upall' in d)){S.coin-=houseCost(S.house);if(S.house&&S.plan!=null)S.rooms[S.house]=S.plan;S.plan=null;S.house++;S.cut=0;n++}if(n){SFX.make();if(S.house==n){S.x=W.home.x;S.y=W.home.y+halfD()+70}S.mobs=S.mobs.filter(m=>!inBox(m.x,m.y,20));S.fires=S.fires.filter(f=>!inBox(f.x,f.y,30));save();render()}}
 else if(d.sell){const k=d.sell,n=Math.min(+d.n,inv(k),left(k));if(n>0){S.inv[k]-=n;S.sold[k]=(S.sold[k]||0)+n;S.coin+=n*price(k);beep(880,1320,.12);render()}}
 else if(d.buy){const r=GOODS[d.buy];if(S.coin<r.p)return;S.coin-=r.p;SFX.make();if(r.k=='ticket'){win('ship');return}
  if(r.k=='can')S.fd=Math.min(100,S.fd+50);else if(r.k=='med')S.hp=Math.min(100,S.hp+50);else S.own[r.k]=1;render()}
 else if('drink' in d){S.water--;S.wt=Math.min(100,S.wt+35);SFX.get();render()}
 else if('close' in d)shut();
 else if(d.up||d.dn){const n=d.up||d.dn;dial[n]=(dial[n]+(d.up?1:9))%10;beep(700,600,.04);render();document.querySelector(`[data-${d.up?'up':'dn'}="${n}"]`).focus()}
 else if('try' in d){if(dial.every((v,n)=>v==W.dig[n])){S.chest=1;shut();gain('cloth',1);gain('vine',3,S.x,S.y-72);SFX.win();say('딸깍! 튼튼한 돛천을 찾았어요. 이제 뗏목을 만드세요',5);save()}else{SFX.no();$('dm').textContent='꿈쩍도 하지 않아요. 단서를 다시 세어 보세요.'}}});
function job(k){
 if(k=='fish'){fish={n:0,ok:0,z:.3,t:0,m:''};sheet='fish';render();return}
 if(TOY[k]){mini={...TOY[k].init(),k,m:''};sheet='mini';render();return}
 if(FIELD[k]){S.job={k,n:0,...FIELD[k].init()};say(FIELD[k].say(S.job),4);shut();return}
 if(MINI[k]){MINI[k]();return}
 if(k=='shell'){const items=[],a0=Math.atan2(W.shop.y,W.shop.x);for(let n=0;items.length<10&&n<900;n++){const a=a0+(Math.random()-.5)*1.3,q=W.edge(a)*(.87+Math.random()*.07),x=Math.cos(a)*q,y=Math.sin(a)*q;if(hyp(x-W.p[1].x,y-W.p[1].y)<125||W.nodes.some((o,i)=>!o.gone&&hyp(o.x-x,o.y-y)<36)||items.some(o=>hyp(o.x-x,o.y-y)<60))continue;items.push({x,y})}S.job={k,n:0,need:items.length,t:50,pay:55,items};say('해변의 분홍 조개를 모두 주우세요. 지나가면 주워져요',4);shut();return}
 if(k=='del'){const o=[1,2,3,4,5],to=o[Math.random()*5|0],d=hyp(W.p[to].x-S.x,W.p[to].y-S.y);S.job={k,to,t:Math.round(d/158*2+15),pay:Math.round(d/22)+10};say(`${PN[to]}까지 짐을 배달하세요. 화살표를 따라가요`,4)}
 else{S.job={k,n:0,need:4,pay:50};if(S.mobs.filter(m=>m.k=='crab').length<5)S.mobs.push(...mobs().filter(m=>m.k=='crab'));say('해변의 게 네 마리를 잡아 주세요',4)}
 shut()}
let fish=null;const fishW=()=>.3-fish.n*.02,fishX=()=>{const q=fish.t*(.55+fish.n*.09)%2;return q>1?2-q:q};
function chop(){const x=fishX(),hit=x>=fish.z&&x<=fish.z+fishW();fish.ok+=hit;fish.n++;hit?SFX.get():SFX.no();fish.m=hit?'좋아요!':'빗나갔어요';fish.z=.05+Math.random()*.6;
 if(fish.n>=8){paid(fish.ok*5+(fish.ok==8?10:0),`생선 ${fish.ok}마리 손질`)}else render()}
// 섬을 돌아다니며 하는 알바: init 시작 상태, goal 안내와 화살표, step 매 순간
const nearest=l=>[...l].sort((a,b)=>hyp(a.x-S.x,a.y-S.y)-hyp(b.x-S.x,b.y-S.y))[0],stock=re=>nearest(W.nodes.filter((n,i)=>re.test(n.k)&&S.n[i]&&!n.gone));
const done=s=>{const p=S.job.pay;earn(p);S.job=null;say(`${s} ${won(p)}을 받았어요`,4);save()},fail=s=>{S.job=null;SFX.no();say(s,4)};
function tally(k){const j=S.job;if(k&&j?.k==k&&++j.n>=j.need)done('알바 끝!')}
const FIELD={
mine:{init:()=>({need:8,pay:50}),say:()=>'바위에서 돌 여덟 개를 캐세요. 캔 돌은 가져도 돼요',goal:j=>[`광부 알바: 돌 ${j.n}/${j.need}개`,stock(/rock/)]},
pick:{init:()=>({need:10,pay:55}),say:()=>'덩굴, 코코넛, 열매를 모두 합쳐 열 개 따세요. 딴 것은 가져도 돼요',goal:j=>[`채집꾼 알바: ${j.n}/${j.need}개`,stock(/vine|palm|berry/)]},
boar:{init(){const l=S.mobs.filter(m=>m.k=='boar').length;for(let t=0,n=l;n<3&&t<12;t++){const g=S.hire.guard;S.hire.guard=0;const b=mobs().filter(m=>m.k=='boar').slice(0,3-n);S.hire.guard=g;S.mobs.push(...b);n+=b.length}return{need:2,pay:75}},say:()=>'멧돼지 두 마리를 잡으세요. 돌창이 있으면 훨씬 쉬워요',goal:j=>[`사냥꾼 알바: 멧돼지 ${j.n}/${j.need}마리`,nearest(S.mobs.filter(m=>m.k=='boar'))]},
guard:{init(){const l=[1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,4);let d=0,o=S;for(const i of l){d+=hyp(W.p[i].x-o.x,W.p[i].y-o.y);o=W.p[i]}return{list:l,t:Math.round(d/158*1.7+15),pay:Math.round(d/70)+30}},say:()=>'화살표를 따라 네 곳을 차례로 순찰하세요',goal:j=>[`경비원 알바: ${PN[j.list[j.n]]} 순찰 ${j.n}/4 · ${Math.ceil(j.t)}초`,W.p[j.list[j.n]]],
 step(j,dt){j.t-=dt;const p=W.p[j.list[j.n]];if(hyp(p.x-S.x,p.y-S.y)<150){j.n++;SFX.get();if(j.n>=4){const i=S.mobs.findIndex(m=>m.k=='boar');if(i>=0)S.mobs.splice(i,1);done('순찰 끝! 멧돼지 한 마리가 달아났어요.')}else say(`이상 없음! 다음은 ${PN[j.list[j.n]]}`)}else if(j.t<0)fail('시간 안에 순찰을 끝내지 못했어요')}},
guide:{init(){const l=[1,2,3,4,5].sort(()=>Math.random()-.5).slice(0,2);let d=0,o=S;for(const i of l){d+=hyp(W.p[i].x-o.x,W.p[i].y-o.y);o=W.p[i]}return{list:l,x:S.x+34,y:S.y+20,p:0,a:0,pay:Math.round(d/22)+45}},say:j=>`관광객을 데리고 ${PN[j.list[0]]}, ${PN[j.list[1]]}에 차례로 가세요. 너무 멀어지면 멈춰 서요`,goal:j=>hyp(j.x-S.x,j.y-S.y)>300?['관광객이 뒤처졌어요! 데리러 가세요',j]:[`관광 안내원 알바: ${PN[j.list[j.n]]} ${j.n}/2`,W.p[j.list[j.n]]],
 step(j,dt){const dx=S.x-j.x,dy=S.y-j.y,d=hyp(dx,dy),q=W.p[j.list[j.n]];j.w=0;if(d>46&&d<300){const v=Math.min(150,60+d)*dt;j.x+=dx/d*v;j.y+=dy/d*v;j.p+=dt*10;j.a=Math.atan2(dx,dy)}else j.w=1;if(hyp(q.x-S.x,q.y-S.y)<160&&d<200){j.n++;SFX.get();if(j.n>=2)done('관광객이 무척 즐거워했어요!');else say(`찰칵! 다음은 ${PN[j.list[j.n]]}`)}}}};
/* 창 안에서 하는 알바 */
const bigBtn=(s,x='')=>`<button class="go w" data-ans="1" style="touch-action:none" ${x}>${s}</button>`,ms=M=>`<p role="status" class="ms" id="mm">${M.m}</p>`,TUNE=[392,440,523,587,659,587,523,440,392,523,659,784];
const CARE=[['손가락에 작은 상처가 났어요','깨끗이 씻고 밴드 붙이기'],['눈에 모래가 들어갔어요','깨끗한 물로 눈 헹구기'],['햇볕 아래 오래 있었더니 어지러워요','그늘에서 쉬며 물 마시기'],['발목을 삐끗했어요','붕대를 감고 발 올려 쉬기'],['손에 가시가 박혔어요','핀셋으로 가시 빼기'],['갑자기 코피가 나요','고개를 살짝 숙이고 코 누르기'],['비를 맞아 몸이 덜덜 떨려요','마른 옷 입고 담요 덮기'],['배가 고파서 힘이 없어요','따뜻한 수프 먹기']];
const TOY={
dart:{n:'놀이방 · 다트',init:()=>({r:0,p:0,t:Math.random()*9}),pos:M=>[50+Math.sin(M.t*(2+M.r*.35))*40,50+Math.cos(M.t*(1.37+M.r*.25)+1)*40],
 view:M=>`<p>조준점이 가운데에 왔을 때 던지세요. ${M.r+1}/5, 지금 ${won(M.p)}</p><div style="position:relative;width:200px;height:200px;margin:12px auto;border-radius:50%;background:radial-gradient(#ffc658 0 9%,#e0452f 9% 24%,#fff3d2 24% 44%,#2f7a8a 44% 68%,#33201c 68% 70%,#fff3d2 70%)"><span id="aim" style="position:absolute;width:24px;height:24px;margin:-12px;border-radius:50%;border:4px solid #07333d;background:#ff6b4acc"></span></div>${bigBtn('던지기!')}${ms(M)}`,
 step(M,dt){M.t+=dt;const e=$('aim'),[x,y]=this.pos(M);if(e){e.style.left=x+'%';e.style.top=y+'%'}},
 tap(M){const[x,y]=this.pos(M),d=hyp(x-50,y-50),v=d<7?10:d<13?7:d<23?4:d<35?2:0;M.p+=v;v?SFX.get():SFX.no();M.m=v==10?'한가운데!':v?`${won(v)} 명중!`:'빗나갔어요';if(++M.r>=5)return paid(M.p,'다트 끝');render()}},
rod:{n:'어부 · 낚시',init:()=>({r:0,ok:0,w:1.5+Math.random()*2.5,b:0}),
 view:M=>`<p>찌가 쑥 내려가면 바로 당기세요. 너무 일찍 당기면 놓쳐요. ${M.r+1}/5</p><div id="fish" style="height:130px;background:#157a86"><span id="bob" style="position:absolute;left:50%;top:34px;margin-left:-13px;width:26px;height:34px;border-radius:14px;background:linear-gradient(#ff6b4a 50%,#fff3d2 50%)"></span><span style="position:absolute;inset:62px 0 0;background:#0b4f5ce6"></span></div>${bigBtn('당기기!')}${ms(M)}`,
 step(M,dt){const e=$('bob');M.w-=dt;if(M.w>0){if(e)e.style.top=34+Math.sin(M.w*5)*3+'px';return}if(!M.b){M.b=1;SFX.hit();$('mm').textContent='입질이 왔어요!'}if(e)e.style.top='66px';if(M.w<-1)this.next(M,0,'물고기가 달아났어요')},
 tap(M){M.w>0?this.next(M,0,'너무 일찍 당겼어요'):this.next(M,1,'잡았다!')},
 next(M,ok,s){M.ok+=ok;M.m=s;ok?SFX.get():SFX.no();M.b=0;M.w=1.3+Math.random()*2.8;if(++M.r>=5)return paid(M.ok*10+(M.ok==5?5:0),`물고기 ${M.ok}마리 낚시`);render()}},
music:{n:'악사 · 연주',init:()=>({t:-1.6,ok:0,i:0,hit:{}}),
 view:M=>`<p>음표가 주황 선에 닿는 순간 누르세요. 음표는 모두 열두 개예요.</p><div id="fish" style="height:96px"><b style="left:18%"></b>${TUNE.map((f,i)=>`<span id="nt${i}" style="position:absolute;top:${66-(f-392)/6}px;width:24px;height:20px;margin-left:-12px;border-radius:50%;background:#ffc658;left:120%"></span>`).join('')}</div>${bigBtn('연주!')}${ms(M)}`,
 at:i=>i*.72,step(M,dt){M.t+=dt;TUNE.forEach((f,i)=>{const e=$('nt'+i);if(e){e.style.left=18+(this.at(i)-M.t)*42+'%';e.style.opacity=M.hit[i]?.15:1}});if(M.t>this.at(11)+.7)paid(M.ok*4+(M.ok==12?7:0),`음표 ${M.ok}개 연주`)},
 tap(M){let b=-1,d=.2;TUNE.forEach((f,i)=>{const q=Math.abs(this.at(i)-M.t);if(!M.hit[i]&&q<d){d=q;b=i}});if(b>=0){M.hit[b]=1;M.ok++;beep(TUNE[b],TUNE[b],.35);$('mm').textContent=`좋아요! ${M.ok}개 성공`}else{SFX.no();$('mm').textContent='박자가 어긋났어요'}}},
grill:{n:'요리사 · 요리',init:()=>({r:0,ok:0,t:0,z:.62}),
 view:M=>`<p>고기가 초록 칸까지 익었을 때 불을 끄세요. ${M.r+1}/5</p><div id="fish"><i style="left:${M.z*100}%;width:16%"></i><b id="gl2" style="left:0;margin:0;width:0;opacity:.75"></b></div><span style="display:block;width:76px;margin:0 auto 12px">${ic('meat')}</span>${bigBtn('불 끄기!')}${ms(M)}`,
 step(M,dt){M.t+=dt*(.3+M.r*.07);const e=$('gl2');if(e)e.style.width=M.t*100+'%';if(M.t>=1)this.next(M,'까맣게 탔어요')},
 tap(M){this.next(M,M.t<M.z?'아직 덜 익었어요':M.t>M.z+.16?'조금 탔어요':'')},
 next(M,bad){if(bad)SFX.no();else{M.ok++;SFX.get()}M.m=bad||'완벽하게 익었어요!';M.t=0;M.z=.4+Math.random()*.42;if(++M.r>=5){S.fd=Math.min(100,S.fd+25);return paid(M.ok*10+(M.ok==5?10:0),`요리 ${M.ok}접시 완성, 남은 음식도 먹었어요`)}render()}},
nurse:{n:'간호사 · 진료',init(){const l=CARE.map((c,i)=>i).sort(()=>Math.random()-.5).slice(0,6);return{r:0,ok:0,l,o:this.opt(l[0])}},opt:i=>[i,...CARE.map((c,k)=>k).filter(k=>k!=i).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5),
 view:M=>`<p>환자 ${M.r+1}/6. 알맞은 처치를 고르세요.</p><div class="pg" style="margin:10px 0">“${CARE[M.l[M.r]][0]}”</div><div style="display:grid;gap:8px">${M.o.map(i=>`<button data-ans="${i}">${CARE[i][1]}</button>`).join('')}</div>${ms(M)}`,
 tap(M,d){const i=M.l[M.r],ok=+d.ans==i;M.ok+=ok;ok?SFX.get():SFX.no();M.m=ok?'환자가 고마워해요!':`알맞은 처치는 ‘${CARE[i][1]}’예요`;if(++M.r>=6){S.hp=Math.min(100,S.hp+25);return paid(M.ok*8+(M.ok==6?7:0),`환자 ${M.ok}명 진료, 나도 치료를 받았어요`)}M.o=this.opt(M.l[M.r]);render()}},
build:{n:'목수 · 판자 자르기',init:()=>({r:0,p:0,t:0,z:.7}),
 view:M=>`<p>톱이 흰 선에 왔을 때 자르세요. 가까울수록 많이 벌어요. ${M.r+1}/6</p><div id="fish" style="background:repeating-linear-gradient(#c9854f 0 13px,#b97a4c 13px 15px)"><i style="left:${M.z*100}%;width:4px;margin-left:-2px;background:#fff"></i><b id="saw"></b></div>${bigBtn('자르기!')}${ms(M)}`,
 pos:M=>{const q=M.t*(.42+M.r*.07)%2;return q>1?2-q:q},step(M,dt){M.t+=dt;const e=$('saw');if(e)e.style.left=this.pos(M)*100+'%'},
 tap(M){const e=Math.abs(this.pos(M)-M.z),v=e<.025?10:e<.06?7:e<.12?3:0;M.p+=v;v?SFX.hit():SFX.no();M.m=v==10?'딱 맞게 잘랐어요!':v?`조금 어긋났어요. ${won(v)}`:'너무 어긋났어요';M.t=0;M.z=.3+Math.random()*.6;if(++M.r>=6){if(M.p)S.cut=Math.min(10,(S.cut||0)+1);return paid(M.p,M.p?'판자 자르기 끝, 다음 집값 3% 할인':'판자 자르기 끝')}render()}}};
// 근무가 끝나면 품삯을 받고, 시간이 조금 흐르고 배가 고파진다
let mini=null,quiet=0;
function paid(p,s){if(p&&S.brain&&mini?.k!='dart'){p=Math.round(p*1.5);S.brain=0;s+=' (책 효과 1.5배)'}labor(.05*DAY);S.t=Math.min(.99,S.t+.05);S.fd=Math.max(5,S.fd-4);S.wt=Math.max(5,S.wt-4);if(p)earn(p);const home=mini?.home;if(home&&p)floats.at(-1).y=S.y-60;mini=null;quiet=performance.now()+700;say(`${s}! ${won(p)}을 받았어요`);if(home){shut();return}sheet='job';save();render();$('note').textContent=`${s}. ${won(p)}을 받았어요`}
const pick=a=>a[Math.random()*a.length|0],DISH={coco:'코코넛',berry:'열매',cook:'고기',fish:'생선',crab:'게',bottle:'물'};
const MINI={
log(){mini={k:'log',n:0,t:10,on:0};sheet='mini';render()},
till(){mini={k:'till',q:0,ok:0,m:''};ask();sheet='mini';render()},
serve(){mini={k:'serve',r:0,ok:0,m:''};order();sheet='mini';render()}};
function ask(){const names=Object.keys(DISH).sort(()=>Math.random()-.5).slice(0,mini.q<3?2:3);mini.i=names.map(k=>({k,p:2+Math.random()*12|0,n:1+Math.random()*3|0}));mini.a=mini.i.reduce((a,o)=>a+o.p*o.n,0);const s=new Set([mini.a]);while(s.size<4){const v=mini.a+pick([-10,-5,-3,-2,-1,1,2,3,5,10]);if(v>0)s.add(v)}mini.o=[...s].sort((a,b)=>a-b)}
function order(){mini.s=Array.from({length:3+mini.r},()=>pick(Object.keys(DISH)));mini.g=0;mini.show=1.2+mini.s.length*.7}
function answer(d){const M=mini;if(!M)return;if(TOY[M.k])return TOY[M.k].tap(M,d);
 if(M.k=='log'){if(!M.on)M.on=1;if(M.t<=0)return;M.n++;SFX.hit();$('ln').textContent=M.n;const l=$('lg');l.style.transform=`rotate(${M.n%2?-5:5}deg) scale(1.08)`;return}
 if(M.k=='till'){const ok=+d.ans==M.a;M.ok+=ok;ok?SFX.get():SFX.no();M.m=ok?'정답이에요!':`아쉬워요. 답은 ${won(M.a)}이었어요`;if(++M.q>=6)return paid(M.ok*7+(M.ok==6?10:0),`손님 ${M.ok}명 계산 성공`);ask();return render()}
 if(M.show>0)return;if(d.ans==M.s[M.g]){SFX.get();if(++M.g<M.s.length)return render();M.ok++;M.m='주문을 맞혔어요!';M.won=(M.won||0)+9+M.r*3}else{SFX.no();M.m=`틀렸어요. ${M.g+1}번째는 ${DISH[M.s[M.g]]}이었어요`.replace('게이었','게였').replace('고기이었','고기였').replace('열매이었','열매였')}
 if(++M.r>=4)return paid(M.won||0,`주문 ${M.ok}개 성공`);order();render()}
function miniStep(dt){const M=mini;if(!M||sheet!='mini')return;if(TOY[M.k])return TOY[M.k].step?.(M,dt);
 if(M.k=='log'&&M.on){M.t-=dt;const b=$('lb');if(b)b.style.width=Math.max(0,M.t*10)+'%';if(M.t<=0){const n=M.n;paid(Math.min(55,Math.round(n*.8)),`장작 ${n}번 패기`)}}
 if(M.k=='serve'&&M.show>0&&(M.show-=dt)<=0)render()}
function miniView(){const M=mini;if(TOY[M.k])return TOY[M.k].view(M);
 if(M.k=='log')return`<p>첫 번째로 누르면 10초가 시작돼요. 빠르게 많이 누를수록 많이 벌어요. 최대 55코인이에요.</p><div class="bar" style="grid-template-columns:1fr;margin:14px 0"><i style="height:14px"><b id="lb" style="width:100%;background:#ffc658"></b></i></div><button class="go w" data-ans="1" style="min-height:170px;touch-action:none"><span id="lg" style="display:block;width:84px;margin:auto">${ic('wood')}</span><span id="ln" class="t" style="font-size:38px">${M.n}</span> 번</button>`;
 if(M.k=='till')return`<p>손님 ${M.q+1}/6. 모두 얼마일까요?</p><div style="margin:8px 0">${M.i.map(o=>`<div class="row">${ic(o.k)}<div><h3>${DISH[o.k]}</h3><p>한 개 ${won(o.p)}</p></div><b class="t" style="font-size:24px">${o.n}개</b></div>`).join('')}</div><div class="grid2">${M.o.map(v=>`<button data-ans="${v}">${won(v)}</button>`).join('')}</div><p role="status" class="ms">${M.m}</p>`;
 const pic=k=>`<span style="width:52px;text-align:center;font-size:13px">${ic(k)}${DISH[k]}</span>`;
 return`<p>${M.show>0?`주문 ${M.r+1}/4. 순서를 외우세요!`:`주문 ${M.r+1}/4. 외운 순서대로 담으세요 (${M.g}/${M.s.length})`}</p><div class="pg" style="display:flex;flex-wrap:wrap;gap:6px;min-height:92px;align-items:center;justify-content:center">${M.show>0?M.s.map(pic).join(''):M.s.slice(0,M.g).map(pic).join('')||'쟁반이 비어 있어요'}</div><div class="grid2" style="grid-template-columns:repeat(3,minmax(0,1fr));margin-top:12px">${Object.keys(DISH).map(k=>`<button data-ans="${k}" ${M.show>0?'disabled':''} style="padding:6px"><span style="display:block;width:40px;margin:auto">${ic(k)}</span>${DISH[k]}</button>`).join('')}</div><p role="status" class="ms">${M.m}</p>`}
// 끝없는 방에서 여섯 개를 뽑아 보여 주고, 검색하면 앞 4천 가지에서 찾는다
let rolled=[],decoFl=0,caveL=1;const planId=()=>S.plan??roomId(S.house);
const digView=()=>{const c=digCost(),k=CAVES[S.cplan??caveId(S.dig+1)];return`<h2 style="font-size:22px;margin:18px 0 2px">지하 파기</h2><div class="row">${ic('down')}<div><h3>지하 ${S.dig+1}층 파기</h3><p>만들 동굴: <b style="color:var(--sand)">${k.n}</b><br>깊을수록 비싼 광석이 나와요. 끝없이 팔 수 있어요</p></div><button data-dig class="${S.coin>=c?'go':''}" ${S.coin>=c?'':'disabled'}>${won(c)}</button></div><button class="w" style="width:100%" data-caveplan>만들 동굴 고르기</button>`};
const roll=()=>rolled=Array.from({length:6},(_,n)=>ROOMS.length+(n<3?Math.random()*L0|0:L0+Math.floor(Math.random()*L1)));
const roomRow=i=>{const r=getRoom(i);return`<div class="row" data-nm="${r.n} ${r.a.call?'':r.a}" data-g="${r.g}">${ic(r.i)}<div><h3>${r.n}</h3><p>${r.d}${r.once?'. 하루 한 번':''}</p></div>${i==(decoFl>=S.house?planId():roomId(S.fl))?(decoFl>=S.house?'고른 방':'지금 방'):`<button class="go" data-room="${i}">${decoFl>=S.house?'고르기':'꾸미기'}</button>`}</div>`};
function showGen(){const e=$('gen');if(!e)return;const q=fq.replaceAll(' ','');let l=rolled;if(q||fg){l=[];for(let i=ROOMS.length;i<ROOMS.length+L0&&l.length<(q?30:12);i++)if((!fg||BASE[genes(i).a].g==fg)&&(!q||genName(i).replaceAll(' ','').includes(q)))l.push(i)}
 e.innerHTML=(q||fg?'':`<div style="display:flex;justify-content:space-between;align-items:center;gap:10px"><h2 style="font-size:22px">새로 뽑은 방</h2><button data-roll>다시 뽑기</button></div>`)+l.map(roomRow).join('')+(q||fg?'':'<h2 style="font-size:22px;margin:18px 0 4px">기본 방</h2>')}
// 방 찾기: 이름 검색과 분류
let fq='',fg='';const GROUPS=['생활','음식','예술','놀이','배움','자연','가게','상상'];
const finder=()=>{fq=fg='';return`<input id="rq" type="search" placeholder="방 이름으로 찾기" aria-label="방 이름으로 찾기" autocomplete="off"><div id="gs">${['전체',...GROUPS].map((s,i)=>`<button data-gp="${i?s:''}" aria-pressed="${!i}">${s}</button>`).join('')}</div><p id="none" hidden style="padding:12px 0">맞는 방이 없어요. 다른 이름으로 찾아보세요.</p>`};
function sift(){showGen();let n=0;for(const e of $('body').querySelectorAll('[data-nm]')){const on=(!fg||e.dataset.g==fg)&&e.dataset.nm.replaceAll(' ','').includes(fq.replaceAll(' ',''));e.hidden=!on;n+=on}$('none').hidden=n>0;for(const e of $('gs').children)e.setAttribute('aria-pressed',e.dataset.gp==fg)}
$('box').addEventListener('input',e=>{if(e.target.id=='rq'){fq=e.target.value.trim();sift()}});
const canFire=()=>W.p.every((p,i)=>hyp(p.x-S.x,p.y-S.y-30)>[90,105,130,60,70,75][i])&&hyp(W.shop.x-S.x,W.shop.y-S.y-30)>80&&!inBox(S.x,S.y+30,60)&&(S.house||hyp(W.home.x-S.x,W.home.y-S.y)>130)&&hyp(S.x,S.y+30)<W.edge(Math.atan2(S.y+30,S.x))*.95&&!S.fires.some(f=>hyp(f.x-S.x,f.y-S.y-30)<60);
$('bag').onclick=()=>open('craft');$('snd').onclick=()=>{mute=!mute;store(SAVE+'-mute',mute?'1':'0');audio();sound()};
function drawMap(){const c=$('map'),m=c.getContext('2d');m.translate(340,340);m.scale(.27,.27);
 for(const[p,k]of[[W.sh,'#1d7f8a'],[W.wet,'#e9cd8c'],[W.gr,SEAS[sea4()].gr],[W.jg,SEAS[sea4()].jg]]){m.fillStyle=k;m.fill(p)}
 for(const[p,k]of[...W.hill,...W.pond]){m.fillStyle=k;m.fill(p)}
 m.textAlign='center';m.lineJoin='round';m.lineWidth=18;m.strokeStyle='#07333d';m.fillStyle='#fdf6e3';
 W.p.forEach((p,i)=>{m.font=`${S.seen[i]?98:130}px "Do Hyeon",sans-serif`;const s=S.seen[i]?PN[i]:'?',x=clamp(p.x,-980,980);m.strokeText(s,x,p.y+30);m.fillText(s,x,p.y+30)});
 m.font='98px "Do Hyeon",sans-serif';m.strokeText('앵무새 상점',clamp(W.shop.x,-900,900),W.shop.y+30);m.fillStyle='#ffc658';m.fillText('앵무새 상점',clamp(W.shop.x,-900,900),W.shop.y+30);
 {const s=S.house?'우리 집':'집터',x=clamp(W.home.x,-950,950),y=W.home.y+(Math.abs(W.home.y-W.shop.y)<100?(W.home.y<W.shop.y?-60:110):30);m.strokeText(s,x,y);m.fillText(s,x,y)}
 m.fillStyle='#ff6b4a';m.strokeStyle='#fff';m.lineWidth=16;m.beginPath();m.arc(S.x,S.y,38,0,TAU);m.fill();m.stroke()}

/* ---------- 시뮬레이션 ---------- */
let vx=0,vy=0,face=1,walk=0,cool=0,swing=0,flash=0,fade=0,saveT=0,crashT=0,now=0;
function shove(o,dx,dy){const x=o.x+dx,y=o.y+dy;if(hyp(x,y)<W.edge(Math.atan2(y,x))*.97&&!inPond(x,y,8)&&!inBox(x,y,14)){o.x=x;o.y=y;return true}return false}
function solids(){const r=[];if(S.fl<0){const X=W.home.x,Y=W.home.y,n=vein(-S.fl).n;r.push([X,Y,52],[X+CQ-36,Y+CD-38,24]);veins(-S.fl).forEach((o,i)=>n[i]&&r.push([X+o.x,Y+o.y,26]));return r}W.nodes.forEach((n,i)=>{if(RAD[n.k]&&!n.gone&&(S.n[i]||n.k=='palm')&&Math.abs(n.x-S.x)<70&&Math.abs(n.y-S.y)<70)r.push([n.x,n.y,RAD[n.k]+9])});
 const p=W.p;r.push([p[1].x-30,p[1].y,52],[p[1].x+34,p[1].y,46],[p[2].x,p[2].y,100],[p[3].x,p[3].y,26],[p[3].x-52,p[3].y-34,38],[p[5].x,p[5].y-6,58],[W.shop.x,W.shop.y-8,42]);if(inside()){const q=halfW(),D=halfD(),X=p=>W.home.x+p,Y=p=>W.home.y+p;r.push([X(q-36),Y(D-38),24]);if(S.fl)r.push([X(-30),Y(8),44]);else r.push([X(-q+46),Y(-D+36),38],[X(-q+46),Y(-D+76),38],[X(q-34),Y(-D+26),36],[X(q-28),Y(-D+92),22],[X(-q+42),Y(D-40),34])}
 for(const f of S.fires)r.push([f.x,f.y,20]);return r}
// 집의 벽: 안에서는 방 안에, 밖에서는 벽 밖에 머물고 앞문으로만 드나든다
function indoors(ox,oy){if(!S.house){S.fl=0;return}if(S.fl<0){S.x=W.home.x+clamp(S.x-W.home.x,-CQ+14,CQ-14);S.y=W.home.y+clamp(S.y-W.home.y,-CD+20,CD-12);return}const q=halfW(),D=halfD(),hx=W.home.x,hy=W.home.y,was=inBox(ox,oy);let x=S.x-hx,y=S.y-hy;
 if(S.fl){x=clamp(x,-q+14,q-14);y=clamp(y,-D+64,D-14)}
 else if(Math.abs(x)<24&&y>D-16&&y<D+14){if(y<D+10)x=clamp(x,-17,17)}
 else if(was){x=clamp(x,-q+14,q-14);y=clamp(y,-D+14,D-14)}
 else if(Math.abs(x)<q+12&&Math.abs(y)<D+12){const a=q+12-Math.abs(x),b=D+12-Math.abs(y);if(a<b)x=Math.sign(x)*(q+12);else y=Math.sign(y)*(D+12)}
 S.x=hx+x;S.y=hy+y;if(!was&&inside()&&!S.told.inn){S.told.inn=1;say('집에 들어왔어요. 침대, 부엌, 승강기를 써 보세요',4)}}
function step(dt){
 now+=dt;for(const n of W.nodes)if(n.sh)n.sh=Math.max(0,n.sh-dt);
 cool-=dt;swing-=dt;flash-=dt;crashT-=dt;
 let ix=(keys.arrowright||keys.d||0)-(keys.arrowleft||keys.a||0),iy=(keys.arrowdown||keys.s||0)-(keys.arrowup||keys.w||0);
 if(joy){const dx=joy.x-joy.ox,dy=joy.y-joy.oy,d=hyp(dx,dy);if(d>8){const q=Math.min(1,d/40);ix=dx/d*q;iy=dy/d*q}}
 const l=hyp(ix,iy);if(l>1){ix/=l;iy/=l}
 if(G3)yaw+=((keys.q||0)-(keys.r||0))*dt*2;
 {const c=Math.cos(yaw),s=Math.sin(yaw),x=ix*c+iy*s;iy=-ix*s+iy*c;ix=x}
 if(l>.05){const a=Math.atan2(ix,iy),q=((a-dir+Math.PI)%TAU+TAU)%TAU-Math.PI;dir+=q*Math.min(1,dt*13)}
 S.t+=dt/DAY;labor(dt);crewStep(dt);if(S.t>=1){newDay();say(morning(),5)}
 if(S.mode=='raft'){
  const R=hyp(S.x,S.y)||1,sw=now*.5;vx+=((ix*165-S.x/R*22+Math.cos(sw)*20)-vx)*dt*1.7;vy+=((iy*165-S.y/R*22+Math.sin(sw*1.3)*20)-vy)*dt*1.7;S.x+=vx*dt;S.y+=vy*dt;if(Math.abs(vx)>5)face=vx<0?-1:1;
  const lim=W.edge(Math.atan2(S.y,S.x))*1.1;if(hyp(S.x,S.y)<lim){const q=lim/hyp(S.x,S.y);S.x*=q;S.y*=q}
  for(const o of W.reef){const dx=S.x-o.x,dy=S.y-o.y,d=hyp(dx,dy)||1;if(d<o.r+26){S.x=o.x+dx/d*(o.r+27);S.y=o.y+dy/d*(o.r+27);vx=dx/d*130;vy=dy/d*130;if(crashT<=0){crashT=1;S.hull--;flash=.3;SFX.hurt();if(S.hull<=0){wrecked();return}say(`쾅! 뗏목 내구도 ${S.hull}/3`,2)}}}
  if(hyp(S.x,S.y)>3200)win('raft');return}
 const px0=S.x,py0=S.y;
 if(ix||iy){const v=(S.own.boots?190:158)*(S.fast==S.day?1.2:1)*dt;walk+=dt*10*Math.min(1,l);if(Math.abs(ix)>.15)face=ix<0?-1:1;S.x+=ix*v;S.y+=iy*v}else walk=0;
 for(const[x,y,r]of solids()){const dx=S.x-x,dy=S.y-y,d=hyp(dx,dy);if(d<r){if(d<.1){S.y+=r;continue}S.x=x+dx/d*r;S.y=y+dy/d*r}}
 indoors(px0,py0);
 const R=hyp(S.x,S.y),E=W.edge(Math.atan2(S.y,S.x))*.985;if(R>E){S.x*=E/R;S.y*=E/R}
 S.fd=Math.max(0,S.fd-dt*.33);S.wt=Math.max(0,S.wt-dt*(sea4()==1?.6:.44));
 const warm=S.fl<0||lit(S.x,S.y,150);
 if(!S.fd||!S.wt){S.hp-=dt*1.6;S.why=S.wt?'배고픔을 이기지 못했어요.':'목마름을 이기지 못했어요.'}
 const win4=sea4()==3,nt=S.t>.7,cold=warm?0:((nt?(S.own.torch?.22:.5):0)+(win4?(nt?.3:.18):0))*(S.own.coat?(nt?.4:0):1);
 if(cold){S.hp-=dt*cold;S.why=nt?'추운 밤을 버티지 못했어요.':'겨울 추위를 버티지 못했어요.'}
 else if(S.fd>35&&S.wt>35)S.hp=Math.min(100,S.hp+dt*((warm?1.6:.5)+.3*Math.min(3,hired('nurse'))));
 if(FIELD[S.job?.k]?.step)FIELD[S.job.k].step(S.job,dt);
 if(S.job?.k=='shell'){const j=S.job,i=j.items.findIndex(o=>hyp(o.x-S.x,o.y-S.y)<34);j.t-=dt;if(i>=0){j.items.splice(i,1);j.n++;SFX.get()}if(j.n>=j.need){earn(j.pay);S.job=null;say(`조개를 다 주웠어요! ${won(j.pay)}을 받았어요`)}else if(j.t<0){const p=j.n*4;S.job=null;if(p)earn(p);say(`시간이 끝났어요. 주운 만큼 ${won(p)}을 받았어요`)}}
 if(S.job?.k=='del'){const j=S.job,q=W.p[j.to];j.t-=dt;if(hyp(q.x-S.x,q.y-S.y)<140){earn(j.pay);S.job=null;say(`배달 완료! ${won(j.pay)}을 받았어요`)}else if(j.t<0){S.job=null;SFX.no();say('시간이 지나 배달에 실패했어요')}}
 for(const f of S.fires)f.fuel=Math.max(0,f.fuel-dt);
 const tell=(k,c,s)=>{if(c&&!S.told[k+S.day]){S.told[k+S.day]=1;say(s,5)}};
 tell('n',S.t>.58&&S.t<.7,'해가 지고 있어요. 모닥불 곁에서 밤을 보내세요');
 tell('m',S.own.axe&&!S.shop&&S.t>.2,'출항 해변 가까운 풀밭에 앵무새 상점이 있어요. 지도를 보세요');tell('w',S.wt<25,'목이 말라요. 샘물이나 코코넛을 찾으세요');tell('f',S.fd<25,'배가 고파요. 가방에서 먹을 것을 고르세요');
 tell('s',shipHere(),'수평선에 배가 보여요! '+(S.sig?'지금 정상에서 봉화를 피우세요':'정상에 봉화대가 있으면 부를 수 있어요'));
 W.p.forEach((p,i)=>{if(!S.seen[i]&&hyp(p.x-S.x,p.y-S.y)<240){S.seen[i]=1;say(PN[i]+' 발견! 지도에 표시했어요');SFX.get()}});
 if(!S.shop&&hyp(W.shop.x-S.x,W.shop.y-S.y)<240){S.shop=1;say('앵무새 상점 발견! 자원을 코인으로 바꿀 수 있어요',5);SFX.get()}
 if(!S.house&&S.coin>=80&&!S.told.home){S.told.home=1;say('집 지을 돈이 모였어요! 지도에서 집터를 찾아가 보세요',5)}
 if(S.house&&!S.fl&&!S.told.dig&&S.coin>=70&&S.told.inn&&inside()){S.told.dig=1;say('집 안 승강기에서 지하를 팔 수 있어요. 깊은 곳엔 금과 보석이 있어요',5)}
 tell('c',win4&&S.t>.05&&!warm&&!S.own.coat,'겨울바람이 매서워요. 모닥불을 피우거나 털외투를 사세요');
 for(const m of S.fl?[]:S.mobs){const dx=S.x-m.x,dy=S.y-m.y,d=hyp(dx,dy)||1;if(d>900)continue;m.cd-=dt;m.hit-=dt;
  const boar=m.k=='boar',see=(boar?dark()>.5?(S.own.torch?150:230):150:90),safe=warm||lit(m.x,m.y,150);
  if(m.st==1){m.w-=dt;m.f=dx<0?-1:1;if(m.w<0){m.st=2;m.w=.65;m.dx=dx/d;m.dy=dy/d}continue}
  if(m.st==2){m.w-=dt;if(!shove(m,m.dx*330*dt,m.dy*330*dt)||m.w<0){m.st=0;m.cd=1.5}if(d<30){hurt(13,'멧돼지에게 당했어요.');m.st=0;m.cd=1.8;shove(m,-m.dx*30,-m.dy*30)}continue}
  if(d<see&&!safe){m.f=dx<0?-1:1;if(boar){if(m.cd<0){m.st=1;m.w=.55}}else{if(d>24)shove(m,dx/d*72*dt,dy/d*72*dt);else if(m.cd<0){m.cd=1.3;hurt(5,'게에게 당했어요.')}}}
  else{m.w-=dt;if(m.w<0){m.w=1+Math.random()*2.5;const a=Math.random()*TAU,go=Math.random()<.6;m.dx=go?Math.cos(a):0;m.dy=go?Math.sin(a):0}
   if(safe&&lit(m.x,m.y,150)){m.dx=-dx/d;m.dy=-dy/d}
   if(m.dx||m.dy){if(Math.abs(m.dx)>.1)m.f=m.dx<0?-1:1;if(!shove(m,m.dx*30*dt,m.dy*30*dt))m.w=0}}}
 if(hold){holdT-=dt;if(holdT<0)doAct()}
 if(S.hp<=0){S.hp=0;lose()}
 saveT+=dt;if(saveT>8){saveT=0;save()}}

/* ---------- 결말 ---------- */
function finish(t,p,dead,a){mode='end';sheet=null;$('sheet').hidden=true;drop();$('hud').hidden=true;$('end').hidden=false;$('end').classList.toggle('dead',!!dead);$('eT').textContent=t;$('eP').textContent=p;$('eA').hidden=!a;$('eB').hidden=!dead;$('eA').textContent=a||''}
const SEAART=(sky,sun,s1,x)=>`<rect x="-900" y="-400" width="2200" height="960" fill="${sky}"/><circle cx="200" cy="545" r="96" fill="${sun}"/><rect x="-900" y="550" width="2200" height="260" fill="${s1}"/>${x}`;
let won1=false;
const GIFT={raft:300,signal:200,ship:0},escapes=()=>Object.values(S.esc||{}).reduce((a,b)=>a+b,0);
// 탈출해도 끝나지 않는다: 기록과 보상을 남기고 다음 날 아침 섬으로 돌아온다
function comeBack(k){S.esc??={};S.esc[k]=(S.esc[k]||0)+1;S.coin+=GIFT[k];const p=W.p[0];S.mode='land';S.hull=3;S.fl=0;S.job=null;S.x=p.x*.93;S.y=p.y*.93;S.hp=100;S.fd=Math.max(S.fd,85);S.wt=Math.max(S.wt,85);labor((1-S.t)*DAY);newDay();mark();save();won1=true}
function win(k){SFX.win();const day=S.day,coin=S.coin;comeBack(k);const N=escapes(),more=` ${N}번째 탈출이에요.${GIFT[k]?` 축하금 ${won(GIFT[k])}도 받았어요.`:''}`+(typeof Escape!='undefined'?' '+Escape.reward(S.esc[k]>1?200:500,S.esc[k]==1):'');
 $('endart').innerHTML=SEAART('#ffb068','#fff0b5','#157a86',k=='raft'?'<path d="M110 640h180l-12 18H122z" fill="#7a4633"/><path d="M104 628h192v14H104z" fill="#b87546"/><path d="M196 440h8v190h-8z" fill="#7a4633"/><path d="M208 450q92 70 70 164h-70z" fill="#fff3d2"/><path d="M192 470v144h-70q8-84 70-144z" fill="#ecd29a"/>':'<path d="M40 612h310l-40 58H84z" fill="#8c2f3d"/><path d="M40 612h310l-10 16H52z" fill="#ff6b4a"/><path d="M120 560h150v52H120z" fill="#fff3d2"/><path d="M150 524h80v36h-80z" fill="#ecd29a"/><path d="M178 480h34v44h-34z" fill="#8c2f3d"/>');
 finish(k=='raft'?'바다로 탈출!':k=='ship'?'부자가 되어 탈출!':'구조 성공!',(k=='raft'?`${day}일 만에 직접 만든 뗏목으로 암초 지대를 빠져나왔어요. 멀리 육지의 불빛이 보여요.`:k=='ship'?`${day}일째, 섬에서 번 돈으로 승선권을 사서 앵무새 상인의 배에 올랐어요. 남은 돈은 ${won(coin)}이에요.`:`${day}일째, 봉화의 연기를 본 배가 뱃머리를 돌렸어요. 이제 집으로 가요.`)+more,0,'섬으로 돌아가 계속하기')}
function lose(){dawn=dawn||load(SAVE+'-dawn');SFX.hurt();$('endart').innerHTML=SEAART('#07333d','#dff1e6','#04242c','<path d="M160 600h80M172 624h56M184 648h32" stroke="#dff1e6" stroke-width="6" stroke-linecap="round" opacity=".6"/>');
 store(SAVE,dawn);finish('쓰러지고 말았어요',`${S.day}일째. ${S.why||''}`,1,dawn?'오늘 아침부터 다시':'')}
$('eA').onclick=()=>{if(won1){won1=false;play();say('섬으로 돌아왔어요. 집도 돈도 그대로예요. '+morning(),6)}else if(restore(dawn))play()};
const again=()=>{won1=false;fresh(Math.random()*1e9|0);dial=[0,0,0];mark();play();say('해변에 떠밀려 왔어요. 주변에서 재료를 모아 보세요',5)};
$('eB').onclick=again;$('bNew').onclick=()=>{audio();again()};
$('bCont').onclick=()=>{audio();if(restore(load(SAVE)))play();else again()};
function play(){dawn=dawn||load(SAVE+'-dawn');mode='play';sheet=null;vx=vy=0;crew=[];yaw=0;dir=0;cam.x=S.x;cam.y=S.y;fade=1;drop();$('start').hidden=$('end').hidden=$('sheet').hidden=true;$('hud').hidden=false;save()}

/* ---------- 그림 ---------- */
let VW,VH,Z,D;const cam={x:0,y:0};let spr={},veil=document.createElement('canvas'),vg=veil.getContext('2d');
let G3=null;
function size(){D=Math.min(2,devicePixelRatio||1);VW=innerWidth;VH=innerHeight;cv.width=VW*D;cv.height=VH*D;Z=clamp(Math.min(VW,VH*1.1)/480,.78,1.5);spr={};veil.width=Math.ceil(VW/4);veil.height=Math.ceil(VH/4);G3?.size()}
addEventListener('resize',size);size();
function P(c,f,d){c.fillStyle=f;c.fill(new Path2D(d))}
const el=(c,f,x,y,a,b,r=0)=>{c.fillStyle=f;c.beginPath();c.ellipse(x,y,a,b,r,0,TAU);c.fill()};
const ln=(c,s,w,d)=>{c.strokeStyle=s;c.lineWidth=w;c.lineCap='round';c.lineJoin='round';c.stroke(new Path2D(d))};
const SH='#1c3b2f40';
// 스프라이트: 원점은 발밑, 빛은 왼쪽 위에서
const ART={
palm(c,v){el(c,SH,18,4,34,11);const L=v>.5?1:-1;c.save();c.scale(L,1);P(c,'#7a4633','M-7 2q-4-50 16-92l9 3Q0-46 7 2z');P(c,'#b57a4c','M-7 2q-4-50 16-92l4 1Q-6-46 0 2z');ln(c,'#7a4633',2,'M-6-16h11M-4-34h10M0-52h9M5-70h8');
 const fr=(f,d)=>P(c,f,d);fr('#2c6b41','M13-90Q-30-104-46-62-22-84 13-84z');fr('#2c6b41','M13-90q44-12 58 30-24-24-58-24z');fr('#357d49','M13-90q-14 14-18 48 14-28 24-44z');fr('#357d49','M13-90q26 10 30 46-18-26-34-40z');fr('#55a355','M13-90Q-12-128-46-108q34 0 56 24z');fr('#55a355','M13-90q18-40 56-26-32 6-52 32z');fr('#7cc262','M13-92q-10-20-34-14 20 2 32 18z');c.restore()},
tree(c,v){el(c,SH,16,4,36,13);P(c,'#5d3728','M-8 3l2-30H7l3 30q-9 5-18 0z');P(c,'#8a5638','M-8 3l2-30h5l-2 32z');const[a,b,d,e,q]=SEAS[sea4()].leaf[v>.45?1:0];el(c,a,2,-48,36,30);el(c,b,-3,-54,33,27);el(c,d,14,-70,22,18);el(c,e,-12,-64,20,15);el(c,q,-17,-70,9,6,-.4)},
stump(c){el(c,SH,8,3,18,7);P(c,'#6d422e','M-11 2l2-12H9l3 12q-11 6-23 0z');el(c,'#d9a66b',0,-10,10,5);el(c,'#b07a49',0,-10,5,2.4)},
rock(c,v){el(c,SH,10,4,30,10);P(c,'#6b7376','M-24 3l3-22 15-14 18 3 12 16 1 16q-24 9-49 1z');P(c,'#98a0a0','M-24 3l3-22 15-14 10 14-7 11-1 14z');P(c,'#c3c9c4','M-21-19l15-14 10 14-10 3z');if(v>.5)P(c,'#6f9d4c','M10-30l2 0 10 14-8-2z')},
rubble(c){el(c,'#6b7376',-8,0,7,4);el(c,'#98a0a0',6,-2,8,5);el(c,'#6b7376',14,3,5,3)},
vine(c){el(c,SH,6,3,24,8);ln(c,'#2f6e3f',5,'M-20 0q4-30 18-18t20-12');ln(c,'#5aa556',3,'M-16 2Q-6-14 6-8T22-4');for(const[x,y,r]of[[-18,-10,.4],[-6,-20,-.5],[8,-16,.6],[16,-26,-.4],[20,-6,.3],[2,-4,-.3]])el(c,x%4?'#7fc45f':'#4c9a4f',x,y,8,4.5,r)},
vine0(c){el(c,'#4c9a4f',-4,0,7,3,.3);el(c,'#5aa556',7,-1,6,3,-.4)},
berry(c){ART.bush(c);for(const[x,y]of[[-14,-12],[-3,-24],[10,-18],[4,-8],[17,-7],[-9,-4]]){el(c,'#a01f48',x+.8,y+.8,4.4,4.4);el(c,'#e8486f',x,y,4,4)}},
bush(c){el(c,SH,8,4,28,10);if(sea4()==3){el(c,'#5d7f86',0,-10,25,17);el(c,'#c4d8da',-4,-15,20,13);el(c,'#ffffff',-9,-19,10,6,-.3);return}el(c,'#2c6b41',0,-10,25,17);el(c,'#478f48',-4,-15,20,13);el(c,'#72b657',-9,-19,10,6,-.3)},
drift(c){el(c,'#a8804f55',3,5,28,6);P(c,'#8a6248','M-26-2L20-14l6 7L-22 7z');P(c,'#c19a72','M-26-2L20-14l2 3L-24 3z');ln(c,'#8a6248',5,'M2-8L-4-20')},
oar(c){el(c,'#a8804f66',6,1,12,4);ln(c,'#8a5638',5,'M0 0L3-40');P(c,'#d8a86e','M-4-40q0-22 8-24 8 2 6 24-6 8-14 0z');P(c,'#b07a49','M4-64q8 2 6 24-3 4-6 4z')},
cairn(c){el(c,SH,6,2,18,6);el(c,'#6b7376',0,-3,15,7);el(c,'#a2a9a6',-2,-5,12,5);el(c,'#7b8385',0,-14,11,6);el(c,'#bfc5bf',-2,-16,8,4);el(c,'#6b7376',0,-24,7,5);el(c,'#d5d9d0',-1,-26,5,3)},
wreck(c){el(c,'#a8804f55',6,10,98,24);P(c,'#4d2f2a','M-92-6Q-70-62-24-58L40-52q40 4 54-24l4 50Q80 16 10 18-66 20-92-6z');P(c,'#8d5539','M-92-6Q-40 14 20 6T98-28Q80 16 10 18-66 20-92-6z');P(c,'#6f412f','M-88-14Q-40 4 20-4T97-42l1 14Q74 0 20 6T-92-6z');for(const x of[-58,-34,-10,14,38,60])ln(c,'#b87a4c',6,`M${x} ${-46+Math.abs(x)/9}q-6 24 ${x/14} 42`);P(c,'#24191b','M-8-34h34l-4 24H-6z');P(c,'#7a4a33','M-30-40l12-86 8 1-9 88z');P(c,'#efdcae','M-19-120l52 24-14 6 12 12-22-4 4 16-38-22z');P(c,'#cdb27c','M-19-120l52 24-14 6-41-18z')},
camp(c){el(c,SH,-44,-18,52,16);P(c,'#8c6a45','M-96-22L-52-86-6-22z');P(c,'#d9b777','M-96-22L-52-86-44-22z');P(c,'#3a2a26','M-60-22l14-34 10 34z');ln(c,'#5d3728',4,'M-52-86l-5-9M-52-86l5-9')},
chest(c){el(c,SH,4,4,28,9);P(c,'#5a3325','M-22-20h44V3h-44z');P(c,'#94573a','M-22-20h30V3h-30z');P(c,'#7a4530','M-24-20q2-16 24-16t24 16z');P(c,'#b87546','M-24-20q2-16 24-16l4 16z');P(c,'#d8b45c','M-24-21h48v4h-48zM-5-24H5v13H-5z');el(c,'#3a2418',0,-16,2,3)},
shop(c){el(c,SH,8,6,58,14);ln(c,'#5d3728',5,'M-42 2V-58M42 2V-58');P(c,'#7a4633','M-46-24h92V6h-92z');P(c,'#b87546','M-46-24h92v9h-92z');for(const x of[-30,-8,14])ln(c,'#5d3728',2,`M${x+8}-13V5`);
 el(c,'#d8962c',-28,-27,6,5);el(c,'#ffc658',-29,-29,6,4);el(c,'#e8486f',28,-28,5,5);el(c,'#8a5236',18,-28,6,6);
 P(c,'#1f8f5f','M-9-24q-6-26 8-30 14 2 11 30z');P(c,'#5fd0a0','M-3-24q-4-14 4-18 8 4 6 18z');P(c,'#e0452f','M-10-40q0-16 12-16 12 2 11 16-12 6-23 0z');el(c,'#fff',5,-46,4,4);el(c,'#201010',6,-46,2,2);P(c,'#ffc658','M10-47q9 0 7 10-6-2-8-5z');
 for(let i=0;i<6;i++)P(c,i%2?'#fff3d2':'#ff6b4a',`M${-54+i*18}-60l${i<3?6:0} -20h18l${i<3?-6:6} 20q-9 11-18 0z`)},
chesto(c){el(c,SH,4,4,28,9);P(c,'#7a4530','M-22-20l4-24h40l2 24z');P(c,'#2a1a18','M-22-20h44v9h-44z');P(c,'#94573a','M-22-14h44V3h-44z');P(c,'#d8b45c','M-22-14h44v3h-44z')},
cave(c){el(c,SH,12,14,76,18);P(c,'#535d62','M-70 12Q-80-40-44-66-16-92 20-78 66-66 72-20 78 4 66 14q-68 14-136-2z');P(c,'#879092','M-70 12Q-80-40-44-66-16-92 20-78q-30 10-34 40-6 30-20 54z');P(c,'#b0b7b3','M-44-66Q-16-92 20-78q-26 4-36 20z');P(c,'#141c22','M-30 14q-6-50 22-52t24 54q-22 4-46-2z');P(c,'#26323a','M-22 14q-2-38 14-40t14 40z');P(c,'#5a9450','M20-78q26 4 36 20-20-10-36-6z')},
diary(c){el(c,SH,4,3,16,5);P(c,'#7e2f35','M-14-12L10-16l6 14L-9 3z');P(c,'#fbeecb','M-11-12L9-15l4 11-20 4z')},
signal(c){el(c,SH,8,4,38,12);for(const[x,y,a]of[[-20,0,11],[0,4,12],[20,0,11]]){el(c,'#6b7376',x,y-4,a,8);el(c,'#a2a9a6',x-2,y-7,a-3,5)}ln(c,'#5d3728',7,'M-22-4L6-62M22-4L-6-62');ln(c,'#a4643f',7,'M0-2V-66M-15-20H15M-9-38H9')},
boar(c){el(c,SH,4,3,28,8);for(const x of[-14,-6,8,14])P(c,'#3a2524',`M${x-3}-8h6v11h-6z`);el(c,'#5a3a32',-2,-17,24,14);el(c,'#7a5142',-5,-21,18,8);ln(c,'#3a2524',4,'M-20-27q8-8 22-4');el(c,'#5a3a32',18,-15,12,10);el(c,'#a8736a',28,-12,5,5);P(c,'#fff3d2','M22-8l7-1-1-7q6 8-6 8z');P(c,'#3a2524','M10-24l2-9 7 8z');el(c,'#fff',19,-18,2.4,2.4);el(c,'#200',20,-18,1.4,1.4)},
crab(c){el(c,'#a8804f66',2,3,18,5);ln(c,'#b8382a',3,'M-10-4l-9 5M-10-8l-11-1M10-4l9 5M10-8l11-1');el(c,'#d9482f',0,-8,13,9);el(c,'#ff7b55',-3,-11,8,4.5);P(c,'#d9482f','M-12-12q-14-2-10-14l5 6 5-7q5 8 0 15zM12-12q14-2 10-14l-5 6-5-7q-5 8 0 15z');el(c,'#fff',-4,-18,3,3);el(c,'#fff',4,-18,3,3);el(c,'#200',-4,-18,1.5,1.5);el(c,'#200',4,-18,1.5,1.5)},
raft(c){el(c,'#a8804f55',4,8,54,12);for(let y=-22;y<=6;y+=9){P(c,'#7a4633',`M-46 ${y}h92v9h-92z`);P(c,'#b87546',`M-46 ${y}h92v5h-92z`);el(c,'#e0b07a',46,y+4.5,3,4.5)}ln(c,'#e8d08f',4,'M-28-22V14M28-22V14')},
ghost(c){c.globalAlpha=.7;ln(c,'#8a5638',4,'M-46-22L-46-30M46-22V-30M-46 12v-8M46 12v-8');c.setLineDash([8,7]);ln(c,'#8a5638',3,'M-46-22H46V12H-46z')},
sail(c){P(c,'#7a4633','M-3 0h6v-104h-6z');P(c,'#fff3d2','M6-100Q50-62 40-14H6z');P(c,'#e3c88f','M6-14h34l1-8H6z');P(c,'#ecd29a','M-6-92v74h-30q4-44 30-74z')},
reef(c,v){el(c,'#d9f3ea66',0,0,40,15);P(c,'#3d4b52','M-30 0q2-26 16-30 6-14 18-8 18 4 26 38-28 10-60 0z');P(c,'#74858a','M-30 0q2-26 16-30 6-14 18-8-10 12-8 22l-12 18z')},
ship(c){el(c,'#d9f3ea77',0,4,70,9);P(c,'#8c2f3d','M-62-16H66L52 5h-100z');P(c,'#ff6b4a','M-62-16H66l-4 7H-58z');P(c,'#fff3d2','M-30-38h60v22h-60z');P(c,'#8c2f3d','M-8-58H8v20H-8z')}};
const BOX={palm:[150,140],tree:[100,120],wreck:[220,170],camp:[130,130],shop:[140,130],cave:[180,130],signal:[100,100],sail:[110,130],raft:[120,60],ghost:[120,60],ship:[160,90],reef:[90,70]};
function sprite(k,v=0){const q=(/tree|bush|berry/.test(k)?sea4():'')+k+(k=='palm'||k=='tree'||k=='rock'?Math.floor(v*4):'');let s=spr[q];if(!s){const[w,h]=BOX[k]||[70,90],c=document.createElement('canvas'),K=Z*D;c.width=w*K;c.height=h*K;const m=c.getContext('2d');m.scale(K,K);m.translate(w/2,h-24);ART[k](m,v);s=spr[q]={c,w,h}}return s}
function put(k,x,y,v=0,f=1,sc=1){const s=sprite(k,v);if(f==1&&sc==1)g.drawImage(s.c,x-s.w/2,y-s.h+24,s.w,s.h);else{g.save();g.translate(x,y);g.scale(f*sc,sc);g.drawImage(s.c,-s.w/2,-s.h+24,s.w,s.h);g.restore()}}
function flame(x,y,k){const w=calm?0:Math.sin(now*11+x)*2;P(g,'#ff7a35',`M${x} ${y-34*k+w}q${17*k} ${19*k} ${6*k} ${34*k-w}h${-12*k}q${-11*k} ${-15*k} ${6*k} ${-34*k+w}z`);P(g,'#ffe28a',`M${x} ${y-19*k-w}q${9*k} ${10*k} ${3*k} ${19*k+w}h${-6*k}q${-6*k} ${-9*k} ${3*k} ${-19*k-w}z`)}
const WALL=[['#c9854f','#9a5b38'],['#fff3d2','#dcc48f'],['#e88f6a','#b9603f'],['#8cc7b8','#5b998b'],['#f3c25f','#c8923a']];
function house(top){const x=W.home.x,y=W.home.y+(S.house?halfD():0),n=S.house,q=halfW(),H=36,Rr=(f,a,b,c,d)=>{g.fillStyle=f;g.fillRect(a,b,c,d)};
 if(!n){el(g,'#c9a866',x,y-4,62,26);ln(g,'#8a5638',4,`M${x-54} ${y-20}v-12M${x+54} ${y-20}v-12M${x-54} ${y+12}v-12M${x+54} ${y+12}v-12`);ln(g,'#fff3d2',2,`M${x-54} ${y-29}H${x+54}V${y+3}H${x-54}z`);ln(g,'#7a4633',5,`M${x} ${y}v-34`);Rr('#b87546',x-26,y-58,52,26);Rr('#d8a86e',x-26,y-58,52,4);g.fillStyle='#3b2413';g.font='17px "Do Hyeon",sans-serif';g.textAlign='center';g.fillText('집터',x,y-38);return}
 const near=S.mode=='land'&&S.y<y-20&&S.y>y-n*H-70&&Math.abs(S.x-x)<q+16;g.save();if(near)g.globalAlpha=.45;
 el(g,SH,x+16,y+2,q+14,15);
 for(let i=0;i<n;i++){const b=y-i*H;if(b<top-10)break;if(b-H>cam.y+VH/2/Z)continue;const[a,c]=WALL[(i/2|0)%5];
  Rr(a,x-q,b-H,q*2,H);Rr(c,x+q*.55,b-H,q*.45,H);Rr('#5d3728',x-q-3,b-H,q*2+6,4);
  const lt=dark()>.4?'#ffe28a':'#a9dbe2',m=q>60?2:1;
  for(let w=-m;w<=m;w++){const X=x+w*(q*2/(m*2+1));if(!i&&!w){Rr('#5d3728',X-10,b-27,20,27);Rr('#8a5638',X-8,b-25,14,25);el(g,'#ffc658',X+3,b-12,1.6,1.6);continue}Rr('#5d3728',X-8,b-26,16,16);Rr(lt,X-6,b-24,12,12);Rr('#5d3728',X-1,b-24,2,12);if((i+w+9)%3==0){Rr('#7a4633',X-9,b-10,18,3);el(g,'#e8486f',X-4,b-12,3,3);el(g,'#5aa556',X+3,b-12,3,3)}}}
 const t=y-n*H,win4=sea4()==3;if(t>top-70){P(g,win4?'#ffffff':'#e0452f',`M${x-q-12} ${t}L${x-q*.35} ${t-38}h${q*.7}L${x+q+12} ${t}z`);P(g,win4?'#c4d8da':'#a83322',`M${x+q*.35} ${t-38}L${x+q+12} ${t}H${x+q*.5}z`);Rr('#7d8388',x-q*.55,t-44,12,26);ln(g,'#7a4633',3,`M${x+q*.1} ${t-38}v-26`);P(g,'#ffc658',`M${x+q*.1} ${t-65}l22 7-22 8z`)}
 g.restore()}
function hero(x,y,raft){const b=raft?0:Math.abs(Math.sin(walk))*2.5,s=raft?0:Math.sin(walk)*6,sw=swing>0?Math.sin(swing/.25*Math.PI):0;
 if(!raft)el(g,SH,x+5,y+1,16,6);g.save();g.translate(x,y);g.scale(face,1);
 ln(g,'#2d4a63',7,`M-4-12L${-4+s} -2M4-12L${4-s} -2`);g.translate(0,-b);
 ln(g,'#d99a6c',5,`M-8-26L${-12-s*.4} -15`);P(g,'#ff6b4a','M-10-31h20l2 20h-24z');P(g,'#cf4630','M3-31h7l2 20H5z');P(g,'#fff3d2','M-10-24h20l.6 4h-21z');
 if(!raft&&S.job?.k=='del'){P(g,'#c9854f','M-25-36h16v18h-16z');P(g,'#ffe9b8','M-19-36h4v18h-4z')}
 g.save();g.translate(9,-26);g.rotate(sw*1.1-.1);ln(g,'#f2bd8e',5,'M0 0L9 5');if(!raft&&(S.own.torch&&dark()>.3)){ln(g,'#7a4633',4,'M9 9L12-12');flame(12,-10,.55)}else if(!raft&&S.own.spear){ln(g,'#8a5638',3,'M4 16L16-30');P(g,'#dfe5e3','M12-29l6-14 3 15z')}else if(!raft&&S.own.axe){ln(g,'#8a5638',4,'M7 12L14-14');P(g,'#b9c1c0','M10-17l13-1 2 11-11 0z')}g.restore();
 el(g,'#d99a6c',0,-39,10,10);el(g,'#f2bd8e',-1,-39,9,9.5);el(g,'#33201c',2,-38,1.4,1.9);el(g,'#33201c',7,-38,1.3,1.9);
 el(g,'#c99a4e',0,-44,18,5.5);el(g,'#f7e2a5',-1,-45.5,17,5);P(g,'#f7e2a5','M-9-46q0-13 9-13t9 13q-9 4-18 0z');P(g,'#cf4630','M-9-48q9 4 18 0v3q-9 4-18 0z');g.restore()}
const view=()=>({mode,yaw,pitch,dist,dir,walk,swing,cam,crew:S.job?.k=='guide'?[...crew,{...S.job,k:'tour'}]:crew,snap:fade>.9});
function label(s,x,y,h){const[a,b,ok]=G3.pr(x,y,h);if(!ok)return;g.lineWidth=5;g.strokeText(s,a,b);g.fillText(s,a,b)}
function draw3(){G3.frame(S,view(),now);g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,VW,VH);
 const Q=SEAS[sea4()];if(Q.fall&&!calm&&!inside()){const n=sea4()==3?70:26;for(let i=0;i<n;i++){const a=(i*.618)%1,b=(i*.377+.1)%1,v=30+a*45,x=((a*1.7*VW+Math.sin(now*.9+i)*24-now*14+yaw*400)%VW+VW)%VW,y=((b*VH+now*v)%VH+VH)%VH;if(sea4()==3)el(g,Q.fall[i%2],x,y,1.6+a*2,1.6+a*2);else el(g,Q.fall[i%2],x,y,5,2.6,now*1.4+i)}}
 g.textAlign='center';g.lineJoin='round';g.strokeStyle='#07333d';g.fillStyle='#fdf6e3';g.font='17px "Do Hyeon",sans-serif';
 const near=(p,r)=>hyp(p.x-S.x,p.y-S.y)<r;if(S.mode=='land'&&!S.fl){if(near(W.shop,420))label('앵무새 상점',W.shop.x,W.shop.y,122);if(!S.house&&near(W.home,420))label('집터',W.home.x,W.home.y,76);if(!S.raft&&near(W.p[0],300)&&!near(W.p[0],70))label('뗏목 자리',W.p[0].x,W.p[0].y,40)}
 if(!S.fl)for(const m of S.mobs)if(m.st==1){const[x,y,ok]=G3.pr(m.x,m.y,62);if(ok){g.fillStyle='#ff6b4a';g.fillRect(x-4,y-22,8,16);g.fillRect(x-4,y-3,8,7)}}
 const t=mode=='play'&&!sheet?target():null;if(t){const[x,y]=G3.pr(t.x,t.y,t.r>50||t.r==44||t.r==46?112:t.s=='나무 베기'||t.s=='코코넛 따기'?118:64),b=calm?0:Math.sin(now*5)*4;ln(g,'#07333d',5,`M${x-10} ${y+b-13}h20l-10 15z`);P(g,'#ff6b4a',`M${x-10} ${y+b-13}h20l-10 15z`)}
 g.font='22px "Do Hyeon",sans-serif';for(const f of floats){const[x,y,ok]=G3.pr(f.x,f.y+45,62+(1.1-f.t)*34);if(!ok)continue;g.globalAlpha=clamp(f.t*2,0,1);g.lineWidth=5;const dy=f.y<S.y-65&&floats.indexOf(f)%2?-24:0;g.strokeText(f.s,x,y+dy);g.fillStyle='#ffe9b8';g.fillText(f.s,x,y+dy)}g.globalAlpha=1;tail();return t}
// 3D를 못 쓰는 기기의 지하 화면
function cave2(){const k=Math.min(VW/470,VH/420),X=x=>VW/2+(x-W.home.x)*k,Y=y=>VH/2+(y-W.home.y)*k,l=-S.fl,n=vein(l).n,CC={coal:'#26262e',iron:'#d07840',gold:'#ffc22e',gem:'#4fd0e8',star:'#d890ff'};g.setTransform(D,0,0,D,0,0);g.fillStyle='#0c0a12';g.fillRect(0,0,VW,VH);g.fillStyle='#5a4c48';g.fillRect(X(W.home.x-CQ),Y(W.home.y-CD),CQ*2*k,CD*2*k);
 el(g,'#8b7a70',X(W.home.x),Y(W.home.y),46*k,38*k);el(g,'#ffc658',X(W.home.x+CQ-36),Y(W.home.y+CD-38),22*k,16*k);veins(l).forEach((o,i)=>{if(n[i]){el(g,'#8b9392',X(W.home.x+o.x),Y(W.home.y+o.y),22*k,18*k);el(g,CC[o.k],X(W.home.x+o.x),Y(W.home.y+o.y)-4*k,12*k,10*k)}});
 g.save();g.translate(X(S.x),Y(S.y));g.scale(k,k);hero(0,0);g.restore();const t=mode=='play'&&!sheet?target():null;if(t)P(g,'#ff6b4a',`M${X(t.x)-9} ${Y(t.y)-46*k}h18l-9 13z`);tail();return t}
function draw(){
 if(G3)return draw3();
 if(S.fl<0)return cave2();
 const c0=D*Z,sx=VW/2-cam.x*Z,sy=VH/2-cam.y*Z,L=cam.x-VW/2/Z,T=cam.y-VH/2/Z,RR=L+VW/Z,B=T+VH/Z;
 g.setTransform(D,0,0,D,0,0);g.fillStyle='#0c7486';g.fillRect(0,0,VW,VH);
 g.setTransform(c0,0,0,c0,sx*D,sy*D);
 // 물결
 g.strokeStyle='#4fb6b8';g.globalAlpha=.4;g.lineWidth=2.5;g.lineCap='round';g.beginPath();const w=calm?0:Math.sin(now*.8)*7;
 for(let i=Math.floor(L/110);i<=RR/110;i++)for(let j=Math.floor(T/80);j<=B/80;j++){const h=Math.abs(Math.sin(i*127.1+j*311.7)*43758.5)%1;if(h<.45)continue;const x=i*110+h*60+w,y=j*80+h*37;g.moveTo(x,y);g.quadraticCurveTo(x+9,y-7,x+18,y);g.quadraticCurveTo(x+27,y-7,x+36,y)}g.stroke();g.globalAlpha=1;
 const Q=SEAS[sea4()],F=(p,f)=>{g.fillStyle=f;g.fill(p)};
 if(hyp(cam.x,cam.y)<2100){
 F(W.sh2,'#1f8f99');F(W.sh,'#49b9b4');g.save();const q=1.012+(calm?0:Math.sin(now*.9)*.01);g.scale(q,q);F(W.wet,'#e2f7ec');g.restore();F(W.wet,'#d8b678');F(W.sand,'#f6dc9f');F(W.gs,Q.gs);F(W.gr,Q.gr);F(W.js,Q.js);F(W.jg,Q.jg);F(W.cl,Q.gr);
 for(const[p,f]of W.pond)F(p,f);for(const[p,f]of W.hill)F(p,f);
 for(const t of W.tuft){if(t.x<L-20||t.x>RR+20||t.y<T-20||t.y>B+20)continue;
  if(t.z==0){if(t.v<.12){el(g,'#fff6e0',t.x,t.y,5,4);ln(g,'#e59a7f',1,`M${t.x} ${t.y+3}v-5`)}else el(g,'#e0bd7a',t.x,t.y,3+t.v*4,1.8)}
  else{const h=5+t.v*6;ln(g,Q.tf[t.z-1],2.5,`M${t.x-5} ${t.y}l-3 ${-h}M${t.x} ${t.y}v${-h-3}M${t.x+5} ${t.y}l3 ${-h}`);if(t.v>(sea4()==0?.7:.9)&&sea4()<2){el(g,'#fff3d2',t.x,t.y-h-4,3.4,3.4);el(g,'#ffc658',t.x,t.y-h-4,1.5,1.5)}}}}
 // 깊이순
 const li=[],push=(x,y,f)=>{if(x>L-110&&x<RR+110&&y>T-60&&y<B+150)li.push([y,f])};const p=W.p;
 push(p[0].x,p[0].y-30,()=>{put(S.raft&&S.mode=='land'?'raft':'ghost',p[0].x,p[0].y);if(S.raft>1&&S.mode=='land')put('sail',p[0].x,p[0].y-6)});
 push(p[1].x,p[1].y,()=>put('wreck',p[1].x,p[1].y));push(p[3].x-52,p[3].y-24,()=>put('camp',p[3].x,p[3].y));push(p[3].x,p[3].y,()=>put(S.chest?'chesto':'chest',p[3].x,p[3].y));
 if(W.home.y>T-60)li.push([W.home.y+(S.house?halfD():0),()=>house(T)]);
 push(W.shop.x,W.shop.y,()=>put('shop',W.shop.x,W.shop.y));
 push(p[5].x,p[5].y,()=>{put('cave',p[5].x,p[5].y);for(let i=0;i<W.dig[1];i++)ln(g,'#fff6e0',3.5,`M${p[5].x+25+i*7} ${p[5].y-31}l1 17`)});
 push(p[4].x,p[4].y-20,()=>{if(S.sig)put('signal',p[4].x,p[4].y-20);if(!S.pages[2])put('diary',p[4].x,p[4].y-20)});
 for(const d of W.deco)push(d.x,d.y,()=>put(d.k,d.x,d.y));
 W.nodes.forEach((n,i)=>!n.gone&&push(n.x,n.y,()=>{const m=S.n[i],x=n.x+(n.sh?Math.sin(n.sh*60)*3:0),k=m?n.k:{palm:'palm',tree:'stump',rock:'rubble',vine:'vine0',berry:'bush'}[n.k];if(k)put(k,x,n.y,n.v);if(n.k=='palm')for(let q=0;q<m;q++){const X=x+(n.v>.5?1:-1)*(8+q*11);el(g,'#4d2a1e',X+1,n.y-81,6,6);el(g,'#8a5236',X,n.y-82,5,5)}}));
 for(const f of S.fires)push(f.x,f.y,()=>{el(g,SH,f.x+2,f.y+3,24,8);for(let i=0;i<8;i++){const a=i/8*TAU;el(g,i%2?'#7b8385':'#a2a9a6',f.x+Math.cos(a)*18,f.y+Math.sin(a)*8,5,4)}ln(g,'#5d3728',6,`M${f.x-10} ${f.y+2}l20-6M${f.x+10} ${f.y+2}l-20-6`);if(f.fuel>0)flame(f.x,f.y,f.fuel<20?.7:1.1)});
 for(const m of S.mobs)push(m.x,m.y,()=>{const j=m.st==1&&!calm?Math.sin(now*50)*2:0;if(m.hit>0)g.globalAlpha=.55;put(m.k,m.x+j,m.y,0,m.f);g.globalAlpha=1;if(m.st==1){g.fillStyle='#ff6b4a';g.fillRect(m.x-3,m.y-62,6,14);g.fillRect(m.x-3,m.y-45,6,5)}});
 if(S.mode=='raft')for(const o of W.reef)push(o.x,o.y+8,()=>put('reef',o.x,o.y+o.r*.35,0,1,o.r/30));
 if(shipHere()){const a=p[4].a-.55+(S.t-.38)/.24*1.1,R=W.edge(a)*1.32;const x=Math.cos(a)*R,y=Math.sin(a)*R;push(x,y,()=>put('ship',x,y))}
 for(const o of S.job?.items||[])push(o.x,o.y,()=>{el(g,'#e58a78',o.x+1,o.y+1,10,8);el(g,'#ffc9d5',o.x,o.y,9,7)});
 for(const c of view().crew)push(c.x,c.y,()=>{el(g,SH,c.x+4,c.y+1,14,5);P(g,'#35546f',`M${c.x-7} ${c.y-13}h14v13h-14z`);P(g,'#4f8fd0',`M${c.x-9} ${c.y-31}h18l2 19h-22z`);el(g,'#f2bd8e',c.x,c.y-38,9,9);el(g,'#ffc658',c.x,c.y-44,14,5)});
 push(S.x,S.y,()=>{if(S.mode=='raft'){const b=calm?0:Math.sin(now*2)*2;el(g,'#dff5ec55',S.x,S.y+10,62,18);put('raft',S.x,S.y+b);put('sail',S.x,S.y-6+b,0,face);hero(S.x-face*20,S.y+b,1)}else hero(S.x,S.y)});
 li.sort((a,b)=>a[0]-b[0]);for(const o of li)o[1]();
 const t=mode=='play'&&!sheet?target():null;
 if(t){const b=calm?0:Math.sin(now*5)*3,y=t.y-(t.r>50?70:52)+b;P(g,'#ff6b4a',`M${t.x-9} ${y-11}h18l-9 13z`)}
 if(Q.fall&&!calm){g.setTransform(D,0,0,D,0,0);const n=sea4()==3?70:26;for(let i=0;i<n;i++){const a=(i*.618)%1,b=(i*.377+.1)%1,v=30+a*45,x=((a*1.7*VW+Math.sin(now*.9+i)*24-now*14-cam.x*Z*.6)%VW+VW)%VW,y=((b*VH+now*v-cam.y*Z*.6)%VH+VH)%VH;if(sea4()==3)el(g,Q.fall[i%2],x,y,1.6+a*2,1.6+a*2);else el(g,Q.fall[i%2],x,y,5,2.6,now*1.4+i)}g.setTransform(c0,0,0,c0,sx*D,sy*D)}
 // 밤
 const dk=dark();if(dk>0){vg.setTransform(1,0,0,1,0,0);vg.globalCompositeOperation='source-over';vg.clearRect(0,0,veil.width,veil.height);vg.fillStyle=`rgba(8,16,52,${dk*.76})`;vg.fillRect(0,0,veil.width,veil.height);vg.globalCompositeOperation='destination-out';
  const hole=(x,y,r,a)=>{const X=(x*Z+sx)/4,Y=(y*Z+sy)/4,R=r*Z/4,G=vg.createRadialGradient(X,Y,0,X,Y,R);G.addColorStop(0,`rgba(0,0,0,${a})`);G.addColorStop(.5,`rgba(0,0,0,${a*.7})`);G.addColorStop(1,'rgba(0,0,0,0)');vg.fillStyle=G;vg.fillRect(X-R,Y-R,R*2,R*2)};
  hole(S.x,S.y-20,S.own.torch||S.mode=='raft'?230:110,S.own.torch||S.mode=='raft'?.9:.5);for(const f of S.fires)if(f.fuel>0)hole(f.x,f.y-10,260,1);if(S.house)hole(W.home.x,W.home.y-30,270,1);
  g.setTransform(1,0,0,1,0,0);g.drawImage(veil,0,0,cv.width,cv.height);g.setTransform(c0,0,0,c0,sx*D,sy*D)}
 g.textAlign='center';g.font='22px "Do Hyeon",sans-serif';g.lineJoin='round';for(const f of floats){g.globalAlpha=clamp(f.t*2,0,1);g.lineWidth=5;g.strokeStyle='#07333d';const y=f.y-(1.1-f.t)*30;g.strokeText(f.s,f.x,y);g.fillStyle='#ffe9b8';g.fillText(f.s,f.x,y)}g.globalAlpha=1;
 tail();return t}
function tail(){
 g.setTransform(D,0,0,D,0,0);
 if(flash>0||(S.hp<25&&mode=='play')){const G=g.createRadialGradient(VW/2,VH/2,Math.min(VW,VH)*.3,VW/2,VH/2,Math.max(VW,VH)*.65);G.addColorStop(0,'#ff3b2000');G.addColorStop(1,'#d92a14aa');g.fillStyle=G;g.fillRect(0,0,VW,VH)}
 if(joy){g.globalAlpha=.55;g.lineWidth=3;g.strokeStyle='#fdf6e3';g.beginPath();g.arc(joy.ox,joy.oy,56,0,TAU);g.stroke();el(g,'#fdf6e3',joy.x,joy.y,25,25);g.globalAlpha=1}
 if(fade>0){g.fillStyle=`rgba(4,20,26,${fade})`;g.fillRect(0,0,VW,VH)}}
const cache={};const set=(k,v,f)=>{if(cache[k]!==v){cache[k]=v;f(v)}};
function hud(t){
 for(const k of['hp','fd','wt'])set(k,Math.ceil(S[k]),v=>{$(k).style.width=v+'%';$(k).closest('.bar').classList.toggle('low',v<25)});
 set('day',SEAS[sea4()].n+' '+S.day+'일째',v=>$('day').textContent=v);set('coin',S.coin,v=>$('coin').textContent=won(v));set('ph',S.t<.12?'아침':S.t<.38?'오전':S.t<.6?'오후':S.t<.7?'해 질 녘':'밤',v=>$('ph').textContent=v);
 const[o,p]=goal();set('otx',o,v=>$('otx').textContent=v);set('arr',p?Math.round(Math.atan2((p.x-S.x)*Math.cos(yaw)-(p.y-S.y)*Math.sin(yaw),-(p.x-S.x)*Math.sin(yaw)-(p.y-S.y)*Math.cos(yaw))*18/Math.PI)*10:null,v=>{$('arr').style.display=v===null?'none':'';$('arr').style.transform=`rotate(${v}deg)`});
 set('act',t?t.s:'',v=>{act.disabled=!v;act.textContent=v||(S.mode=='raft'?'항해 중':'행동');if(!v)hold=false})}
let last=0;
function frame(ts){const dt=Math.min(.05,(ts-last)/1000||0);last=ts;
 if(mode=='play'){if(!sheet){step(dt);for(const f of floats)f.t-=dt;while(floats[0]?.t<=0)floats.shift()}
  if(toastT>0&&(toastT-=dt)<=0)$('toast').style.opacity=0;fade=Math.max(0,fade-dt*1.4);
  if(mode=='play'){const far=hyp(S.x-cam.x,S.y-cam.y)>500,k=far?1:1-Math.exp(-dt*7);cam.x+=(S.x-cam.x)*k;cam.y+=(S.y+(G3?0:30)-cam.y)*k;hud(draw())}}
 if(mode=='title'&&G3&&S){now+=dt;G3.frame(S,view(),now)}
 miniStep(dt);
 if(sheet=='fish'){fish.t+=dt;const m=document.querySelector('#fish b');if(m)m.style.left=fishX()*100+'%'}
 requestAnimationFrame(frame)}
sound();$('bNew').disabled=false;$('bNew').textContent='게임 시작';if(load(SAVE)){$('bCont').hidden=false;$('bNew').textContent='새로 시작'}
try{if(self.THREE)G3=Island3D({canvas:$('gl'),W:()=>W,SEAS,si:sea4,seas:()=>SEAS[sea4()],dark,ship:shipHere,halfW,halfD,inside,inBox,FH,rid:n=>n>0?roomId(n)+1:0,getRoom,CQ,CD,cid:caveId,veins,vein,WALLS:WALL,calm})}catch(e){console.warn('3D를 쓸 수 없어 평면 화면으로 보여 줍니다',e);G3=null}
if(G3){fresh(4242);S.t=.5;S.house=4;$('start').classList.add('live')}else{$('gl').hidden=true;document.querySelector('.how').firstChild.data='화면을 끌어 이동, 오른쪽 버튼으로 행동'}
const boot=d=>{if(d?.s&&restore(d.s)){dawn=d.dawn;play()}requestAnimationFrame(frame)};
const hot=self.claude?.hot;hot?.snapshot?.(()=>mode=='play'?{s:pack(),dawn}:{});
hot?.ready?hot.ready(boot):boot(hot?.data??{});
if(typeof Escape!='undefined')Escape.save=save;
}
