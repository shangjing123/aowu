import * as THREE from './vendor/three.module.js';

const clamp=THREE.MathUtils.clamp;
// Camera at about two thirds of the seat height, looking up from the rug.
export const eyeHeight=.56;
const ease=(rate,dt)=>1-Math.exp(-rate*dt);
const shortest=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function lensFor(aspect,zoom=1){
 // The portrait crop still needs to include the floor immediately in front of the dog.
 const degrees=clamp(THREE.MathUtils.radToDeg(2*Math.atan(.57/aspect)),62,99);
 return 2*THREE.MathUtils.radToDeg(Math.atan(Math.tan(THREE.MathUtils.degToRad(degrees)/2)/zoom));
}
export function petCamera(camera,container,dog){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const destination=new THREE.Vector3();
 const head=new THREE.Vector3();
 let lowering=0;
 let yaw=0,tilt=0,wantedYaw=0,wantedTilt=0,zoom=1,wantedZoom=1,stride=0,weight=0;
 function reset(theme,initial=false){
  const opening=theme==='lavender'?-.17:theme==='oak'?.495:.42;
  const home=Math.hypot(dog.position.x-.66,dog.position.z-3.12)<.12;
  wantedYaw=yaw=home||initial?opening:Math.atan2(dog.position.x,dog.position.z);
  wantedTilt=tilt=.132;zoom=wantedZoom=1;weight=stride=0;
  lowering=0;head.copy(dog.position);head.y+=eyeHeight;
 }
 function guide(dt,point){
  // Limit angular velocity when the route rounds furniture, including across +/- pi.
  const target=Math.atan2(dog.position.x-point.x,dog.position.z-point.z);
  const rate=point.eat?1.7:1.0;
  wantedYaw+=clamp(shortest(target-wantedYaw),-rate*dt,rate*dt);
  wantedTilt+=(point.tilt-wantedTilt)*ease(2.3,dt);
  wantedZoom+=(1-wantedZoom)*ease(2,dt);
 }
 function frame(dt,t,speed,x,y,point=null){
  if(point)guide(dt,point);
  lowering+=((point?.eat?1:0)-lowering)*ease(2.9,dt);
  const chew=reduced.matches?0:lowering*(.012*Math.sin(t*7)+.006*Math.sin(t*14));
  const moving=speed>.1;
  weight+=((moving?1:0)-weight)*ease(8,dt);
  stride+=speed*dt*5;
  const bob=reduced.matches?0:.005*Math.sin(t*1.65)+weight*.016*Math.sin(stride);
  yaw+=shortest(wantedYaw+x-yaw)*ease(12,dt);
  tilt+=(clamp(wantedTilt-y,-.88,.75)-tilt)*ease(12,dt);
  zoom+=(wantedZoom-zoom)*ease(14,dt);
  destination.copy(dog.position);destination.y+=eyeHeight+lowering*.04+chew;
  head.lerp(destination,ease(15,dt));
  camera.position.copy(head);camera.position.y+=bob;
  camera.rotation.set(tilt+chew*.72,yaw,reduced.matches?0:.004*weight*Math.cos(stride*.5),'YXZ');
  const f=lensFor(camera.aspect,zoom);
  if(Math.abs(f-camera.fov)>.01){camera.fov=f;camera.updateProjectionMatrix()}
  camera.updateMatrixWorld();
 }
 return {
  reset,frame,
  get yaw(){return yaw},get zoom(){return wantedZoom},
  origin(){return {yaw:wantedYaw,tilt:wantedTilt}},
  pan(from,dx,dy){
   const factor=1.42/(Math.min(container.clientWidth,container.clientHeight)*zoom);
   wantedYaw=from.yaw+dx*factor;wantedTilt=clamp(from.tilt+dy*factor,-.84,.72);
  },
  zoomBy(value){wantedZoom=clamp(value,.86,1.85)}
 };
}

// Close the two open sides of the dollhouse only while the camera is indoors.
// Geometry here does not cast shadows so the original window light remains intact.
export function interior(scene,materials){
 const shell=new THREE.Group();shell.visible=false;scene.add(shell);
 const matte=c=>new THREE.MeshStandardMaterial({color:c,roughness:.86});
 const trim=matte(0xffead2),panel=matte(0xc18f68),wood=matte(0x79553e),accent=matte(0x8b9a85);
 const wall=materials.get('wall')||matte(0xd3b89e);
 const glow=new THREE.MeshStandardMaterial({color:0xffedcc,emissive:0xffab4f,emissiveIntensity:1.15});
 function shape(geo,m,x,y,z){
  const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;shell.add(o);return o;
 }
 const box=(m,x,y,z,w,h,d)=>shape(new THREE.BoxGeometry(w,h,d),m,x,y,z);
 box(wall,0,1.86,4.035,10.3,3.8,.16);
 box(wall,5.025,1.86,0,.16,3.8,8.16);
 box(matte(0xe8d4bb),0,3.68,0,10.3,.17,8.3);
 box(trim,0,.14,3.91,10,.23,.1);box(trim,4.9,.14,0,.1,.23,8);
 for(const s of [-1,1]){
  box(trim,s*4.88,3.54,0,.17,.12,7.9);
  box(trim,0,3.54,s*3.88,9.8,.12,.17);
  box(wood,s*4.85,1.8,3.86,.15,3.6,.15);
 }
 // Sliding timber doors and a run of framed paw-print medallions.
 box(wood,4.91,1.39,-.52,.12,2.78,3.6);
 for(const side of [-1,1]){
  const z=-.52+side*.86;
  box(panel,4.82,1.36,z,.08,2.68,1.67);
  for(let k=-3;k<=3;k++)box(wood,4.77,1.36,z+k*.22,.018,2.65,.018);
  box(trim,4.74,1.28,z-side*.64,.1,.36,.07);
 }
 for(const [i,x] of [-2.65,-1.3,.05].entries()){
  const medallion=(m,r,px,py,pz)=>{
   const o=shape(new THREE.CylinderGeometry(r,r,.05,40),m,px,py,pz);o.rotation.x=Math.PI/2;return o;
  };
  medallion(wood,.54,x,2.02,3.91);medallion(trim,.48,x,2.02,3.875);
  const ink=[panel,accent,wood][i];
  medallion(ink,.19,x,1.91,3.84);
  for(const [dx,dy] of [[-.26,.05],[-.1,.23],[.1,.23],[.26,.05]])medallion(ink,.076,x+dx,2.02+dy,3.84);
 }
 for(const x of [-3.8,0,3.8])box(trim,x,3.55,0,.093,.10,7.9);
 // Opaque fittings with luminous diffusers, visible even at the shallow eye height.
 for(const [x,z] of [[-2.25,-1.85],[2.25,-1.85],[2.25,1.8],[-2.25,1.8]]){
  shape(new THREE.CylinderGeometry(.27,.26,.08,32),wood,x,3.53,z);
  shape(new THREE.CylinderGeometry(.21,.2,.035,32),glow,x,3.48,z);
 }
 return shell;
}

