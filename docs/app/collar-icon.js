import * as THREE from './vendor/three.module.js';

// A small real-time 3D collar, using local geometry only.
export function createCollarIcon(canvas){
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(devicePixelRatio,1.75));renderer.setSize(76,76,false);renderer.setClearColor(0,0);renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.2;
 const scene=new THREE.Scene(),camera=new THREE.PerspectiveCamera(34,1,.1,20);camera.position.set(0,.2,4.8);camera.lookAt(0,0,0);
 scene.add(new THREE.HemisphereLight(0xfff8e5,0x3c4931,3));
 const key=new THREE.DirectionalLight(0xfff5da,5);key.position.set(-3,4,5);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffcf8a,5);rim.position.set(3,1,-2);scene.add(rim);
 const mint=new THREE.PointLight(0xa4f4d9,9,5);mint.position.set(1,-1,2);scene.add(mint);
 const group=new THREE.Group();group.rotation.set(.48,-.30,-.22);scene.add(group);
 const graphite=new THREE.MeshStandardMaterial({color:0x507342,metalness:.12,roughness:.75});
 const titanium=new THREE.MeshStandardMaterial({color:0xe5cca0,metalness:.7,roughness:.22});
 const shell=new THREE.MeshStandardMaterial({color:0x243c26,metalness:.4,roughness:.24});
 const glow=new THREE.MeshBasicMaterial({color:0xa8ffe1});
 // Belt with visible width and open center, rather than a solid medallion.
 const beltShape=new THREE.Shape();beltShape.absarc(0,0,.84,0,Math.PI*2,false);const hole=new THREE.Path();hole.absarc(0,0,.61,0,Math.PI*2,true);beltShape.holes.push(hole);
 const belt=new THREE.Mesh(new THREE.ExtrudeGeometry(beltShape,{depth:.22,bevelEnabled:true,bevelSize:.045,bevelThickness:.035,bevelSegments:3,steps:1,curveSegments:48}),graphite);belt.position.z=-.11;group.add(belt);
 for(const z of [-.1,.13]){const piping=new THREE.Mesh(new THREE.TorusGeometry(.735,.018,8,64),titanium);piping.position.z=z;group.add(piping);}
 for(let i=0;i<5;i++){const keeper=new THREE.Mesh(new THREE.BoxGeometry(.12,.235,.28),titanium);const a=.2+i*.34;keeper.position.set(Math.cos(a)*.74,Math.sin(a)*.74,.01);keeper.rotation.z=a-Math.PI/2;group.add(keeper);}
 const shape=new THREE.Shape(),w=.64,h=.43,r=.10;shape.moveTo(-w/2+r,-h/2);shape.lineTo(w/2-r,-h/2);shape.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);shape.lineTo(w/2,h/2-r);shape.quadraticCurveTo(w/2,h/2,w/2-r,h/2);shape.lineTo(-w/2+r,h/2);shape.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);shape.lineTo(-w/2,-h/2+r);shape.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2);
 const pod=new THREE.Group();pod.position.set(.12,-.68,.17);pod.rotation.z=.13;group.add(pod);
 const housing=new THREE.Mesh(new THREE.ExtrudeGeometry(shape,{depth:.16,bevelEnabled:true,bevelSize:.035,bevelThickness:.025,bevelSegments:3,steps:1}),titanium);pod.add(housing);
 const screen=new THREE.Mesh(new THREE.PlaneGeometry(.53,.32),shell);screen.position.z=.19;pod.add(screen);
 const pulsePoints=[[-.23,0],[-.13,0],[-.075,.07],[-.025,-.11],[.045,.13],[.10,0],[.23,0]].map(([x,y])=>new THREE.Vector3(x,y,.205));
 const pulse=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pulsePoints,false,'catmullrom',.05),40,.012,5,false),glow);pod.add(pulse);
 const led=new THREE.Mesh(new THREE.SphereGeometry(.033,12,8),glow);led.position.set(.28,-.135,.2);pod.add(led);
 let active=true,disposed=false,raf=0,last=0;const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function frame(now){if(disposed)return;raf=requestAnimationFrame(frame);if(!active||document.hidden||now-last<40)return;last=now;const t=now/1000;group.rotation.y=-.3+(reduced.matches?0:Math.sin(t*.65)*.20);group.position.y=reduced.matches?0:Math.sin(t*.8)*.025;const beat=reduced.matches?1:.92+Math.sin(t*1.6)*.12;glow.color.setRGB(.60*beat,1*beat,.84*beat);mint.intensity=reduced.matches?9:7+beat*2;renderer.render(scene,camera);}
 renderer.render(scene,camera);raf=requestAnimationFrame(frame);
 return {setVisible(value){active=value;},dispose(){disposed=true;cancelAnimationFrame(raf);scene.traverse(o=>{if(o.isMesh)o.geometry.dispose();});[graphite,titanium,shell,glow].forEach(m=>m.dispose());renderer.dispose();}};
}
