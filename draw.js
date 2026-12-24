// All artwork. Everything is drawn in code with a dark outline.
'use strict';
let g=null;const INK='#241029';let OL=2.4;
const st=()=>{if(OL){g.lineWidth=OL;g.strokeStyle=INK;g.lineJoin='round';g.stroke()}};
const ci=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,Math.max(0,r),0,7);g.fill();st()};
const ov=(x,y,a,b,c,ro=0)=>{g.fillStyle=c;g.beginPath();g.ellipse(x,y,a,b,ro,0,7);g.fill();st()};
const po=(c,...p)=>{g.fillStyle=c;g.beginPath();g.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();st()};
const bx=(x,y,w,h,c,r=3)=>{g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill();st()};
const flat=f=>{const o=OL;OL=0;f();OL=o};
const shade=(x,y,a,b)=>flat(()=>ov(x,y,a,b,'#0000003a'));
const RB=['#ee3b3b','#ff9130','#ffdf3f','#43b85a','#4279e0','#9150d6'],RAR=['#d8d2c4','#5fd06a','#4fa8ff','#c06bff','#ffb52e','#ffffff'];
function hero(x,y,o){const{c,t}=o,run=o.mv?Math.sin(t/75):0,idle=Math.sin(t/420)*1.2,gay=c==='gay';let f=o.f||1;
 g.save();g.translate(x,y);shade(0,2,19,7);
 if(gay&&!o.d){flat(()=>{g.globalAlpha=.8;for(let i=0;i<6;i++){const a=t/500+i*1.05;ov(Math.cos(a)*30,-36+Math.sin(a*1.3)*34,3,3,RB[i])}g.globalAlpha=1})}
 if(o.d){g.rotate(1.45);g.globalAlpha=.75}
 if(o.r)g.rotate((t/60)%6.28*f),g.translate(0,18);
 if(o.b===2)flat(()=>{for(let i=0;i<7;i++)ci(Math.sin(t/300+i*1.3)*30,-6-((t/20+i*15)%84),6,'#3b1f5c88')});
 if(o.b===1){g.rotate(Math.sin(t/110)*.2);g.translate(0,-Math.abs(Math.sin(t/110))*12);f=Math.sin(t/240)<0?-1:1}
 g.scale(f,1);const by=-Math.abs(run)*2.5+idle*.4,wv=i=>Math.sin(t/190+i*.55)*4;
 // capes
 if(gay)for(let i=5;i>=0;i--)po(RB[i],-3,-56+by,-26-i*4+wv(i),-6+i,-14-i*4+wv(i+1),2,2,-22);
 if(c==='edge')po('#4a0f1e',0,-58+by,-28+wv(0),-8,-20+wv(1),-13,-15+wv(2),1,-7,-9,2,-1,4,-30);
 if(c==='knight')po('#b8323c',-2,-56+by,-20+wv(0),-6,-4,-2,3,-30);
 if(o.g&&!gay){const h={knight:'#b5542a',mage:'#ece6f4',cleric:'#2a1a12',edge:'#17121f'}[c],l=run*3;po(h,3,-83,-9,-82,-15+wv(0)*.5,-62+by,-19+wv(1)-l,-40+by,-10+wv(2)-l,-30+by,-4,-52+by)}
 // long legs, boots
 const L={knight:['#9aa3b2','#6d7686'],mage:['#3a2360','#5b3a24'],cleric:['#e9dfc6','#8a5a34'],edge:['#1b1622','#0d0a12'],gay:['#ff4fa3','#ffffff']}[c]||['#555','#333'];
 for(const s of[-1,1]){g.save();g.translate(s*5,-28+by);g.rotate(run*s*.55);bx(-4,0,8,21,L[0]);bx(-5,18,12,gay?11:8,L[1]);if(gay)flat(()=>{for(let i=0;i<3;i++)bx(-4,20+i*3,10,3,RB[(i*2+(s>0?1:0))%6],0)});g.restore()}
 g.translate(0,by);
 // torso: broad adult shoulders
 if(c==='mage'){po('#6d38b5',-12,-58,12,-58,17,-10,-17,-10);po('#ffcf4a',-3,-58,3,-58,4,-10,-4,-10)}
 else if(c==='cleric'){po('#fff7e2',-13,-58,13,-58,15,-12,-15,-12);bx(-4,-56,8,44,'#e8b63a',1);bx(-13,-38,26,5,'#a56a2f',1)}
 else if(c==='edge'){po('#231c2e',-14,-59,14,-59,10,-26,-10,-26);flat(()=>{po('#c8203f',-2,-56,3,-56,1,-28,-1,-28)});for(const s of[-1,1])po('#6b6478',s*9,-59,s*20,-66,s*16,-54)}
 else if(gay){po('#e8b088',-14,-58,14,-58,9,-26,-9,-26);flat(()=>{g.strokeStyle='#a8683f';g.lineWidth=1.6;g.beginPath();g.moveTo(-6,-46);g.quadraticCurveTo(0,-42,6,-46);g.moveTo(0,-44);g.lineTo(0,-30);g.stroke()});for(const s of[-1,1]){po('#ff2f92',s*15,-60,s*5,-59,s*8,-27,s*13,-27);flat(()=>{for(let i=0;i<5;i++)ci(s*(9+i%2*3),-54+i*6,1.7,(Math.floor(t/120)+i)%3?'#ffd0ea':'#fff')})}bx(-10,-29,20,5,'#ffdf3f',1);for(const s of[-1,1])for(let i=0;i<3;i++)ov(s*(15+i*2),-58+i*4,6,4,RB[(i+(s>0?3:0))%6],s*.5)}
 else{po('#7f8da3',-15,-60,15,-60,11,-26,-11,-26);bx(-10,-56,20,18,'#aab6c8');po('#3f6fd1',-7,-38,7,-38,5,-16,-5,-16);for(const s of[-1,1])ci(s*15,-57,6.5,'#c6cfdd')}
 // head: small against the body, adult features
 const sk={knight:'#d9a37c',mage:'#e3c1a3',cleric:'#9a6240',edge:'#d8d0d2',gay:'#e8b088'}[c]||'#d9a37c';
 bx(-3.5,-66,7,8,sk,1);ov(1,-72,8.5,10,sk);
 flat(()=>{ci(5,-73,1.4,INK);bx(3,-77,6,1.8,INK,0)});
 if(o.g)flat(()=>ov(5,-66,2.6,1.3,'#b8324a'));
 if(c==='knight'){if(!o.g)po('#8b5a36',-5,-68,8,-68,6,-59,0,-57);g.fillStyle='#c6cfdd';g.beginPath();g.arc(0,-75,10.5,Math.PI,0);g.lineTo(10.5,-73);g.lineTo(-10.5,-73);g.closePath();g.fill();st();po('#e0483f',-2,-85,-14+wv(3),-94,-10,-82)}
 else if(c==='mage'){if(!o.g)po('#d9d4e2',-5,-69,8,-68,7,-44,1,-38,-3,-52);po('#5a2a9c',-14,-77,14,-79,2,-93,-9+wv(2)*.6,-112);ov(0,-78,17,4,'#6d38b5');flat(()=>ci(1,-86,2.4,'#ffdf6b'))}
 else if(c==='cleric'){po('#2a1a12',-9,-73,-8,-83,2,-86,9,-81,8,-77,-2,-78,-6,-68);if(!o.g)po('#2a1a12',-1,-66,8,-66,5,-60);flat(()=>{g.strokeStyle='#ffe98a';g.lineWidth=3;g.beginPath();g.ellipse(0,-94+Math.sin(t/400)*2,12,4,0,0,7);g.stroke()})}
 else if(c==='edge'){po('#17121f',-11,-62,-13,-78,-3,-89,10,-84,12,-74,3,-80,-4,-72,-5,-60);po('#efe9f2',2,-82,14,-78,6,-69);flat(()=>{ci(6,-72,2.2,'#ff2742');g.strokeStyle='#8c1f3a';g.lineWidth=1.4;g.beginPath();g.moveTo(3,-78);g.lineTo(8,-64);g.stroke();for(let i=0;i<4;i++)ci(1+i*2,-64+i%2,.7,'#6d6670')})}
 else if(gay){for(let i=0;i<9;i++){const a=Math.PI*(.82+i*.17);ci(Math.cos(a)*11-1,-76+Math.sin(a)*12+Math.sin(t/200+i)*.8,6.2,RB[(i+Math.floor(t/260))%6])}ov(1,-72,8.5,10,sk);
  g.fillStyle='#ff2f92';for(const q of[-1,7]){g.beginPath();g.moveTo(q,-68);g.bezierCurveTo(q-7,-74,q-3,-79,q,-75);g.bezierCurveTo(q+3,-79,q+7,-74,q,-68);g.fill();OL=1.2;st();OL=2.4}
  if(!o.g){g.strokeStyle='#5b3018';g.lineWidth=3;g.lineCap='round';g.beginPath();g.moveTo(-3,-65);g.quadraticCurveTo(1,-69,4,-67);g.quadraticCurveTo(8,-69,12,-64);g.stroke()}
  po('#ffd23d',-9,-87,-11,-99,-5,-93,0,-102,5,-93,11,-99,9,-87);flat(()=>{ci(0,-91,2,'#ee3b3b');ci(-5,-90,1.5,'#4279e0');ci(5,-90,1.5,'#43b85a')})}
 // weapon arm
 const sw=o.sw<200?-1.3+o.sw/200*2.5:.25+run*.15;g.translate(13,-52);g.rotate(sw);const gl=o.w>0?RAR[o.w]:null;if(gl)flat(()=>{g.globalAlpha=.4;ov(4,-20,9,26,gl);g.globalAlpha=1});
 if(o.w===5){shrimp(4,-26,1.5)}
 else if(c==='knight'){bx(-1,-42,6.5,44,'#eef3f8',2);bx(-7,-3,18,5,'#ffcf4a',1)}
 else if(c==='edge'){po('#7c1230',-3,2,5,2,8,-14,2,-20,7,-30,0,-50,-5,-26);bx(-7,0,16,4,'#3a3345',1)}
 else{bx(0,-36,4.5,56,gay?'#fff':'#7a4a2a',2);if(gay){flat(()=>{for(let i=0;i<8;i++)bx(0,-34+i*7,4.5,3.5,RB[i%6],0)});g.save();g.translate(2,-42);g.rotate(t/500);const p=[];for(let i=0;i<10;i++){const a=i*Math.PI/5,r=i%2?5:12;p.push(Math.sin(a)*r,-Math.cos(a)*r)}po(RB[Math.floor(t/150)%6],...p);g.restore()}else ci(2,-40,7,c==='mage'?'#7fe3ff':'#ffe88a')}
 ci(1,1,4,sk);g.restore()}
const MD={
'Thornling'(t){for(let i=0;i<7;i++){const a=i/7*6.28+t/900;po('#3f7a35',Math.cos(a)*11,-15+Math.sin(a)*11,Math.cos(a+.35)*11,-15+Math.sin(a+.35)*11,Math.cos(a+.17)*21,-15+Math.sin(a+.17)*21)}ci(0,-15,13,'#6fae4a');eye(4,-18);eye(-4,-18);bx(-5,-11,10,3,INK,1)},
'Bramble Boar'(t,r){for(const x of[-13,-6,6,12])bx(x-2,-8+Math.sin(t/70+x)*r*3,5,10,'#5e3b22');ov(0,-17,21,14,'#9a6540');po('#3f7a35',-15,-26,-6,-29,-13,-40);po('#3f7a35',-5,-30,5,-30,1,-43);ci(16,-18,10,'#9a6540');ov(25,-15,5,6,'#e2a08a');po('#fff',18,-11,23,-11,25,-21);eye(17,-22)},
'Lantern Wisp'(t){flat(()=>{g.globalAlpha=.25;ci(0,-26,26+Math.sin(t/200)*3,'#ffe873');g.globalAlpha=1});po('#ffe873',-11,-20,11,-20,Math.sin(t/150)*5,2);ci(0,-27,13,'#ffe873');flat(()=>ci(-3,-30,5,'#fffbe0'));eye(5,-28);eye(-3,-28)},
'Bog Toad'(t){ov(0,-12,23,15,'#4f9f3a');ov(0,-6,16,8,'#c9d98a');ci(-9,-27,7,'#4f9f3a');ci(9,-27,7,'#4f9f3a');eye(-8,-28);eye(10,-28);flat(()=>bx(-11,-14,22,2,INK,0))},
'Mire Leech'(t){for(let i=4;i>=0;i--)ci(-i*7+8,-10+Math.sin(t/140-i*.8)*4,11-i*1.3,i%2?'#8a3858':'#a34a6a');ci(17,-11,6,'#3b1020');flat(()=>{for(let i=0;i<5;i++)ci(17+Math.cos(i*1.25)*4,-11+Math.sin(i*1.25)*4,1.4,'#fff')})},
'Fen Witch'(t){po('#5b3478',-17,0,17,0,6,-42,-6,-42);po('#d9d4c0',-8,-46,-14,-24,-4,-34);ov(2,-46,8,9,'#8fb56a');po('#8fb56a',8,-46,17,-42,8,-41);eye(5,-48);po('#2b1533',-16,-51,17,-52,8,-60,-3+Math.sin(t/300)*3,-78);ov(0,-52,17,4,'#3d2050');bx(15,-44,3,46,'#7a4a2a',1);ci(16,-48,5,'#9dff7a')},
'Snow Wolf'(t,r){for(const x of[-14,-8,7,13])bx(x-2,-11+Math.sin(t/60+x)*r*4,5,13,'#a9bccb');po('#dfe8f0',-16,-22,-36,-32+Math.sin(t/120)*4,-18,-12);ov(-2,-19,20,11,'#f4f7fb');ci(17,-27,10,'#f4f7fb');po('#a9bccb',10,-34,17,-36,12,-48);po('#a9bccb',19,-36,25,-32,24,-46);po('#f4f7fb',22,-29,35,-23,22,-19);eye(20,-29,'#e0483f')},
'Frost Owl'(t){const w=Math.sin(t/110)*14;po('#86a6cf',-10,-34,-38,-40+w,-14,-18);po('#86a6cf',10,-34,38,-40+w,14,-18);ov(0,-28,14,18,'#a9c4e6');ov(0,-23,8,10,'#e9f1fa');ci(-5,-37,6,'#fff');ci(5,-37,6,'#fff');flat(()=>{ci(-4,-37,3,INK);ci(4,-37,3,INK)});po('#ffb52e',-3,-33,3,-33,0,-27)},
'Ice Golem'(t){bx(-12,-14,9,16,'#4d92bb');bx(4,-14,9,16,'#4d92bb');po('#6fb6dc',-20,-46,18,-50,22,-14,-16,-10);po('#a5daf2',-14,-44,2,-46,-4,-24);bx(-32,-44+Math.sin(t/300)*3,12,30,'#a5daf2');bx(21,-46-Math.sin(t/300)*3,12,32,'#a5daf2');po('#a5daf2',-9,-50,9,-52,7,-67,-7,-66);flat(()=>{bx(-5,-60,4,4,'#0e3b57',0);bx(3,-61,4,4,'#0e3b57',0)})},
'Cinder Imp'(t){po('#c94a1c',-8,-26,-26,-40+Math.sin(t/90)*8,-10,-14);po('#c94a1c',8,-26,26,-40+Math.sin(t/90)*8,10,-14);po('#ff8a2b',-11,0,11,0,6,-28,-6,-28);ci(0,-31,11,'#ff8a2b');po('#7c1f1f',-10,-37,-3,-41,-13,-54);po('#7c1f1f',10,-37,3,-41,13,-54);eye(5,-33,'#fff3a0');eye(-3,-33,'#fff3a0');flat(()=>bx(-5,-26,11,2.5,INK,0))},
'Magma Crab'(t){for(const s of[-1,1])for(let i=0;i<3;i++)po('#6e1d1a',s*14,-10,s*(26+i*3),-14+i*7+Math.sin(t/80+i)*2,s*(24+i*3),-2+i*3);ov(0,-15,25,15,'#9c2f2a');flat(()=>{g.globalAlpha=.7+Math.sin(t/250)*.3;ov(0,-18,14,5,'#ff9a35');g.globalAlpha=1});ci(-30,-24,10,'#9c2f2a');ci(30,-24,10,'#9c2f2a');po(INK,-32,-32,-28,-32,-30,-22);po(INK,28,-32,32,-32,30,-22);eye(-7,-31);eye(7,-31)},
'Ash Wraith'(t){g.globalAlpha=.9;po('#5b5266',-16,-44,16,-44,20,-4+Math.sin(t/120)*3,10,-10,3,1,-5,-9,-12,2+Math.sin(t/150)*3,-19,-6);ci(0,-48,14,'#443b50');flat(()=>{ci(-5,-49,3.5,'#ff8a2b');ci(6,-49,3.5,'#ff8a2b')});g.globalAlpha=1},
'Old Thornback'(t,r){MD['Bramble Boar'](t,r);for(let i=0;i<4;i++)po('#2f5c28',-18+i*8,-28,-11+i*8,-28,-17+i*8,-46-i%2*6);po('#fff3d6',20,-12,27,-12,33,-28);flat(()=>{g.strokeStyle='#e9d2b8';g.lineWidth=2;g.beginPath();g.moveTo(-8,-24);g.lineTo(2,-10);g.stroke()})},
'Mother Murk'(t){MD['Bog Toad'](t);po('#2b1533',-13,-33,14,-34,5,-40,-4+Math.sin(t/300)*2,-58);for(let i=0;i<5;i++)ci(-14+i*7,-9+i%2*3,2.4,'#b8e06a');flat(()=>{for(let i=0;i<4;i++)ci(-16+i*11,-34-((t/30+i*9)%22),2.6,'#9dff7a99')})},
'King Shiver'(t){MD['Ice Golem'](t);po('#ffd23d',-10,-65,-12,-80,-5,-72,0,-84,5,-72,12,-80,10,-66)},
'Grumblemaw'(t){const jg=Math.sin(t/95)*2.4+Math.sin(t/61)*1.2;ov(0,-20,29-jg*.6,22+jg*.6,'#4a1640');flat(()=>{g.globalAlpha=.35;ov(0,-7+jg*.7,22-jg,9+jg,'#8a3a78');g.globalAlpha=1});for(const s of[-1,1])po('#fff3d6',s*20,-36,s*11,-40,s*30,-60);const o=6+Math.abs(Math.sin(t/260))*5;ov(0,-13,20,o,'#c9314a');for(let i=-2;i<=2;i++){po('#fff',i*7-3,-13-o+1,i*7+3,-13-o+1,i*7,-13-o+8);po('#fff',i*7-3,-13+o-1,i*7+3,-13+o-1,i*7,-13+o-7)}ci(-10,-34,6,'#ffe873');ci(10,-34,6,'#ffe873');flat(()=>{ci(-9,-34,2.6,INK);ci(9,-34,2.6,INK)})},
'The First Rumour'(t){flat(()=>{for(let i=0;i<10;i++){const a=t/700+i*.63;g.globalAlpha=.5;ci(Math.cos(a)*30,-28+Math.sin(a*1.7)*24,9,'#6b3fa8')}g.globalAlpha=1});po('#1d1030',-22,0,-12,-6,0,3,12,-6,22,0,15,-44,-15,-44);ci(0,-46,17,'#2b1650');for(let i=0;i<5;i++){const a=t/600+i*1.26,x=Math.cos(a)*22,y=-34+Math.sin(a)*18;ov(x,y,6,3.5,'#e8597a');flat(()=>bx(x-5,y-.8,10,1.6+Math.abs(Math.sin(t/90+i))*2,INK,0))}ov(0,-44,9,5,'#e8597a');flat(()=>bx(-7,-45,14,2+Math.abs(Math.sin(t/80))*4,INK,0));eye(-6,-54,'#ffe873');eye(6,-54,'#ffe873')},
'Dungeon Keeper'(t){po('#6a5a86',-20,0,-24,-40,0,-56,24,-40,20,0);po('#4d4166',-9,0,-10,-36,10,-36,9,0);ci(0,-52,13,'#e8e0d0');flat(()=>{ci(-5,-53,4,INK);ci(5,-53,4,INK);ci(-5,-53,1.6,'#ff4a3a');ci(5,-53,1.6,'#ff4a3a');for(let i=0;i<4;i++)bx(-6+i*3.4,-46,2,4,INK,0)});po('#3d3352',-16,-58,16,-58,12,-72,-12,-72);for(const s of[-1,1])ci(s*27,-24+Math.sin(t/250+s)*4,8,'#e8e0d0');g.strokeStyle='#c9b24a';g.lineWidth=3;g.beginPath();g.arc(29,-10+Math.sin(t/250+1)*4,8,0,7);g.stroke();bx(27,-4+Math.sin(t/250+1)*4,3,14,'#c9b24a',1)},
'Golden Duck'(t){flat(()=>{g.globalAlpha=.3;ci(0,-16,30,'#ffe873');g.globalAlpha=1});ov(-3,-13,18,12,'#ffd23d');po('#ffd23d',-16,-16,-30,-26,-14,-6);ci(12,-28,9,'#ffd23d');po('#ff8a2b',19,-30,31,-26,19,-23);eye(14,-30);po('#fff3a0',5,-35,4,-44,10,-39,13,-46,16,-39,21,-43,19,-34)}};
function eye(x,y,c='#fff'){const o=OL;OL=1.3;ci(x,y,3.2,c);OL=0;ci(x+1,y,1.5,INK);OL=o}
function keyFont(x,y,t){g.save();g.translate(x,y);shade(0,4,38,10);po('#8d8494',-30,4,-20,-26,20,-26,30,4);bx(-26,-36,52,12,'#b8afc0');flat(()=>{g.globalAlpha=.3;ci(0,-62,26+Math.sin(t/300)*3,'#ffb52e');g.globalAlpha=1});g.translate(0,-62+Math.sin(t/420)*4);g.rotate(Math.sin(t/700)*.15);po('#ffcf4a',-13,-10,0,-20,13,-10,13,8,0,18,-13,8);po('#c06bff',-6,-4,0,-10,6,-4,6,4,0,9,-6,4);g.restore()}
function goose(x,y,f,t,mv){g.save();g.translate(x,y);g.scale(f,1);shade(0,2,30,9);const r=mv?Math.sin(t/70):0;for(const s of[-1,1]){g.save();g.translate(s*6,-12);g.rotate(r*s*.6);bx(-2,0,4,13,'#ff9130',1);po('#ff9130',-4,14,10,14,3,9);g.restore()}ov(-4,-24+r,28,16,'#fbfaf5');po('#e4e2da',-14,-32,-40,-36,-24,-18);po('#fbfaf5',14,-28,22,-70,33,-70,27,-20);ov(29,-74,9,7.5,'#fbfaf5');po('#ff9130',36,-78,52,-73,36,-69);eye(31,-76,'#ffdf3f');flat(()=>po(INK,26,-83,36,-80,35,-78));g.restore()}
function shrimp(x,y,s){g.save();g.translate(x,y);g.scale(s,s);for(let i=0;i<6;i++){const a=-2.4+i*.55;ci(Math.cos(a)*13,Math.sin(a)*13,7.5-i*.7,i%2?'#ff9d7a':'#ff7f5c')}eye(-13,-12);g.strokeStyle='#ff7f5c';g.lineWidth=2;g.beginPath();g.moveTo(-14,-14);g.quadraticCurveTo(-26,-26,-32,-12);g.moveTo(-14,-14);g.quadraticCurveTo(-20,-32,-32,-28);g.stroke();g.restore()}
function clawrence(x,y,t,wet,gone){// a scruffy, ugly, 47-year-old cat man in the goblin jail. Once freed, a headstone.
 g.save();g.translate(x,y);
 if(gone){shade(0,3,30,8);po('#8d8494',-22,2,-22,-40,-10,-56,10,-56,22,-40,22,2);flat(()=>{bx(-9,-42,18,3,'#5d5566',0);bx(-12,-34,24,3,'#5d5566',0);bx(-1.5,-28,3,16,'#5d5566',0);bx(-6,-23,12,3,'#5d5566',0)});po('#ff7a9a',16,4,20,-10,25,4);ci(20,-12,5,'#ff7a9a');g.restore();return}
 shade(0,3,46,11);flat(()=>bx(-44,-104,88,108,'#1b1420',4));const sh=Math.sin(t/55)*(wet?2.2:.7);
 po('#8a8f9a',-11,-8,-28,-26+Math.sin(t/200)*8,-24,-32,-7,-16);bx(-13+sh,-32,26,32,'#8a8f9a',9);ov(sh,-14,15,13,'#b5b0a8');flat(()=>{for(let i=0;i<4;i++)bx(-8+i*5+sh,-26+i%2*4,1.6,6,'#5f646e',0)});
 g.translate(sh,16);po('#8a8f9a',-15,-66,-19,-85,-5,-75);po('#8a8f9a',15,-66,12,-82,17,-79,5,-75);ov(0,-62,17,15,'#8a8f9a');ov(1,-55,11,7,'#b5b0a8');
 flat(()=>{g.strokeStyle=INK;g.lineWidth=2;g.beginPath();for(const s of[-1,1]){g.moveTo(s*6-4,-68+s);g.lineTo(s*6+4,-64+s);g.moveTo(s*6-4,-63+s);g.lineTo(s*6+4,-68+s)}g.moveTo(-6,-50);g.quadraticCurveTo(0,-57,7,-49);g.moveTo(-12,-57);g.lineTo(-25,-60);g.moveTo(-12,-54);g.lineTo(-23,-50);g.moveTo(12,-57);g.lineTo(24,-62);g.stroke();ci(-8,-52,1.8,'#c97a6a');ci(9,-58,2,'#c97a6a');for(let i=0;i<7;i++)ci(-7+i*2.4,-47+i%2*1.5,.8,'#4c5058')});po('#e8a0a0',-2.5,-59,2.5,-59,0,-56);po('#efe3a8',-1,-52,3,-52,1,-47);
 g.translate(-sh,-16);flat(()=>{for(let i=0;i<5;i++)ov(-14+i*7,-94+((t/9+i*17)%70),2,3.4,'#7fd0ff')});
 for(let i=-3;i<=3;i++)bx(i*13-2,-106,4,110,'#8b8794',1);bx(-48,-112,96,9,'#6e6a78');bx(-48,-2,96,8,'#6e6a78');bx(-34,-126,68,15,'#8a5a34');g.fillStyle='#fff3d6';g.font='700 10px sans-serif';g.textAlign='center';g.fillText('GOBLIN JAIL',0,-115);g.restore()}
const spr=(w,h,ox,oy,f)=>{const c=document.createElement('canvas'),k=1.5;c.width=w*k;c.height=h*k;const o=g;g=c.getContext('2d');g.scale(k,k);g.translate(ox,oy);f();g=o;return{c,w,h,ox,oy}};
let SP={};function makeSprites(){const tree=(a,b,s)=>spr(110,140,55,130,()=>{g.scale(s,s);shade(0,2,26,9);po('#6b4226',-6,2,-4,-34,4,-34,7,2);ci(-16,-48,19,a);ci(16,-50,19,a);ci(0,-70,24,a);ci(0,-50,22,a);flat(()=>{ci(-7,-76,11,b);ci(-19,-54,8,b);ci(11,-56,8,b)})});
 const pine=s=>spr(90,140,45,130,()=>{g.scale(s,s);shade(0,2,22,8);bx(-4,-14,8,16,'#5e3b22');for(let i=0;i<3;i++)po('#3d7f86',-28+i*7,-12-i*26,28-i*7,-12-i*26,0,-54-i*26);flat(()=>{for(let i=0;i<3;i++)po('#fff',-10+i*2,-39-i*26,10-i*2,-39-i*26,0,-53-i*26)})});
 const reed=()=>spr(70,90,35,82,()=>{shade(0,2,20,7);for(let i=0;i<6;i++){const x=-16+i*6.5,h=30+i%3*14;g.strokeStyle='#5c6e2e';g.lineWidth=3;g.beginPath();g.moveTo(x,2);g.quadraticCurveTo(x+3,-h/2,x+(i%2?6:-4),-h);g.stroke();OL=1.6;ov(x+(i%2?6:-4),-h-5,3.4,9,'#7a4a2a');OL=2.4}});
 const dead=()=>spr(100,120,50,112,()=>{shade(0,2,20,7);po('#4b4034',-7,2,-4,-50,-26,-78,-3,-62,2,-96,5,-62,28,-84,7,-48,8,2)});
 const rock=(a,b)=>spr(90,70,45,60,()=>{shade(0,2,30,9);po(a,-28,2,-22,-24,-4,-36,16,-28,28,2);flat(()=>po(b,-20,-22,-4,-33,2,-14,-14,-8))});
 const lava=()=>spr(90,90,45,80,()=>{shade(0,2,28,9);po('#4a1c1c',-26,2,-14,-30,-5,-24,4,-66,14,-22,26,2);flat(()=>po('#ff8a2b',-2,0,2,-34,6,0))});
 const bush=(a,b)=>spr(70,50,35,42,()=>{shade(0,2,20,6);ci(-12,-9,11,a);ci(12,-9,11,a);ci(0,-16,13,a);flat(()=>{ci(-3,-20,3,b);ci(10,-11,3,b);ci(-13,-10,3,b)})});
 const ice=()=>spr(80,90,40,80,()=>{shade(0,2,22,7);po('#8fd0ee',-16,2,-10,-34,-2,2);po('#c6ecfb',-6,2,3,-62,12,2);po('#8fd0ee',8,2,18,-28,22,2)});
 SP={0:[tree('#2f7a3d','#4fa552',1),tree('#3a8540','#66b45a',.82),tree('#c9742e','#eb9c45',.88),bush('#3a8540','#ff7a9a'),rock('#8d8a86','#aaa7a2')],1:[pine(1),pine(.8),ice(),rock('#b9cbd8','#e4eef5'),pine(.92)],2:[dead(),reed(),reed(),bush('#5d7032','#b98ae0'),tree('#4f6336','#66793f',.85)],3:[lava(),lava(),rock('#5a2622','#7d3a30'),dead(),rock('#3d1c20','#5a2622')],
 house:['#c9473f','#3f6fd1','#d98a2b','#7a4aa0'].map(c=>spr(150,150,75,138,()=>{shade(0,2,60,12);bx(-50,-58,100,60,'#f3dfb4',2);flat(()=>{for(let i=0;i<3;i++)bx(-50+i*46,-58,6,60,'#a5713e',0)});po(c,-64,-54,64,-54,34,-108,-34,-108);bx(20,-122,14,28,'#8d8494',1);bx(-12,-34,24,36,'#5b3320',2);bx(22,-42,18,18,'#ffe39a',1);bx(-40,-42,18,18,'#ffe39a',1)}))}}
function place(p,t,hot){g.save();g.translate(p.x,p.y);
 if(p.ash){shade(0,4,70,16);po('#2a1c20',-60,4,-30,-30,-26,-120,-80,-190,-20,-140,0,-210,14,-138,76,-178,28,-116,32,-28,62,4);flat(()=>{for(let i=-3;i<4;i++){const k=Math.sin(t/140+i*2)*8;po('#ff6b4a',i*20-13,6,i*20+13,6,i*20,-38-k);po('#ffc83d',i*20-7,6,i*20+7,6,i*20,-20-k)}})}
 else if(p.b===16){shade(0,4,60,14);bx(-52,-130,26,134,'#4b3a63');bx(26,-130,26,134,'#4b3a63');po('#5d4a78',-64,-126,64,-126,40,-160,-40,-160);flat(()=>{for(let i=0;i<5;i++){g.globalAlpha=.35;ov(0,-62,22-i*3,58-i*7+Math.sin(t/300+i)*3,hot?'#c06bff':'#3b2a55')}g.globalAlpha=1})}
 else if(p.v){for(const [a,b,i] of[[-120,-30,0],[115,-45,1],[-70,95,2]])g.drawImage(SP.house[(i+p.n.length)%4].c,a-60,b-110,120,120);shade(0,4,30,9);po('#8d8494',-16,4,-12,-60,0,-74,12,-60,16,4);flat(()=>{g.globalAlpha=.8;ci(0,-44,7+Math.sin(t/300)*1.5,'#7fe3ff');g.globalAlpha=1})}
 else if(p.b){shade(0,4,60,14);for(const s of[-1,1]){po('#5a4650',s*30,4,s*50,4,s*46,-58,s*34,-70);ci(s*41,-76,9,'#ff8a2b');flat(()=>ci(s*41,-80+Math.sin(t/110+s)*2,5,'#ffe873'))}ov(0,-34,17,15,'#fff3d6');flat(()=>{ci(-6,-36,5,INK);ci(6,-36,5,INK)});bx(-9,-24,18,10,'#fff3d6',2)}
 else{shade(0,4,48,12);bx(-36,-14,72,18,'#8d8494');bx(-30,-72,13,60,'#b8afc0');bx(17,-72,13,60,'#b8afc0');bx(-40,-86,80,16,'#8d8494');flat(()=>{g.globalAlpha=.3;ci(0,-42,20,'#7fe3ff');g.globalAlpha=1});ci(0,-42+Math.sin(t/400)*3,10,'#7fe3ff')}g.restore()}
