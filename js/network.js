// Public, transient messages travel only on the sender's authenticated lobby row.
const community=document.getElementById('community'), liveHud=document.getElementById('liveHud');
const phrases=['Nice kit!','Good game!','Meet at the plaza','Ready for a duel?','Let’s dance!'];
const broadcasts=['Coin Rain','Double XP','Treasure Hunt','Disco Party','Creator Meet','Meteor Shower'];
let onlineRows={},signal=null,party='',members=[],broadcast=null,live=null,markers=[],ownerHere=false;
const seenSignals=new Map(),requests=new Map();
function partyAdmit(id){
  if(party!==currentUser.uid || members.length>=6 || members.includes(id) || requests.get('party:'+id)<Date.now() || !requests.has('party:'+id))return;
  members.push(id);requests.delete('party:'+id);
}
legends.following??=[];
function networkPayload(){
  return {master:career.claimed.includes(3),signal,party,members,live:broadcast};
}
function pushNetwork(){if(room?.active)publishPlayer(room);}
function sendSignal(to,type,value=0){
  if(type==='friend'||type==='party')requests.set(type+':'+to,Date.now()+30000);
  signal={to,type,value,time:Date.now()};pushNetwork();
}
function actionButton(parent,title,handler){
  const b=document.createElement('button');b.className='btn ghost sm';b.textContent=title;b.onclick=handler;parent.append(b);return b;
}
function profileActions(uid,body,dialog){
  const data=onlineRows[uid],text=document.createElement('p');
  const look=verifiedLook(data?.look||{},uid);
  const outfit=Object.entries(gear).map(([slot,list])=>list[look[slot]]?.[0]).filter(n=>n&&n!=='None');
  const jersey=kits.find(k=>k[1]===data?.color);
  text.textContent='Wearing · '+[jersey?.[0],...outfit].filter(Boolean).join(' / ');body.append(text);
  if(!legends.friends[uid])actionButton(body,'Request friendship',()=>{sendSignal(uid,'friend');dialog.close();});
  if([giftAdminUid,lightUid,spyzoUid,jackpotUid].includes(uid)){
    actionButton(body,legends.following.includes(uid)?'Unfollow':'Follow creator',()=>{
      const i=legends.following.indexOf(uid);if(i<0)legends.following.push(uid);else legends.following.splice(i,1);
      save();dialog.close();
    });
  }
  actionButton(body,'Invite to party',()=>{
    if(party && party!==currentUser.uid || members.length>=6)return showToast('Only leaders with space can invite.');
    if(!party){party=currentUser.uid;members=[party];}
    sendSignal(uid,'party');dialog.close();
  });
  for(const [i,p] of phrases.entries())actionButton(body,p,()=>{sendSignal(uid,'say',i);dialog.close();});
}
function syncCommunity(rows){
  onlineRows=rows;
  const me=currentUser.uid;
  const host=rows[giftAdminUid];
  const here=!!host && (host.server??0)===activeServer;
  if(here&&!ownerHere){setTimeout(()=>blueBurst(me===giftAdminUid?player:otherPlayers[giftAdminUid]),150);}
  ownerHere=here;
  const event=host?.social?.live;
  if(event && Number.isInteger(event.type) && broadcasts[event.type] && Number.isFinite(event.time) && Math.abs(Date.now()-event.time)<120000){
    if(live?.time!==event.time)startLive(event);
  }else if(live)startLive(null);
  if(party===me)members=members.filter(id=>id===me||rows[id]?.social?.party===me);
  else if(party){
    const roster=rows[party]?.social?.members;
    if(!Array.isArray(roster)||!roster.includes(me)){
      if(signal?.type!=='join'||Date.now()-signal.time>5000)party='';
    }
  }
  for(const [uid,data] of Object.entries(rows)){
    const msg=data?.social?.signal;
    if(!msg||uid===me||msg.to!==me||!Number.isFinite(msg.time)||Math.abs(Date.now()-msg.time)>30000||seenSignals.get(uid)===msg.time)continue;
    seenSignals.set(uid,msg.time);
    const name=String(data.name||'Player').slice(0,24);
    if(msg.type==='say' && Number.isInteger(msg.value)&&phrases[msg.value])showToast(`${name}: ${phrases[msg.value]}`);
    if(msg.type==='friend'||msg.type==='party'||msg.type==='invite'){
      const invite=msg.type;
      const row=document.createElement('div');row.textContent=name+' · '+({friend:'Friend request',party:'Party invite',invite:'Server invite'})[invite];
      const inbox=document.getElementById('islandInbox');inbox.append(row);showToast('New invite · Open Social');
      actionButton(row,'Accept',()=>{
        row.remove();if(!onlineRows[uid])return;
        if(invite==='friend'){legends.friends[uid]=name;save();sendSignal(uid,'accepted');}
        else{
          if(room?.duel)return;
          if(invite==='party'){party=uid;members=[];sendSignal(uid,'join');}
          serverButtons[onlineRows[uid].server??0]?.click();document.getElementById('islandTools').close();
        }
      });
      actionButton(row,'Decline',()=>row.remove());setTimeout(()=>row.remove(),30000);
    }
    if(msg.type==='accepted'&&requests.get('friend:'+uid)>Date.now()){requests.delete('friend:'+uid);legends.friends[uid]=name;save();showToast(name+' accepted!');}
    if(msg.type==='join')partyAdmit(uid);
  }
  const dance=rows[party]?.social?.signal;
  if(party && dance?.type==='dance' && Number.isFinite(dance.time)&&Math.abs(Date.now()-dance.time)<2800 && rows[party]?.social?.members?.includes?.(me) && player.move?.time!==dance.time){
    player.move={id:0,time:dance.time};
  }
}
function stopCommunity(){
  signal=broadcast=null;party='';members=[];onlineRows={};ownerHere=false;startLive(null);seenSignals.clear();requests.clear();
  document.getElementById('islandInbox').replaceChildren();
}
function communityView(){
  community.replaceChildren();
  if(!room?.active)return;
  const rows=Object.entries(onlineRows).filter(([,p])=>Number.isFinite(p?.x));
  const heading=document.createElement('h3');heading.textContent='Online leaderboard · match wins';community.append(heading);
  const wins=p=>Number.isSafeInteger(p.profile?.wins)?p.profile.wins:0;
  rows.sort((a,b)=>wins(b[1])-wins(a[1])).forEach(([uid,p],i)=>{
    const row=document.createElement('div');row.className='tableLine';
    row.textContent=`${i+1}. ${legends.following.includes(uid)?'★ ':''}${String(p.name).slice(0,24)} · ${wins(p)} W`;
    if(uid!==currentUser.uid)actionButton(row,'Invite to server',()=>{sendSignal(uid,'invite');showToast('Invitation sent');});
    community.append(row);
  });
  if(party){
    const group=onlineRows[party]?.social?.members;
    const names=Array.isArray(group)?group.slice(0,6).map(id=>onlineRows[id]?.name).join(' · '):'';
    community.append('Party · '+names);
    if(party===currentUser.uid)actionButton(community,'Group dance',()=>{sendSignal(party,'dance');document.getElementById('islandTools').close();});
    actionButton(community,'Leave party',()=>{party='';members=[];pushNetwork();communityView();});
  }
}
setInterval(()=>{
  if(live && Date.now()-live.time>=120000)startLive(null);
  if(broadcast && Date.now()-broadcast.time>=120000){broadcast=null;pushNetwork();}
},1000);
document.getElementById('islandSocial').addEventListener('click',communityView);
document.getElementById('eclipseSuit').onclick=()=>equipRoyal(eclipse);
document.getElementById('ownerSuit').onclick=()=>equipRoyal({Boots:7,Hats:8,Back:4,Effect:5});
function equipRoyal(set){
  if(currentUser?.uid!==giftAdminUid)return;
  Object.assign(wardrobe.look,set,{Trail:0});pass.kit=16;
  wearJersey(player,kits[16][1]);wearJersey(mannequin,kits[16][1]);dressAvatar(player,verifiedLook(wardrobe.look,currentUser.uid));save();showGear(category);
};
const consoleBox=document.getElementById('eventConsole');
for(const [type,title] of [...broadcasts,'Stop event'].entries())actionButton(consoleBox,title,()=>{
  if(currentUser?.uid!==giftAdminUid || !room?.active)return;
  if(type===4)player.group.position.set(0,0,0);
  broadcast=type===6?null:{type,time:Date.now()};pushNetwork();adminDialog.close();
});
function startLive(event){
  for(const m of markers){scene.remove(m);m.geometry.dispose();m.material.dispose();}
  markers=[];live=event;liveHud.textContent='';window.liveBonus=live?.type===1;
  document.getElementById('floor').classList.toggle('disco',live?.type===3);
  if(!live || ![0,2,5].includes(live.type))return;
  const count=live.type===2?5:18;
  for(let i=0;i<count;i++){
    if(S.liveLoot?.time===event.time && S.liveLoot.ids.includes(i))continue;
    const geo=live.type===2?new THREE.BoxGeometry(1,.8,.8):new THREE.IcosahedronGeometry(.56,1);
    const mesh=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:live.type===5?0xff572c:0xffda41}));
    mesh.position.set(((i*17+11)%65)-32,1,((i*11+3)%37)-14);mesh.userData.index=i;scene.add(mesh);markers.push(mesh);
  }
}
function animateLive(now){
  if(!live)return;
  const remaining=120000+live.time-Date.now();if(remaining<=0){startLive(null);return;}
  const host=onlineRows[giftAdminUid];
  const hint=live.type===4?` · Meet at ${islandServers[host?.server]?.name||'Sunset Coast'} plaza`:markers.length?` · Collect ${markers.length} drops`:'';
  const text=`${broadcasts[live.type]} · ${Math.ceil(remaining/1000)}s${hint}`;
  if(liveHud.textContent!==text)liveHud.textContent=text;
  for(const m of [...markers]){
    const i=m.userData.index;
    m.rotation.y=now/450;m.position.y=live.type===2 ? .5 : Math.max(.7,12-(Date.now()-live.time-i*240)/190);
    if(m.position.distanceTo(player.group.position)>1.8)continue;
    if(S.liveLoot?.time!==live.time)S.liveLoot={time:live.time,ids:[]};
    S.liveLoot.ids.push(i);const prize=live.type===2?250:50;S.coins+=prize;save();renderCoins();showToast(`+${prize} coins`);
    scene.remove(m);m.geometry.dispose();m.material.dispose();markers.splice(markers.indexOf(m),1);
  }
}
