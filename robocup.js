/* ---------- teardown data: e = explode offset in mm (x right, y forward, z up), w = when it starts to leave (0..1) ---------- */
const P=(g,t,d,e,w,col,x={})=>({g,t,d,e,w,col,...x});
const PARTS={
 'handlev2':P('Frame','Carry handle','Printed handle bolted through the mirror plate. Referees and teammates lift the robot by it between plays.',[0,0,205],0,0x7b7789),
 'mirror':P('Vision','Mirror plate','Top plate that holds the convex mirror directly above the upward-facing camera.',[0,0,190],.06,0x77728a),
 'MirrorV4-TelephotoLens.inserts':P('Vision','Convex mirror','Self-made mirror. Looking up into it, the camera sees the whole field around the robot in one frame.',[0,0,150],.1,0xf0edf8,{rough:.12,metal:.7}),
 'Top_connector':P('Frame','Plate connectors','Join the four uprights to the mirror plate.',[0,0,150],.12,0x7b7789),
 'PC_Support_final':P('Frame','Uprights','Thin supports. Seen edge-on by the camera, so they hide as little of the field as possible.',[1.1,1.1,95],.16,0x686477,{radial:1}),
 'lens':P('Vision','Lens guard','Collar around the OpenMV lens.',[0,0,122],.2,0x575366),
 'Open MV':P('Vision','OpenMV RT1062','The 360° camera. Finds the ball and both goals, turns pixels into angles, and sends nine bytes over UART per frame.',[0,0,92],.24,0x8a5fe0,{n:'cam'}),
 'UltraSonic Sensor':P('Sensors','Ultrasonic sensors','One per side. Their four distances locate the robot between the walls and drive the air wall.',[1.5,1.5,45],.28,0xc9c5d6,{radial:1,n:'us'}),
 'middlev2':P('Frame','Middle frame','Carries the sensors and camera on top and wraps the battery and controller below.',[0,0,62],.34,0x7b7789),
 'MPU_MountV2':P('Sensors','MPU mount','Holds the motion sensor used as a compass. move() reads it to keep the robot square to the field.',[130,0,40],.42,0xb99cf2,{n:'mpu'}),
 'teensyCover':P('Brain','Controller cover','Shields the controller board while leaving its buttons and LEDs reachable.',[0,-150,60],.42,0x575366),
 'teensy':P('Brain','Teensy 4.1 shield','Custom PCB that breaks the Teensy out to analog, I²C and UART connectors, with five buttons and five LEDs.',[0,-120,20],.46,0x8a5fe0,{n:'tb'}),
 'Battery':P('Power','12.6 V battery','3-cell 1500 mAh LiPo. Feeds the switchboard, which splits power to every load.',[-165,0,30],.48,0xd9c8ff,{n:'bat'}),
 'DribblerBoard':P('Dribbler','Dribbler side plate','Side plate of the dribbler module.',[0,120,40],.54,0x7b7789),
 'MotorSideBoard':P('Dribbler','Motor side plate','Carries the dribbler motor.',[0,120,40],.54,0x7b7789),
 'DribblerCover':P('Dribbler','Belt cover','Keeps the drive belt clear of the ball and other robots.',[45,120,40],.54,0x575366),
 'DribblerPole':P('Dribbler','Spacer poles','Tie the two side plates together.',[0,120,40],.54,0xc9c5d6),
 'Dribbler Motor':P('Dribbler','Maxon 139885 motor','High-speed brushless motor driven by an ESC.',[-20,120,95],.54,0xdedbe8,{metal:.5,rough:.35,n:'dm'}),
 'gunlun':P('Dribbler','Silicone roller','Self-moulded roller. Its backspin holds the ball, so the robot can reverse and turn with possession.',[0,165,30],.54,0xf0edf8),
 'dribblerStand':P('Dribbler','Dribbler stand','Mounts the module on the chassis and lets it pivot.',[0,85,45],.58,0x686477),
 'elasticAnchor':P('Dribbler','Elastic anchor','Anchors the elastic that returns the module.',[0,-60,60],.58,0x686477),
 'ball':P('Ball','Ball','42.7 mm in the CAD model, shown where the dribbler holds it.',[0,120,0],.5,0xff7f3a),
 'backSection_Arduino':P('Frame','Rear section','Closes the back of the chassis.',[0,-95,0],.62,0x686477),
 'switchSectionv2':P('Power','Switchboard bay','Holds the switchboard PCB that distributes battery power.',[-105,0,0],.62,0x8a5fe0,{n:'sw'}),
 'capacitorSectionv3':P('Power','Capacitor bay','Holds the 12 V to 40 V booster and the capacitors that fire the kicker.',[105,0,0],.62,0x8a5fe0,{n:'cap'}),
 '2020 Motor':P('Drive','Drive motors','Four motors, one per wheel, mounted diagonally.',[.75,.75,0],.7,0xdedbe8,{radial:1,metal:.5,rough:.35,n:'mot'}),
 'wheel':P('Drive','Omni wheels','Their rollers let the robot slide sideways, so it can move in any direction without turning first.',[1.35,1.35,0],.66,0x55506a,{radial:1}),
 'kickerplate':P('Kicker','Kicker plate','The face that strikes the ball.',[0,95,0],.74,0xf0edf8),
 'core':P('Kicker','Plunger','Pulled through the solenoid when the capacitors discharge.',[0,62,0],.76,0xc9c5d6,{metal:.6,rough:.3}),
 'coilingpiece_2.0':P('Kicker','Solenoid former','The solenoid is wound by hand on this. It takes a 40 V pulse for 80 ms.',[0,28,20],.78,0xb99cf2,{n:'kick'}),
 'kickerbox_2.0':P('Kicker','Kicker housing','Locates the solenoid in the base.',[0,28,0],.78,0x686477),
 'backstop':P('Kicker','Backstop','Stops the plunger on its return.',[0,-25,0],.78,0xc9c5d6),
 'bottom_Arduino':P('Frame','Base plate','Everything bolts to this. Its outline leaves room for the ball to sit inside the robot.',[0,0,-45],.82,0x7b7789),
 'greyscale_adapter':P('Sensors','Light ring','Circular greyscale board under the base. It sees the white boundary line and which side it is on.',[0,0,-105],.86,0x8a5fe0,{n:'ring'}),
 other:P('Frame','Part','',[0,0,0],0,0x7b7789)};

/* ---------- wiring, node for node from the supplied chart ---------- */
const NODES={ // x,y on a 940x520 board
 tn:[230,24,'Teensy 4.1','brain','Runs the whole player loop: read cameras, light ring, ultrasonics and compass, pick a behaviour, then call move().'],
 tb:[230,124,'Teensy board PCB','board','Custom shield. Every other board plugs into this one, so a damaged sensor is a connector swap, not a rewire.'],
 cam:[30,124,'OpenMV camera','dev','UART at 115200 baud. Each packet is a 0x99 header, seven data bytes and a checksum.'],
 an:[540,124,'Analog','board','Sensor breakout on the shield. The ultrasonics, laser and compass are read with analogRead().'],
 bat:[30,224,'12.6 V battery','bat','3-cell LiPo, 1500 mAh. The only power source on the robot.'],
 sw:[230,224,'Switchboard PCB','board','Splits battery power to the motor controllers, the dribbler ESC and the capacitor booster.'],
 esc:[430,224,'ESC','board','Takes a servo-style signal from the Teensy: 30 is off and 40 holds the ball on the offense robot.'],
 cap:[30,324,'Capacitors','board','Boosted from 12 V to 40 V. Stored energy grows with voltage squared, so the same capacitors hold about 11 times more.'],
 mc:[230,324,'Motor controllers','board','PWM on pins 6 to 9, direction on pins 2 to 5, one pair per motor.'],
 dm:[430,324,'Maxon dribbler motor','dev','Maxon 139885. Spins the silicone roller that keeps the ball.'],
 kick:[30,424,'Kicker','dev','The shoot pin goes high for 80 ms, then the code waits at least a second before the next kick.'],
 mot:[230,424,'Motors','dev','Four drive motors. move() caps every one at 60% duty.'],
 ring:[740,24,'Circular light sensor PCB','dev','Read through two multiplexers: four selector pins (38 to 41), two analog inputs (A0, A1).'],
 mpu:[740,124,'MPU','dev','Heading sensor. The code scales its analog reading to 0 to 359°.'],
 las:[740,224,'Laser','dev','Break-beam across the ball pocket. Below 10 on the ADC means the robot has the ball.'],
 us:[740,324,'Ultrasonics','dev','Left A11, right A7, front A6, back A10 on both robots.']};
const EDGES=[['tn','tb','sig'],['tb','cam','sig'],['tb','an','sig'],['tb','sw','sig'],['bat','sw','pow'],['sw','esc','pow'],['sw','cap','pow'],['sw','mc','pow'],['esc','dm','pow'],['cap','kick','pow'],['mc','mot','pow'],['an','ring','sig'],['an','mpu','sig'],['an','las','sig'],['an','us','sig']];

START.robocup=[teardown,wiring,ringPcb,shieldPcb,vision,driveLab,offenseLab,defenseLab];
let showInWiring,showIn3D;

function teardown(){
  let ms,s=0,goal=0,sel=null,group='All';const info=$('#td-info');
  const groups=['All','Vision','Sensors','Brain','Power','Drive','Dribbler','Kicker','Frame'];
  const v=new View($('#td-c'),{dist:690,fitw:.82,yaw:Math.PI-.6,pitch:.35,pick:o=>pick(o&&o.userData.p),tick(dt){if(Math.abs(goal-s)<.002)return false;s+=clamp(goal-s,-dt*.42,dt*.42);sl.v=Math.round(s*100);place();return true}});
  ms=buildRobot(v.root);
  const sl=ctl('#td-ctl',{label:'Take apart, top layer first',min:0,max:100,value:0,unit:'%',on:x=>{s=goal=x/100;place()}});
  function place(){const m4=new THREE.Matrix4();for(const m of ms){const i=m.userData.info,q=clamp((s-i.w*.72)/.28,0,1),k=q*q*(3-2*q),a=m.userData.at,rx=i.radial?a.x*i.e[0]:i.e[0],ry=i.radial?a.y*i.e[1]:i.e[1];
      m4.makeTranslation(rx*k,ry*k,i.e[2]*k);m.matrix.copy(m4).multiply(m.userData.base);m.matrixWorldNeedsUpdate=true}
    const q=Math.min(1,s*2.6);v.zoom=1-.4*q;v.target.y=88*q;v.dirty=true}
  function look(){for(const m of ms){const i=m.userData.info,on=group==='All'||i.g===group,hit=sel&&m.userData.p===sel;m.userData.ghost=!on;m.material.transparent=!on;m.material.opacity=on?1:.07;m.material.depthWrite=on;m.material.emissive.setHex(hit?0x7a3df0:0);m.material.emissiveIntensity=hit?.75:0;m.material.needsUpdate=true}v.dirty=true}
  function pick(p,scroll){sel=p;look();if(!p){info.innerHTML='<h3>Tap a part</h3><p class="dim">Drag to turn the robot. Pull the slider to lift it apart layer by layer, or isolate one system.</p>';return}
    const i=PARTS[p];info.innerHTML='<h3></h3><p class="dim"></p><p></p>';$('h3',info).textContent=i.t;const[a,b]=$$('p',info);a.textContent=i.g+' system';b.textContent=i.d;
    if(i.n){const k=document.createElement('button');k.className='btn';k.textContent='Trace its wiring';k.onclick=()=>{showInWiring(i.n);$('#robocup-wiring').scrollIntoView()};const d=document.createElement('div');d.append(k);info.append(d)}}
  const setG=choice('#td-groups',groups,i=>{group=groups[i];sel=null;pick(null)});
  $('#td-go').onclick=()=>{goal=1};$('#td-back').onclick=()=>{goal=0};
  $('#td-in').onclick=()=>{v.dist*=.85;v.dirty=true};$('#td-out').onclick=()=>{v.dist*=1.18;v.dirty=true};
  showIn3D=n=>{const p=Object.keys(PARTS).find(k=>PARTS[k].n===n);if(!p)return;setG(0,true);group='All';goal=1;pick(p);$('#robocup-robot').scrollIntoView()};
  pick(null);place();
}

function wiring(){
  const svg=$('#wr'),W=170,H=62,up={},down={},info=$('#wr-info');EDGES.forEach(([a,b])=>{(down[a]=down[a]||[]).push(b);(up[b]=up[b]||[]).push(a)});
  const path=([a,b])=>{const[ax,ay]=NODES[a],[bx,by]=NODES[b];
    if(a==='sw'&&b==='cap')return`M${ax} ${ay+H-8}H${ax-15}V${by+H/2}H${bx+W}`;
    if(ax===bx)return`M${ax+W/2} ${ay+H}V${by}`;const y1=ay+H/2,y2=by+H/2;
    if(bx>ax){const m=y1===y2?0:(ax+W+bx)/2-10;return m?`M${ax+W} ${y1}H${m}V${y2}H${bx}`:`M${ax+W} ${y1}H${bx}`}return`M${ax} ${y1}H${bx+W}`};
  svg.innerHTML=EDGES.map((e,i)=>`<g class="e" data-i="${i}"><path d="${path(e)}" fill="none" stroke-width="3"/><path class="fl" d="${path(e)}" fill="none" stroke-width="3" stroke-dasharray="4 14" stroke-linecap="round"/></g>`).join('')+
    Object.entries(NODES).map(([k,[x,y,t]])=>{const w=t.split(' '),h=Math.ceil(w.length/2),two=t.length>17?[w.slice(0,h).join(' '),w.slice(h).join(' ')]:[t];return`<g class="n" data-k="${k}" tabindex="0" role="button" aria-label="${t}"><rect x="${x}" y="${y}" width="${W}" height="${H}" rx="7"/>${two.map((s,i)=>`<text x="${x+W/2}" y="${y+H/2+5+(i-(two.length-1)/2)*18}" text-anchor="middle">${s}</text>`).join('')}</g>`}).join('');
  const reach=(k,m,s=new Set)=>{(m[k]||[]).forEach(n=>{if(!s.has(n)){s.add(n);reach(n,m,s)}});return s};
  showInWiring=k=>{const on=new Set([k,...reach(k,up),...reach(k,down)]);
    $$('.n',svg).forEach(n=>{n.classList.toggle('sel',n.dataset.k===k);n.classList.toggle('off',!on.has(n.dataset.k))});
    $$('.e',svg).forEach(g=>{const e=EDGES[g.dataset.i],a=on.has(e[0])&&on.has(e[1]);g.classList.toggle('off',!a);g.classList.toggle('pow',e[2]==='pow')});
    const n=NODES[k],src=[...reach(k,up)].map(x=>NODES[x][2]);info.innerHTML='<h3></h3><p></p><p class="dim"></p>';$('h3',info).textContent=n[2];const[a,b]=$$('p',info);a.textContent=n[4];b.textContent=src.length?'Depends on: '+src.join(', '):'Nothing upstream.';
    if(Object.values(PARTS).some(p=>p.n===k)){const d=document.createElement('div'),t=document.createElement('button');t.className='btn';t.textContent='Find it in the 3D model';t.onclick=()=>showIn3D(k);d.append(t);info.append(d)}};
  $$('.n',svg).forEach(n=>{n.onclick=()=>showInWiring(n.dataset.k);n.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();showInWiring(n.dataset.k)}}});
  showInWiring('kick');
}

function ringPcb(){ // sensor positions measured from the PCB layout image (635 x 620 px)
  const c=$('#ring-c'),img=$('#ring-img'),out=reads('#ring-read',['Sensors on the line','First sensor','firstWhiteAngle','Which means']);
  let off=150,ang=35;const pts=[...Array(24)].map((_,i)=>{const a=(i*15-90)*D;return[318+259*Math.sin(a),311-259*Math.cos(a)]});
  const go=paint(c,()=>{const[g,w]=fit(c),k=w/635;g.drawImage(img,0,0,w,620*k);g.fillStyle='rgba(12,9,18,.45)';g.fillRect(0,0,w,620*k);
    const nx=Math.sin(ang*D),ny=-Math.cos(ang*D);g.save();g.translate((318+nx*off)*k,(311+ny*off)*k);g.rotate(ang*D);g.fillStyle='rgba(255,255,255,.82)';g.fillRect(-600,-19*k,1200,38*k);g.restore();
    const hit=[];pts.forEach(([x,y],i)=>{const d=(x-318)*nx+(y-311)*ny-off,on=Math.abs(d)<24;if(on)hit.push(i);disc(g,x*k,y*k,Math.max(6,13*k),on?C.violet:'rgba(255,255,255,.12)',on?'#fff':C.lilac,on?3:1.5)});
    const f=hit.length?hit[0]:-1,wa=f<0?-1:(f*15-90)%360;out({'Sensors on the line':hit.length+' of 24','First sensor':f<0?'none':'#'+f,'firstWhiteAngle':wa,'Which means':f<0?'inside the field':'drive back to centre'})});
  drag(c,(x,y,w)=>{const k=w/635,dx=x/k-318,dy=y/k-311;off=clamp(Math.hypot(dx,dy),0,320);ang=Math.atan2(dx,-dy)/D;go()});
  ctl('#ring-ctl',{label:'Line distance from centre',min:0,max:320,value:150,unit:' px',on:v=>{off=v;go()}});ctl('#ring-ctl',{label:'Line direction',min:0,max:359,value:35,unit:'°',on:v=>{ang=v;go()}});
  img.complete?go():img.onload=go}

function shieldPcb(){
  const info=$('#sh-info');
  const S={silk:[['Light ring connector',15,17,56,30,'Eight pins to the light ring: four multiplexer selectors (41, 40, 39, 38), two analog returns (A1, A0), 5 V and ground. Six signals are enough to read the whole ring.'],
     ['Bluetooth header',4,46,39,29,'HC-05 module on Serial1. TX1 and RX1 cross over so each side listens to the other. It carries robot-to-robot messages.'],
     ['Camera connector',52,60,31,34,'OpenMV on Serial7: RX7, TX7, 5 V and ground. One four-wire cable for power and data.'],
     ['12 V input',76,21,23,36,'Battery feed from the switchboard, marked with polarity on the silkscreen.']],
   sch:[['Teensy 4.1',27,24,19,42,'The controller itself, socketed so it can be swapped in the pits. Pins 2 to 5 set motor direction and 6 to 9 carry PWM.'],
     ['Bluetooth, HC-05',2,23,14,15,'Pins 0 and 1, the first hardware serial port.'],['OpenMV camera',3,54,16,12,'Pins 28 and 29: RX7 and TX7.'],
     ['Five buttons',18,68,24,29,'PB1 to PB5 with 10 kΩ pull-ups on pins 10, 11, 12, 30 and 31. Used on the field to calibrate the light ring and choose a goal.'],
     ['Five status LEDs',41,68,22,29,'1 kΩ resistors in series. They show ball seen, white line, ball held, target goal and aim mode, which made debugging possible without a laptop.'],
     ['Light ring, 8-pin',73,31,13,20,'The schematic side of the light ring connector.'],['Analog bank',66,56,33,23,'Ten analog channels behind 200 Ω resistors, each beside a 5 V pin. Ultrasonics, laser and compass plug in here.'],
     ['Fused 5 V supply',72,4,25,23,'Two fuses protect the 5 V rail, so a shorted sensor does not take the controller down.']]};
  for(const k in S){const box=$('#hs-'+k);S[k].forEach(([t,x,y,w,h,d],i)=>{const b=document.createElement('button');b.type='button';b.setAttribute('aria-label',t);b.style.cssText=`left:${x}%;top:${y}%;width:${w}%;height:${h}%`;b.setAttribute('aria-pressed',false);
    b.onclick=()=>{$$('.hot-img button').forEach(q=>q.setAttribute('aria-pressed',q===b));info.innerHTML='<h3></h3><p></p>';$('h3',info).textContent=t;$('p',info).textContent=d};box.append(b);if(k==='silk'&&!i)b.click()})}}

/* ---------- field drawing ---------- */
function field(g,w,h,view){const k=Math.min(w/(FW+16),h/(FH+20)),ox=(w-FW*k)/2,oy=(h-FH*k)/2,X=x=>ox+x*k,Y=y=>oy+(FH-y)*k;
  g.fillStyle=C.turf;g.fillRect(X(0),Y(FH),FW*k,FH*k);g.strokeStyle='#8c8799';g.lineWidth=2;g.strokeRect(X(12),Y(FH-12),(FW-24)*k,(FH-24)*k);
  g.strokeStyle='#5b5666';g.beginPath();g.arc(X(FW/2),Y(FH/2),30*k,0,7);g.stroke();
  for(const[y,c]of[[FH-12-25,'#4aa3ff'],[12,'#f0cf3c']]){g.strokeRect(X(FW/2-40),Y(y+25),80*k,25*k);g.fillStyle=c;g.fillRect(X(FW/2-30),y>50?Y(FH)-7:Y(0),60*k,7)}
  return{X,Y,k}}
function bot(g,f,r,o={}){const x=f.X(r.x),y=f.Y(r.y),R=BOT*f.k;g.save();g.translate(x,y);g.rotate(r.h*D);disc(g,0,0,R,o.fill||'#d9d4e6',o.line||'#fff',2);g.fillStyle=o.fill?'#8b8698':C.violet;g.fillRect(-R*.5,-R*1.06,R,R*.36);g.beginPath();g.moveTo(0,-R*.52);g.lineTo(R*.28,R*.1);g.lineTo(-R*.28,R*.1);g.fill();g.restore()}
function rays(g,f,r){g.setLineDash([3,5]);g.lineWidth=1.5;for(const[a,v,n]of[[0,r.F,'F'],[90,r.R,'R'],[180,r.B,'B'],[270,r.L,'L']]){const q=(r.h+a)*D,s=Math.sin(q),c=Math.cos(q),x=f.X(r.x),y=f.Y(r.y),l=(v+BOT)*f.k;g.strokeStyle='#8f7bc0';g.beginPath();g.moveTo(x+s*BOT*f.k,y-c*BOT*f.k);g.lineTo(x+s*l,y-c*l);g.stroke();
    if(v>14){g.fillStyle='#d9cbf4';g.textAlign='center';const m=BOT*f.k+Math.min(34,v*f.k*.5);g.fillText(n+' '+v,x+s*m,y-c*m+4)}}g.setLineDash([])}
const ballDot=(g,f,b)=>disc(g,f.X(b.x),f.Y(b.y),Math.max(5,2.3*f.k),C.ball,'#fff',1.5);

/* ---------- two cameras, one ball ---------- */
function vision(){
  const wc=$('#vis-w'),oc=$('#vis-o'),fc=$('#vis-f');let bx=16,by=42; // ball relative to robot, cm
  const goals={y:[0,-118],b:[0,118]};
  const R=[ [wc,2.6] ];
  const all=()=>{go1();go2();go3()};
  function calc(){const cm=Math.hypot(bx,by),br=Math.atan2(bx,by),r=omniPx(cm),cx=Math.round(191-r*Math.sin(br)),cy=Math.round(102-r*Math.cos(br)),dx=cx-191,dy=cy-102,at=Math.atan2(dy,dx)/D,a1=tr(mod(360-at,360)),a2=tr(mod(a1+270,360)/2),dist=tr(Math.hypot(dx,dy));
    const g=(p)=>{const b=Math.atan2(p[0],p[1]),gx=Math.round(191-100*Math.sin(b)),gy=Math.round(102-100*Math.cos(b));return{x:gx,y:gy,b:tr(mod(360-Math.atan2(gy-102,gx-191)/D,360)/2)}};
    const deg=br/D,fa=deg>=0?Math.round(125-deg*125/27):Math.round(125-deg*115/29),fd=(cm-11+22.6)/.773,fx=Math.round(320-2*fd),see=fa>=0&&fa<240&&fx>=50&&fx<295,db=tr((320-fx)/2),ta=see?(fa<125?tr((125-fa)*27/125):tr(359-(fa-125)*29/115)):-1,td=see?tr(db*.773-22.6):-1;
    return{cm,deg,cx,cy,dx,dy,at,a1,a2,dist,Y:g(goals.y),B:g(goals.b),fa,fx,see,db,ta,td}}
  const go1=paint(wc,()=>{const[g,w,h]=fit(wc),k=h/200,cx=w/2,cy=h*.6,q=calc();g.fillStyle=C.turf;g.fillRect(0,0,w,h);
    g.strokeStyle='#4a4654';for(const r of[30,60,90]){g.beginPath();g.arc(cx,cy,r*k,0,7);g.stroke();g.fillStyle=C.grey;g.fillText(r+' cm',cx+4,cy+r*k-5)}
    g.fillStyle=q.see?'rgba(125,82,204,.55)':'rgba(125,82,204,.24)';g.beginPath();g.moveTo(cx,cy);g.arc(cx,cy,92*k,(-90-29)*D,(-90+27)*D);g.fill();
    g.strokeStyle='#fff';g.setLineDash([4,5]);g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+bx*k,cy-by*k);g.stroke();g.setLineDash([]);
    bot(g,{X:()=>cx,Y:()=>cy,k},{x:0,y:0,h:0});disc(g,cx+bx*k,cy-by*k,Math.max(9,3*k),C.ball,'#fff',2);
    g.fillStyle='#fff';g.fillText('Front',cx-16,18);g.fillStyle='#d9cbf4';g.fillText('Front camera cone',12,h-12)});
  const go2=paint(oc,()=>{const[g,w,h]=fit(oc),k=w/320,q=calc();g.fillStyle='#000';g.fillRect(0,0,w,h);g.save();g.beginPath();g.arc(191*k,102*k,110*k,0,7);g.clip();g.fillStyle='#3a3644';g.fillRect(0,0,w,h);
    g.strokeStyle='#6a6578';g.lineWidth=2;g.beginPath();g.ellipse(191*k,102*k,78*k,94*k,0,0,7);g.stroke();
    for(const[p,c]of[[q.B,'#4aa3ff'],[q.Y,'#f0cf3c']]){g.fillStyle=c;g.fillRect((p.x-22)*k,(p.y-7)*k,44*k,14*k);g.strokeStyle='#fff';g.strokeRect((p.x-22)*k,(p.y-7)*k,44*k,14*k)}g.restore();
    disc(g,191*k,102*k,17*k,'#8f8a9c');g.strokeStyle=C.lilac;g.lineWidth=2;g.beginPath();g.moveTo(191*k,102*k);g.lineTo(q.cx*k,102*k);g.lineTo(q.cx*k,q.cy*k);g.closePath();g.stroke();
    disc(g,q.cx*k,q.cy*k,4*k+2,C.ball);g.strokeStyle='#ff5a5a';g.strokeRect(q.cx*k-7*k-2,q.cy*k-7*k-2,14*k+4,14*k+4);g.fillStyle='#fff';g.fillText(`dx ${q.dx}`,8,20);g.fillText(`dy ${q.dy}`,8,38)});
  const go3=paint(fc,()=>{const[g,w,h]=fit(fc),k=w/320,q=calc();g.fillStyle='#3a3644';g.fillRect(0,0,w,h);g.fillStyle='#000';g.fillRect(0,0,50*k,h);g.fillRect(295*k,0,w,h);
    g.setLineDash([4,6]);g.strokeStyle='#8f8a9c';g.beginPath();g.moveTo(50*k,125*k);g.lineTo(295*k,125*k);g.stroke();g.setLineDash([]);g.fillStyle='#fff';
    if(q.see){const r=clamp(20-q.td*.14,6,20)*k;disc(g,q.fx*k,q.fa*k,r,C.ball);g.strokeStyle='#ff5a5a';g.lineWidth=2;g.strokeRect(q.fx*k-r,q.fa*k-r,2*r,2*r);g.fillText(`cx ${q.fx}  cy ${q.fa}`,58*k,22)}else g.fillText('No ball in the cone',58*k,22);
    const o=[['blob centre',`(${q.cx}, ${q.cy})`],['atan2(dy, dx)',q.at.toFixed(1)+'°'],['(360 - atan2) % 360',q.a1+'°'],['((angle + 270) % 360) / 2',q.a2+' (fits one byte)'],['sqrt(dx² + dy²)',q.dist+' px'],['Teensy: byte × 2',q.a2*2+'°']];
    list('#vis-om',o);list('#vis-fm',q.see?[['angle byte = cy',q.fa],['distance byte = (320 - cx) / 2',q.db],[q.fa<125?'(125 - a) × 27/125':'359 - (a - 125) × 29/115',q.ta+'°'],['d × 0.773 - 22.6',q.td+' cm'],['Agrees with omni within 10°?',Math.abs(q.ta-q.a2*2)<10?'yes, commit to the grab':'no, keep circling']]:[['orangeDetected','0'],['What the Teensy does','falls back to the 360° camera']]);
    const by=[q.a2,q.dist,1,q.Y.b,1,q.B.b,1],nm=['ball °/2','dist','seen','yel °/2','seen','blue °/2','seen'];$('#vis-by').innerHTML=[['header','0x99'],...by.map((v,i)=>[nm[i],v]),['checksum',by.reduce((a,b)=>a+b)%256]].map(([a,b])=>`<i>${b}<small>${a}</small></i>`).join('')});
  const list=(s,r)=>$(s).innerHTML=r.map(([a,b])=>`<li><span class="mono">${a}</span><b>${b}</b></li>`).join('');
  const lim=()=>{const l=Math.hypot(bx,by),m=clamp(l,13,105);bx*=m/(l||1);by*=m/(l||1)};
  drag(wc,(x,y,w,h)=>{const k=h/200;bx=(x-w/2)/k;by=(h*.6-y)/k;lim();sync();all()});
  drag(oc,(x,y,w)=>{const k=w/320,dx=x/k-191,dy=y/k-102,r=Math.hypot(dx,dy)||1,cm=(clamp(r,25,109)-25)/.85+11;bx=-dx/r*cm;by=-dy/r*cm;lim();sync();all()});
  drag(fc,(x,y,w)=>{const k=w/320,fx=clamp(x/k,52,292),fy=clamp(y/k,0,239),d=(fy<125?(125-fy)*27/125:-(fy-125)*29/115)*D,cm=clamp((320-fx)/2*.773-22.6+11,13,105);bx=Math.sin(d)*cm;by=Math.cos(d)*cm;sync();all()});
  const sa=ctl('#vis-ctl',{label:'Ball direction',min:-180,max:180,value:21,unit:'°',on:set}),sd=ctl('#vis-ctl',{label:'Ball distance',min:13,max:105,value:45,unit:' cm',on:set});
  function set(){bx=Math.sin(sa.v*D)*sd.v;by=Math.cos(sa.v*D)*sd.v;all()}function sync(){sa.v=Math.round(Math.atan2(bx,by)/D);sd.v=Math.round(Math.hypot(bx,by))}all()}

/* ---------- move() ---------- */
function driveLab(){
  const c=$('#dr-c'),out=reads('#dr-read',['Mode','Motor 1','Motor 2','Motor 3','Motor 4']);
  const go=paint(c,()=>{const r=moveMath({d:d.v%360,s:s.v,target:0,compass:mod(e.v,360),turnSpeed:6,angleThres:30}),[g,w,h]=fit(c),cx=w/2,cy=h/2,R=Math.min(w,h)*.43,k=R/62;
    g.strokeStyle=C.line;g.lineWidth=2;g.beginPath();g.arc(cx,cy,R,0,7);g.stroke();g.fillStyle=C.grey;g.textAlign='center';for(const[a,t]of[[0,'0° forward'],[90,'90°'],[180,'180°'],[270,'270°']])g.fillText(t,clamp(cx+Math.sin(a*D)*(R+ (a%180?20:12)),17,2*cx-17),cy-Math.cos(a*D)*(R+12)+4);
    const pos=[[220,1],[320,2],[40,3],[140,4]];disc(g,cx,cy,R*.5,'#2b2834','#6a6578');g.save();
    pos.forEach(([a,n],i)=>{const x=cx+Math.sin(a*D)*R*.62,y=cy-Math.cos(a*D)*R*.62,v=r.m[i],q=WHEEL[i]*D;g.save();g.translate(x,y);g.rotate(q);g.fillStyle=v?'#d9d4e6':'#6a6578';g.fillRect(-6,-19,12,38);g.restore();const L=v*k*.9;arrow(g,x,y,x+Math.sin(q)*L,y-Math.cos(q)*L,C.lilac,4);g.fillStyle='#fff';g.fillText('M'+n,cx+Math.sin(a*D)*R*.4,cy-Math.cos(a*D)*R*.4+5)});g.restore();
    if(r.mode==='drive'){const Q=tr((d.v%360)/90),A=[[50,310],[50,130],[230,130],[230,310]][Q],dir=d.v*D,S=s.v*k; // the parallelogram solved by the law of sines
      const u=A.map(a=>[Math.sin(a*D),-Math.cos(a*D)]),t=[Math.sin(dir)*S,-Math.cos(dir)*S],det=u[0][0]*u[1][1]-u[0][1]*u[1][0],p=(t[0]*u[1][1]-t[1]*u[1][0])/det,q=(u[0][0]*t[1]-u[0][1]*t[0])/det;
      const a=[cx+u[0][0]*p,cy+u[0][1]*p],b=[cx+u[1][0]*q,cy+u[1][1]*q],T=[cx+t[0],cy+t[1]];g.setLineDash([4,5]);g.strokeStyle='#8f7bc0';g.lineWidth=2;g.beginPath();g.moveTo(...a);g.lineTo(...T);g.lineTo(...b);g.stroke();g.setLineDash([]);
      arrow(g,cx,cy,...a,'#8f7bc0',3);arrow(g,cx,cy,...b,'#8f7bc0',3);arrow(g,cx,cy,...T,'#fff',5)}
    const st=(n,v)=>`<li><span class="mono">${n}</span><b>${v}</b></li>`;$('#dr-m').innerHTML=st('refLine: nearest wheel axis',r.refLine+'°')+st('refAngle = |refLine - d|',r.refAngle+'°')+st('sineAngle: angle between axes',r.sineAngle+'°')+st(`faster = ${s.v} · sin(${180-r.refAngle-r.sineAngle}°) / sin(${r.sineAngle}°)`,r.faster)+st(`slower = ${s.v} · sin(${r.refAngle}°) / sin(${r.sineAngle}°)`,r.slower)+st('correction = 0.08 × angleDif',(.08*r.angleDif).toFixed(2));
    out({Mode:r.mode,'Motor 1':r.m[0],'Motor 2':r.m[1],'Motor 3':r.m[2],'Motor 4':r.m[3]})});
  const d=ctl('#dr-ctl',{label:'Direction d',min:0,max:359,value:25,unit:'°',on:go}),s=ctl('#dr-ctl',{label:'Speed s',min:0,max:60,value:45,unit:'%',on:go}),e=ctl('#dr-ctl',{label:'Heading error',min:-60,max:60,value:0,unit:'°',on:go});
  drag(c,(x,y,w,h)=>{const dx=x-w/2,dy=h/2-y;d.v=tr(mod(Math.atan2(dx,dy)/D,360));s.v=clamp(Math.round(Math.hypot(dx,dy)/(Math.min(w,h)*.43)*62),0,60);go()});go()}

/* ---------- offense simulator ---------- */
function offenseLab(){
  const c=$('#of-c'),out=reads('#of-read',['State','Facing','Robot-relative direction','Speed','Has ball']),names=Object.keys(STRAT);let S=STRAT[names[0]],r,b,foe,trail,end=0,run=true,msg='',goals=0,line=0,grab=null;
  function reset(){const[a,q]=S.start;r=new Robot(...a);b=q?newBall(...q):newBall(a[0],a[1]+11);if(!q){b.held=r;r.lastLaser=0}foe=S.foe?{x:112,y:120,h:270,dumb:true}:null;trail=[];end=0;msg='';line=0}
  function pick(i){S=STRAT[names[i]];$('#of-t').textContent=S.title;$('#of-d').textContent=S.text;$('#of-code').innerHTML=S.code.map(l=>`<span>${l.replace(/</g,'&lt;')}</span>`).join('');reset();run=true;pb()}
  const pb=()=>$('#of-play').textContent=run?'Pause':'Play';choice('#of-tabs',names,pick);
  $('#of-play').onclick=()=>{run=!run;pb()};$('#of-reset').onclick=()=>{reset();run=true;pb()};
  drag(c,(x,y,w,h,k)=>{const q=Math.min(w/(FW+16),h/(FH+20)),X=clamp((x-(w-FW*q)/2)/q,10,FW-10),Y=clamp(FH-(y-(h-FH*q)/2)/q,10,FH-24);if(k==='down'){grab=Math.hypot(X-b.x,Y-b.y)<13&&S.start[1]?'b':Math.hypot(X-r.x,Y-r.y)<22?'r':S.start[1]?'b':'r';if(grab==='r'||b.held){const st=!!S.start[1];r=new Robot(r.x,r.y);if(!st){b=newBall(r.x,r.y+11);b.held=r;r.lastLaser=0}else b.held=null}end=0;msg='';trail=[]}
    if(grab==='b'){b.held=null;b.x=X;b.y=Y;b.vx=b.vy=0}else{r.x=X;r.y=Y;if(b.held===r){b.x=X;b.y=Y+11}}},()=>grab=null);
  window.simOffense=(name,n=20)=>{S=STRAT[name];reset();let t=0,res='';while(t<n&&!res){res=tick(1/60)||'';t+=1/60}const o={name,res,t:t.toFixed(1),reach:r.reach,x:r.x|0,y:r.y|0,h:r.h|0};reset();return o};
  function tick(dt){r.sense(b);line=S.run(r,b);r.step(dt,b);const e=ballStep(b,foe?[r,foe]:[r],dt,r.t);
    if(foe){const dx=b.x-foe.x,dy=b.y-foe.y,l=Math.hypot(dx,dy)||1;if(l>BOT){foe.x+=dx/l*26*dt;foe.y+=dy/l*26*dt}foe.h=Math.atan2(dx,dy)/D;const ex=foe.x-r.x,ey=foe.y-r.y,m=Math.hypot(ex,ey)||1;if(m<2*BOT+1){foe.x=r.x+ex/m*(2*BOT+1);foe.y=r.y+ey/m*(2*BOT+1)}foe.x=clamp(foe.x,BOT,FW-BOT);foe.y=clamp(foe.y,BOT,FH-BOT)}
    return e}
  loop(c,dt=>{if(run&&!grab){if(end){end-=dt;if(end<=0)reset()}else for(let i=0;i<2;i++){if(tick(dt/2)==='goal'){goals++;msg='Goal';end=1.6;b.vx=b.vy=0;break}}if(!end&&(r.t>22000||(!b.held&&r.t-r.kickAt>3200&&r.kickAt>0))){msg=msg||'Missed, going again';end=1.2}}else r.sense(b);
    const[g,w,h]=fit(c),f=field(g,w,h);if(!grab&&run&&!end)trail.push([r.x,r.y]);if(trail.length>900)trail.shift();
    g.strokeStyle='#7d52cc';g.lineWidth=3;g.beginPath();trail.forEach(([x,y],i)=>i?g.lineTo(f.X(x),f.Y(y)):g.moveTo(f.X(x),f.Y(y)));g.stroke();rays(g,f,r);if(foe)bot(g,f,foe,{fill:'#4a4654',line:'#8c8799'});bot(g,f,r);
    if(r.d!==STOP){const a=(r.h+r.d)*D,L=(8+r.s*.45)*f.k;arrow(g,f.X(r.x),f.Y(r.y),f.X(r.x)+Math.sin(a)*L,f.Y(r.y)-Math.cos(a)*L,C.lilac,4)}ballDot(g,f,b);
    if(msg){g.font='700 26px Archivo,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(msg,w/2,h/2)}
    out({State:'reach '+r.reach,Facing:tr(r.h)+'°','Robot-relative direction':r.d===STOP?'STOP':tr(mod(r.d,360))+'°',Speed:tr(r.s)+'%','Has ball':r.hasBall?'yes':'no'});$$('#of-code span').forEach((s,i)=>s.classList.toggle('hot',i===line))});
  pick(0)}

/* ---------- defense simulator ---------- */
function defenseLab(){
  const c=$('#de-c'),out=reads('#de-read',['lateralOffset','depthOffset','farWeight','Direction','Speed']);let r=new Robot(FW/2,40),b=newBall(100,120),auto=true,t=0,hold=false;
  const reset=()=>{r=new Robot(FW/2,40)};window.simDefense=(x,y,n=6)=>{const q=new Robot(FW/2,40),z=newBall(x,y);for(let i=0;i<n*60;i++){q.sense(z);defenseMain(q);q.step(1/60,z)}return[x,y,'->',q.x|0,q.y|0,q.why]};
  drag(c,(x,y,w,h)=>{const q=Math.min(w/(FW+16),h/(FH+20));auto=false;hold=true;pb();b.x=clamp((x-(w-FW*q)/2)/q,4,FW-4);b.y=clamp(FH-(y-(h-FH*q)/2)/q,4,FH-4)},()=>hold=false);
  const pb=()=>$('#de-auto').textContent=auto?'Stop the ball':'Move the ball for me';$('#de-auto').onclick=()=>{auto=!auto;pb()};$('#de-reset').onclick=reset;pb();
  loop(c,dt=>{if(auto){t+=dt;b.x=FW/2+58*Math.sin(t*.9);b.y=112+34*Math.sin(t*1.7+1)}for(let i=0;i<2;i++){r.sense(b);defenseMain(r);r.step(dt/2,b)}
    const[g,w,h]=fit(c),f=field(g,w,h);g.fillStyle='rgba(125,82,204,.22)';g.fillRect(f.X(0),f.Y(30+BOT+10),FW*f.k,10*f.k);g.fillStyle='#d9cbf4';g.fillText('target depth',f.X(3),f.Y(30+BOT+11.5));
    g.strokeStyle='rgba(255,255,255,.35)';g.setLineDash([4,6]);g.beginPath();g.moveTo(f.X(b.x),f.Y(b.y));g.lineTo(f.X(FW/2),f.Y(0));g.stroke();g.setLineDash([]);rays(g,f,r);bot(g,f,r);if(r.d!==STOP){const a=(r.h+r.d)*D,L=(8+r.s*.5)*f.k;arrow(g,f.X(r.x),f.Y(r.y),f.X(r.x)+Math.sin(a)*L,f.Y(r.y)-Math.cos(a)*L,C.lilac,4)}ballDot(g,f,b);
    const m=r.dm||{};$('#de-why').textContent=r.why;out({lateralOffset:m.lateral===undefined?'n/a':m.lateral+'°',depthOffset:m.depth===undefined?'n/a':m.depth+' cm',farWeight:m.far===undefined?'n/a':m.far.toFixed(2),Direction:r.d===STOP?'STOP':tr(mod(r.d,360))+'°',Speed:r.d===STOP?0:tr(r.s)+'%'})})}
