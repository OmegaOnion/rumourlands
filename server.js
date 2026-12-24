// Rumourlands server: runs the monsters, relays players. One process, state in memory.
const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer}=require('ws');
const {G}=require('./shared.js'),{quests}=require('./content.js'),{W,H,TX,TY,TR,zone,MT,PL,hpOf,dmgOf,AFF}=G;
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
const wss=new WebSocketServer({server:srv,maxPayload:4096});
const P=new Map();let nid=1,tier=0,seals=[],fresh=true,ev=[],now=Date.now(),nextDuck=now+120000;
const dgs=new Map(),ports=[];let nextPort=0;const dgOf=x=>x<G.DOFF-1000?null:[...dgs.values()].find(d=>x>=d.m.ox-100&&x<d.m.ox+3000);
const mobs=[],near=(x,y,r,f)=>{let n=0;for(const p of P.values())if(p.n&&Math.hypot(p.x-x,p.y-y)<r&&(!f||f(p)))n++;return n};
const inTown=o=>Math.hypot(o.x-TX,o.y-TY)<TR;
function spawn(m){m.t=MT[m.ti];m.l=m.lv||m.t.l;m.el=!m.t.boss&&!m.t.duck&&R()<.09?1:0;m.af=m.el?Math.floor(R()*AFF.length):0;m.mh=hpOf(m.t,m.l,tier)*(m.el?3.2:1);m.hp=m.mh;m.x=m.hx;m.y=m.hy;m.wx=m.hx;m.wy=m.hy;m.by={};m.cd=0;m.busy=0;m.stun=0;m.slow=0;m.on=0;m.dead=0;m.k=0;m.dash=null;m.sent=''}
MT.forEach((t,ti)=>{if(t.duck||t.boss>1)return;if(t.boss){const m={id:nid++,ti,hx:t.x,hy:t.y};spawn(m);mobs.push(m);return}
 });
// packs, thicker close to Haven, tougher kinds further out
for(let i=0;i<430;i++){let x,y,d,g=0;do{if(i<95){const a=R()*6.28,q=TR+240+Math.sqrt(R())*3700;x=TX+Math.cos(a)*q;y=TY+Math.sin(a)*q}else{x=150+R()*(W-300);y=150+R()*(H-300)}d=Math.hypot(x-TX,y-TY)}while(++g<200&&(d<TR+230||PL.some(p=>Math.hypot(x-p.x,y-p.y)<(p.b?800:330))));
 const z=zone(x,y),base=MT.findIndex(t=>t.z===z&&!t.boss),k=cl(Math.floor(d/2300+R()*1.2-.5),0,2),far=Math.max(0,Math.floor((d-6000)/1700));for(let j=0,n=3+Math.floor(R()*3);j<n;j++){const m={id:nid++,ti:base+(R()<.7?k:Math.max(0,k-1)),hx:cl(x+R()*300-150,60,W-60),hy:cl(y+R()*300-150,60,H-60)};m.lv=Math.max(1,Math.min(MT[m.ti].l+far,1+Math.floor((d-500)/480)));spawn(m);mobs.push(m)}}
const canGo=(m,x,y)=>!m.dg||(m.dg.m.ok(x-16,y)&&m.dg.m.ok(x+16,y));
const los=(dg,a,b)=>{if(!dg)return true;const n=Math.ceil(Math.hypot(a.x-b.x,a.y-b.y)/30);for(let i=1;i<n;i++)if(!dg.m.ok(a.x+(b.x-a.x)*i/n,a.y+(b.y-a.y)*i/n))return false;return true};
const E=o=>ev.push(o),lineEnd=(m,a,d)=>m.dg?(()=>{let x=m.x,y=m.y;for(let i=0;i<d;i+=15){const nx=x+Math.cos(a)*15,ny=y+Math.sin(a)*15;if(!canGo(m,nx,ny))break;x=nx;y=ny}return{x,y}})():({x:cl(m.x+Math.cos(a)*d,40,W-40),y:cl(m.y+Math.sin(a)*d,40,H-40)});
const D=(m,k=1)=>Math.round(dmgOf(m.l,tier)*(m.el?1.35:1)*(m.t.boss?1.25:1)*k);
const tele=(m,o,ms,k=1)=>E({k:'t',by:m.id,ms,d:D(m,k),n:m.t.n,...o});
const shot=(m,a,sp,k=1,r=13)=>E({k:'s',x:Math.round(m.x),y:Math.round(m.y-20),vx:Math.round(Math.cos(a)*sp),vy:Math.round(Math.sin(a)*sp),r,d:D(m,k),n:m.t.n,c:m.t.c});
const r0=o=>{for(const k in o)if(typeof o[k]==='number')o[k]=Math.round(o[k]);return o};
function bossAct(m,g){const t=m.t,rage=m.hp<m.mh*.5,a=Math.atan2(g.y-m.y,g.x-m.x),q=rage?.78:1,list=m.atk||t.atk,act=list[m.k++%list.length];let w=700;
 const all=[...P.values()].filter(p=>p.n&&!p.d&&Math.hypot(p.x-m.x,p.y-m.y)<1000);
 if(act==='slam'){w=950*q;tele(m,r0({s:'c',x:m.x+Math.cos(a)*70,y:m.y+Math.sin(a)*70,r:rage?210:180}),w,1.5)}
 else if(act==='charge'){const e=lineEnd(m,a,620);w=850*q;tele(m,r0({s:'l',x:m.x,y:m.y,x2:e.x,y2:e.y,r:75}),w,1.6);m.dash={...e,at:now+w};w+=350}
 else if(act==='rain'){const n=(rage?5:3);w=1100*q;for(const p of all.slice(0,8)){tele(m,r0({s:'c',x:p.x,y:p.y,r:95}),w,1.2);for(let i=1;i<n;i++)tele(m,r0({s:'c',x:p.x+R()*520-260,y:p.y+R()*520-260,r:85}),w+i*160,1.2)}}
 else if(act==='ring'){const n=rage?22:15,o=R()*6;for(let i=0;i<n;i++)shot(m,o+i/n*6.283,rage?270:220,.9,15);w=500}
 else if(act==='fan'){for(let i=-3;i<=3;i++)shot(m,a+i*.17,340,1,15);w=450;if(rage)for(let i=-2;i<=2;i++)shot(m,a+i*.24,230,1,15)}
 else if(act==='donut'){w=1200*q;tele(m,r0({s:'r',x:m.x,y:m.y,r:430,r2:150}),w,1.6)}
 else if(act==='adds'){if(mobs.filter(o=>o.own===m.id).length<8)for(let i=0;i<(rage?5:3);i++){const b=i*1.5+R(),bx0=m.x+Math.cos(b)*130,by0=m.y+Math.sin(b)*130,okk=canGo(m,bx0,by0),n={id:nid++,dg:m.dg,ti:m.dg?m.dg.adds:t.add,lv:Math.max(1,m.l-2),hx:okk?bx0:m.x,hy:okk?by0:m.y,own:m.id};spawn(n);n.el=0;n.mh=n.hp=Math.round(hpOf(n.t,n.l,tier)*.6);mobs.push(n)}w=400;E({k:'say',id:m.id,s:pick(['Tell the others!','It was you. It was always you.','I heard you were taller.','Ask anyone!'])})}
 m.busy=now+w;m.cd=now+w+(rage?550:1000)}
function step(){now=Date.now();const dt=.1;
 for(const [k,p] of P)if(now-p.t>20000){p.ws.terminate();P.delete(k)}
 if(!P.size){ev=[];return}
 if(seals.length===4&&!mobs.some(m=>m.t.boss===2)&&near(MT[16].x,MT[16].y,330)){const m={id:nid++,ti:16,hx:MT[16].x,hy:MT[16].y};spawn(m);m.cd=now+3000;mobs.push(m);E({k:'msg',s:'The First Rumour has heard you',big:1})}
 if(now>nextDuck){nextDuck=now+170000+R()*90000;const ps=[...P.values()].filter(p=>p.n&&!inTown(p));if(ps.length){const p=pick(ps),a=R()*6.28,m={id:nid++,ti:17,lv:p.l,hx:cl(p.x+Math.cos(a)*420,80,W-80),hy:cl(p.y+Math.sin(a)*420,80,H-80),end:now+45000};spawn(m);mobs.push(m);E({k:'msg',s:'A Golden Duck has been sighted near '+p.n+'!',big:1})}}
 if(now>nextPort){nextPort=now+20000;{const c=ports.filter(p=>p.x<G.DOFF).length;if(c<4){const a=R()*6.28,d=TR+200+(c?R()*5000:R()*500);openPort(TX+Math.cos(a)*d,TY+Math.sin(a)*d,0)}}}
 for(let i=ports.length;i--;)if(now>ports[i].end&&!ports[i].exit){ports.splice(i,1);sendPorts()}
 for(const [s,d] of dgs){if(near(d.m.ox+1344,d.m.oy+1344,2000))d.last=now;else if(now-d.last>25000&&!ports.some(p=>p.slot===s&&!p.exit)){dgs.delete(s);for(let i=mobs.length;i--;)if(mobs[i].dg===d){E({k:'gone',id:mobs[i].id});mobs.splice(i,1)}for(let i=ports.length;i--;)if(ports[i].slot===s)ports.splice(i,1);sendPorts()}}
 for(let i=mobs.length;i--;){const m=mobs[i],t=m.t;
  if(m.dead){if(m.own||m.dg||t.boss>1||t.duck){mobs.splice(i,1);continue}if(now>m.dead)spawn(m);continue}
  if(m.end&&now>m.end){mobs.splice(i,1);E({k:'gone',id:m.id});E({k:'msg',s:'The Golden Duck got away with everything'});continue}
  if((m.z=(m.z||0)-1)>0)continue;if(!m.on&&!m.end&&!near(m.x,m.y,1500)){m.z=6;if(m.hp<m.mh)m.hp=Math.min(m.mh,m.hp+m.mh*.1);continue}
  let g=null,gd=1e9;const ag=t.boss?560:t.duck?500:m.on?760:270;for(const p of P.values()){if(!p.n||p.d||inTown(p))continue;const d=Math.hypot(p.x-m.x,p.y-m.y);if(d<gd&&d<ag&&los(m.dg,p,m)){gd=d;g=p}}
  const hd=Math.hypot(m.x-m.hx,m.y-m.hy);if(!t.duck&&hd>(t.boss?750:900))g=null;
  if(m.own&&!mobs.some(o=>o.id===m.own&&!o.dead)){mobs.splice(i,1);E({k:'gone',id:m.id});continue}
  if(m.dash&&now>=m.dash.at){const d=Math.hypot(m.dash.x-m.x,m.dash.y-m.y),s=Math.min(d,190);if(d<12)m.dash=null;else{m.x+=(m.dash.x-m.x)/d*s;m.y+=(m.dash.y-m.y)/d*s}continue}
  if(now<m.stun&&!t.boss)continue;
  const sp=t.sp*(now<m.slow?.45:1)*dt;
  if(!g){if(m.on&&!t.duck){m.on=0;m.by={}}
   if(t.boss===2&&!near(m.hx,m.hy,1100)&&hd<900){m.idle=(m.idle||now);if(now-m.idle>25000){mobs.splice(i,1);E({k:'gone',id:m.id});continue}}else m.idle=0;
   if(m.hp<m.mh)m.hp=Math.min(m.mh,m.hp+m.mh*.012);
   if(!near(m.x,m.y,1300))continue;
   if(R()<.02){m.wx=m.hx+R()*220-110;m.wy=m.hy+R()*220-110}if(hd>260){m.wx=m.hx;m.wy=m.hy}
   const d=Math.hypot(m.wx-m.x,m.wy-m.y),s=hd>260?sp*1.8:sp*.35;if(d>6){m.x+=(m.wx-m.x)/d*Math.min(s,d);m.y+=(m.wy-m.y)/d*Math.min(s,d);if(m.dg&&!canGo(m,m.x,m.y)){m.x=m.hx;m.y=m.hy}}continue}
  if(!m.on){m.on=1;if(t.boss){const n=Math.max(1,near(m.x,m.y,1300)),f=m.hp/m.mh;m.mh=Math.round(hpOf(t,m.l,tier)*(1+.7*(n-1)));m.hp=m.mh*f;m.cd=now+900;E({k:'aggro',id:m.id})}}
  if(now<m.busy)continue;
  const a=Math.atan2(g.y-m.y,g.x-m.x);let want=t.ai==='ranged'?250:t.ai==='bomb'?300:t.boss?90:44,dir=0;
  if(t.duck){const b=a+Math.PI+Math.sin(now/500+m.id)*.9;m.x=cl(m.x+Math.cos(b)*sp,60,W-60);m.y=cl(m.y+Math.sin(b)*sp,60,H-60);continue}
  if(now>m.cd){
   if(t.boss){bossAct(m,g);continue}
   if(t.ai==='melee'&&gd<95){tele(m,r0({s:'c',x:m.x+Math.cos(a)*42,y:m.y+Math.sin(a)*42,r:m.el?88:66}),600);m.busy=now+700;m.cd=now+1500;continue}
   if(t.ai==='charge'&&gd<300){const e=lineEnd(m,a,360);tele(m,r0({s:'l',x:m.x,y:m.y,x2:e.x,y2:e.y,r:m.el?46:34}),720,1.2);m.dash={...e,at:now+720};m.busy=now+1000;m.cd=now+2900;continue}
   if(t.ai==='ranged'&&gd<430){{const n=(t.sh||1)+(m.el?2:0);for(let i=0;i<n;i++)shot(m,a+(i-(n-1)/2)*.2,t.l>9?350:300)}m.busy=now+250;m.cd=now+1900;continue}
   if(t.ai==='bomb'&&gd<440){tele(m,r0({s:'c',x:g.x,y:g.y,r:m.el?115:85}),1000,1.2);m.busy=now+400;m.cd=now+2500;continue}}
  if(gd>want+12)dir=1;else if((t.ai==='ranged'||t.ai==='bomb')&&gd<want-70)dir=-.7;
  if(dir){let nx=m.x+Math.cos(a)*sp*dir,ny=m.y+Math.sin(a)*sp*dir;if(m.dg){if(!canGo(m,nx,m.y))nx=m.x;if(!canGo(m,nx,ny))ny=m.y;m.x=nx;m.y=ny;continue}const td=Math.hypot(nx-TX,ny-TY);if(td<TR+30){nx=TX+(nx-TX)/td*(TR+30);ny=TY+(ny-TY)/td*(TR+30)}m.x=cl(nx,40,W-40);m.y=cl(ny,40,H-40)}
  for(let j=i-1;j>=0&&j>i-9;j--){const o=mobs[j];if(o.dead||o.t.boss)continue;const dx=m.x-o.x,dy=m.y-o.y,q=Math.hypot(dx,dy);if(q<34&&q>.1){m.x+=dx/q*4;m.y+=dy/q*4}}}
 // send what changed, and everything every two seconds
 full=(full+1)%20;const awake=[];for(const m of mobs){if(m.dead||m.z>0)continue;m.arr=[m.id,m.ti,Math.round(m.x),Math.round(m.y),Math.ceil(m.hp),Math.round(m.mh),m.el|(now<m.stun?2:0)|(now<m.slow?4:0),m.l,m.af];m.str=m.arr.join();awake.push(m)}
 const ps=[];for(const p of P.values())if(p.n)ps.push([p.id,p.s]);
 for(const p of P.values()){if(p.ws.readyState!==1||p.ws.bufferedAmount>200000)continue;const all=full===0||!p.sent;if(all)p.sent=new Map();const ms=[];for(const m of awake){if(Math.abs(m.x-p.x)>1500||Math.abs(m.y-p.y)>1300)continue;if(p.sent.get(m.id)!==m.str){p.sent.set(m.id,m.str);ms.push(m.arr)}}
  p.ws.send(JSON.stringify({k:'w',f:all?1:0,m:ms,p:ps,e:ev.filter(e=>(e.k!=='t'&&e.k!=='s')||(Math.abs(e.x-p.x)<1700&&Math.abs(e.y-p.y)<1500))}))}ev=[];
 for(let i=bags.length;i--;)if(now>bags[i].end){cast({k:'bagx',id:bags[i].id});bags.splice(i,1)}}
function openPort(x,y,lv){let slot=0;while(dgs.has(slot))slot++;if(slot>8)return;const seed=Math.floor(R()*1e9),dist=Math.hypot(x-TX,y-TY),l=lv||cl(Math.round((dist-300)/650),1,12),map=G.gen(seed,slot),d={m:map,last:now+30000,l};dgs.set(slot,d);
 const pool=MT.map((t,i)=>i).filter(i=>!MT[i].boss&&!MT[i].duck&&MT[i].l<=l+3&&MT[i].l>=l-4),kinds=shuffle(pool.length?pool:[0,1,2]).slice(0,4);d.adds=kinds[0];
 for(const s of map.spots)for(let i=0,n=3+Math.floor(R()*3);i<n;i++){const m={id:nid++,dg:d,ti:pick(kinds),lv:l,hx:s.x+(R()-.5)*(s.w-140),hy:s.y+(R()-.5)*(s.h-140)};if(!map.ok(m.hx,m.hy)){m.hx=s.x;m.hy=s.y}spawn(m);mobs.push(m)}
 const b={id:nid++,dg:d,ti:18,lv:l+1,hx:map.boss.x,hy:map.boss.y,atk:map.atk};spawn(b);mobs.push(b);
 const o={x:Math.round(cl(x,80,W-80)),y:Math.round(cl(y,80,H-80)),seed,slot,l,n:map.name,end:now+(lv?90000:240000)};ports.push({id:nid++,...o});ports.push({id:nid++,exit:1,seed,slot,l,n:'Way out',x:Math.round(map.start.x-90),y:Math.round(map.start.y),bx:o.x,by:o.y+60,end:Infinity});sendPorts()}
const castMsg=o=>cast(o);
const sendPorts=()=>cast({k:'pt',l:ports});
let full=0;const cast=(o,not)=>{const s=JSON.stringify(o);for(const p of P.values())if(p.id!==not&&p.ws.readyState===1&&p.ws.bufferedAmount<200000)p.ws.send(s)};
const state=()=>({k:'st',tier,seals});
function hit(p,h){if(!Array.isArray(h))return;const m=mobs.find(m=>m.id===h[0]);if(!m||m.dead||Math.hypot(m.x-p.x,m.y-p.y)>1100)return;const d=cl(num(h[1]),0,1e7);m.hp-=d;m.by[p.id]=(m.by[p.id]||0)+d;if(!m.t.boss)m.on=1;
 if(h[2])m.stun=Math.max(m.stun,now+cl(num(h[2]),0,3000));if(h[3])m.slow=Math.max(m.slow,now+cl(num(h[3]),0,6000));
 if(h[4]&&!m.t.boss){const a=Math.atan2(m.y-p.y,m.x-p.x),k=cl(num(h[4]),0,120);const nx=m.x+Math.cos(a)*k,ny=m.y+Math.sin(a)*k;if(m.dg){if(canGo(m,nx,ny)){m.x=nx;m.y=ny}}else{m.x=cl(nx,40,W-40);m.y=cl(ny,40,H-40)}}
 if(m.hp>0)return;if(!m.dg&&(m.t.boss===1||R()<(m.el?.4:.05)))openPort(m.x+50,m.y+30,m.l);if(m.t.boss===3){const e=ports.find(p=>p.exit&&p.slot===m.dg.m.slot);if(e){ports.push({...e,id:nid++,x:Math.round(m.x),y:Math.round(m.y+40)});sendPorts()}}m.dead=now+(m.t.boss?120000:14000+R()*6000);
 const luck=m.t.boss===2?1:m.t.boss?.35:m.t.duck?.5:m.el?.04:.003;if(R()<luck){const b={id:nid++,x:Math.round(m.x),y:Math.round(m.y),l:m.l+2,end:now+60000};bags.push(b);cast({k:'bag',...b});castMsg({k:'msg',s:'A mythic drop has landed! First one there gets it.',big:1})}
 const e={k:'k',id:m.id,ti:m.ti,x:Math.round(m.x),y:Math.round(m.y),el:m.el,l:m.l,by:Object.keys(m.by).map(Number)};
 if(m.t.boss){const tot=Object.values(m.by).reduce((a,b)=>a+b,0)||1;e.top=Object.entries(m.by).map(([i,d])=>[P.get(+i)?.n||'Someone',Math.round(d/tot*100)]).sort((a,b)=>b[1]-a[1]).slice(0,6)}
 E(e);
 if(m.t.boss===1&&!seals.includes(m.ti)){seals.push(m.ti);cast(state());E({k:'msg',s:seals.length===4?'All four seals broken. The Whispering Gate is open!':'Seal broken: '+seals.length+' of 4',big:1})}
 if(m.t.boss===2){tier++;seals=[];for(const o of mobs)if(o!==m&&!o.dead&&!o.dg)spawn(o);cast(state());E({k:'msg',s:'World tier '+tier+'. Everything is worse and pays better.',big:1})}}
wss.on('connection',ws=>{if(P.size>=30)return ws.close(1013,'full');const p={id:nid++,ws,t:Date.now(),x:TX,y:TY,n:'',s:{},bud:0,bt:0};P.set(p.id,p);
 ws.on('error',()=>{});ws.on('close',()=>{P.delete(p.id);if(p.n)cast({k:'say',id:0,s:p.n+' left'})});
 ws.on('message',b=>{const T=Date.now();if(T-p.bt>1000){p.bt=T;p.bud=0}if(++p.bud>90)return;let o;try{o=JSON.parse(b)}catch{return}if(!o||typeof o!=='object')return;p.t=T;
  if(o.k==='hi'){if(o.v!==3){ws.send(JSON.stringify({k:'msg',s:'New version! Refresh the page to play.',big:1}));return setTimeout(()=>ws.close(),500)}if(fresh){fresh=false;tier=cl(Math.floor(num(o.tier)),0,60);seals=Array.isArray(o.seals)?[...new Set(o.seals)].filter(i=>MT[i]?.boss===1).slice(0,4):[];for(const m of mobs)spawn(m)}ws.send(JSON.stringify({k:'hi',v:3,id:p.id,tier,seals}));ws.send(JSON.stringify({k:'pt',l:ports}));ws.send(JSON.stringify({k:'gr',l:graves}));for(const b of bags)ws.send(JSON.stringify({k:'bag',...b}));p.sent=null;return}
  if(o.k==='s'&&o.s&&typeof o.s==='object'){const s=o.s,nw=!p.n;p.x=cl(num(s.x),0,G.DOFF+60000);p.y=cl(num(s.y),0,H);p.n=String(s.n||'').slice(0,16);p.d=s.d?1:0;p.l=cl(num(s.l,1),1,999);p.s={n:p.n,c:String(s.c).slice(0,8),x:p.x,y:p.y,f:s.f<0?-1:1,h:cl(num(s.h),0,100),l:p.l,a:num(s.a),tx:num(s.tx),ty:num(s.ty),d:p.d,b:num(s.b),r:s.r?1:0,w:num(s.w),g:s.g?1:0,go:s.go?1:0,hc:s.hc?1:0};if(nw&&p.n){cast({k:'say',id:0,s:p.n+' joined'});console.log('join',P.size)}return}
  if(o.k==='h'&&Array.isArray(o.h)){now=T;for(const h of o.h.slice(0,40))hit(p,h);return}
  if(o.k==='c'){cast({k:'say',id:p.id,n:p.n,s:String(o.s).slice(0,140)},p.id);return}
  if(o.k==='take'){const i=bags.findIndex(b=>b.id===o.id);if(i>=0&&Math.hypot(bags[i].x-p.x,bags[i].y-p.y)<220){const b=bags.splice(i,1)[0];cast({k:'bagx',id:b.id});ws.send(JSON.stringify({k:'got',l:b.l}));castMsg({k:'msg',s:p.n+' grabbed the mythic drop. Shrimple as.'})}return}
  if(o.k==='rip'){graves.unshift([p.n,p.l,p.s.c,String(o.s).slice(0,40)]);graves.length=Math.min(graves.length,20);cast({k:'gr',l:graves});cast({k:'say',id:0,s:`${p.n}, level ${p.l}, is gone for good. Cause: ${String(o.s).slice(0,40)}`});return}
  if(o.k==='l'){cast({k:'lore',n:p.n,s:String(o.s).slice(0,320)},p.id);return}
  if(o.k==='f'){cast({k:'f',id:p.id,f:String(o.f).slice(0,8),x:num(o.x),y:num(o.y),r:num(o.r),v:num(o.v),x2:num(o.x2),y2:num(o.y2),to:num(o.to),c:/^#[0-9a-f]{3,8}$/i.test(o.c)?o.c:'#fff'},p.id)}})});
setInterval(step,100);
srv.on('error',e=>{console.log(e.message);process.exit(1)}).listen(PORT,HOST,()=>console.log('Rumourlands is running at http://localhost:'+PORT));
