import * as THREE from './vendor/three.module.js';

// Build the relief from the actual cutout. A two-pass distance field supplies
// depth, with a continuous rounded edge and a separately shaded back surface.
function surface(image,defaultDog){
 const source=document.createElement('canvas'),ctx=source.getContext('2d',{willReadFrequently:true});
 const w=image.naturalWidth/(defaultDog?3:1),h=image.naturalHeight/(defaultDog?3:1);
 const k=512/Math.max(w,h);source.width=Math.round(w*k);source.height=Math.round(h*k);
 ctx.drawImage(image,0,0,w,h,0,0,source.width,source.height);
 const a=ctx.getImageData(0,0,source.width,source.height).data;
 let left=source.width,top=source.height,right=0,bottom=0;
 for(let i=3;i<a.length;i+=4)if(a[i]>90){
  const x=(i>>2)%source.width,y=Math.floor((i>>2)/source.width);
  left=Math.min(left,x);top=Math.min(top,y);right=Math.max(right,x);bottom=Math.max(bottom,y);
 }
 if(right<=left||bottom<=top)throw Error('无法识别轮廓');
 const width=right-left+1,height=bottom-top+1,max=Math.max(width,height),n=128;
 const mask=document.createElement('canvas');mask.width=mask.height=n;
 const mc=mask.getContext('2d');mc.drawImage(source,left,top,width,height,2,2,(n-4)*width/max,(n-4)*height/max);
 const alpha=mc.getImageData(0,0,n,n).data,d=new Float32Array(n*n);
 for(let i=0;i<d.length;i++)d[i]=alpha[i*4+3]>92?1000:0;
 for(let i=n+1;i<d.length-n-1;i++)if(d[i])d[i]=Math.min(d[i-1]+1,d[i-n]+1,d[i-n-1]+1.414,d[i-n+1]+1.414);
 for(let i=d.length-n-2;i>n;i--)if(d[i])d[i]=Math.min(d[i],d[i+1]+1,d[i+n]+1,d[i+n+1]+1.414,d[i+n-1]+1.414);
 const vertex=[],uv=[],triangles=[],ids=new Int32Array(n*n).fill(-1);
 for(let i=0;i<d.length;i++)if(d[i]){
  const x=(i%n-1.5)/(n-4),y=(Math.floor(i/n)-1.5)/(n-4);
  const depth=.36*Math.sqrt(1-Math.exp(-d[i]/17));
  ids[i]=vertex.length/3;
  for(const z of [depth,-depth*.4]){
   vertex.push(x*2-width/max,height/max-y*2,z);
   uv.push((left+x*max)/source.width,1-(top+y*max)/source.height);
  }
 }
 const edges=new Map();
 function face(a,b,c){
  if(a<0||b<0||c<0)return;
  triangles.push(a,b,c,c+1,b+1,a+1);
  for(const [u,v] of [[a,b],[b,c],[c,a]]){
   const key=Math.min(u,v)*50000+Math.max(u,v);
   if(edges.has(key))edges.delete(key);else edges.set(key,[u,v]);
  }
 }
 for(let i=n;i<ids.length-n-1;i++)if(ids[i]>=0){
  face(ids[i],ids[i+n],ids[i+1]);face(ids[i+1],ids[i+n],ids[i+n+1]);
 }
 for(const [a,b] of edges.values())triangles.push(a,a+1,b,b,a+1,b+1);
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(vertex,3));
 g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(triangles);g.computeVertexNormals();
 const map=new THREE.CanvasTexture(source);map.colorSpace=THREE.SRGBColorSpace;
 return new THREE.Mesh(g,new THREE.MeshStandardMaterial({map,roughness:.83,side:THREE.DoubleSide,alphaTest:.12}));
}
export function createPortrait(canvas){
 const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(32,1,.1,12);
 const renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
 renderer.setPixelRatio(Math.min(2,devicePixelRatio));renderer.setSize(165,165,false);
 cam.position.z=3.92;scene.add(new THREE.HemisphereLight(0xfff7eb,0xffdfd0,2.1));
 const key=new THREE.DirectionalLight(0xfff6ec,1.5);key.position.set(-2,2,4);scene.add(key);
 const rim=new THREE.DirectionalLight(0xffefde,2);rim.position.set(3,0,-1);scene.add(rim);
 let active=false,lastId=null,model=null,down=null,yaw=0,target=0,raf=0,last=0;
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function frame(t){
  raf=0;if(!active||!model||document.hidden)return;
  if(!last||t-last>35){
   last=t;yaw+=((down?target:reduced.matches?0:Math.sin(t*.00085)*.16)-yaw)*.23;
   model.rotation.y=yaw;renderer.render(scene,cam);
  }
  if(!reduced.matches||down||Math.abs(yaw)>.001)raf=requestAnimationFrame(frame);
 }
 const wake=()=>{if(!raf)raf=requestAnimationFrame(frame)};
 canvas.onpointerdown=e=>{down={x:e.clientX,id:e.pointerId};canvas.setPointerCapture(e.pointerId);target=yaw;wake()};
 canvas.onpointermove=e=>{if(down?.id===e.pointerId)target=Math.min(.7,Math.max(-.7,(e.clientX-down.x)/80));};
 canvas.onpointerup=canvas.onpointercancel=()=>{down=null;target=0;wake()};
 document.addEventListener('visibilitychange',wake);
 return {show(v){active=v;if(v)wake()},async load(id,src){
   if(id===lastId&&model&&canvas.dataset.model===id)return;lastId=id;
   const img=new Image();img.src=src||'assets/corgi-atlas-v4.png';await img.decode();
   if(lastId!==id)return;
   const next=surface(img,!src);
   if(model){scene.remove(model);model.geometry.dispose();model.material.map.dispose();model.material.dispose()}
   model=next;last=0;scene.add(model);canvas.dataset.model=id;canvas.dataset.vertices=model.geometry.attributes.position.count;wake();
 }};
}
