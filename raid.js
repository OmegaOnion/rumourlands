// The Second Inquiry at Elderbough. One room, one Accountant, and three jobs that a group has to do together.
module.exports=x=>{const{G,E,P,mobs,dgs,ports,spawn,tell,token,sendPorts,cast,inDg,nid,tele,shot}=x,{MT,TX,TY}=G,R=Math.random,pick=a=>a[Math.floor(R()*a.length)],H=Math.hypot,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const BOSS=MT.findIndex(t=>t.n==='The Accountant'),CLERK=MT.findIndex(t=>t.n==='Junior Clerk');
// PER = health for each player, in units; one ordinary player does about 6,000 units a second flat out.
// EV evens out the ten classes, from measured damage at three different levels.
const PER=x.per||2100,UNIT=x.unit||1000,LIMIT=540000,GAP=9500,REV=3,NEED=3;
const EV={knight:1.5,mage:1.25,cleric:.9,edge:.9,gay:1.2,plague:1.2,ranger:.65,dad:.75,necro:1,gamble:.8};
let best=null,now=0;
const better=(a,b)=>!b||a.p<b.p||a.p===b.p&&a.p===0&&a.ms<b.ms;
function note(b){if(!b||!Number.isInteger(b.p)||b.p<0||b.p>100||!Array.isArray(b.names)||!b.names.length)return;const e={p:b.p,ms:cl(+b.ms||0,0,LIMIT+6e4),names:b.names.slice(0,8).map(n=>String(n).slice(0,16))};if(better(e,best)){best=e;cast({k:'rb',b:best})}}
const say=(d,o)=>{const s=JSON.stringify(o);for(const p of P.values())if(inDg(p,d)&&p.ws.readyState===1)p.ws.send(s)};
const boss=d=>mobs.find(m=>m.id===d.rd.id),drop=(d,f)=>{for(let i=mobs.length;i--;)if(mobs[i].dg===d&&f(mobs[i])){E({k:'gone',id:mobs[i].id});mobs.splice(i,1)}};
function reset(d){drop(d,()=>1);const m={id:nid(),dg:d,ti:BOSS,lv:50,hx:d.m.boss.x,hy:d.m.boss.y};spawn(m);m.mh=m.hp=1000;m.on=1;mobs.push(m);d.rd={st:'lobby',id:m.id,rev:REV,ph:1,go:0,sent:0,dmg:new Map(),who:new Set(),deaths:0,seen:new Map(),books:null,audit:null,oil:null,sched:[],nx:0,k:0,prac:0,t0:0,wipe:0}}
function enter(p){now=Date.now();let d=[...dgs.values()].find(d=>d.rd);if(d&&(d.rd.st==='fight'||d.rd.st==='wiped'))return tell(p,{k:'msg',s:'They are mid-inquiry in there. The door opens again when they win or fall.',big:1});
 if(!d){let slot=0;while(dgs.has(slot))slot++;const seed=-2e9-Math.floor(R()*1e8),map=G.gen(seed,slot);d={m:map,last:now+30000,l:50,nt:1,adds:CLERK};dgs.set(slot,d);reset(d);ports.push({id:nid(),exit:1,seed,slot,l:50,n:'Way out',x:map.exit.x,y:map.exit.y,bx:TX,by:TY-250,end:9e15});sendPorts()}
 d.last=now+15000;tell(p,{k:'warp',seed:d.m.seed,slot:d.m.slot,l:50,raid:1})}
const all=d=>[...P.values()].filter(p=>p.n&&inDg(p,d)),hurt=(p,f,n)=>tell(p,{k:'rhit',p:f,n});
function start(d){const r=d.rd,m=boss(d),ps=all(d);r.st='fight';r.t0=now;r.n=ps.length;r.prac=ps.length<NEED?1:0;r.who=new Set(ps.map(p=>p.id));r.names=ps.map(p=>p.n);m.mh=m.hp=Math.round(PER*UNIT*Math.max(NEED,ps.length));m.cd=now+2500;m.busy=0;m.on=1;m.fs=now;r.nx=now+9000;r.go=0;say(d,{k:'rup'});E({k:'say',id:m.id,s:'Nine hundred spoons. Let us begin.'})}
// ---- balance the books: everyone has a number, and both pages must add up to the same ----
function deal(d,al,ms){const r=d.rd,hi=r.ph>2?6:5,neg=r.ph>2;let nums={},base=[0,0];if(al.length===1){const v=1+Math.floor(R()*5);nums[al[0].id]=v;base=R()<.5?[v,0]:[0,v]}else for(let t=0;t<9000;t++){let s=0,l=0;nums={};for(const p of al){let v=1+Math.floor(R()*hi);if(neg&&R()<.34)v=-Math.min(v,4);nums[p.id]=v;const q=R()<.5;if(q)l++;s+=q?v:-v}if(s===0&&l&&l<al.length&&Object.values(nums).some(v=>v>0))break}
 r.books={end:now+ms,ms,nums,base}}
const side=(d,p)=>p.x<d.m.cx-64?0:p.x>d.m.cx+64?1:-1;
function booksStep(d,al,m){const r=d.rd,b=r.books;if(!b)return;const ids=Object.keys(b.nums);if(ids.length!==al.length||al.some(p=>b.nums[p.id]===undefined)){const left=b.end-now;deal(d,al,Math.max(7000,left));say(d,{k:'rmsg',s:'Recount! New numbers',c:'#ffcf4a'});return}
 if(now<b.end)return;const t=[...b.base];let un=0;for(const p of al){const s=side(d,p);if(s<0)un++;else t[s]+=b.nums[p.id]}r.books=null;if(!un&&t[0]===t[1]){win(d,al,'The books balance');E({k:'say',id:m.id,s:pick(['Hm. Correct.','It adds up. How annoying.','I shall check that again later.'])})}else{say(d,{k:'rmsg',s:un?'Somebody was not on a page':`IN ${t[0]}, OUT ${t[1]}. The books do not balance`,c:'#ff6b5a',bad:1});for(const p of al)hurt(p,.8,'an accounting error');E({k:'say',id:m.id,s:'That is FRAUD.'})}}
const win=(d,al,s)=>{say(d,{k:'rmsg',s,c:'#8dff8d',ok:1});for(const p of al)tell(p,{k:'rheal',p:.2})};
// ---- the audit: one player is buried until two friends sign for them ----
function audit(d,al,m){const r=d.rd,c=al.filter(p=>p.id!==r.oil?.who&&p.id!==r.last),v=pick(c.length?c:al);r.last=v.id;const o=al.length-1,n=o<1?0:Math.min(2,Math.max(1,o-(r.oil&&o>1?1:0))),C=d.m,vx=cl(v.x,C.x0+200,C.x1-200),y=cl(v.y+20,C.y0+90,C.y1-60);r.audit={id:v.id,n:v.n,end:now+9000,ms:9000,f:0,sp:n===2?[[Math.round(vx-150),y],[Math.round(vx+150),y]]:n===1?[[Math.round(vx+(vx>C.cx?-150:150)),y]]:[],hold:[]};E({k:'say',id:m.id,s:pick([`${v.n}. A word about your expenses.`,`I have some questions for ${v.n}.`,`${v.n}, sign here. And here. And here.`])})}
function auditStep(d,al){const r=d.rd,a=r.audit;if(!a)return;const v=P.get(a.id);if(!v||v.d||!al.includes(v)){r.audit=null;return}
 a.hold=a.sp.map(([X,Y])=>al.some(p=>p!==v&&H(p.x-X,(p.y-Y)*1.15)<62)?1:0);const on=a.sp.length?a.hold.every(Boolean)&&new Set(a.sp.map(([X,Y])=>al.filter(p=>p!==v).sort((p,q)=>H(p.x-X,p.y-Y)-H(q.x-X,q.y-Y))[0]?.id)).size===a.sp.length:now>a.end-4000;a.f=cl(a.f+(on?.075:-.02),0,1);
 if(a.f>=1){r.audit=null;return win(d,al,a.n+' has been signed out')}
 if(now>a.end){r.audit=null;say(d,{k:'rmsg',s:a.n+' was filed away',c:'#ff6b5a',bad:1});for(const p of al)hurt(p,p===v?1.6:.35,'paperwork')}}
// ---- lamp oil: one real bucket of water, two that are not, and a burning root ----
function oil(d,al,m){const r=d.rd,C=d.m,W=C.x1-C.x0,HH=C.y1-C.y0,left=R()<.5,fx=left?C.x0+110:C.x1-110,fy=C.y0+(R()<.5?170:HH-150),k=[1,0,0].sort(()=>R()-.5),ys=[.2,.5,.8].map(f=>Math.round(C.y0+90+f*(HH-190)));r.oil={x:Math.round(fx),y:Math.round(fy),end:now+21000,ms:21000,who:0,b:-1,bk:k.map((w,i)=>({w,x:Math.round(left?C.x1-120-i%2*70:C.x0+120+i%2*70),y:ys[i],hx:0,hy:0}))};for(const b of r.oil.bk){b.hx=b.x;b.hy=b.y}
 const n=cl(al.length,2,6);for(let i=0;i<n;i++){const f=.35+.4*i/(n-1||1),o={id:nid(),dg:d,ti:CLERK,lv:1,hx:Math.round(r.oil.x+(C.cx+(left?W*.3:-W*.3)-r.oil.x)*f),hy:Math.round(C.y0+130+R()*(HH-240)),own:m.id};spawn(o);o.el=0;o.mh=o.hp=Math.round(UNIT*8);mobs.push(o)}
 E({k:'say',id:m.id,s:'Do help yourselves to the fire buckets.'})}
const back=o=>{if(o.b>=0){const b=o.bk[o.b];b.x=b.hx;b.y=b.hy}o.who=0;o.b=-1};
function oilStep(d,al){const r=d.rd,o=r.oil;if(!o)return;const c=P.get(o.who);if(o.who&&(!c||c.d||!al.includes(c))){back(o)}
 else if(c){const b=o.bk[o.b];b.x=Math.round(c.x);b.y=Math.round(c.y);if(mobs.some(m=>m.dg===d&&m.ti===CLERK&&!m.dead&&H(m.x-c.x,m.y-c.y)<46)&&now>(o.safe||0)){back(o);hurt(c,.12,'a Junior Clerk');say(d,{k:'rmsg',s:c.n+' spilled it! Back to the buckets',c:'#ffb443',bad:1})}
  else if(H(c.x-o.x,c.y-o.y)<110){if(b.w){r.oil=null;drop(d,m=>m.ti===CLERK);say(d,{k:'rsplash',x:o.x,y:o.y});return win(d,al,'The root is out')}back(o);say(d,{k:'rboom',x:o.x,y:o.y});say(d,{k:'rmsg',s:'That was LAMP OIL',c:'#ff6b5a',bad:1});for(const p of al)hurt(p,.55,'lamp oil')}}
 if(r.oil&&now>o.end){r.oil=null;drop(d,m=>m.ti===CLERK);say(d,{k:'rboom',x:o.x,y:o.y,big:1});say(d,{k:'rmsg',s:'The root burned through',c:'#ff6b5a',bad:1});for(const p of al)hurt(p,.8,'Elderbough, again')}}
const START={books:(d,al)=>deal(d,al,d.rd.ph>1?11000:13000),audit,oil};
const LINES=['','','Your receipts do not match your faces.','The first inquiry lasted four minutes. I was timing it.','YEAR END. Everything is due.'];
function kill(m){const d=m.dg,r=d.rd;m.dead=now+999999;if(m.ti===CLERK){E({k:'k',id:m.id,ti:m.ti,x:Math.round(m.x),y:Math.round(m.y),el:0,l:1,dk:0,by:[]});return}
 r.st='won';r.ms=now-r.t0;r.books=r.audit=r.oil=null;r.sched=[];r.end=now+60000;const tot=[...r.dmg.values()].reduce((a,e)=>a+e.b,0)||1;E({k:'k',id:m.id,ti:m.ti,x:Math.round(m.x),y:Math.round(m.y),el:0,l:m.l,dk:0,by:[],top:[...r.dmg.values()].map(e=>[e.n,Math.round(e.b/tot*100)]).sort((a,b)=>b[1]-a[1]).slice(0,6)});
 const ps=all(d).filter(p=>r.who.has(p.id)&&p.acc),b={p:0,ms:r.ms,names:r.names};for(const p of ps){if(!r.prac){const a=p.acc,c=r.deaths?1:2,nw=c>(a.rc||0);a.rc=Math.max(a.rc||0,c);if(nw)a.rt=c;if(better(b,a.rb))a.rb=b;token(p);tell(p,{k:'rwin',rc:a.rc,rt:a.rt,nw,c,ms:r.ms})}else tell(p,{k:'rwin',prac:1,ms:r.ms})}
 say(d,{k:'rup'});if(!r.prac){note(b);cast({k:'msg',s:`${r.names.join(', ')} closed the Second Inquiry${r.deaths?'':' without losing anyone'}. The Accountant is out of office.`,big:1})}}
function step(d,t){now=t;const r=d.rd,ps=all(d),al=ps.filter(p=>!p.d),m=boss(d);if(!m&&r.st!=='won')return reset(d);
 if(r.st==='lobby'&&r.go){if(!ps.length)r.go=0;else if(now>=r.go)start(d)}
 if(r.st==='won'&&now>r.end){reset(d);return}
 if(r.st==='wiped'&&now>r.end){say(d,{k:'rup',home:1});reset(d);return}
 if(r.st==='fight'){for(const p of ps){if(p.d&&!r.seen.get(p.id))r.deaths++;r.seen.set(p.id,p.d)}
  if(!al.length){r.wipe=r.wipe||now;if(now-r.wipe>1200||!ps.length){const pc=cl(Math.ceil(m.hp/m.mh*100),1,100);r.st='wiped';r.end=now+(ps.length?4500:0);r.books=r.audit=r.oil=null;r.sched=[];if(!r.prac&&ps.length){const b={p:pc,ms:now-r.t0,names:r.names};for(const p of ps)if(p.acc&&better(b,p.acc.rb)){p.acc.rb=b;token(p)}note(b)}say(d,{k:'rmsg',s:`The inquiry is closed. ${pc}% left`,c:'#ff8a7a',bad:1})}}
  else{r.wipe=0;const f=m.hp/m.mh,ph=f>.75?1:f>.5?2:f>.25?3:4;if(ph>r.ph){r.ph=ph;E({k:'say',id:m.id,s:LINES[ph]});say(d,{k:'rmsg',s:['','','He has started auditing people','He has set fire to the building','Year End: everything at once'][ph],c:'#ffcf4a'});r.nx=Math.min(r.nx,now+2500);r.k=0}
   booksStep(d,al,m);auditStep(d,al);oilStep(d,al);
   for(const s of [...r.sched])if(now>=s.at){r.sched.splice(r.sched.indexOf(s),1);if(!r[s.w])START[s.w](d,al,m)}
   const busy=r.books||r.audit||r.oil||r.sched.length;if(busy)r.idle=0;else if(!r.idle){r.idle=1;r.nx=Math.max(r.nx,now+GAP)}
   if(!busy&&now>=r.nx){r.nx=0;const k=r.k++;if(r.ph===4){if(k%2)r.sched=[{at:now,w:'audit'},{at:now+2500,w:'books'}];else r.sched=[{at:now,w:'oil'},{at:now+5000,w:'audit'},{at:now+9000,w:'books'}]}else r.sched=[{at:now,w:[['books'],['audit','books'],['oil','books','audit']][r.ph-1][k%[1,2,3][r.ph-1]]}]}
   if(now-r.t0>LIMIT&&now>(r.late||0)){if(!r.late)say(d,{k:'rmsg',s:'Close of business',c:'#ff6b5a',bad:1});r.late=now+3000;for(const p of al)hurt(p,.55,'the close of business')}}}
 if(now-r.sent>180){r.sent=now;const L=o=>o&&{...o,left:o.end-now};say(d,{k:'rd',slot:d.m.slot,st:r.st,go:r.go?r.go-now:0,hp:m?+(m.hp/m.mh).toFixed(4):0,ph:r.ph,rev:r.rev,prac:r.prac,n:ps.length,t:r.st==='fight'?now-r.t0:r.ms||0,limit:LIMIT,books:L(r.books),audit:L(r.audit),oil:L(r.oil),dm:[...r.dmg.values()].sort((a,b)=>b.t-a.t).slice(0,8).map(e=>[e.n,e.c,Math.round(e.t),Math.round(e.b),Math.round(e.h||0)])})}}
// ---- his ordinary attacks. Every one is a red marker or something you can see coming ----
function act(m,g,t){now=t;const d=m.dg,r=d.rd,C=d.m,al=all(d).filter(p=>!p.d&&p.id!==r.audit?.id),busy=r.books||r.audit||r.oil,ph=r.ph,a=Math.atan2(g.y-m.y,g.x-m.x),L=busy?['stamp','receipts']:[['stamp','receipts','columns','spoons'],['columns','stamp','ruler','receipts','spoons'],['shred','columns','spoons','deadline','ruler','stamp'],['columns','deadline','shred','ruler','spoons','stamp']][ph-1],k=L[m.k++%L.length],live=f=>()=>{if(!m.dead&&r.st==='fight'&&d.rd===r)f()};let w=900;
 const some=n=>al.map(p=>[R(),p]).sort((a,b)=>a[0]-b[0]).slice(0,n).map(p=>p[1]),T=(o,ms,k=1)=>{for(const q in o)if(typeof o[q]==='number')o[q]=Math.round(o[q]);tele(m,o,ms,k)};
 if(k==='stamp'){const go=()=>{for(const p of some(busy?1:Math.ceil(al.length*.6)))T({s:'c',x:p.x,y:p.y,r:100},1150)};go();if(ph>1&&!busy){setTimeout(live(go),750);w=1500}}
 else if(k==='receipts'){for(let j=0;j<(busy?1:ph>2?4:3);j++)setTimeout(live(()=>{const n=busy?5:7;for(let i=0;i<n;i++)shot(m,a+(i-(n-1)/2)*.2+(j%2?.1:0),270,1,13)}),j*420);w=1300}
 else if(k==='columns'){const s=(C.x1-C.x0)/11;for(const o of ph>2?[0,1,0]:[0,1]){const j=w;w+=1150;setTimeout(live(()=>{for(let i=o;i<11;i+=2)T({s:'l',x:C.x0+s*(i+.5),y:C.y0+s/2,x2:C.x0+s*(i+.5),y2:C.y1-s/2,r:s/2-7},1400,1.15)}),j-900)}w+=300}
 else if(k==='spoons'){const o=R()*6.28;for(let j=0;j<(ph>2?5:3);j++)setTimeout(live(()=>{const n=24,gp=Math.floor(R()*n);for(let i=0;i<n;i++)if((i-gp+n)%n>3)E({k:'s',x:Math.round(m.x),y:Math.round(m.y-20),vx:Math.round(Math.cos(o+i*6.283/n)*215),vy:Math.round(Math.sin(o+i*6.283/n)*215),r:12,d:.24,n:'a spoon',c:'#dfe6f5',sp:1})}),j*700);w=ph>2?3600:2300}
 else if(k==='ruler'){const o=a-1.4,s=R()<.5?1:-1,n=ph>2?16:11;for(let i=0;i<n;i++){const b=o+s*i*.36;let X=m.x,Y=m.y;for(let q=0;q<1100;q+=20){const nx=X+Math.cos(b)*20,ny=Y+Math.sin(b)*20;if(!C.ok(nx,ny))break;X=nx;Y=ny}T({s:'l',x:m.x,y:m.y,x2:X,y2:Y,r:44},950+i*190,1.15)}w=1000+n*190}
 else if(k==='shred'){T({s:'r',x:m.x,y:m.y,r:720,r2:165},1500,1.15);setTimeout(live(()=>T({s:'c',x:m.x,y:m.y,r:235},1250,1.15)),1100);m.busy=now+2700;w=2700}
 else if(k==='deadline'){const ps=some(8);E({k:'mark',ids:ps.map(p=>p.id),ms:2600,r:135,n:m.t.n});setTimeout(live(()=>{for(const p of ps)if(!p.d)T({s:'c',x:p.x,y:p.y,r:135},700,1.1)}),2600);w=2900}
 m.busy=now+w;m.cd=now+w+(busy?2600:[1500,1200,950,850][ph-1])}
function msg(p,o,t){now=t;if(o.a==='go'){const i=Math.hypot(p.x-TX,p.y-TY)<G.TR;return i&&!p.d&&p.H?enter(p):0}
 if(o.a==='wear'){const v=Math.floor(+o.v)||0;if(p.acc&&v>=0&&v<=(p.acc.rc||0)){p.acc.rt=v;token(p)}return}
 const d=[...dgs.values()].find(d=>d.rd&&inDg(p,d));if(!d)return;const r=d.rd;
 if(o.a==='ready'&&r.st==='lobby'&&!p.d){if(r.go){r.go=0;say(d,{k:'rmsg',s:p.n+' stopped the countdown',c:'#ffcf4a'})}else{r.go=now+8000;say(d,{k:'rmsg',s:all(d).length<NEED?'Practice run: he needs three of you for it to count':p.n+' asked to see the books',c:'#ffcf4a'})}r.sent=0;return}
 if(r.st!=='fight'||p.d)return;const q=r.oil;
 if(o.a==='take'&&q&&!q.who&&r.audit?.id!==p.id){let k=-1,b=130;q.bk.forEach((e,i)=>{const s=H(e.x-p.x,e.y-p.y);if(s<b){b=s;k=i}});if(k>=0){q.who=p.id;q.b=k;q.safe=now+700;r.sent=0}return}
 if(o.a==='drop'&&q&&q.who===p.id){q.who=0;q.b=-1;r.sent=0;return}
 if(o.a==='rev'){const v=P.get(+o.to);if(!v||!v.d||!inDg(v,d)||H(v.x-p.x,v.y-p.y)>190||r.rev<1||now<(v.rvT||0))return;v.rvT=now+1500;r.rev--;r.sent=0;tell(v,{k:'rv'});say(d,{k:'rmsg',s:`${v.n} is back up. ${r.rev} left`,c:'#8dff8d'})}}
// damage is measured against what this hero could do at best, so level 10 and level 200 count the same
function dmg(p,m,v){const r=m.dg.rd;if(r.st!=='fight'||r.oil?.who===p.id||r.audit?.id===p.id||!(p.cap>0))return 0;let q=v/p.cap*UNIT*(EV[p.cls]||1);const e=r.dmg.get(p.id)||{n:p.n,c:p.s.c,t:0,b:0,h:0}
 // a build that is far ahead of the rest counts a quarter past 9,000 a second, so nobody carries it alone
 ;const n=Date.now();e.k=Math.max(0,(e.k||0)-(n-(e.kt||n))*9);e.kt=n;const f=Math.min(q,Math.max(0,54000-e.k));q=f+(q-f)*.25;e.k+=f;const u=Math.min(q,Math.max(0,m.hp));e.t+=u;if(m.t.boss)e.b+=u;r.dmg.set(p.id,e);return q}
return{step,act,msg,kill,dmg,note,best:()=>best}};
