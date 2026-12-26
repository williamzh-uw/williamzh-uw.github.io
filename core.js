// Shared helpers: DOM, sliders, canvases, visibility-aware loops, routing, media, 3D viewer
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),tr=Math.trunc,D=Math.PI/180,mod=(a,b)=>((a%b)+b)%b;
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const C={ink:'#fff',grey:'#a9a6b3',line:'#37343f',violet:'#7d52cc',lilac:'#b99cf2',plum:'#2a1348',ball:'#ff7f3a',turf:'#23212a',bg:'#0f0e13'};
const FONT='13px Archivo,system-ui,sans-serif',MONO='13px "JetBrains Mono",monospace';

let uid=0;
function ctl(box,o){ // labelled slider
  const id='c'+(++uid),d=document.createElement('div');d.className='ctl';
  d.innerHTML=`<label for="${id}"><span>${o.label}</span><output for="${id}"></output></label><input type="range" id="${id}" min="${o.min}" max="${o.max}" step="${o.step||1}" value="${o.value}">`;
  (typeof box==='string'?$(box):box).append(d);
  const i=$('input',d),out=$('output',d),f=o.fmt||(v=>v+(o.unit||''));
  const api={get v(){return +i.value},set v(x){i.value=x;out.textContent=f(+i.value)},el:d};
  i.addEventListener('input',()=>{out.textContent=f(+i.value);o.on&&o.on(+i.value)});
  out.textContent=f(+i.value);return api;
}
function choice(box,items,on,first=0){ // single-select buttons
  box=typeof box==='string'?$(box):box;const bs=items.map((t,i)=>{const b=document.createElement('button');b.className='btn';b.type='button';b.textContent=t;b.onclick=()=>set(i);box.append(b);return b});
  function set(i,quiet){bs.forEach((b,j)=>b.setAttribute('aria-pressed',i===j));if(!quiet)on(i)}
  set(first,true);return set;
}
function reads(box,names){ // live readout list
  box=$(box);const m={};for(const n of names){const d=document.createElement('div');d.innerHTML='<dt></dt><dd></dd>';$('dt',d).textContent=n;box.append(d);m[n]=$('dd',d)}
  return o=>{for(const k in o)if(m[k].textContent!==String(o[k]))m[k].textContent=o[k]};
}
function fit(c){const w=c.clientWidth,h=c.clientHeight,r=Math.min(2,devicePixelRatio||1),W=Math.round(w*r),H=Math.round(h*r);
  if(c.width!==W||c.height!==H){c.width=W;c.height=H}const g=c.getContext('2d');g.setTransform(r,0,0,r,0,0);g.clearRect(0,0,w,h);g.font=FONT;g.textBaseline='alphabetic';g.textAlign='left';g.lineWidth=1;return[g,w,h]}
function loop(el,fn){ // runs only while el is on screen
  let on=false,last=0;const io=new IntersectionObserver(e=>{const v=e[e.length-1].isIntersecting;if(v&&!on){on=true;last=performance.now();requestAnimationFrame(f)}else on=v});io.observe(el);
  function f(t){if(!on)return;const dt=Math.min(.05,(t-last)/1000);last=t;fn(dt,t/1000);requestAnimationFrame(f)}
}
function paint(el,fn){ // redraw on resize or on demand
  let q=false;const go=()=>{if(!q){q=true;requestAnimationFrame(()=>{q=false;if(el.clientWidth)fn()})}};new ResizeObserver(go).observe(el);return go}
function drag(c,on,end){let d=false;const p=e=>{const r=c.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top,r.width,r.height]};
  c.addEventListener('pointerdown',e=>{d=true;try{c.setPointerCapture(e.pointerId)}catch{}on(...p(e),'down')});
  c.addEventListener('pointermove',e=>{if(d)on(...p(e),'move')});
  for(const n of['pointerup','pointercancel'])c.addEventListener(n,()=>{if(d&&end)end();d=false})}
function arrow(g,x,y,X,Y,col,w=3){const a=Math.atan2(Y-y,X-x),l=Math.hypot(X-x,Y-y);if(l<2)return;const h=Math.min(11,l);g.strokeStyle=g.fillStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(X-Math.cos(a)*h*.8,Y-Math.sin(a)*h*.8);g.stroke();g.beginPath();g.moveTo(X,Y);g.lineTo(X-h*Math.cos(a-.45),Y-h*Math.sin(a-.45));g.lineTo(X-h*Math.cos(a+.45),Y-h*Math.sin(a+.45));g.fill()}
const disc=(g,x,y,r,f,s,w=2)=>{g.beginPath();g.arc(x,y,r,0,7);if(f){g.fillStyle=f;g.fill()}if(s){g.strokeStyle=s;g.lineWidth=w;g.stroke()}};
function gearPath(n,r,ad=5){let s='';const p=360/n;for(let i=0;i<n;i++)for(const[o,R]of[[-.28,r-ad],[-.14,r+ad*.8],[.14,r+ad*.8],[.28,r-ad]]){const a=(i+o)*p*D;s+=(s?'L':'M')+(R*Math.cos(a)).toFixed(2)+' '+(R*Math.sin(a)).toFixed(2)}return s+'Z'}
function chart(c,series,o){ // simple time plot. series:[{d:[[t,v]],col,w,dash}]
  const[g,w,h]=fit(c),L=46,B=24,T=12,X=t=>L+(t-o.t0)/(o.t1-o.t0)*(w-L-10),Y=v=>T+(o.hi-v)/(o.hi-o.lo)*(h-T-B);
  g.strokeStyle=C.line;g.fillStyle=C.grey;g.textAlign='right';
  for(const v of o.ticks){g.beginPath();g.moveTo(L,Y(v));g.lineTo(w-10,Y(v));g.stroke();g.fillText(v,L-8,Y(v)+4)}
  g.textAlign='left';g.fillText(o.xl||'',L,h-6);
  g.save();g.beginPath();g.rect(L,T-4,w-L-8,h-T-B+8);g.clip();
  for(const s of series){g.strokeStyle=s.col;g.lineWidth=s.w||2;g.setLineDash(s.dash||[]);g.beginPath();let f=true;for(const[t,v]of s.d){if(t<o.t0)continue;f?g.moveTo(X(t),Y(v)):g.lineTo(X(t),Y(v));f=false}g.stroke()}
  g.restore();g.setLineDash([]);let lx=w-10;g.textAlign='right';for(const s of[...series].reverse())if(s.name){g.fillStyle=s.col;g.fillText(s.name,lx,h-6);lx-=g.measureText(s.name).width+16}
  return{X,Y,g,w,h}}

/* ---------- routing: one project on screen at a time ---------- */
const started={};const START={};
function route(){
  const[id,sec]=(location.hash.slice(1)||'home').split('/');const v=document.getElementById('v-'+id)||$('#v-home'),k=v.id.slice(2),was=$('.view.on');
  if(was!==v){was&&was.classList.remove('on');v.classList.add('on');$$('video').forEach(x=>x.pause());scrollTo(0,0)}
  $$('.rail nav a').forEach(a=>{if(a.getAttribute('href')==='#'+k){a.setAttribute('aria-current','page');if(innerWidth<1000)a.scrollIntoView({block:'nearest',inline:'center'})}else a.removeAttribute('aria-current')});
  document.title=(k==='home'?'':$('h1',v).textContent+' | ')+'William Zhao';
  if(!started[k]){started[k]=1;$$('video[data-v]',v).forEach(loadVid);(START[k]||[]).forEach(f=>{try{f()}catch(e){console.error(k,e)}})}
  if(sec){const e=document.getElementById(k+'-'+sec);e&&requestAnimationFrame(()=>e.scrollIntoView())}
}
const b64=s=>{const b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a};
function loadVid(v){const s=document.getElementById('vid-'+v.dataset.v);v.src=URL.createObjectURL(new Blob([b64(s.textContent.trim())],{type:'video/mp4'}))}
function spy(view){const links=$$('.sub a',view),secs=links.map(a=>document.getElementById(a.getAttribute('href').slice(1).replace('/','-')));
  addEventListener('scroll',()=>{if(!view.classList.contains('on'))return;let k=0;secs.forEach((s,i)=>{if(s.getBoundingClientRect().top<200)k=i});
    links.forEach((a,i)=>{const was=a.classList.contains('on');a.classList.toggle('on',i===k);if(i===k&&!was)a.parentElement.scrollTo({left:a.offsetLeft-90,behavior:'smooth'})})},{passive:true})}

/* ---------- 3D: compact meshes, crease shading, orbit without hijacking scroll ---------- */
function mesh(p,crease=.8){const q=new Uint16Array(b64(p.v).buffer),ib=b64(p.i).buffer,ix=p.w===2?new Uint16Array(ib):new Uint32Array(ib),n=ix.length,P=new Float32Array(n*3),N=new Float32Array(n*3),nv=q.length/3;
  const V=new Float32Array(q.length);for(let i=0;i<q.length;i++)V[i]=p.lo[i%3]+q[i]/65535*p.sp[i%3];
  const F=new Float32Array(n),A=new Float32Array(n/3),cnt=new Uint32Array(nv+1);
  for(let f=0;f<n;f+=3){const a=ix[f]*3,b=ix[f+1]*3,c=ix[f+2]*3,ux=V[b]-V[a],uy=V[b+1]-V[a+1],uz=V[b+2]-V[a+2],vx=V[c]-V[a],vy=V[c+1]-V[a+1],vz=V[c+2]-V[a+2];
    let x=uy*vz-uz*vy,y=uz*vx-ux*vz,z=ux*vy-uy*vx;const l=Math.hypot(x,y,z)||1;F[f]=x/l;F[f+1]=y/l;F[f+2]=z/l;A[f/3]=l;cnt[ix[f]+1]++;cnt[ix[f+1]+1]++;cnt[ix[f+2]+1]++}
  for(let i=0;i<nv;i++)cnt[i+1]+=cnt[i];const at=cnt.slice(),adj=new Uint32Array(n);for(let i=0;i<n;i++)adj[at[ix[i]]++]=tr(i/3);
  for(let i=0;i<n;i++){const v=ix[i],f=tr(i/3)*3;let x=0,y=0,z=0;for(let k=cnt[v];k<cnt[v+1];k++){const h=adj[k]*3;if(F[f]*F[h]+F[f+1]*F[h+1]+F[f+2]*F[h+2]>crease){const w=A[adj[k]];x+=F[h]*w;y+=F[h+1]*w;z+=F[h+2]*w}}
    const l=Math.hypot(x,y,z)||1;P.set([V[v*3],V[v*3+1],V[v*3+2]],i*3);N.set([x/l,y/l,z/l],i*3)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('normal',new THREE.BufferAttribute(N,3));return g}
class View{
  constructor(c,o){this.c=c;this.o=o;this.yaw=o.yaw||0;this.pitch=o.pitch||.3;this.dist=o.dist;this.zoom=1;this.scene=new THREE.Scene();this.cam=new THREE.PerspectiveCamera(32,1,o.dist/100,o.dist*10);
    this.r=new THREE.WebGLRenderer({canvas:c,antialias:true,alpha:true});this.r.setPixelRatio(Math.min(2,devicePixelRatio||1));
    this.scene.add(new THREE.HemisphereLight(0xffffff,0x4a3a66,1.5));for(const[x,y,z,i]of[[3,6,4,2.3],[-5,2,-3,1.2],[0,-3,5,.5]]){const l=new THREE.DirectionalLight(0xffffff,i);l.position.set(x,y,z);this.scene.add(l)}
    this.root=new THREE.Group();this.scene.add(this.root);this.target=new THREE.Vector3(...(o.target||[0,0,0]));this.dirty=true;
    let px,py,moved,d=false;
    c.addEventListener('pointerdown',e=>{d=true;px=e.clientX;py=e.clientY;moved=0;this.held=true;c.setPointerCapture(e.pointerId)});
    c.addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-px,y=e.clientY-py;moved+=Math.abs(x)+Math.abs(y);this.yaw-=x*.008;this.pitch=clamp(this.pitch+y*.006,-1.2,1.45);px=e.clientX;py=e.clientY;this.dirty=true});
    c.addEventListener('pointerup',e=>{d=false;this.held=false;if(moved<6&&o.pick){const r=c.getBoundingClientRect(),m=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2),k=new THREE.Raycaster();k.setFromCamera(m,this.cam);const h=k.intersectObjects(this.root.children,true).filter(x=>x.object.visible&&!x.object.userData.ghost)[0];o.pick(h&&h.object)}});
    c.addEventListener('pointercancel',()=>{d=false;this.held=false});
    c.addEventListener('keydown',e=>{const k={ArrowLeft:[-.12,0],ArrowRight:[.12,0],ArrowUp:[0,.1],ArrowDown:[0,-.1]}[e.key];if(k){e.preventDefault();this.yaw+=k[0];this.pitch=clamp(this.pitch+k[1],-1.2,1.45);this.dirty=true}});
    new ResizeObserver(()=>this.dirty=true).observe(c);
    loop(c,(dt,t)=>{if(o.tick&&o.tick(dt,t))this.dirty=true;if(this.dirty)this.draw()})}
  draw(){const c=this.c,w=c.clientWidth,h=c.clientHeight;if(!w||!h)return;this.dirty=false;this.r.setSize(w,h,false);this.cam.aspect=w/h;const d=this.dist/this.zoom*Math.max(1,(this.o.fitw||1)/(w/h)),p=this.pitch;
    this.cam.position.set(this.target.x+d*Math.sin(this.yaw)*Math.cos(p),this.target.y+d*Math.sin(p),this.target.z+d*Math.cos(this.yaw)*Math.cos(p));this.cam.lookAt(this.target);this.cam.updateProjectionMatrix();this.r.render(this.scene,this.cam)}
}
let robotData;const robotGeo={};
function buildRobot(root,skip=[]){ // CAD axes: x right, y forward, z up
  robotData=robotData||JSON.parse($('#d-robot').textContent);const G=new THREE.Group();G.rotation.x=-Math.PI/2;root.add(G);const out=[];
  for(const i of robotData.inst){if(skip.includes(i.p)||i.p==='spacer')continue;const geo=robotGeo[i.p]=robotGeo[i.p]||mesh(robotData.parts[i.p]),info=PARTS[i.p]||PARTS.other;
    const m=new THREE.Mesh(geo,new THREE.MeshStandardMaterial({color:info.col,roughness:info.rough??.62,metalness:info.metal??.1,side:THREE.DoubleSide})),R=i.R,o=new THREE.Matrix4();
    o.set(R[0],R[3],R[6],i.t[0]-20,R[1],R[4],R[7],i.t[1]-125,R[2],R[5],R[8],i.t[2]-150,0,0,0,1);m.matrixAutoUpdate=false;m.matrix.copy(o);
    m.userData={p:i.p,n:i.n,base:o,info};geo.computeBoundingBox();const b=geo.boundingBox.getCenter(new THREE.Vector3()).applyMatrix4(o);m.userData.at=b;G.add(m);out.push(m)}
  return out}
