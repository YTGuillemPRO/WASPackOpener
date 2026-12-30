// Logical public rooms share the existing UID-scoped presence rules.
const islandServers = [
  {name:'Sunset Coast',colors:['#261454','#7651b4','#ff8198','#ffce95','#2499ac'],sea:0x268eac},
  {name:'Midnight City',colors:['#030521','#0e1255','#352284','#b150bf','#182756'],sea:0x152968},
  {name:'Aurora Shores',colors:['#071436','#114687','#12bdb0','#aaefec','#197da7'],sea:0x097c92}
];
let activeServer=0, serverCounts=null, directory=[], directoryKey='';
function clearDirectory(){
  serverCounts=null;directory=[];directoryKey='';
  document.getElementById('islandFriends').replaceChildren();
  if(serverBox.open)renderServers();
}
const serverBox=document.getElementById('serverBox');
const serverName=document.getElementById('serverName');
serverName.textContent=islandServers[0].name;
const serverButtons=islandServers.map(({name,colors},i)=>{
  const button=document.createElement('button');
  button.style.setProperty('--accent',colors[3]);
  button.innerHTML=`<span>0${i+1}</span><b>${name}</b><small></small>`;
  button.onclick=()=>{
    if(i!==activeServer){
      if(room?.duel)return showToast('Finish your duel first.');
      activeServer=i;serverName.textContent=name;
      island?.theme(i);
      if(player) player.group.position.set(0,0,3);
      resetDuel();
      Object.keys(otherPlayers).forEach(removeAvatar);
      if(room?.active)publishPlayer(room);
      statusLobby();
    }
    serverBox.close();
  };
  document.getElementById('serverList').append(button);return button;
});
function renderServers(){
  const connected=room?.ready && room.active && room.online && !room.error;
  const action=document.getElementById('networkAction');
  action.hidden=!!connected;
  action.textContent=currentUser?'Reconnect':'Sign in';
  action.disabled=!currentUser && document.getElementById('signInBtn').disabled;
  document.getElementById('serverNote').textContent=!currentUser?(action.disabled?'Firebase unavailable. Check your connection and reload.':'Sign in with separate accounts to see each other.'):
    room?.error || (!connected?'Waiting for Firebase…':`Connected as ${currentUser.displayName || 'Player'} · ${islandServers[activeServer].name}`);
  const gifting=typeof canOpenGifts==='function' && canOpenGifts(currentUser?.uid) && !adminOpen.hidden;
  const next=JSON.stringify([gifting,!!connected,activeServer,directory.map(p=>[p.id,p.name,p.index])]);
  if(next!==directoryKey){
    directoryKey=next;
    const list=document.getElementById('islandFriends');
    list.textContent=!connected?'Not connected':directory.length?'':'No other players online. Use different accounts.';
    if(connected)for(const {id,name,index} of directory){
      const b=document.createElement('button');b.className='btn ghost sm';
      b.textContent=`${name} · ${islandServers[index].name} · ${index===activeServer?'Meet':'Join'}`;
      b.onclick=()=>{
        const friend=directory.find(p=>p.id===id);
        if(!friend || !player || !room?.active || room.duel)return;
        serverButtons[friend.index].click();
        island.meet(friend.x,friend.z);
        publishPlayer(room);
      };
      if(gifting && index===activeServer){
        const row=document.createElement('div'), gift=document.createElement('button');
        row.className='parkRow';gift.className='parkGift';gift.textContent='Gift';
        gift.onclick=()=>openGiftMenu(id);
        row.append(b,gift);list.append(row);
      }else list.append(b);
    }
  }
  serverButtons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===activeServer));
    button.lastElementChild.textContent=(i===activeServer?'✓ Here':'Join')+(serverCounts?` · ${serverCounts[i]} online`:'');
  });
}
function serverPeers(all){
  const counts=islandServers.map(()=>0), peers=Object.create(null);
  directory=[];
  for(const [id,p] of Object.entries(all)){
    if(!Number.isFinite(p?.x)||!Number.isFinite(p.z))continue;
    const index=Number.isInteger(p.server)&&islandServers[p.server]?p.server:0;
    counts[index]++;
    if(id!==currentUser?.uid)directory.push({id,index,name:String(p.name||'Player').slice(0,24),x:p.x,z:p.z});
    if(index===activeServer)peers[id]=p;
  }
  serverCounts=room?.online?counts:null;
  if(serverBox.open)renderServers();
  return peers;
}
document.getElementById('serverMenu').onclick=()=>{renderServers();serverBox.showModal();};
document.getElementById('networkAction').onclick=()=>{
  if(!currentUser){serverBox.close();document.getElementById('signInBtn').click();return;}
  leaveLobby();syncLobby();renderServers();
};
