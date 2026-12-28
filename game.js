if(!window.THREE)throw new Error('Three.js did not load. Check your internet connection and reload.');
const $=s=>document.querySelector(s),T=THREE,PI=Math.PI;
let R;try{R=new T.WebGLRenderer({antialias:true})}catch(e){throw new Error('WebGL is not available. Turn on hardware acceleration or try another browser.')}
R.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();fail('The graphics context was lost. Reload the page and choose Low graphics.')});document.body.prepend(R.domElement);
R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;
const scene=new T.Scene();scene.background=new T.Color(0x0a1422);scene.fog=new T.FogExp2(0x0a1422,.011);
const cam=new T.PerspectiveCamera(68,1,.05,1500),mirCam=new T.PerspectiveCamera(35,3.2,.3,300);
const M=(c,r=.8,m=0,e={})=>new T.MeshStandardMaterial({color:c,roughness:r,metalness:m,...e});
const glow=c=>new T.MeshBasicMaterial({color:c});
function add(p,g,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);p.add(o);return o}
const B=(w,h,d)=>new T.BoxGeometry(w,h,d),C=(a,b,h,n=12)=>new T.CylinderGeometry(a,b,h,n);
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;return[t,g]}
scene.add(new T.HemisphereLight(0x6688bb,0x1a2030,.55));
const moon=new T.DirectionalLight(0x9db8ff,.6);scene.add(moon,moon.target);
Object.assign(moon.shadow.camera,{left:-30,right:30,top:30,bottom:-30});moon.shadow.mapSize.set(1024,1024);
const moonBall=add(scene,new T.SphereGeometry(18,20,20),new T.MeshBasicMaterial({color:0xdde8ff,fog:false}));
const sky=new T.Group();scene.add(sky);
for(let i=0;i<22;i++){const a=i/22*PI*2,h=90+(i*47%80);add(sky,new T.ConeGeometry(130,h,7),new T.MeshBasicMaterial({color:0x14223a,fog:false}),Math.cos(a)*600,h/2-12,Math.sin(a)*600)}

/* world */
const road=z=>30*Math.sin(z/170)+12*Math.sin(z/61);
const rnd=n=>{const s=Math.sin(n*127.1)*43758.5453;return s-Math.floor(s)};
const snowM=M(0xaebfd6,.95),roadM=M(0x4b5566,.55);
const ground=add(scene,new T.PlaneGeometry(1400,1400),snowM,0,-.06,0,-PI/2);ground.receiveShadow=true;
function ribbon(off,w,y,mat){const g=new T.PlaneGeometry(1,1,1,110),m=add(scene,g,mat);m.frustumCulled=false;m.receiveShadow=true;
 return z0=>{const p=g.attributes.position;for(let i=0;i<=110;i++){const z=z0+80-i*4,x=road(z)+off;p.setXYZ(i*2,x+w/2,y,z);p.setXYZ(i*2+1,x-w/2,y,z)}p.needsUpdate=true;g.computeVertexNormals()}}
const ribbons=[ribbon(0,9,0,roadM),ribbon(-1.7,.5,.005,M(0x768399)),ribbon(1.7,.5,.005,M(0x768399)),ribbon(-5.6,1.6,.3,snowM),ribbon(5.6,1.6,.3,snowM)];
function inst(g,m,n){const o=new T.InstancedMesh(g,m,n);o.frustumCulled=false;scene.add(o);return o}
const N=700,trunk=inst(C(.2,.3,2,6),M(0x2a1d14),N),pine=inst(new T.ConeGeometry(2,4.5,8),M(0x18352f),N),cap=inst(new T.ConeGeometry(1.25,2.6,8),snowM,N);
const pole=inst(C(.08,.1,6,6),M(0x333940),14),lamp=inst(new T.SphereGeometry(.28,8,8),glow(0xffd9a0),14);
const house=inst(B(6,3,5),M(0x3a281c),5),roof=inst(new T.ConeGeometry(4.8,2.4,4),snowM,5),win=inst(B(6.1,.9,1.1),glow(0xffb050),5);
const sign=inst(B(1.1,1.1,.08),M(0xc8cdd2,.3,.5,{emissive:0x333333}),6),post=inst(C(.05,.05,2,5),M(0x555555),6);
const lake=add(scene,new T.CircleGeometry(28,40),M(0x3d6a8a,.08,.6),0,-.02,0,-PI/2);
const d=new T.Object3D();
function put(o,i,x,y,z,s=1,ry=0){d.position.set(x,y,z);d.scale.setScalar(s);d.rotation.set(0,ry,0);d.updateMatrix();o.setMatrixAt(i,d.matrix);o.instanceMatrix.needsUpdate=true}
let chunk;
function world(cz){const c=Math.floor(cz/16)*16;if(c===chunk)return;chunk=c;ribbons.forEach(f=>f(c));
 const lz=Math.round(c/400)*400-150,lx=road(lz)-48;lake.position.set(lx,-.02,lz);
 for(let i=0;i<N;i++){const k=Math.floor(-c/1.2)-60+i,z=-k*1.2,s=.7+rnd(k)*.9,side=rnd(k+3)<.5?-1:1;let x=road(z)+side*(9+rnd(k+7)**1.5*55);if(Math.hypot(x-lx,z-lz)<31)x+=90;
  put(trunk,i,x,s,z,s);put(pine,i,x,3.6*s,z,s);put(cap,i,x,5*s,z,s)}
 for(let i=0;i<14;i++){const z=(Math.floor(-c/40)-2+i)*-40,x=road(z)+6.8;put(pole,i,x,3,z);put(lamp,i,x-.4,6,z)}
 for(let i=0;i<5;i++){const k=Math.floor(-c/110)-1+i,z=-k*110-35,x=road(z)+(k%2?16:-16);put(house,i,x,1.5,z);put(roof,i,x,4.2,z,1,PI/4);put(win,i,x,1.6,z)}
 for(let i=0;i<6;i++){const z=(Math.floor(-c/90)-1+i)*-90-20,x=road(z)-6.8;put(post,i,x,1,z);put(sign,i,x,2.2,z)}}

/* car: front is -z */
const car=new T.Group(),body=new T.Group(),shell=new T.Group(),cab=new T.Group();car.add(body);body.add(shell,cab);scene.add(car);
const paint=M(0x3b3f44,.25,.8),black=M(0x0d0e10,.6),leather=M(0x17181b,.45),alu=M(0xaab0b6,.25,.9);
function profile(pts,w,m){const s=new T.Shape(pts.map(p=>new T.Vector2(...p)));const g=new T.ExtrudeGeometry(s,{depth:w,bevelSize:.07,bevelThickness:.07,bevelSegments:3});g.translate(0,0,-w/2);const o=add(shell,g,m,0,0,0,0,PI/2);o.castShadow=true;return o}
profile([[-2.3,.35],[-2.35,.95],[-1.5,1.05],[.9,.98],[2.2,.75],[2.35,.35]],1.72,paint);
profile([[-1.5,1.05],[-.8,1.45],[.2,1.45],[.95,.98]],1.5,M(0x10151c,.08,.9));
for(const x of[-.55,.55]){add(shell,B(.4,.1,.05),glow(0xeaf4ff),x,.72,-2.4);add(shell,B(.45,.1,.05),glow(0xd0101c),x,.85,2.42)}
const wheels=[];for(const z of[-1.45,1.45])for(const x of[-.93,.93]){const g=new T.Group();g.position.set(x,.36,z);car.add(g);const s=new T.Group();g.add(s);add(s,C(.36,.36,.26,24),black,0,0,0,0,0,PI/2);for(let a=0;a<5;a++)add(s,B(.28,.05,.5),alu,0,0,0,a*PI/5);wheels.push({g,s,front:z<0})}
const lights=[-.6,.6].map(x=>{const l=new T.SpotLight(0xe6f0ff,2.2,90,.45,.6,1.2);l.position.set(x,.8,-2.3);l.target.position.set(x*2,0,-22);car.add(l,l.target);return l});
/* cockpit, left-hand drive */
const[carbon]=tex(64,64,g=>{for(let i=0;i<8;i++)for(let j=0;j<8;j++){g.fillStyle=(i+j)%2?'#17191c':'#34383d';g.fillRect(i*8,j*8,8,8)}});carbon.wrapS=carbon.wrapT=T.RepeatWrapping;carbon.repeat.set(10,1);
add(cab,B(1.66,.24,.4),leather,0,.84,-.66);add(cab,B(1.64,.06,.02),M(0xffffff,.3,.4,{map:carbon}),0,.87,-.45);
add(cab,B(1.6,.008,.01),glow(0xc01020),0,.825,-.445);
add(cab,B(.38,.03,.2),leather,-.38,1.035,-.56);
const[cluT,cg]=tex(512,192,()=>{}),[mmiT,mg]=tex(384,192,()=>{});
add(cab,new T.PlaneGeometry(.32,.12),new T.MeshBasicMaterial({map:cluT}),-.38,.958,-.444,-.08);
add(cab,B(.34,.18,.03),black,.08,1.02,-.55,0,-.15);add(cab,new T.PlaneGeometry(.32,.16),new T.MeshBasicMaterial({map:mmiT}),.083,1.02,-.533,0,-.15);
for(const x of[-.72,-.1,.3,.72]){add(cab,B(.14,.055,.02),black,x,.9,-.44);add(cab,B(.13,.006,.01),alu,x,.9,-.428)}
add(cab,B(.3,.28,.9),black,0,.58,-.1);add(cab,B(.24,.01,.5),M(0xffffff,.3,.4,{map:carbon}),0,.725,-.05);
for(const x of[-.08,0,.08])add(cab,C(.022,.022,.025),alu,x,.78,-.43,PI/2);
const shifter=add(cab,B(.06,.1,.1),leather,0,.77,-.12);add(cab,B(.02,.01,.06),alu,0,.825,-.12);
for(const s of[-1,1]){add(cab,B(.08,.62,1.7),leather,s*.87,.66,.1);add(cab,B(.02,.03,1.3),alu,s*.82,.86,0);add(cab,B(.02,.007,1.5),glow(0xc01020),s*.825,.78,0);add(cab,B(.06,.78,.06),black,s*.78,1.25,-.5,.68);add(cab,B(.08,.7,.1),black,s*.83,1.25,.55);
 add(cab,B(.5,.14,.5),leather,s*.4,.52,.45);add(cab,B(.48,.65,.13),leather,s*.4,.88,.74,.18);add(cab,B(.24,.18,.09),leather,s*.4,1.32,.82);
 for(const dx of[-.13,.13])add(cab,B(.006,.6,.005),M(0x99333a),s*.4+dx,.89,.67,.18);
 add(cab,B(.24,.14,.12),paint,s*1.02,1.02,-.55);add(cab,B(.2,.1,.01),M(0x8899aa,.02,1),s*1.02,1.02,-.487)}
add(cab,B(1.7,.06,1),black,0,1.6,.35);add(cab,B(1.7,.07,.09),black,0,1.57,-.2);add(cab,B(1.7,.1,2.2),black,0,.3,.1);
add(cab,B(1.55,.05,.9),paint,0,.86,-1.4,-.08);
for(const x of[-.46,-.3])add(cab,B(.08,.16,.02),alu,x,.48,-.62,-.4);
add(cab,new T.PlaneGeometry(1.5,.7),new T.MeshBasicMaterial({color:0x99bbff,transparent:true,opacity:.025,depthWrite:false}),0,1.27,-.52,-.75);
const dash=new T.PointLight(0xff8899,.35,1.4);dash.position.set(0,1.3,.1);cab.add(dash);
const tilt=new T.Group();tilt.position.set(-.38,.92,-.33);tilt.rotation.x=-.32;cab.add(tilt);const sw=new T.Group();tilt.add(sw);
add(sw,new T.TorusGeometry(.175,.022,12,48),leather);add(sw,C(.06,.06,.04,20),black,0,0,0,PI/2);add(sw,B(.34,.035,.02),black);add(sw,B(.04,.17,.02),black,0,-.085);
for(const x of[-.1,.1])add(sw,B(.05,.012,.012),alu,x,0,.017);add(sw,B(.014,.03,.046),glow(0xc01020),0,.175,0);
const rt=new T.WebGLRenderTarget(384,120);rt.texture.wrapS=T.RepeatWrapping;rt.texture.repeat.x=-1;rt.texture.offset.x=1;
add(cab,B(.28,.1,.03),black,0,1.43,-.3);add(cab,new T.PlaneGeometry(.26,.082),new T.MeshBasicMaterial({map:rt.texture}),0,1.43,-.283);

/* snow */
const SN=9000,sp=new Float32Array(SN*3);for(let i=0;i<SN*3;i++)sp[i]=Math.random()*60;
const sg=new T.BufferGeometry();sg.setAttribute('position',new T.BufferAttribute(new Float32Array(SN*3),3));
const[flake]=tex(32,32,g=>{const q=g.createRadialGradient(16,16,0,16,16,16);q.addColorStop(0,'#fff');q.addColorStop(1,'#fff0');g.fillStyle=q;g.fillRect(0,0,32,32)});
const snow=new T.Points(sg,new T.PointsMaterial({map:flake,size:.13,transparent:true,depthWrite:false,opacity:.85}));snow.frustumCulled=false;scene.add(snow);
const mod=(a,n)=>((a%n)+n)%n;
function fall(t){const p=sg.attributes.position.array,c=cam.position;for(let i=0;i<sg.drawRange.count&&i<SN;i++){const j=i*3,
 x=c.x+mod(sp[j]+Math.sin(t+i)*.6+t*1.5-c.x,60)-30,y=mod(sp[j+1]-t*3-c.y,30)-12+c.y,z=c.z+mod(sp[j+2]-c.z,60)-30;
 const l=x-car.position.x,m=z-car.position.z,inside=l*l+m*m<5&&y<1.8;p[j]=x;p[j+1]=inside?-9:y;p[j+2]=z}sg.attributes.position.needsUpdate=true}

/* audio */
let A;
function audio(){try{initAudio()}catch(e){A=null;$('#info').textContent='Sound is unavailable'}}
function initAudio(){if(A){A.ctx.resume();return}const X=window.AudioContext||window.webkitAudioContext;if(!X)return;const ctx=new X(),out=ctx.createGain(),muf=ctx.createBiquadFilter();muf.connect(out);out.connect(ctx.destination);
 const f=(type,hz)=>{const n=ctx.createBiquadFilter();n.type=type;n.frequency.value=hz;return n},G=v=>{const g=ctx.createGain();g.gain.value=v;return g};
 const lp=f('lowpass',600),eg=G(0);lp.connect(eg);eg.connect(muf);
 const osc=[['sawtooth',1],['square',.5],['sawtooth',1.503]].map(([type,k])=>{const o=ctx.createOscillator();o.type=type;o.connect(lp);o.start();return[o,k]});
 const buf=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),b=buf.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1;
 const noise=(type,hz)=>{const s=ctx.createBufferSource(),g=G(0);s.buffer=buf;s.loop=true;const q=f(type,hz);s.connect(q);q.connect(g);g.connect(muf);s.start();return g};
 A={ctx,out,muf,lp,eg,osc,tire:noise('bandpass',900),wind:noise('lowpass',350),t0:ctx.currentTime}}
function beep(){if(!A)return;const o=A.ctx.createOscillator(),g=A.ctx.createGain(),t=A.ctx.currentTime;o.frequency.value=1500;g.gain.setValueAtTime(.15,t);g.gain.exponentialRampToValueAtTime(.001,t+.05);o.connect(g);g.connect(A.out);o.start(t);o.stop(t+.06)}

/* input */
const key={};let run=false,view=0,sel='D',signal=0,blink=false,yawF=0,pitchF=-.2,drag=null;
function tap(k){if(k==='Escape')show(true);if(k==='KeyR'){restart()}if(k==='KeyC'){view=(view+1)%4;if(view===3){free.copy(cam.position);yawF=heading}}
 if(k==='KeyG'){sel={D:'R',R:'N',N:'D'}[sel];$('#gearBtn').textContent='Gear '+sel}if(k==='KeyQ')signal=signal<0?0:-1;if(k==='KeyE')signal=signal>0?0:1}
addEventListener('keydown',e=>{if(!run)return;if(e.code.startsWith('Arrow')||e.code==='Space')e.preventDefault();key[e.code]=1;if(!e.repeat)tap(e.code)});
addEventListener('keyup',e=>key[e.code]=0);document.addEventListener('visibilitychange',()=>{if(document.hidden&&run)show(true)});addEventListener('blur',()=>{for(const k in key)key[k]=0});
document.querySelectorAll('[data-hold]').forEach(b=>{const k=b.dataset.hold;b.onpointerdown=e=>{e.preventDefault();b.setPointerCapture(e.pointerId);key[k]=1};b.onpointerup=b.onpointercancel=b.onlostpointercapture=()=>key[k]=0});
document.querySelectorAll('[data-tap]').forEach(b=>b.onclick=()=>{tap(b.dataset.tap);b.blur()});
R.domElement.onpointerdown=e=>drag=[e.clientX,e.clientY];addEventListener('pointerup',()=>drag=null);
addEventListener('pointermove',e=>{if(!drag)return;yawF-=(e.clientX-drag[0])*.005;pitchF=Math.max(-1.4,Math.min(1.4,pitchF-(e.clientY-drag[1])*.004));drag=[e.clientX,e.clientY]});

/* menu and settings */
let Q=2;
function quality(q){Q=q;R.setPixelRatio(Math.min(devicePixelRatio,[.75,1,1.5,2][q]));R.setSize(innerWidth,innerHeight);sg.setDrawRange(0,[1500,3500,6000,9000][q]);R.shadowMap.enabled=q>1;moon.castShadow=q>1;scene.traverse(o=>{if(o.material)o.material.needsUpdate=true})}
function show(m){run=!m;$('#menu').hidden=!m;$('#hud').hidden=m;for(const k in key)key[k]=0;$('#start').textContent=chunk!==undefined&&m?'Resume driving':'Start driving';if(A&&m)A.ctx.suspend()}
$('#restart').onclick=()=>{restart();$('#restart').blur()};
addEventListener('contextmenu',e=>e.preventDefault());
$('#start').onclick=()=>{audio();show(false);$('#start').blur()};
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id===b.dataset.p)));
const save=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}},load=k=>{try{return localStorage.getItem(k)}catch(e){return null}};
for(const id of['paint','quality','volume']){const el=$('#'+id),v=load(id);if(v!==null)el.value=v;el.onchange=()=>{save(id,el.value);apply()}}
function apply(){paint.color.setHex(+$('#paint').value);quality(+$('#quality').value)}
function resize(){cam.aspect=innerWidth/innerHeight;cam.fov=cam.aspect<1?85:68;cam.updateProjectionMatrix();R.setSize(innerWidth,innerHeight)}
addEventListener('resize',resize);

/* physics */
function restart(){car.position.set(road(0)+2,0,0);heading=Math.atan((road(1)-road(-1))/2);car.rotation.y=heading;vx=vz=steer=signal=0;rpm=850;gear=1;shiftT=0;view=0;sel='D';$('#gearBtn').textContent='Gear D';body.rotation.set(0,0,0);chunk=undefined;audio();show(false)}
car.position.set(road(0)+2,0,0);
let heading=Math.atan((road(1)-road(-1))/2),vx=0,vz=0,steer=0,rpm=850,gear=1,shiftT=0,frame=0;
let surface='Asphalt';
const gearTop=[13,22,31,40,50,58,65,70],free=new T.Vector3(),v=new T.Vector3();
function drive(dt){const fly=view===3,gas=key.ArrowUp||(!fly&&key.KeyW)?1:0,brake=key.ArrowDown||(!fly&&key.KeyS)?1:0,
 turn=(key.ArrowLeft||(!fly&&key.KeyA)?1:0)-(key.ArrowRight||(!fly&&key.KeyD)?1:0),hand=key.Space;
 steer+=(turn-steer)*Math.min(1,dt*4);
 let fx=-Math.sin(heading),fz=-Math.cos(heading),f=vx*fx+vz*fz,l=vx*-fz+vz*fx;const sp0=Math.abs(f);
 const off0=Math.abs(car.position.x-road(car.position.z));
 surface=off0>3.2?'Snow':rnd(Math.floor(car.position.z/70))<.2?'Ice':'Asphalt';const mu={Asphalt:1,Snow:.6,Ice:.35}[surface];
 let acc=0;if(sel==='D'&&gas&&!shiftT)acc=Math.min(6,9.5-gear*1);if(sel==='R'&&gas&&f>-9)acc=-3.5;
 acc*=mu;const slow=(brake?7.5*mu:0)+(hand?3:0)+.25+f*f*.0013;
 f+=acc*dt;f-=Math.sign(f)*Math.min(Math.abs(f),slow*dt);
 const maxYaw=(hand?9:5.5)*mu/Math.max(sp0,1);let yaw=f*Math.tan(steer*.5/(1+sp0/28))/2.8;yaw=Math.max(-maxYaw,Math.min(maxYaw,yaw));heading+=yaw*dt;
 const grip=hand?.7:(gas&&Math.abs(steer)>.6&&sp0>12?2.2:4.5);l*=Math.exp(-grip*mu*dt);
 vx=fx*f-fz*l;vz=fz*f+fx*l;car.position.x+=vx*dt;car.position.z+=vz*dt;
 const off=car.position.x-road(car.position.z);if(Math.abs(off)>4){car.position.x=road(car.position.z)+Math.sign(off)*4;const k=1-Math.min(1,dt*2);vx*=k;vz*=k;const z=car.position.z,along=Math.atan((road(z+1)-road(z-1))/2);heading+=Math.sin(along-heading)*Math.min(1,dt*2.5)}
 car.rotation.y=heading;
 shiftT=Math.max(0,shiftT-dt);const target=sel==='N'?850+gas*5000:Math.max(850+gas*900,sp0/gearTop[gear-1]*6800);rpm+=(target-rpm)*Math.min(1,dt*7);
 if(sel==='D'){if(rpm>6300&&gear<7&&!shiftT){gear++;shiftT=.2}else if(gear>1&&sp0/gearTop[gear-2]*6800<4200&&!shiftT){gear--;shiftT=.2}}else gear=1;
 body.rotation.x+=((acc*.004-(brake&&sp0>1?.028:0))-body.rotation.x)*dt*5;body.rotation.z+=(-yaw*f*.006-body.rotation.z)*dt*5;body.position.y=Math.sin(performance.now()/45)*Math.min(sp0,40)*.00012;
 wheels.forEach(w=>{w.s.rotation.x-=f*dt/.36;if(w.front)w.g.rotation.y=steer*.5});sw.rotation.z=steer*2.3;shifter.position.z=-.12+{R:-.03,N:0,D:.03}[sel];
 if(A){const now=A.ctx.currentTime,boot=now-A.t0,r=boot<1.2?Math.sin(boot/1.2*PI)*1800+400:rpm;A.osc.forEach(([o,k])=>o.frequency.setTargetAtTime(r/20*k,now,.03));
  A.lp.frequency.setTargetAtTime(250+r*.15+gas*700,now,.05);A.eg.gain.setTargetAtTime(shiftT?.04:.09+gas*.07,now,.04);
  A.tire.gain.setTargetAtTime(Math.min(.25,sp0*.004+Math.abs(l)*.05),now,.1);A.wind.gain.setTargetAtTime(.12+sp0*.006,now,.2);A.muf.frequency.value=view?12000:2600;A.out.gain.value=+$('#volume').value}
 return sp0}
function screens(s){const k=Math.round(s*3.6),g=cg;g.fillStyle='#05070a';g.fillRect(0,0,512,192);g.lineWidth=10;g.textAlign='center';
 [[95,k/280,'km/h',k],[417,rpm/8000,'rpm',(rpm/1000).toFixed(1)]].forEach(([x,p,u,n])=>{g.strokeStyle='#333a44';g.beginPath();g.arc(x,100,72,.75*PI,2.25*PI);g.stroke();g.strokeStyle='#e0202c';g.beginPath();g.arc(x,100,72,.75*PI,(.75+1.5*Math.min(p,1))*PI);g.stroke();g.fillStyle='#fff';g.font='38px sans-serif';g.fillText(n,x,112);g.font='18px sans-serif';g.fillText(u,x,142)});
 g.font='56px sans-serif';g.fillText(sel==='D'?'D'+gear:sel,256,100);g.font='34px sans-serif';g.fillStyle='#3f6';if(blink)g.fillText(signal<0?'◀':signal>0?'▶':'',256,160);cluT.needsUpdate=true;
 mg.fillStyle='#090c12';mg.fillRect(0,0,384,192);mg.strokeStyle='#7fa8d8';mg.lineWidth=6;mg.beginPath();for(let i=0;i<=20;i++){const z=car.position.z-i*12;mg.lineTo(192+(road(z)-car.position.x)*3,175-i*8)}mg.stroke();mg.fillStyle='#e0202c';mg.fillRect(186,166,12,18);mg.fillStyle='#fff';mg.font='22px sans-serif';mg.fillText('−12 °C  '+surface,12,30);mmiT.needsUpdate=true}
function at(x,y,z){return car.localToWorld(v.set(x,y,z))}
function camera(dt,t){cab.visible=run&&view===0;shell.visible=!cab.visible;wheels.forEach(w=>w.g.visible=!cab.visible);car.updateMatrixWorld();
 if(!run){cam.position.copy(at(Math.sin(t*.15)*6-1,1.8,-5.5));cam.lookAt(at(-1.3,.8,0))}
 else if(view===0){cam.position.copy(body.localToWorld(v.set(-.38,1.3,.3)));cam.lookAt(body.localToWorld(v.set(-.36,1.11,-2)))}
 else if(view===1){cam.position.lerp(at(0,1.9,6.3),Math.min(1,dt*6));cam.lookAt(at(0,1,-4))}
 else if(view===2){cam.position.copy(at(Math.cos(t*.3)*6,1.3+Math.sin(t*.2),Math.sin(t*.3)*7));cam.lookAt(at(0,.7,0))}
 else{const s=12*dt,a=(key.KeyW?1:0)-(key.KeyS?1:0),b=(key.KeyD?1:0)-(key.KeyA?1:0);free.x+=(-Math.sin(yawF)*a+Math.cos(yawF)*b)*s;free.z+=(-Math.cos(yawF)*a-Math.sin(yawF)*b)*s;free.y=Math.max(.5,free.y+Math.sin(pitchF)*a*s);cam.position.copy(free);cam.rotation.set(pitchF,yawF,0,'YXZ')}}
let last=0,prev=false;
function loop(ms){if(document.hidden)return requestAnimationFrame(loop);requestAnimationFrame(loop);const t=ms/1000,dt=Math.min(.05,t-last);last=t;const s=run?drive(dt):0;world(car.position.z);
 const p=car.position;ground.position.set(p.x,-.06,p.z);sky.position.set(p.x,0,p.z);moonBall.position.set(p.x-200,210,p.z-500);moon.position.set(p.x-20,40,p.z-30);moon.target.position.copy(p);
 camera(dt,t);window.sceneryFrame&&sceneryFrame();window.carFrame&&carFrame();fall(t);const b=signal&&t%.8<.4;if(b!==prev&&signal&&run)beep();prev=blink=b;
 if(++frame%4===0){screens(s);$('#info').textContent=view?Math.round(s*3.6)+' km/h, '+Math.round(rpm)+' rpm, '+(sel==='D'?'D'+gear:sel)+', '+surface+(blink?(signal<0?' ◀':' ▶'):''):Math.round(s*3.6)+' km/h, '+(sel==='D'?'D'+gear:sel)}
 if(false){mirCam.position.copy(at(0,1.5,.9));mirCam.lookAt(at(0,1.2,10));cab.visible=false;R.setRenderTarget(rt);R.render(scene,mirCam);R.setRenderTarget(null);cab.visible=true}
 R.render(scene,cam)}
apply();resize();requestAnimationFrame(loop);
