import test from 'node:test';
import assert from 'node:assert/strict';
import * as THREE from '../docs/app/vendor/three.module.js';
import {lensFor,petCamera,interior,eyeHeight} from '../docs/app/pet-view.js';

test('portrait and landscape lenses include the floor and respect a pinch',()=>{
 for(const a of [.43,.52,1,1.84,2.4]){
  assert.ok(lensFor(a)>=62&&lensFor(a)<=99);
  assert.ok(lensFor(a,1.4)<lensFor(a));
 }
});
test('eye height tracks the dog and panning does not translate it',t=>{
 const previous=globalThis.matchMedia;globalThis.matchMedia=()=>({matches:true});
 t.after(()=>{if(previous)globalThis.matchMedia=previous;else delete globalThis.matchMedia});
 const camera=new THREE.PerspectiveCamera(37,.47,.1,90),dog=new THREE.Group();
 dog.position.set(.66,0,3.12);
 const eyes=petCamera(camera,{clientWidth:390,clientHeight:844},dog);
 eyes.reset('peach');eyes.frame(1,0,0,0,0);
 assert.ok(eyeHeight>=.5&&eyeHeight<.65&&camera.rotation.x>0);
 assert.ok(camera.position.distanceTo(new THREE.Vector3(.66,eyeHeight,3.12))<1e-5);
 const before=eyes.yaw;
 eyes.pan(eyes.origin(),203,140);eyes.frame(1,1,0,0,0);
 assert.ok(eyes.yaw>before+.5);
 assert.equal(dog.position.z,3.12);
 dog.position.set(.26,.69,2.24);eyes.frame(1,2,2,0,0);
 assert.ok(camera.position.distanceTo(new THREE.Vector3(.26,.69+eyeHeight,2.24))<.001);
});
test('interior closes the ceiling and open sides and can be hidden for overview',()=>{
 const scene=new THREE.Scene(),shell=interior(scene,new Map());
 assert.equal(shell.visible,false);shell.visible=true;scene.updateMatrixWorld();
 for(const axis of [[1,0,0],[0,1,0],[0,0,1]]){
  const r=new THREE.Raycaster(new THREE.Vector3(0,eyeHeight,0),new THREE.Vector3(...axis));
  assert.ok(r.intersectObject(shell,true).length>0);
 }
});

