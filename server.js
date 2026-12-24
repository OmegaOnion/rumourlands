// Rumourlands server: runs the monsters, relays players. One process, state in memory.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const {G}=require('./shared.js'),{quests}=require('./content.js'),{W,H,TX,TY,TR,zone,MT,PL,hpOf,dmgOf,AFF}=G;
const SV=require('./save.js'),boot=Date.now(),mig=new Map(),{rollR,mkItem,mkLeg,upCost,worth}=G;
const PORT=+process.env.PORT||3456,HOST=process.env.HOST||(process.env.PORT?'0.0.0.0':'127.0.0.1');
const cl=(v,a,b)=>Math.max(a,Math.min(b,v)),num=(v,d=0)=>Number.isFinite(+v)?+v:d,R=Math.random,pick=a=>a[Math.floor(R()*a.length)];
const shuffle=a=>{a=a.slice();for(let i=a.length;i-->1;){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const FILES={'/':['index.html','text/html'],'/client.js':['client.js','text/javascript'],'/draw.js':['draw.js','text/javascript'],'/shared.js':['shared.js','text/javascript']};
let given=new Set();const graves=[],bags=[];
function giveQuest(b){const lv=cl(num(b.lv,1),1,999),done=new Set(Array.isArray(b.done)?b.done.slice(-60).map(String):[]);const need=q=>Math.max(0,...q.steps.filter(s=>s.place).map(s=>{const p=PL.find(p=>p.n===s.place);return MT.find(m=>!m.boss&&m.z===zone(p.x,p.y)).l}));
 const ok=quests.filter(q=>!done.has(q.title)&&need(q)<=lv+2);const c=ok.filter(q=>!given.has(q.title));const src=c.length?c:null;if(!src)return null;const r=structuredClone(pick(src));given.add(r.title);
 const pool=shuffle(MT.filter(m=>!m.boss&&!m.duck&&m.l<=Math.max(3,lv+1)&&m.l>=Math.min(8,lv-5)));for(const s of r.steps)if(s.mob==='*')s.mob=(pool.length>1?pool.pop():pool[0]).n;return r}
const srv=http.createServer((q,s)=>{const u=q.url.split('?')[0],f=FILES[u];
 if(q.method==='GET'&&f){s.writeHead(200,{'content-type':f[1]+'; charset=utf-8','cache-control':'no-cache'});return fs.createReadStream(path.join(__dirname,f[0])).pipe(s)}
 if(q.method==='POST'&&u==='/quest'){let b='';q.on('data',d=>{b+=d;if(b.length>6000)q.destroy()});q.on('end',()=>{let r=null;try{r=giveQuest(JSON.parse(b))}catch{}s.writeHead(r?200:404,{'content-type':'application/json'});s.end(JSON.stringify(r||{}))});return}
 s.writeHead(404);s.end()});
const wss=new WebSocketServer({server:srv,maxPayload:120000});
const P=new Map();let nid=1,tier=0,seals=[],ev=[],now=Date.now(),nextDuck=now+120000;
let ixN=0,ixL=null;const byId=new Map(),dgs=new Map(),ports=[];let nextPort=0;const dgOf=x=>x<G.DOFF-1000?null:[...dgs.values()].find(d=>x>=d.m.ox-100&&x<d.m.ox+3700);
const mobs=[],near=(x,y,r,f)=>{let n=0;for(const p of P.values())if(p.n&&Math.hypot(p.x-x,p.y-y)<r&&(!f||f(p)))n++;return n};
const inTown=o=>Math.hypot(o.x-TX,o.y-TY)<TR,inPit=o=>Math.hypot(o.x-G.PIT.x,o.y-G.PIT.y)<G.PIT.r,kd=new Map();
function spawn(m){m.t=MT[m.ti];m.l=m.lv||m.t.l;m.tag='';m.el=!m.t.boss&&!m.t.duck&&R()<(m.dr?.22:.09)?1:0;m.af=m.el?Math.floor(R()*AFF.length):0;m.mh=hpOf(m.t,m.l,tier)*(m.el?3.2:1);m.hp=m.mh;m.x=m.hx;m.y=m.hy;m.wx=m.hx;m.wy=m.hy;m.by={};m.cp=null;m.cd=0;m.busy=0;m.stun=0;m.slow=0;m.on=0;m.dead=0;m.k=0;m.dash=null;m.sent=''}
MT.forEach((t,ti)=>{if(t.duck||t.boss>1)return;if(t.boss){const m={id:nid++,ti,hx:t.x,hy:t.y};spawn(m);mobs.push(m);return}
 });
// packs, thicker close to Haven, tougher kinds further out
for(let i=0;i<430;i++){let x,y,d,g=0;do{if(i<95){const a=R()*6.28,q=TR+240+Math.sqrt(R())*3700;x=TX+Math.cos(a)*q;y=TY+Math.sin(a)*q}else{x=150+R()*(W-300);y=150+R()*(H-300)}d=Math.hypot(x-TX,y-TY)}while(++g<200&&(d<TR+230||Math.hypot(x-G.PIT.x,y-G.PIT.y)<G.PIT.r+420||PL.some(p=>Math.hypot(x-p.x,y-p.y)<(p.b?800:330))||G.DREAD.some(z=>Math.hypot(x-z.x,y-z.y)<z.r+260)));
 const z=zone(x,y),base=MT.findIndex(t=>t.z===z&&!t.boss),k=cl(Math.floor(d/2300+R()*1.2-.5),0,2),far=Math.max(0,Math.floor((d-6000)/1700));for(let j=0,n=3+Math.floor(R()*3);j<n;j++){const m={id:nid++,ti:base+(R()<.7?k:Math.max(0,k-1)),hx:cl(x+R()*300-150,60,W-60),hy:cl(y+R()*300-150,60,H-60)};m.lv=Math.max(1,Math.min(MT[m.ti].l+far,1+Math.floor((d-500)/480)));spawn(m);mobs.push(m)}}
const canGo=(m,x,y)=>!m.dg||(m.dg.m.ok(x-16,y)&&m.dg.m.ok(x+16,y));
const los=(dg,a,b)=>{if(!dg)return true;const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/30);for(let i=1;i<n;i++)if(!dg.m.ok(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true};
// Dread zones
G.DREAD.forEach((z,zi)=>{const kinds=[0,1,2,3,4,5,6,7,8,9,10,11].filter(i=>MT[i].z===zone(z.x,z.y)||i>8);for(let i=0;i<Math.round(z.r/85);i++){const a=i*2.4,q=260+Math.sqrt(i/(z.r/85))*(z.r-380),x=z.x+Math.cos(a)*q,y=z.y+Math.sin(a)*q;for(let j=0,n=4+Math.floor(R()*3);j<n;j++){const m={id:nid++,dr:zi+1,ti:pick(kinds),lv:12,hx:cl(x+R()*300-150,60,W-60),hy:cl(y+R()*300-150,60,H-60)};spawn(m);mobs.push(m)}}
 const b={id:nid++,dr:zi+1,ti:19,lv:14,hx:z.x,hy:z.y};spawn(b);mobs.push(b)});
function dreadScale(m){const z=G.DREAD[m.dr-1];let L=0,n=0,K=z.k;for(const p of P.values())if(p.n&&Math.abs(p.x-m.x)<1700&&Math.abs(p.y-m.y)<1700){n++;L=Math.max(L,p.l);if(m.dr===4)K=Math.max(K,p.s.mk||0)}if(!n)return;L=Math.max(8,L+(m.t.boss?2:0));const tag=L+','+K+','+n;if(tag===m.tag)return;const f=m.hp/m.mh;m.tag=tag;m.l=m.lv=L;m.dk=K;m.hpm=G.mpHp(K);m.mh=Math.round(hpOf(m.t,L,tier)*(m.el?3.2:1)*m.hpm*(m.t.boss?1:1+.35*(n-1)));m.hp=Math.max(1,m.mh*f)}
const E=o=>ev.push(o),lineEnd=(m,a,d)=>m.dg?(()=>{let x=m.x,y=m.y;for(let i=0;i<d;i+=15){const nx=x+Math.cos(a)*15,ny=y+Math.sin(a)*15;if(!canGo(m,nx,ny))break;x=nx;y=ny}return{x,y}})():({x:cl(m.x+Math.cos(a)*d,40,W-40),y:cl(m.y+Math.sin(a)*d,40,H-40)});
const has=(m,a)=>!!m.dg?.mp&&m.dg.mp.aff.includes(a),board=[];
const D=(m,k=1)=>Math.round((m.dg?.mp?G.mpDmg(m.dg.mp.lv)*(m.t.boss?(has(m,'bossy')?1.15:1):(has(m,'beefy')?1.15:1)*(has(m,'rage')&&m.hp<m.mh/3?1.5:1)):1)*(m.dr?G.mpDmg(m.dk||5):1)*dmgOf(m.l,tier)*(m.el?1.35:1)*(m.t.boss?1.25:1)*k);
const tele=(m,o,ms,k=1)=>E({k:'t',by:m.id,ms,d:D(m,k),n:m.t.n,...o});
const shot=(m,a,sp,k=1,r=13)=>E({k:'s',x:Math.round(m.x),y:Math.round(m.y-20),vx:Math.round(Math.cos(a)*sp),vy:Math.round(Math.sin(a)*sp),r,d:D(m,k),n:m.t.n,c:m.t.c});
const r0=o=>{for(const k in o)if(typeof o[k]==='number')o[k]=Math.round(o[k]);return o};
function bossAct(m,g){const t=m.t,rage=m.hp<m.mh*.5,a=Math.atan2(g.y-m.y,g.x-m.x),q=rage?.78:1,list=m.atk||t.atk,act=list[m.k++%list.length];let w=700;
 const all=[...P.values()].filter(p=>p.n&&!p.d&&Math.hypot(p.x-m.x,p.y-m.y)<1000);
 if(act==='slam'){w=950*q;tele(m,r0({s:'c',x:m.x+Math.cos(a)*70,y:m.y+Math.sin(a)*70,r:rage?210:180}),w,1.5)}
 else if(act==='charge'){const e=lineEnd(m,a,620);w=850*q;tele(m,r0({s:'l',x:m.x,y:m.y,x2:e.x,y2:e.y,r:75}),w,1.6);m.dash={...e,at:now+w};w+=350}
 else if(act==='rain'){const n=(rage?5:3);w=1100*q;for(const p of all.slice(0,8)){tele(m,r0({s:'c',x:p.x,y:p.y,r:95}),w,1.2);for(let i=1;i<n;i++)tele(m,r0({s:'c',x:p.x+R()*520-260,y:p.y+R()*520-260,r:85}),w+i*160,1.2)}}
 else if(act==='ring'){const n=(rage?22:15)+(has(m,'bullets')?7:0),o=R()*6;for(let i=0;i<n;i++)shot(m,o+i/n*6.283,rage?270:220,.9,15);w=500}
 else if(act==='fan'){for(let i=-3;i<=3;i++)shot(m,a+i*.17,340,1,15);w=450;if(rage)for(let i=-2;i<=2;i++)shot(m,a+i*.24,230,1,15)}
 else if(act==='cross'){const b=R()*.8;for(let i=0;i<4;i++){for(const [o,ms] of[[0,950],[.785,1750]]){const e=lineEnd(m,b+o+i*1.571,720);tele(m,r0({s:'l',x:m.x,y:m.y,x2:e.x,y2:e.y,r:46}),ms*q,1.3)}}w=1500}
 else if(act==='wave'){for(let i=0;i<4;i++)tele(m,r0(i?{s:'r',x:m.x,y:m.y,r:160+i*140,r2:30+i*140}:{s:'c',x:m.x,y:m.y,r:170}),(800+i*430)*q,1.3);w=1900}
 else if(act==='spiral'){const o=R()*6,n=rage?30:20;for(let i=0;i<n;i++)setTimeout(()=>{if(m.dead||byId.get(m.id)!==m)return;for(let k=0;k<(rage?3:2);k++)shot(m,o+i*.31+k*6.283/(rage?3:2),250,.9,14)},i*95);w=n*95}
 else if(act==='pull'){E({k:'pull',id:m.id,ms:1500});tele(m,r0({s:'c',x:m.x,y:m.y,r:235}),1650,1.6);w=1900}
 else if(act==='checker'){const X=m.dg?m.dg.m.boss.x:m.x,Y=m.dg?m.dg.m.boss.y:m.y;for(let i=-2;i<=2;i++)for(let j=-1;j<=2;j++)tele(m,r0({s:'c',x:X+i*185,y:Y+j*185-90,r:92}),((i+j)&1?1150:2150)*q,1.2);w=2300}
 else if(act==='soak'){const a2=R()*6.28,X=Math.round(m.x+Math.cos(a2)*230),Y=Math.round(m.y+Math.sin(a2)*200),D0=D(m,1.9);E({k:'soak',x:X,y:Y,r:125,ms:3200});setTimeout(()=>{if(m.dead||byId.get(m.id)!==m)return;const ps=[...P.values()].filter(p=>p.n&&!p.d&&Math.hypot(p.x-m.x,p.y-m.y)<1100);if(ps.some(p=>Math.hypot(p.x-X,p.y-Y)<150)){m.stun=0;m.busy=Date.now()+1400;return}for(const p of ps)E({k:'t',by:m.id,ms:650,d:D0,n:m.t.n,s:'c',x:Math.round(p.x),y:Math.round(p.y),r:135})},3250);w=1500}
 else if(act==='donut'){w=1200*q;tele(m,r0({s:'r',x:m.x,y:m.y,r:430,r2:150}),w,1.6)}
 else if(act==='adds'){if(mobs.filter(o=>o.own===m.id).length<8)for(let i=0;i<(rage?5:3);i++){const b=i*1.5+R(),bx0=m.x+Math.cos(b)*130,by0=m.y+Math.sin(b)*130,okk=canGo(m,bx0,by0),n={id:nid++,dg:m.dg,ti:m.dg?m.dg.adds:t.add,lv:Math.max(1,m.l-2),hx:okk?bx0:m.x,hy:okk?by0:m.y,own:m.id};spawn(n);n.el=0;n.mh=n.hp=Math.round(hpOf(n.t,n.l,tier)*.6);mobs.push(n)}w=400;E({k:'say',id:m.id,s:pick(['Tell the others!','It was you. It was always you.','I heard you were taller.','Ask anyone!'])})}
 m.busy=now+w;m.cd=now+w+(rage?550:1000)*(m.t.boss===5?.5:1)}
function step(){now=Date.now();const dt=.1;
 for(const p of P.values())if(p.dirty&&now-(p.tokT||0)>3000)token(p);
 for(const [k,p] of P)if(now-p.t>20000){p.ws.terminate();P.delete(k)}
 if(!P.size){ev=[];return}
 if(seals.length===4&&!mobs.some(m=>m.t.boss===2)&&near(MT[16].x,MT[16].y,330)){const m={id:nid++,ti:16,hx:MT[16].x,hy:MT[16].y};spawn(m);m.cd=now+3000;mobs.push(m);E({k:'msg',s:'The First Rumour has heard you',big:1})}
 if(now>nextDuck){nextDuck=now+170000+R()*90000;const ps=[...P.values()].filter(p=>p.n&&!inTown(p));if(ps.length){const p=pick(ps),a=R()*6.28,m={id:nid++,ti:17,lv:p.l,hx:cl(p.x+Math.cos(a)*420,80,W-80),hy:cl(p.y+Math.sin(a)*420,80,H-80),end:now+45000};spawn(m);mobs.push(m);E({k:'msg',s:'A Golden Duck has been sighted near '+p.n+'!',big:1})}}
 if(now>nextPort){nextPort=now+20000;{const c=ports.filter(p=>p.x<G.DOFF&&!p.mp).length;if(c<4){const a=R()*6.28,d=TR+200+(c?R()*5000:R()*500);openPort(TX+Math.cos(a)*d,TY+Math.sin(a)*d,0)}}}
 for(let i=ports.length;i--;)if(now>ports[i].end&&!ports[i].exit){ports.splice(i,1);sendPorts()}
 if(mobs.length!==ixN||mobs[mobs.length-1]!==ixL||full===0){ixN=mobs.length;ixL=mobs[ixN-1];byId.clear();for(const d of dgs.values())d.live=[];for(const m of mobs){byId.set(m.id,m);if(m.dg)m.dg.live.push(m)}}
 for(const [s,d] of dgs){if(d.mp)mpStep(d);if(near(d.m.ox+1792,d.m.oy+1792,2700))d.last=now;else if(now-d.last>(d.mp&&d.mp.st==='run'?8000:25000)&&!ports.some(p=>p.slot===s&&!p.exit)){if(d.mp?.st==='run'){const w=P.get(d.mp.owner);if(w?.acc){w.acc.mk=Math.max(2,Math.min(w.acc.mk,d.mp.lv)-1);w.dirty=1;tell(w,{k:'mpfail',lv:d.mp.lv,mk:w.acc.mk})}}dgs.delete(s);for(let i=mobs.length;i--;)if(mobs[i].dg===d){E({k:'gone',id:mobs[i].id});mobs.splice(i,1)}for(let i=ports.length;i--;)if(ports[i].slot===s)ports.splice(i,1);sendPorts()}}
 for(const d of dgs.values())if(now>(d.trT||0)){d.trT=now+2600;for(const q of d.m.traps)if(near(q.x,q.y,480,p=>!p.d))for(let i=0;i<2;i++)E({k:'t',by:0,ms:1250,n:'the plumbing',s:'c',x:Math.round(q.x+R()*340-170),y:Math.round(q.y+R()*300-150),r:78,d:Math.round(dmgOf(d.l,tier)*(d.mp?G.mpDmg(d.mp.lv):1)*.8)})}
 for(let i=mobs.length;i--;){const m=mobs[i],t=m.t;
  if(m.dead){if(m.own||m.dg||t.boss===2||t.boss===3||t.duck){mobs.splice(i,1);continue}if(now>m.dead)spawn(m);continue}
  if(m.end&&now>m.end){mobs.splice(i,1);E({k:'gone',id:m.id});E({k:'msg',s:'The Golden Duck got away with everything'});continue}
  if(m.dg?.mp&&m.dg.mp.st!=='run'&&m.dg.mp.st!=='done')continue;
  if((m.z=(m.z||0)-1)>0)continue;if(!m.on&&!m.end&&!near(m.x,m.y,1500)){m.z=9+(m.id%3);if(m.hp<m.mh)m.hp=Math.min(m.mh,m.hp+m.mh*.1);continue}
  if(m.dr&&!m.on)dreadScale(m);
  let g=null,gd=1e9;const ag=t.boss?560:t.duck?500:m.on?760:m.dr?400:270;for(const p of P.values()){if(!p.n||p.d||inTown(p)||inPit(p))continue;const d=Math.hypot(p.x-m.x,p.y-m.y);if(d<gd&&d<ag&&los(m.dg,p,m)){gd=d;g=p}}
  const hd=Math.hypot(m.x-m.hx,m.y-m.hy);if(!t.duck&&hd>(t.boss?750:900))g=null;
  if(m.own&&(byId.get(m.own)?.dead??true)){mobs.splice(i,1);E({k:'gone',id:m.id});continue}
  if(m.dash&&now>=m.dash.at){const d=Math.hypot(m.dash.x-m.x,m.dash.y-m.y),s=Math.min(d,190);if(d<12)m.dash=null;else{m.x+=(m.dash.x-m.x)/d*s;m.y+=(m.dash.y-m.y)/d*s}continue}
  if(now<m.stun&&!t.boss)continue;
  const sp=t.sp*(now<m.slow?.45:1)*dt;
  if(!g){if(m.on&&!t.duck){m.on=0;m.by={}}
   if(t.boss===2&&!near(m.hx,m.hy,1100)&&hd<900){m.idle=(m.idle||now);if(now-m.idle>25000){mobs.splice(i,1);E({k:'gone',id:m.id});continue}}else m.idle=0;
   if(m.hp<m.mh)m.hp=Math.min(m.mh,m.hp+m.mh*.012);
   if(!near(m.x,m.y,1300))continue;
   if(R()<.02){m.wx=m.hx+R()*220-110;m.wy=m.hy+R()*220-110}if(hd>260){m.wx=m.hx;m.wy=m.hy}
   const d=Math.hypot(m.wx-m.x,m.wy-m.y),s=hd>260?sp*1.8:sp*.35;if(d>6){m.x+=(m.wx-m.x)/d*Math.min(s,d);m.y+=(m.wy-m.y)/d*Math.min(s,d);if(m.dg&&!canGo(m,m.x,m.y)){m.x=m.hx;m.y=m.hy}}continue}
  if(!m.on){m.on=1;if(t.boss){const n=Math.max(1,near(m.x,m.y,1300)),f=m.hp/m.mh;m.mh=Math.round(hpOf(t,m.l,tier)*(m.hpm||1)*(1+.7*(n-1)));m.hp=m.mh*f;m.cd=now+900;E({k:'aggro',id:m.id})}}
  if(now<m.busy)continue;
  const a=Math.atan2(g.y-m.y,g.x-m.x);let want=t.ai==='ranged'?250:t.ai==='bomb'?300:t.boss?90:44,dir=0;
  if(t.duck){const b=a+Math.PI+Math.sin(now/500+m.id)*.9;m.x=cl(m.x+Math.cos(b)*sp,60,W-60);m.y=cl(m.y+Math.sin(b)*sp,60,H-60);continue}
  if(now>m.cd){
   if(t.boss){bossAct(m,g);continue}
   if(t.ai==='melee'&&gd<95){tele(m,r0({s:'c',x:m.x+Math.cos(a)*42,y:m.y+Math.sin(a)*42,r:m.el?88:66}),600);m.busy=now+700;m.cd=now+1500;continue}
   if(t.ai==='charge'&&gd<300){const e=lineEnd(m,a,360);tele(m,r0({s:'l',x:m.x,y:m.y,x2:e.x,y2:e.y,r:m.el?46:34}),720,1.2);m.dash={...e,at:now+720};m.busy=now+1000;m.cd=now+2900;continue}
   if(t.ai==='ranged'&&gd<430){{const n=(t.sh||1)+(m.el?2:0)+(has(m,'bullets')?2:0);for(let i=0;i<n;i++)shot(m,a+(i-(n-1)/2)*.2,t.l>9?350:300)}m.busy=now+250;m.cd=now+1900;continue}
   if(t.ai==='bomb'&&gd<440){tele(m,r0({s:'c',x:g.x,y:g.y,r:m.el?115:85}),1000,1.2);m.busy=now+400;m.cd=now+2500;continue}}
  if(gd>want+12)dir=1;else if((t.ai==='ranged'||t.ai==='bomb')&&gd<want-70)dir=-.7;
  if(dir){let nx=m.x+Math.cos(a)*sp*dir,ny=m.y+Math.sin(a)*sp*dir;if(m.dg){if(!canGo(m,nx,m.y))nx=m.x;if(!canGo(m,nx,ny))ny=m.y;m.x=nx;m.y=ny}else{const td=Math.hypot(nx-TX,ny-TY);if(td<TR+30){nx=TX+(nx-TX)/td*(TR+30);ny=TY+(ny-TY)/td*(TR+30)}m.x=cl(nx,40,W-40);m.y=cl(ny,40,H-40)}}
  // keep monsters from standing inside each other
  if(!t.boss)for(let j=m.dg?0:Math.max(0,i-8),A=m.dg?m.dg.live:mobs,J=m.dg?A.length:Math.min(A.length,i+9);j<J;j++){const o=A[j];if(o===m||o.dead||o.dg!==m.dg)continue;let dx=m.x-o.x,dy=m.y-o.y,q=Math.hypot(dx,dy);const gap=o.t.boss?85:52;if(q>=gap)continue;if(q<1){const b=(m.id*2.4)%6.28;dx=Math.cos(b);dy=Math.sin(b);q=1}const f=Math.min(9,(gap-q)*.5),nx=m.x+dx/q*f,ny=m.y+dy/q*f;if(canGo(m,nx,ny)){m.x=nx;m.y=ny}}}
 // send what changed, and everything every two seconds
 full=(full+1)%20;const awake=[];for(const m of mobs){if(m.dead||m.z>0)continue;m.arr=[m.id,m.ti,Math.round(m.x),Math.round(m.y),Math.ceil(m.hp),Math.round(m.mh),m.el|(now<m.stun?2:0)|(now<m.slow?4:0)|(has(m,'rage')&&!m.t.boss&&m.hp<m.mh/3?8:0)|(m.dr?16:0),m.l,m.af];m.str=m.arr.join();awake.push(m)}
 const ps=[];for(const p of P.values())if(p.n)ps.push([p.id,p.s]);
 for(const p of P.values()){if(p.ws.readyState!==1||p.ws.bufferedAmount>200000)continue;const all=full===0||!p.sent;if(all)p.sent=new Map();const ms=[];for(const m of awake){if(Math.abs(m.x-p.x)>1500||Math.abs(m.y-p.y)>1300)continue;if(p.sent.get(m.id)!==m.str){p.sent.set(m.id,m.str);ms.push(m.arr)}}
  p.ws.send(JSON.stringify({k:'w',f:all?1:0,m:ms,p:ps,e:ev.filter(e=>(e.k!=='t'&&e.k!=='s')||(Math.abs(e.x-p.x)<1700&&Math.abs(e.y-p.y)<1500))}))}ev=[];
 for(let i=bags.length;i--;)if(now>bags[i].end){cast({k:'bagx',id:bags[i].id});bags.splice(i,1)}}
const KEYSPOT=[[-60,290],[-80,155],[-105,20],[40,-10],[135,85]];
const freeSpot=(x,y)=>{for(let i=0;i<24;i++){const a=i*2.4,r=i?110+i*14:0,X=x+Math.cos(a)*r,Y=y+Math.sin(a)*r;if(!ports.some(p=>!p.exit&&Math.hypot(p.x-X,p.y-Y)<190))return[X,Y]}return[x,y]};
const closeDg=s=>{const d=dgs.get(s);dgs.delete(s);for(let i=mobs.length;i--;)if(mobs[i].dg===d){E({k:'gone',id:mobs[i].id});mobs.splice(i,1)}for(let i=ports.length;i--;)if(ports[i].slot===s)ports.splice(i,1)};
function openPort(x,y,lv,key){if(!key)[x,y]=freeSpot(x,y);let slot=0;while(dgs.has(slot))slot++;if(slot>(key?12:8))return null;const seed=Math.floor(R()*1e9),dist=Math.hypot(x-TX,y-TY),l=lv||cl(Math.round((dist-300)/650),1,12),pl=Math.min(l,12),map=G.gen(seed,slot),d={m:map,last:now+30000,l};dgs.set(slot,d);
 const pool=MT.map((t,i)=>i).filter(i=>!MT[i].boss&&!MT[i].duck&&MT[i].l<=pl+(key?1:3)&&MT[i].l>=pl-4),kinds=shuffle(pool.length?pool:[0,1,2]).slice(0,4);d.adds=kinds[0];
 for(const s of map.spots)for(let i=0,n=3+Math.floor(R()*3);i<n;i++){const m={id:nid++,dg:d,ti:pick(kinds),lv:l,hx:s.x,hy:s.y};for(let t=0;t<40;t++){const X=s.x+(R()-.5)*(s.w-110),Y=s.y+(R()-.5)*(s.h-110);if(map.ok(X-20,Y)&&map.ok(X+20,Y)&&(t>30||!mobs.some(o=>o.dg===d&&Math.hypot(o.hx-X,o.hy-Y)<62))){m.hx=X;m.hy=Y;break}}spawn(m);if(i===0&&s===map.spots[seed%map.spots.length]&&!m.el){m.el=1;m.af=nid%AFF.length;m.mh=m.hp=Math.round(m.mh*3.2)}mobs.push(m)}
 const b={id:nid++,dg:d,ti:18,lv:l+1,hx:map.boss.x,hy:map.boss.y,atk:map.atk};spawn(b);mobs.push(b);
 if(key){const aff=G.affixes(key.lv,Math.floor(now/864e5)),tr=mobs.filter(m=>m.dg===d&&m!==b);d.mp={lv:key.lv,owner:key.id,aid:key.aid,own:key.n,aff,st:'wait',need:Math.ceil(tr.length*.85),k:0,boss:0,deaths:0,dmg:new Map(),limit:(55+map.rooms.length*12)*1000,slot,seen:new Map(),goose:0,sent:0};const s=G.mpHp(key.lv);for(const m of tr){m.hpm=s*(aff.includes('beefy')?1.25:1);m.mh=m.hp=Math.round(m.mh*m.hpm)}b.hpm=s*(aff.includes('bossy')?1.35:1);b.mh=b.hp=Math.round(b.mh*b.hpm)}
 const o={x:Math.round(cl(x,80,W-80)),y:Math.round(cl(y,80,H-80)),seed,slot,l,n:(key?'+'+key.lv+' ':'')+map.name,end:now+(key?120000:lv?90000:240000),...(key?{mp:key.lv}:{})};ports.push({id:nid++,...o});ports.push({id:nid++,exit:1,seed,slot,l,n:'Way out',x:Math.round(map.start.x-90),y:Math.round(map.start.y),bx:o.x,by:o.y+60,end:9e15});sendPorts();return d}
// ---------- Mythic Plus ----------
const inDg=(p,d)=>p.n&&p.x>d.m.ox-100&&p.x<d.m.ox+3700,mpSay=(d,o)=>{const s=JSON.stringify(o);for(const p of P.values())if(inDg(p,d)&&p.ws.readyState===1)p.ws.send(s)};
// The Cursed Bell: after a timed key, stake two worn items on one more boss.
const BOOT=boot.toString(36),turboChance=lv=>Math.min(.8,.3+lv*.01);
function stakeLost(p,quiet){const a=p.acc,k=a?.stake;if(!k)return;a.stake=null;a.dead=[...(a.dead||[]),...k.g].slice(-60);if(p.H)for(const s in p.H.eq)if(k.g.includes(p.H.eq[s].g))delete p.H.eq[s];restat(p);token(p);tell(p,{k:'lost',g:k.g,n:k.n});if(!quiet)cast({k:'msg',s:`${p.n} rang the Cursed Bell and lost ${k.n.join(' and ')}`})}
function ring(p,d,T){const q=d.mp,t=q.turbo,no=s=>tell(p,{k:'msg',s,big:1});if(!t||t.st==='fight'||t.st==='over'||t.who.has(p.acc.id)||Math.hypot(p.x-t.x,p.y-t.y)>260||p.d)return;const eq=['w','a','b','c'].map(s=>p.H.eq[s]);if(eq.some(i=>!i||!i.g||i.r<3||i.l<d.l*.5))return no('The bell only takes good gear. Wear four Epic or better items near this level.');
 const g=shuffle(eq).slice(0,2);p.acc.stake={b:BOOT,g:g.map(i=>i.g),n:g.map(i=>i.n)};t.who.set(p.acc.id,p.id);token(p);if(t.st==='offer'){t.st='count';t.go=T+15000}mpSay(d,{k:'msg',s:`${p.n} rang the Cursed Bell`,big:1});q.dirty=1}
function turboStep(d,ps){const q=d.mp,t=q.turbo;if(!t||t.st==='offer'||t.st==='over')return;const here=id=>{const p=P.get(id);return p&&inDg(p,d)?p:null};
 if(t.st==='count'&&now>=t.go){t.st='fight';t.end=now+180000;const m={id:nid++,dg:d,ti:20,lv:d.l+2,hx:d.m.boss.x,hy:d.m.boss.y};spawn(m);m.hpm=G.mpHp(q.lv)*3.5;m.mh=m.hp=Math.round(m.mh*m.hpm);m.cd=now+1800;mobs.push(m);t.id=m.id;mpSay(d,{k:'msg',s:'The Overclocked One is awake',big:1});q.dirty=1}
 for(const [a,id] of [...t.who])if(!here(id)){if(!t.gone)t.gone={};t.gone[a]=t.gone[a]||now;if(now-t.gone[a]>2500){t.who.delete(a);const p=P.get(id);if(p)stakeLost(p)}}else if(t.gone)delete t.gone[a];
 if(t.st!=='fight')return;const who=[...t.who.values()].map(here).filter(Boolean);
 if(t.dead){t.st='over';q.dirty=1;for(const p of who){const a=p.acc,c=p.cls,il=d.l+Math.round(q.lv*.7)+tier*6+3,i=[];a.stake=null;a.sp=(a.sp||0)+1;a.sets=a.sets||{};const have=a.sets[c]||[];if(R()<turboChance(q.lv)||a.sp>=4){a.sp=0;const miss=['w','a','b','c'].filter(s=>!have.includes(s)),s=pick(miss.length&&R()<.85?miss:['w','a','b','c']);a.sets[c]=[...new Set([...have,s])];i.push(SV.sign(G.mkSet(c,il,s),c))}else{const e=mkLeg(il,a.legs);a.legs=[...new Set([...a.legs,e.fx])];i.push(SV.sign(e,c))}
   i.push(SV.sign(mkItem(il,5),c));const g=Math.round((300+90*d.l)*(1+q.lv*.35));gain(p,G.need(hero(p).lv)*.5,600*Math.pow(1.13,q.lv),g);tell(p,{k:'turbo',lv:q.lv,l:d.l,i,g,pr:PR(hero(p)),gold:a.gold});token(p)}cast({k:'msg',s:`${who.map(p=>p.n).join(', ')} beat the Overclocked One on a +${q.lv}`,big:1});return}
 if(!who.some(p=>!p.d)||now>t.end){t.st='over';q.dirty=1;for(const p of who)stakeLost(p);for(let i=mobs.length;i--;)if(mobs[i].dg===d){E({k:'gone',id:mobs[i].id});mobs.splice(i,1)}}}
function mpStep(d){const q=d.mp,ps=[...P.values()].filter(p=>inDg(p,d));
 if(q.st==='wait'&&ps.length){q.st='count';q.go=now+10000}
 if(q.st==='count'&&now>=q.go){q.st='run';q.start=q.t0=now;q.size=Math.max(1,ps.length);for(const m of mobs)if(m.dg===d&&!m.t.boss){m.hpm*=1+.5*(q.size-1);m.mh=m.hp=Math.round(m.mh*(1+.5*(q.size-1)))}}
 if(q.st==='run'){for(const p of ps){const w=q.seen.get(p.id);if(p.d&&!w){q.deaths++;q.start-=5000}q.seen.set(p.id,p.d);(q.names=q.names||new Set()).add(p.n)}
  if(q.aff.includes('geese')&&now>q.goose){q.goose=now+4200;for(const p of ps)if(!p.d)E({k:'t',by:0,ms:1300,d:Math.round(dmgOf(d.l,tier)*G.mpDmg(q.lv)*1.1),n:'a falling goose',s:'c',x:Math.round(p.x),y:Math.round(p.y),r:85,g:1})}
  if(q.k>=q.need&&q.boss)mpEnd(d,now-q.start)}
 turboStep(d,ps);
 if(now-q.sent>900||q.dirty){q.sent=now;q.dirty=0;mpSay(d,{k:'mp',slot:q.slot,lv:q.lv,aff:q.aff,st:q.st,go:q.go?q.go-now:0,t:q.st==='done'?q.ms:q.start?now-q.start:0,limit:q.limit,f:Math.min(100,Math.floor(q.k/q.need*100)),boss:q.boss,deaths:q.deaths,tb:q.turbo?{st:q.turbo.st,x:q.turbo.x,y:q.turbo.y,n:q.turbo.who.size,left:q.turbo.st==='count'?q.turbo.go-now:q.turbo.st==='fight'?q.turbo.end-now:0,ch:Math.round(turboChance(q.lv)*100)}:undefined,el:q.st==='done'?q.el:q.t0?now-q.t0:0,dm:[...q.dmg.values()].sort((a,b)=>b.t-a.t).slice(0,8).map(e=>[e.n,e.c,Math.round(e.t),Math.round(e.b)])})}}
function mpEnd(d,ms){for(let i=ports.length;i--;)if(ports[i].slot===d.m.slot&&!ports[i].exit)ports.splice(i,1);sendPorts();const q=d.mp,left=1-ms/q.limit;q.st='done';if(left>=0&&q.lv>=5)q.turbo={st:'offer',x:Math.round(d.m.boss.x),y:Math.round(d.m.boss.y-160),who:new Map()};q.ms=ms;q.el=now-q.t0;const up=left>=.4?3:left>=.2?2:left>=0?1:0,names=[...(q.names||[])].slice(0,8);for(const p of [...P.values()].filter(p=>inDg(p,d)&&p.H)){const a=p.acc;if(up){a.mk=Math.max(a.mk,Math.min(200,q.lv+up));if(!a.best||q.lv>a.best.lv||q.lv===a.best.lv&&ms<a.best.ms)a.best={lv:q.lv,ms,names}}else if(p.id===q.owner)a.mk=Math.max(2,Math.min(a.mk,q.lv)-1);const loot=chestFor(p,q,d.l,up);tell(p,{k:'mpend',lv:q.lv,l:d.l,up,ms,limit:q.limit,names,owner:q.owner,loot,pr:PR(hero(p)),gold:a.gold,a:{mk:a.mk,best:a.best,legs:a.legs}});token(p)}cast({k:'msg',s:`${names.join(', ')} ${up?'timed':'finished, out of time,'} a +${q.lv} in ${Math.floor(ms/60000)}:${String(Math.floor(ms/1000)%60).padStart(2,'0')}`});if(up)addRun({lv:q.lv,ms,names})}
function addRun(r){if(!r||!Number.isInteger(r.lv)||r.lv<2||r.lv>200||!Array.isArray(r.names)||!r.names.length)return;const e={lv:r.lv,ms:cl(num(r.ms),0,36e5),names:r.names.slice(0,8).map(n=>String(n).slice(0,16)).sort()};if(board.some(b=>b.lv===e.lv&&b.ms===e.ms))return;board.push(e);board.sort((a,b)=>b.lv-a.lv||a.ms-b.ms);board.length=Math.min(board.length,10);cast({k:'bd',l:board})}
const castMsg=o=>cast(o);
const sendPorts=()=>cast({k:'pt',l:ports});
let full=0;const cast=(o,not)=>{const s=JSON.stringify(o);for(const p of P.values())if(p.id!==not&&p.ws.readyState===1&&p.ws.bufferedAmount<200000)p.ws.send(s)};
const state=()=>({k:'st',tier,seals});
// ---------- accounts: this side owns levels, gold and items ----------
const hero=p=>p.acc&&p.cls?p.acc.ch[p.cls]:null,PR=h=>[h.lv,h.xp,h.al,h.ap,h.pr||0],tell=(p,o)=>{if(p.ws.readyState===1)p.ws.send(JSON.stringify(o))},pub=a=>({gold:a.gold,ren:a.ren,mk:a.mk,best:a.best,sets:a.sets,cw:a.cw,legs:a.legs,ch:a.ch});
const token=p=>{p.dirty=0;p.tokT=Date.now();p.acc.tier=tier;p.acc.seals=seals;tell(p,{k:'tok',t:SV.pack(p.acc)})};
function restat(p){const h=hero(p);if(!h||!p.H)return;p.l=h.lv;Object.assign(p.H,{lv:h.lv,al:h.al,pr:h.pr||0});const q=G.stats(p.H,p.cls,p.acc.ren),F=q.F;p.F=F;p.LX=q.LX;p.SB=q.SB;p.cap=q.atkv*(1.7+(F.cdmg||0))*(1+(F.aspd||0)+(F.cdr||0))*(1+(F.area||0)*.3)}
function gain(p,xp,ap,gold){const h=hero(p);if(!h)return;const l=h.lv,a=h.al;h.xp+=Math.round(xp*(h.hc?1.5:1)*(1+.25*(h.pr||0)));while(h.xp>=G.need(h.lv)){h.xp-=G.need(h.lv);h.lv++}h.ap+=ap;let n=0;while(h.ap>=G.apNeed(h.al)&&n++<500){h.ap-=G.apNeed(h.al);h.al++}h.ap=Math.round(h.ap);p.acc.gold+=Math.max(0,Math.round(gold||0));p.dirty=1;if(h.lv!==l||h.al!==a)restat(p)}
function reward(p,m){const h=hero(p);if(!h||!p.H)return;const t=m.t,dk=m.dr?m.dk||5:0,kq=m.dg?.mp?m.dg.mp.lv:dk,L=(p.F.luck||0)+(h.hc?.35:0)+dk*.08,dl=m.l+tier*6+Math.round(dk*.5),d=[],put=i=>d.push({i:SV.sign(i,p.cls)}),g=Math.round((2+m.l*1.6)*(1+R())*(t.boss?14:t.duck?30:m.el?4:1)*(1+(p.F.gold||0))*(1+tier*.6));d.push({g});
 if(t.boss){for(let i=0;i<(t.boss===2?5:3);i++)put(mkItem(dl+1,rollR(L+1.5,t.boss===3?1:2)))}else if(t.duck)put(mkItem(dl,rollR(3,2)));else if(m.el)put(mkItem(dl,rollR(L+.6,1)));else if(R()<(dk?.2:.13)*(1+Math.min(L,2)))put(mkItem(dl,rollR(L)));if(p.LX==='dupe'&&!t.duck)for(const e of d.filter(e=>e.i))put(mkItem(dl,rollR(L,Math.min(3,e.i.r))));
 gain(p,(8+5*m.l)*(t.boss===2?30:t.boss?16:t.duck?6:m.el?4:1)*(1+.6*tier)*(h.lv>m.l+6?.35:1)*Math.pow(1.06,dk),(m.l+4)*(t.boss===2?60:t.boss?20:t.duck?8:m.el?4:1)*(1+.6*tier)*Math.pow(1.1,kq),g);p.kills=(p.kills||0)+1;
 tell(p,{k:'loot',x:Math.round(m.x),y:Math.round(m.y),d,pr:PR(h),gold:p.acc.gold})}
function chestFor(p,q,l,up){const h=hero(p),il=l+Math.round(q.lv*.7)+tier*6,L=1.2+q.lv*.25+(p.F.luck||0),i=[],a=p.acc;for(let k=0,n=G.chestN(q.lv,up);k<n;k++)i.push(SV.sign(mkItem(il,up&&q.lv>=10&&k===0&&R()<.1+q.lv*.005?5:rollR(L,q.lv>=7?3:2)),p.cls));a.pity+=up?1:0;if(R()<G.legCh(q.lv,up)||a.pity>=6){const e=mkLeg(il+2,a.legs);a.legs=[...new Set([...a.legs,e.fx])];i.push(SV.sign(e,p.cls));a.pity=0}
 const g=Math.round((120+40*l)*(1+q.lv*.35)*(1+(p.F.gold||0)));gain(p,G.need(h.lv)*(up?.5:.25),400*Math.pow(1.13,q.lv)*(up?1:.4),g);return{i,g}}
function account(p,o){if(p.acc)return;let a=o.tok?SV.unpack(o.tok):null,extra={};
 if(o.tok&&!a)console.log('bad token from',p.ip);
 if(!a&&!o.tok&&o.old&&typeof o.old==='object'&&Date.now()<SV.LEGACY_END){const m=mig.get(p.ip)||{n:0,no:0};if(m.n<4&&!m.no){m.n++;const nm=String(o.old.name||'').slice(0,16),q=SV.audit(o.old);const kill=/shin/i.test(nm)&&q.bad.length?SV.CLS.filter(c=>q.hb[c]||c==='gay'):[];const all=[...q.vault,...Object.values(q.chars).flatMap(h=>[...h.bag,...Object.values(h.eq)])];
   console.log('AUDIT',nm,JSON.stringify({heroes:Object.fromEntries(Object.entries(q.a.ch).map(([c,h])=>[c,[h.lv,h.al]])),gold:q.a.gold,ren:q.a.ren,mk:q.a.mk,items:all.length,topItem:Math.max(0,...all.map(i=>i.l)),mythic:all.filter(i=>i.r===5).length,avgRoll:+(all.reduce((s,i)=>s+SV.quality(i),0)/(all.length||1)).toFixed(2),fakes:q.bad.length,killed:kill}));for(const b of q.bad.slice(0,12))console.log('  FAKE',nm,b);
   for(const c of kill){delete q.a.ch[c];delete q.chars[c]}if(kill.length)m.no=1;mig.set(p.ip,m);a=q.a;extra={vault:q.vault,chars:q.chars,...(kill.length?{msg:'Edited items found. That hero is dead.'}:q.bad.length?{msg:q.bad.length+' edited item'+(q.bad.length>1?'s':'')+' removed'}:{})}}}
 if(!a){a=SV.fresh();if(o.old)extra={vault:[],chars:{},msg:'Old saves cannot be loaded any more'}}p.acc=a;if(!a.legs)a.legs=[];let lost=null;if(a.stake){if(a.stake.b===BOOT){a.dead=[...(a.dead||[]),...a.stake.g].slice(-60);lost={k:'lost',g:a.stake.g,n:a.stake.n}}a.stake=null}
 if(Date.now()-boot<180000&&((a.tier||0)>tier||(a.tier||0)===tier&&a.seals.length>seals.length)){tier=cl(Math.floor(num(a.tier)),0,60);seals=[...new Set(a.seals)].filter(i=>MT[i]?.boss===1).slice(0,4);for(const m of mobs)if(!m.dg&&!m.on)spawn(m);cast(state())}
 if(a.best)addRun(a.best);a.tier=tier;a.seals=seals;tell(p,{k:'acc',tok:SV.pack(a),a:pub(a),...extra});if(lost)tell(p,lost)}
function setHero(p,o){const a=p.acc,c=String(o.c);if(!a||!SV.CLS.includes(c))return;if(!a.ch[c]?.lv)a.ch[c]={pr:0,pt:0,...(a.ch[c]||{}),lv:1,xp:0,al:0,ap:0,hc:o.hc?1:0};const h=a.ch[c],eq={},bad=[];let lg=0;for(const s of['w','a','b','c']){const i=o.eq?.[s];if(!i)continue;if(SV.okItem(i,a)&&i.s===s&&!(i.fx&&lg++))eq[s]=i;else bad.push(s)}
 const nums=q=>{const r={};for(const k in q||{}){const v=q[k];if(Number.isInteger(v)&&v>0&&v<1e5&&/^[a-z]+\d?$/.test(k))r[k]=v}return r};let sk=nums(o.sk),en=nums(o.en);if([...Object.values(sk),...Object.values(en)].reduce((x,y)=>x+y,0)>h.lv){sk={};en={}}
 if(p.cls!==c)p.dirty=1;p.cls=c;p.H={eq,sk,en};restat(p);if(bad.length){console.log('refused items',p.n,JSON.stringify(bad.map(s=>o.eq[s].n)).slice(0,200));tell(p,{k:'bad',s:bad})}tell(p,{k:'pr',pr:PR(h),gold:a.gold})}
function deal(p,o,T){const a=p.acc,h=hero(p);if(!h)return;if(a.stake&&/sell|buy|pres/.test(o.k))return;const back=x=>tell(p,{pr:PR(h),gold:a.gold,...x});switch(o.k){
 case'sell':for(const i of(Array.isArray(o.i)?o.i:[]).slice(0,40))if(SV.okItem(i,a)){if(i.g)SV.sold.add(i.g);a.gold+=i.g?worth(i):0}p.dirty=1;return back({k:'pr'});
 case'buy':{if(!inTown(p))return;const w=o.w,i=o.i;let c=w==='pot'?15+9*h.lv:w==='box'?50+30*h.lv+tier*200:0;if(w==='up'){if(!SV.okItem(i,a)||i.u>=10)return;c=upCost(i)}if(!c||a.gold<c)return back({k:'bought',w,no:'Not enough gold'});a.gold-=c;const r={k:'bought',w,gold:a.gold};if(w==='box')r.i=SV.sign(mkItem(h.lv+tier*6,rollR(.7+(p.F.luck||0))),p.cls);if(w==='up'){r.old=i.g||'';r.i={s:i.s,r:i.r,l:i.l,n:i.n,p:i.p,m:i.m,u:i.u+1,c:i.c||p.cls,t:i.t||SV.sec(),...(i.fx?{fx:i.fx}:{})};SV.resign(r.i)}tell(p,r);return token(p)}
 case'quest':{const wait=Math.ceil(((p.qT||0)+40000-T)/1000);if(wait>0)return tell(p,{k:'quest',wait});p.qT=T;const q=quests.find(q=>q.title===o.t),ci=cl(Math.floor(num(o.c)),0,3),nm=q?.choices[ci]?.reward||["Gossip's Edge",'Hush Blade'][ci&1],i=SV.sign(mkItem(h.lv+1+tier*6,Math.max(2,rollR(.8+(p.F.luck||0))),'w',nm),p.cls),g=Math.round(25+18*h.lv);gain(p,G.need(h.lv)*.45,0,g);back({k:'quest',i,g});return token(p)}
 case'claw':if(a.cw)return;a.cw=1;tell(p,{k:'item',i:SV.sign(mkItem(h.lv,4,'c',"Clawrence's Unsent Letter"),p.cls)});gain(p,G.need(h.lv)*.5,0,0);return back({k:'pr'});
 case'disc':{const i=PL.findIndex(q=>q.n===o.n);if(i<0||a.d.includes(i)||Math.hypot(PL[i].x-p.x,PL[i].y-p.y)>500)return;a.d.push(i);gain(p,20+G.need(h.lv)*.06,0,0);return back({k:'pr'})}
 case'die':a.gold=Math.round(a.gold*.95);p.dirty=1;return;
 case'pres':{if(h.lv<100||!inTown(p))return;const t=SV.sec();Object.assign(h,{lv:1,xp:0,al:0,ap:0,pr:(h.pr||0)+1,pt:t});a.pv=t;p.H={eq:{},sk:{},en:{}};restat(p);back({k:'pres'});cast({k:'msg',s:`${p.n} has prestiged. That is ${h.pr} time${h.pr>1?'s':''} now.`,big:1});return token(p)}}}
function hit(p,h){if(!Array.isArray(h))return;const m=byId.get(h[0]);if(!m||m.dead||(m.dg?.mp&&m.dg.mp.st!=='run'&&m.dg.mp.st!=='done')||Math.hypot(m.x-p.x,m.y-p.y)>1100)return;let d=cl(num(h[1]),0,1e15);if(!p.H)return;{// no hero can hit harder than its real level and gear allow
 const C=p.cap,b=m.cp||(m.cp={}),q=b[p.id]||(b[p.id]=[now,0]),was=d;q[1]=Math.max(0,q[1]-(now-q[0])/1000*C*70);q[0]=now;d=Math.min(d,C*30,Math.max(0,C*130-q[1]));q[1]+=d;if(was>d*1.02&&was>1){p.clip=(p.clip||0)+1;if(p.clip===200)console.log('damage capped for',p.n)}}if(m.dg?.mp?.st==='run'){const w=m.dg.mp.dmg,e=w.get(p.id)||{n:p.n,c:p.s.c,t:0,b:0},x=Math.min(d,Math.max(0,m.hp));e.t+=x;if(m.t.boss)e.b+=x;w.set(p.id,e)}m.hp-=d;m.by[p.id]=(m.by[p.id]||0)+d;if(!m.t.boss)m.on=1;
 if(h[2])m.stun=Math.max(m.stun,now+cl(num(h[2]),0,3000));if(h[3])m.slow=Math.max(m.slow,now+cl(num(h[3]),0,6000));
 if(h[4]&&!m.t.boss){const a=Math.atan2(m.y-p.y,m.x-p.x),k=cl(num(h[4]),0,120);const nx=m.x+Math.cos(a)*k,ny=m.y+Math.sin(a)*k;if(m.dg){if(canGo(m,nx,ny)){m.x=nx;m.y=ny}}else{m.x=cl(nx,40,W-40);m.y=cl(ny,40,H-40)}}
 if(m.hp>0)return;const mq=m.dg?.mp;if(mq&&mq.st==='run'){mq.dirty=1;if(m.t.boss)mq.boss=1;else if(!m.own){mq.k++;if(mq.aff.includes('boom'))tele(m,r0({s:'c',x:m.x,y:m.y,r:88}),1100,.9);if(mq.aff.includes('therapy'))for(const o of mobs)if(o.dg===m.dg&&!o.dead&&o!==m&&!o.t.boss&&Math.hypot(o.x-m.x,o.y-m.y)<320)o.hp=Math.min(o.mh,o.hp+o.mh*.2)}}
 if(!m.dg&&(m.t.boss===1||R()<(m.el?.4:.05)))openPort(m.x+50,m.y+30,m.l);if(m.t.boss===5&&mq?.turbo)mq.turbo.dead=1;if(m.t.boss===3){const e=ports.find(p=>p.exit&&p.slot===m.dg.m.slot);if(e){ports.push({...e,id:nid++,x:Math.round(m.x),y:Math.round(m.y+40)});sendPorts()}}m.dead=now+(m.t.boss===4?240000:m.t.boss?120000:14000+R()*6000);
 const luck=m.t.boss===2?1:m.t.boss===4?.6:m.t.boss?.35:m.t.duck?.5:m.el?.04:.003;if(R()<luck){const b={id:nid++,x:Math.round(m.x),y:Math.round(m.y),l:m.l+2,end:now+60000};bags.push(b);cast({k:'bag',...b});castMsg({k:'msg',s:'A mythic drop has landed! First one there gets it.',big:1})}
 const e={k:'k',id:m.id,ti:m.ti,x:Math.round(m.x),y:Math.round(m.y),el:m.el,l:m.l,dk:m.dr?m.dk||5:0,by:Object.keys(m.by).map(Number)};
 if(m.t.boss){const tot=Object.values(m.by).reduce((a,b)=>a+b,0)||1;e.top=Object.entries(m.by).map(([i,d])=>[P.get(+i)?.n||'Someone',Math.round(d/tot*100)]).sort((a,b)=>b[1]-a[1]).slice(0,6)}
 E(e);for(const q of P.values())if(q.H){const near=Math.hypot(q.x-m.x,q.y-m.y);if(near<1600&&m.by[q.id]||near<650&&!q.d)reward(q,m)}
 if(m.t.boss===1&&!seals.includes(m.ti)){seals.push(m.ti);cast(state());E({k:'msg',s:seals.length===4?'All four seals broken. The Whispering Gate is open!':'Seal broken: '+seals.length+' of 4',big:1})}
 if(m.t.boss===2){tier++;seals=[];for(const o of mobs)if(o!==m&&!o.dead&&!o.dg)spawn(o);cast(state());E({k:'msg',s:'World tier '+tier+'. Everything is worse and pays better.',big:1})}}
wss.on('connection',(ws,rq)=>{if(P.size>=30)return ws.close(1013,'full');const p={id:nid++,ws,t:Date.now(),x:TX,y:TY,n:'',s:{},bud:0,bt:0,ip:String(rq.headers['x-forwarded-for']||rq.socket.remoteAddress||'').split(',')[0].trim()};P.set(p.id,p);
 ws.on('error',()=>{});ws.on('close',()=>{P.delete(p.id);if(p.n)cast({k:'say',id:0,s:p.n+' left'})});
 ws.on('message',b=>{const T=Date.now();if(T-p.bt>1000){p.bt=T;p.bud=0}if(++p.bud>90)return;let o;try{o=JSON.parse(b)}catch{return}if(!o||typeof o!=='object')return;p.t=T;
  if(o.k==='hi'){if(o.v>=3&&o.v<11)return ws.send(JSON.stringify({k:'hi',v:11,id:0,tier,seals}));if(o.v!==11){ws.send(JSON.stringify({k:'msg',s:'New version! Refresh the page to play.',big:1}));return setTimeout(()=>ws.close(),500)}ws.send(JSON.stringify({k:'hi',v:11,id:p.id,tier,seals}));ws.send(JSON.stringify({k:'pt',l:ports}));ws.send(JSON.stringify({k:'gr',l:graves}));ws.send(JSON.stringify({k:'bd',l:board}));for(const b of bags)ws.send(JSON.stringify({k:'bag',...b}));p.sent=null;return}
  if(o.k==='acc')return account(p,o);if(o.k==='hero'){now=T;return setHero(p,o)}if(['sell','buy','quest','claw','disc','die','pres'].includes(o.k))return deal(p,o,T);
  if(!p.H)return;
  if(o.k==='s'&&o.s&&typeof o.s==='object'){const s=o.s,nw=!p.n;p.x=cl(num(s.x),0,G.DOFF+60000);p.y=cl(num(s.y),0,H);p.n=String(s.n||'').slice(0,16);p.d=s.d?1:0;p.l=hero(p).lv;p.s={n:p.n,c:p.cls,pr:hero(p).pr||0,x:p.x,y:p.y,f:s.f<0?-1:1,h:cl(num(s.h),0,100),l:p.l,a:num(s.a),tx:num(s.tx),ty:num(s.ty),d:p.d,b:num(s.b),r:s.r?1:0,w:num(s.w),g:s.g?1:0,go:s.go?1:0,pv:s.pv?1:0,mk:p.acc.mk,lg:cl(Math.floor(num(s.lg)),0,20),st:p.SB?1:0,k:Array.isArray(s.k)&&s.k.length===8?s.k.map(v=>cl(Math.floor(num(v)),0,15)):undefined,hc:hero(p).hc};if(nw&&p.n){cast({k:'say',id:0,s:p.n+' joined'});console.log('join',P.size)}return}
  if(o.k==='h'&&Array.isArray(o.h)){now=T;for(const h of o.h.slice(0,40))hit(p,h);return}
  if(o.k==='c'){cast({k:'say',id:p.id,n:p.n,s:String(o.s).slice(0,140)},p.id);return}
  if(o.k==='v'){const q=P.get(num(o.to));if(!q||q===p||!q.n||q.d||p.d||p.x>G.DOFF-1000||q.x>G.DOFF-1000||inTown(p)||inTown(q)||Math.hypot(p.x-q.x,p.y-q.y)>900||!((p.s.pv&&q.s.pv)||(inPit(p)&&inPit(q))))return;q.lh=p.id;q.lt=T;q.ws.send(JSON.stringify({k:'v',id:p.id,n:p.n,m:cl(num(o.m),0,14),l:p.l,g:cl(num(o.g,1),.75,1.4),sl:cl(num(o.sl),0,1500)}));return}
  if(o.k==='pk'){const q=P.get(p.lh);if(!q||T-(p.lt||0)>12000)return;p.lh=0;const g=Math.floor(p.acc.gold*.1),a=kd.get(q.n)||[0,0],b=kd.get(p.n)||[0,0];a[0]++;b[1]++;kd.set(q.n,a);kd.set(p.n,b);q.st=(q.st||0)+1;const s=p.st||0;p.st=0;p.acc.gold-=g;if(q.acc)q.acc.gold+=g;p.dirty=q.dirty=1;tell(q,{k:'pkw',n:p.n,g,st:q.st,gold:q.acc?.gold});cast({k:'msg',s:`${q.n} killed ${p.n}${q.st>2?' ('+q.st+' in a row)':''}${s>2?', ending a streak of '+s:''}`});cast({k:'kd',l:[...kd].map(([n,v])=>[n,...v]).sort((x,y)=>y[1]-x[1]||x[2]-y[2]).slice(0,12)});return}
  if(o.k==='key'){now=T;const lv=cl(Math.floor(num(o.lv,2)),2,p.acc.mk);if(!p.n||!inTown(p))return;for(const [s,d] of [...dgs])if(d.mp?.owner===p.id&&d.mp.st!=='done'){if(d.mp.st!=='wait'||[...P.values()].some(q=>inDg(q,d)))return ws.send(JSON.stringify({k:'msg',s:'Your last key is still being played',big:1}));closeDg(s)}const sp=KEYSPOT.find(([a,b])=>!ports.some(q=>q.mp&&!q.exit&&Math.hypot(q.x-TX-a,q.y-TY-b)<60));if(!sp){sendPorts();return ws.send(JSON.stringify({k:'msg',s:'Five key portals are already open. Wait for one to close.',big:1}))}const d=openPort(TX+sp[0],TY+sp[1],Math.max(3,p.l),{lv,id:p.id,aid:p.acc.id,n:p.n});if(!d)return ws.send(JSON.stringify({k:'msg',s:'Too many dungeons are open. Try again in a minute.',big:1}));cast({k:'msg',s:`${p.n} opened a +${lv}: ${d.m.name}`,big:1});return}
  if(o.k==='stake'){now=T;const d=[...dgs.values()].find(d=>d.mp?.turbo&&inDg(p,d));if(d&&!p.acc.stake)ring(p,d,T);return}
  if(o.k==='quit'){now=T;const d=[...dgs.values()].find(d=>d.mp&&d.mp.st!=='done'&&inDg(p,d));if(!d)return;const q=d.mp;if(q.aid!==p.acc.id)return tell(p,{k:'msg',s:`Only ${q.own} can abandon this key. Press T to leave on your own.`,big:1});
   const run=q.st==='run';if(run){p.acc.mk=Math.max(2,Math.min(p.acc.mk,q.lv)-1);token(p);tell(p,{k:'mpfail',lv:q.lv,mk:p.acc.mk})}mpSay(d,{k:'mpquit',s:`${p.n} abandoned the +${q.lv}`+(run?`. Their key drops to +${p.acc.mk}`:'')});closeDg(d.m.slot);sendPorts();return}
  if(o.k==='take'){const i=bags.findIndex(b=>b.id===o.id);if(i>=0&&Math.hypot(bags[i].x-p.x,bags[i].y-p.y)<220){const b=bags.splice(i,1)[0];cast({k:'bagx',id:b.id});tell(p,{k:'got',i:SV.sign(mkItem(b.l,5),p.cls)});p.dirty=1;castMsg({k:'msg',s:p.n+' grabbed the mythic drop. Shrimple as.'})}return}
  if(o.k==='rip'){const h=hero(p);if(!h.hc)return;p.acc.ren+=Math.floor(h.lv/2)+1;graves.unshift([p.n,p.l,p.s.c,String(o.s).slice(0,40)]);graves.length=Math.min(graves.length,20);cast({k:'gr',l:graves});cast({k:'say',id:0,s:`${p.n}, level ${p.l}, is gone for good. Cause: ${String(o.s).slice(0,40)}`});p.acc.ch[p.cls]={pr:h.pr||0,pt:h.pt||0};p.H=null;p.cls='';p.n='';token(p);return}
  if(o.k==='l'){cast({k:'lore',n:p.n,s:String(o.s).slice(0,320)},p.id);return}
  if(o.k==='f'){if(o.f==='rev'&&P.get(num(o.to))?.s?.hc)return;cast({k:'f',id:p.id,f:String(o.f).slice(0,8),x:num(o.x),y:num(o.y),r:num(o.r),v:num(o.v),x2:num(o.x2),y2:num(o.y2),to:num(o.to),c:/^#[0-9a-f]{3,8}$/i.test(o.c)?o.c:'#fff'},p.id)}})});
setInterval(step,100);
srv.on('error',e=>{console.log(e.message);process.exit(1)}).listen(PORT,HOST,()=>console.log('Rumourlands is running at http://localhost:'+PORT));
