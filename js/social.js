const reactions=['Dance','Wave','Flex','Backflip','Salute','Heart','Freeze','Helicopter','Moon jump','Shuffle'];
const wheel=document.getElementById('emotes');
wheel.innerHTML='<h2>Emotes</h2>'+reactions.map((r,i)=>`<button class="btn ghost" data-move="${i}">${['♫','👋','💪','↻','🫡','♥','❄','🌀','🚀','⚡'][i]} ${r}</button>`).join('')+'<button class="btn">Close</button>';
function openWheel(){if(player && !document.querySelector('dialog[open]'))wheel.showModal();}
document.getElementById('emoteBtn').onclick=openWheel;
window.addEventListener('keydown',e=>{if(!e.repeat && e.key.toLowerCase()==='q' && document.querySelector('#v-lobby.on')) openWheel();});
wheel.onclick=e=>{
  if(!e.target.matches('button'))return;
  wheel.close();
  if(!e.target.dataset.move)return;
  player.move={id:Number(e.target.dataset.move),time:Date.now()};
  if(room?.active)publishPlayer(room);
};
function animateLook(a){
  const {group,armL,armR,move}=a;
  const t=move?(Date.now()-move.time)/1000:4;
  const active=t>=0&&t<3&&reactions[move.id];
  if(!active && !a.acting)return;
  a.acting=!!active;
  group.rotation.set(0,0,0);armL.rotation.z=armR.rotation.z=0;
  if(!active){a.nameText.data=a.name;group.position.y=0;return;}
  a.nameText.data=`${a.name} · ${active}`;
  if(reducedMotion.matches)return;
  const beat=Math.sin(t*10);
  switch(move.id){
    case 0: group.rotation.z=.22*beat;armL.rotation.z=-2-beat;armR.rotation.z=2-beat;break;
    case 1: armR.rotation.z=2.5+beat*.5;break;
    case 2: armL.rotation.z=-2;armR.rotation.z=2;group.rotation.y=beat*.25;break;
    case 3: group.rotation.x=-Math.PI*2*t;group.position.y=2*Math.abs(Math.sin(t*Math.PI));break;
    case 4: armR.rotation.z=3;break;
    case 5: armR.rotation.z=3.65;armL.rotation.z=-3.65;break;
    case 7: group.rotation.y=t*Math.PI*3;armL.rotation.z=-1.55;armR.rotation.z=1.55;break;
    case 8: group.position.y=2.6*Math.sin(t*Math.PI/3);group.rotation.y=t*Math.PI*2/3;armR.rotation.z=2.9;break;
    case 9: group.rotation.z=beat*.3;group.rotation.y=Math.cos(t*10)*.55;group.position.y=.32*Math.abs(beat);armL.rotation.z=-1+beat;armR.rotation.z=1+beat;break;
    case 6: armR.rotation.z=Math.PI/2;armL.rotation.z=-Math.PI/2;break;
  }
}
function publicStats(){
  return {club:identity.name,badge:identity.badge,division:divisions[division()],level:level(),wins:record.win,losses:record.loss,top:roster().sort((a,b)=>b.rating-a.rating).slice(0,3).map(p=>p.name).join(' · ')};
}
function profileOf(uid){
  const self=!uid, avatar=self?player:otherPlayers[uid];
  if(!avatar)return showToast('Avatar unavailable.');
  const data=self?publicStats():duelPeers[uid]?.profile||{};
  const dialog=document.getElementById('profileBox'),body=document.getElementById('profileData');
  body.replaceChildren();
  function line(tag,text){const node=document.createElement(tag);node.textContent=text;body.append(node);}
  line('h2',avatar.name);
  // Render the player's current pose with the existing WebGL renderer.
  const previewScene=new THREE.Scene(),clone=avatar.group.clone();
  clone.position.set(0,0,0);clone.rotation.set(0,-.3,0);previewScene.add(clone,new THREE.AmbientLight(0xffffff,1.3));
  const cam=new THREE.OrthographicCamera(-2,2,2,-2,.1,15);cam.position.set(0,1.8,6);
  const size=renderer.getSize(new THREE.Vector2());
  const canvas=document.createElement('canvas');canvas.width=canvas.height=230;
  try {renderer.setSize(230,230,false);renderer.render(previewScene,cam);canvas.getContext('2d').drawImage(renderer.domElement,0,0,230,230);body.append(canvas);}
  finally {renderer.setSize(size.x,size.y,false);}
  line('h3',`${data.badge||'⚽'} ${data.club||'Club'} · ${data.division||'Unranked'}`);
  line('p',`Pass LV ${data.level||0} · ${data.wins||0} W / ${data.losses||0} L`);
  line('p',data.top||'No featured cards');
  if(!self){
    profileActions(uid,body,dialog);
    const friend=document.createElement('button');friend.className='btn ghost';
    const update=()=>{friend.textContent=legends.friends[uid]?'★ Remove friend':'☆ Add friend';};
    friend.onclick=()=>{if(legends.friends[uid])delete legends.friends[uid];else legends.friends[uid]=avatar.name;save();update();};
    if(legends.friends[uid]){update();body.append(friend);}
    const challenge=document.createElement('button');challenge.className='btn';challenge.textContent='Challenge';
    challenge.onclick=()=>{dialog.close();if(room?.ready&&!duelPeers[uid]?.duel)sendDuel(uid,room.list.push().key);};body.append(challenge);
  }else line('p','Friends on this device: '+(Object.values(legends.friends).join(', ')||'None yet'));
  dialog.showModal();
}
const eventNames=['Coin Rain','Golden Ball','Double XP','Blackout','Meteor Shower'];
const eventSlot=()=>Math.floor(Date.now()/180000);
const eventIndex=()=>eventSlot()%eventNames.length;
const eventBar=document.getElementById('eventBar');
function refreshEvent(){
  const index=eventIndex(), seconds=180-Math.floor(Date.now()/1000)%180;
  if(legends.slot!==eventSlot()){
    legends.slot=eventSlot();legends.collected=0;
    eventBar.innerHTML=`<b>LIVE · ${eventNames[index]}</b> <span></span> <button class="btn sm">Play event</button>`;
    eventBar.querySelector('button').onclick=playEvent;
  }
  eventBar.querySelector('span').textContent=`${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
  const action=eventBar.querySelector('button');
  action.disabled=index===2 || legends.collected>=1;
  action.textContent=index===2?'2× activity XP':legends.collected?'Collected':'Play event';
  document.getElementById('floor').classList.toggle('blackout',index===3);
}
function playEvent(){
  const slot=eventSlot(),index=eventIndex();
  if(legends.collected || slot!==legends.slot || index===2)return;
  const target=[8,1,0,5,6][index];
  screenBox.innerHTML=`<h2>${eventNames[index]}</h2><p>Catch ${target} targets in 12 seconds!</p><div id="hunt"></div>`;
  machine.showModal();
  const zone=document.getElementById('hunt');let hits=0,steps=0;
  const timer=setInterval(()=>{
    if(!machine.open||!zone.isConnected||slot!==eventSlot()||++steps>40||hits>=target){
      clearInterval(timer);if(hits<target)zone.textContent='Time up! Try again.';return;
    }
    if(index===1 && steps!==1)return;
    const ball=document.createElement('button');ball.textContent=['🪙','🟡','','💎','☄️'][index];
    ball.style.left=Math.random()*82+'%';ball.style.top=Math.random()*76+'%';
    if(index!==3 && index!==1) ball.className='falling';
    if(index===1){ball.style.fontSize='18px';ball.style.opacity='.65';}
    ball.onclick=()=>{
      if(slot!==eventSlot()||legends.collected||!ball.isConnected)return;
      ball.remove();hits++;
      if(hits===target){
        clearInterval(timer);legends.collected=1;S.coins+=300;applyXP(30);refreshEvent();zone.textContent='Event complete · +300 coins · +30 XP';
      }
    };
    zone.append(ball);setTimeout(()=>ball.remove(),index===1?12000:1500);
  },300);
}
// Rebuild the clock even when returning during the same saved time slot.
if(legends.slot===eventSlot()){
  const claimed=legends.collected;legends.slot=null;refreshEvent();legends.collected=claimed;
}
refreshEvent();setInterval(refreshEvent,1000);
