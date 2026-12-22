// Logical public rooms share the existing UID-scoped presence rules.
const islandServers = [
  {name:'Sunset Coast',colors:['#261454','#7651b4','#ff8198','#ffce95','#2499ac'],sea:0x268eac},
  {name:'Midnight City',colors:['#030521','#0e1255','#352284','#b150bf','#182756'],sea:0x152968},
  {name:'Aurora Shores',colors:['#071436','#114687','#12bdb0','#aaefec','#197da7'],sea:0x097c92}
];
let activeServer=0, serverCounts=null;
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
  document.getElementById('serverNote').textContent=serverCounts?'Public rooms · Join the same room as your friends.':'Local preview · Connect and sign in for live player counts.';
  serverButtons.forEach((button,i)=>{
    button.setAttribute('aria-pressed',String(i===activeServer));
    button.lastElementChild.textContent=(i===activeServer?'✓ Here':'Join')+(serverCounts?` · ${serverCounts[i]} online`:'');
  });
}
function serverPeers(all){
  const counts=islandServers.map(()=>0), peers=Object.create(null);
  for(const [id,p] of Object.entries(all)){
    if(!Number.isFinite(p?.x)||!Number.isFinite(p.z))continue;
    const index=Number.isInteger(p.server)&&islandServers[p.server]?p.server:0;
    counts[index]++;
    if(index===activeServer)peers[id]=p;
  }
  serverCounts=room?.online?counts:null;
  if(serverBox.open)renderServers();
  return peers;
}
document.getElementById('serverMenu').onclick=()=>{renderServers();serverBox.showModal();};
