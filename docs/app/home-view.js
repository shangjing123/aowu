// A local, muted loop stands in for the room camera. The dog and the journal
// always belong to the same simulation, whichever lens is on screen.
export function createHomeView({getRoom,refresh,toast}){
 const el=s=>document.querySelector(s), wrap=el('#room-wrap');
 const film=el('#sunroom'), play=el('#start-room-film');
 const picker=el('.lens-picker'),menu=el('#lens-strip'),trigger=el('#choose-view');
 function toggle(open){
  menu.hidden=!open;trigger.setAttribute('aria-expanded',String(open));
 }
 trigger.onclick=()=>toggle(menu.hidden);
 document.addEventListener('pointerdown',e=>{if(!menu.hidden&&!picker.contains(e.target))toggle(false)},true);
 document.addEventListener('focusin',e=>{if(!picker.contains(e.target))toggle(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!menu.hidden){toggle(false);trigger.focus({preventScroll:true})}});
 const modes=[...wrap.querySelectorAll('[data-camera]')];
 const feed=el('.tool-dock [data-action="feed"]'),nap=el('.tool-dock [data-action="rest"]');
 let mode='pet',shot='',visible=false,failed=false,skipping=false,playing=false;
 const live=()=>mode==='live';
 const showing=()=>live()&&(!shot||skipping);
 function playback(){
  const run=showing()&&visible&&!document.hidden;
  if(!run){playing=false;film.pause();play.hidden=true;return}
  if(playing||failed)return;
  playing=true;
  if(!film.hasAttribute('src'))film.src='assets/portal/sunroom.mp4?v=21';
  film.muted=true;
  film.play().catch(error=>{
   if(error.name==='AbortError'||!showing()||document.hidden||!visible)return;
   playing=false;
   if(!failed)play.hidden=false;
  });
 }
 film.addEventListener('playing',()=>{play.hidden=true});
 film.addEventListener('error',()=>{
  failed=true;playing=false;play.hidden=false;play.textContent='重新加载实景';
  if(showing())toast('视频加载失败，暂时显示客厅封面');
 });
 play.onclick=()=>{failed=false;playing=false;if(film.error)film.load();play.hidden=true;playback()};
 document.addEventListener('visibilitychange',playback);
 function paint(){
  const active=skipping?'':shot;
  wrap.dataset.source=mode;
  wrap.dataset.shot=active;
  wrap.classList.toggle('film-on',showing());
  for(const button of modes)button.setAttribute('aria-pressed',String(button.dataset.camera===mode));
  for(const [button,action,label,stop] of [[feed,'meal','喂食','停止'],[nap,'nap','小睡','唤醒']]){
   button.setAttribute('aria-pressed',String(active===action));
   button.querySelector('span').textContent=active===action?stop:label;
  }
  playback();
 }
 function select(next){
  toggle(false);
  if(mode===next){
   if(live()&&shot){skipping=true;paint();refresh()}
   return;
  }
  if(!['pet','room','live'].includes(next))return;
  const wasWide=mode==='room';
  mode=next;skipping=live()&&!!shot;
  if(wasWide!==(mode==='room'))getRoom()?.frameRoom(mode==='room');
  wrap.dataset.lens=mode==='room'?'room':'pet';
  paint();refresh();
 }
 function action(cmd){
  const room=getRoom();
  if(!room){toast('小屋正在加载，稍后再试');return}
  const stop=(!skipping&&shot===(cmd==='feed'?'meal':'nap'));
  skipping=false;
  if(room.command(stop?'resume':cmd)===false)toast('暂时走不过去，请换个位置');
  paint();refresh();
 }
 for(const button of modes)button.onclick=()=>{
  select(button.dataset.camera);trigger.focus({preventScroll:true});
 };
 paint();
 return {select,action,live,showing,wide:()=>mode==='room',
  scene(action){
   if(shot===action)return;
   shot=action;skipping=false;paint();refresh(false);
  },
  setVisible(on){visible=on;if(!on)toggle(false);playback()},
  unavailable(){
   modes.filter(b=>b.dataset.camera!=='live').forEach(b=>b.hidden=true);
   picker.hidden=feed.hidden=nap.hidden=true;select('live');
  }
 };
}
