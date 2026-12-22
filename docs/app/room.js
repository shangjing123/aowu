import {oakApartment} from './oak.js?v=22';
import {createRoomFeed} from './room-feed.js?v=21';
import {petCamera,interior} from './pet-view.js?v=22';
import {createCorgi} from './corgi.js?v=16';
import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {mergeGeometries} from './vendor/utils/BufferGeometryUtils.js';
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const ROOM_THEMES={
 oak:{name:'橡木晴居',subtitle:'落地纱帘 · 原木与亚麻',scene:'Oak',wall:'#f6ebdb',sofa:'#a9c69a',rug:'#e4deb8',accent:'#c88040',sky:'#ddd0bb'},
 peach:{name:'奶油暖居',subtitle:'暮色窗景 · 软糯织物',scene:'Loft',wall:'#d4c3ae',sofa:'#c9bda6',rug:'#b9b4a0',accent:'#dfb98e',sky:'#73808c'},
 mint:{name:'森系书房',subtitle:'落地书架 · 绿意窗台',scene:'Garden',wall:'#c4cabb',sofa:'#a4ad91',rug:'#d4cbb7',accent:'#d6b681',sky:'#a9b9aa'},
 lavender:{name:'炉边晚安',subtitle:'暖炉光影 · 胡桃木藏书',scene:'Terrace',wall:'#b5a798',sofa:'#bc967d',rug:'#c5b6a3',accent:'#d8b16a',sky:'#79828e'},
 coast:{name:'日光慢居',subtitle:'拱窗木格 · 圆桌与亚麻',scene:'Coast',wall:'#e2d3bc',sofa:'#cbb69f',rug:'#b9b799',accent:'#cf9d69',sky:'#c9d4c2'}
};
const LAYOUTS={
 oak:{obstacles:[[-4.71,-.28,-3.72,-1.72],[-3.71,-1.59,-.61,1.0],[.71,4.97,-3.99,-3.03],[-.05,.72,-3.59,-2.73],[2.18,4.11,.14,1.12],[2.02,4.1,2.05,3.75],[4.16,4.95,-2.48,2.2],[.76,1.64,2.76,3.72]],sofa:[-2.48,-1.21],seat:[-2.48,.78,-2.21],feed:[2.7,1.55],bed:[1.56,2.84],bedSeat:[3.05,.43,2.90],play:[1.48,1.67]},
 peach:{obstacles:[[-4.48,-.62,-3.18,-1.27],[-3.65,-1.72,-.47,.85],[.87,4.7,-3.8,-2.45],[2.13,4.2,.09,1.12],[2.12,3.96,2.08,3.72],[-4.65,-3.55,2,3.25],[3.7,4.65,-2.3,-1.2]],sofa:[-2.55,-.8],seat:[-2.55,.84,-1.82],feed:[2.7,1.55],bed:[1.7,2.9],bedSeat:[3.05,.43,2.9],play:[1.42,1.93]},
 mint:{obstacles:[[-4.3,-.8,-3.4,-2], [1.65,3.95,-3.35,-1.85],[-4.65,-3.55,.3,3.4],[3.55,4.65,2.1,3.4],[1.55,3.5,.35,1.42],[-3.4,-1.6,1.75,3.45]],sofa:[-2.6,-1.5],seat:[-2.6,.84,-2.6],feed:[2.15,1.85],bed:[-1.2,2.55],bedSeat:[-2.5,.43,2.6],play:[.8,2]},
 lavender:{obstacles:[[.65,4,-3.25,-1.85],[-3.95,-1.05,-3.8,-2.55],[-3.8,-1.8,-.35,.72],[2.2,4,1.85,3.55],[-4.9,-3.7,-2,-1.05],[2.13,4.2,.09,1.12]],sofa:[2.3,-1.25],seat:[2.3,.84,-2.02],feed:[2.7,1.55],bed:[1.7,2.7],bedSeat:[3.1,.43,2.7],play:[.3,2]},
 coast:{obstacles:[[-4.25,-.85,-3.3,-1.85],[3.65,4.55,-3.2,-2.25],[-4.65,-3.65,2.2,3.3],[1.75,3.7,-.35,.72],[1.9,3.7,1.95,3.6]],sofa:[-2.55,-1.25],seat:[-2.55,.84,-2.45],feed:[2.35,1.15],bed:[1.4,2.8],bedSeat:[2.8,.43,2.8],play:[-.3,2]}
};
LAYOUTS.mint={...LAYOUTS.peach,obstacles:[...LAYOUTS.peach.obstacles,[ -.4,.7,-3.8,-2.7]]};
LAYOUTS.coast={...LAYOUTS.peach};
export async function createRoom(container,onPet,options={}){
 const scene=new THREE.Scene();
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:'high-performance'});
 renderer.setClearColor(0x000000,0);renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(container.clientWidth,container.clientHeight);
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFShadowMap;renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.0;
 renderer.domElement.setAttribute('aria-label','宠物小屋：单指转动，双指缩放，点地面走动');
 const camera=new THREE.PerspectiveCamera(37,(container.clientWidth||390)/(container.clientHeight||490),.1,90);
 const ambient=new THREE.HemisphereLight(0xfff4e4,0x9e9bae,1.8);scene.add(ambient);
 const sun=new THREE.DirectionalLight(0xffe5bd,3.2);sun.position.set(-3,9,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-8,right:8,top:8,bottom:-8,near:.5,far:25});sun.shadow.normalBias=.025;sun.shadow.bias=-.00015;sun.shadow.radius=3;scene.add(sun);
 const fill=new THREE.DirectionalLight(0xe3e8ff,1.1);fill.position.set(7,4,-2);scene.add(fill);
 const rim=new THREE.PointLight(0xffcf87,10,7,2);rim.position.set(4,2,-1.8);scene.add(rim);
 const [gltf,pet,oak]=await Promise.all([
  new GLTFLoader().loadAsync(new URL('./assets/pet-loft.glb?v=7',import.meta.url).href),
  createCorgi(),oakApartment().catch(err=>{console.warn('Oak apartment unavailable',err);return null})
 ]);
 const root=gltf.scene;root.updateMatrixWorld(true);const dog=pet.group;
 // Material-level batching keeps the Blender asset light enough for a mobile GPU.
 const environments=new Map();
 for(const name of ['Loft','Garden','Terrace','Coast']){
  const source=root.getObjectByName(name);if(!source)continue;const buckets=new Map();
  source.traverse(o=>{const label=o.name.replaceAll('_',' ');if(!o.isMesh||['Gallery frame','Art paper','Abstract sun'].some(n=>label.startsWith(n))||label.startsWith('Artwork landscape')||label.startsWith('Ball stripe')||(name==='Loft'&&['Cloud','Distant hill','Sun'].some(n=>label.startsWith(n))))return;let p=o,action='',decor='';while(p&&p!==source){if(p.name==='GardenDecor')decor='mint';if(p.name==='DreamDecor')decor='lavender';if(p.name.startsWith('FurnitureSofa'))action='rest';if(p.name.startsWith('FurnitureBowl'))action='feed';if(p.name.startsWith('PlayBall'))action='play';if(p.name.startsWith('PetBed'))action='bed';p=p.parent;}const key=o.material.uuid+action+decor;const g=o.geometry.clone().applyMatrix4(o.matrixWorld);if(!g.attributes.uv)g.setAttribute('uv',new THREE.BufferAttribute(new Float32Array(g.attributes.position.count*2),2));if(!buckets.has(key))buckets.set(key,{geometries:[],material:o.material,action,decor});buckets.get(key).geometries.push(g);});
  const group=new THREE.Group();scene.add(group);environments.set(name,group);
  for(const b of buckets.values()){const g=mergeGeometries(b.geometries);if(!g)continue;const m=new THREE.Mesh(g,b.material);if(name==='Terrace'&&b.action==='feed')m.position.set(5.95,0,.45);if(b.material.name==='blush'){m.position.z=-.45;m.position.y=.06;}m.userData.action=b.action;m.userData.decor=b.decor;m.castShadow=b.material.name!=='glass';m.receiveShadow=true;group.add(m);b.geometries.forEach(g=>g.dispose());}
 }

 // A real wall card with a matching accessible, finger-sized DOM hotspot.
 const boardCanvas=document.createElement('canvas');boardCanvas.width=1024;boardCanvas.height=1120;const bc=boardCanvas.getContext('2d'),boardTexture=new THREE.CanvasTexture(boardCanvas);bc.scale(2,2);boardTexture.colorSpace=THREE.SRGBColorSpace;boardTexture.anisotropy=Math.min(16,renderer.capabilities.getMaxAnisotropy());
 const healthBoard=new THREE.Mesh(new THREE.PlaneGeometry(2.45,2.45),new THREE.MeshBasicMaterial({map:boardTexture,side:THREE.DoubleSide,toneMapped:false}));healthBoard.position.set(-4.72,2.2,.2);healthBoard.rotation.y=Math.PI/2;scene.add(healthBoard);
 const shineMaterial=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{sweep:{value:-1}},vertexShader:'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 vUv;uniform float sweep;void main(){float d=abs(vUv.x+vUv.y*.5-sweep);float soft=(1.-smoothstep(0.,.26,d))*.48;float edge=(1.-smoothstep(.015,.065,d))*.48;gl_FragColor=vec4(1.,.98,.92,min(.92,soft+edge));}'});const healthShine=new THREE.Mesh(new THREE.PlaneGeometry(2.45,2.45),shineMaterial);healthShine.position.z=.012;healthBoard.add(healthShine);const reduceBoardMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const healthHalo=new THREE.Mesh(new THREE.RingGeometry(.62,.66,64),new THREE.MeshBasicMaterial({color:0xa8c8a1,transparent:true,opacity:.5,side:THREE.DoubleSide,depthWrite:false}));healthHalo.rotation.x=-Math.PI/2;healthHalo.visible=false;scene.add(healthHalo);let careState='unknown';
 function updateCare(value,energy=null){const key=value+':'+energy;if(boardTexture.userData.key===key)return;careState=value;const col={unknown:'#82908b',well:'#648568',watch:'#b67b35',treatment:'#ba7066'}[value]||'#82908b';bc.fillStyle='#d9dbd7';bc.fillRect(0,0,512,560);bc.fillStyle='#fffefb';bc.fillRect(9,9,494,542);bc.textAlign='center';bc.fillStyle='#35413e';bc.font='600 72px sans-serif';bc.fillText('健康档案',256,110);bc.save();bc.translate(256,270);const heartFill=bc.createLinearGradient(-100,-100,110,120);heartFill.addColorStop(0,'#ffe0dc');heartFill.addColorStop(.6,'#edb4bd');heartFill.addColorStop(1,'#d98f9e');bc.fillStyle=heartFill;bc.beginPath();bc.moveTo(0,115);bc.bezierCurveTo(-35,87,-155,7,-155,-63);bc.bezierCurveTo(-155,-151,-42,-160,0,-75);bc.bezierCurveTo(42,-160,155,-151,155,-63);bc.bezierCurveTo(155,7,35,87,0,115);bc.fill();bc.strokeStyle='#fff8ef';bc.lineWidth=12;bc.lineCap='round';bc.beginPath();bc.moveTo(-117,-58);bc.bezierCurveTo(-119,-92,-86,-110,-63,-96);bc.stroke();bc.restore();bc.fillStyle=col;bc.font='600 58px sans-serif';bc.fillText({unknown:'待记录',well:'状态佳',watch:'需关注',treatment:'疗程中'}[value]||'待记录',256,472);const count=energy===null?0:clamp(Number(energy)||0,0,5);for(let i=0;i<5;i++){bc.fillStyle=i<count?col:'#e5e8e2';bc.fillRect(65+i*79,511,65,17);}boardTexture.needsUpdate=true;boardTexture.userData.key=key;container.dataset.healthState=value;container.dataset.healthEnergy=energy??'';healthHalo.material.color.set(col);healthHalo.visible=value==='watch'||value==='treatment';}
 updateCare('unknown');
 // Soft contact shadows anchor rounded furniture to the floor.
 const aoCanvas=document.createElement('canvas');aoCanvas.width=aoCanvas.height=512;const ac=aoCanvas.getContext('2d'),ag=ac.createRadialGradient(256,256,25,256,256,245);ag.addColorStop(0,'rgba(38,23,22,.35)');ag.addColorStop(.5,'rgba(38,23,22,.16)');ag.addColorStop(1,'rgba(38,23,22,0)');ac.fillStyle=ag;ac.fillRect(0,0,512,512);const aoTexture=new THREE.CanvasTexture(aoCanvas);
 for(const [x,z,w,h]of [[-2.55,-2.3,4.4,2.8],[2.8,-3.1,4.5,1.7],[3.1,2.9,2.2,2.2],[-2.7,.2,2.1,1.6]]){const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({map:aoTexture,transparent:true,depthWrite:false}));m.rotation.x=-Math.PI/2;m.position.set(x,.043,z);environments.get('Loft').add(m);}

 let room=environments.get('Loft');
 scene.add(dog);dog.position.set(0,0,1.15);dog.rotation.y=.3;dog.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=true;}});
 const materials=new Map();scene.traverse(o=>{if(o.isMesh)materials.set(o.material.name,o.material)});
 // A softly lit dusk window, built locally without generated image assets.
 const dusk=document.createElement('canvas');dusk.width=512;dusk.height=256;const dc=dusk.getContext('2d'),dg=dc.createLinearGradient(0,0,0,256);dg.addColorStop(0,'#344764');dg.addColorStop(1,'#ba8c98');dc.fillStyle=dg;dc.fillRect(0,0,512,256);for(let i=0;i<18;i++){const x=(i*127)%512,y=(i*67)%220,r=2+i%4,g=dc.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,'#ffe4b8aa');g.addColorStop(1,'#ffe4b800');dc.fillStyle=g;dc.fillRect(x-r*4,y-r*4,r*8,r*8);}const duskTexture=new THREE.CanvasTexture(dusk);duskTexture.colorSpace=THREE.SRGBColorSpace;const skyMat=materials.get('sky');if(skyMat){skyMat.map=duskTexture;skyMat.emissive.set('#a7b4d9');skyMat.emissiveMap=duskTexture;skyMat.emissiveIntensity=.35;}
 const warmWindow=new THREE.PointLight(0xffbd77,9,6,2);warmWindow.position.set(-1.9,2.5,-2.7);environments.get('Loft').add(warmWindow);
 // A soft pool of contact shadow grounds the whole house. The window and lamps
 // share the same day/night clock, also when picking another furniture layout.
 const baseShade=new THREE.Mesh(new THREE.PlaneGeometry(15.8,12.8),new THREE.MeshBasicMaterial({map:aoTexture,transparent:true,opacity:.92,depthWrite:false,toneMapped:false}));
 baseShade.rotation.x=-Math.PI/2;baseShade.position.set(0,-.52,.25);scene.add(baseShade);
 const skyCanvas=document.createElement('canvas');skyCanvas.width=512;skyCanvas.height=256;
 const sc=skyCanvas.getContext('2d'),skyGradient=sc.createLinearGradient(0,0,0,256);
 skyGradient.addColorStop(0,'#92cbe2');skyGradient.addColorStop(.76,'#ffefcc');skyGradient.addColorStop(1,'#b5c69e');sc.fillStyle=skyGradient;sc.fillRect(0,0,512,256);
 const noonTexture=new THREE.CanvasTexture(skyCanvas);noonTexture.colorSpace=THREE.SRGBColorSpace;
 const windowMats=[...materials].filter(([name])=>/^(windowDay|sky)$/.test(name)).map(([,mat])=>mat);
 const lamplight=new THREE.PointLight(0xffb36d,0,6,2);scene.add(lamplight);
 const glowMat=materials.get('glow');
 let night=false;
 function lightMode(value){
  night=value==='night';container.dataset.lighting=night?'night':'day';
  const fire=theme==='lavender';oak?.lighting(night);
  sun.intensity=night?.48:fire?1.85:2.38;sun.color.set(night?0xb3c1ff:0xffebd0);
  ambient.intensity=night?.88:1.65;ambient.color.set(night?0xabb5ef:0xfff5e7);
  fill.intensity=night?.48:.92;fill.color.set(night?0x9eacff:0xe7edf8);
  rim.intensity=night?25:fire?14:5;warmWindow.intensity=night?14:4;
  lamplight.position.set(fire?-2.3:-3.2,1.85,fire?-2.7:.3);lamplight.intensity=night?19:fire?6:1;
  if(glowMat?.emissive){glowMat.emissive.set(0xffb770);glowMat.emissiveIntensity=night?1.7:.35;}
  for(const mat of windowMats){mat.map=mat.emissiveMap=night?duskTexture:noonTexture;mat.color.set(0xffffff);mat.emissive.set(night?0x97a9e8:0xfff8f0);mat.emissiveIntensity=night?.46:.66;mat.needsUpdate=true;}
 }
 // Fine fabric grain on cushions and rug, no external texture request.
 const grain=document.createElement('canvas');grain.width=grain.height=128;const gc=grain.getContext('2d');const pixels=gc.createImageData(128,128);for(let i=0;i<pixels.data.length;i+=4){let c=150+Math.random()*90;pixels.data[i]=pixels.data[i+1]=pixels.data[i+2]=c;pixels.data[i+3]=255;}gc.putImageData(pixels,0,0);const texture=new THREE.CanvasTexture(grain);texture.wrapS=texture.wrapT=THREE.RepeatWrapping;texture.repeat.set(8,8);for(const name of ['sofa','sofaDark','rug','rugEdge','pillow']){const m=materials.get(name);if(m){m.bumpMap=texture;m.bumpScale=.013;m.roughness=.92;}}
 // Subtle grain gives wood and fabric a tactile surface without external texture downloads.
 const oakGrain=document.createElement('canvas');oakGrain.width=oakGrain.height=256;const oc=oakGrain.getContext('2d');oc.fillStyle='#eee3ce';oc.fillRect(0,0,256,256);for(let i=0;i<360;i++){const x=Math.random()*256;oc.strokeStyle='rgba(95,66,34,'+(Math.random()*.14+.02)+')';oc.lineWidth=Math.random()*1.3+.2;oc.beginPath();for(let y=0;y<=256;y+=8)oc.lineTo(x+Math.sin(y*.025+i)*2,y);oc.stroke();}const oakTexture=new THREE.CanvasTexture(oakGrain);oakTexture.wrapS=oakTexture.wrapT=THREE.RepeatWrapping;oakTexture.repeat.set(2,1);oakTexture.colorSpace=THREE.SRGBColorSpace;for(const [name,m] of materials)if(/^floor|wood/.test(name)){m.map=oakTexture;m.bumpMap=oakTexture;m.bumpScale=.015;m.roughness=.8;}
 for(const name of ['rug','rugEdge']){const m=materials.get(name);if(m){m.bumpMap=texture;m.bumpScale=.04;m.roughness=1;}}
 const originalFloors=[...materials].filter(([name])=>/^floor[0-4]$/.test(name)).map(([name,m])=>({name,m,color:m.color.clone(),map:m.map}));let floorTint=null;
 function setFloorColor(hex){floorTint=/^#[0-9a-f]{6}$/i.test(hex||'')?hex.toLowerCase():null;for(const {m,color,map}of originalFloors){m.color.copy(floorTint?new THREE.Color(floorTint):color);m.map=floorTint?null:map;m.needsUpdate=true;}container.dataset.floorColor=floorTint||'';}
 function previewFloorColor(hex){const snapshots=[...materials.values()].map(m=>({m,color:m.color.clone(),map:m.map})),vis=[...environments].map(([n,g])=>[g,g.visible]),oldTint=floorTint,oldBoard=healthBoard.position.clone();environments.forEach((g,n)=>g.visible=n==='Loft');healthBoard.position.set(-4.72,2.2,.2);healthBoard.rotation.y=Math.PI/2;materials.get('wall')?.color.set('#e5d5bf');materials.get('sofa')?.color.set('#b8bda6');materials.get('rug')?.color.set('#cec0a3');setFloorColor(hex);renderer.render(scene,camera);const url=renderer.domElement.toDataURL('image/webp',.8);for(const {m,color,map}of snapshots){m.color.copy(color);m.map=map;m.needsUpdate=true;}for(const [g,v]of vis)g.visible=v;healthBoard.position.copy(oldBoard);floorTint=oldTint;container.dataset.floorColor=oldTint||'';renderer.render(scene,camera);return url;}
 const wallArt=new THREE.Mesh(new THREE.PlaneGeometry(1.03,1.13),new THREE.MeshBasicMaterial({color:0xffffff}));wallArt.position.set(-4.72,2.3,-2.4);wallArt.rotation.y=Math.PI/2;wallArt.visible=false;scene.add(wallArt);let artURL=null;function setArt(url){if(url===artURL)return;artURL=url;if(!url){wallArt.visible=false;wallArt.material.map?.dispose();wallArt.material.map=null;return;}new THREE.TextureLoader().load(url,t=>{if(url!==artURL){t.dispose();return;}wallArt.material.map?.dispose();t.colorSpace=THREE.SRGBColorSpace;wallArt.material.map=t;wallArt.material.needsUpdate=true;wallArt.visible=theme==='peach';});}
 const ground=new THREE.Mesh(new THREE.PlaneGeometry(100,100),new THREE.MeshBasicMaterial({color:0x342a2b,toneMapped:false}));ground.rotation.x=-Math.PI/2;ground.position.y=-.49;ground.receiveShadow=true;ground.visible=false;scene.add(ground);
 const marker=new THREE.Mesh(new THREE.RingGeometry(.19,.23,40),new THREE.MeshBasicMaterial({color:0xfff7d8,transparent:true,opacity:.9,side:THREE.DoubleSide,depthWrite:false}));marker.rotation.x=-Math.PI/2;marker.position.y=.105;marker.visible=false;scene.add(marker);

 let visible=true,disposed=false,raf,last=0,state='idle',stateAt=0,elapsed=0,nextIdle=12,path=[],intent='',targetAngle=.48,angle=.48,targetElevation=.535,elevation=.535,distance=17,targetDistance=17,follow=false,gyroX=0,gyroY=0,gyroBase=null,joy={x:0,y:0},lastStatus='',food=100,step=0,jumpFrom=null,theme='peach';
 const ball=new THREE.Group(),ballMesh=new THREE.Mesh(new THREE.SphereGeometry(.23,24,16),new THREE.MeshStandardMaterial({color:0xffd05a,roughness:.48}));ballMesh.castShadow=true;ball.add(ballMesh);
 const seam=new THREE.Mesh(new THREE.TorusGeometry(.231,.015,6,40),new THREE.MeshStandardMaterial({color:0xfff7da}));ball.add(seam);const seam2=seam.clone();seam2.rotation.y=Math.PI/2;ball.add(seam2);scene.add(ball);
 const crumbs=Array.from({length:6},()=>{const m=new THREE.Mesh(new THREE.SphereGeometry(.07,8,6),new THREE.MeshStandardMaterial({color:0x9c602c}));m.visible=false;scene.add(m);return m});
 const touch=document.createElement('div');touch.className='pet-touch';touch.hidden=true;touch.setAttribute('aria-hidden','true');touch.innerHTML='<span class="heart">♥</span><span class="hand">🖐️</span>';
 const eating=document.createElement('div');eating.className='pet-eating';eating.hidden=true;eating.innerHTML='咔嚓咔嚓 · 吃饭中<i></i>';
 let petUntil=0,ballAt=-100,ballCaught=false,ballFrom=new THREE.Vector3(),ballTo=new THREE.Vector3();
 const focus=new THREE.Vector3(0,1.0,0),cameraFocus=focus.clone(),keys=new Set();
 const eyes=petCamera(camera,container,dog),enclosure=interior(scene,materials);
 let inside=false,autoTask=null,routeIndex=0,nextTrip=0,manualUntil=0;
 let walkMeters=0,movingSeconds=0,mealStart=0,lastMeal=-Infinity;
 // Walk successive legs without stopping at each waypoint. Look ahead into
 // the turn rather than following the pathfinder's individual grid cells.
 const autoRoute=[
  {x:-1.25,z:1.60,look:[-3.15,-.34]},
  {x:-1.06,z:.04,look:[-1.4,-2.3]},
  {x:-.16,z:-1.46,look:[.32,-3.1]},
  {x:1.42,z:-1.24,look:[3.85,-1.79]},
  {x:1.38,z:.52,look:[2.32,2.9]},
  {x:.64,z:2.46,look:[-.7,3.8]},
  {x:-.75,z:2.94,look:[-3.3,3.28]},
  {x:-2.92,z:1.58,look:[-4.3,-.1]},
  {x:-1.29,z:1.32,look:[-.5,-2.8]},
  {x:.08,z:.44,look:[1.55,-2.8]},
  {x:1.28,z:.66,look:[3.8,-.4]},
  {feed:true},
  {x:1.26,z:.06,look:[.17,-2.8]},
  {x:-.16,z:-1.28,look:[-2.8,-2.65]},
  {x:-1.04,z:.56,look:[-2.5,1.64]},
  {x:.66,z:3.12,look:[1.88,3.6],nap:true}
 ];
 if(oak){
  const bowl=environments.get('Loft').children.find(m=>m.material?.name==='kibble');
  if(bowl){
   const foodMesh=bowl.clone();foodMesh.geometry=bowl.geometry.clone();
   foodMesh.position.y-=.080;foodMesh.userData.action='feed';
   oak.group.add(foodMesh);
  }
  environments.set('Oak',oak.group);scene.add(oak.group);
 }
 function useShell(){
  enclosure.visible=inside&&theme!=='oak';
  oak?.inside(inside);
 }
 const pellets=[];
 for(const env of environments.values())for(const mesh of env.children){
  if(mesh.material?.name!=='kibble')continue;
  const g=mesh.geometry;pellets.push([g,g.index?.count||g.attributes.position.count]);
 }
 function fillBowl(portion){
  for(const [g,n] of pellets)g.setDrawRange(0,Math.floor(n/30)*Math.round(portion*30));
 }
 function releaseCamera(delay=1.4){
  manualUntil=elapsed+delay;
  if(autoTask){
   if(state==='walk'){path=[];intent='';state='idle';container.dataset.state=state;marker.visible=false;notifyMotion()}
   autoTask=null;
  }
  nextTrip=manualUntil;
 }
 // 同样是走路，走向饭碗、沙发和追球时，小宝想说的话不同。
 function notifyMotion(finished=false,cue=''){
  options.onMotion?.({state,finished,cue,steps:Math.floor(walkMeters/.36),moving:movingSeconds});
  walkMeters%=.36;movingSeconds=0;
 }
 function startTrip(){
  let task=autoRoute[routeIndex];
  if(theme==='oak'&&routeIndex===5)task={...task,x:.29,z:2.46};

  const nap=task.nap&&(options.live?.()||theme==='oak');
  const [x,z]=nap?layout.sofa:task.feed?layout.feed:[task.x,task.z];
  if(!go(x,z,nap?'rest':task.feed?'feed':'')){
   nextTrip=elapsed;routeIndex=(routeIndex+1)%autoRoute.length;return;
  }
  autoTask=task;marker.visible=false;
  if(task.feed){fillBowl(1);options.onActivity?.('正走向粮碗',true)}
 }
 function finishTrip(){
  nextTrip=elapsed;
  routeIndex=(routeIndex+1)%autoRoute.length;
  autoTask=null;
 }
 function gaze(){
  if(pointers.size||elapsed<manualUntil)return null;
  if(intent==='rest'||intent==='bed'){
   const [x,,z]=intent==='rest'?layout.seat:layout.bedSeat;
   return {x,z,tilt:.17};
  }
  if(state==='eat'||intent==='feed'){
   const eating=state==='eat',x=layout.feed[0],z=layout.feed[1]-.9;
   const d=Math.hypot(x-dog.position.x,z-dog.position.z);
   return {x,z,eat:eating,tilt:eating?-.325:-Math.atan2(.18,d)};
  }
  if(!autoTask){
   if(elapsed-lastMeal<3.3)return {x:1.55,z:-2.8,tilt:.14};
   return null;
  }
  if(theme==='oak'){
   const target=[[-2.72,-2.19],[-1.7,-2.45],[.53,-3.35],[2.97,-3.29],[4.39,-.45],[2.8,2.78],[-1.6,3.66],[-4.8,2.8],[-3.07,-2.6],[-1,-2.28],[3.2,-2.2]][routeIndex];
   if(target)return {x:target[0],z:target[1],tilt:routeIndex===0?.155:.116};
  }
  const [x,z]=autoTask.look;
  return {x,z,tilt:.115};
 }
 function positionInside(){
  autoTask=null;routeIndex=0;lastMeal=-Infinity;manualUntil=0;nextTrip=elapsed;fillBowl(1);
  dog.position.set(.66,0,3.12);path=[];intent='';state='idle';stateAt=elapsed;
  container.dataset.state=state;marker.visible=false;ballCaught=false;ballAt=-100;
  eyes.reset(theme);
  ball.position.set(theme==='lavender'?1.14:theme==='oak'?1.45:.12,theme==='oak'?.235:.31,theme==='oak'?1.68:1.08);
 }
 let layout=LAYOUTS[options.theme]||LAYOUTS.peach;let hopKind='rest';
 const valid=(x,z,margin=.22)=>x>-4.55&&x<4.55&&z>-3.55&&z<3.6&&!layout.obstacles.some(([a,b,c,d])=>x>a-margin&&x<b+margin&&z>c-margin&&z<d+margin);
 const cell=.29,NX=32,NZ=25,toCell=(x,z)=>[clamp(Math.round((x+4.5)/cell),0,NX-1),clamp(Math.round((z+3.5)/cell),0,NZ-1)],world=(x,z)=>({x:x*cell-4.5,z:z*cell-3.5});
 function findPath(tx,tz){const [sx,sz]=toCell(dog.position.x,dog.position.z),[ex,ez]=toCell(tx,tz),key=(x,z)=>z*NX+x;const start=key(sx,sz),end=key(ex,ez),open=[start],cost=new Map([[start,0]]),prev=new Map();let goal=null;
  for(let iter=0;open.length&&iter<1000;iter++){open.sort((a,b)=>(cost.get(a)+Math.hypot(a%NX-ex,Math.floor(a/NX)-ez))-(cost.get(b)+Math.hypot(b%NX-ex,Math.floor(b/NX)-ez)));const c=open.shift(),x=c%NX,z=Math.floor(c/NX);if(c===end){goal=c;break;}for(const [dx,dz]of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]]){const xx=x+dx,zz=z+dz;if(xx<0||xx>=NX||zz<0||zz>=NZ)continue;const w=world(xx,zz);if(!valid(w.x,w.z))continue;if(dx&&dz){const w1=world(x+dx,z),w2=world(x,z+dz);if(!valid(w1.x,w1.z)||!valid(w2.x,w2.z))continue;}const k=key(xx,zz),n=cost.get(c)+Math.hypot(dx,dz);if(n<(cost.get(k)??Infinity)){prev.set(k,c);cost.set(k,n);if(!open.includes(k))open.push(k);}}}
  if(goal===null)return [];const out=[];while(goal!==start){out.unshift(world(goal%NX,Math.floor(goal/NX)));goal=prev.get(goal);}return out;
 }
 function report(text){if(lastStatus!==text){lastStatus=text;options.onStatus?.(text);container.dataset.state=state;}}
 function setState(s,cue=''){
  const activity=s==='eat'?'到粮碗旁吃饭了':s==='rest'?'跳上沙发，准备小睡':s==='bed'?'回到小窝休息了':s==='happy'&&intent==='play'?'接住了小球':s==='idle'&&state==='walk'?'在小屋里散了会儿步':'';
  const prior=state;state=s;
  if(s==='eat'){mealStart=elapsed;manualUntil=0;fillBowl(1)}
  if(prior!==s||cue)notifyMotion(cue==='full',cue);
  if(activity)options.onActivity?.(activity,!!autoTask);
  if((s==='idle'&&prior==='walk'||s==='rest'||s==='bed')&&autoTask)finishTrip();
  stateAt=elapsed;nextIdle=elapsed+12+Math.random()*8;container.dataset.state=s;}
 function wake(){if(['rest','bed','hop'].includes(state)){const a=(state==='bed'||hopKind==='bed')?layout.bed:layout.sofa;dog.position.set(a[0],0,a[1]);}dog.position.y=0;}
 // Go around furniture, then use a separate short animation to climb onto the sofa.
 function go(x,z,action=''){if(!valid(x,z))return false;wake();const route=findPath(x,z);if(!route.length&&Math.hypot(dog.position.x-x,dog.position.z-z)>.5){report('那里暂时绕不过去，换一块空地试试');return false;}path=route;intent=action;setState('walk',action||'walk');marker.position.set(x,.105,z);marker.visible=true;report(action==='feed'?'先去狗盆看看。':action==='rest'?'沙发上有我的位置。':'出发，去那边！');return true;}
 function command(cmd){
  petUntil=0;ballCaught=false;
  if(['feed','rest','bed','resume'].includes(cmd)){
   if(autoTask?.feed||autoTask?.nap)finishTrip();
   releaseCamera(0);
   if(cmd==='resume'){
    wake();path=[];intent='';marker.visible=false;
    setState('idle');nextTrip=elapsed+.3;return true;
   }
   return go(...(cmd==='rest'?layout.sofa:layout[cmd]),cmd);
  }
  if(cmd==='play'){
  const target=Math.hypot(dog.position.x-layout.play[0],dog.position.z-layout.play[1])>.9?{x:layout.play[0],z:layout.play[1]}:[{x:-.8,z:1.2},{x:1.4,z:.4},{x:0,z:2.8}].find(p=>valid(p.x,p.z)&&Math.hypot(p.x-dog.position.x,p.z-dog.position.z)>1);
  if(inside){
   const forward=new THREE.Vector3();camera.getWorldDirection(forward);forward.y=0;forward.normalize();
   for(const distance of [2.65,2.12,1.55,1,.65]){
    const end=dog.position.clone().addScaledVector(forward,distance);
    if(!valid(end.x,end.z)||!go(end.x,end.z,'play'))continue;
    ballFrom.copy(ball.position);ballTo.copy(end);ballTo.y=.28;ballAt=elapsed;report('追上小球！');break;
   }
   return;
  }
  if(target&&go(target.x,target.z,'play')){ballFrom.copy(dog.position).add(new THREE.Vector3(.4,.65,.4));ballTo.set(target.x,.24,target.z);ballAt=elapsed;report('球抛出去啦，快追！');}return;
 }if(cmd==='pet'){intent='';path=[];wake();setState('happy','pet');petUntil=elapsed+3;options.onActivity?.('享受了一次摸头');report('摸摸脑袋，再揉揉耳朵。');}}
 function arrived(){
  marker.visible=false;
  if(inside&&autoTask&&!intent){
   if(routeIndex===1)options.onActivity?.('在小屋里散了会儿步',true);
   notifyMotion();
   finishTrip();
   startTrip();
   if(autoTask)return;
  }
  if(intent==='rest'||intent==='bed'){jumpFrom=dog.position.clone();hopKind=intent;setState('hop');report(intent==='rest'?'跳上沙发，窝一小会儿。':'打个哈欠，休息一下。');}else if(intent==='feed'){setState('eat');report(food>0?'咔嚓咔嚓，认真吃饭中。':'添好狗粮，再吃一口。');if(food<=0)food=100;}else if(intent==='play'){setState('happy','caught');ballCaught=true;report('接到球啦！再点“玩一玩”抛一次。');}else{setState('idle');report('闻一闻，这里有什么？');}intent='';}
 function applyTheme(id,custom={}){const previous=theme;theme=ROOM_THEMES[id]&&(oak||id!=='oak')?id:'peach';const t={...ROOM_THEMES[theme],...custom};for(const [k,col]of Object.entries({wall:t.wall,sofa:t.sofa,sofaDark:new THREE.Color(t.sofa).multiplyScalar(.7),rug:t.rug,pillow:t.accent,sky:t.sky})){materials.get(k)?.color.set(col);}scene.background=null;environments.forEach((g,name)=>{g.visible=name===t.scene;g.children.forEach(o=>o.visible=!o.userData.decor&&o.userData.action!=='play');});room=environments.get(t.scene)||environments.get('Loft');layout=LAYOUTS[theme];useShell();
  const real=theme==='oak';
  oak?.tint({sofa:'#a9c69a',seam:'#94b086',sage:'#86aa78',rug:'#e4deb8',honey:'#edad58',sleep:'#b2cb8e',bowl:'#6f9b65',clay:'#de9763',silk:'#fff5d6',...custom});
  healthBoard.position.set(real?-4.61:-4.72,real?2.45:2.2,real?.055:.2);
  healthBoard.scale.setScalar(real?.69:1);
  renderer.shadowMap.enabled=!real;
  if(!inside)ball.position.set(layout.play[0],.24,layout.play[1]);ballAt=-100;ballCaught=false;petUntil=0;sun.intensity=theme==='lavender'?1.4:2.0;ambient.intensity=theme==='lavender'?1.25:1.5;fill.color.set(theme==='lavender'?0xb4a2ff:0xe3e8ff);rim.intensity=theme==='lavender'?28:8;wallArt.visible=!!artURL&&theme==='peach';lightMode(night?'night':'day');container.dataset.theme=theme;container.dataset.environment=t.scene;if(previous!==theme){autoTask=null;path=[];intent='';dog.position.set(0,0,1.15);setState('idle');marker.visible=false;if(inside)positionInside();report('换个地方，继续逛。');}}
 applyTheme(options.theme||'peach',options.custom||{});
 const glassMaterial=materials.get('glass');if(glassMaterial){glassMaterial.transparent=true;glassMaterial.opacity=.2;glassMaterial.depthWrite=false;glassMaterial.roughness=.12;}
 const pointer=new THREE.Vector2(),ray=new THREE.Raycaster(),plane=new THREE.Plane(new THREE.Vector3(0,1,0),0),pointers=new Map();let down=null,pinch=0,pinchDistance=0,multiGesture=false;
 function rayAt(e){const r=container.getBoundingClientRect();pointer.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(pointer,camera);}
 function pd(e){if(!visible||container.parentElement.classList.contains('film-on'))return;releaseCamera();container.setPointerCapture(e.pointerId);pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size===1){multiGesture=false;down={x:e.clientX,y:e.clientY,a:targetAngle,b:targetElevation,lens:eyes.origin(),moved:false};}else{multiGesture=true;if(down)down.moved=true;const p=[...pointers.values()];pinch=Math.max(1,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y));pinchDistance=inside?eyes.zoom:targetDistance;}}
 function pm(e){if(!pointers.has(e.pointerId))return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});if(pointers.size>1){const p=[...pointers.values()],span=Math.max(1,Math.hypot(p[0].x-p[1].x,p[0].y-p[1].y)),fit=fitDistance();if(inside){eyes.zoomBy(pinchDistance*span/pinch);return;}targetDistance=clamp(pinchDistance*pinch/span,fit*.55,fit*1.2);return;}if(multiGesture)return;if(down){const dx=e.clientX-down.x,dy=e.clientY-down.y;if(Math.hypot(dx,dy)>7)down.moved=true;if(inside){if(down.moved)eyes.pan(down.lens,dx,dy);return;}targetAngle=clamp(down.a-dx*.004,-.12,.9);targetElevation=clamp(down.b+dy*.002,.5,.85);}}
 function pu(e){pointers.delete(e.pointerId);if(down&&!down.moved&&!multiGesture){rayAt(e);if(ray.intersectObject(ball,true).length){command('play');}else if(!inside&&ray.intersectObject(dog,true).length){command('pet');onPet?.();}else{if(ray.intersectObject(healthBoard,true).length){options.onHealth?.();down=null;return;}const hit=ray.intersectObject(room,true).find(h=>h.object.visible&&h.object.parent.visible);if(hit?.object.userData.action)command(hit.object.userData.action);else{const p=new THREE.Vector3();if(ray.ray.intersectPlane(plane,p)&&(!inside||ray.ray.direction.y<-.05))go(p.x,p.z);}}}down=null;if(!pointers.size){multiGesture=false;pinch=0;}}
 function wheel(e){if(inside)releaseCamera();if(inside){e.preventDefault();eyes.zoomBy(eyes.zoom*Math.exp(-e.deltaY*.0015));return;}e.preventDefault();targetDistance=clamp(targetDistance+e.deltaY*.012,9,24);}
 container.addEventListener('pointerdown',pd);container.addEventListener('pointermove',pm);container.addEventListener('pointerup',pu);container.addEventListener('pointercancel',()=>{pointers.clear();down=null;multiGesture=false;pinch=0;});container.addEventListener('wheel',wheel,{passive:false});
 const keydown=e=>{if(!visible||container.parentElement.classList.contains('film-on')||/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName))return;if(['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','w','a','s','d'].includes(e.key)){e.preventDefault();releaseCamera();keys.add(e.key)}};const keyup=e=>keys.delete(e.key);window.addEventListener('keydown',keydown);window.addEventListener('keyup',keyup);
 // Show the resting dog from the foot of its bed, keeping it centered above the chat.
 function look(dt,speed=0){
  const resting=inside&&['hop','bed','rest'].includes(state);
  dog.visible=!inside||resting;
  if(resting){
   const bed=hopKind==='bed';
   const [x,y,z]=bed?layout.bedSeat:layout.seat;
   const fov=clamp(THREE.MathUtils.radToDeg(2*Math.atan(.46/camera.aspect)),42,91);
   if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
   camera.position.set(x+(bed?-2.25:.64),y+1.61,z+(bed?.35:2.24));
   camera.lookAt(x,y+.38,z);camera.updateMatrixWorld();
   angle=bed?-1.42:.27;
   return;
  }
  if(inside){eyes.frame(dt,elapsed,speed,gyroX,gyroY,gaze());angle=eyes.yaw;return}
  angle+=(targetAngle+gyroX-angle)*(1-Math.exp(-8*dt));elevation+=(targetElevation+gyroY-elevation)*(1-Math.exp(-7*dt));distance+=(targetDistance-distance)*(1-Math.exp(-6*dt));const f=follow?new THREE.Vector3(dog.position.x,.8,dog.position.z):focus;cameraFocus.lerp(f,1-Math.exp(-3*dt));const dist=distance;container.dataset.cameraDistance=distance.toFixed(2);container.dataset.fitDistance=fitDistance().toFixed(2);container.dataset.follow=String(follow);camera.position.set(cameraFocus.x+Math.sin(angle)*Math.cos(elevation)*dist,cameraFocus.y+Math.sin(elevation)*dist,cameraFocus.z+Math.cos(angle)*Math.cos(elevation)*dist);camera.lookAt(cameraFocus);camera.updateMatrixWorld();options.onView?.({x:(angle-.55)*85,y:(elevation-.6)*85,zoom:distance/fitDistance()});}
 function tick(now){if(disposed)return;raf=requestAnimationFrame(tick);const dt=Math.min((now-last)/1000||.016,.08);last=now;if(document.hidden)return;if(!visible)return;elapsed+=dt;let speed=0;
  let jx=joy.x+(keys.has('d')||keys.has('ArrowRight')?1:0)-(keys.has('a')||keys.has('ArrowLeft')?1:0),jz=joy.y+(keys.has('s')||keys.has('ArrowDown')?1:0)-(keys.has('w')||keys.has('ArrowUp')?1:0);
  if(inside&&!autoTask&&!pointers.size&&!keys.size&&Math.hypot(jx,jz)<=.08&&elapsed>=Math.max(nextTrip,manualUntil)){
   if(state==='idle'||(['rest','bed'].includes(state)&&elapsed-stateAt>((options.live?.()||theme==='oak')?9:15)))startTrip();
  }
  if(Math.hypot(jx,jz)>.08){wake();path=[];intent='';const strength=Math.min(1,Math.hypot(jx,jz)),a=Math.atan2(jx,jz)+angle;const dx=Math.sin(a)*dt*2.4*strength,dz=Math.cos(a)*dt*2.4*strength;if(valid(dog.position.x+dx,dog.position.z+dz)){dog.position.x+=dx;dog.position.z+=dz;speed=2.4*strength;setState('walk');turn(a,dt);}else{if(valid(dog.position.x+dx,dog.position.z))dog.position.x+=dx;if(valid(dog.position.x,dog.position.z+dz))dog.position.z+=dz;}marker.visible=false;report('跟着你的方向，慢慢逛。');
  }else if(state==='walk'){if(!path.length)arrived();else{const p=path[0],dx=p.x-dog.position.x,dz=p.z-dog.position.z,d=Math.hypot(dx,dz),pace=autoTask?1.02:2.15,s=Math.min(d,dt*pace);if(d>.0001){dog.position.x+=dx/d*s;dog.position.z+=dz/d*s;}speed=pace;walkMeters+=s;movingSeconds+=dt;turn(Math.atan2(dx,dz),dt);if(d<.09)path.shift();}}
  if(state==='hop'){const t=clamp((elapsed-stateAt)/.8,0,1),bed=hopKind==='bed',target=new THREE.Vector3(...(bed?layout.bedSeat:layout.seat));dog.position.lerpVectors(jumpFrom,target,t);dog.position.y+=Math.sin(t*Math.PI)*.75;turn(bed?-1.3:.15,dt);if(t===1){setState(bed?'bed':'rest');report('舒服了，眯一会儿。点空地就能叫醒。');}}
  const t=elapsed;shineMaterial.uniforms.sweep.value=reduceBoardMotion.matches?-1:(t%3.6)/1.15*2.2-.35;
  if(state==='eat'){
   turn(Math.PI,dt);const progress=Math.min(1,(t-mealStart)/6);
   food=100-80*progress;fillBowl(food/100);
   if(progress>=1){
    lastMeal=t;setState('happy','full');
    options.onActivity?.('吃完狗粮，舔了舔嘴巴',!!autoTask);
    if(autoTask)finishTrip();
    report('吃好啦，舔舔嘴巴。');
   }
  }
  if(state==='happy'){turn(angle,dt);dog.position.y=Math.abs(Math.sin((t-stateAt)*5))*.045;if(t-stateAt>(inside && lastMeal===stateAt ? .85 : 3)){dog.position.y=0;setState('idle');}}
  const shot=state==='eat'||intent==='feed'?'meal':
   ['rest','bed','hop'].includes(state)||['rest','bed'].includes(intent)?'nap':'';
  options.onShot?.(shot);
  pet.update({state,time:t,speed,cameraAngle:angle,hopProgress:state==='hop'?clamp((elapsed-stateAt)/.8,0,1):0});
  if(!inside&&state==='idle'&&elapsed>nextIdle){const candidates=Array.from({length:16},()=>({x:Math.random()*7-3.5,z:Math.random()*5.5-2.5}));const p=candidates.find(p=>valid(p.x,p.z));if(p)go(p.x,p.z);nextIdle=t+18;}
  const flight=clamp((t-ballAt)/.85,0,1);
  if(flight<1){ball.position.lerpVectors(ballFrom,ballTo,flight);ball.position.y+=Math.sin(flight*Math.PI)*1.35;ball.rotation.x+=dt*9;ball.rotation.z+=dt*6;}
  else if(intent==='play'){ball.position.copy(ballTo);ball.position.y+=Math.abs(Math.sin((t-ballAt)*7))*Math.max(0,.3-(t-ballAt-1)*.18);}
  if(ballCaught&&state==='happy'){ball.position.set(dog.position.x+(inside?-Math.sin(angle)*.95:Math.cos(angle)*.45),.32+Math.abs(Math.sin(t*5))*.29,dog.position.z-(inside?Math.cos(angle)*.95:Math.sin(angle)*.45));ball.rotation.z+=dt*4;}
  if(state!=='happy')ballCaught=false;
  crumbs.forEach((m,i)=>{m.visible=!inside&&state==='eat';if(m.visible){const phase=(t*1.9+i/6)%1;m.position.set(dog.position.x+(i%2?.16:-.16)*(1-phase),.16+phase*.7,dog.position.z-.45+phase*.3);m.scale.setScalar(1-phase*.6);}});
  marker.scale.setScalar(1+Math.sin(t*5)*.12);look(dt,speed);
  const head=dog.position.clone().add(new THREE.Vector3(0,1.55,0)).project(camera),px=(head.x+1)*container.clientWidth/2,py=(1-head.y)*container.clientHeight/2;
  touch.hidden=inside||!(t<petUntil&&state==='happy');touch.style.left=px+'px';touch.style.top=py+'px';
  eating.hidden=state!=='eat';eating.style.left=inside?'50%':px+'px';eating.style.top=inside?'34%':(py-12)+'px';eating.firstElementChild.style.transform='scaleX('+Math.max(0,1-(t-stateAt)/6)+')';
  container.dataset.interaction=!touch.hidden?'pet':state==='eat'?'eat':intent==='play'?'chase':ballCaught?'caught':'none';container.dataset.ballX=ball.position.x.toFixed(2);container.dataset.ballY=ball.position.y.toFixed(2);
  healthHalo.position.set(dog.position.x,.09,dog.position.z);healthHalo.material.opacity=.35+Math.sin(t*2)*.1;
  if(!inside&&options.onAnchors){const project=p=>{const q=p.clone().project(camera);return{x:(q.x+1)*container.clientWidth/2+container.offsetLeft,y:(1-q.y)*container.clientHeight/2+container.offsetTop}};options.onAnchors({health:project(healthBoard.position.clone().add(new THREE.Vector3(.1,0,0))),food:project(new THREE.Vector3(layout.feed[0],.6,layout.feed[1]-.7))});}
  // Keep the simulation clock and collar running behind the recording without rendering two scenes.
  const wrap=container.parentElement;
  if(wrap.classList.contains('film-on')){
   roomFeed??=createRoomFeed(document.getElementById('sunroom'));
   wrap.classList.toggle('has-feed',roomFeed.draw(renderer,camera.aspect,dt,speed>.1,gyroX,gyroY));
  }else{
   if(wrap.classList.contains('has-feed'))wrap.classList.remove('has-feed');
   renderer.render(scene,camera);
  }
  container.dataset.petY=dog.position.y.toFixed(2);container.dataset.petX=dog.position.x.toFixed(2);container.dataset.petZ=dog.position.z.toFixed(2);container.dataset.character='reference-sprites';container.dataset.drawCalls=renderer.info.render.calls;
 }
 function turn(a,dt){let d=(a-dog.rotation.y+Math.PI)%(2*Math.PI);if(d<0)d+=2*Math.PI;dog.rotation.y+=(d-Math.PI)*(1-Math.exp(-12*dt));}
 function fitDistance(){return Math.max(11.9/camera.aspect,container.clientWidth>=900 ? 10.95 : 8.75)/(2*Math.tan(camera.fov*Math.PI/360));}
 let wideView=false,roomFeed;
 function changeView(first){
  if(!first&&autoTask&&!intent&&state==='walk')releaseCamera(0);
  inside=first;useShell();dog.visible=!inside;
  container.dataset.lens=inside?'pet':'room';
  container.parentElement.dataset.lens=container.dataset.lens;
  pointers.clear();down=null;pinch=0;multiGesture=false;gyroBase=null;gyroX=gyroY=0;follow=false;
  if(first){
   eyes.reset(theme);
   camera.near=.035;camera.fov=90;
  }else{
   camera.fov=37;camera.near=.1;
   angle=targetAngle=.55;elevation=targetElevation=.6;
   camera.rotation.order='XYZ';cameraFocus.copy(focus);nextIdle=elapsed+12;
  }
  resize();camera.updateProjectionMatrix();look(1);
  renderer.domElement.setAttribute('aria-label',inside?'狗狗第一视角，拖动环顾，双指缩放，点地面走动':'宠物小屋全景，拖动旋转，双指缩放，点狗狗摸头');
 }
 function frameRoom(wide=false){
  wideView=wide;changeView(!wide);
  targetAngle=wide?.55:.48;targetElevation=wide?.6:.535;
  targetDistance=fitDistance()*(wide?1.19:.96);
  gyroBase=null;gyroX=gyroY=0;follow=false;
 }
 function resize(init=false){const w=container.clientWidth||(init===true?390:0),h=container.clientHeight||(init===true?490:0);if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();targetDistance=fitDistance()*(wideView?1.19:.96);distance=targetDistance;renderer.setSize(w,h);}

 resize(true);const observer=new ResizeObserver(resize);observer.observe(container);container.replaceChildren(renderer.domElement,touch,eating);report('点一块空地，带我去看看。');look(1);const thumbnails={};const initialTheme=theme;for(const id of Object.keys(ROOM_THEMES)){if(id==='oak'&&!oak)continue;applyTheme(id);renderer.render(scene,camera);thumbnails[id]=renderer.domElement.toDataURL('image/webp',.7);}applyTheme(initialTheme,options.custom||{});positionInside();frameRoom(!!options.overview?.());raf=requestAnimationFrame(tick);
 return {lightMode,frameRoom,thumbnails,floorColor:setFloorColor,previewFloorColor,care:updateCare,pet(){command('pet')},command,theme:applyTheme,wallArt:setArt,joystick(x,y){joy={x,y}},zoom(delta){const fit=fitDistance();targetDistance=clamp(targetDistance+delta*fit/17,fit*.55,fit*1.2)},follow(){follow=!follow;return follow},stopMotion(){gyroBase=null;gyroX=gyroY=0;},reset(){frameRoom(true);},setVisible(v){visible=v;if(!v){joy={x:0,y:0};keys.clear();pointers.clear();multiGesture=false;down=null;pinch=0;}},orient(e){if(e.beta==null||e.gamma==null)return false;if(!gyroBase)gyroBase={beta:e.beta,gamma:e.gamma};gyroX=clamp((e.gamma-gyroBase.gamma)*.012,-.28,.28);gyroY=clamp((e.beta-gyroBase.beta)*.004,-.1,.1);return true;},dispose(){disposed=true;cancelAnimationFrame(raf);observer.disconnect();window.removeEventListener('keydown',keydown);window.removeEventListener('keyup',keyup);roomFeed?.dispose();pet.dispose();renderer.dispose();}};
}
