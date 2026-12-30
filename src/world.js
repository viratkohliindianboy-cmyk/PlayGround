const TAU = Math.PI * 2;
const rand = (seed) => { let x = Math.sin(seed * 127.1 + 31.7) * 43758.5453; return x - Math.floor(x); };

export class WildlandsWorld {
  constructor(canvas, mini) {
    this.canvas = canvas; this.ctx = canvas.getContext('2d', { alpha: false });
    this.mini = mini; this.mctx = mini.getContext('2d');
    this.width = 2200; this.height = 1600; this.resize();
    this.trees = []; this.rocks = []; this.buildings = []; this.loots = [];
    for (let i = 0; i < 145; i++) this.trees.push({ x: rand(i + 4) * this.width, y: rand(i + 140) * this.height, r: 12 + rand(i + 90) * 15, tone: rand(i + 700) });
    for (let i = 0; i < 34; i++) this.rocks.push({ x: rand(i + 920) * this.width, y: rand(i + 1020) * this.height, r: 7 + rand(i + 1100) * 12 });
    this.buildings = [this.building(430,330,170,114),this.building(1490,280,150,108),this.building(1650,1050,190,126),this.building(440,1130,145,98),this.building(1030,720,135,86),this.building(780,450,98,70),this.building(1260,1210,110,82)];
    this.loots = [{x:1080,y:840,type:'ammo'},{x:900,y:740,type:'med'},{x:1180,y:600,type:'armor'},{x:500,y:600,type:'shotgun'},{x:1600,y:800,type:'med'},{x:700,y:1000,type:'ammo'}];
  }
  resize() { const d = Math.min(devicePixelRatio || 1, 1.6); this.canvas.width = innerWidth * d; this.canvas.height = innerHeight * d; this.canvas.style.width = `${innerWidth}px`; this.canvas.style.height = `${innerHeight}px`; this.dpr = d; }
  building(x,y,w,h){return{x,y,w,h,roof:Math.random()>.5?'#83765a':'#6d7656'};}
  draw(state) {
    const c=this.ctx, W=this.canvas.width, H=this.canvas.height, d=this.dpr; c.setTransform(d,0,0,d,0,0);
    const vw=innerWidth,vh=innerHeight; const camX=Math.max(0,Math.min(this.width-vw,state.player.x-vw/2)),camY=Math.max(0,Math.min(this.height-vh,state.player.y-vh/2));
    c.fillStyle='#748056';c.fillRect(0,0,vw,vh);
    c.save();c.translate(-camX,-camY);
    // textured terrain blocks and scrub
    for(let y=0;y<this.height;y+=120)for(let x=0;x<this.width;x+=120){const n=rand(x/3+y*2);c.fillStyle=n>.65?'#78845b':n>.38?'#727f56':'#6f7a52';c.fillRect(x,y,120,120);c.fillStyle='#a1a06b26';for(let j=0;j<4;j++){const px=x+rand(x+j+y)*110,py=y+rand(y+j*7+x)*110;c.beginPath();c.arc(px,py,1+rand(px+py)*2,0,TAU);c.fill();}}
    // roads
    c.strokeStyle='#c2ad7b';c.lineWidth=44;c.beginPath();c.moveTo(0,775);c.bezierCurveTo(560,690,780,890,1210,785);c.bezierCurveTo(1560,695,1780,850,2200,745);c.stroke();c.strokeStyle='#d5c08d';c.lineWidth=2;c.setLineDash([12,17]);c.beginPath();c.moveTo(0,775);c.bezierCurveTo(560,690,780,890,1210,785);c.bezierCurveTo(1560,695,1780,850,2200,745);c.stroke();c.setLineDash([]);
    // low-poly structures
    for(const b of this.buildings){c.fillStyle='#4b4d3e';c.fillRect(b.x+7,b.y+11,b.w,b.h);c.fillStyle='#c2b58b';c.fillRect(b.x,b.y,b.w,b.h);c.fillStyle='#927f5c';c.fillRect(b.x+8,b.y+8,b.w-16,b.h-16);c.fillStyle=b.roof;c.beginPath();c.moveTo(b.x-5,b.y+14);c.lineTo(b.x+b.w*.52,b.y-22);c.lineTo(b.x+b.w+10,b.y+12);c.lineTo(b.x+b.w-4,b.y+b.h*.49);c.lineTo(b.x+4,b.y+b.h*.54);c.closePath();c.fill();c.strokeStyle='#d6c99c55';c.lineWidth=3;c.stroke();c.fillStyle='#343d32';c.fillRect(b.x+b.w*.44,b.y+b.h-23,18,23);c.fillStyle='#d4ce9d';c.fillRect(b.x+20,b.y+39,19,12);}
    // rocks & trees
    for(const r of this.rocks){c.fillStyle='#26302550';c.beginPath();c.ellipse(r.x+5,r.y+8,r.r*1.1,r.r*.7,0,0,TAU);c.fill();c.fillStyle='#9b997e';c.beginPath();c.moveTo(r.x-r.r,r.y+3);c.lineTo(r.x-r.r*.4,r.y-r.r*.7);c.lineTo(r.x+r.r*.7,r.y-r.r*.5);c.lineTo(r.x+r.r,r.y+r.r*.45);c.lineTo(r.x-r.r*.6,r.y+r.r*.65);c.closePath();c.fill();}
    for(const t of this.trees){c.fillStyle='#28332855';c.beginPath();c.ellipse(t.x+6,t.y+10,t.r*1.3,t.r*.9,0,0,TAU);c.fill();c.fillStyle=t.tone>.5?'#374d36':'#405638';c.beginPath();c.arc(t.x,t.y,t.r,0,TAU);c.fill();c.fillStyle='#68754a';c.beginPath();c.arc(t.x-t.r*.28,t.y-t.r*.26,t.r*.57,0,TAU);c.fill();c.fillStyle='#82905a';c.beginPath();c.arc(t.x-t.r*.22,t.y-t.r*.41,t.r*.22,0,TAU);c.fill();}
    // circle and outside danger wash
    const zone=state.zone; c.fillStyle='rgba(218,95,55,.16)';c.beginPath();c.rect(0,0,this.width,this.height);c.arc(zone.x,zone.y,zone.r,0,TAU,true);c.fill('evenodd');c.strokeStyle='#b8e9dc';c.lineWidth=3;c.setLineDash([12,8]);c.beginPath();c.arc(zone.x,zone.y,zone.r,0,TAU);c.stroke();c.setLineDash([]);
    // loot
    for(const item of this.loots){if(item.taken)continue;c.fillStyle='#f0da81';c.shadowColor='#f4da78';c.shadowBlur=12;c.fillRect(item.x-7,item.y-7,14,14);c.shadowBlur=0;c.fillStyle='#38412d';c.fillRect(item.x-3,item.y-3,6,6);}
    // bots and their bullets
    for(const bot of state.bots){if(!bot.alive)continue;this.drawActor(c,bot.x,bot.y,bot.angle,'#bd694c',false,bot.hp/100);}
    for(const shot of state.shots){c.strokeStyle=shot.color||'#ffd581';c.lineWidth=2;c.globalAlpha=Math.max(.15,shot.life*5);c.beginPath();c.moveTo(shot.x,shot.y);c.lineTo(shot.x-shot.vx*shot.life*5,shot.y-shot.vy*shot.life*5);c.stroke();c.globalAlpha=1;}
    for(const fx of state.effects){c.globalAlpha=Math.min(1,fx.life*3);c.fillStyle=fx.color;c.beginPath();c.arc(fx.x,fx.y,fx.r*(1.4-fx.life),0,TAU);c.fill();c.globalAlpha=1;}
    const p=state.player;this.drawActor(c,p.x,p.y,p.angle,'#d7e6bd',true,p.hp/100);
    // cover barriers
    for(const wall of state.walls){c.fillStyle='#354a43';c.fillRect(wall.x-27,wall.y-7,54,14);c.fillStyle='#6c8c75';c.fillRect(wall.x-24,wall.y-9,48,7);c.strokeStyle='#c2f4d988';c.strokeRect(wall.x-27,wall.y-7,54,14);}
    c.restore();
    if(p.hp<30){c.fillStyle=`rgba(190,46,36,${.1+Math.sin(state.time*7)*.055})`;c.fillRect(0,0,vw,vh);}
    this.drawMinimap(state);
  }
  drawActor(c,x,y,angle,color,isPlayer,hp=1){c.save();c.translate(x,y);c.rotate(angle);c.fillStyle='#17201977';c.beginPath();c.ellipse(3,8,15,10,0,0,TAU);c.fill();c.fillStyle='#202a24';c.fillRect(-10,-10,8,8);c.fillRect(2,3,8,8);c.fillStyle=color;c.beginPath();c.ellipse(0,0,12,9,0,0,TAU);c.fill();c.fillStyle=isPlayer?'#aab999':'#754936';c.beginPath();c.arc(0,-8,6,0,TAU);c.fill();c.fillStyle='#2c3328';c.fillRect(3,-2,20,4);c.fillStyle='#d5f361';c.fillRect(19,-3,4,6);if(!isPlayer&&hp<1){c.rotate(-angle);c.fillStyle='#1c241d';c.fillRect(-13,-20,26,3);c.fillStyle='#ee8058';c.fillRect(-13,-20,26*hp,3);}if(isPlayer){c.strokeStyle='#d5f36188';c.lineWidth=1;c.beginPath();c.arc(0,0,16,0,TAU);c.stroke();}c.restore();}
  drawMinimap(state){const c=this.mctx,w=140,h=140;c.clearRect(0,0,w,h);c.fillStyle='#68744f';c.fillRect(0,0,w,h);c.fillStyle='#9d906d';c.fillRect(0,67,w,7);for(const b of this.buildings){c.fillStyle='#374239';c.fillRect(b.x/this.width*w,b.y/this.height*h,b.w/this.width*w,b.h/this.height*h);}const z=state.zone;c.strokeStyle='#d9f4d8';c.lineWidth=1;c.beginPath();c.arc(z.x/this.width*w,z.y/this.height*h,z.r/this.width*w,0,TAU);c.stroke();c.fillStyle='#f2f1e7';for(const bot of state.bots){if(bot.alive){c.beginPath();c.arc(bot.x/this.width*w,bot.y/this.height*h,1.3,0,TAU);c.fill();}}c.fillStyle='#d5f361';c.beginPath();c.arc(state.player.x/this.width*w,state.player.y/this.height*h,3,0,TAU);c.fill();c.strokeStyle='#d5f361';c.beginPath();c.arc(state.player.x/this.width*w,state.player.y/this.height*h,6,0,TAU);c.stroke();}
}

export function drawOperative(canvas, rotation=0){const c=canvas.getContext('2d'),w=canvas.width,h=canvas.height;c.clearRect(0,0,w,h);c.save();c.translate(w/2,h*.85);c.rotate(Math.sin(rotation)*.15);c.scale(1.05,1.05);const poly=(pts,color)=>{c.fillStyle=color;c.beginPath();c.moveTo(...pts[0]);pts.slice(1).forEach(p=>c.lineTo(...p));c.closePath();c.fill();};c.fillStyle='#0c100c44';c.beginPath();c.ellipse(0,0,110,17,0,0,TAU);c.fill();
  // legs + boots
  poly([[-38,-150],[-2,-150],[3,-47],[-12,-22],[-47,-25],[-48,-53]],'#323b32');poly([[7,-150],[40,-148],[49,-53],[34,-25],[7,-28],[0,-56]],'#3c4437');poly([[-46,-48],[-12,-43],[-17,-19],[-52,-16]],'#202921');poly([[12,-47],[48,-44],[50,-17],[13,-16]],'#252d25');
  // torso pack
  poly([[-42,-285],[38,-285],[60,-196],[42,-132],[-37,-132],[-57,-198]],'#53604a');poly([[-42,-285],[-8,-299],[42,-280],[34,-209],[-42,-207]],'#6b7755');poly([[-8,-294],[30,-277],[27,-221],[-9,-230]],'#4e5e47');poly([[-38,-207],[40,-206],[33,-148],[-31,-148]],'#333c32');poly([[-31,-192],[28,-192],[29,-166],[-32,-166]],'#79805a');
  // arms
  poly([[-48,-276],[-68,-255],[-82,-185],[-63,-173],[-38,-226]],'#505c48');poly([[41,-277],[62,-256],[72,-194],[51,-184],[34,-227]],'#536047');poly([[-83,-190],[-64,-181],[-54,-160],[-70,-150],[-88,-168]],'#b69b79');poly([[53,-193],[73,-199],[82,-177],[64,-163],[51,-175]],'#b99e7b');
  // neck/head helmet
  poly([[-16,-313],[-15,-287],[15,-286],[18,-315]],'#b59675');c.fillStyle='#bca181';c.beginPath();c.ellipse(0,-331,28,34,0,0,TAU);c.fill();c.fillStyle='#374438';c.beginPath();c.ellipse(0,-345,35,25,0,0,Math.PI*2);c.fill();c.fillStyle='#252f2c';c.fillRect(-30,-343,61,13);c.fillStyle='#c5d19b';c.fillRect(-15,-341,30,3);
  // rifle
  c.save();c.rotate(-.08);poly([[27,-248],[88,-252],[91,-245],[36,-237]],'#1c241f');poly([[56,-253],[65,-261],[70,-260],[66,-251]],'#252d27');c.fillStyle='#d5f361';c.fillRect(84,-250,8,3);c.restore();c.restore();}
