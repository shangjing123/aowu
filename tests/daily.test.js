import test from 'node:test';
import assert from 'node:assert/strict';
import {dateKey,moveDay,dailyView,dayTheme,monthGrid} from '../docs/app/daily.js';
import {classify,reply} from '../docs/app/companion.js';
import {createCorgi} from '../docs/app/corgi.js';
import * as THREE from '../docs/app/vendor/three.module.js';

const dataset=()=>({events:[],care:{},records:[],plans:[],profile:{name:'小宝'}});
const then=new Date(2026,11,12,16,0,0),day=dateKey(then);
const at=(d,h)=>new Date(2026,11,d,h,0,0).toISOString();

test('mode follows device time at the boundaries, with pinned manual overrides',()=>{
 const mode=(hour,setting='auto')=>dayTheme(setting,new Date(2026,3,6,hour,0));
 assert.deepEqual([mode(6),mode(7),mode(18),mode(19),mode(23,'day'),mode(9,'night')],['night','day','day','night','day','night']);
});
test('calendar respects Monday first, leap years and month changes',()=>{
 assert.equal(monthGrid('2024-02')[3],'2024-02-01');
 assert.equal(monthGrid('2024-02').at(-1),'2024-02-29');
 assert.equal(moveDay('2027-01-01',-1),'2026-12-31');
});
test('sum food and water, take last pulse and hunger, carry target but do not count scene events',()=>{
 const d=dataset();
 d.events=[
  {kind:'check',at:at(11,22),water:220,goal:550},
  {kind:'check',at:at(12,9),water:180,meal:30,heart:77,hunger:'很饿'},
  {kind:'check',at:at(12,12),water:190,meal:25,heart:81,hunger:'吃饱了',savedAt:2},
  {kind:'check',at:at(12,12),heart:75,savedAt:1},
  {kind:'scene',at:at(12,14),title:'到粮碗旁吃饭了'},
  {kind:'check',at:at(12,21),water:150}
 ];
 d.care.log=[{kind:'food',at:at(11,14),value:{remainingKg:1,dailyGrams:100,recordedAt:at(11,14)}}];
 d.records=[{id:'p',title:'照片',date:day,createdAt:at(12,15)}];
 d.plans=[{id:'m',date:day,title:'复诊'}];
 const v=dailyView(day,d,then);
 assert.deepEqual([v.water,v.waterText,v.grams,v.heart,v.hunger,v.food.daysLabel],[370,'还差 180 mL',55,81,'吃饱了',9]);
 assert.equal(v.timeline.length,6);
 assert.equal(v.timeline[0].record,'p');
 assert.equal(v.timeline.at(-1).plan,'m');
 assert.equal(dailyView(moveDay(day,-1),d,then).water,220);
});
test('missing readings stay empty, explicit zero counts, past dates do not leak new stock or health',()=>{
 const d=dataset();
 d.events=[{kind:'check',at:at(12,9),water:0,meal:0}];
 d.care={health:{updatedAt:at(12,11),state:'well',energy:4},food:{recordedAt:at(12,11),dailyGrams:120,remainingKg:1}};
 const before=dailyView(moveDay(day,-1),d,then),today=dailyView(day,d,then);
 assert.equal(before.food.configured,false);
 assert.equal(before.heart,null);assert.equal(before.water,null);assert.equal(before.health,undefined);
 assert.equal(today.water,0);assert.equal(today.grams,0);assert.equal(today.health.energy,4);
});
test('prompts are routed to appropriate record or care topics',()=>{
 for(const [q,key] of Object.entries({'今天喝够水了吗':'water','狗粮还剩几天':'stock','今天状态怎么样':'status','在家怎么玩':'play','下次复诊':'plan','心率怎么样':'heart','小狗为什么不吃东西':'ill','能吃葡萄吗':'foodsafe','要喂多少克':'nutrition'}))assert.equal(classify(q),key,q);
});
test('pet chat uses local days and carries a follow-up without reusing stale answers',()=>{
 const d=dataset(),today=dateKey(),yesterday=moveDay(today,-1);
 d.events=[{kind:'check',at:yesterday+'T07:00',water:260,goal:400},{kind:'check',at:today+'T00:00',water:430}];
 const answer=reply('今天喝够了吗',d),prior=reply('昨天呢',d,answer);
 assert.match(answer.text,/已达目标/);assert.match(prior.text,/还差 140 mL/);assert.equal(prior.day,yesterday);
 assert.equal(reply('今天呢',d,prior).day,today);
 assert.equal(reply('小狗误食了巧克力',d).key,'urgent');
 assert.equal(reply('小狗需要吃什么药',d).key,'med');
});
test('walking through frame 6 never switches the sprite to sleeping scale',async t=>{
 const previous=globalThis.document;
 globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})};
 t.after(()=>{if(previous)globalThis.document=previous;else delete globalThis.document});
 t.mock.method(THREE.TextureLoader.prototype,'loadAsync',async()=>new THREE.Texture());
 const pet=await createCorgi(),sprite=pet.group.children.find(c=>c.isSprite);
 const widths=new Set(),heights=new Set(),uv=new Set();
 for(let i=0;i<16;i++){
  pet.update({state:'walk',time:(i+.2)/12,speed:2,cameraAngle:0});
  widths.add(sprite.scale.x);heights.add(sprite.scale.y);uv.add(sprite.material.map.offset.toArray().join(','));
  assert.ok(sprite.center.y>.07&&sprite.center.y<.12);
 }
 assert.equal(uv.size,8);assert.equal(widths.size,1);assert.equal(heights.size,1);
 pet.update({state:'rest',time:2,speed:0,cameraAngle:0});
 assert.ok(!heights.has(sprite.scale.y));pet.dispose();
});

