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
// ---------- gear you can see. Indexes follow the item name lists in client.js ----------
const gcol=(r,t)=>r===5?RB[Math.floor(t/140)%6]:RAR[r];
function weapon(i,r,t){const c=gcol(r,t),W='#8a5a34',M=r>2?'#e9f0ff':'#c3cad6';g.save();const s=1+r*.07;g.scale(s,s);
 [()=>{bx(-2,-30,4,36,M,2);ov(0,-40,8,12,M);flat(()=>ov(1,-39,4.5,8,'#8d95a5'))},
 ()=>{bx(-2,-56,4,74,W,1);po(M,2,-54,20,-60,23,-44,20,-30,2,-36);po(M,-2,-50,-11,-45,-2,-40);po(c,-3,-56,3,-56,0,-72)},
 ()=>{bx(-2,-38,4,44,M,2);g.fillStyle=M;g.beginPath();g.arc(9,-38,11,0,Math.PI);g.closePath();g.fill();st();ov(9,-38,11,3.5,'#c98a4a')},
 ()=>{bx(-1.5,-48,3,56,W,1);for(let k=0;k<6;k++)po(k%2?c:'#fff3d6',0,-64,-24+k*8,-40+Math.abs(k-2.5)*1.5,-16+k*8,-40+Math.abs(k-1.5)*1.5);flat(()=>ci(0,-65,2.4,INK))},
 ()=>{bx(-2.5,-14,6,22,W,2);po(M,-4,-14,-4,-46,20,-48,22,-18,6,-13);flat(()=>{ci(15,-41,2.6,INK);po('#fff8',-2,-42,2,-43,2,-17,-2,-17)})},
 ()=>{po('#a5713e',-3,6,-7,-10,-4,-18,-7,-28,-5,-38,-8,-50,8,-50,5,-38,7,-28,4,-18,7,-10,3,6);bx(-9,-55,18,7,'#7a4a2a',1)},
 ()=>{g.save();g.rotate(.06);ov(0,-24,7.5,31,'#d99a4e');flat(()=>{for(let k=0;k<5;k++){g.save();g.translate(0,-44+k*10);g.rotate(-.5);bx(-5,-1.5,10,3,'#f6d79a',1);g.restore()}});g.restore()},
 ()=>{bx(-2,-54,4,62,W,2);bx(-7,-46,14,38,'#e0b478',5);flat(()=>bx(-4,-43,3,32,'#f3d3a4',1))},
 ()=>{bx(-2,-40,4,58,W,1);bx(-12,-42,24,4,M,1);for(const k of[-11,0,11])po(M,k-3,-42,k+3,-42,k,-64-(k?0:5))},
 ()=>{po(W,-3,14,3,14,3,-44,0,-60,-3,-44);flat(()=>po('#f0dcb8',-2,-46,2,-46,0,-58))},
 ()=>{bx(-2,-28,4,44,W,1);po('#c08a4c',-7,-28,7,-28,9,-58,0,-66,-9,-58);flat(()=>bx(-6,-50,12,5,c,1))},
 ()=>{bx(-3,-32,6,40,'#ffcf4a',2);bx(-9,-36,18,6,'#ffcf4a',2);bx(-4,-52,8,17,'#fff8e8',1);const f=Math.sin(t/80)*2;po('#ff8a2b',-5,-52,0,-68-f,5,-52);flat(()=>po('#ffe873',-2.5,-52,0,-61-f,2.5,-52))},
 ()=>{po(M,-4,-2,-4,-46,0,-58,4,-46,4,-2);bx(-10,-4,20,5,c,1);bx(-2,0,4,10,W,1);flat(()=>po('#fff9',-1,-6,-1,-46,1,-50,1,-6))}][i%13]();
 flat(()=>{bx(-3.5,-6,7,4,c,1);if(r>2){g.globalAlpha=.8;for(let k=0;k<r;k++){const q=(t/700+k/r)%1;ci(Math.sin(k*4+t/300)*10,-8-q*56,2.4*(1-q)+.6,r===5?RB[k%6]:c)}g.globalAlpha=1}});g.restore()}
function armour(i,r,c,t){const q=gcol(r,t),long=c==='mage'||c==='cleric',B=long?-13:-26;g.save();
 if(c==='gay'){g.beginPath();g.rect(-22,-66,15,46);g.rect(7,-66,15,46);g.clip()}
 const body=(k,b=B)=>po(k,-14.5,-59,14.5,-59,b>-20?16:11,b,b>-20?-16:-11,b);
 [()=>{const k='#b0563f';po(k,-15,-59,-4,-59,-5,B,-13,B);po(k,15,-59,4,-59,5,B,13,B);flat(()=>{for(let j=0;j<4;j++){bx(-13,-54+j*8,8,2,'#e8b48a',0);bx(5,-54+j*8,8,2,'#e8b48a',0);ci(-4,-52+j*7,1.5,'#ffe26b')}})},
 ()=>{body('#aeb8c8',-28);flat(()=>{po('#dfe6f0',-10,-56,-2,-56,-3,-34,-8,-36);bx(-1,-57,2,28,'#7d879a',0)});bx(-11,-31,22,5,q,1)},
 ()=>{body('#4b6b4f',-30);po('#fff8e8',-4,-59,4,-59,0,-46);flat(()=>{for(let j=0;j<3;j++)ci(0,-43+j*5,1.6,'#ffe26b');bx(5,-40,6,2,q,0)})},
 ()=>{body('#8c3f78',-12);po('#fff3d6',-8,-59,-2,-59,-1,-34,-4,-34);po('#fff3d6',8,-59,2,-59,1,-34,4,-34);bx(-12,-35,24,5,q,1)},
 ()=>{body('#8d97a8',-22);flat(()=>{for(let y=-56;y<-24;y+=4)for(let x=-10;x<=10;x+=4)ci(x+(y/4&1)*2,y,1.1,'#dbe2ec')});bx(-12,-31,24,4,W2,1)},
 ()=>{po('#d8d2c4',-9,-59,9,-59,10,-14,0,-9,-10,-14);flat(()=>{ci(0,-42,6,q);po('#fff',-3,-42,0,-47,3,-42,0,-37)})},
 ()=>{body('#ffd23d',-14);flat(()=>{bx(-1,-58,2,44,'#c99a1c',0);for(let j=0;j<4;j++)ci(4,-52+j*10,1.7,'#8a6410')});bx(-15,-61,30,5,'#ffe27a',2)},
 ()=>{body('#b9803f',-27);flat(()=>{g.strokeStyle='#7d5222';g.lineWidth=1.7;g.beginPath();g.moveTo(-9,-46);g.quadraticCurveTo(-4,-41,0,-46);g.quadraticCurveTo(4,-41,9,-46);g.moveTo(0,-45);g.lineTo(0,-30);g.stroke()});bx(-11,-31,22,5,q,1)}][i%8]();g.restore();
 if(r>0)flat(()=>{g.strokeStyle=q;g.lineWidth=2;g.beginPath();g.moveTo(-14,-59);g.lineTo(-6,-59);g.moveTo(6,-59);g.lineTo(14,-59);g.stroke()});
 if(r>1)for(const s of[-1,1]){ov(s*16,-58,6+r*.7,5+r*.5,q,s*.4);if(r>2)po(q,s*14,-61,s*21,-60,s*(23+r),-72-r)}}
const W2='#6b4226',BOOT=[['#3f7a4a',13],['#b4bdcb',14],['#e0a84a',7],['#ff9ac4',7],['#565e70',15],['#b07a45',4],['#7a3f22',8]];
function charm(i,r,t){const q=gcol(r,t);if(i===2){flat(()=>{g.strokeStyle='#ffcf4a';g.lineWidth=1.8;g.beginPath();g.arc(5,-73,4.4,0,7);g.moveTo(8,-70);g.lineTo(11,-60);g.stroke();g.globalAlpha=.4;ci(5,-73,3.6,'#bfe6ff');g.globalAlpha=1})}
 else if(i===5){g.save();g.translate(-13,-60);g.scale(.32,.32);goose(0,0,1,t,0);g.restore()}
 else{const y=-50+Math.sin(t/300);flat(()=>{g.strokeStyle='#ffcf4a';g.lineWidth=1.4;g.beginPath();g.moveTo(-5,-61);g.lineTo(0,y-3);g.lineTo(5,-61);g.stroke()});const o=OL;OL=1.4;if(i===0)po(q,0,y+5,-5,y-1,-2,y-4,0,y-2,2,y-4,5,y-1);else if(i===1)po('#fff8e8',-3,y-4,3,y-4,2,y+5,0,y+1,-2,y+5);else if(i===4)po('#ffcf4a',-2,y-4,2,y-4,5,y+4,-5,y+4);else ci(0,y,4,q);OL=o}
 if(r>2)flat(()=>{const a=t/600;g.globalAlpha=.9;for(let k=0;k<r-1;k++)ci(Math.cos(a+k*6.28/(r-1))*26,-46+Math.sin(a+k*6.28/(r-1))*9,3,r===5?RB[k]:q);g.globalAlpha=1})}
function hero(x,y,o){const{c,t}=o,run=o.mv?Math.sin(t/75):0,idle=Math.sin(t/420)*1.2,gay=c==='gay';let f=o.f||1;
 g.save();g.translate(x,y);shade(0,2,19,7);
 if(gay&&!o.d){flat(()=>{g.globalAlpha=.8;for(let i=0;i<6;i++){const a=t/500+i*1.05;ov(Math.cos(a)*30,-36+Math.sin(a*1.3)*34,3,3,RB[i])}g.globalAlpha=1});
  if(!o.r)for(let i=0;i<11;i++){const a=-Math.PI*(.06+i*.088)+Math.sin(t/500+i)*.025,l=74+Math.sin(t/260+i)*3,X=Math.cos(a)*l,Y=-30+Math.sin(a)*l;flat(()=>{g.strokeStyle=RB[i%6];g.lineWidth=4;g.beginPath();g.moveTo(0,-34);g.lineTo(X,Y);g.stroke()});ov(X,Y,8,12,RB[i%6],a+1.571);flat(()=>{ci(X,Y,4.5,RB[(i+3)%6]);ci(X,Y,2,'#fff')})}}
 if(o.b===1&&!o.d)flat(()=>{for(let i=-3;i<3;i++)for(let j=-1;j<2;j++){g.globalAlpha=.55;g.fillStyle=RB[((i+j*2+Math.floor(t/220))%6+6)%6];g.beginPath();g.ellipse(i*18+9,j*11+2,9,5.5,0,0,7);g.fill()}for(let i=0;i<6;i++){const a=t/600+i*1.047;g.globalAlpha=.2;po(RB[i],0,-150,Math.cos(a)*88-14,6+Math.sin(a)*16,Math.cos(a)*88+14,6+Math.sin(a)*16)}g.globalAlpha=1});
 if(o.b===1&&!o.d){bx(-1,-172,2,16,'#bbb',0);ci(0,-150,13,'#dfe6f5');flat(()=>{for(let i=0;i<14;i++)bx(-9+(i*5)%18,-160+Math.floor(i/4)*5,3.6,3.6,RB[(i+Math.floor(t/110))%6],0)})}
 if(o.d){g.rotate(1.45);g.globalAlpha=.75}
 if(o.r)g.rotate((t/60)%6.28*f),g.translate(0,18);
 if(o.b===2){flat(()=>{g.globalAlpha=.32;ci(0,-64,62,'#c8102e');g.globalAlpha=.85;ci(0,-64,50,'#7d0a1e');ci(-14,-76,9,'#5d0716');ci(17,-50,12,'#5d0716');g.globalAlpha=1;g.strokeStyle='#ff2742';g.lineWidth=2.5;for(const q of[36,46]){g.beginPath();g.ellipse(0,2,q,q*.36,0,0,7);g.stroke()}g.beginPath();for(let i=0;i<=5;i++){const a=i*2.513+t/900;g[i?'lineTo':'moveTo'](Math.cos(a)*36,2+Math.sin(a)*13)}g.stroke();for(let i=0;i<12;i++){const X=-34+i*6.2,h=22+Math.sin(t/90+i*2)*11;po(i%2?'#160a1c':'#4a0a2a',X-6,4,X+6,4,X+Math.sin(t/120+i)*4,-h)}});for(let i=0;i<5;i++){const a=t/420+i*1.257,X=Math.cos(a)*58,Y=-62+Math.sin(a)*24,w=Math.sin(t/60+i*2)*7,d=Math.sin(a)>0?-1:1;OL=1.2;po('#0f0b14',X-13,Y-w-2,X,Y,X+13,Y-w-2,X+4,Y+4,X-4,Y+4);OL=2.4;flat(()=>ci(X+d*4,Y,1.4,'#ff2742'))}}
 if(o.b===1){g.rotate(Math.sin(t/110)*.2);g.translate(0,-Math.abs(Math.sin(t/110))*12);f=Math.sin(t/240)<0?-1:1}
 g.scale(f,1);const by=-Math.abs(run)*2.5+idle*.4,wv=i=>Math.sin(t/190+i*.55)*4;
 // capes
 if(gay)for(let i=5;i>=0;i--)po(RB[i],-3,-56+by,-26-i*4+wv(i),-6+i,-14-i*4+wv(i+1),2,2,-22);
 if(c==='edge')po('#4a0f1e',0,-58+by,-28+wv(0),-8,-20+wv(1),-13,-15+wv(2),1,-7,-9,2,-1,4,-30);
 if(c==='knight')po('#b8323c',-2,-56+by,-20+wv(0),-6,-4,-2,3,-30);
 if(o.g&&!gay){const h={knight:'#b5542a',mage:'#ece6f4',cleric:'#2a1a12',edge:'#17121f'}[c],l=run*3;po(h,3,-83,-9,-82,-15+wv(0)*.5,-62+by,-19+wv(1)-l,-40+by,-10+wv(2)-l,-30+by,-4,-52+by)}
 // long legs, boots
 const L={knight:['#9aa3b2','#6d7686'],mage:['#3a2360','#5b3a24'],cleric:['#e9dfc6','#8a5a34'],edge:['#1b1622','#0d0a12'],gay:['#ff4fa3','#ffffff']}[c]||['#555','#333'];
 for(const s of[-1,1]){g.save();g.translate(s*5,-28+by);g.rotate(run*s*.55);bx(-4,0,8,21,L[0]);if(o.k){const[bc,bh]=BOOT[o.k[4]%7],br=o.k[5];bx(-5,26-bh,12,bh,bc);if(o.k[4]%7===3)ci(6,20,3.5,'#fff');if(o.k[4]%7===4)po(bc,6,19,15,26,6,26);flat(()=>{if(br)bx(-5,26-bh,12,2.6,gcol(br,t),0)});if(gay)bx(-5,23,12,6,'#fff')}else bx(-5,18,12,gay?11:8,L[1]);if(gay)flat(()=>{for(let i=0;i<3;i++)bx(-4,20+i*3,10,3,RB[(i*2+(s>0?1:0))%6],0)});g.restore()}
 g.translate(0,by);
 // torso: broad adult shoulders
 if(c==='mage'){po('#6d38b5',-12,-58,12,-58,17,-10,-17,-10);po('#ffcf4a',-3,-58,3,-58,4,-10,-4,-10)}
 else if(c==='cleric'){po('#fff7e2',-13,-58,13,-58,15,-12,-15,-12);bx(-4,-56,8,44,'#e8b63a',1);bx(-13,-38,26,5,'#a56a2f',1)}
 else if(c==='edge'){po('#231c2e',-14,-59,14,-59,10,-26,-10,-26);flat(()=>{po('#c8203f',-2,-56,3,-56,1,-28,-1,-28)});for(const s of[-1,1])po('#6b6478',s*9,-59,s*20,-66,s*16,-54)}
 else if(gay){po('#e8b088',-14,-58,14,-58,9,-26,-9,-26);flat(()=>{g.strokeStyle='#a8683f';g.lineWidth=1.6;g.beginPath();g.moveTo(-6,-46);g.quadraticCurveTo(0,-42,6,-46);g.moveTo(0,-44);g.lineTo(0,-30);g.stroke()});for(const s of[-1,1]){po('#ff2f92',s*15,-60,s*5,-59,s*8,-27,s*13,-27);flat(()=>{for(let i=0;i<5;i++)ci(s*(9+i%2*3),-54+i*6,1.7,(Math.floor(t/120)+i)%3?'#ffd0ea':'#fff')})}bx(-10,-29,20,5,'#ffdf3f',1);for(const s of[-1,1])for(let i=0;i<3;i++)ov(s*(15+i*2),-58+i*4,6,4,RB[(i+(s>0?3:0))%6],s*.5)}
 else{po('#7f8da3',-15,-60,15,-60,11,-26,-11,-26);bx(-10,-56,20,18,'#aab6c8');po('#3f6fd1',-7,-38,7,-38,5,-16,-5,-16);for(const s of[-1,1])ci(s*15,-57,6.5,'#c6cfdd')}
 if(o.k){if(o.k[3]!==9)armour(o.k[2],o.k[3],c,t);if(gay)for(let i=0;i<13;i++){const a=i/12;ci(-17+a*34,-60+Math.sin(a*3.14)*9+Math.sin(t/160+i)*1.2,4.6,RB[(i+Math.floor(t/300))%6])}}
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
 if(o.k&&o.k[7]!==9)charm(o.k[6],o.k[7],t);
 // weapon arm
 const sw=o.sw<200?-1.3+o.sw/200*2.5:.25+run*.15;g.translate(13,-52);g.rotate(sw);const gl=o.w>0?RAR[o.w]:null;if(gl)flat(()=>{g.globalAlpha=.4;ov(4,-20,9,26,gl);g.globalAlpha=1});
 if(o.k&&o.w!==5){weapon(o.k[0],o.k[1],t);if(c==='edge')flat(()=>{for(let i=0;i<5;i++){g.globalAlpha=.55;ci(Math.sin(t/130+i*2)*7,-6-((t/14+i*13)%56),3.4,i%2?'#ff2742':'#1a0f22')}g.globalAlpha=1});if(c==='mage'||c==='cleric'||gay){const Y=-68+Math.sin(t/250)*3;flat(()=>{g.globalAlpha=.35;ci(0,Y,11,gay?RB[Math.floor(t/150)%6]:c==='mage'?'#7fe3ff':'#ffe88a');g.globalAlpha=1});ci(0,Y,5.5,gay?RB[Math.floor(t/150)%6]:c==='mage'?'#7fe3ff':'#ffe88a')}}
 else if(o.w===5){shrimp(4,-26,1.5)}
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
'Dread Herald'(t){flat(()=>{g.globalAlpha=.35;for(let i=0;i<7;i++)ci(Math.sin(t/300+i*2)*26,-10-((t/18+i*12)%70),9,'#7a1f6a');g.globalAlpha=1});po('#2a0f2e',-23,2,-14,-6,-5,3,4,-5,13,3,23,-3,15,-48,-15,-48);po('#4a1a50',-6,0,-7,-44,7,-44,6,0);for(const s of[-1,1]){po('#e8e0d0',s*7,-62,s*20,-74,s*18,-90,s*24,-78,s*34,-88,s*25,-70,s*11,-58);ci(s*25,-30+Math.sin(t/220+s)*5,6,'#e8e0d0')}ov(0,-54,11,14,'#e8e0d0');flat(()=>{ov(-4,-56,3.4,5,INK);ov(5,-56,3.4,5,INK);ci(-4,-56,1.8,'#ff4adf');ci(5,-56,1.8,'#ff4adf');po(INK,-1,-49,2,-49,.5,-45)});bx(24,-78,4,86,'#4a2f22',1);po('#c3cad6',26,-78,52,-70,56,-52,40,-64,26,-66)},
'Golden Duck'(t){flat(()=>{g.globalAlpha=.3;ci(0,-16,30,'#ffe873');g.globalAlpha=1});ov(-3,-13,18,12,'#ffd23d');po('#ffd23d',-16,-16,-30,-26,-14,-6);ci(12,-28,9,'#ffd23d');po('#ff8a2b',19,-30,31,-26,19,-23);eye(14,-30);po('#fff3a0',5,-35,4,-44,10,-39,13,-46,16,-39,21,-43,19,-34)}};
function eye(x,y,c='#fff'){const o=OL;OL=1.3;ci(x,y,3.2,c);OL=0;ci(x+1,y,1.5,INK);OL=o}
function keyFont(x,y,t){g.save();g.translate(x,y);shade(0,4,38,10);po('#8d8494',-30,4,-20,-26,20,-26,30,4);bx(-26,-36,52,12,'#b8afc0');flat(()=>{g.globalAlpha=.3;ci(0,-62,26+Math.sin(t/300)*3,'#ffb52e');g.globalAlpha=1});g.translate(0,-62+Math.sin(t/420)*4);g.rotate(Math.sin(t/700)*.15);po('#ffcf4a',-13,-10,0,-20,13,-10,13,8,0,18,-13,8);po('#c06bff',-6,-4,0,-10,6,-4,6,4,0,9,-6,4);g.restore()}
function goose(x,y,f,t,mv,uni){g.save();g.translate(x,y);g.scale(f,1);shade(0,2,30,9);const r=mv?Math.sin(t/70):0;for(const s of[-1,1]){g.save();g.translate(s*6,-12);g.rotate(r*s*.6);bx(-2,0,4,13,'#ff9130',1);po('#ff9130',-4,14,10,14,3,9);g.restore()}ov(-4,-24+r,28,16,'#fbfaf5');po('#e4e2da',-14,-32,-40,-36,-24,-18);po('#fbfaf5',14,-28,22,-70,33,-70,27,-20);ov(29,-74,9,7.5,'#fbfaf5');po('#ff9130',36,-78,52,-73,36,-69);eye(31,-76,'#ffdf3f');if(uni){for(let i=0;i<7;i++)ov(15+i*1.6-(i%2)*2,-34-i*6.6+Math.sin(t/150+i)*1.4,8,5,RB[i%6],-.8);for(let i=0;i<6;i++)po(RB[i],-26,-28,-52-Math.sin(t/170+i*.6)*5,-46+i*6,-46,-38+i*6);OL=1.6;po('#ffd23d',33,-82,40,-104,40,-79);OL=2.4}flat(()=>po(INK,26,-83,36,-80,35,-78));g.restore()}
function shrimp(x,y,s){g.save();g.translate(x,y);g.scale(s,s);for(let i=0;i<6;i++){const a=-2.4+i*.55;ci(Math.cos(a)*13,Math.sin(a)*13,7.5-i*.7,i%2?'#ff9d7a':'#ff7f5c')}eye(-13,-12);g.strokeStyle='#ff7f5c';g.lineWidth=2;g.beginPath();g.moveTo(-14,-14);g.quadraticCurveTo(-26,-26,-32,-12);g.moveTo(-14,-14);g.quadraticCurveTo(-20,-32,-32,-28);g.stroke();g.restore()}
function chest(x,y,t,op,col){g.save();g.translate(x,y);flat(()=>{const h=op?90:210,k=g.createLinearGradient(0,-h,0,0);k.addColorStop(0,'#ffc83d00');k.addColorStop(1,'#ffc83dbb');g.fillStyle=k;g.fillRect(-26,-h,52,h);g.globalAlpha=.3;ov(0,0,60+Math.sin(t/200)*5,20,'#ffc83d');g.globalAlpha=1});shade(0,3,46,12);const s=op?0:Math.sin(t/60)*(t%1600<350?2.5:0);g.translate(s,0);bx(-38,-34,76,38,'#8c3f78');bx(-38,-34,10,38,'#ffcf4a',2);bx(28,-34,10,38,'#ffcf4a',2);if(op){flat(()=>bx(-32,-36,64,10,'#ffe873',2));bx(-40,-74,80,22,'#a5528f',9)}else{bx(-41,-58,82,26,'#a5528f',11);bx(-41,-58,11,26,'#ffcf4a',5);bx(30,-58,11,26,'#ffcf4a',5);bx(-9,-42,18,20,'#ffcf4a');flat(()=>ci(0,-33,4,INK))}g.restore()}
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
