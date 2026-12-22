import test from 'node:test';
import assert from 'node:assert/strict';
import {isolateForeground} from '../docs/app/mask.js';
const rect=(a,w,x,y,ww,hh)=>{for(let yy=y;yy<y+hh;yy++)for(let xx=x;xx<x+ww;xx++)a[yy*w+xx]=1;};
test('keeps only the connected selected pet',()=>{const a=new Uint8Array(10000);rect(a,100,30,30,25,30);rect(a,100,70,70,20,20);const out=isolateForeground(a,100,100,{x:.4,y:.4});assert.equal(out.reduce((s,v)=>s+v,0),750);assert.equal(out[7575],0);});
test('rejects a point outside the foreground',()=>{const a=new Uint8Array(10000);rect(a,100,30,30,25,30);assert.throws(()=>isolateForeground(a,100,100,{x:.1,y:.1}),/背景/);});
test('rejects an almost full-frame background region',()=>{assert.throws(()=>isolateForeground(new Uint8Array(10000).fill(1),100,100,{x:.5,y:.5}),/背景/);});
test('rejects a background wrapping around the photo edges',()=>{const a=new Uint8Array(10000).fill(1);for(let y=15;y<85;y++)for(let x=15;x<85;x++)a[y*100+x]=0;assert.throws(()=>isolateForeground(a,100,100,{x:.03,y:.03}),/背景/);});
test('rejects isolated noise instead of saving an empty sticker',()=>{const a=new Uint8Array(10000);rect(a,100,40,40,4,4);assert.throws(()=>isolateForeground(a,100,100,{x:.41,y:.41}),/背景/);});
