import { SaveSystem, AudioManager, PlayerController, MissionSystem, DialogueSystem, makeRoomTexture } from './systems.js';

const W=960,H=540, WORLD=2520, FLOOR=498;
const rooms=[
  {name:'CREW QUARTERS',x:0,w:360,accent:0x8a8068},
  {name:'COMMAND / BRIDGE',x:360,w:380,accent:0x9a785a},
  {name:'ENGINEERING',x:740,w:340,accent:0x748079},
  {name:'MEDICAL',x:1080,w:320,accent:0x8b9992},
  {name:'SCIENCE LAB',x:1400,w:370,accent:0x87908a},
  {name:'OBSERVATION DECK',x:1770,w:390,accent:0xb08d63},
  {name:'AIRLOCK / STORAGE',x:2160,w:360,accent:0x8c7363}
];

function drawPlanet(scene) {
  if(scene.textures.exists('jupiter_generated')) return;
  const c=document.createElement('canvas'); c.width=512;c.height=320;const x=c.getContext('2d');
  x.save();x.beginPath();x.ellipse(256,160,248,151,0,0,Math.PI*2);x.clip();
  const grad=x.createLinearGradient(0,10,0,310);grad.addColorStop(0,'#b98e67');grad.addColorStop(.2,'#d1b38a');grad.addColorStop(.36,'#966f55');grad.addColorStop(.52,'#d5b996');grad.addColorStop(.68,'#916a52');grad.addColorStop(.83,'#c4a27e');grad.addColorStop(1,'#77604d');x.fillStyle=grad;x.fillRect(0,0,512,320);
  const bands=[{y:35,h:18,c:'#7c5b4d'},{y:70,h:20,c:'#e0c6a0'},{y:111,h:14,c:'#90684f'},{y:143,h:22,c:'#dec3a0'},{y:190,h:18,c:'#76564a'},{y:232,h:18,c:'#d3b18d'},{y:271,h:15,c:'#795b4d'}];
  for(const b of bands){x.globalAlpha=.45;x.fillStyle=b.c;x.fillRect(0,b.y,512,b.h);}
  x.globalAlpha=.28;for(let i=0;i<36;i++){x.beginPath();let y=25+i*8;x.moveTo(0,y);x.bezierCurveTo(110,y-9,290,y+8,512,y-3);x.strokeStyle=i%2?'#f0d4ad':'#4e413b';x.lineWidth=2+(i%3);x.stroke();}
  x.globalAlpha=.88;x.fillStyle='#a95438';x.beginPath();x.ellipse(347,174,47,23,-.08,0,Math.PI*2);x.fill();x.strokeStyle='#e1b292';x.lineWidth=3;x.beginPath();x.ellipse(347,174,50,24,-.08,.2,Math.PI*1.65);x.stroke();
  x.globalAlpha=.26;for(let i=0;i<20;i++){x.fillStyle=i%2?'#f1d7af':'#55443a';x.fillRect((i*73)%510,(i*47)%310,22+(i%4)*9,2);}
  x.restore();scene.textures.addCanvas('jupiter_generated',c);
}
function crewTexture(scene,key,accent=0xb18a62){
  if(scene.textures.exists(key))return;const g=scene.make.graphics({x:0,y:0,add:false});
  g.fillStyle(0x151d20);g.fillRect(4,17,7,19);g.fillStyle(0xb9b9ae);g.fillRect(10,4,17,17);g.fillStyle(0x616b6c);g.fillRect(12,7,13,11);g.fillStyle(accent);g.fillRect(15,10,8,3);g.fillStyle(0x707975);g.fillRect(10,21,18,25);g.fillStyle(0xb4b5a9);g.fillRect(12,24,14,2);g.fillStyle(0x96988e);g.fillRect(7,24,4,16);g.fillRect(28,24,4,16);g.fillStyle(0x455053);g.fillRect(12,45,6,11);g.fillRect(21,45,6,11);g.fillStyle(0x1b2325);g.fillRect(10,54,9,4);g.fillRect(20,54,10,4);g.generateTexture(key,36,60);g.destroy();
}
function starfield(scene){const g=scene.add.graphics().setDepth(0);g.fillStyle(0x9ca8a5,.46);for(let i=0;i<180;i++){const x=(i*167+43)%WORLD,y=(i*71+21)%300;g.fillRect(x,y,1+(i%4===0?1:0),1+(i%4===0?1:0));}return g;}
function roomDecor(scene){
  // Original drawn environmental props: bunks, cabinets, consoles and status lamps.
  const g=scene.add.graphics().setDepth(4);
  const cabinet=(x,y,w,h)=>{g.fillStyle(0x131a1d);g.fillRect(x,y,w,h);g.lineStyle(2,0x566165,.8);g.strokeRect(x,y,w,h);g.fillStyle(0x6d786f);g.fillRect(x+8,y+12,5,3);g.fillStyle(0x222d31);for(let yy=y+24;yy<y+h-5;yy+=13)g.fillRect(x+6,yy,w-12,2);};
  cabinet(44,328,65,130);cabinet(265,355,70,100);cabinet(810,346,90,110);cabinet(1110,350,72,105);cabinet(1465,342,100,112);cabinet(2220,343,90,112);
  // Crew bunks and lockers
  g.fillStyle(0x1b2529);g.fillRect(130,354,104,70);g.fillStyle(0x92958a);g.fillRect(132,352,100,4);g.fillStyle(0x303b3f);g.fillRect(140,365,78,10);g.fillRect(140,394,78,10);
  // Bridge control bank
  for(let i=0;i<4;i++){g.fillStyle(0x242f32);g.fillRect(420+i*56,325,43,80);g.lineStyle(1,0x68706c,.8);g.strokeRect(420+i*56,325,43,80);g.fillStyle(i===1?0x8e7554:0x52615e);g.fillRect(425+i*56,334,32,24);g.fillStyle(0x9c8e70);g.fillRect(430+i*56,366,4,4);g.fillStyle(0x47534f);g.fillRect(440+i*56,366,16,3);}
  // pipes / overhead brace detail
  g.fillStyle(0x303a3d);g.fillRect(370,94,360,7);g.fillRect(740,104,340,6);g.fillRect(1400,94,360,6);g.fillStyle(0x7b765f,.65);for(let x=385;x<730;x+=56)g.fillRect(x,89,18,2);
  for(const x of [378,756,1096,1416,1786,2176]){g.fillStyle(0x596360);g.fillRect(x,88,3,36);g.fillStyle(0xb18a62);g.fillRect(x+6,101,8,3);}
  return g;
}

export class MenuScene extends Phaser.Scene {
  constructor(){super('MenuScene');}
  create(){
    const bg=this.add.graphics();bg.fillGradientStyle(0x111b20,0x111b20,0x05080b,0x05080b,1);bg.fillRect(0,0,W,H);
    for(let i=0;i<90;i++){this.add.circle((i*137+13)%W,(i*61+19)%H,i%5===0?1.5:1,0xadb7ad,.35);}
    // Planet and a quiet ship silhouette, all drawn in the same restrained pixel palette.
    this.add.ellipse(704,236,475,310,0x9f795c,.95).setStrokeStyle(2,0xdec5a0,.4);
    for(let i=0;i<10;i++){this.add.ellipse(704,115+i*25,456-i*4,17, i%2?0x715449:0xc9aa86,.24);}
    this.add.ellipse(785,245,90,43,0x9c5036,.76);const ship=this.add.graphics();ship.fillStyle(0x11181b,1);ship.fillPoints([new Phaser.Geom.Point(484,270),new Phaser.Geom.Point(577,257),new Phaser.Geom.Point(664,263),new Phaser.Geom.Point(700,275),new Phaser.Geom.Point(652,284),new Phaser.Geom.Point(563,281)],true);ship.fillStyle(0x65706c);ship.fillRect(567,268,76,3);ship.fillStyle(0xc5a275);ship.fillRect(485,270,3,4);
    this.add.rectangle(W/2,H/2,W,H,0x030506,.30);
    this.add.text(58,65,'ODYSSEY 9',{fontFamily:'monospace',fontSize:'42px',fontStyle:'bold',color:'#e0dfd4',letterSpacing:5}).setShadow(2,3,'#000',8);
    this.add.text(61,113,'THE JUPITER INCIDENT',{fontFamily:'monospace',fontSize:'14px',color:'#c4a77f',letterSpacing:4});
    this.add.text(62,144,'29 AUGUST 2011     //     BLACK BOX RECOVERY: 2016',{fontFamily:'monospace',fontSize:'9px',color:'#788387',letterSpacing:1});
    this.audio=new AudioManager();
    this.menuItems=[];this.menuIndex=0;
    this.menuCursor=this.add.text(48,211,'▶',{fontFamily:'monospace',fontSize:'14px',color:'#d0ad7a'}).setDepth(22);
    this.menuError=this.add.text(62,410,'',{fontFamily:'monospace',fontSize:'10px',color:'#ff9386',wordWrap:{width:480}}).setDepth(30).setVisible(false);
    const button=(label,y,action,disabled=false)=>{
      const row=this.add.rectangle(55,y-5,320,30,0xb18a62,0).setOrigin(0,0).setDepth(20);
      const t=this.add.text(66,y,label,{fontFamily:'monospace',fontSize:'16px',color:disabled?'#586164':'#c9cbc2',letterSpacing:2}).setOrigin(0,0).setDepth(21);
      const index=this.menuItems.length,item={label,y,action,disabled,text:t,row};this.menuItems.push(item);
      if(!disabled){
        t.setInteractive(new Phaser.Geom.Rectangle(-12,-5,320,30),Phaser.Geom.Rectangle.Contains);
        t.input.useHandCursor=true;
        t.on('pointerover',()=>this.setMenuSelection(index));
        t.on('pointerdown',()=>{this.setMenuSelection(index);this.activateMenuItem(index);});
      }
      return item;
    };
    button('NEW GAME',216,()=>this.startShip(false));
    button('CONTINUE',252,()=>this.startShip(true),!SaveSystem.exists());
    button('CHAPTER SELECT',288,()=>this.note('Chapter select is reserved for the completed campaign; this field test begins at the quarters.'));
    button('SETTINGS',324,()=>this.note('SUBTITLES: ON    TEXT SPEED: STANDARD\nAudio is synthesized after the first input.'));
    button('CREDITS',360,()=>this.note('A fan-lore adaptation prototype. Original procedural pixel-style artwork and synthesized ambience.'));
    this.add.text(62,466,'2011 / 72 HOURS TO JUPITER / FIVE MONTHS IN ORBIT',{fontFamily:'monospace',fontSize:'10px',color:'#768184',letterSpacing:1});
    this.add.text(62,486,'A RECORDED ACCOUNT. A MISSING CREW MEMBER.',{fontFamily:'monospace',fontSize:'9px',color:'#657174',letterSpacing:1});
    this.add.text(62,514,'↑ / ↓ SELECT     ENTER / E OPEN     //     FIELD TEST 01',{fontFamily:'monospace',fontSize:'9px',color:'#7f8988'});
    this.menuKeyHandler=(event)=>{
      if(!this.scene.isActive('MenuScene')||event.repeat)return;
      const key=String(event.key||'').toLowerCase();
      if(key==='arrowup'||key==='w'){event.preventDefault();this.setMenuSelection(this.menuIndex-1);}
      else if(key==='arrowdown'||key==='s'){event.preventDefault();this.setMenuSelection(this.menuIndex+1);}
      else if(key==='enter'||key==='e'){event.preventDefault();this.activateMenuItem(this.menuIndex);}
    };
    this.canvasFocusHandler=()=>{if(this.game.canvas){this.game.canvas.setAttribute('tabindex','0');this.game.canvas.focus({preventScroll:true});}};
    if(this.game.canvas){this.game.canvas.setAttribute('tabindex','0');this.game.canvas.addEventListener('pointerdown',this.canvasFocusHandler);}
    window.addEventListener('keydown',this.menuKeyHandler);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{
      window.removeEventListener('keydown',this.menuKeyHandler);
      if(this.game.canvas)this.game.canvas.removeEventListener('pointerdown',this.canvasFocusHandler);
    });

    // Door feedback patch: keep the physics aperture synchronized with the animated hatch.
    const _shipInteract = ShipScene.prototype.interact;
    ShipScene.prototype.interact = function () {
        const door = this.nearby().door;
        if (door?.animating) return;
        _shipInteract.call(this);
        if (!door) return;
        const opening = door.open;
        const sprite = door.obj;
        const closedY = FLOOR - 53;
        const openY = closedY - 106;
        door.animating = true;
        sprite.body.enable = false;
        const targetY = opening ? openY : closedY;
        this.prompt.setText(opening ? 'BULKHEAD SLIDING OPEN…' : 'BULKHEAD CLOSING…');
        this.tweens.add({
              targets: sprite, y: targetY, duration: 420, ease: 'Cubic.easeOut',
              onComplete: () => {
                      sprite.y = targetY;
                      if (!opening) {
                                sprite.body.updateFromGameObject();
                                sprite.body.enable = true;
                      }
                      door.animating = false;
                      this.prompt.setText(`[E] ${opening ? 'CLOSE' : 'OPEN'} ${door.label} BULKHEAD`);
              }
                  });
      };
    const _shipUpdate = ShipScene.prototype.update;
    ShipScene.prototype.update = function (time, delta) {
        _shipUpdate.call(this, time, delta);
        const door = this.nearby().door;
        if (door) this.prompt.setText(door.animating ? 'BULKHEAD IN MOTION…' : `[E] ${door.open ? 'CLOSE' : 'OPEN'} ${door.label} BULKHEAD`);
      };
    
    this.setMenuSelection(0);
  }
  setMenuSelection(index){
    if(!this.menuItems?.length)return;
    const step=index>=0?1:-1;let next=Math.max(0,Math.min(this.menuItems.length-1,index));
    while(this.menuItems[next]?.disabled){next+=step;if(next<0||next>=this.menuItems.length)return;}
    this.menuIndex=next;
    this.menuItems.forEach((item,i)=>{
      const selected=i===next;
      item.row.setFillStyle(selected?0xb18a62:0x000000,selected?.16:0);
      item.text.setColor(item.disabled?'#586164':selected?'#e4c18c':'#c9cbc2');
    });
    this.menuCursor.setY(this.menuItems[next].y-5);
  }
  activateMenuItem(index){
    const item=this.menuItems?.[index];if(!item||item.disabled)return;
    this.audio.start();this.audio.comms();item.action();
  }
  startShip(restore=false){
    try{
      const key='ShipScene',target=this.game.scene.getScene(key);
      if(!target||target.sys?.settings?.key!==key)throw new Error(`Configured scene key mismatch: expected ${key}; received ${target?.sys?.settings?.key||'missing'}`);
      if(!restore)SaveSystem.clear();
      console.info('[ODYSSEY 9] Starting scene',key,{restore});
      this.scene.start(key,{restore});
    }catch(error){
      console.error('[ODYSSEY 9] Menu-to-ShipScene transition failed',error);
      this.menuError.setText(`START FAILED: ${error?.message||error}`).setVisible(true);
    }
  }
  note(text){const box=this.add.rectangle(W/2,H-68,W-100,74,0x081014,.97).setStrokeStyle(1,0x8b8a79);const t=this.add.text(70,H-98,text,{fontFamily:'monospace',fontSize:'13px',color:'#d1d3c8',wordWrap:{width:W-140}});this.time.delayedCall(2600,()=>{box.destroy();t.destroy();});}
}

export class ShipScene extends Phaser.Scene {
  constructor(){super('ShipScene');}
  create(data={}){
    console.info('[ODYSSEY 9] ShipScene.create entered');
    this.audio=new AudioManager();const saved=data.restore?SaveSystem.load():null;
    this.physics.world.setBounds(0,0,WORLD,H);this.cameras.main.setBounds(0,0,WORLD,H);
    this.add.rectangle(WORLD/2,H/2,WORLD,H,0x080d10).setDepth(-5);starfield(this);
    rooms.forEach((r,i)=>{const key='room_texture_'+i;makeRoomTexture(this,key,r.w,430,r.accent);this.add.image(r.x,70,key).setOrigin(0,0).setDepth(1);this.add.text(r.x+18,85,r.name,{fontFamily:'monospace',fontSize:'10px',color:'#b9a27f',letterSpacing:2}).setDepth(5);});
    roomDecor(this);
    drawPlanet(this);this.add.rectangle(1794,150,340,245,0x03080b,.9).setDepth(2);this.planet=this.add.image(1800,158,'jupiter_generated').setOrigin(0,0).setDisplaySize(328,230).setDepth(3);
    this.add.ellipse(1988,256,340,250).setDepth(4).setStrokeStyle(9,0x535e5d,.95);this.add.rectangle(1970,138,330,10,0x465152).setDepth(5);this.add.rectangle(1970,380,330,10,0x465152).setDepth(5);this.add.text(1873,390,'OBSERVATION / CALLISTO PASS',{fontFamily:'monospace',fontSize:'9px',color:'#c3a478',letterSpacing:1}).setDepth(6);
    // Structural bulkhead ribs and emergency strip; detailed but deliberately muted.
    const ribs=this.add.graphics().setDepth(6);for(let x=0;x<WORLD;x+=320){ribs.fillStyle(0x343f42,.9);ribs.fillRect(x,68,8,420);ribs.fillStyle(0x11181b);ribs.fillRect(x+8,68,2,420);ribs.fillStyle(0x8e7759,.65);ribs.fillRect(x+12,112,18,2);}
    this.floor=this.add.rectangle(WORLD/2,FLOOR+29,WORLD,58,0x20292b).setDepth(8);this.physics.add.existing(this.floor,true);this.add.rectangle(WORLD/2,FLOOR,WORLD,4,0x81847a).setDepth(9);
    for(let x=12;x<WORLD;x+=54){this.add.rectangle(x,FLOOR+15,31,2,0x3f494a).setDepth(9);}
    const doorXs=[360,740,1080,1400,1770,2160];this.doors=[];
    doorXs.forEach((x,i)=>{const obj=this.add.rectangle(x,FLOOR-53,24,106,0x374143).setStrokeStyle(2,0x84867a).setDepth(10);this.physics.add.existing(obj,true);const panel=this.add.rectangle(x+18,FLOOR-88,14,27,0x1e292b).setStrokeStyle(1,0x6d756c).setDepth(11);panel.setInteractive();this.add.rectangle(x+18,FLOOR-94,6,3,i===0?0xb49769:0x68746d).setDepth(12);this.doors.push({x,obj,panel,open:false,label:rooms[i+1]?.name||'AIRLOCK'});});
    // Functional, named crew encountered along their assigned stations.
    const crew=[
      {id:'Baker',name:'CASE D. BAKER',role:'COMMANDER',x:520,accent:0xb48659,line:'Algo. Routine orbit check. Keep your eyes on the checklists—and the view out there.'},
      {id:'Forrest',name:'FORREST WALDRON',role:'PILOT',x:646,accent:0x8b9c9d,line:'Flight controls are steady. Callisto’s close enough to make the window feel smaller.'},
      {id:'Darren',name:'DARREN WATKINS JR.',role:'FLIGHT ENGINEER',x:875,accent:0x839681,line:'Auxiliary bus is nominal. If that changes, the board will tell us before I do.'},
      {id:'Bartolozzi',name:'JOSEPH J. BARTOLOZZI',role:'SCIENCE OFFICER',x:1550,accent:0x958e77,line:'The Callisto pass is routine. These are readings, not conclusions.'}
    ];this.crew=[];
    crew.forEach((c,i)=>{const key='crew_'+c.id;crewTexture(this,key,c.accent);const sprite=this.physics.add.staticSprite(c.x,FLOOR-29,key).setDepth(13);this.add.text(c.x,FLOOR-105,c.name,{fontFamily:'monospace',fontSize:'8px',color:'#c1c1b4',letterSpacing:1}).setOrigin(.5).setDepth(14);this.add.text(c.x,FLOOR-92,c.role,{fontFamily:'monospace',fontSize:'7px',color:'#87918e',letterSpacing:1}).setOrigin(.5).setDepth(14);this.crew.push({...c,sprite});});
    this.terminals=[{x:890,name:'ENGINEERING / AUX POWER',line:'AUXILIARY BUS // NOMINAL. No fault recorded.'},{x:1510,name:'SCIENCE / CALLISTO SCAN',line:'PASSIVE RETURN // SIGNAL INTEGRITY UNCONFIRMED.'}];
    this.terminals.forEach(t=>{this.add.rectangle(t.x,FLOOR-67,46,60,0x273235).setStrokeStyle(2,0x67706b).setDepth(9);this.add.rectangle(t.x,FLOOR-75,34,23,0x52615d).setDepth(10);this.add.text(t.x,FLOOR-83,'▰',{fontFamily:'monospace',fontSize:'12px',color:'#c9ae80'}).setOrigin(.5).setDepth(11);});
    this.player=new PlayerController(this,saved?.playerX??92,FLOOR-50);this.player.sprite.body.setDamping(true).setDragX(.82);this.physics.add.collider(this.player.sprite,this.floor);this.doors.forEach(d=>{this.physics.add.collider(this.player.sprite,d.obj);});
    this.doors.forEach((d,i)=>{if(saved?.openedDoors?.includes(i)){d.open=true;d.obj.body.enable=false;d.obj.setAlpha(.22);d.panel.setFillStyle(0x65716b);}});
    this.cameras.main.startFollow(this.player.sprite,true,.085,.06);this.cameras.main.setRoundPixels(true);
    this.dialogue=new DialogueSystem(this);this.mission=new MissionSystem(this);this.mission.complete=!!saved?.objectiveComplete;
    this.missionText=this.add.text(22,18,'OBJECTIVE  //  CHECK IN WITH COMMANDER BAKER',{fontFamily:'monospace',fontSize:'11px',color:'#ded6c1',letterSpacing:1}).setScrollFactor(0).setDepth(80);
    if(this.mission.complete)this.missionText.setText('OBJECTIVE COMPLETE  //  REPORT LOGGED');
    this.roomText=this.add.text(W-22,18,'CREW QUARTERS',{fontFamily:'monospace',fontSize:'10px',color:'#a1aaa3',letterSpacing:2}).setOrigin(1,0).setScrollFactor(0).setDepth(80);
    this.prompt=this.add.text(W/2,H-24,'ARROWS / A-D MOVE    SHIFT RUN    S / ↓ CROUCH    E INTERACT',{fontFamily:'monospace',fontSize:'10px',color:'#bec3b9',backgroundColor:'#071014cc',padding:{x:10,y:7}}).setOrigin(.5,1).setScrollFactor(0).setDepth(80);
    this.pauseText=this.add.text(W/2,H/2,'PAUSED  //  ESC TO RESUME',{fontFamily:'monospace',fontSize:'17px',color:'#ded8c8',backgroundColor:'#0a1114',padding:16}).setOrigin(.5).setScrollFactor(0).setDepth(120).setVisible(false);this.paused=false;
    if(saved?.objectiveComplete)this.mission.complete=true;
    this.time.addEvent({delay:1200,loop:true,callback:()=>this.save()});
    this.input.keyboard.on('keydown-ESC',()=>{this.paused=!this.paused;this.physics.world.isPaused=this.paused;this.pauseText.setVisible(this.paused);});
    this.time.addEvent({delay:3400,loop:true,callback:()=>{if(this.audio.ctx&&Math.abs(this.player.sprite.body.velocity.x)>30)this.audio.step();}});
    this.input.keyboard.on('keydown-E',()=>this.audio.start());
    this.save();
  }
  save(){SaveSystem.save({chapter:'Prologue / First Watch',checkpoint:'OD9-CREW-DECK',playerX:this.player?.sprite.x??92,objectiveComplete:!!this.mission?.complete,openedDoors:this.doors?.map((d,i)=>d.open?i:null).filter(i=>i!==null)??[],inventory:[],documents:[],decisions:{}});}
  nearby(){const x=this.player.sprite.x;return {door:this.doors.find(d=>Math.abs(d.x-x)<58),crew:this.crew.find(c=>Math.abs(c.x-x)<64),terminal:this.terminals.find(t=>Math.abs(t.x-x)<62)};}
  interact(){const near=this.nearby();if(near.door){near.door.open=!near.door.open;near.door.obj.body.enable=!near.door.open;near.door.obj.setAlpha(near.door.open?.25:1);near.door.panel.setFillStyle(near.door.open?0x65716b:0x1e292b);this.audio.door();this.save();return;}
    if(near.crew){this.audio.comms();this.dialogue.show(near.crew.name,near.crew.line+'  (Original adaptation dialogue.)');if(near.crew.id==='Baker'&&!this.mission.complete){this.mission.finish();this.missionText.setText('OBJECTIVE COMPLETE  //  REPORT LOGGED');this.save();}return;}
    if(near.terminal){this.audio.comms();this.dialogue.show(near.terminal.name,near.terminal.line);return;}
  }
  update(time,delta){
    const e=this.player.keys.E;
    if(this.dialogue.open){this.player.update(time,true);if(Phaser.Input.Keyboard.JustDown(e))this.dialogue.close();return;}
    if(this.paused){this.player.update(time,true);return;}
    this.player.update(time,false);if(Phaser.Input.Keyboard.JustDown(e))this.interact();
    const x=this.player.sprite.x, room=rooms.find(r=>x>=r.x&&x<r.x+r.w)||rooms[rooms.length-1];this.roomText.setText(room.name);
    const near=this.nearby();if(near.door)this.prompt.setText(`[E] OPEN / CLOSE ${near.door.label} BULKHEAD`);else if(near.crew)this.prompt.setText(`[E] SPEAK WITH ${near.crew.name}`);else if(near.terminal)this.prompt.setText(`[E] READ ${near.terminal.name}`);else this.prompt.setText('ARROWS / A-D MOVE    SHIFT RUN    S / ↓ CROUCH    SPACE JUMP    ESC PAUSE');
    if(time%600<delta)this.save();
    // Quiet cloud drift keeps the observation viewport alive without a static planet plate.
    planetCloudDrift(this,this.planet,time);
  }
}
function planetCloudDrift(scene,planet,time){if(planet&&scene.sys.isActive())planet.x=1800+Math.sin(time/3500)*3;}
