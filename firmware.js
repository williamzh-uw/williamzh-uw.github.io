// Port of the RoboCup Teensy firmware (func.cpp, aroundball.cpp, offense.cpp, defense.cpp).
// int arithmetic truncates exactly where the C++ does.
const STOP=360,OFF=0,ON=1,R2D=57.2958;
const sinLaw=(a,b,s)=>tr(Math.sin(a*3.1415926/180)*s/Math.sin(b*3.1415926/180));
function getAngleDif(target,cur){
  if(target<180)return cur>target+180?-360+cur-target:cur-target;
  return cur>target-180?cur-target:360-target+cur}
const motorSign=[[1,1,-1,-1],[-1,1,1,-1],[-1,-1,1,1],[1,-1,-1,1]];
const WHEEL=[310,50,130,230]; // drive line of motors 1..4, degrees clockwise from forward
function moveMath(o){ // o:{d,s,target,compass,turnSpeed,angleThres,ratio}
  const d=o.d,s=o.s,q=tr(d/90),r={};
  r.angleDif=getAngleDif(o.target,o.compass);
  r.refLine=50+90*q-10*(q%2);r.refAngle=Math.abs(r.refLine-d);
  r.sineAngle=tr(90+10*(r.refAngle?tr((d-r.refLine)/r.refAngle):0)*(q%2?-1:1)); // Cortex-M7 returns 0 for x/0
  r.faster=sinLaw(180-r.refAngle-r.sineAngle,r.sineAngle,s);r.slower=sinLaw(r.refAngle,r.sineAngle,s);
  const comb=q%2?[r.faster,r.slower,r.faster,r.slower]:[r.slower,r.faster,r.slower,r.faster];
  const sd=(d+50)%360;r.sign=sd<90?0:sd<180?1:sd<270?2:3;
  let m=comb.map((v,i)=>motorSign[r.sign][i]*v);
  if(d===STOP)m=[0,0,0,0];r.drive=m.slice();
  if(Math.abs(r.angleDif)>o.angleThres){m=Array(4).fill(r.angleDif<0?o.turnSpeed:-o.turnSpeed);r.mode='turn in place'}
  else if(d===STOP){m=Array(4).fill(Math.abs(r.angleDif)<8?0:r.angleDif<0?o.turnSpeed:-o.turnSpeed);r.mode=m[0]?'turn in place':'stop'}
  else{m=m.map(v=>tr(v-(o.ratio??.08)*r.angleDif));r.mode='drive'}
  r.m=m.map(v=>clamp(v,-60,60)+0);return r}
function wheelsToBody(m){ // sum of the four drive vectors, as the parallelogram in move() assumes
  let x=0,y=0;m.forEach((w,i)=>{const s=i===2||i===3?-1:1,a=(i===2?310:i===3?50:WHEEL[i])*D;x+=s*w*Math.sin(a)/2;y+=s*w*Math.cos(a)/2});
  return{x,y,w:(m[0]+m[1]+m[2]+m[3])/4}}

const FW=165,FH=210,BOT=9,SPEED=3.1,SPIN=21; // field in cm; SPEED and SPIN scale firmware units to motion
class Robot{
  constructor(x,y){Object.assign(this,{x,y,h:0,d:STOP,s:0,target:0,turnSpeed:6,angleThres:30,ratio:.08,ball:false,t:0,lastLaser:-1e9,kickAt:-1e9});this.reset()}
  reset(){Object.assign(this,{reach:0,side:0,flag:0,lastReach:0,spinTarget:0,note:''})}
  ray(rel){const a=(this.h+rel)*D,sx=Math.sin(a),cy=Math.cos(a);let t=1e9;
    if(sx>1e-6)t=Math.min(t,(FW-this.x)/sx);if(sx<-1e-6)t=Math.min(t,-this.x/sx);if(cy>1e-6)t=Math.min(t,(FH-this.y)/cy);if(cy<-1e-6)t=Math.min(t,-this.y/cy);return Math.max(0,tr(t-BOT))}
  sense(b){this.F=this.ray(0);this.R=this.ray(90);this.B=this.ray(180);this.L=this.ray(270);this.compass=clamp(tr(mod(this.h,360)),0,359);
    const dx=b.x-this.x,dy=b.y-this.y;this.cm=Math.hypot(dx,dy);const px=omniPx(this.cm);
    const near=(b.held===this)?0:mod(Math.atan2(dx,dy)/D-this.h,360);this.ang=tr(near/2)*2;this.dist=tr(px);
    if(b.held===this)this.lastLaser=this.t;this.hasBall=this.t-this.lastLaser<200}
  kick(b){if(this.t-this.kickAt>1080&&this.F>=17){this.kickAt=this.t;if(b.held===this){b.held=null;const a=this.h*D;b.vx=Math.sin(a)*270;b.vy=Math.cos(a)*270;b.free=this.t+500;return true}}return false}
  step(dt,b){this.t+=dt*1000;const d=this.d===STOP?STOP:mod(tr(this.d),360),r=this.mm=moveMath({d,s:tr(this.s),target:mod(this.target,360),compass:this.compass,turnSpeed:this.turnSpeed,angleThres:this.angleThres,ratio:this.ratio});
    const q0=wheelsToBody(r.m),v=this.vel||(this.vel={x:0,y:0,w:0}),lag=1-Math.exp(-dt/.07),a=this.h*D;for(const k in q0)v[k]+=(q0[k]-v[k])*lag; // motors have inertia
    this.h=mod(this.h+v.w*SPIN*dt,360);this.w=v.w;
    this.x=clamp(this.x+(v.x*Math.cos(a)+v.y*Math.sin(a))*SPEED*dt,BOT,FW-BOT);this.y=clamp(this.y+(-v.x*Math.sin(a)+v.y*Math.cos(a))*SPEED*dt,BOT,FH-BOT);
    if(b.held===this){const q=this.h*D;b.x=this.x+Math.sin(q)*(BOT+1.2);b.y=this.y+Math.cos(q)*(BOT+1.2);b.vx=b.vy=0}}
}
const omniPx=cm=>clamp(25+(cm-11)*.85,17,109); // stand-in for the mirror's radial profile
const newBall=(x,y)=>({x,y,vx:0,vy:0,held:null,free:0});
function ballStep(b,bots,dt,t){ // returns 'goal' when it crosses either goal line
  if(b.held)return;b.x+=b.vx*dt;b.y+=b.vy*dt;const k=Math.exp(-.55*dt);b.vx*=k;b.vy*=k;
  if(Math.abs(b.x-FW/2)<30&&b.y>FH-3)return'goal';
  if(b.x<2.2||b.x>FW-2.2){b.vx*=-.55;b.x=clamp(b.x,2.2,FW-2.2)}if(b.y<2.2||b.y>FH-2.2){b.vy*=-.55;b.y=clamp(b.y,2.2,FH-2.2)}
  for(const r of bots){const dx=b.x-r.x,dy=b.y-r.y,l=Math.hypot(dx,dy)||1;if(l<BOT+3.2){const rel=mod(Math.atan2(dx,dy)/D-r.h+180,360)-180;
    if(!r.dumb&&Math.abs(rel)<32&&t>b.free){b.held=r;return}if(l<BOT+2.2){b.x=r.x+dx/l*(BOT+2.2);b.y=r.y+dy/l*(BOT+2.2)}}}}

/* ---- aroundball.cpp ---- */
function aroundMath(ang,dist){let a=ang>180?(360-ang)/180:ang/180;a=1-Math.exp(-1.2*clamp(a,0,1));const dr=clamp(1-(dist-25)/75,0,1),off=90*a*dr*(ang>180?1.2:1.35);
  const sp=Math.pow(clamp(dist/100,0,1),1.88)*(65-30)+30;return{a,dr,off,dir:tr(ang>180?ang-off:ang+off),speed:tr(sp)}}
function repel(d,s,p,v){return d>=s?1:d>=p?(d-p)/(s-p):d>=v?(d-p)/(p-v):-1}
function airWall(r){const a=(90-r.d)*D;let x=Math.cos(a)*r.s,y=Math.sin(a)*r.s;x*=x>=0?repel(r.R,100,10,0):repel(r.L,100,10,0);y*=y>=0?repel(r.F,100,12,0):repel(r.B,100,12,0);polar(r,x,y)}
function polar(r,x,y){const m=Math.hypot(x,y);r.s=tr(m);r.d=m>.01?tr(90-Math.atan2(y,x)/D+360)%360:STOP}
function aroundBall(r){const k=r.am=aroundMath(r.ang,r.dist);r.target=0;r.angleThres=45;r.turnSpeed=5;r.s=k.speed;r.d=k.dir;r.flag=r.ang>90&&r.ang<270?0:1}
const getAimAngle=r=>Math.abs(r.L-r.R)<28?0:r.L<r.R?25:335;
const dif=r=>Math.abs(getAngleDif(r.target,r.compass));
function aimTarget(r){const right=r.R<r.L,x=Math.abs(75-(right?r.R:r.L)),k=r.F<45?1.2:1,a=Math.atan2(x,r.F)*R2D;return tr(right?360-a*k:a*k)}
const STRAT={
  aroundBall:{title:'aroundBall()',text:'Driving straight at the ball would knock it away, so the robot curls behind it. The closer the ball and the larger its angle, the more the heading is pushed off the direct line. Then aimShootUltra() picks 0°, 25° or 335° from the side ultrasonics and kicks after 300 ms.',start:[[45,135],[88,92]],
    code:['r = 1 - exp(-1.2 * angleRatio)','offset = 90 * r * distRatio * 1.35','setDir(ballAngle + offset)','if (hasBall()) setTarget(getAimAngle())','if (millis() - lastReach > 300) kick()'],
    run(r,b){if(!r.hasBall){aroundBall(r);airWall(r);r.reach=0;return r.am.off>8?1:2}
      r.turnSpeed=2;r.d=0;r.s=30;if(r.reach===0){r.angleThres=60;r.target=getAimAngle(r);if(dif(r)<9){r.lastReach=r.t;r.reach=1}}else if(r.t-r.lastReach>300)r.kick(b);airWall(r);return r.reach?4:3}},
  hideBall:{title:'hideBall()',text:'Turn to face the side wall so the ball is pinned between robot and wall, where nobody can reach it. Drive sideways up the wall, holding 25 cm with the front ultrasonic, until the end wall is under 36 cm away. Back off, spin toward the goal and kick.',start:[[30,70],null],foe:true,
    code:['0 setTarget(270)','1 setDir(90 - (front - 25) * 2)','2 setDir(180)','3 setTarget(30)','4 if (angleDif < 6) kick()'],
    run(r,b){r.angleThres=10;r.turnSpeed=5;const L=r.side===1;
      if(r.reach===0){r.d=STOP;if(!r.side){if(r.L<r.R){r.target=270;r.side=1}else{r.target=90;r.side=2}}if(dif(r)<6)r.reach=1;return 0}
      if(r.reach===1){const o=(r.F-25)*2;r.d=L?90-o:270+o;r.s=20;if((L?r.R:r.L)<36)r.reach=2;return 1}
      if(r.reach===2){r.d=180;if(r.F>32)r.reach=3;return 2}
      if(r.reach===3){r.d=STOP;r.target=L?30:330;r.reach=4;return 3}
      if(dif(r)<6){r.kick(b);return 4}return 3}},
  bounceShot:{title:'bounceShot()',text:'When the direct line is covered, turn to 300° or 50° and bank the ball off the side wall. Which wall depends on the shorter side ultrasonic.',start:[[34,110],null],
    code:['if (left < right) setTarget(300)','else              setTarget(50)','if (angleDif < 8) reach = 1','setDribbler(DRIBBLER_KICK); kick()'],
    run(r,b){r.angleThres=10;r.turnSpeed=5;if(r.reach===0){r.d=STOP;if(!r.side){r.side=r.L<r.R?1:2;r.target=r.side===1?300:50}else if(dif(r)<8)r.reach=1;return r.side===1?0:1}r.kick(b);return 3}},
  backSpin:{title:'backSpin()',text:'Turn your back on the goal, reverse toward it with the robot between the defender and the ball, then whip round at five times the normal turn speed. The dribbler lets go mid-spin and the ball is slung at the goal without the kicker.',start:[[52,70],null],
    code:['spinTarget = aimTarget() - 20 + 180','setTarget(180)','setDir(spinTarget); setSpeed(8)','if (back < 40) setTurningSpeed(25)','setTarget(10)'],
    run(r,b){r.angleThres=10;r.turnSpeed=5;if(r.reach===0){r.d=STOP;if(!r.side){r.side=r.L<r.R?1:2;r.spinTarget=(aimTarget(r)+(r.side===1?-20:20)+180)%360;r.target=180}if(dif(r)<6)r.reach=1;return 1}
      r.d=r.spinTarget;r.s=8;if(r.B<40||r.whip){r.whip=true;r.angleThres=5;r.turnSpeed=25;r.target=r.side===1?10:350;
        if(b.held===r){const dirn=Math.sign(r.w||0),tan=mod(r.h+90*dirn,360),goal=mod(Math.atan2(FW/2-b.x,FH-b.y)/D,360);if(Math.abs(r.w)>12&&Math.abs(mod(tan-goal+180,360)-180)<14){b.held=null;b.vx=Math.sin(tan*D)*190;b.vy=Math.cos(tan*D)*190;b.free=r.t+900}}
        return r.turnSpeed===25?4:3}return 2}}
};
/* ---- defense.cpp ---- */
const D_MAX=35,D_MIN=10;
function defendMath(flip,dist,back){const o={};let l=flip-180;if(l>180)l-=360;if(l<-180)l+=360;o.lateral=l;o.depth=back-30;o.far=clamp((dist-50)/70,0,1);
  if(Math.abs(l)<4&&Math.abs(o.depth)<10){o.dir=STOP;o.speed=0;return o}
  const k=D_MAX/15;o.x=clamp(tr(-(l*(1-o.far))*k),-D_MAX,D_MAX);o.y=clamp(tr(-o.depth*k),-D_MAX,D_MAX);
  o.dir=tr(90-Math.atan2(o.y,o.x)/D+360)%360;o.speed=clamp(tr(Math.hypot(o.x,o.y)),D_MIN,D_MAX);return o}
function defenseMain(r){const flip=(180-r.ang+360)%360;r.angleThres=30;r.turnSpeed=6;r.ratio=.4;r.target=0;const thr=53;
  if(r.B>45){r.why='Too far out: backPosition()';r.dm=null;backPosition(r,0,-75);return}
  if(r.R<thr&&r.ang<180||r.L<thr&&r.ang>180){const map=10*r.R-510,right=r.R<r.L,c=right?clamp(map,-90,0):clamp(Math.abs(map),0,90),f=(flip+c)%360;
    let l=f-180;if(l>180)l-=360;if(l<-180)l+=360;const dep=(right?r.R:r.L)-42,o=r.dm={lateral:l,depth:dep,far:0};r.why='Curve round the goal box: defendMoveCorner()';
    if(Math.abs(l)<5&&Math.abs(dep)<45){r.d=STOP;return}
    const k=D_MAX/15;o.x=clamp(tr(l*k),-D_MAX,D_MAX);o.y=clamp(tr(dep*k),-D_MAX,D_MAX);let dir=tr(90-Math.atan2(o.y,o.x)/D+360)%360;dir-=c;r.d=dir;r.s=15;
    const a=(90-r.d)*D;let x=Math.cos(a)*r.s,y=Math.sin(a)*r.s;y*=y>=0?repel(40-r.B,15,10,0):repel(r.B,25,15,0);polar(r,x,y);o.dir=r.d;o.speed=r.s;return}
  if(r.B<30){r.why='Too deep: step out';r.d=0;r.s=18;r.dm=null;return}
  const o=r.dm=defendMath(flip,r.dist,r.B);r.d=o.dir;r.s=o.speed;r.why=o.dir===STOP?'Inside the deadzone: hold':o.far>=1?'Ball is far: hold depth':'Track the ball: defendMove()'}
function backPosition(r,tx,ty){const py=r.B-r.F-ty,px=r.L-r.R-tx,d=tr(Math.hypot(px,py));if(d>15){r.s=tr(clamp(13+tr(d/10),10,30));r.d=tr(mod(Math.atan2(-px,-py)/D,360))}else r.d=STOP}
