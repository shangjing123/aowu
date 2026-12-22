// The ceiling and the two near walls are only visible from inside the apartment.
// Cycles irradiance is stored per corner. No screen-space effects or real-time
// GI passes are required on a phone.
import * as THREE from './vendor/three.module.js';
import {GLTFLoader} from './vendor/loaders/GLTFLoader.js';
import {MeshoptDecoder} from './vendor/meshopt_decoder.module.js';
const assets='./assets/oak/';
const maps={
 floor:'parquet',oak:'oak',wood:'hinoki',walnut:'oak',alcove:'hinoki',
 linen:'linen',cream:'linen',seam:'linen',honey:'linen',clay:'linen',
 rug:'wool',wool:'wool',putty:'linen',sleep:'fleece'
};
const mean={parquet:0x936f4d,oak:0xa27653,hinoki:0x987652,linen:0xc5ae99,wool:0xe9d2bb,fleece:0xd0ad85};
export async function oakApartment(){
 const texLoader=new THREE.TextureLoader(),textures={},palette=[];
 const [model]=await Promise.all([
  new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(assets+'apartment.glb?v=22'),
  ...Object.keys(mean).map(async id=>{
   const t=await texLoader.loadAsync(assets+id+'.jpg');
   t.flipY=false;t.colorSpace=THREE.SRGBColorSpace;t.wrapS=t.wrapT=THREE.RepeatWrapping;
   t.anisotropy=4;textures[id]=t;
  })
 ]);
 const group=model.scene,shell=group.getObjectByName('shell');
 group.updateMatrixWorld(true);
 const corners=[];
 const point=new THREE.Vector3();
 const falloff=(x,z,rx,rz)=>Math.exp(-((x/rx)**2+(z/rz)**2));
 for(const section of group.children){
  const action=({feed:'feed',bed:'bed',sofa:'rest'})[section.name]||'';
  section.traverse(o=>{
   if(!o.isMesh)return;
   o.userData.action=action;
   const old=o.material,key=old.name,source=maps[key];
   const glowing=['light','silk','shade'].includes(key);
   const attr=o.geometry.attributes.color;
   if(attr){
    const a=[];
    for(let i=0;i<attr.count;i++){
     const v=[attr.getX(i),attr.getY(i),attr.getZ(i)];
     const base=key==='linen'||key==='cream'?.13:.085;
     a.push(...v.map(c=>Math.min(1.25,base+Math.pow(c,.83)*1.06)));
    }
    const color=new THREE.Float32BufferAttribute(a,3);
    o.geometry.setAttribute('color',color);
    if(key==='wall'||key==='rug'||key==='floor'){
     const day=new Float32Array(a.length),evening=new Float32Array(a.length);
     for(let i=0;i<attr.count;i++){
      const {x,y,z}=point.fromBufferAttribute(o.geometry.attributes.position,i).applyMatrix4(o.matrixWorld);
      if(key==='wall'){
       const s=Math.max(falloff(x+4.43,y-3,.63,.85),falloff(x+.52,y-3,.63,.85))*(z<-3.98?1:0);
       for(let j=0;j<3;j++){
        day[i*3+j]=a[i*3+j]*.89+s*[.29,.17,.068][j];
        evening[i*3+j]=a[i*3+j]*.53+s*[.82,.49,.17][j]+.06;
       }
      }else{
       const depth=1-.54*falloff(x+2.64,z-.19,.92,.77)-.56*falloff(x+2.52,z+1.98,2.15,.41)
        -.48*falloff(x-2.7,z-.65,.44,.49)-.48*falloff(x-3.61,z-.65,.44,.49)
        -.51*falloff(x-.35,z+3.14,.51,.5)-.35*falloff(x-1.19,z-3.17,.62,.6);
       const u=z+.42*(x+4.8);
       const sun=THREE.MathUtils.smoothstep(u,1.32,1.56)*(1-THREE.MathUtils.smoothstep(u,3.23,3.6))*
        (1-THREE.MathUtils.smoothstep(x,-1.4,2.6))*(1-.91*falloff(x+2.26,z-.05,1.13,.71));
       for(let j=0;j<3;j++){
        day[i*3+j]=(a[i*3+j]*.85+sun*[.54,.44,.31][j])*depth;
        evening[i*3+j]=a[i*3+j]*depth*(.67+.41*falloff(x-1.15,z-3,1.9,1.5));
       }
      }
     }
     corners.push({color,day,evening});
    }
   }
   const mat=new THREE.MeshBasicMaterial({map:textures[source]||null,name:'oak-'+key,vertexColors:!!attr&&key!=='light',toneMapped:false,side:THREE.DoubleSide});
   palette.push({mat,key,glowing,base:old.color.clone(),source});
   o.material=mat;
   old.dispose();
  });
 }
 let colors={},dark=false;
 function finish(){
  for(const {color,day,evening} of corners){
   color.array.set(dark?evening:day);color.needsUpdate=true;
  }
  for(const {mat,key,glowing,base,source} of palette){
   const custom=colors[key==='linen'?'sofa':key];
   const c=mat.color;custom?c.set(custom):c.copy(base);
   if(source){
    const ref=new THREE.Color(mean[source]);
    c.r/=ref.r;c.g/=ref.g;c.b/=ref.b;
   }
   if(glowing)c.multiplyScalar(key==='silk'?1.96:1.85);
   if(dark){
    if(key==='silk')c.multiply(new THREE.Color(0x908da6));
    else if(!glowing)c.multiply(new THREE.Color(0xe8d9d0));
   }
  }
 }
 // Inner depth of the terracotta bowl beneath the moving kibbles.
 const inside=new THREE.Mesh(new THREE.CylinderGeometry(.26,.24,.069,36),new THREE.MeshBasicMaterial({color:0x653622,toneMapped:false}));
 inside.position.set(2.7,.225,.658);inside.userData.action='feed';group.add(inside);
 finish();
 return {group,inside(on){shell.visible=on},tint(prefs){colors=prefs;finish()},lighting(night){if(dark!==night){dark=night;finish()}}};
}
