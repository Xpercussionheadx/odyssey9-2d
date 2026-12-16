// Small reusable systems for the static Phaser build.
export class SaveSystem {
  static key = 'odyssey9-2d-save-v1';
  static load() { try { return JSON.parse(localStorage.getItem(this.key) || 'null'); } catch { return null; } }
  static save(data) { try { localStorage.setItem(this.key, JSON.stringify({ ...data, savedAt: Date.now() })); return true; } catch { return false; } }
  static clear() { localStorage.removeItem(this.key); }
  static exists() { return !!this.load(); }
}

export class AudioManager {
  constructor() { this.ctx = null; this.master = null; this.ambient = null; this.started = false; }
  start() {
    if (this.started) { this.ctx?.resume(); return; }
    const Ctx = window.AudioContext || window.webkitAudioContext; if (!Ctx) return;
    this.ctx = new Ctx(); this.master = this.ctx.createGain(); this.master.gain.value = 0.09; this.master.connect(this.ctx.destination);
    const osc = this.ctx.createOscillator(), gain = this.ctx.createGain(), filter = this.ctx.createBiquadFilter();
    osc.type = 'triangle'; osc.frequency.value = 48; filter.type = 'lowpass'; filter.frequency.value = 110;
    gain.gain.value = 0.22; osc.connect(filter); filter.connect(gain); gain.connect(this.master); osc.start(); this.ambient = { osc, gain }; this.started = true;
  }
  tone(freq=440, duration=.09, wave='sine', volume=.16) {
    if (!this.ctx) return; const o=this.ctx.createOscillator(), g=this.ctx.createGain(); o.type=wave; o.frequency.setValueAtTime(freq,this.ctx.currentTime); g.gain.setValueAtTime(volume,this.ctx.currentTime); g.gain.exponentialRampToValueAtTime(.001,this.ctx.currentTime+duration); o.connect(g);g.connect(this.master);o.start();o.stop(this.ctx.currentTime+duration);
  }
  step() { this.tone(86,.045,'triangle',.05); }
  door() { this.tone(116,.28,'sawtooth',.11); setTimeout(()=>this.tone(68,.2,'triangle',.09),130); }
  comms() { this.tone(740,.07,'square',.035); setTimeout(()=>this.tone(520,.11,'square',.025),85); }
}

export function createMateoTextures(scene) {
  const poses = [
    ['idle0',0,0,0],['idle1',0,1,0],['walk0',1,-2,2],['walk1',1,2,-2],['run0',2,-3,3],['run1',2,3,-3],['crouch',3,0,0],['interact',4,0,0]
  ];
  for (const [name,arm,legA,legB] of poses) {
    const key='mateo_'+name; if(scene.textures.exists(key)) continue;
    const g=scene.make.graphics({x:0,y:0,add:false});
    const top=name==='crouch'?20:6, torsoH=name==='crouch'?20:25, legTop=top+torsoH;
    // Original, consistent pixel astronaut: helmet, visor, suit seams, pack and boots.
    g.fillStyle(0x161d20); g.fillRect(4,top+10,6,18); g.fillStyle(0xb7b9ae); g.fillRect(10,top+2,15,15); g.fillStyle(0x777f7e); g.fillRect(12,top+4,11,10); g.fillStyle(0x9b7650); g.fillRect(15,top+7,7,3);
    g.fillStyle(0x59666a); g.fillRect(9,top+16,16,torsoH); g.fillStyle(0xa5a79a); g.fillRect(11,top+19,12,2); g.fillStyle(0x252f33); g.fillRect(18,top+17,4,5);
    g.fillStyle(0x8b8e83); g.fillRect(7,top+18+arm,4,13); g.fillRect(24,top+18-arm,4,13);
    g.fillStyle(0x444f51); g.fillRect(11,legTop,5,Math.max(6,15+legA)); g.fillRect(19,legTop,5,Math.max(6,15+legB));
    g.fillStyle(0x1d2528); g.fillRect(9,legTop+12+Math.max(0,legA),8,4); g.fillRect(18,legTop+12+Math.max(0,legB),9,4);
    g.fillStyle(0xc3a171); g.fillRect(10,top+25,2,2); g.generateTexture(key,32,56); g.destroy();
  }
  if (!scene.anims.exists('mateo_idle')) scene.anims.create({key:'mateo_idle',frames:[{key:'mateo_idle0'},{key:'mateo_idle1'}],frameRate:2,repeat:-1});
  if (!scene.anims.exists('mateo_walk')) scene.anims.create({key:'mateo_walk',frames:[{key:'mateo_walk0'},{key:'mateo_walk1'}],frameRate:6,repeat:-1});
  if (!scene.anims.exists('mateo_run')) scene.anims.create({key:'mateo_run',frames:[{key:'mateo_run0'},{key:'mateo_run1'}],frameRate:9,repeat:-1});
  if (!scene.anims.exists('mateo_crouch')) scene.anims.create({key:'mateo_crouch',frames:[{key:'mateo_crouch'}],frameRate:1,repeat:-1});
  if (!scene.anims.exists('mateo_interact')) scene.anims.create({key:'mateo_interact',frames:[{key:'mateo_interact'}],frameRate:1,repeat:-1});
}

export class PlayerController {
  constructor(scene,x,y) {
    this.scene=scene; createMateoTextures(scene);
    this.sprite=scene.physics.add.sprite(x,y,'mateo_idle0').setDepth(12); this.sprite.body.setSize(18,43).setOffset(7,12); this.sprite.setCollideWorldBounds(true);
    this.keys=scene.input.keyboard.addKeys('LEFT,RIGHT,A,D,SHIFT,DOWN,S,E,SPACE'); this.lastStep=0;
  }
  update(time,blocked=false) {
    const b=this.sprite.body, left=this.keys.LEFT.isDown||this.keys.A.isDown, right=this.keys.RIGHT.isDown||this.keys.D.isDown, crouch=this.keys.DOWN.isDown||this.keys.S.isDown, run=this.keys.SHIFT.isDown;
    if(blocked){b.setVelocityX(0);this.sprite.anims.play('mateo_idle',true);return;}
    const dir=(right?1:0)-(left?1:0), max=crouch?45:(run?150:86), accel=dir?500:700;
    b.setAccelerationX(dir*accel); b.setMaxVelocity(max,400); if(!dir)b.setAccelerationX(0);
    if(dir)this.sprite.setFlipX(dir<0);
    if(crouch)this.sprite.anims.play('mateo_crouch',true); else if(Math.abs(b.velocity.x)>105)this.sprite.anims.play('mateo_run',true); else if(Math.abs(b.velocity.x)>8)this.sprite.anims.play('mateo_walk',true); else this.sprite.anims.play('mateo_idle',true);
    if(this.keys.SPACE.isDown && b.blocked.down && !crouch)b.setVelocityY(-240);
  }
}

export class MissionSystem {
  constructor(scene) { this.scene=scene; this.complete=false; }
  finish() { if(this.complete)return; this.complete=true; this.scene.events.emit('objective-complete'); }
}

export class DialogueSystem {
  constructor(scene) { this.scene=scene; this.open=false; this.group=[]; }
  show(speaker,line) {
    this.close(); this.open=true; const s=this.scene, w=s.scale.width;
    const panel=s.add.rectangle(w/2, s.scale.height-61, w-36, 82, 0x091014, .96).setStrokeStyle(1,0x89908a,.75).setScrollFactor(0).setDepth(100);
    const name=s.add.text(34,s.scale.height-96,speaker.toUpperCase(),{fontFamily:'monospace',fontSize:'12px',color:'#d0ad7a',letterSpacing:2}).setScrollFactor(0).setDepth(101);
    const text=s.add.text(34,s.scale.height-72,line,{fontFamily:'monospace',fontSize:'14px',color:'#d7d9d0',wordWrap:{width:w-76},lineSpacing:3}).setScrollFactor(0).setDepth(101);
    const hint=s.add.text(w-42,s.scale.height-31,'[E] CLOSE',{fontFamily:'monospace',fontSize:'9px',color:'#738085'}).setOrigin(1).setScrollFactor(0).setDepth(101);
    this.group=[panel,name,text,hint];
  }
  close(){this.group.forEach(o=>o.destroy());this.group=[];this.open=false;}
}

export function pixelPanel(g,x,y,w,h,fill=0x1a2428,stroke=0x56636a){g.fillStyle(fill,1);g.fillRect(x,y,w,h);g.lineStyle(1,stroke,.9);g.strokeRect(x,y,w,h);}

export function makeRoomTexture(scene,key,w,h,accent=0x7d806f){
  const g=scene.make.graphics({x:0,y:0,add:false});g.fillStyle(0x11191c);g.fillRect(0,0,w,h);g.fillStyle(0x20292d);g.fillRect(0,0,w,18);g.fillStyle(0x303a3d);g.fillRect(0,h-42,w,42);g.fillStyle(0x68716e);g.fillRect(0,h-45,w,3);g.fillStyle(0x151c20);g.fillRect(0,18,w,h-63);
  for(let x=0;x<w;x+=96){g.fillStyle(0x354044);g.fillRect(x,18,2,h-63);g.fillStyle(accent,.35);g.fillRect(x+8,27,20,2);g.fillStyle(0x252e31);g.fillRect(x+6,h-68,48,8);g.fillStyle(0x67716d);g.fillRect(x+12,h-66,34,1);}
  g.fillStyle(0x111719);g.fillRect(0,h-15,w,15);g.fillStyle(0x394247);for(let x=14;x<w;x+=48)g.fillRect(x,h-13,20,2);g.generateTexture(key,w,h);g.destroy();
}
