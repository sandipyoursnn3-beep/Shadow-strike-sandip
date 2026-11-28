import Phaser from 'phaser';
const W=1280,H=720,GY=640;
const DS={coins:0,best:0,dmg:0,msn:1};
const load=()=>{try{return Object.assign({},DS,JSON.parse(localStorage.getItem('ss')||'{}'))}catch(e){return {...DS}}};
const save=d=>{try{localStorage.setItem('ss',JSON.stringify(d))}catch(e){}};
let AC,vol=1;
function sfx(f,d=.1,t='square',v=.07,sl=0){if(!vol)return;try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const n=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();o.type=t;o.frequency.setValueAtTime(f,n);if(sl)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+sl),n+d);g.gain.setValueAtTime(v,n);g.gain.exponentialRampToValueAtTime(.001,n+d);o.connect(g);g.connect(AC.destination);o.start();o.stop(n+d)}catch(e){}}
// n name, d damage, r ms between shots, m mag, rl reload ms, s speed, p pellets, sp spread, c color, f pitch, rk rocket, rc recoil
const WP=[
{n:'Neon Pistol',d:18,r:320,m:12,rl:800,s:950,p:1,sp:.02,c:0x00ffff,f:600,rc:60},
{n:'Plasma SMG',d:9,r:90,m:30,rl:1200,s:1000,p:1,sp:.09,c:0x33ccff,f:420,rc:30},
{n:'Cyber Rifle',d:16,r:140,m:24,rl:1400,s:1200,p:1,sp:.04,c:0x66ff99,f:300,rc:50},
{n:'Neon Shotgun',d:11,r:750,m:6,rl:1500,s:900,p:6,sp:.22,c:0xffaa00,f:150,rc:260},
{n:'Energy Sniper',d:90,r:1100,m:5,rl:1800,s:2200,p:1,sp:0,c:0xff44ff,f:200,rc:200},
{n:'Laser Rifle',d:12,r:70,m:50,rl:1600,s:1800,p:1,sp:.015,c:0xff3355,f:900,rc:20},
{n:'Rocket Launcher',d:70,r:1200,m:3,rl:2200,s:650,p:1,sp:0,c:0xff6600,f:90,rk:1,rc:300}];
const UNLOCK=[0,100,250,450,700,1000,1500];
// hp, speed, range, cooldown, damage, color, size, coin, melee
const ET=[
{n:'Rifle',hp:40,sp:70,rg:420,cd:1100,dm:8,c:0xff00ff,sz:1,cn:5},
{n:'Runner',hp:25,sp:210,rg:50,cd:700,dm:10,c:0xff66cc,sz:.9,cn:4,ml:1},
{n:'Tank',hp:150,sp:45,rg:320,cd:900,dm:10,c:0xaa00ff,sz:1.35,cn:12},
{n:'Sniper',hp:30,sp:45,rg:800,cd:2200,dm:22,c:0xff3399,sz:1,cn:10},
{n:'Elite',hp:90,sp:130,rg:360,cd:520,dm:9,c:0xdd44ff,sz:1.1,cn:15},
{n:'BOSS',hp:1000,sp:55,rg:500,cd:650,dm:12,c:0xff0066,sz:2.3,cn:150,boss:1}];
const TH=[['Neon Cyber City',0x050816,0x00ffff],['Abandoned Factory',0x140808,0xff8800],['Shadow Military Base',0x08120a,0x44ff66],['Underground Lab',0x0a0618,0xaa44ff],['Cyber Desert',0x160a12,0xff3399]];
const PL=[{x:200,y:500,w:260},{x:820,y:500,w:260},{x:510,y:370,w:260}];
const MS=[{goal:3,th:0},{goal:5,th:2},{goal:8,th:4}];
function man(g,x,y,c,a,t,sz,hit,gc,gl){const col=hit?0xffffff:c,sy=y-50*sz,hx=x+Math.cos(a)*20*sz,hy=sy+Math.sin(a)*20*sz,sw=Math.sin(t)*14*sz;
for(const [w,al] of [[9*sz,.18],[3*sz,1]]){g.lineStyle(w,col,al);g.strokeCircle(x,y-62*sz,9*sz);g.beginPath();g.moveTo(x,y-53*sz);g.lineTo(x,y-30*sz);g.moveTo(x,y-30*sz);g.lineTo(x+sw,y);g.moveTo(x,y-30*sz);g.lineTo(x-sw,y);g.moveTo(x,sy);g.lineTo(hx,hy);g.strokePath()}
g.lineStyle(4*sz,gc,1);g.beginPath();g.moveTo(hx,hy);g.lineTo(hx+Math.cos(a)*gl*sz,hy+Math.sin(a)*gl*sz);g.strokePath()}
class Menu extends Phaser.Scene{constructor(){super('Menu')}
create(){const s=this.s=load();this.cameras.main.setBackgroundColor(0x050816);const g=this.add.graphics();
for(let i=0;i<20;i++){g.fillStyle(0x00ffff,.05);g.fillRect(i*70,H-80-((i*53)%300),50,400)}
g.lineStyle(2,0x00ffff,.6);g.lineBetween(0,GY,W,GY);
this.add.text(W/2,90,'SHADOW STRIKE',{fontFamily:'Impact, Arial Black, sans-serif',fontSize:'96px',color:'#00ffff',stroke:'#ff00ff',strokeThickness:4}).setOrigin(.5).setShadow(0,0,'#00ffff',30,true,true);
this.add.text(W/2,165,`Coins ${s.coins}   Best score ${s.best}   Damage Lv ${s.dmg}`,{fontFamily:'Arial',fontSize:'24px',color:'#66ff99'}).setOrigin(.5);
const B=(x,y,l,cb,on=true)=>{const t=this.add.text(x,y,l,{fontFamily:'Arial Black',fontSize:'28px',color:on?'#fff':'#556',backgroundColor:on?'#1a0a3a':'#0a0a1a',padding:{x:22,y:12}}).setOrigin(.5);if(on){t.setInteractive({useHandCursor:true}).on('pointerdown',()=>{sfx(700,.08);cb()});t.on('pointerover',()=>t.setColor('#0ff'));t.on('pointerout',()=>t.setColor('#fff'))}return t};
B(W/2,260,'Survival mode',()=>this.scene.start('Game',{mode:'s'}));
[1,2,3].forEach((n,i)=>B(W/2-280+i*280,350,s.msn>=n?`Mission ${n} (${MS[n-1].goal} waves)`:`Mission ${n} locked`,()=>this.scene.start('Game',{mode:'m',msn:n}),s.msn>=n));
const cost=100+s.dmg*80;B(W/2,450,`Upgrade damage +10%  (${cost} coins)`,()=>{if(s.coins>=cost){s.coins-=cost;s.dmg++;save(s);this.scene.restart()}else sfx(150,.2,'sawtooth')});
B(W/2,540,vol?'Sound: on':'Sound: off',()=>{vol=vol?0:1;this.scene.restart()});
this.add.text(W/2,640,'Weapons unlock by best score: '+WP.map((w,i)=>`${w.n} ${UNLOCK[i]}`).join(' | '),{fontFamily:'Arial',fontSize:'15px',color:'#99a',wordWrap:{width:1200},align:'center'}).setOrigin(.5)}}
class Game extends Phaser.Scene{constructor(){super('Game')}
init(d){this.mode=d.mode;this.msn=d.msn||1}
create(){this.s=load();this.g=this.add.graphics();this.cameras.main.setBackgroundColor(0x050816);
this.p={x:W/2,y:GY,vx:0,vy:0,hp:100,face:1,a:0,wi:0,ammo:0,rl:0,next:0,air:0,t:0};
this.wp=WP.map((w,i)=>i).filter(i=>this.s.best>=UNLOCK[i]);this.p.wi=0;this.p.ammo=WP[0].m;
this.en=[];this.bl=[];this.eb=[];this.pt=[];this.score=0;this.coins=0;this.wave=1;this.queue=this.startQ(1);this.spT=0;this.state='play';this.prev={};this.shake=0;
const f={fontFamily:'monospace',fontSize:'22px',color:'#0ff'};
this.hud=this.add.text(20,40,'',f);this.msg=this.add.text(W/2,250,'',{fontFamily:'Impact',fontSize:'60px',color:'#fff',align:'center'}).setOrigin(.5).setShadow(0,0,'#0ff',20,true,true);
this.add.text(1235,38,'II',{fontFamily:'Arial Black',fontSize:'30px',color:'#0ff'}).setOrigin(.5);
this.bt=[{k:'fire',x:1130,y:590,r:75,l:'FIRE',c:0xff0066},{k:'jump',x:980,y:630,r:55,l:'JUMP',c:0x00ffff},{k:'rel',x:1200,y:440,r:45,l:'R',c:0x66ff99},{k:'swap',x:1060,y:460,r:45,l:'SWAP',c:0xffaa00}];
this.bt.forEach(b=>this.add.text(b.x,b.y,b.l,{fontFamily:'Arial Black',fontSize:'20px',color:'#fff'}).setOrigin(.5));
this.input.addPointer(3);this.k=this.input.keyboard.addKeys('A,D,W,S,SPACE,R,Q,P,LEFT,RIGHT,UP');
this.input.on('pointerdown',p=>{if(this.state!=='play'&&this.state!=='pause'){if(this.t0&&this.time.now-this.t0>800)this.scene.start('Menu')}else if(Math.hypot(p.x-1235,p.y-38)<35)this.togglePause()});
this.sync()}
togglePause(){this.state=this.state==='play'?'pause':'play';this.msg.setText(this.state==='pause'?'PAUSED':'')}
startQ(w){const q=[];if(w%5===0&&(this.mode==='s'||w===MS[this.msn-1].goal))q.push(5);const n=4+w*2;for(let i=0;i<n;i++){const mx=w<2?1:w<3?2:w<4?3:w<6?4:5;q.push(Math.floor(Math.random()*mx))}return q}
sync(){const t=TH[this.mode==='s'?Math.floor((this.wave-1)/3)%5:MS[this.msn-1].th];this.th=t}
spawn(ty){const T=ET[ty],side=Math.random()<.5?-1:1;this.en.push({T,ty,x:side<0?-40:W+40,y:GY,hp:T.hp*(1+this.wave*.06),mx:T.hp*(1+this.wave*.06),cd:600+Math.random()*600,hit:0,t:0,a:0,face:-side});if(T.boss){sfx(80,.8,'sawtooth',.12,40);this.flash('BOSS INCOMING',1500)}}
flash(s,ms){this.msg.setText(s);this.time.delayedCall(ms,()=>{if(this.state==='play')this.msg.setText('')})}
burst(x,y,c,n,sp=250){for(let i=0;i<n;i++){const a=Math.random()*6.283,v=Math.random()*sp;this.pt.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,l:.4+Math.random()*.3,c})}}
dmgTxt(x,y,v,c='#fff'){const t=this.add.text(x,y-60,''+Math.round(v),{fontFamily:'Arial Black',fontSize:'20px',color:c}).setOrigin(.5);this.tweens.add({targets:t,y:y-110,alpha:0,duration:600,onComplete:()=>t.destroy()})}
reload(){const p=this.p,w=WP[p.wi];if(p.rl||p.ammo===w.m)return;p.rl=w.rl;sfx(250,.15,'triangle',.08);this.time.delayedCall(w.rl*.7,()=>sfx(400,.1,'triangle',.08))}
swap(){const p=this.p,i=(this.wp.indexOf(p.wi)+1)%this.wp.length;p.wi=this.wp[i];p.ammo=WP[p.wi].m;p.rl=0;sfx(500,.1,'sine')}
shoot(){const p=this.p,w=WP[p.wi],now=this.time.now;if(p.rl||now<p.next)return;if(p.ammo<=0){this.reload();return}
p.ammo--;p.next=now+w.r;const mx=p.x+Math.cos(p.a)*34,my=p.y-50+Math.sin(p.a)*34;
for(let i=0;i<w.p;i++){const a=p.a+(Math.random()-.5)*w.sp*2;this.bl.push({x:mx,y:my,vx:Math.cos(a)*w.s,vy:Math.sin(a)*w.s,w,l:1.6,px:mx,py:my})}
p.vx-=Math.cos(p.a)*w.rc;this.burst(mx,my,w.c,6,150);this.shake=Math.max(this.shake,w.rc/60);sfx(w.f,.12,w.rk?'sawtooth':'square',.07,-w.f*.6)}
boom(x,y,w){this.burst(x,y,0xff6600,40,420);this.shake=8;sfx(70,.5,'sawtooth',.12,-30);this.en.forEach(e=>{if(Math.hypot(e.x-x,e.y-30-y)<130)this.hurt(e,w.d*(1+this.s.dmg*.1))})}
hurt(e,d){e.hp-=d;e.hit=.08;this.dmgTxt(e.x,e.y-30*e.T.sz,d);sfx(200,.06,'sawtooth',.05);if(e.hp<=0&&!e.dead){e.dead=1;this.score+=e.T.cn*10;this.coins+=e.T.cn;this.burst(e.x,e.y-30,e.T.c,30,320);sfx(120,.3,'sawtooth',.1,-60);if(e.T.boss)this.shake=10}}
end(win){this.state=win?'win':'over';const s=this.s;s.coins+=this.coins;s.best=Math.max(s.best,this.score);if(win)s.msn=Math.max(s.msn,Math.min(3,this.msn+1));save(s);this.msg.setText((win?'MISSION COMPLETE':'GAME OVER')+`\nScore ${this.score}   +${this.coins} coins\nTap to continue`).setFontSize(44);this.t0=this.time.now;sfx(win?800:100,.6,'triangle',.1)}
update(time,dt){const d=Math.min(dt,50)/1000,p=this.p,g=this.g,th=this.th;g.clear();this.sync();
const ptrs=this.input.manager.pointers.filter(q=>q.isDown);let jx=0,jy=0,fire=false,touch=false;const dn={};
for(const q of ptrs){let onb=false;for(const b of this.bt)if(Math.hypot(q.x-b.x,q.y-b.y)<b.r+10){dn[b.k]=1;onb=true}
if(!onb&&q.wasTouch&&q.downX<W*.5){touch=true;jx=Phaser.Math.Clamp((q.x-q.downX)/60,-1,1);jy=Phaser.Math.Clamp((q.y-q.downY)/60,-1,1);g.lineStyle(3,0x00ffff,.5);g.strokeCircle(q.downX,q.downY,60);g.fillStyle(0x00ffff,.4);g.fillCircle(q.x,q.y,26)}
else if(!onb&&!q.wasTouch&&Math.hypot(q.x-1235,q.y-38)>40)fire=true}
const K=this.k;touch=touch||ptrs.some(q=>q.wasTouch);if(dn.fire)fire=true;
const edge=(n,v)=>{const r=v&&!this.prev[n];this.prev[n]=v;return r};
const jump=edge('j',!!dn.jump||K.W.isDown||K.SPACE.isDown||K.UP.isDown||jy<-.7),rel=edge('r',!!dn.rel||K.R.isDown),sw=edge('s',!!dn.swap||K.Q.isDown);
if(edge('p',K.P.isDown))this.togglePause();
// background
g.fillStyle(th[1],1);g.fillRect(0,0,W,H);
for(let l=0;l<2;l++)for(let i=0;i<16;i++){const x=((i*110-p.x*(.04+l*.04))%1400+1400)%1400-60,h=80+((i*53+l*31)%240)*(1+l*.5);g.fillStyle(th[2],.05+l*.04);g.fillRect(x,GY-h,60+l*20,h)}
g.lineStyle(2,th[2],.8);g.lineBetween(0,GY,W,GY);g.fillStyle(th[2],.07);g.fillRect(0,GY,W,H-GY);
PL.forEach(q=>{g.fillStyle(th[2],.12);g.fillRect(q.x,q.y,q.w,10);g.lineStyle(2,th[2],1);g.strokeRect(q.x,q.y,q.w,10)});
if(this.state!=='play'){this.drawAll(g,th);return}
// player
const dir=(K.D.isDown||K.RIGHT.isDown?1:0)-(K.A.isDown||K.LEFT.isDown?1:0)+(touch?jx:0),mv=Phaser.Math.Clamp(dir,-1,1);
p.vx+=(mv*340-p.vx)*Math.min(1,d*9);if(mv)p.face=mv>0?1:-1;p.t+=Math.abs(p.vx)*d*.04;
const py=p.y;p.vy+=2000*d;p.x=Phaser.Math.Clamp(p.x+p.vx*d,20,W-20);p.y+=p.vy*d;
if(p.y>=GY){p.y=GY;p.vy=0;p.air=0}PL.forEach(q=>{if(p.vy>=0&&py<=q.y&&p.y>=q.y&&p.x>q.x-10&&p.x<q.x+q.w+10){p.y=q.y;p.vy=0;p.air=0}});
const ground=p.vy===0;if(jump&&(ground||p.air<(this.s.best>=500?2:1)&&p.air>0)){p.vy=-820;p.air=ground?1:p.air+1;sfx(400,.12,'sine',.06,300)}
if(p.air===0&&!ground)p.air=1;
// aim
let tgt=null,bd=1e9;this.en.forEach(e=>{const dd=Math.abs(e.x-p.x);if(dd<bd){bd=dd;tgt=e}});
if(touch||!this.input.activePointer.active&&false){p.a=tgt?Math.atan2(tgt.y-35*tgt.T.sz-(p.y-50),tgt.x-p.x):(p.face>0?0:Math.PI)}
else{const m=this.input.activePointer;p.a=Math.atan2(m.y-(p.y-50),m.x-p.x)}
if(Math.cos(p.a)!==0)p.face=Math.cos(p.a)>0?1:-1;
if(sw)this.swap();if(rel)this.reload();if(fire||this.input.activePointer.isDown&&!touch&&Math.hypot(this.input.activePointer.x-1235,this.input.activePointer.y-38)>40)this.shoot();
if(p.rl>0){p.rl-=dt;if(p.rl<=0){p.rl=0;p.ammo=WP[p.wi].m}}
// waves
this.spT-=d;if(this.queue.length&&this.en.length<8&&this.spT<=0){this.spawn(this.queue.shift());this.spT=1.1}
if(!this.queue.length&&!this.en.length){const goal=this.mode==='m'?MS[this.msn-1].goal:0;if(goal&&this.wave>=goal){this.end(true);return}this.score+=this.wave*50;this.coins+=this.wave*3;this.wave++;this.queue=this.startQ(this.wave);this.flash('WAVE '+this.wave,1400);sfx(600,.3,'triangle',.08,400)}
// enemies
for(const e of this.en){const T=e.T,dx=p.x-e.x,ad=Math.abs(dx);e.face=dx>0?1:-1;e.hit=Math.max(0,e.hit-d);e.cd-=dt;e.a=Math.atan2(p.y-50-(e.y-50*T.sz),dx);
let m=0;if(T.ml){m=1}else if(ad>T.rg*.85)m=1;else if(ad<T.rg*.5)m=-1;if(T.n==='Elite'&&Math.random()<.01&&e.y>=GY)e.vy=-700;
e.x+=m*e.face*T.sp*d;e.t+=T.sp*d*.04;e.vy=(e.vy||0)+2000*d;e.y=Math.min(GY,e.y+e.vy*d);if(e.y>=GY)e.vy=0;
if(T.ml){if(ad<45&&e.cd<=0){p.hp-=T.dm;e.cd=T.cd;this.burst(p.x,p.y-40,0xff3300,8);sfx(180,.1,'sawtooth')}}
else if(ad<T.rg+150&&e.cd<=0){e.cd=T.cd;const n=T.boss?3:1;for(let i=0;i<n;i++){const a=e.a+(i-(n-1)/2)*.18+(Math.random()-.5)*.05;this.eb.push({x:e.x,y:e.y-50*T.sz,vx:Math.cos(a)*(T.n==='Sniper'?900:520),vy:Math.sin(a)*(T.n==='Sniper'?900:520),dm:T.dm,c:T.c})}sfx(260,.08,'square',.04)}}
// bullets
for(const b of this.bl){b.px=b.x;b.py=b.y;b.x+=b.vx*d;b.y+=b.vy*d;b.l-=d;let hit=false;
for(const e of this.en){if(e.dead)continue;const s=e.T.sz;if(Math.abs(b.x-e.x)<18*s&&b.y>e.y-72*s&&b.y<e.y+4){hit=true;if(b.w.rk)this.boom(b.x,b.y,b.w);else this.hurt(e,b.w.d*(1+this.s.dmg*.1));this.burst(b.x,b.y,b.w.c,6,150);break}}
if(!hit&&b.y>GY){hit=true;if(b.w.rk)this.boom(b.x,GY,b.w)}if(hit||b.l<=0||b.x<-50||b.x>W+50||b.y<-50)b.dead=true}
this.bl=this.bl.filter(b=>!b.dead);this.en=this.en.filter(e=>!e.dead);
for(const b of this.eb){b.x+=b.vx*d;b.y+=b.vy*d;if(Math.abs(b.x-p.x)<16&&b.y>p.y-72&&b.y<p.y){p.hp-=b.dm;b.dead=true;this.shake=3;this.burst(b.x,b.y,0xff4400,8);sfx(150,.1,'sawtooth')}if(b.x<-50||b.x>W+50||b.y>H||b.y<-50)b.dead=true}
this.eb=this.eb.filter(b=>!b.dead);
if(p.hp<=0){this.burst(p.x,p.y-40,0x00ffff,40,400);this.end(false)}
this.pt.forEach(q=>{q.x+=q.vx*d;q.y+=q.vy*d;q.vy+=500*d;q.l-=d});this.pt=this.pt.filter(q=>q.l>0).slice(-250);
this.shake*=.85;this.cameras.main.setScroll((Math.random()-.5)*this.shake,(Math.random()-.5)*this.shake);
this.drawAll(g,th);
const w=WP[p.wi];this.hud.setText(`${w.n}  ${p.rl?'RELOADING':p.ammo+'/'+w.m}\n${this.mode==='s'?'SURVIVAL':'MISSION '+this.msn+': clear '+MS[this.msn-1].goal+' waves'}  WAVE ${this.wave}  ENEMIES ${this.en.length+this.queue.length}\nSCORE ${this.score}  COINS ${this.coins}`)}
drawAll(g,th){const p=this.p;
for(const e of this.en){man(g,e.x,e.y,e.T.c,e.a,e.t,e.T.sz,e.hit>0,e.T.c,16);if(!e.T.boss){g.fillStyle(0x333333,1);g.fillRect(e.x-20,e.y-85*e.T.sz,40,4);g.fillStyle(0x00ff66,1);g.fillRect(e.x-20,e.y-85*e.T.sz,40*Math.max(0,e.hp/e.mx),4)}}
const b=this.en.find(e=>e.T.boss);if(b){g.fillStyle(0x333333,1);g.fillRect(340,12,600,14);g.fillStyle(0xff0066,1);g.fillRect(340,12,600*Math.max(0,b.hp/b.mx),14)}
if(this.state!=='over')man(g,p.x,p.y,0x00ffff,p.a,p.t,1,false,WP[p.wi].c,22);
for(const q of this.bl){g.lineStyle(6,q.w.c,.3);g.lineBetween(q.px-q.vx*.01,q.py-q.vy*.01,q.x,q.y);g.lineStyle(2,0xffffff,1);g.lineBetween(q.px,q.py,q.x,q.y)}
for(const q of this.eb){g.fillStyle(q.c,.4);g.fillCircle(q.x,q.y,9);g.fillStyle(0xffffff,1);g.fillCircle(q.x,q.y,4)}
for(const q of this.pt){g.fillStyle(q.c,Math.min(1,q.l*2));g.fillRect(q.x,q.y,4,4)}
g.fillStyle(0x112211,1);g.fillRect(20,12,260,16);g.fillStyle(p.hp>35?0x00ff66:0xff8800,1);g.fillRect(20,12,260*Math.max(0,p.hp)/100,16);g.lineStyle(2,0x00ffff,1);g.strokeRect(20,12,260,16);
g.lineStyle(2,0x00ffff,1);g.strokeCircle(1235,38,26);
for(const bt of this.bt){g.fillStyle(bt.c,.18);g.fillCircle(bt.x,bt.y,bt.r);g.lineStyle(3,bt.c,.9);g.strokeCircle(bt.x,bt.y,bt.r)}}}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:W,height:H,backgroundColor:'#050816',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},input:{activePointers:4},scene:[Menu,Game]});
