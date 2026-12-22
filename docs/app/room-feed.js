import * as THREE from './vendor/three.module.js';

// A depth proxy for the fixed tea-table shot. Points are measured in a
// 540 x 960 reference frame. Reciprocal depth is linear on the table plane.
function depth(x,y){
 // Limit the depth slope at object edges to avoid revealing pixels the
 // single camera never recorded. Keep the entire cup on one depth plane.
 const smooth=THREE.MathUtils.smoothstep;
 const cup=.925-.175*smooth(x,310,535)-.08*(1-smooth(x,70,165));
 const background=THREE.MathUtils.lerp(.42,cup,smooth(y,20,428));
 const edge=558+Math.max(0,x-104)*.183;
 const table=(Math.min(y,edge)-157)/401;
 const d=Math.max(background,table);
 return 1/d;
}
export function createRoomFeed(film){
 const scene=new THREE.Scene(),eye=new THREE.PerspectiveCamera(70,1,.02,12);
 const surface=new THREE.PlaneGeometry(1,1,72,128);
 const {position,uv}=surface.attributes;
 const focal=596;
 for(let i=0;i<uv.count;i++){
  const x=540*uv.getX(i),y=960*(1-uv.getY(i)),z=depth(x,y);
  position.setXYZ(i,(x-270)*z/focal,(480-y)*z/focal,-z);
 }
 const texture=new THREE.VideoTexture(film);texture.colorSpace=THREE.SRGBColorSpace;
 const material=new THREE.MeshBasicMaterial({map:texture,toneMapped:false});
 scene.add(new THREE.Mesh(surface,material));
 const still=matchMedia('(prefers-reduced-motion: reduce)');
 let time=0,side=0,pitch=0,lastAspect=0;
 return {
  draw(renderer,aspect,dt,walk,gx,gy){
   if(film.readyState<2||!film.videoWidth)return false;
   if(!still.matches)time+=dt;
   const h=Math.min(735,411/aspect);
   if(lastAspect!==aspect){
    eye.aspect=aspect;eye.fov=2*THREE.MathUtils.radToDeg(Math.atan(h/(2*focal)));
    lastAspect=aspect;eye.updateProjectionMatrix();
    eye.projectionMatrix.elements[9]=2*181/h;
    eye.projectionMatrixInverse.copy(eye.projectionMatrix).invert();
   }
   side+=(gx*.15-side)*(1-Math.exp(-4*dt));
   pitch+=(gy*.32-pitch)*(1-Math.exp(-4*dt));
   eye.position.set(.018*Math.sin(time*.78),-.345+(walk?.008:.003)*Math.sin(time*6.3),-.042-.024*Math.sin(time*.56));
   eye.rotation.set(.022*Math.sin(time*.81)-pitch,.039*Math.sin(time*.59)+side,.005*Math.sin(3.15*time),'YXZ');
   renderer.render(scene,eye);return true;
  },
  dispose(){material.dispose();texture.dispose();surface.dispose()}
 };
}
