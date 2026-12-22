import test from 'node:test';
import assert from 'node:assert/strict';
import {sampleFloorColor} from '../docs/app/floor-color.js';
const image=(w,h,fn)=>{const a=new Uint8ClampedArray(w*h*4);for(let y=0;y<h;y++)for(let x=0;x<w;x++)a.set(fn(x,y),(y*w+x)*4);return a;};
test('floor sampling follows the selected region instead of the entire photo',()=>{const a=image(100,80,x=>x<50?[164,118,74,255]:[114,164,142,255]);assert.equal(sampleFloorColor(a,100,80,{x:.25,y:.5}),'#a4764a');assert.equal(sampleFloorColor(a,100,80,{x:.75,y:.5}),'#72a48e');});
test('edge selections stay inside the image',()=>{const a=image(10,10,()=>[204,182,139,255]);assert.equal(sampleFloorColor(a,10,10,{x:-.1,y:1.2}),'#ccb68b');});
test('isolated highlights do not distort a uniform floor patch',()=>{const a=image(20,20,()=>[120,100,80,255]);a.set([255,255,255,255],(10*20+10)*4);assert.equal(sampleFloorColor(a,20,20,{x:.5,y:.5}),'#786450');});
test('a fully transparent selection is rejected',()=>assert.throws(()=>sampleFloorColor(image(10,10,()=>[0,0,0,0]),10,10,{x:.5,y:.5}),/地板/));
