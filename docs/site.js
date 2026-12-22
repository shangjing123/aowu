// 直接复用小屋心声和姿态图。介绍页不启动 WebGL、摄像头或模型服务。
import { createPetVoice } from './app/pet-voice.js'
const one = s => document.querySelector(s)
const voice = createPetVoice()
const short = matchMedia('(prefers-reduced-motion: reduce)')
const pose = one('.pose')
let turn = 0, reset
function react(play) {
  clearTimeout(reset)
  const cue = play ? 'caught' : turn++ % 2 ? 'wander' : 'pet'
  const line = cue === 'wander' ? voice.next() : voice.react({cue})
  one('#voice').textContent = line.text
  pose.dataset.mood = play ? 'run' : 'happy'
  if (!short.matches) {
    pose.animate([{transform:'translateY(0)'},{transform:'translateY(-4%) rotate(-3deg)'},{transform:'translateY(0)'}],{duration:460,easing:'ease-out'})
    if(play) one('.ball').animate([{transform:'translateX(0)'},{transform:'translate(180%,-130%) rotate(185deg)'},{transform:'translateX(0)'}],620)
  }
  reset = setTimeout(()=>{pose.dataset.mood=''},1350)
}
one('.pat').onclick = one('.dog').onclick = ()=>react(false)
one('.ball').onclick = ()=>react(true)

const choices = [...document.querySelectorAll('[data-page]')]
for (const button of choices) {
  button.onclick = () => {
    const id = button.dataset.page
    for (const b of choices) {
      b.setAttribute('aria-pressed', String(b===button))
      document.getElementById(b.dataset.page+'-story').hidden = b!==button
    }
    const screen = one('.device img')
    screen.alt = one('#'+id+'-story a').textContent.trim()
    screen.src = 'assets/' + id + '.jpg'
    one('.device').href = 'app/#' + id
  }
}
