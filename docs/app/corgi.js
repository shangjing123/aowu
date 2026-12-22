import * as THREE from './vendor/three.module.js';

// Soft, reference-led character rendering inside the real-time 3D room.
// Each pose is an authored image; room movement and occlusion remain spatial.
export async function createCorgi(){
 const atlas=await new THREE.TextureLoader().loadAsync(new URL('./assets/corgi-atlas-v4.png',import.meta.url).href);
 atlas.colorSpace=THREE.SRGBColorSpace;atlas.magFilter=THREE.LinearFilter;atlas.minFilter=THREE.LinearMipmapLinearFilter;
 atlas.repeat.set(1/3,1/3);atlas.offset.set(0,2/3);
 const walkAtlas=await new THREE.TextureLoader().loadAsync(new URL('./assets/corgi-walk-v4.png',import.meta.url).href);walkAtlas.colorSpace=THREE.SRGBColorSpace;walkAtlas.repeat.set(.25,.5);
 const group=new THREE.Group();group.name='Corgi';
 const material=new THREE.SpriteMaterial({map:atlas,transparent:true,alphaTest:.08,depthWrite:false,toneMapped:false});
 const sprite=new THREE.Sprite(material);sprite.center.set(.5,0);sprite.position.y=.07;sprite.scale.set(2.05,2.05,1);group.add(sprite);
 const shadowCanvas=document.createElement('canvas');shadowCanvas.width=shadowCanvas.height=128;const ctx=shadowCanvas.getContext('2d'),gradient=ctx.createRadialGradient(64,64,2,64,64,60);gradient.addColorStop(0,'rgba(58,39,22,.30)');gradient.addColorStop(.55,'rgba(58,39,22,.14)');gradient.addColorStop(1,'rgba(58,39,22,0)');ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
 const shadow=new THREE.Mesh(new THREE.PlaneGeometry(1.7,1.2),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowCanvas),transparent:true,depthWrite:false,opacity:.85}));shadow.rotation.x=-Math.PI/2;shadow.position.y=.075;group.add(shadow);
 const walkFeet=[403,398,396,404,402,402,398,402];
 const walkCenters=[239,240,243,247,247,247,246,243];
 let current='',currentFlip=false;
 function pose(frame,flip=false,walking=false){const key=(walking?'walk':'pose')+frame;if(current===key&&currentFlip===flip)return;current=key;currentFlip=flip;const map=walking?walkAtlas:atlas,columns=walking?4:3,rows=walking?2:3,col=frame%columns,row=Math.floor(frame/columns);map.repeat.set((flip?-1:1)/columns,1/rows);map.offset.set((col+(flip?1:0))/columns,(rows-1-row)/rows);material.map=map;material.needsUpdate=true;}
 return{group,update({state,time,speed,cameraAngle,hopProgress=0}){
  let relative=group.rotation.y-cameraAngle;relative=Math.atan2(Math.sin(relative),Math.cos(relative));const left=relative<-.25,walk=state==='walk'&&speed>.1;
  let frame=0,flip=false;
  if(state==='rest'||state==='bed'||(state==='hop'&&hopProgress>.65))frame=6;
  else if(state==='eat'){frame=7;flip=left;}
  else if(walk){frame=Math.floor(time*12)%8;flip=left;}
  else if(state==='happy'||state==='idle'){frame=time%5.3<.16?8:0;}
  else{frame=left?2:1;}
  // Walk and pose numbers are separate namespaces. Align each frame by its paws.
  const walking=walk;
  pose(frame,flip,walking);
  const settled=!walking&&frame===6;
  sprite.center.y=walking?1-(walkFeet[frame]+1)/443.5:settled?.15:frame===7?.13:.04;
  sprite.center.x=walking?.5+(flip?-1:1)*(walkCenters[frame]/443.5-.5):.5;
  const breath=walking?1:1+Math.sin(time*(state==='eat'?8:2.1))*.006;
  sprite.scale.set(settled?1.72:2.15,(settled?1.56:walking?2.05:1.95)*breath,1);
  sprite.position.y=.07+(state==='eat'?Math.sin(time*10)*.035:0);
  material.rotation=walk?Math.sin(time*7)*.012:state==='eat'?Math.sin(time*10)*.025:0;
  shadow.scale.setScalar(settled?.8:1);shadow.material.opacity=state==='hop'?.35:.85;
 },dispose(){atlas.dispose();walkAtlas.dispose();material.dispose();shadow.geometry.dispose();shadow.material.map.dispose();shadow.material.dispose();}};
}
