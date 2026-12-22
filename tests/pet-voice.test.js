import test from 'node:test'
import assert from 'node:assert/strict'
import {createPetVoice} from '../docs/app/pet-voice.js'

test('想念会接一句报平安，散步时不会一直催主人回家',()=>{
  const voice=createPetVoice()
  assert.match(voice.hello().text,/好想你/)
  assert.equal(voice.react({state:'walk'}),null)
  assert.match(voice.next().text,/慢慢忙/)
  const lines=new Set(Array.from({length:12},()=>voice.next().text))
  assert.equal(lines.size,12)
  for(const line of lines)assert.doesNotMatch(line,/演示|提示|记录|点击|mL|bpm|完成了一次/)
})
test('饿了、吃了两口、吃饱是三个不同的时刻，吃饱后不会马上喊饿',()=>{
  const voice=createPetVoice()
  assert.equal(voice.react({state:'walk',cue:'feed'},'有点饿').kind,'feed')
  assert.equal(voice.next(),null)
  assert.ok(voice.react({state:'eat'}).delay>0)
  assert.match(voice.next().text,/两口/)
  assert.equal(voice.react({state:'happy',finished:true}).kind,'full')
  assert.equal(voice.react({state:'walk',cue:'feed'},'吃饱了').kind,'sniff')
})
test('小睡时分清沙发和狗窝，睡着不继续闲聊，醒来才接话',()=>{
  for(const cue of ['rest','bed']){
    const voice=createPetVoice()
    const intro=voice.react({state:'walk',cue})
    assert.match(intro.text,cue==='rest'?/沙发/:/窝/)
    assert.equal(voice.react({state:'hop'}),null)
    assert.ok(voice.react({state:cue}).delay>0)
    assert.equal(voice.next().kind,cue==='rest'?'sleep':'nest')
    assert.equal(voice.next(),null)
    assert.equal(voice.react({state:'walk'}).kind,'wake')
  }
})
test('喂食和小睡可以中途取消，旧的跟进台词不会冒出来',()=>{
  const voice=createPetVoice()
  voice.react({state:'walk',cue:'feed'})
  voice.react({state:'eat'})
  assert.equal(voice.react({state:'idle'}).kind,'pause')
  assert.equal(voice.next().kind,'wander')
  voice.react({state:'walk',cue:'rest'})
  voice.react({state:'rest'})
  assert.equal(voice.react({state:'happy',cue:'pet'}).kind,'pet')
  assert.equal(voice.next().kind,'wander')
})
test('追球、接球、摸头有不同回应，连续互动会换说法',()=>{
  const voice=createPetVoice()
  assert.equal(voice.react({state:'walk',cue:'play'}).kind,'play')
  assert.equal(voice.react({state:'happy',cue:'caught'}).kind,'caught')
  const touch=()=>voice.react({state:'happy',cue:'pet'}).text
  assert.notEqual(touch(),touch())
})
