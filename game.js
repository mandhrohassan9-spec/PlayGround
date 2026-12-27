import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.161.0/build/three.module.js';

const $=s=>document.querySelector(s), canvas=$('#game');
const renderer=new THREE.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const scene=new THREE.Scene();scene.background=new THREE.Color('#b4c5bd');scene.fog=new THREE.FogExp2('#bdc7b9',.0018);
const camera=new THREE.PerspectiveCamera(56,innerWidth/innerHeight,.1,1100);
const hemi=new THREE.HemisphereLight(0xe9f1d8,0x594632,2.1);scene.add(hemi);
const sun=new THREE.DirectionalLight(0xffd39a,3.15);sun.position.set(-150,230,-90);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.camera.left=-150;sun.shadow.camera.right=150;sun.shadow.camera.top=150;sun.shadow.camera.bottom=-150;sun.shadow.bias=-.0002;scene.add(sun);
const mat=(color,roughness=.85,metalness=0)=>new THREE.MeshStandardMaterial({color,roughness,metalness});
const M={ground:mat('#8b9876'),sand:mat('#b8a37a'),road:mat('#353936'),asphalt:mat('#414541'),curb:mat('#b5ac92'),white:mat('#e8e3c9'),yellow:mat('#ddc45d'),leaf:mat('#596d46'),leaf2:mat('#788254'),trunk:mat('#634931'),stone:mat('#c4ad88'),pink:mat('#c78269'),cream:mat('#d4c6a5'),blue:mat('#778b8c'),glass:mat('#6c8e91',.24,.23),dark:mat('#18201e',.35),chrome:mat('#a9b2a8',.24,.7),rubber:mat('#171919',.86),red:mat('#bd3830',.35),green:mat('#688356'),lime:mat('#d9ff5d',.36),orange:mat('#ca7137')};
const boxGeo=new THREE.BoxGeometry(1,1,1), sphereGeo=new THREE.SphereGeometry(1,12,8), cylGeo=new THREE.CylinderGeometry(1,1,1,16);
function box(parent,x,y,z,sx,sy,sz,material,cast=false){let o=new THREE.Mesh(boxGeo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=cast;o.receiveShadow=true;parent.add(o);return o}
function sphere(parent,x,y,z,sx,sy,sz,material){let o=new THREE.Mesh(sphereGeo,material);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.castShadow=true;parent.add(o);return o}
function cyl(parent,x,y,z,r1,r2,h,material,rotX=0,rotZ=0){let o=new THREE.Mesh(new THREE.CylinderGeometry(r1,r2,h,16),material);o.position.set(x,y,z);o.rotation.x=rotX;o.rotation.z=rotZ;o.castShadow=true;o.receiveShadow=true;parent.add(o);return o}
const world=new THREE.Group();scene.add(world);
// Wide terrain and dry outskirts
box(world,0,-.7,0,1100,1,1100,M.ground);
for(let i=0;i<30;i++){let x=(Math.random()-.5)*900,z=(Math.random()-.5)*900;if(Math.abs(x)<270&&Math.abs(z)<270)continue;let h=4+Math.random()*20;let hill=sphere(world,x,h*.12,z,24+Math.random()*30,h*.5,24+Math.random()*30,i%3?M.sand:M.leaf);hill.castShadow=false;}
// Jaipur-like street grid, painted lane markers and sidewalks
for(let k=-5;k<=5;k++){
 const p=k*76;
 box(world,p,.01,0,17,.06,900,M.road);box(world,p-9,.06,0,1,.18,900,M.curb);box(world,p+9,.06,0,1,.18,900,M.curb);
 box(world,0,.012,p,900,.06,17,M.road);box(world,0,.06,p-9,900,.18,1,M.curb);box(world,0,.06,p+9,900,.18,1,M.curb);
 for(let n=-5;n<=5;n++){let q=n*76;for(let t=-4;t<=4;t++){box(world,p,.055,q+t*7, .18,.025,3.2,M.yellow);box(world,q+t*7,.055,p,.18,.025,3.2,M.white)}}
}
// Building blocks within each city block
let seed=18491;function rand(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296}
const facades=[M.pink,M.cream,M.stone,M.blue,mat('#bca98c'),mat('#a97860'),mat('#d4bd9c')],buildingBounds=[];
function makeBuilding(x,z,w,d,h,kind=0){const g=new THREE.Group();g.position.set(x,0,z);world.add(g);buildingBounds.push({x,z,w:w+1.4,d:d+1.4});let fm=facades[Math.floor(rand()*facades.length)];
 box(g,0,h/2,0,w,h,d,fm,true);box(g,0,h+.17,0,w+.25,.35,d+.25,kind===1?M.cream:fm,true);
 // floor ledges, inset windows and doors
 const floors=Math.max(1,Math.floor(h/3.2)), cols=Math.max(2,Math.floor(w/3.2));
 for(let f=0;f<floors;f++){let yy=1.3+f*3.05;if(yy>h-.4)break;box(g,0,yy, d/2+.035,w,.14,.12,M.cream);
 for(let c=0;c<cols;c++){let xx=(c-(cols-1)/2)*(w/(cols+1));const wm=(rand()>.11?M.glass:M.dark);box(g,xx,yy+1,d/2+.07,Math.min(1.05,w/(cols+1)*.48),1.45,.09,wm);box(g,xx,yy+.19,d/2+.13,Math.min(1.2,w/(cols+1)*.57),.1,.1,M.cream)}
 }
 if(kind===1){box(g,0,1.4,d/2+.11,w*.65,2.3,.14,M.dark);box(g,0,.26,d/2+.2,w*.95,.48,.18,Math.floor(rand()*2)?M.orange:M.green);box(g,0,3.3,d/2+.18,w*.8,.55,.22,M.cream);}
 // rooftop tanks, parapets and occasional terrace shade
 if(rand()>.45){box(g,0,h+.38,0,w,.42,d,M.cream);cyl(g,w*.22,h+1.25,-d*.12,1.1,1.1,1.5,M.blue);}
 if(kind===2){let dome=sphere(g,0,h+.8,0,w*.19,h*.1,d*.19,M.orange);}
 return g;}
for(let gx=-5;gx<5;gx++)for(let gz=-5;gz<5;gz++){
 let cx=(gx+.5)*76,cz=(gz+.5)*76;
 for(let i=0;i<4;i++){
  const x=cx+(i%2?14:-14)+(rand()-.5)*7,z=cz+(i<2?14:-14)+(rand()-.5)*7;
  const downtown=Math.abs(gx)<2&&Math.abs(gz)<2, shop=(Math.abs(gx)<3&&Math.abs(gz)<3&&rand()>.38);
  const w=12+rand()*8,d=12+rand()*8,h=downtown?13+rand()*35:shop?5+rand()*3:7+rand()*9;
  makeBuilding(x,z,w,d,h,shop?1:0);
 }
}
// Landmark temple, clock tower and petrol station
function landmark(x,z){let g=new THREE.Group();g.position.set(x,0,z);world.add(g);box(g,0,3,0,20,6,17,M.pink,true);box(g,0,6.4,0,22,.8,19,M.cream,true);for(let a=-1;a<=1;a++){let d=sphere(g,a*6,10,0,3,4,3,M.orange);cyl(g,a*6,7.8,0,1.2,1.2,3,M.cream);}box(g,0,1.6,8.7,3,3.2,.3,M.dark);for(let j=-2;j<=2;j++)box(g,j*3,3.7,8.8,1.5,1.7,.3,M.glass);}
landmark(38,38);
function petrol(x,z){let g=new THREE.Group();g.position.set(x,0,z);world.add(g);box(g,0,4,0,20,.7,13,M.red,true);for(let a of [-7,7])box(g,a,2.1,0,.45,4.2,.45,M.cream,true);box(g,0,3.4,0,20,.25,13,M.white);box(g,0,4.8,0,7,.65,.3,M.dark);box(g,0,5,0,5,.22,.33,M.lime);for(let a of [-4,4]){box(g,a,.9,5,2,1.8,2,M.white,true);box(g,a,1.8,5,2.1,.25,2.1,M.red);}}
petrol(114,-38);
// Street trees, parked scooters, poles and traffic lights
function tree(x,z,s=1){let g=new THREE.Group();g.position.set(x,0,z);world.add(g);cyl(g,0,2*s,0,.35*s,.48*s,4*s,M.trunk);sphere(g,0,4.5*s,0,2.5*s,2.6*s,2.5*s,M.leaf);sphere(g,-1.2*s,4.2*s,.2*s,1.7*s,1.8*s,1.7*s,M.leaf2);sphere(g,1.2*s,4.5*s,-.2*s,1.7*s,1.9*s,1.7*s,M.leaf);g.traverse(o=>{if(o.isMesh)o.castShadow=false})}
for(let k=-5;k<=5;k++)for(let n=-5;n<=5;n++)if((k+n)%2===0){let p=k*76+11,q=n*76+11;tree(p,q,.75+rand()*.5);tree(p-20,q-16,.65+rand()*.3)}
function streetLight(x,z,rot=0){let g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;world.add(g);cyl(g,0,4.3,0,.12,.18,8,M.dark);cyl(g,.9,8.1,0,.12,.12,1.8,M.dark,0,Math.PI/2);box(g,1.8,7.9,0,.95,.18,.48,M.yellow);}
for(let k=-4;k<=4;k++)for(let n=-4;n<=4;n++){streetLight(k*76+12,n*76+24,0);}
function signal(x,z,rot){let g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;world.add(g);cyl(g,0,2.8,0,.13,.18,5.6,M.dark);box(g,.3,5.2,0,.75,2,.65,M.dark);for(let y of [5.8,5.2,4.6])sphere(g,.3,y,.36,.19,.19,.1,y===5.8?M.red:y===5.2?M.yellow:M.green);}
for(let k=-3;k<=3;k++){signal(k*76+12, k*76+11,0);}
// Low-key street traffic and parked two-wheelers add scale and movement
const traffic=[];
function makeTrafficCar(x,z,color,axis=0){let g=new THREE.Group();world.add(g);g.position.set(x,.1,z);let body=new THREE.Group();g.add(body);box(body,0,.72,0,2.15,.7,4.1,mat(color,.46,.12),true);box(body,0,1.28,-.2,1.8,.65,2.15,M.glass,true);box(body,0,1.03,0,1.9,.25,2.7,mat(color,.4,.1));for(let xx of [-1.05,1.05])for(let zz of [-1.3,1.3]){let w=cyl(body,xx,.46,zz,.42,.42,.24,M.rubber,Math.PI/2);w.rotation.z=Math.PI/2;}g.rotation.y=axis;traffic.push({g,axis,phase:rand()*30,speed:2+rand()*4,originX:x,originZ:z});}
for(let i=0;i<20;i++){let lane=Math.floor(rand()*7-3)*76;let along=(rand()-.5)*700;let hor=rand()>.5;makeTrafficCar(hor?along:lane+4,.05,hor?lane:along,['#d4d1c3','#a84335','#596e71','#2f3532','#d4b63e'][Math.floor(rand()*5)],hor?0:Math.PI/2);}
function cylinderBetween(parent,a,b,r,material){const d=new THREE.Vector3().subVectors(b,a),m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,d.length(),8),material);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());m.castShadow=true;parent.add(m);return m;}
function createBike(){const root=new THREE.Group(),lean=new THREE.Group();root.add(lean);const wheels=[];const wheelMat=M.rubber;
 for(const z of [-1.12,1.08]){const w=new THREE.Group();w.position.set(0,.52,z);lean.add(w);let tire=cyl(w,0,0,0,.5,.5,.22,wheelMat,0,Math.PI/2);tire.rotation.z=Math.PI/2;let hub=cyl(w,0,0,0,.2,.2,.27,M.chrome,0,Math.PI/2);hub.rotation.z=Math.PI/2;wheels.push(w);}
 // low-mounted engine, tubular frame, fuel tank and fenders
 box(lean,0,.93,-.03,.7,.68,.78,mat('#b8b8a4',.38,.45),true);sphere(lean,0,1.43,-.12,.46,.31,.68,M.red);box(lean,0,1.18,.72,.57,.16,.5,M.dark);box(lean,0,1.48,.87,.5,.16,.35,M.dark);sphere(lean,0,1.81,.92,.25,.2,.25,M.yellow);
 cylinderBetween(lean,new THREE.Vector3(-.3,.58,-1.1),new THREE.Vector3(-.27,1.22,-.34),.075,M.chrome);cylinderBetween(lean,new THREE.Vector3(.3,.58,-1.1),new THREE.Vector3(.27,1.22,-.34),.075,M.chrome);cylinderBetween(lean,new THREE.Vector3(-.3,.58,1.08),new THREE.Vector3(-.25,1.02,-.32),.055,M.dark);cylinderBetween(lean,new THREE.Vector3(.3,.58,1.08),new THREE.Vector3(.25,1.02,-.32),.055,M.dark);
 cyl(lean,0,1.01,-.15,.11,.11,1.7,M.chrome,Math.PI/2);cyl(lean,.35,1.05,.12,.1,.1,1.1,M.chrome,Math.PI/2);box(lean,0,1.4,.08,.78,.16,.72,M.dark);cyl(lean,0,1.82,-1.06,.7,.7,.08,M.red,Math.PI/2);cyl(lean,0,1.04,1.54,.18,.18,.9,M.chrome,Math.PI/2);
 // rider in a weathered charcoal riding jacket, denim and helmet
 const rider=new THREE.Group();lean.add(rider);sphere(rider,0,2.05,.05,.37,.48,.29,mat('#303a36'));box(rider,0,1.68,.04,.58,.24,.48,mat('#38423a'));for(let x of [-.19,.19]){cylinderBetween(rider,new THREE.Vector3(x,1.91,-.03),new THREE.Vector3(x*1.7,1.52,-.48),.12,mat('#313a35'));cylinderBetween(rider,new THREE.Vector3(x*1.7,1.52,-.48),new THREE.Vector3(x*1.7,1.3,-.76),.085,M.dark);cylinderBetween(rider,new THREE.Vector3(x,1.58,.06),new THREE.Vector3(x*1.1,.77,.43),.12,mat('#303a36'));cylinderBetween(rider,new THREE.Vector3(x*1.1,.77,.43),new THREE.Vector3(x*1.1,.58,.55),.11,M.dark)}
 sphere(rider,0,2.62,-.02,.3,.31,.3,mat('#c58f68'));sphere(rider,0,2.72,-.05,.34,.27,.34,M.dark);box(rider,0,2.65,-.34,.42,.13,.1,M.chrome);
 const head=new THREE.SpotLight(0xffe7ad,30,35,.34,0.35,1);head.position.set(0,1.8,-1.5);head.target.position.set(0,.2,-12);lean.add(head,head.target);
 return {root,lean,wheels,kind:'bike',speedMax:32,accel:17};}
function createCar(){const root=new THREE.Group(),body=new THREE.Group();root.add(body);const wheels=[];const paint=mat('#c34d32',.31,.34),glass=mat('#607c7a',.2,.36);
 box(body,0,.72,0,2.2,.68,4.35,paint,true);box(body,0,1.3,-.15,1.92,.66,2.35,paint,true);box(body,0,1.34,-.1,1.83,.52,2.1,glass);box(body,0,1.03,-.12,2.03,.15,2.6,mat('#a53d2a',.35,.25));
 for(let x of [-1,1])for(let z of [-1.4,1.38]){let w=new THREE.Group();w.position.set(x*1.08,.48,z);body.add(w);let tire=cyl(w,0,0,0,.46,.46,.23,M.rubber,0,Math.PI/2);tire.rotation.z=Math.PI/2;let rim=cyl(w,0,0,0,.27,.27,.25,M.chrome,0,Math.PI/2);rim.rotation.z=Math.PI/2;wheels.push(w);}
 for(let x of [-.72,.72]){sphere(body,x,.9,-2.14,.18,.13,.07,M.yellow);sphere(body,x,.82,2.18,.18,.12,.07,M.red);}
 box(body,0,.87,-2.2,.7,.11,.08,M.white);box(body,0,.48,-2.2,.4,.18,.08,M.dark);box(body,0,.53,2.2,.7,.14,.08,M.white);
 const head=new THREE.SpotLight(0xffe9b2,48,50,.4,.45,1);head.position.set(0,1,-2.3);head.target.position.set(0,.2,-18);body.add(head,head.target);
 // visible dashboard and seats through glass
 box(body,-.48,.98,-.04,.52,.3,.74,M.dark);box(body,.48,.98,-.04,.52,.3,.74,M.dark);box(body,0,1.06,-1.08,1.5,.09,.35,M.dark);
 return {root,lean:body,wheels,kind:'car',speedMax:48,accel:12};}
const bike=createBike(),car=createCar();
const rides={bike:{name:'Royal Enfield Classic',subtitle:'350 · ROADSTER',power:'27 BHP',handling:'BALANCED'},car:{name:'Jaipur GT',subtitle:'2.0T · SPORT COUPÉ',power:'286 BHP',handling:'GRIP  ·  4WD'}};
let active=bike,mode='bike';scene.add(active.root);active.root.position.set(0,0,0);let yaw=0,steer=0,started=false,elapsed=0,dist=0,money=+(localStorage.getItem('icr-money')||2450),weather=0,camMode=0,dayClock=17.7, soundOn=true;
let speed=0,pos=new THREE.Vector3(0,0,0),buildings=[];
// Rain is a lightweight single point system, enabled from the weather chip
const dropsCount=850,dropPos=new Float32Array(dropsCount*3);for(let i=0;i<dropsCount;i++){dropPos[i*3]=(Math.random()-.5)*95;dropPos[i*3+1]=Math.random()*32;dropPos[i*3+2]=(Math.random()-.5)*95;}
const rainGeo=new THREE.BufferGeometry();rainGeo.setAttribute('position',new THREE.BufferAttribute(dropPos,3));const rain=new THREE.Points(rainGeo,new THREE.PointsMaterial({color:0xc9e3e7,size:.12,transparent:true,opacity:.52}));rain.visible=false;scene.add(rain);
// Save and restore a compact, device-friendly progress record
try{const save=JSON.parse(localStorage.getItem('icr-save')||'{}');if(save.x){pos.set(save.x,0,save.z);yaw=save.yaw||0;dist=save.dist||0;}}catch{}
const input={left:false,right:false,accelerate:false,brake:false,nitro:false};const held=new Set();
const keyMap={ArrowUp:'accelerate',KeyW:'accelerate',ArrowDown:'brake',KeyS:'brake',ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',ShiftLeft:'nitro',ShiftRight:'nitro'};
window.addEventListener('keydown',e=>{if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(e.code))e.preventDefault();held.add(e.code);if(keyMap[e.code])input[keyMap[e.code]]=true;if(e.code==='KeyE')switchVehicle();if(e.code==='KeyC')toggleCamera();if(e.code==='KeyH')horn();if(e.code==='KeyP')cycleWeather();if(e.code==='Escape')closeModal();});
window.addEventListener('keyup',e=>{held.delete(e.code);if(keyMap[e.code])input[keyMap[e.code]]=false;});
function bindControls(){document.querySelectorAll('[data-control]').forEach(b=>{const c=b.dataset.control;const on=e=>{e.preventDefault();input[c]=true;b.setPointerCapture?.(e.pointerId)};const off=e=>{e.preventDefault();input[c]=false};b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);b.addEventListener('pointercancel',off);b.addEventListener('lostpointercapture',off);});document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('pointerdown',e=>{e.preventDefault();if(b.dataset.action==='camera')toggleCamera();if(b.dataset.action==='nitro')input.nitro=true;}));document.querySelectorAll('[data-action="nitro"]').forEach(b=>{b.addEventListener('pointerup',()=>input.nitro=false);b.addEventListener('pointercancel',()=>input.nitro=false)});}
bindControls();
function moneyText(){return Math.floor(money).toLocaleString('en-IN')}
function toast(text){const t=$('#toast');t.textContent=text;t.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.classList.remove('show'),2400)}
function start(){started=true;$('#startOverlay').classList.add('hidden');if(!engineCtx&&soundOn)initAudio();toast('JAIPUR IS YOURS · RIDE SAFE');}
$('#playBtn').onclick=start;$('#garageBtn').onclick=()=>openGarage();
function switchVehicle(kind){if(!kind)kind=mode==='bike'?'car':'bike';if(kind===mode)return;scene.remove(active.root);mode=kind;active=kind==='bike'?bike:car;active.root.position.set(pos.x,0,pos.z);active.root.rotation.y=yaw;scene.add(active.root);speed*=.6;updateVehicleUI();toast(kind==='bike'?'ROYAL ENFIELD · READY TO RIDE':'JAIPUR GT · READY TO DRIVE');}
function updateVehicleUI(){const d=rides[mode];$('#vehicleName').textContent=d.name;$('#vehicleClass').textContent=d.subtitle;$('#powerLabel').textContent=d.power;$('#handlingLabel').textContent=d.handling;$('#vehicleTag').textContent=mode==='bike'?'BIKE':'CAR';$('#powerBar').style.width=mode==='bike'?'44%':'82%';}
function toggleCamera(){camMode=(camMode+1)%3;toast(['CHASE CAM','WIDE CAM','COCKPIT CAM'][camMode]);}
function cycleWeather(){weather=(weather+1)%3;let names=['CLEAR · 28°C','LIGHT RAIN · 24°C','DUSTY BREEZE · 31°C'];$('#weatherLabel').textContent=names[weather];rain.visible=weather===1;scene.fog.density=weather===1?.0034:.0018;scene.fog.color.set(weather===1?'#87949a':weather===2?'#c8b28c':'#bdc7b9');scene.background.set(weather===1?'#78878b':weather===2?'#c7ae85':'#b4c5bd');hemi.intensity=weather===1?1.3:2.1;toast(names[weather]+' · WEATHER UPDATED');}
$('#weatherLabel').parentElement.onclick=cycleWeather;
function openGarage(){const modal=$('#modal');$('#modalCard').innerHTML=`<div class="modal-title">Garage <button class="close">×</button></div><p style="font:10px 'DM Mono',monospace;color:#9fab97;margin:8px 0 0">CHOOSE YOUR RIDE · VEHICLES ARE READY TO DRIVE</p><div class="vehicle-options"><button class="vehicle-option ${mode==='bike'?'active':''}" data-ride="bike"><span><strong>Royal Enfield Classic</strong><small>350 CC · ROADSTER · 27 BHP</small></span><b>OWNED</b></button><button class="vehicle-option ${mode==='car'?'active':''}" data-ride="car"><span><strong>Jaipur GT</strong><small>2.0 TURBO · SPORT COUPÉ · 286 BHP</small></span><b>OWNED</b></button></div><p style="font-size:10px;color:#a7b1a2;line-height:1.6;margin:15px 0 0">Press <b style="color:#d9ff5d">E</b> to switch rides while exploring.</p>`;modal.classList.add('open');$('#modalCard .close').onclick=closeModal;$('#modalCard').querySelectorAll('[data-ride]').forEach(b=>b.onclick=()=>{switchVehicle(b.dataset.ride);closeModal()});}
function openSettings(){const modal=$('#modal');$('#modalCard').innerHTML=`<div class="modal-title">Ride settings <button class="close">×</button></div><div class="settings-row"><span>Graphics quality</span><button id="quality">HIGH</button></div><div class="settings-row"><span>Engine audio</span><button id="audioToggle">${soundOn?'ON':'OFF'}</button></div><div class="settings-row"><span>Weather</span><button id="weatherToggle">CHANGE</button></div><div class="settings-row" style="border:0"><span>Controls</span><small style="font:9px 'DM Mono',monospace;color:#a5b19e">WASD · SHIFT NITRO · C CAM</small></div>`;modal.classList.add('open');$('#modalCard .close').onclick=closeModal;let quality=0;$('#quality').onclick=e=>{quality=(quality+1)%3;let labels=['HIGH','MEDIUM','LOW'];e.currentTarget.textContent=labels[quality];renderer.setPixelRatio(Math.min(devicePixelRatio,quality===0?1.65:quality===1?1.2:.85));sun.castShadow=quality===0;toast(labels[quality]+' GRAPHICS')};$('#audioToggle').onclick=e=>{soundOn=!soundOn;e.currentTarget.textContent=soundOn?'ON':'OFF';if(soundOn&&!engineCtx)initAudio();if(engineGain)engineGain.gain.setTargetAtTime(soundOn?.035:0,engineCtx.currentTime,.1)};$('#weatherToggle').onclick=cycleWeather;}
$('#settingsBtn').onclick=openSettings;function closeModal(){$('#modal').classList.remove('open')}$('#modal').onclick=e=>{if(e.target.id==='modal')closeModal()};
let engineCtx=null,engineOsc=null,engineOsc2=null,engineGain=null;
function initAudio(){try{engineCtx=new (window.AudioContext||window.webkitAudioContext)();engineOsc=engineCtx.createOscillator();engineOsc.type='sawtooth';engineOsc.frequency.value=55;engineOsc2=engineCtx.createOscillator();engineOsc2.type='triangle';engineOsc2.frequency.value=57;let filter=engineCtx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=230;engineGain=engineCtx.createGain();engineGain.gain.value=.025;engineOsc.connect(filter);engineOsc2.connect(filter);filter.connect(engineGain);engineGain.connect(engineCtx.destination);engineOsc.start();engineOsc2.start();}catch{}}
function horn(){if(!soundOn)return;if(!engineCtx)initAudio();if(!engineCtx)return;const o=engineCtx.createOscillator(),g=engineCtx.createGain();o.type='square';o.frequency.value=mode==='bike'?390:260;g.gain.value=.035;o.connect(g);g.connect(engineCtx.destination);o.start();g.gain.exponentialRampToValueAtTime(.001,engineCtx.currentTime+.35);o.stop(engineCtx.currentTime+.36);toast('HONK! · EXCUSE ME');}
// Floating delivery marker on the ring road; city streets remain fully traversable
const marker=new THREE.Group();marker.position.set(228,0,-228);world.add(marker);const markerRing=new THREE.Mesh(new THREE.TorusGeometry(3.2,.22,8,36),new THREE.MeshBasicMaterial({color:0xd9ff5d}));markerRing.position.y=4.4;marker.add(markerRing);const markerBeam=new THREE.Mesh(new THREE.CylinderGeometry(.12,.65,8,12,1,true),new THREE.MeshBasicMaterial({color:0xd9ff5d,transparent:true,opacity:.14,side:THREE.DoubleSide}));markerBeam.position.y=4;marker.add(markerBeam);const markerBall=new THREE.Mesh(new THREE.SphereGeometry(.48,14,10),new THREE.MeshStandardMaterial({color:0xf1ffd1,emissive:0xd9ff5d,emissiveIntensity:2,roughness:.3}));markerBall.position.y=4.4;marker.add(markerBall);
function updateMap(){const c=$('#map'),ctx=c.getContext('2d'),w=c.width,h=c.height,scale=.19;ctx.clearRect(0,0,w,h);ctx.fillStyle='#798766';ctx.fillRect(0,0,w,h);ctx.save();ctx.translate(w/2-pos.x*scale,h/2-pos.z*scale);ctx.strokeStyle='#c4baa0';ctx.lineWidth=3.3;for(let n=-6;n<=6;n++){ctx.beginPath();ctx.moveTo(n*76*scale,-h);ctx.lineTo(n*76*scale,h);ctx.stroke();ctx.beginPath();ctx.moveTo(-w,n*76*scale);ctx.lineTo(w,n*76*scale);ctx.stroke();}ctx.fillStyle='#bb785e';for(let x=-5;x<5;x++)for(let z=-5;z<5;z++){ctx.fillRect((x+.5)*76*scale-3,(z+.5)*76*scale-3,6,6)}ctx.fillStyle='#d9ff5d';ctx.beginPath();ctx.arc(228*scale,-228*scale,5,0,Math.PI*2);ctx.fill();ctx.restore();ctx.save();ctx.translate(w/2,h/2);ctx.rotate(-yaw);ctx.fillStyle='#f2ffdc';ctx.beginPath();ctx.moveTo(0,-8);ctx.lineTo(5,6);ctx.lineTo(0,3);ctx.lineTo(-5,6);ctx.closePath();ctx.fill();ctx.restore();}
let last=performance.now(),saveClock=0,uiClock=0;
function update(dt,now){elapsed+=dt;dayClock=(dayClock+dt*.0025)%24;let hour=Math.floor(dayClock),minute=Math.floor((dayClock-hour)*60);$('#timeLabel').textContent=`${String(hour).padStart(2,'0')}:${String(minute).padStart(2,'0')} · ${hour>=18||hour<6?'CITY LIGHTS':'GOLDEN HOUR'}`;
 const night=hour>=19||hour<5;sun.intensity=night?.42:Math.max(.65,3.15-Math.max(0,hour-17)*.55);hemi.intensity=night?.55:weather===1?1.3:2.1;sun.color.set(night?'#b6c9e8':'#ffdda6');scene.background.set(night?'#29394a':weather===1?'#78878b':weather===2?'#c7ae85':'#b4c5bd');scene.fog.color.set(night?'#344354':weather===1?'#87949a':weather===2?'#c8b28c':'#bdc7b9');
 const accel=input.accelerate||held.has('ArrowUp')||held.has('KeyW'),brake=input.brake||held.has('ArrowDown')||held.has('KeyS'),left=input.left||held.has('ArrowLeft')||held.has('KeyA'),right=input.right||held.has('ArrowRight')||held.has('KeyD'),nitro=input.nitro||held.has('ShiftLeft')||held.has('ShiftRight');
 let max=active.speedMax*(nitro?1.35:1);if(accel)speed=Math.min(max,speed+active.accel*dt*(nitro?1.45:1));else if(brake){if(speed>.7)speed=Math.max(0,speed-(mode==='bike'?27:20)*dt);else speed=Math.max(-5,speed-5*dt);}else speed*=Math.max(0,1-dt*(Math.abs(speed)>.2?.33:2));
 let turn=(left?1:0)-(right?1:0);let steerTarget=turn;steer+=(steerTarget-steer)*Math.min(1,dt*7);if(Math.abs(speed)>.15)yaw-=steer*dt*(.18+Math.min(Math.abs(speed)/active.speedMax,.9)*.92)*Math.sign(speed);
 const nx=pos.x-Math.sin(yaw)*speed*dt,nz=pos.z-Math.cos(yaw)*speed*dt;let blocked=false;for(const b of buildingBounds){if(Math.abs(nx-b.x)<b.w/2+1.25&&Math.abs(nz-b.z)<b.d/2+1.25){blocked=true;break;}}
 if(Math.abs(nx)>440||Math.abs(nz)>440)blocked=true;if(blocked){speed*=-.14;toast('ROAD ENDS · TURN BACK');}else{pos.x=nx;pos.z=nz;dist+=Math.abs(speed*dt);}
 active.root.position.set(pos.x,0,pos.z);active.root.rotation.y=yaw;active.lean.rotation.z=mode==='bike'?-steer*Math.min(Math.abs(speed)/11,1)*.32:0;active.lean.rotation.x=accel ? -.025 : brake ? .035 : 0;active.wheels.forEach(w=>w.rotation.x-=speed*dt/0.5);
 // soft suspension bob at road speed, traffic stays on its procedural routes
 active.root.position.y=Math.sin(elapsed*11)*Math.min(Math.abs(speed)*.001, .025);
 for(const t of traffic){t.phase+=dt*t.speed;let p=((t.phase+350)%700)-350;if(t.axis===0){t.g.position.x=p;t.g.position.z=t.originZ}else{t.g.position.z=p;t.g.position.x=t.originX;}t.g.position.y=.05+Math.sin(elapsed*2+t.phase)*.015;}
 marker.rotation.y=elapsed*.55;markerRing.rotation.z=elapsed*.45;markerBall.position.y=4.4+Math.sin(elapsed*2)*.35;
 if(weather===1){const a=rainGeo.attributes.position.array;for(let i=0;i<dropsCount;i++){a[i*3]+=pos.x?0:0;a[i*3+1]-=dt*24;if(a[i*3+1]<0){a[i*3+1]=30; a[i*3]=(Math.random()-.5)*95;a[i*3+2]=(Math.random()-.5)*95;} }rain.position.set(pos.x,0,pos.z);rainGeo.attributes.position.needsUpdate=true;}
 let follow,look;if(camMode===2){const f=new THREE.Vector3(-Math.sin(yaw),1,-Math.cos(yaw));follow=pos.clone().add(new THREE.Vector3(0,1.65,0)).addScaledVector(f,1.9);look=follow.clone().addScaledVector(f,-16);camera.fov=70;}else{let back=camMode===1?11:8,height=camMode===1?6.7:4.5;follow=new THREE.Vector3(pos.x+Math.sin(yaw)*back,height,pos.z+Math.cos(yaw)*back);look=new THREE.Vector3(pos.x-Math.sin(yaw)*3,1.25,pos.z-Math.cos(yaw)*3);camera.fov=camMode===1?63:56;}
 camera.position.lerp(follow,1-Math.pow(.001,dt));const target=new THREE.Vector3();camera.getWorldDirection(target);const aim=new THREE.Vector3().subVectors(look,camera.position);const desired=new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().lookAt(camera.position,look,new THREE.Vector3(0,1,0)));camera.quaternion.slerp(desired,1-Math.pow(.0008,dt));camera.updateProjectionMatrix();
 if(engineCtx&&engineGain){let rev=75+Math.abs(speed)*6;engineOsc.frequency.setTargetAtTime(rev,engineCtx.currentTime,.08);engineOsc2.frequency.setTargetAtTime(rev*1.045,engineCtx.currentTime,.08);engineGain.gain.setTargetAtTime(soundOn?(accel?.045:.02):0,engineCtx.currentTime,.12);}
 $('#speed').textContent=String(Math.round(Math.abs(speed)*3.6)).padStart(2,'0');$('#gear').textContent=speed<.5?'N':speed<12?'1':speed<22?'2':speed<34?'3':'4';$('#rpmBar').style.width=`${Math.min(100,18+Math.abs(speed)/active.speedMax*78+(accel?8:0))}%`;
 if(started&&dist>=1200){dist-=1200;money+=350;localStorage.setItem('icr-money',money);toast('SUNSET RUN COMPLETE · +₹350');$('#missionText').textContent='Sunset run complete · +₹350';}$('#money').textContent=moneyText();
 const block=Math.round(pos.x/76),blockZ=Math.round(pos.z/76);let region=Math.abs(pos.x)>280||Math.abs(pos.z)>280?'Amber outskirts':Math.abs(block)<2&&Math.abs(blockZ)<2?'Hawa Mahal district':Math.abs(block)<4?'Pink City · Jaipur':'Old City · Jaipur';$('#locationLabel').textContent=region;
 if(started){$('#missionText').textContent=`Ride ${Math.max(0,1.2-dist/1000).toFixed(1)} km · +₹350`;}
 if(now-uiClock>180){updateMap();uiClock=now;}if(now-saveClock>7000){localStorage.setItem('icr-save',JSON.stringify({x:pos.x,z:pos.z,yaw,dist}));localStorage.setItem('icr-money',money);saveClock=now;}
}
function frame(now){requestAnimationFrame(frame);const dt=Math.min((now-last)/1000,.045);last=now;update(dt,now);renderer.render(scene,camera);}
requestAnimationFrame(frame);
window.addEventListener('resize',()=>{camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,1.65));renderer.setSize(innerWidth,innerHeight);});
window.addEventListener('beforeunload',()=>{localStorage.setItem('icr-save',JSON.stringify({x:pos.x,z:pos.z,yaw,dist}));localStorage.setItem('icr-money',money);});
// Sound-safe gesture entry and controls for switching, horn, and weather
window.addEventListener('pointerdown',()=>{if(engineCtx?.state==='suspended')engineCtx.resume();},{once:true});
