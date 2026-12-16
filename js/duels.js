// Each player only writes to their own arcade presence. Scores are computed locally.
const duelBox = document.getElementById('duelBox');
const duelRound = document.getElementById('duelRound');
const challengers = document.getElementById('challengers');
const exitDuel = document.getElementById('exitDuel');
const directions = ['Left','Center','Right'];
let duelPeers = {}, duelTimer, opponentJoined = false, renderedRound = '', finished = false;
function resetDuel(){
  clearTimeout(duelTimer);
  if(room) delete room.duel;
  if(duelBox.open) duelBox.close();
  renderedRound=''; opponentJoined=false; finished=false;
  duelPeers={};
  challengers.textContent='Sign in and invite another player.';
}
function endDuel(reason){
  const peers=duelPeers;
  resetDuel();
  if(room?.active){publishPlayer(room); syncDuels(peers);}
  if(reason) showToast(reason);
}
exitDuel.onclick=()=>endDuel();
duelBox.oncancel=e=>{e.preventDefault();endDuel();};
function sendDuel(uid,id,declined=false){
  if(!room?.ready || !room.active || room.duel || !duelPeers[uid]) return;
  room.duel={to:uid,id,declined,moves:''};
  if(!declined){
    document.getElementById('duelOpponent').textContent=`vs ${otherPlayers[uid].name}`;
    duelRound.textContent='Waiting for your opponent…';
    exitDuel.textContent='Leave duel';
    duelBox.showModal();
  }
  duelTimer=setTimeout(()=>endDuel(declined?'':'Challenge expired'),declined?3000:30000);
  publishPlayer(room);
  syncDuels(duelPeers);
}
function syncDuels(peers){
  duelPeers=peers;
  const me=room.uid, mine=room.duel;
  if(!mine){
    const rows=[];
    for(const [uid,avatar] of Object.entries(otherPlayers)){
      const incoming=peers[uid]?.duel;
      const invite=incoming?.to===me && !incoming.declined && typeof incoming.id==='string';
      const row=document.createElement('div');
      row.textContent=(legends.friends[uid]?'★ ':'')+avatar.name;
      function control(label,action){
        const button=document.createElement('button');
        button.className='btn sm';button.textContent=label;button.onclick=action;row.append(button);
      }
      if(friendlyTrading && !legends.pending){
        if(peers[uid]?.partner===me)control('Review trade',()=>reviewTrade(uid,peers[uid].trade));
        else if(peers[uid]?.spares)control('Trade',()=>inviteTrade(uid));
      }
      control('Profile',()=>profileOf(uid));
      if(invite){
        control('Accept',()=>sendDuel(uid,incoming.id));
        control('Decline',()=>sendDuel(uid,incoming.id,true));
      }else if(!incoming) control('Challenge',()=>sendDuel(uid,room.list.push().key));
      else row.append(' · Busy');
      rows.push(row);
    }
    challengers.replaceChildren(...rows);
    if(!rows.length) challengers.textContent='Waiting for another player to join the arcade.';
    return;
  }
  if(mine.declined || finished) return;
  const rival=peers[mine.to]?.duel;
  if(!peers[mine.to]) return endDuel('Opponent disconnected.');
  if(rival?.id!==mine.id || rival.to!==me){
    if(opponentJoined || rival) endDuel('Challenge ended.');
    return;
  }
  if(rival.declined) return endDuel('Challenge declined.');
  opponentJoined=true;
  const theirs=rival.moves || '';
  if(typeof theirs!=='string' || !/^(?:[012]{2}){0,3}$/.test(theirs)) return endDuel('Invalid round.');
  const key=mine.moves+'|'+theirs.slice(0,mine.moves.length);
  if(key===renderedRound)return;
  renderedRound=key;
  clearTimeout(duelTimer);
  const rounds=Math.min(mine.moves.length,theirs.length)/2;
  let home=0,away=0,log='';
  for(let i=0;i<rounds*2;i+=2){
    const goal=mine.moves[i]!==theirs[i+1], conceded=theirs[i]!==mine.moves[i+1];
    home+=Number(goal);away+=Number(conceded);
    log+=`<p>${1+i/2} · ${goal?'Goal!':'Blocked'} · ${conceded?'Conceded':'Save!'}</p>`;
  }
  duelRound.innerHTML=`<strong>${home} : ${away}</strong>${log}`;
  if(rounds===3){
    finished=true;
    exitDuel.textContent='Back to arcade';
    const result=home>away?'Win':home===away?'Draw':'Loss';
    const coins={Win:300,Draw:150,Loss:60}[result];
    S.coins+=coins;
    scoreRank(result.toLowerCase());
    earn('duel',30);
    duelRound.insertAdjacentHTML('beforeend',`<h3>${result} · +${coins} coins · +30 XP</h3>`);
    return;
  }
  duelTimer=setTimeout(()=>endDuel('Round timed out.'),60000);
  if(mine.moves.length>theirs.length){duelRound.append('Waiting for your opponent…');return;}
  const options=directions.map((name,i)=>`<option value="${i}">${name}</option>`).join('');
  duelRound.insertAdjacentHTML('beforeend',`<form><h3>Round ${rounds+1} / 3</h3><div class="strategy"><label>⚽ Shoot <select name="shot">${options}</select></label><label>🧤 Dive <select name="dive">${options}</select></label></div><button class="btn">Confirm moves</button></form>`);
  duelRound.querySelector('form').onsubmit=e=>{
    e.preventDefault();
    const fields=e.target.elements;
    mine.moves+=fields.shot.value+fields.dive.value;
    publishPlayer(room);
    syncDuels(duelPeers);
  };
}
