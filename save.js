// Rumourlands accounts. The server decides levels, gold and items, and signs them. A browser only stores the signed copy, so editing it breaks the signature.
const crypto=require('crypto'),{G}=require('./shared.js'),{quests}=require('./content.js');
const {SL,ST,NM,PRE,SUF,LEG,MYTH,LG,LK,RM,PL,pick}=G,R=Math.random,CLS=['knight','mage','cleric','edge','gay','plague','ranger','dad','necro','gamble'],clsOf=id=>String(id).split('#')[0];
const KEY=process.env.SAVE_KEY||crypto.createHash('sha256').update('rumour'+(process.env.RENDER_SERVICE_ID||'local')).digest('hex');
const mac=s=>crypto.createHmac('sha256',KEY).update(s).digest('base64url').slice(0,24),sec=()=>Math.floor(Date.now()/1000);
const str=i=>JSON.stringify([i.s,i.r,i.l,i.n,i.p,i.m,i.fx||'',i.u,i.c,i.t,...(i.j?[i.j]:[])]);
const sign=(i,c)=>{i.c=c;i.t=sec();i.g=mac(str(i));return i},resign=i=>{i.g=mac(str(i));return i};
const same=(a,b)=>typeof a==='string'&&a.length===b.length&&crypto.timingSafeEqual(Buffer.from(a),Buffer.from(b));
const sold=new Set(),spoon=i=>i.n==='Rusty Spoon'&&i.s==='w'&&i.r===0&&i.l===1&&i.p===8&&!i.u&&!i.fx&&!Object.keys(i.m||{}).length;
function okItem(i,a){try{if(!i||typeof i!=='object')return false;if(!i.g&&spoon(i))return true;if(!same(i.g,mac(str(i)))||sold.has(i.g)||a.dead?.includes(i.g))return false;return !(i.t<=(i.c==='v'?a.pv||0:Math.max(a.ch[i.c]?.pt||0,a.gone?.[i.c]||0)))}catch{return false}}
const fresh=()=>({id:crypto.randomBytes(6).toString('hex'),gold:0,ren:0,mk:2,pity:0,best:null,d:[],cw:0,legs:[],tier:0,seals:[],pv:0,ch:{}});
const pack=a=>{const j=JSON.stringify(a);return j+'~'+mac('acc'+j)};
function unpack(t){try{const k=t.lastIndexOf('~'),j=t.slice(0,k);return k>0&&same(t.slice(k+1),mac('acc'+j))?JSON.parse(j):null}catch{return null}}
// ---- one-off check of saves made before signing existed ----
const LEGACY_END=Date.UTC(2026,11,28),int=(v,a,b)=>Number.isInteger(v)&&v>=a&&v<=b,REW=new Set(["Gossip's Edge",'Hush Blade','Rusty Spoon',...quests.flatMap(q=>q.choices.map(c=>c.reward))]);
const plain=(s,n)=>{for(const b of NM[s]){const k=n.indexOf(b);if(k<0)continue;const a=n.slice(0,k).trim(),z=n.slice(k+b.length).trim();if((!a||PRE.includes(a))&&(!z||SUF.includes(z)))return true}return false};
const quality=i=>{const n=i.r+(i.s==='c'||i.s==='b'?1:0);let q=0;for(const k in i.m)q+=i.m[k]/(ST[k][1]*(1+i.l*.015)*(i.r>=4?1.35:1));return n?q/n:1};
function fault(i){if(!i||typeof i!=='object')return'not an item';if(!SL[i.s])return'slot';if(!int(i.r,0,5)||!int(i.l,1,200)||!int(i.u,0,10))return'level, rarity or sharpening';if(typeof i.n!=='string')return'name';
 if(i.fx){if(!LG[i.fx]||LG[i.fx][0]!==i.s||LG[i.fx][1]!==i.n||i.r!==4)return'legendary'}else if(!(i.r===5&&i.n===MYTH[i.s]||i.r===4&&(LEG[i.s].includes(i.n)||i.s==='c'&&i.n==="Clawrence's Unsent Letter")||i.r<4&&plain(i.s,i.n)||i.s==='w'&&REW.has(i.n)))return'name';
 const p=Math.round((i.s==='w'?4+3.5*i.l:i.s==='a'?9+9*i.l:i.s==='b'?4+4*i.l:0)*RM[i.r]),q=i.fx?Math.round(p*1.2):p;if(typeof i.p!=='number'||i.p>q+1||i.p<0)return'power';
 if(!i.m||typeof i.m!=='object')return'stats';for(const k in i.m)if(!ST[k]||typeof i.m[k]!=='number'||!(i.m[k]>0))return'stats';if(quality(i)>1.305)return'stats';return''}
const clean=(i,c)=>sign({s:i.s,r:i.r,l:i.l,n:i.n,p:i.p,m:i.m,u:i.u,...(i.fx?{fx:i.fx}:{})},c);
function audit(o){const a=fresh(),bad=[],hb={},chars={},it={},n0=(v,m)=>Number.isFinite(+v)?Math.max(0,Math.min(m,Math.floor(+v))):0,say=(w,s)=>{bad.push(w+': '+s);hb[w]=1};
 const take=(l,w,c)=>(Array.isArray(l)?l:[]).filter(Boolean).slice(0,40).flatMap(i=>{const f=fault(i);if(f){say(w,f+' '+JSON.stringify(i).slice(0,170));return[]}return[clean(i,c)]});
 if(!(+o.gold<2e7)&&o.gold)say('account','gold '+o.gold);if(+o.renown>400)say('account','renown '+o.renown);a.gold=n0(o.gold,2e7);a.ren=n0(o.renown,400);a.mk=Math.max(2,n0(o.mk,60));a.pity=n0(o.pity,5);a.cw=o.claw===2?1:0;a.tier=n0(o.tier,3);a.seals=(Array.isArray(o.seals)?o.seals:[]).filter(i=>int(i,12,15)).slice(0,4);
 a.d=(Array.isArray(o.disc)?o.disc:[]).map(n=>PL.findIndex(p=>p.n===n)).filter(i=>i>=0).slice(0,40);if(o.best&&int(o.best.lv,2,60)&&Array.isArray(o.best.names))a.best={lv:o.best.lv,ms:n0(o.best.ms,36e5),names:o.best.names.slice(0,8).map(n=>String(n).slice(0,16))};
 const vault=take(o.vault,'vault','v').slice(0,24);for(const c of CLS){const h=o.chars?.[c];if(!h||typeof h!=='object')continue;if(!int(h.lv,1,150))say(c,'level '+h.lv);if(!int(h.al||0,0,130))say(c,'artifact '+h.al);
  const eq={};for(const s in SL){const i=take([h.eq?.[s]],c,c)[0];if(i&&i.s===s)eq[s]=i}chars[c]={eq,bag:take(h.bag,c,c).slice(0,30)};a.ch[c]={lv:Math.max(1,n0(h.lv,150)),xp:Math.max(0,n0(h.xp,1e9)),al:n0(h.al,130),ap:0,pr:0,pt:0,hc:h.hc?1:0}}
 a.legs=[...new Set([...vault,...Object.values(chars).flatMap(h=>[...h.bag,...Object.values(h.eq)])].map(i=>i.fx).filter(Boolean))];return{a,bad,hb,vault,chars}}
module.exports={sign,resign,okItem,fresh,pack,unpack,audit,quality,sold,CLS,clsOf,LEGACY_END,sec};
