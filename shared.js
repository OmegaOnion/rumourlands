// World data used by both the server and the browser.
(function(x){
const K=4.125,W=4800*K,H=3600*K,TX=W/2,TY=H/2,TR=360; // 50 times the area of the first version (2800 x 2100)
const zone=(px,py)=>(px+Math.sin(py/640)*300+Math.sin(py/170)*60<TX?0:1)+(py+Math.sin(px/700)*300+Math.sin(px/190)*60<TY?0:2);
const ZONES=['Wispwood','Frostdown','Gloomfen','Cinder Flats'];
// ai: melee, charge, ranged, bomb, boss, flee
const MT=[
{n:'Thornling',l:1,z:0,c:'#6fae4a',ai:'melee',sp:120},{n:'Bramble Boar',l:2,z:0,c:'#9a6540',ai:'charge',sp:125},{n:'Lantern Wisp',l:3,z:0,c:'#ffe873',sh:1,ai:'ranged',sp:110},
{n:'Bog Toad',l:4,z:2,c:'#4f9f3a',ai:'charge',sp:115},{n:'Mire Leech',l:5,z:2,c:'#a34a6a',ai:'melee',sp:140},{n:'Fen Witch',l:6,z:2,c:'#7d4a9f',ai:'bomb',sp:105},
{n:'Snow Wolf',l:7,z:1,c:'#f4f7fb',ai:'charge',sp:155},{n:'Frost Owl',l:8,z:1,c:'#a9c4e6',sh:3,ai:'ranged',sp:130},{n:'Ice Golem',l:9,z:1,c:'#6fb6dc',ai:'melee',sp:95},
{n:'Cinder Imp',l:10,z:3,c:'#ff8a2b',sh:3,ai:'ranged',sp:145},{n:'Magma Crab',l:11,z:3,c:'#9c2f2a',ai:'melee',sp:120},{n:'Ash Wraith',l:12,z:3,c:'#5b5266',ai:'bomb',sp:130},
{n:'Old Thornback',l:4,z:0,c:'#6e4a2c',ai:'boss',sp:120,boss:1,s:2.4,x:430,y:1230,atk:['charge','slam','adds'],add:0},
{n:'Mother Murk',l:7,z:2,c:'#3f7a4a',ai:'boss',sp:105,boss:1,s:2.6,x:430,y:2330,atk:['rain','ring','slam','adds'],add:4},
{n:'King Shiver',l:10,z:1,c:'#8fd0ee',ai:'boss',sp:110,boss:1,s:2.6,x:4370,y:1330,atk:['slam','fan','donut','rain'],add:7},
{n:'Grumblemaw',l:13,z:3,c:'#4a1640',ai:'boss',sp:130,boss:1,s:2.8,x:4250,y:2960,atk:['charge','fan','rain','slam','ring'],add:9},
{n:'The First Rumour',l:16,z:0,c:'#1d1030',ai:'boss',sp:125,boss:2,s:3.2,x:2400,y:850,atk:['ring','donut','rain','charge','fan','adds','slam'],add:11},
{n:'Golden Duck',l:1,z:0,c:'#ffd23d',ai:'flee',sp:205,duck:1},
{n:'Dungeon Keeper',l:3,z:0,c:'#6a5a86',ai:'boss',sp:115,boss:3,s:2.3,atk:['slam','ring','rain'],add:0},
{n:'Dread Herald',l:14,z:0,c:'#2a0f2e',ai:'boss',sp:140,boss:4,s:2.9,atk:['fan','charge','donut','rain','ring','slam'],add:11}];
const PL=[{n:'the Hollow Oak',x:760,y:620},{n:'the Singing Well',x:1560,y:1080},{n:'the Ashes of Elderbough',x:1010,y:1500,ash:1},{n:'the Sunken Chapel',x:780,y:2980},{n:"the Witch's Jetty",x:1600,y:2520},{n:'the Frozen Ship',x:4050,y:620},{n:'the Glass Cairn',x:3280,y:1080},{n:'the Burnt Library',x:3260,y:2500},
{n:"Thornback's Den",x:430,y:1230,b:12},{n:"Murk's Cauldron",x:430,y:2330,b:13},{n:"Shiver's Throne",x:4370,y:1330,b:14},{n:"Grumblemaw's Pit",x:4250,y:2960,b:15},{n:'the Whispering Gate',x:2400,y:850,b:16}];
for(const t of MT)if(t.x){t.x*=K;t.y*=K}for(const p of PL){p.x*=K;p.y*=K}
// Hamlets with waystones, so the big map has somewhere to go
[['Nether Wallop-on-Oak',.30,.36],['Little Regret',.12,.12],['Muchly',.42,.12],['Dampton Parva',.10,.42],['Frostbottom',.62,.28],['Upper Shivering',.92,.14],['Mitten',.80,.40],['Cold Shoulder',.66,.08],['Squelch',.36,.64],['Lower Moist',.10,.56],['Bogsworth',.28,.92],['Dribble End',.42,.80],['Toasty-under-Ash',.62,.62],['Singe',.80,.58],['Great Burning',.60,.90],['Scorchley',.92,.94]].forEach(([n,a,b])=>PL.push({n,x:Math.round(a*W),y:Math.round(b*H),v:1}));
const hpOf=(t,l,tier)=>Math.round((22+16*l+1.6*l*l)*(t.boss===2?38:t.boss===3?14:t.boss?21:t.duck?7:1)*Math.pow(1.9,tier));
const dmgOf=(l,tier)=>(6+3.1*l)*Math.pow(1.45,tier);
// Dungeons: rooms and corridors grown from a seed. Server and browsers build the same one. They live far to the right of the map.
const DN=42,DC=64,DOFF=30000,rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const THEME=[{n:['Crypt','Tomb','Mausoleum'],f:'#4a4358',f2:'#544c64',w:'#2a2438',e:'#7a6fa0'},{n:['Goblin Jail','Dungeon','Lock-up'],f:'#5a4a3a',f2:'#665441',w:'#31261c',e:'#a5815a'},{n:['Sewer','Drain','Cistern'],f:'#3c5648',f2:'#456352',w:'#1e3028',e:'#6fae7a'},{n:['Furnace','Oven','Cellar'],f:'#5e3530',f2:'#6c3e37',w:'#331716',e:'#e0783f'},{n:['Ice House','Larder','Freezer'],f:'#4f6b80',f2:'#5a788e',w:'#263a4b',e:'#a5daf2'}];
const OF=['Unpaid Bills','Mild Peril','Lost Umbrellas','Regret','Awkward Silences','Too Many Geese','the Wrong Trousers','Endless Meetings','Cold Tea','the Second Cousin','Forgotten Passwords','Bad Haircuts'];
function gen(seed,slot){const r=rng(seed),a=new Uint8Array(DN*DN),rooms=[],n=7+Math.floor(r()*4);const dig=(x,y)=>{if(x>0&&y>0&&x<DN-1&&y<DN-1)a[y*DN+x]=1};
 for(let k=0;k<400&&rooms.length<n;k++){const w=5+Math.floor(r()*5),h=5+Math.floor(r()*4),x=2+Math.floor(r()*(DN-w-4)),y=2+Math.floor(r()*(DN-h-4));if(rooms.some(o=>x<o.x+o.w+2&&o.x<x+w+2&&y<o.y+o.h+2&&o.y<y+h+2))continue;rooms.push({x,y,w,h,cx:x+(w>>1),cy:y+(h>>1)})}
 for(const o of rooms){const round=r()<.35;for(let y=0;y<o.h;y++)for(let x=0;x<o.w;x++){if(round&&(x===0||x===o.w-1)&&(y===0||y===o.h-1))continue;dig(o.x+x,o.y+y)}}
 // join each room to its nearest already joined one, then add a loop or two
 const done=[rooms[0]],left=rooms.slice(1),join=(p,q)=>{let x=p.cx,y=p.cy;const hz=r()<.5,go=(tx,ty)=>{while(x!==tx||y!==ty){x+=Math.sign(tx-x);y+=Math.sign(ty-y);dig(x,y);dig(x+1,y);dig(x,y+1);dig(x+1,y+1)}};if(hz){go(q.cx,y);go(x,q.cy)}else{go(x,q.cy);go(q.cx,y)}};
 const d=(p,q)=>Math.abs(p.cx-q.cx)+Math.abs(p.cy-q.cy);while(left.length){let b=null;for(const p of done)for(const q of left)if(!b||d(p,q)<b[2])b=[p,q,d(p,q)];join(b[0],b[1]);b[1].from=b[0];done.push(b[1]);left.splice(left.indexOf(b[1]),1)}
 for(let i=0;i<2;i++)join(rooms[Math.floor(r()*rooms.length)],rooms[Math.floor(r()*rooms.length)]);
 const s=rooms[0];let far=rooms[1];const dep=q=>q.from?dep(q.from)+d(q,q.from):0;for(const q of rooms)if(dep(q)>dep(far))far=q;const ox=DOFF+slot*6000,oy=200,th=THEME[Math.floor(r()*THEME.length)],P=q=>({x:ox+(q.cx+.5)*DC,y:oy+(q.cy+.5)*DC});
 const at=['slam','ring','rain','fan','donut','charge','adds'];for(let i=at.length;i-->1;){const j=Math.floor(r()*(i+1));[at[i],at[j]]=[at[j],at[i]]}at.length=4;
 return{seed,slot,a,rooms,ox,oy,th,start:P(s),boss:P(far),bossRoom:far,atk:at,name:(r()<.5?'The ':'')+th.n[Math.floor(r()*3)]+' of '+OF[Math.floor(r()*OF.length)],spots:rooms.filter(q=>q!==s&&q!==far).map(q=>({...P(q),w:q.w*DC,h:q.h*DC})),
 ok:(x,y)=>{const i=Math.floor((x-ox)/DC),j=Math.floor((y-oy)/DC);return i>=0&&j>=0&&i<DN&&j<DN&&a[j*DN+i]===1}}}
// Mythic Plus affixes. The set changes every day and is the same for everyone.
const MP={beefy:['Beefy','Monsters have 25% more health and hit 15% harder'],bossy:['Bossy','The boss has 35% more health and hits 15% harder'],boom:['Explosive Farewells','Monsters blow up where they die'],rage:['Rage Quitters','Monsters under a third health hit 50% harder'],therapy:['Group Therapy','Dying monsters heal their friends'],geese:['Falling Geese','Geese are dropped on you. Keep moving'],bullets:['Extra Bullets','Everything that shoots, shoots more']};
const affixes=(lv,day)=>{const r=rng(day*7331+5);r();const a=r()<.5?'beefy':'bossy',b=['boom','rage','therapy'][Math.floor(r()*3)],c=r()<.5?'geese':'bullets',o=[a];if(lv>=4)o.push(b);if(lv>=7)o.push(c);if(lv>=10)o.push(a==='beefy'?'bossy':'beefy');return o};
const mpHp=lv=>Math.pow(1.1,lv),mpDmg=lv=>Math.pow(1.07,lv);
const PIT={x:TX+60,y:TY+980,r:360};
// Dread zones: the emptiest far corner of each quarter. Monsters there match your level and are as strong as a key of that size.
const DREAD=[['the Rotten Wood',0,5],['the Drowned Dark',2,10],['the Howling White',1,15],["the World's End",3,20]].map(([n,z,k])=>{let b=null;for(let y=1500;y<=H-1500;y+=150)for(let q=1500;q<=W-1500;q+=150){if(zone(q,y)!==z||zone(q-900,y)!==z||zone(q+900,y)!==z)continue;const h=Math.hypot(q-TX,y-TY);if(h<4200)continue;let d=1e9;for(const p of PL)d=Math.min(d,Math.hypot(q-p.x,y-p.y));if(!b||d>b.d)b={x:q,y,d}}return{n,k,x:b.x,y:b.y,r:Math.min(1500,Math.round(b.d-260))}});
const dreadAt=(q,y)=>DREAD.findIndex(d=>Math.hypot(q-d.x,y-d.y)<d.r);
x.G={DREAD,dreadAt,PIT,MP,affixes,mpHp,mpDmg,gen,DN,DC,DOFF,W,H,TX,TY,TR,zone,ZONES,MT,PL,hpOf,dmgOf,AFF:['Smug','Litigious','Overdue','Unpaid','Haunted','Extremely Late','Suspicious','Double-Booked']};
})(typeof module==='object'?module.exports:self);
