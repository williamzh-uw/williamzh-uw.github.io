/* ================= VEX drone defense ================= */
START.vex=[bowView,launchAnim,railAnim,trackLab,aimLab];

function bowView(){
  const data=JSON.parse($('#d-bow').textContent),G={
    spine:['Center beam','The spine. Every launcher pushes against this beam, and the trigger runs along it.',/^(main_beam|beam_2x9)/],
    diamond:['Front diamond','Four beams in a diamond. The corners anchor the rubber bands and set how far the net spreads.',/^(diamond|corner|spoke|tip_pin)/],
    rails:['Rail guides','Four rails, one per net corner. Each slider runs down its rail and off the end.',/^(rail_|edge_mid|tip_spacer)/],
    braces:['45° blue braces','Hold the rail guides to the center beam at 45 degrees and stop the launchers rotating.',/^blue_/],
    cross:['Perpendicular support','The 2x9 beam lines up rail holes that would otherwise miss the center beam, locking the frame.',/^(white_|orth_)/]};
  const col=[0xb9b7c2,0x35323f,0x3f86dc,0xf2f0f7];let s=0,goal=0,sel=-1;const info=$('#bow-info'),keys=Object.keys(G);
  const v=new View($('#bow-c'),{dist:9.4,fitw:1.45,yaw:-.75,pitch:.32,target:[0,0,0],tick(dt){if(Math.abs(goal-s)<.002)return false;s+=clamp(goal-s,-dt*.9,dt*.9);sl.v=Math.round(s*100);place();return true},pick:o=>show(o?keys.indexOf(o.userData.k):-1)});
  const R=new THREE.Group();R.rotation.y=-Math.PI/2;v.root.add(R);const ms=data.map(p=>{const m=new THREE.Mesh(mesh(p,.7),new THREE.MeshStandardMaterial({color:col[p.m],roughness:.5,metalness:.05,side:THREE.DoubleSide}));const k=keys.find(k=>G[k][2].test(p.n))||'spine';m.geometry.computeBoundingBox();const c=m.geometry.boundingBox.getCenter(new THREE.Vector3());m.position.z=-1.6;m.userData={k,c};R.add(m);return m});
  const amt={spine:[0,0],diamond:[.35,-1.5],rails:[1.1,0],braces:[.75,-.5],cross:[.7,.9]};
  function place(){for(const m of ms){const{k,c}=m.userData,[r,z]=amt[k],l=Math.hypot(c.x,c.y)||1,q=l<.08?0:r;m.position.set(c.x/l*q*s,c.y/l*q*s,-1.6+z*s)}v.dirty=true}
  function show(i){sel=i;if(i>=0)set(i+1,true);else set(0,true);for(const m of ms){const on=i<0||m.userData.k===keys[i];m.material.transparent=!on;m.material.opacity=on?1:.1;m.material.depthWrite=on;m.material.needsUpdate=true}v.dirty=true;
    info.innerHTML='<h3></h3><p></p>';$('h3',info).textContent=i<0?'Four launchers, one skeleton':G[keys[i]][0];$('p',info).textContent=i<0?'The hardest part of the build. Angled joints and locked rotation across four directions spread the net around the drone. Tap a part or pick a group.':G[keys[i]][1]}
  const set=choice('#bow-g',['Whole frame',...keys.map(k=>G[k][0])],i=>show(i-1));
  const sl=ctl('#bow-ctl',{label:'Separate the joints',min:0,max:100,value:0,unit:'%',on:x=>{s=goal=x/100;place()}});$('#bow-x').onclick=()=>goal=goal>.5?0:1;show(-1)}

function launchAnim(){ // crank-slider with proportions measured from the cross-section drawing
  const svg=$('#la'),R=70,L=151;let a=0,play=false,fly=0,pause=0;
  svg.innerHTML=`<g id="la-net"></g>
   <rect x="170" y="112" width="330" height="136" rx="16" fill="#36323f"/>${[...Array(7)].map((_,i)=>[135,225].map(y=>`<circle cx="${205+i*45}" cy="${y}" r="9" fill="#1b1922"/>`).join('')).join('')}
   <g id="la-a1"><path d="M-34 -20L-8 -36L44 -22L46 -6L26 2L30 62L18 66L-12 12L-30 10Z" fill="#a9a6b3" stroke="#e5e2ee" stroke-width="2"/><circle r="8" fill="#1b1922"/><path d="M40 -26L50 -4" stroke="#e5e2ee" stroke-width="5"/></g>
   <g id="la-a2"><path d="M-34 20L-8 36L44 22L46 6L26 -2L30 -62L18 -66L-12 -12L-30 -10Z" fill="#a9a6b3" stroke="#e5e2ee" stroke-width="2"/><circle r="8" fill="#1b1922"/><path d="M40 26L50 4" stroke="#e5e2ee" stroke-width="5"/></g>
   <path id="la-b1" stroke="#f0cf3c" stroke-width="11" stroke-linecap="round"/><path id="la-b2" stroke="#f0cf3c" stroke-width="11" stroke-linecap="round"/>
   <g id="la-t"><path d="M-190 -62H-133V-24H8A24 24 0 0 1 8 24H-133V62H-190Z" fill="#85818f" stroke="#e5e2ee" stroke-width="2"/></g>
   <g id="la-g" transform="translate(520 180)"><path d="${gearPath(48,98,6)}" fill="#3f6fd0" stroke="#a9c4ff" stroke-width="1.5"/>${[[0,0],[35,0],[-35,0],[0,35],[0,-35],[35,35],[-35,35],[35,-35],[-35,-35],[70,0],[0,70],[0,-70]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="8" fill="#16223f"/>`).join('')}</g>
   <g id="la-c"><rect x="-14" y="-14" width="${L+28}" height="28" rx="14" fill="#2c57ae" stroke="#a9c4ff" stroke-width="2"/>${[0,.2,.4,.6,.8,1].map(k=>`<circle cx="${k*L}" r="6" fill="#101a33"/>`).join('')}</g>
   <g font-size="17" fill="#fff"><text x="0" y="98">Rubber band</text><text x="196" y="38">Anchor</text><text x="142" y="186" id="la-tt">Trigger tee</text><text x="352" y="300">Crank</text><text x="440" y="334">48-tooth gear, on the motor</text></g>
   <path d="M376 284L412 205" stroke="#fff" stroke-width="1.5"/>`;
  const q=s=>$(s,svg),out=reads('#la-read',['Gear rotation','Tee travel','Anchor','Band']);
  function draw(){const th=(180-a)*D,px=520+R*Math.cos(th),py=180+R*Math.sin(th),tx=px-Math.sqrt(L*L-(py-180)**2),tr0=520-R-L,pull=tx-tr0,push=Math.asin(clamp(pull/66,0,1))/D,rot=push<46?push:Math.min(62,46+(pull-47)*.8),gone=rot>=34;
    q('#la-g').setAttribute('transform',`translate(520 180) rotate(${-a})`);q('#la-t').setAttribute('transform',`translate(${tx} 180)`);q('#la-tt').setAttribute('x',tx-118);
    q('#la-c').setAttribute('transform',`translate(${tx} 180) rotate(${Math.atan2(py-180,px-tx)/D})`);
    q('#la-a1').setAttribute('transform',`translate(150 72) rotate(${-rot})`);q('#la-a2').setAttribute('transform',`translate(150 288) rotate(${rot})`);
    const x=gone?Math.max(-260,190-fly*1500):196,e=(id,y)=>q(id).setAttribute('d',`M${gone?x-150:-20} ${y}H${x}`);e('#la-b1',58);e('#la-b2',302);
    out({'Gear rotation':Math.round(a)+'°','Tee travel':Math.round(pull/110*100)+'%',Anchor:Math.round(rot)+'° turned',Band:gone?'released':'held, energy stored'});return gone}
  const sl=ctl('#la-ctl',{label:'Turn the gear by hand',min:0,max:112,value:0,unit:'°',on:v=>{play=false;a=v;fly=0;draw()}});
  $('#la-go').onclick=()=>{a=0;fly=0;pause=0;play=true};
  loop(svg,dt=>{let g=draw();if(g&&fly<1)fly+=dt;if(play){if(a<112){a=Math.min(112,a+dt*70);sl.v=Math.round(a)}else if((pause+=dt)>1.3){play=false}}});draw()}

function railAnim(){
  const svg=$('#ra');let x=1,v=0,go=false,pull=100,t=0,peak=0;
  svg.innerHTML=`<path d="M150 210H650L690 238H150Z" fill="#4b4755"/><path d="M150 210H650L690 238" fill="none" stroke="#a9a6b3" stroke-width="2"/>
   <rect x="146" y="238" width="548" height="34" fill="#7f7b8b"/>${[...Array(12)].map((_,i)=>`<path d="M${190+i*42} 238V272" stroke="#57535f" stroke-width="3"/>`).join('')}
   <path id="ra-net" fill="none" stroke="#fff" stroke-width="3"/><path id="ra-band" fill="none" stroke="#f0cf3c" stroke-width="12" stroke-linecap="round"/>
   <g id="ra-s"><rect x="-26" y="-68" width="52" height="66" rx="5" fill="#a9a6b3" stroke="#fff" stroke-width="2"/><rect x="-13" y="-68" width="26" height="22" fill="#1b1922"/><circle cy="-26" r="10" fill="#1b1922"/></g>
   <g font-size="17" fill="#fff"><text x="712" y="230">Rail</text><text x="712" y="262">VEX beam</text><text x="24" y="134">Net</text><text x="24" y="190" fill="#f0cf3c">Band</text><text id="ra-l" y="126" text-anchor="middle">Slider</text></g>`;
  const q=s=>$(s,svg),out=reads('#ra-read',['Band stretch','Stored energy','Slider speed']);
  function draw(){const X=170+x*450;q('#ra-s').setAttribute('transform',`translate(${X} 210)`);q('#ra-l').setAttribute('x',Math.max(X,120));q('#ra-net').setAttribute('d',`M${X-460} ${148+Math.sin(t*20)*4*(go?1:0)}Q${X-200} ${152+(1-x)*14} ${X} 152`);q('#ra-band').setAttribute('d',`M${x<0?X-60:80} 184H${X}`);
    const e=clamp(x,0,1);out({'Band stretch':Math.round(e*100)+'%','Stored energy':Math.round(e*e*100)+'%','Slider speed':Math.round(Math.abs(v)/3.163*100)+'%'})}
  const sl=ctl('#ra-ctl',{label:'Pull the slider back',min:20,max:100,value:100,unit:'%',on:n=>{go=false;v=0;pull=n;x=n/100;draw()}});
  $('#ra-go').onclick=()=>{x=pull/100;v=0;t=0;go=true};
  loop(svg,dt=>{if(!go)return;t+=dt;for(let i=0;i<8;i++){v-=(x>0?10*x:0)*dt/8;x+=v*dt/8}if(x<-1.4){go=false}draw();if(!go)setTimeout(()=>{x=pull/100;v=0;draw()},900)});draw()}

/* camera tracking with the tuned dual-axis PD loop; Ki is exposed at 0 so it can be explored */
function trackLab(){
  const c=$('#tk-c'),p=$('#tk-p'),out=reads('#tk-read',['Yaw error','Pitch error','Yaw motor','Pitch motor','Status']),K={};let ax,hist,T,acc,mode=0,tx,ty,lock,drone;
  const mk=(k,l,mx,v,s=.05)=>K[k]=ctl('#tk-ctl',{label:l,min:0,max:mx,step:s,value:v,fmt:x=>(+x).toFixed(2)});
  mk('yp','Yaw Kp',3,.95);mk('yi','Yaw Ki',2,0);mk('yd','Yaw Kd',1.5,.3);mk('pp','Pitch Kp',3,.4);mk('pi','Pitch Ki',2,0);mk('pd','Pitch Kd',1.5,.25);
  const pre={'My tune':[.95,0,.3,.4,0,.25],'P only, too hot':[3,0,0,3,0,0],'Sluggish':[.2,0,.1,.1,0,.1],'Too much Ki':[.95,2,0,.4,2,0]};
  choice('#tk-pre',Object.keys(pre),i=>{Object.values(pre)[i].forEach((v,j)=>K[['yp','yi','yd','pp','pi','pd'][j]].v=v);reset()});choice('#tk-mode',['Step','Weaving drone','You fly it'],i=>{mode=i;reset()});
  const axis=()=>({pos:0,v:0,i:0,e0:null,df:0,u:0,q:Array(5).fill(0)});function reset(){ax=[axis(),axis()];hist=[[],[]];T=acc=0;tx=mode?0:110;ty=mode?0:-70;lock=0}
  const px=()=>[tx-ax[0].pos,ty-ax[1].pos];
  function step(){T+=.015;if(mode===1){tx=120*Math.sin(T*1.1);ty=60*Math.sin(T*1.9)}const e=px(),g=[[K.yp.v,K.yi.v,K.yd.v],[K.pp.v,K.pi.v,K.pd.v]];
    ax.forEach((a,k)=>{a.q.push(e[k]);const m=a.q.shift();let u=0;if(Math.abs(m)>5){const dv=(m-(a.e0??m));a.df=.7*a.df+.3*dv;a.i=clamp(a.i+m*.015,-80,80);u=g[k][0]*m+g[k][1]*a.i+g[k][2]*a.df/.15}a.e0=m;a.u=clamp(u,-80,80);a.v+=(a.u*(k?6:4.2)-a.v)*.015/.09;a.pos+=a.v*.015;hist[k].push([T,e[k]]);if(hist[k].length>400)hist[k].shift()});
    lock=Math.abs(e[0])<14&&Math.abs(e[1])<14?lock+.015:0}
  window.simTrack=v=>{Object.values(K).forEach((k,i)=>k.v=v[i]);mode=0;reset();for(let i=0;i<330;i++)step();const h=hist.map(a=>a.map(z=>z[1]));const r=h.map(a=>[Math.round(a[a.length-1]),Math.round(-Math.min(...a.map(z=>z*Math.sign(a[0]))))]);reset();return r};
  drag(c,(x,y,w,h)=>{if(mode!==2)return;const k=w/320;tx=clamp((x-w/2)/k+ax[0].pos,-400,400);ty=clamp((y-h/2)/k+ax[1].pos,-250,250)});
  c.addEventListener('pointermove',e=>{if(mode!==2)return;const r=c.getBoundingClientRect(),k=r.width/320;tx=(e.clientX-r.left-r.width/2)/k*1.4;ty=(e.clientY-r.top-r.height/2)/k*1.4});
  loop(c,dt=>{acc+=dt;while(acc>.015){step();acc-=.015}if(mode===0&&T>5)reset();const[g,w,h]=fit(c),k=w/320,e=px();g.fillStyle='#17151d';g.fillRect(0,0,w,h);
    g.strokeStyle='#2c2936';for(let i=-12;i<13;i++){const x=w/2+(i*60-ax[0].pos%60)*k,y=h/2+(i*60-ax[1].pos%60)*k;g.beginPath();g.moveTo(x,0);g.lineTo(x,h);g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
    const X=w/2+e[0]*k,Y=h/2+e[1]*k;g.strokeStyle='#d9d4e6';g.lineWidth=4*k/1.6;g.beginPath();g.moveTo(X-20*k,Y-8*k);g.lineTo(X+20*k,Y+8*k);g.moveTo(X-20*k,Y+8*k);g.lineTo(X+20*k,Y-8*k);g.stroke();for(const[a,b]of[[-20,-8],[20,8],[-20,8],[20,-8]]){g.beginPath();g.ellipse(X+a*k,Y+b*k-2*k,11*k,3*k,0,0,7);g.fillStyle='rgba(185,156,242,.55)';g.fill()}disc(g,X,Y,7*k,'#d9d4e6');
    g.strokeStyle=C.lilac;g.lineWidth=2;g.strokeRect(X-34*k,Y-17*k,68*k,34*k);g.strokeStyle='#fff';g.beginPath();g.moveTo(w/2-22,h/2);g.lineTo(w/2+22,h/2);g.moveTo(w/2,h/2-22);g.lineTo(w/2,h/2+22);g.stroke();g.strokeRect(w/2-5*k,h/2-5*k,10*k,10*k);if(lock>.6){g.lineWidth=3;g.beginPath();g.arc(w/2,h/2,46*k,0,7);g.stroke();g.fillStyle='#fff';g.textAlign='center';g.fillText('Locked, clear to fire',w/2,h/2+62*k)}
    chart(p,[{d:hist[0],col:'#fff',w:2.5,name:'Yaw'},{d:hist[1],col:C.lilac,w:2.5,name:'Pitch'}],{t0:Math.max(0,T-5),t1:Math.max(5,T),lo:-140,hi:140,ticks:[-100,0,100],xl:'Pixel error, last 5 s'});
    out({'Yaw error':Math.round(e[0])+' px','Pitch error':Math.round(e[1])+' px','Yaw motor':Math.round(ax[0].u)+'%','Pitch motor':Math.round(ax[1].u)+'%',Status:lock>.6?'locked':'tracking'})});reset();
  // gravity compensation
  const s=$('#sh-c'),o2=reads('#sh-read',['Flight time','Drop','Aim above target']);const go=paint(s,()=>{const d=dd.v,h=hh.v,V=7.5,gr=9.81,disc2=V**4-gr*(gr*d*d+2*h*V*V),[g,w,H]=fit(s),k=Math.min((w-60)/4,(H-50)/2.6),X=x=>34+x*k,Y=y=>H-28-y*k;
      g.strokeStyle=C.line;g.beginPath();g.moveTo(0,Y(0));g.lineTo(w,Y(0));g.stroke();const line=Math.atan2(h,d);g.setLineDash([4,6]);g.strokeStyle='#8f8a9c';g.beginPath();g.moveTo(X(0),Y(0));g.lineTo(X(d),Y(h));g.stroke();g.setLineDash([]);
      if(disc2<0){g.fillStyle='#fff';g.fillText('Out of range at 7.5 m/s',X(.2),24);o2({'Flight time':'n/a',Drop:'n/a','Aim above target':'out of range'});return}
      const th=Math.atan((V*V-Math.sqrt(disc2))/(gr*d)),tf=d/(V*Math.cos(th));g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();for(let i=0;i<=40;i++){const t=tf*i/40;g[i?'lineTo':'moveTo'](X(V*Math.cos(th)*t),Y(V*Math.sin(th)*t-gr*t*t/2))}g.stroke();arrow(g,X(0),Y(0),X(0)+Math.cos(th)*70,Y(0)-Math.sin(th)*70,C.lilac,5);
      g.strokeStyle='#d9d4e6';g.lineWidth=4;g.beginPath();g.moveTo(X(d)-16,Y(h)-6);g.lineTo(X(d)+16,Y(h)+6);g.moveTo(X(d)-16,Y(h)+6);g.lineTo(X(d)+16,Y(h)-6);g.stroke();o2({'Flight time':tf.toFixed(2)+' s',Drop:Math.round(gr*tf*tf/2*100)+' cm','Aim above target':((th-line)/D).toFixed(1)+'°'})}),
    dd=ctl('#sh-ctl',{label:'Distance to drone',min:.5,max:4,step:.1,value:2.4,unit:' m',on:go}),hh=ctl('#sh-ctl',{label:'Drone height above launcher',min:0,max:2,step:.1,value:1,unit:' m',on:go});go()}

function aimLab(){ // yaw: planet orbits a fixed sun. pitch: 1:1 double-pivot linkage
  const Y=$('#yaw'),Q=$('#pit'),pad=$('#pad');let yaw=30,pit=-20,ty=30,tp=-20,sweep=false,t=0;
  Y.innerHTML=`<circle cx="210" cy="210" r="196" fill="#1b1922"/><path d="${gearPath(48,96)}" transform="translate(210 210)" fill="#5a5666" stroke="#a9a6b3" stroke-width="1.5"/><g fill="#26232e">${[0,45,90,135,180,225,270,315].map(a=>`<circle cx="${210+62*Math.cos(a*D)}" cy="${210+62*Math.sin(a*D)}" r="9"/>`).join('')}</g>
   <g id="car"><rect x="196" y="190" width="178" height="40" rx="20" fill="#7d52cc" fill-opacity=".55" stroke="#b99cf2" stroke-width="2"/><path d="M210 120L222 144H198Z" fill="#fff" transform="rotate(90 210 210) translate(0 -96)"/></g>
   <g id="pl"><path d="${gearPath(24,48)}" fill="#b99cf2" stroke="#fff" stroke-width="1.5"/><path d="M0 0L36 0" stroke="#2a1348" stroke-width="6" stroke-linecap="round"/><circle r="8" fill="#2a1348"/></g><circle cx="210" cy="210" r="12" fill="#1b1922" stroke="#fff" stroke-width="2"/>`;
  Q.innerHTML=`<rect x="120" y="330" width="200" height="26" rx="5" fill="#5a5666"/><rect x="194" y="150" width="30" height="184" rx="6" fill="#7f7b8b"/><rect x="150" y="262" width="118" height="68" rx="8" fill="#36323f"/><text x="209" y="302" fill="#fff" font-size="16" text-anchor="middle">Motor</text>
   <g id="arm"><rect x="-70" y="-13" width="270" height="26" rx="8" fill="#d9d4e6"/><rect x="60" y="-30" width="150" height="10" rx="4" fill="#26232e"/><rect x="60" y="20" width="150" height="10" rx="4" fill="#26232e"/><rect x="196" y="-44" width="14" height="88" rx="6" fill="#a9a6b3"/><circle cx="110" r="6" fill="#1b1922"/></g><path id="lk" stroke="#b99cf2" stroke-width="15" stroke-linecap="round"/><path id="cr" stroke="#7d52cc" stroke-width="17" stroke-linecap="round"/><g id="piv" fill="#fff"></g>`;
  const out=reads('#aim-read',['Yaw','Planet spin on its axle','Yaw motor','Pitch encoder','Launcher elevation']);
  function draw(){const y=mod(yaw,360);$('#car',Y).setAttribute('transform',`rotate(${yaw} 210 210)`);$('#pl',Y).setAttribute('transform',`translate(${210+144*Math.cos(yaw*D)} ${210+144*Math.sin(yaw*D)}) rotate(${yaw*3+7.5})`);
    const a=pit*D,ox=209,oy=160,mx=209,my=272,l=110,ex=ox+l*Math.cos(a),ey=oy+l*Math.sin(a),cx=mx+l*Math.cos(a),cy=my+l*Math.sin(a);$('#arm',Q).setAttribute('transform',`translate(${ox} ${oy}) rotate(${pit})`);$('#lk',Q).setAttribute('d',`M${ex} ${ey}L${cx} ${cy}`);$('#cr',Q).setAttribute('d',`M${mx} ${my}L${cx} ${cy}`);$('#piv',Q).innerHTML=[[ox,oy],[mx,my],[ex,ey],[cx,cy]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5"/>`).join('');
    out({Yaw:Math.round(y)+'°','Planet spin on its axle':(yaw*2/360).toFixed(2)+' turns','Yaw motor':(yaw*2/360).toFixed(2)+' turns','Pitch encoder':Math.round(pit)+'°','Launcher elevation':Math.round(-pit)+'°'});
    const[g,w,h]=fit(pad);g.strokeStyle=C.line;g.beginPath();g.moveTo(w/2,0);g.lineTo(w/2,h);g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();const X=(mod(ty+180,360))/360*w,Z=(tp+70)/70*h;g.setLineDash([3,5]);g.strokeStyle='#8f7bc0';g.strokeRect((mod(yaw+180,360))/360*w-9,(pit+70)/70*h-9,18,18);g.setLineDash([]);disc(g,clamp(X,11,w-11),clamp(Z,11,h-11),11,C.violet,'#fff',3);g.fillStyle=C.grey;g.fillText('yaw',w-32,h/2-8);g.fillText('pitch',w/2+8,18)}
  const near=(a,b)=>mod(b-a+180,360)-180;
  drag(pad,(x,y,w,h)=>{stop();ty=clamp(x/w,0,1)*360-180;tp=clamp(y/h,0,1)*70-70;sync()});const stop=()=>{sweep=false;$('#aim-sw').textContent='Run the search sweep'};
  const sy=ctl('#aim-ctl',{label:'Yaw target (x axis)',min:-180,max:180,value:30,unit:'°',on:v=>{stop();ty=v}}),sp=ctl('#aim-ctl',{label:'Pitch target (y axis)',min:-70,max:0,value:-20,unit:'°',on:v=>{stop();tp=v}}),sync=()=>{sy.v=Math.round(ty);sp.v=Math.round(tp)};
  $('#aim-sw').onclick=()=>{sweep=!sweep;t=0;if(!sweep)stop();else $('#aim-sw').textContent='Stop the sweep'};
  loop(Y,dt=>{if(sweep){t+=dt;yaw+=36*dt;ty=mod(yaw+180,360)-180;tp=pit=pit+clamp(-35-35*Math.cos(t*1.3)-pit,-80*dt,80*dt);sync()}else{const e=near(yaw,ty);yaw+=clamp(e*6,-120,120)*dt;pit+=clamp((tp-pit)*6,-80,80)*dt}draw()});draw()}

/* ================= NeuroTracker ================= */
START.neuro=[()=>{
  const c=$('#nt-c'),out=reads('#nt-read',['Catches','Catch rate','Average timing','Pan / tilt','Flight time']);let on=false,mx=.62,my=.42,px=.62,py=.42,bx=.6,by=.4,shot=null,wait=1,T=1.5,log=[],msg='',mt=0,raw=false,time=0;
  const best=()=>log.filter(x=>x.ok);
  c.addEventListener('pointermove',e=>{const r=c.getBoundingClientRect();mx=clamp((e.clientX-r.left)/r.width,.08,.92);my=clamp((e.clientY-r.top)/r.height,.16,.6)});
  const grab=()=>{if(!on)return;if(!shot){say('Too early');return}const late=(shot.t-T)*1000,far=Math.hypot(px-shot.x,(py-shot.y)*.62);hit(Math.abs(late)<230&&far<.11,late,far>=.11?'Out of reach':late<0?'Too early':'Too late')};
  function hit(ok,ms,why){log.push({ok,ms});if(log.length>24)log.shift();T=clamp(T*(ok?.93:1.08),.55,1.9);say(ok?'Caught':why);shot=null;wait=.8+Math.random()*1.3;bars()}
  const say=s=>{msg=s;mt=.9};c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect();mx=clamp((e.clientX-r.left)/r.width,.08,.92);my=clamp((e.clientY-r.top)/r.height,.16,.6);grab()});c.addEventListener('keydown',e=>{if(e.key===' '){e.preventDefault();grab()}const k={ArrowLeft:[-.05,0],ArrowRight:[.05,0],ArrowUp:[0,-.05],ArrowDown:[0,.05]}[e.key];if(k){e.preventDefault();mx=clamp(mx+k[0],.08,.92);my=clamp(my+k[1],.16,.6)}});
  $('#nt-go').onclick=e=>{on=!on;e.target.textContent=on?'Stop session':'Start session';if(on){log=[];T=1.5;wait=1.2;shot=null;bars();c.focus({preventScroll:true})}};$('#nt-raw').onclick=e=>{raw=!raw;e.target.setAttribute('aria-pressed',raw)};
  const bars=()=>$('#nt-log').innerHTML=log.map(l=>`<i style="height:${l.ok?28+Math.max(0,(230-Math.abs(l.ms))/230*52):10}px;background:${l.ok?C.lilac:'#575263'}" title="${l.ok?Math.round(l.ms)+' ms':'missed'}"></i>`).join('');
  loop(c,dt=>{time+=dt;px+=(mx-px)*Math.min(1,dt*14);py+=(my-py)*Math.min(1,dt*14);bx+=(px-bx)*Math.min(1,dt*5.5);by+=(py-by)*Math.min(1,dt*5.5);
    if(on){if(shot){shot.t+=dt;if(shot.t>T+.25)hit(false,0,'Missed')}else if((wait-=dt)<=0)shot={t:0,x:bx,y:by}}
    const[g,w,h]=fit(c),X=v=>v*w,Yy=v=>v*h,u=Math.min(w,h*1.5)/100,gry=raw;g.fillStyle=gry?'#5b5b5b':'#1c1130';g.fillRect(0,0,w,h);g.fillStyle=gry?'#444':'#120a21';g.beginPath();g.moveTo(0,h*.72);g.lineTo(w,h*.72);g.lineTo(w,h);g.lineTo(0,h);g.fill();g.strokeStyle=gry?'#666':'#2e1c50';for(let i=-9;i<10;i++){g.beginPath();g.moveTo(w/2+i*w*.06,h*.72);g.lineTo(w/2+i*w*.17,h);g.stroke()}
    const x=X(px),y=Yy(py),r=8.2*u; // player
    g.fillStyle=gry?'#8a8a8a':'#7d52cc';g.beginPath();g.moveTo(x-r*1.9,h*.86);g.quadraticCurveTo(x-r*1.8,y+r*1.5,x-r*.5,y+r*1.15);g.lineTo(x+r*.5,y+r*1.15);g.quadraticCurveTo(x+r*1.8,y+r*1.5,x+r*1.9,h*.86);g.fill();g.fillStyle=gry?'#7a7a7a':'#5f3ba6';g.fillRect(x,y+r*1.3,r*1.1,h*.86-y-r*1.3);
    g.fillStyle=gry?'#b5b5b5':'#d9a47c';g.fillRect(x-r*.32,y+r*.7,r*.64,r*.6);g.beginPath();g.ellipse(x,y,r*.82,r,0,0,7);g.fill();g.fillStyle=gry?'#333':'#2b1d1a';g.beginPath();g.ellipse(x,y-r*.52,r*.9,r*.62,0,Math.PI,0);g.lineTo(x+r*.72,y-r*.2);g.quadraticCurveTo(x,y-r*.62,x-r*.72,y-r*.2);g.fill();const lx=(w/2-x)/w*r*.4;disc(g,x-r*.3+lx,y+r*.06,r*.1,'#201418');disc(g,x+r*.3+lx,y+r*.06,r*.1,'#201418');g.strokeStyle='#201418';g.lineWidth=2;g.beginPath();g.arc(x+lx*.6,y+r*.34,r*.26,.25,Math.PI-.25);g.stroke();
    const X2=X(bx),Y2=Yy(by),pan=Math.round(90+(bx-.5)*70),tilt=Math.round(90-(by-.5)*50);g.strokeStyle=C.lilac;g.lineWidth=3;g.strokeRect(X2-r*1.15,Y2-r*1.2,r*2.3,r*2.4);g.fillStyle='#fff';g.fillText('face',X2-r*1.15,Y2-r*1.2-7);
    const tx=w/2,tyy=h*.95,an=Math.atan2(X2-tx,tyy-Y2);g.save();g.translate(tx,tyy);g.fillStyle='#e6e3ee';g.beginPath();g.moveTo(-11*u,h*.05+4);g.lineTo(-6*u,-4*u);g.lineTo(6*u,-4*u);g.lineTo(11*u,h*.05+4);g.fill();g.rotate(an);g.fillStyle='#c9c5d6';g.fillRect(-4.2*u,-18*u,3.6*u,19*u);g.fillRect(.6*u,-18*u,3.6*u,19*u);g.fillStyle='#8f8a9c';g.fillRect(-1.6*u,-18*u,1*u,19*u);g.fillRect(3.2*u,-18*u,1*u,19*u);g.fillStyle='#17151d';g.fillRect(-5*u,-20*u,10*u,4*u);disc(g,0,0,3*u,'#7d52cc');g.restore();
    if(shot){const k=clamp(shot.t/T,0,1.05),sx=X(shot.x),sy=Yy(shot.y),ox=tx+Math.sin(an)*18*u,oy=tyy-Math.cos(an)*18*u,cx=ox+(sx-ox)*k,cy=oy+(sy-oy)*k-Math.sin(k*Math.PI)*h*.12;g.strokeStyle='#fff';g.lineWidth=3;g.beginPath();g.arc(sx,sy,r*(1.2+2*Math.max(0,1-k)),0,7);g.stroke();g.strokeStyle='rgba(255,255,255,.45)';g.beginPath();g.arc(sx,sy,r*1.2,0,7);g.stroke();disc(g,cx,cy,(1.4+k*2)*u,C.ball,'#fff',2)}
    if(mt>0){mt-=dt;g.font='700 24px Archivo,sans-serif';g.textAlign='center';g.fillStyle='#fff';g.fillText(msg,w/2,34)}else if(!on){g.textAlign='center';g.fillStyle='#fff';g.fillText('Move to steer the player. The launcher is already following.',w/2,28)}
    const b=best();out({Catches:b.length+' / '+log.length,'Catch rate':log.length?Math.round(b.length/log.length*100)+'%':'n/a','Average timing':b.length?Math.round(b.reduce((a,l)=>a+Math.abs(l.ms),0)/b.length)+' ms off':'n/a','Pan / tilt':pan+'° / '+tilt+'°','Flight time':T.toFixed(2)+' s'})})}];

/* ================= SquirrelTank ================= */
START.squirrel=[()=>{const f=[[.68,$('#sq-a')],[.26,$('#sq-b')]],go=v=>{let n=0;f.forEach(([s,e])=>{const on=s>=v/100;n+=on;e.style.opacity=on?1:.22;$('figcaption',e).textContent=`Confidence ${s}: ${on?'counted as a squirrel':'thrown away'}`});$('#sq-n').textContent=n+' of 2 sightings kept'};ctl('#sq-ctl',{label:'Confidence threshold',min:5,max:95,value:40,fmt:v=>(v/100).toFixed(2),on:go});go(40)}];

/* ================= Neuroevolution: a port of brain, connection, player, species, population ================= */
const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.28318*Math.random()),uni=(a,b)=>a+Math.random()*(b-a);
class Evo{
  constructor(p){this.p=p;this.restart()}
  restart(){this.gen=1;this.pipes=[];this.spawn=10;this.species=[];this.hist=[];this.frame=0;this.score=0;this.birds=Array.from({length:this.p.size},()=>this.bird())}
  bird(w){return{y:200,vel:0,flap:false,alive:true,life:0,out:0,sum:0,vis:[.5,1,.5],hue:Math.random(),w:w||[uni(-1,1),uni(-1,1),uni(-1,1),uni(-1,1)]}}
  step(){const P=this.p;if(this.spawn<=0){const b=Math.floor(uni(10,301));this.pipes.push({x:550,rx:550,b,top:500-b-P.gap,gap:P.gap,passed:false});this.spawn=P.every}this.spawn--;
    for(const q of this.pipes){q.rx=q.x;q.x--;if(!q.passed&&q.x+15<=50){q.passed=true;this.score++}}this.pipes=this.pipes.filter(q=>q.x>-15);
    let live=0;const near=this.pipes.find(q=>!q.passed),first=this.pipes[0];
    for(const b of this.birds){if(!b.alive)continue;
      if(near){const cy=b.y+10;b.vis[0]=Math.max(0,cy-near.top)/500;b.vis[1]=Math.max(0,near.x-60)/500;b.vis[2]=Math.max(0,500-near.b-cy)/500}
      b.sum=b.vis[0]*b.w[0]+b.vis[1]*b.w[1]+b.vis[2]*b.w[2]+b.w[3];b.out=1/(1+Math.exp(-b.sum));
      if(b.out>P.flapAt){if(!b.flap&&b.y>=30){b.flap=true;b.vel=-5}if(b.vel>=3)b.flap=false}
      const pipe=first&&b.x!==0&&first.rx<70&&first.rx+15>50&&(b.y<first.top||b.y+20>500-first.b);
      if(b.y+20>500||pipe){b.alive=false;continue}b.vel+=.25;b.y=tr(b.y+b.vel);if(b.vel>5)b.vel=5;b.life++;live++}
    this.live=live;this.frame++;if(!live)this.select()}
  select(){this.pipes=[];const S=this.species;for(const s of S)s.players=[];
    for(const b of this.birds){const s=S.find(s=>s.ref.reduce((a,w,i)=>a+Math.abs(w-b.w[i]),0)<this.p.thr);if(s)s.players.push(b);else S.push({players:[b],ref:b.w.slice(),best:0,champ:b.w.slice(),stale:0})}
    this.species=S.filter(s=>s.players.length);if(this.species.length>1){const k=this.species.filter(s=>s.stale<8);this.species=k.length?k:[this.species[0]]}
    for(const s of this.species){s.players.sort((a,b)=>b.life-a.life);if(s.players[0].life>s.best){s.stale=0;s.best=s.players[0].life;s.champ=s.players[0].w.slice()}else s.stale++}
    this.species.sort((a,b)=>b.best-a.best);const l=this.birds.map(b=>b.life);this.hist.push({best:Math.max(...l),avg:l.reduce((a,b)=>a+b,0)/l.length,sp:this.species.length});
    const n=this.p.size,kids=[];for(const s of this.species.slice(0,n))kids.push(s.champ.slice());const per=Math.floor((n-kids.length)/this.species.length),off=s=>this.mutate(s.players[Math.floor(Math.random()*s.players.length)].w.slice());
    for(const s of this.species)for(let i=0;i<per;i++)kids.push(off(s));while(kids.length<n)kids.push(off(this.species[0]));this.birds=kids.map(w=>this.bird(w));this.gen++;this.frame=0;this.score=0}
  mutate(w){return Math.random()<this.p.mut?w.map(x=>Math.random()<this.p.reset?uni(-1,1):clamp(x+gauss()/10,-1,1)):w}
}
START.flappy=[()=>{
  const p={size:100,mut:.8,reset:.9,thr:1.2,flapAt:.73,gap:100,every:200},E=new Evo(p),c=$('#fl-c'),n=$('#fl-n'),hc=$('#fl-h'),out=reads('#fl-read',['Generation','Alive','Pipes cleared','Species','Best so far']);let sp=1,run=true,pick=null,rec=0,held=false;
  const K=[ctl('#fl-ctl',{label:'Population',min:10,max:300,step:10,value:100,on:v=>p.size=v}),ctl('#fl-ctl',{label:'Mutation chance per child',min:0,max:100,value:80,unit:'%',on:v=>p.mut=v/100}),ctl('#fl-ctl',{label:'Mutations that redraw the weight',min:0,max:100,value:90,unit:'%',on:v=>p.reset=v/100}),ctl('#fl-ctl',{label:'Species distance threshold',min:.2,max:4,step:.1,value:1.2,on:v=>p.thr=v}),ctl('#fl-ctl',{label:'Flap when output exceeds',min:.5,max:.9,step:.01,value:.73,on:v=>p.flapAt=v}),ctl('#fl-ctl',{label:'Pipe gap',min:60,max:180,step:5,value:100,unit:' px',on:v=>p.gap=v}),ctl('#fl-ctl',{label:'Frames between pipes',min:110,max:320,step:10,value:200,on:v=>p.every=v})];
  const speeds=[1,4,16,60];choice('#fl-sp',speeds.map(s=>s+'×'),i=>sp=speeds[i]);const pb=()=>$('#fl-play').textContent=run?'Pause':'Play';$('#fl-play').onclick=()=>{run=!run;pb()};
  $('#fl-next').onclick=()=>{E.birds.forEach(b=>b.alive=false);E.select();pick=null};$('#fl-new').onclick=()=>{E.restart();pick=null;rec=0};$('#fl-def').onclick=()=>{[100,80,90,1.2,.73,100,200].forEach((v,i)=>K[i].v=v);Object.assign(p,{size:100,mut:.8,reset:.9,thr:1.2,flapAt:.73,gap:100,every:200});E.restart();pick=null;rec=0};
  window.simEvo=(g=8,cap=6000,o={})=>{const e=new Evo({...p,...o}),r=[];while(e.gen<=g){const k=e.gen;while(e.gen===k&&e.frame<cap)e.step();if(e.gen===k){r.push(`gen${k}: ${e.live} alive @${cap}`);break}r.push(Math.round(e.hist[e.hist.length-1].best))}return r};
  c.addEventListener('pointerdown',e=>{const r=c.getBoundingClientRect(),y=(e.clientY-r.top)/r.height*510,l=E.birds.filter(b=>b.alive).sort((a,b)=>Math.abs(a.y+10-y)-Math.abs(b.y+10-y));pick=l[0]||null});
  let carry=0;loop(c,dt=>{if(run){carry+=dt*60*sp;const t0=performance.now();while(carry>=1){E.step();carry--;if(performance.now()-t0>22){carry=0;break}}}
    if(pick&&!E.birds.includes(pick))pick=null;const L=E.birds.filter(b=>b.alive),b=pick&&pick.alive?pick:L[0]||E.birds[0];rec=Math.max(rec,b.life,...E.hist.slice(-1).map(h=>h.best));
    const[g,w,h]=fit(c),k=w/550;g.fillStyle='#130c20';g.fillRect(0,0,w,h);g.fillStyle='#211433';for(let i=0;i<9;i++){const x=(i*90-(E.frame*.25)%90)*k;g.fillRect(x,(330+((i*53)%90))*k,62*k,h)}g.fillStyle='#e8e4f2';for(const q of E.pipes){g.fillRect(q.rx*k,0,15*k,q.top*k);g.fillRect(q.rx*k,(500-q.b)*k,15*k,q.b*k)}g.fillRect(0,500*k,w,4*k);
    for(const o of L.slice(0,160)){if(o===b)continue;g.fillStyle=`hsl(${262+o.hue*24} ${30+o.hue*45}% ${50+o.hue*28}% / .75)`;g.fillRect(50*k,o.y*k,20*k,20*k)}
    const q=E.pipes.find(q=>!q.passed);if(q&&b.alive){g.strokeStyle='#fff';g.lineWidth=1.5;g.setLineDash([3,4]);g.beginPath();g.moveTo(60*k,(b.y+10)*k);g.lineTo(60*k,q.top*k);g.moveTo(60*k,(b.y+10)*k);g.lineTo(60*k,(500-q.b)*k);g.moveTo(60*k,(b.y+10)*k);g.lineTo(q.x*k,(b.y+10)*k);g.stroke();g.setLineDash([])}
    g.fillStyle='#fff';g.beginPath();g.roundRect(50*k,b.y*k,20*k,20*k,4*k);g.fill();g.fillStyle='#4a2585';g.fillRect(62*k,(b.y+5)*k,4*k,4*k);g.fillStyle=C.ball;g.fillRect(68*k,(b.y+9)*k,7*k,5*k);
    net(b);bars();out({Generation:E.gen,Alive:(E.live??L.length)+' / '+E.birds.length,'Pipes cleared':E.score,Species:E.species.length||'n/a','Best so far':rec+' frames'})});
  function net(b){const[g,w,h]=fit(n),ys=[.14,.38,.62,.86].map(v=>v*h),X=Math.min(150,w*.42),O=[w-66,h/2],lab=['Top pipe gap','Pipe distance','Bottom pipe gap','Bias'],v=[...b.vis,1];ys.forEach((y,i)=>{const q=b.w[i];g.strokeStyle=q>=0?'#fff':'#8a5fe0';g.lineWidth=1+Math.abs(q)*8;g.beginPath();g.moveTo(X,y);g.lineTo(...O);g.stroke()});
    ys.forEach((y,i)=>{disc(g,X,y,15,`hsl(265 45% ${18+v[i]*50}%)`,'#fff');g.fillStyle='#fff';g.textAlign='right';g.fillText(lab[i],X-22,y-2);g.fillStyle=C.grey;g.fillText(v[i].toFixed(2),X-22,y+14);const t=.38,mx=X+(O[0]-X)*t,my=y+(O[1]-y)*t,s=b.w[i].toFixed(2);g.textAlign='center';g.fillStyle='#0f0e13';g.fillRect(mx-20,my-10,40,19);g.fillStyle='#fff';g.fillText(s,mx,my+4)});
    disc(g,...O,25,b.out>p.flapAt?'#fff':'#3a2560','#fff',3);g.fillStyle=b.out>p.flapAt?'#1b0f30':'#fff';g.textAlign='center';g.font='600 14px Archivo,sans-serif';g.fillText(b.out.toFixed(2),O[0],O[1]+5);g.fillStyle='#fff';g.fillText(b.out>p.flapAt?'Flap':'Fall',O[0],O[1]+46)}
  function bars(){const[g,w,h]=fit(hc),H=E.hist.slice(-Math.max(6,Math.floor(w/44))),m=Math.max(600,...H.map(x=>x.best)),bw=Math.min(46,w/Math.max(6,H.length+1));if(!H.length){g.fillStyle=C.grey;g.fillText('Each generation adds a bar here once every bird is down.',4,h/2);return}
    H.forEach((x,i)=>{const X=i*bw,b=x.best/m*(h-44);g.fillStyle='#7d52cc';g.fillRect(X+2,h-20-b,bw-6,b);const a=x.avg/m*(h-44);g.fillStyle='#fff';g.fillRect(X+2,h-20-a-1.5,bw-6,3);g.textAlign='center';g.fillStyle=C.grey;g.fillText(E.hist.length-H.length+i+1,X+bw/2-1,h-4)})}}];

/* ================= UAV: trackFace() with the person, drone and camera around it ================= */
START.uav=[()=>{
  const wc=$('#uv-w'),cc=$('#uv-c'),pc=$('#uv-p'),out=reads('#uv-read',['Overshoot','Settling time','Yaw command','Forward command','Distance']);const K={},FOV=60,W=360;let s,ghost=null,mode=0,acc=0,last;
  const mk=(k,l,m,v)=>K[k]=ctl('#uv-ctl',{label:l,min:0,max:m,step:.05,value:v,fmt:x=>(+x).toFixed(2),on:()=>mode===0&&test()});mk('p','P: react to the error',2,.5);mk('i','I: remove leftover error',.5,0);mk('d','D: brake the approach',3,.5);const lag=ctl('#uv-ctl',{label:'Video delay',min:0,max:300,step:33,value:33,unit:' ms',on:()=>mode===0&&test()});
  const pre={'My tune (0.5, 0.5)':[.5,0,.5],'P only':[.5,0,0],'Too hot':[2,0,0],'Too much D':[.5,0,3]};choice('#uv-pre',Object.keys(pre),i=>{const v=Object.values(pre)[i];K.p.v=v[0];K.i.v=v[1];K.d.v=v[2];test()});
  const setM=choice('#uv-mode',['Step test','You move the person','Walking person'],i=>{mode=i;i?live():test()});
  const fresh=(ang,dist)=>({x:0,y:0,h:0,wv:0,fv:0,px:Math.sin(ang*D)*dist,py:Math.cos(ang*D)*dist,I:0,pe:0,u:0,f:0,t:0,q:[]});
  // 176 px square face (area 31,000 px²) corresponds to 70 cm
  function frame(z){const dx=z.px-z.x,dy=z.py-z.y,r=Math.hypot(dx,dy),b=mod(Math.atan2(dx,dy)/D-z.h+180,360)-180,side=176*70/r,seen=Math.abs(b)<FOV/2;return{b,r,cx:Math.round(W/2+b/FOV*W),area:side*side,side,seen}}
  function step(z){const dt=1/30;z.t+=dt;const now=frame(z);z.q.push(now);const f=z.q.length>Math.round(lag.v/33)+1?z.q.shift():z.q[0];
    if(f.seen){const e=f.cx-W/2+Math.round(2.4*Math.sin(z.t*91)*Math.sin(z.t*37)); // detector jitter, a couple of pixels
      z.I=clamp(z.I+e*dt,-200,200);z.u=clamp(tr(K.p.v*e+K.i.v*z.I+K.d.v*(e-z.pe)),-50,50);z.pe=e;z.f=f.area<32000&&f.area>30000?0:f.area>32000?-20:20}else{z.u=z.f=0;z.pe=0}
    z.wv+=(z.u*1.8-z.wv)*dt/.1;z.fv+=(z.f*1.5-z.fv)*dt/.25;z.h+=z.wv*dt;z.x+=Math.sin(z.h*D)*z.fv*dt;z.y+=Math.cos(z.h*D)*z.fv*dt;z.H.push([z.t,now.b]);if(z.H.length>240)z.H.shift()}
  function make(a,d){const z=fresh(a,d);z.H=[];return z}
  function metrics(H){const a=H[0][1],os=Math.max(0,...H.map(x=>-x[1]*Math.sign(a)))/Math.abs(a)*100;let k=H.length-1;while(k>=0&&Math.abs(H[k][1])<Math.max(1,Math.abs(a)*.05))k--;return[os,k>=H.length-1?null:H[k+1][0]]}
  let full;function test(){s=make(26,75);const z=make(26,75);for(let i=0;i<150;i++)step(z);full=metrics(z.H);acc=0;last=null}
  function live(){s=make(10,95);full=null}
  window.simUAV=(p,i,d,l)=>{K.p.v=p;K.i.v=i;K.d.v=d;if(l!==undefined)lag.v=l;test();return full.map(v=>v===null?'never':+v.toFixed(2))};
  $('#uv-gh').onclick=()=>{const z=make(26,75);for(let i=0;i<150;i++)step(z);ghost=z.H};
  drag(wc,(x,y,w,h)=>{if(mode!==1){setM(1)}const k=h/260;s.px=clamp((x-w/2)/k,-150,150);s.py=clamp((h*.78-y)/k,-40,190)});
  loop(wc,dt=>{acc+=dt;while(acc>1/30){if(mode===2){s.px=70*Math.sin(s.t*.55);s.py=100+30*Math.sin(s.t*.8)}step(s);acc-=1/30}if(mode===0&&s.t>5){s=make(26,75)}draw()});
  function draw(){const[g,w,h]=fit(wc),k=h/260,X=x=>w/2+x*k,Y=y=>h*.78-y*k;g.fillStyle='#17151d';g.fillRect(0,0,w,h);g.strokeStyle='#26232e';for(let i=-6;i<8;i++){g.beginPath();g.moveTo(0,Y(i*40));g.lineTo(w,Y(i*40));g.moveTo(X(i*40),0);g.lineTo(X(i*40),h);g.stroke()}
    const F=frame(s),a=s.h*D;g.fillStyle='rgba(125,82,204,.32)';g.beginPath();g.moveTo(X(s.x),Y(s.y));g.arc(X(s.x),Y(s.y),190*k,a-Math.PI/2-FOV/2*D,a-Math.PI/2+FOV/2*D);g.fill();g.strokeStyle='#8f7bc0';g.setLineDash([4,6]);g.beginPath();g.arc(X(s.x),Y(s.y),70*k,a-Math.PI/2-FOV/2*D,a-Math.PI/2+FOV/2*D);g.stroke();g.setLineDash([]);
    g.save();g.translate(X(s.px),Y(s.py));g.fillStyle='#8a5fe0';g.beginPath();g.ellipse(0,0,19*k,9*k,0,0,7);g.fill();disc(g,0,0,8.5*k,'#d9a47c','#fff',2);g.restore();
    g.save();g.translate(X(s.x),Y(s.y));g.rotate(a);g.strokeStyle='#e6e3ee';g.lineWidth=3;g.beginPath();g.moveTo(-8*k,-8*k);g.lineTo(8*k,8*k);g.moveTo(8*k,-8*k);g.lineTo(-8*k,8*k);g.stroke();for(const[x,y]of[[-8,-8],[8,8],[8,-8],[-8,8]])disc(g,x*k,y*k,5.5*k,'rgba(230,227,238,.4)','#e6e3ee',1.5);g.fillStyle='#e6e3ee';g.fillRect(-4*k,-7*k,8*k,14*k);g.fillStyle=C.violet;g.fillRect(-3*k,-8*k,6*k,3*k);g.restore();g.fillStyle='#d9cbf4';g.fillText('70 cm',X(s.x)+Math.sin(a+.6)*74*k,Y(s.y)-Math.cos(a+.6)*74*k);
    const[q,cw,ch]=fit(cc),z=cw/360;q.fillStyle='#24202e';q.fillRect(0,0,cw,ch);q.strokeStyle='#4a4654';q.setLineDash([4,6]);q.beginPath();q.moveTo(cw/2,0);q.lineTo(cw/2,ch);q.stroke();q.setLineDash([]);
    if(F.seen){const x=F.cx*z,y=ch*.52,S=F.side*z;q.fillStyle='#7d52cc';q.beginPath();q.ellipse(x,y+S*.98,S*.95,S*.55,0,0,7);q.fill();q.fillStyle='#d9a47c';q.beginPath();q.ellipse(x,y,S*.36,S*.46,0,0,7);q.fill();q.fillStyle='#2b1d1a';q.beginPath();q.ellipse(x,y-S*.24,S*.39,S*.26,0,Math.PI,0);q.fill();disc(q,x-S*.13,y,S*.035,'#201418');disc(q,x+S*.13,y,S*.035,'#201418');q.strokeStyle='#ff5a5a';q.lineWidth=2;q.strokeRect(x-S/2,y-S/2,S,S);q.fillStyle='#fff';q.fillText('william',x-S/2+4,y-S/2+16);arrow(q,cw/2,ch-16,x,ch-16,'#fff',3)}else{q.fillStyle='#fff';q.fillText('Face lost: hover and wait',12,24)}
    const T=s.H;chart(pc,[...(ghost&&mode===0?[{d:ghost,col:'#8a8595',w:2,dash:[5,5],name:'Saved run'}]:[]),{d:T,col:'#fff',w:3,name:'Aim error'}],{t0:mode?Math.max(0,s.t-5):0,t1:mode?Math.max(5,s.t):5,lo:-30,hi:32,ticks:[-20,0,20],xl:'Degrees off centre, 5 s'});
    out({Overshoot:full?full[0].toFixed(0)+'%':'live','Settling time':full?(full[1]===null?'never':full[1].toFixed(2)+' s'):'live','Yaw command':s.u+' / 50','Forward command':s.f,Distance:Math.round(F.r)+' cm'})}
  test()}];

/* ================= home ================= */
START.home=[()=>{
  const v=new View($('#hero-c'),{dist:760,fitw:1.0,yaw:Math.PI-.55,pitch:.3,tick(dt){if(calm||v.held)return false;v.yaw+=dt*.16;return true}});buildRobot(v.root,['ground']);v.root.position.y=6;
  const pics=$$('.pic img'),ls=$$('.picker li a'),on=i=>{pics.forEach((p,j)=>p.classList.toggle('on',i===j));ls.forEach((p,j)=>p.classList.toggle('on',i===j))};ls.forEach((a,i)=>{a.onmouseenter=a.onfocus=()=>on(i)});on(0)}];

/* ================= gallery + boot ================= */
{const dlg=$('#lb');let set=[],i=0;const show=k=>{i=mod(k,set.length);const m=$('img',set[i]);$('img',dlg).src=m.src;$('img',dlg).alt=m.alt;$('#lb-c').textContent=m.alt};
 $$('.gal').forEach(g=>$$('button',g).forEach((b,k,all)=>b.onclick=()=>{set=all;show(k);dlg.showModal()}));$('#lb-p').onclick=()=>show(i-1);$('#lb-n').onclick=()=>show(i+1);$('#lb-x').onclick=()=>dlg.close();dlg.onclick=e=>{if(e.target===dlg)dlg.close()};dlg.onkeydown=e=>{if(e.key==='ArrowLeft')show(i-1);if(e.key==='ArrowRight')show(i+1)}}
$$('.view').forEach(v=>$('.sub',v)&&spy(v));addEventListener('hashchange',route);document.fonts.ready.then(route);
