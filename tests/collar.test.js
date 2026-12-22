import test from 'node:test';
import assert from 'node:assert/strict';
import {createCollar} from '../docs/app/collar.js';
import {dailyView,dateKey,moveDay} from '../docs/app/daily.js';
import {reply} from '../docs/app/companion.js';

const now=new Date(2026,11,12,18,0),day=dateKey(now);
const empty=()=>dailyView(day,{events:[],care:{},plans:[],records:[]},now);

test('a new visitor sees a filled session-only collar demo',()=>{
 const raw=empty(),original=structuredClone(raw),collar=createCollar(true,now),v=collar.project(raw,now);
 assert.equal(v.health.score,96);
 assert.deepEqual([v.heart,v.water,v.target,v.grams,v.food.daysLabel],[82,420,600,95,14]);
 assert.equal(v.timeline.length,4);
 assert.ok(v.timeline.every(e=>e.kind==='collar'&&e.detail.includes('演示')));
 assert.deepEqual(raw,original);
 collar.enabled=false;
 assert.equal(collar.project(raw,now),raw);
});
test('movement changes pulse and steps, only completed meals add demo grams',()=>{
 const collar=createCollar(true,now),raw=empty(),initial=collar.snapshot();
 collar.motion({state:'walk',steps:7,moving:2},now);
 collar.beat();
 assert.equal(collar.snapshot().steps,initial.steps+7);
 assert.ok(collar.snapshot().pulse>initial.pulse);
 collar.motion({state:'eat'},now);
 assert.equal(collar.project(raw,now).hunger,'进食中');
 assert.equal(collar.project(raw,now).grams,95);
 collar.motion({state:'happy',finished:true},now);
 const after=collar.project(raw,now);
 assert.equal(after.grams,130);assert.equal(after.hunger,'吃饱了');
 assert.ok(after.food.remaining<2.46);
 assert.equal(after.food.remaining,collar.project(raw,now).food.remaining);
});
test('manual readings, true zero, owner stock and dates never get replaced',()=>{
 const collar=createCollar(true,now);
 const raw={...empty(),water:0,heart:77,grams:0,hunger:'刚刚好',health:{state:'watch',energy:3},food:{configured:true,remaining:1.2}};
 collar.motion({state:'happy',finished:true},now);
 const v=collar.project(raw,now);
 for(const k of ['water','heart','grams','hunger','health','food'])assert.deepEqual(v[k],raw[k]);
 assert.equal(collar.project({...raw,day:moveDay(day,-1)},now).demo,undefined);
 assert.equal(collar.project(empty(),new Date(2026,11,13,0,1)).demo,undefined);
});
test('answers disclose simulated pulse, and use manual readings when available',()=>{
 const collar=createCollar(),profile={name:'小宝'};
 const read=()=>collar.project({...empty(),day:dateKey()});
 assert.match(reply('心率是多少',{profile,read}).text,/演示心率为 82/);
 assert.doesNotMatch(reply('心率是多少',{profile,read:()=>collar.project({...empty(),day:dateKey(),heart:85})}).text,/演示/);
});

