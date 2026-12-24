// Rumourlands server: serves the game page and relays players to each other. No packages, nothing else on the PC is exposed.
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const {quests,lore}=require('./content.js'),PORT=+process.env.PORT||3456,HOST=process.env.HOST||(process.env.PORT?'0.0.0.0':'127.0.0.1');
const shuffle=a=>{a=a.slice();for(let i=a.length;i-->1;){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const qs=shuffle(quests),ls=shuffle(lore),MOBS=['Bramble Boar','Lantern Wisp','Bog Toad','Fen Witch','Snow Wolf','Ice Golem','Cinder Imp','Magma Crab'];
const shim=`<script>{let id='',on=false,mine={},last=0,list=[];const k=[...crypto.getRandomValues(new Uint32Array(4))].join('-');
const room={peers:()=>list,connected:()=>on,presence:async p=>{Object.assign(mine,p);for(const x in mine)if(mine[x]===null)delete mine[x]}};
const loop=async()=>{try{const a=new AbortController(),t=setTimeout(()=>a.abort(),5000),r=await fetch('/sync',{method:'POST',body:JSON.stringify({k,p:mine}),signal:a.signal});clearTimeout(t);if(!r.ok)throw 0;const j=await r.json();id=j.id;list=Object.entries(j.peers).map(([p,v])=>({peer:p,kind:'viewer',sameTab:p===id,isMe:p===id,presence:v}));on=true;last=Date.now()}catch{if(Date.now()-last>4000){on=false;list=list.filter(p=>p.sameTab)}}setTimeout(loop,70)};
const sample=()=>{};sample.json=async(ask,o)=>{let lv=1;try{lv=JSON.parse(localStorage.getItem('rumour1')).lv}catch{}const r=await fetch('/quest',{method:'POST',body:JSON.stringify({lv,lore:ask.includes('{"lore":""}')}),signal:o?.signal});if(!r.ok)throw Error('none left');return r.json()};
let first;window.claude={use:async n=>n==='sample'?sample:n==='room'?(first||=new Promise(r=>{loop();const w=()=>on?r(room):setTimeout(w,50);w()})):null}}</script>`;
const page=fs.readFileSync(path.join(__dirname,'game.html'),'utf8').replace('<canvas id="c"',()=>shim+'\n<canvas id="c"')
 .replace('One shared world. Claude writes every quest for you alone.','One shared world. Claude wrote the quests, and each goes to one player only.').replace('Claude will write one just for you.','Take one that nobody else will get.')
 .replace('Claude could not be reached, so this one','The written quests have run out, so this one');
const players=new Map(),nm=p=>String(p.n).replace(/[^\w \-]/g,'').slice(0,16);let n=0;
const body=(q,max)=>new Promise((ok,no)=>{let b='';q.on('data',d=>{b+=d;if(b.length>max){no(Error('too big'));q.destroy()}});q.on('end',()=>{try{ok(JSON.parse(b))}catch(e){no(e)}});q.on('error',no)});
http.createServer(async(q,s)=>{const send=(c,o)=>{s.writeHead(c,{'content-type':'application/json','cache-control':'no-store'});s.end(JSON.stringify(o))};
 try{
  if(q.method==='GET'&&q.url.split('?')[0]==='/'){s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});return s.end(page)}
  if(q.method==='POST'&&q.url==='/sync'){const {k,p}=await body(q,9000);if(typeof k!=='string'||k.length<8||k.length>80||!p||typeof p!=='object'||Array.isArray(p))return send(400,{});const now=Date.now();
   for(const [x,v] of players)if(now-v.t>8000){players.delete(x);if(v.p.n)console.log(nm(v.p)+' left')}
   let me=players.get(k);if(!me){if(players.size>=40)return send(503,{});me={id:'p'+(++n)+crypto.randomBytes(3).toString('hex')};players.set(k,me)}
   if(!me.hi&&p.n){me.hi=1;console.log(nm(p)+' joined')}
   me.t=now;me.p=p;return send(200,{id:me.id,peers:Object.fromEntries([...players.values()].map(v=>[v.id,v.p]))})}
  if(q.method==='POST'&&q.url==='/quest'){const b=await body(q,2000);if(b.lore)return ls.length?send(200,{lore:ls.pop()}):send(503,{});if(!qs.length)return send(503,{});
   const r=structuredClone(qs.pop()),top=Math.max(3,Math.min(8,(+b.lv||1)+2)),pool=shuffle(MOBS.slice(Math.max(0,top-4),top));for(const x of r.steps)if(x.mob==='*')x.mob=pool.pop();return send(200,r)}
  send(404,{})}catch{if(!s.headersSent)send(400,{})}
}).on('error',e=>{console.log(e.code==='EADDRINUSE'?'The game is already running in another window.':e.message);process.exit(1)}).listen(PORT,HOST,()=>console.log('Rumourlands is running at http://localhost:'+PORT+'\nKeep this window open while you play.'));
