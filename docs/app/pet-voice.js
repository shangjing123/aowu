// 小宝只替虚拟小屋里的自己说话。台词不读写健康档案，也不复述传感器数值。
const lines = {
  hello: ['主人，我好想你，什么时候能回来？'],
  wait: ['你慢慢忙呀，我在家乖乖等你。'],
  wander: [
    '我去闻闻，今天家里有什么新味道。',
    '主人，我最喜欢趴在你常坐的地方。',
    '我一想到你，尾巴就摇个不停。',
    '听见钥匙响，我的耳朵就竖起来啦。',
    '我想把小球叼给你。回来陪我玩一会儿吧？',
    '主人，我把沙发分你一半，好不好？',
    '我把下巴搁你膝盖上，你帮我挠挠好不好？',
    '我有点想你啦，回来让我蹭蹭你吧。',
    '我在家好好的，主人，记得也歇一会儿哦。',
    '我认得你的脚步声，隔着门也认得！',
    '我想跟你去散步，走我们最喜欢的那条路。',
    '等你开门，我要第一个跑过去抱你！'
  ],
  feed: ['我饿了，我去吃点东西。', '主人，我肚子咕噜咕噜叫了，开饭啦！', '我闻到饭香啦，先去吃两口！'],
  sniff: ['主人，碗里好香呀，我再去尝一小口。', '我去看看，碗底还有没有小碎渣。', '我不太饿，就是想去闻一闻嘛。', '嘿嘿，我还想再嚼两颗。'],
  eat: ['我吃了两口，有点干，等会儿想喝水。', '咔嚓咔嚓……主人，明天能吃罐头吗？', '我慢慢嚼呢，这次没吃那么急！'],
  full: ['我吃饱啦！鼻子上是不是还粘着一粒？', '嗝……主人，我的小肚子圆了。', '我吃好啦，最后一粒也被我找到了！'],
  rest: ['我困了，主人，我要去沙发上睡一会儿。', '主人，我眼皮打架了，去沙发上眯一会儿。', '啊呜……我想去沙发上窝一会儿。'],
  bed: ['我打哈欠啦，先回小窝睡一觉。', '主人，我想回窝里团成一小团。'],
  sleep: ['我给你留了个位置，回来挨着我坐吧。', '这里有你的味道，我就睡这儿啦。', '主人，等我睡醒再陪你哦……'],
  nest: ['我把鼻子藏好啦，晚安，主人。', '我窝好啦，梦里见，主人……'],
  wake: ['唔……我醒啦，先伸个大懒腰。', '主人，你猜我刚刚梦见谁了？', '刚才我梦见你带我出去玩了！'],
  pause: ['我先不吃啦，过来陪陪你。', '好啦，我等会儿再吃。'],
  change: ['我又不困啦，起来跟你玩。', '我过来啦，主人！'],
  play: ['主人，快看我！这次我一定接住！', '我来啦！球球别跑！'],
  caught: ['接住啦！主人，再扔一次嘛！', '我叼回来啦，快夸夸我！'],
  pet: ['主人，再摸摸我的耳朵嘛。', '嗯，就是这里……好舒服呀。', '我把脑袋凑过来啦，再摸一下好不好？']
}

// 每种动作单独轮换台词。返回 null 代表动作没有改变，不要打断正在读的那一句。
export function createPetVoice() {
  const indices = new Map()
  let phase = 'idle', follow = 'wait'
  function say(kind, delay = 6900) {
    const choices = lines[kind], index = indices.get(kind) || 0
    indices.set(kind, (index + 1) % choices.length)
    return {kind, text: choices[index], delay}
  }
  function next() {
    if (follow) {
      const kind = follow
      follow = ''
      return say(kind, phase === 'idle' ? 6900 : 0)
    }
    if (phase !== 'idle') return null
    return say('wander', 7700)
  }
  function react({state, cue, finished}, hunger) {
    const before = phase
    const immediate = (kind, target = 'idle') => {
      phase = target
      follow = ''
      return say(kind, target === 'idle' ? 6900 : 0)
    }
    if (finished) return immediate('full')
    if (cue === 'pet' || cue === 'caught') return immediate(cue)
    if (cue === 'feed') {
      const full = hunger === '吃饱了' || hunger === '刚刚好'
      return immediate(full ? 'sniff' : 'feed', 'feed')
    }
    if (cue === 'rest' || cue === 'bed' || cue === 'play') return immediate(cue, cue)
    // 路上先说打算，到了再接下一句。中途取消或改道会覆盖待说的内容。
    if (state === 'eat' || state === 'rest' || state === 'bed') {
      phase = state === 'eat' ? 'eating' : 'sleeping'
      follow = state === 'eat' ? 'eat' : state === 'bed' ? 'nest' : 'sleep'
      return {delay: state === 'eat' ? 2300 : 3100}
    }
    if (state === 'idle' || state === 'walk') {
      if (before === 'sleeping') return immediate('wake')
      if (before === 'rest' || before === 'bed') return immediate('change')
      if (before === 'eating' || before === 'feed') return immediate('pause')
      if (before === 'play') return immediate('wander')
    }
    return null
  }
  return {hello: () => say('hello', 5300), next, react}
}

// 试读不改变当前小屋的台词序列。
export function sampleVoice(){
  return lines.wander[Math.floor(Math.random()*lines.wander.length)]
}
