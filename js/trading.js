// Requires the clubTrades subtree from firebase/trades.rules.json. Local collections
// are not authoritative: enable only for friendly exchanges between trusted players.
const friendlyTrading=false;
const tradePanel=document.getElementById('tradePanel');
let tradeRef=null;
function spareCards(){
  return PLAYERS.filter(p=>!favorites.has(p.id)&&S.club.filter(c=>c.id===p.id).length>1);
}
function tradePresence(){
  if(!friendlyTrading || !room) return {};
  const pending=legends.pending;
  if(!pending) return {spares:spareCards().map(p=>p.id).join(',')};
  return pending.uid===room.uid ? {trade:pending.key,partner:pending.partner}:{};
}
function reserveTrade(pending){
  if(legends.pending || !spareCards().some(p=>p.id===pending.give))return false;
  const index=S.club.findIndex(c=>c.id===pending.give);
  const [card]=S.club.splice(index,1);
  legends.pending=pending;
  if(!save()){
    S.club.splice(index,0,card);delete legends.pending;return false;
  }
  return true;
}
function settleTrade(key,success){
  const pending=legends.pending;
  if(pending?.key!==key)return;
  const card=PLAYERS.find(p=>p.id===(success?pending.take:pending.give));
  if(!card)return;
  S.club.push(card);delete legends.pending;
  if(!save()){legends.pending=pending;S.club.pop();return;}
  tradeRef?.off();tradeRef=null;tradePanel.replaceChildren();
  if(document.querySelector('#v-club.on'))renderClub();
  showToast(success?`Exchange complete · ${card.name}`:'Trade canceled · card returned');
}
function resumeTrade(user){
  tradeRef?.off();tradeRef=null;tradePanel.replaceChildren();
  const pending=legends.pending;
  if(!friendlyTrading||!user||pending?.uid!==user.uid)return;
  const ref=tradeRef=db.ref('clubTrades/'+pending.key);
  tradePanel.textContent='Checking pending exchange…';
  ref.on('value',snapshot=>{
    if(ref!==tradeRef)return;
    const row=snapshot.val();
    if(!row||row.state==='canceled')return settleTrade(pending.key,false);
    const owner=row.from===pending.uid;
    if((owner?row.give:row.take)!==pending.give || (owner?row.take:row.give)!==pending.take)return;
    if(row.state==='accepted')return settleTrade(pending.key,true);
    tradePanel.textContent='One duplicate reserved · Waiting for confirmation. ';
    const cancel=document.createElement('button');cancel.className='btn ghost sm';cancel.textContent='Cancel exchange';
    cancel.onclick=()=>decideTrade(pending.key,'canceled');tradePanel.append(cancel);
  },()=>{tradePanel.textContent='Trade pending. Reconnect with the same account to check status.';});
}
async function decideTrade(key,state){
  const ref=db.ref('clubTrades/'+key);
  try {
    // No optimistic local event: only deliver after the server commits.
    await ref.transaction(row=>row?.state==='offered'?{...row,state}:undefined,undefined,false);
    await ref.once('value');
    resumeTrade(currentUser);
  }catch{showToast('Trade not confirmed. Check your connection.');resumeTrade(currentUser);}
}
function inviteTrade(uid){
  if(!room?.ready || legends.pending)return;
  const spares=String(duelPeers[uid]?.spares||'').split(',');
  const give=document.getElementById('offerCard'),take=document.getElementById('receiveCard');
  const options=p=>new Option(`${p.name} · ${p.rating}`,p.id);
  give.replaceChildren(...spareCards().map(options));take.replaceChildren(...PLAYERS.filter(p=>spares.includes(p.id)).map(options));
  if(!give.value||!take.value)return showToast('Both players need a spare non-favorite card.');
  give.onchange=take.onchange=null;
  const box=document.getElementById('exchange');
  box.querySelector('p').textContent=`Friendly exchange with ${otherPlayers[uid].name}. Use this device until settled.`;
  document.getElementById('tradeFee').textContent='One extra copy is reserved until accepted or canceled.';
  const review=document.getElementById('swapBtn');review.disabled=false;
  review.onclick=async()=>{
    if(!room?.ready||!otherPlayers[uid]||give.value===take.value)return showToast('Pick different cards and check the connection.');
    if(!confirm(`Send ${give.selectedOptions[0].text} for ${take.selectedOptions[0].text}?`))return;
    const ref=db.ref('clubTrades').push();
    const pending={uid:room.uid,key:ref.key,partner:uid,give:give.value,take:take.value};
    if(!reserveTrade(pending))return;
    box.close();
    try {
      await ref.set({from:pending.uid,to:uid,give:pending.give,take:pending.take,state:'offered'});
      resumeTrade(currentUser);
    } catch {settleTrade(ref.key,false);}
  };
  box.showModal();
}
async function reviewTrade(uid,key){
  if(!room?.ready || legends.pending || !/^[-\w]{20}$/.test(key))return;
  try{
    const row=(await db.ref('clubTrades/'+key).once('value')).val();
    if(row?.state!=='offered'||row.from!==uid||row.to!==room?.uid)return;
    const give=spareCards().find(p=>p.id===row.take),take=PLAYERS.find(p=>p.id===row.give);
    if(!give||!take||!confirm(`Exchange your ${give.name} for ${take.name} with ${otherPlayers[uid].name}?`))return decideTrade(key,'canceled');
    if(!confirm('Confirm this exchange on this device?'))return;
    if(reserveTrade({uid:room.uid,key,partner:uid,give:give.id,take:take.id}))await decideTrade(key,'accepted');
  }catch{showToast('Could not load exchange.');}
}
