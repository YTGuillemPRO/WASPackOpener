// Persistent progression. Base catalog and pack probabilities never change.
const legends = S.legends ??= {stars:{},friends:{},quality:'Medium',days:0,venue:{turf:'Grass',weather:'Day',seats:'#593ca0',led:false}};
const divisions=['Bronze','Silver','Gold','Diamond','Elite','Champion','Legend'];
const thresholds=[0,250,500,1000,1750,2500,5000];
function seasonRank(){
  const month=new Date().toISOString().slice(0,7);
  if(legends.rank?.month!==month) legends.rank={month,points:0,peak:0};
  return legends.rank;
}
function division(){return thresholds.filter(n=>seasonRank().points>=n).length-1;}
function scoreRank(result){
  const rank=seasonRank(), before=rank.points;
  rank.points=Math.max(0,before+({win:100,draw:25,loss:-35}[result]));
  const tier=division();
  let promotion='';
  if(tier>rank.peak){
    rank.peak=tier; S.coins+=tier*500;
    promotion=` · ${divisions[tier]}! +${tier*500} coins`;
  }
  save();renderCoins();
  return ` · ${rank.points>=before?'+':''}${rank.points-before} trophies${promotion}`;
}
function rankBar(){
  const rank=seasonRank(),i=division();
  return `<div class="rankBar"><b>🏆 ${divisions[i]} · ${rank.points} trophies</b><progress max="${thresholds[i+1]||5000}" value="${rank.points}"></progress><span>${divisions[i+1]?`${thresholds[i+1]-rank.points} to ${divisions[i+1]}`:'Top division'}</span><small>Monthly season · CPU matches & online penalties · Win +100 / Draw +25 / Loss −35</small></div>`;
}
function upgraded(p){
  const n=legends.stars[p.id]||0;
  return {...p,rating:Math.round(p.rating*(1+n/15+(S.career?.training?.[p.id]||0)*.02)/10)*10,boost:n};
}
const stages=['Base','Enhanced','Elite','Legendary','Ultimate'];
function evolutionPanel(p,count){
  const n=legends.stars[p.id]||0;
  return `<div class="evolution"><b>${'★'.repeat(n+1)} ${stages[n]}</b>${n<4?`<button class="btn ghost sm" onclick="evolve('${p.id}')" ${count<n+2?'disabled':''}>Evolve · ${Math.min(n+1,count-1)}/${n+1} extras</button>`:'MAX'}</div>`;
}
function evolve(id){
  const n=legends.stars[id]||0, cost=n+1;
  const p=PLAYERS.find(p=>p.id===id);
  if(!p || n>=4 || S.club.filter(c=>c.id===id).length<=cost) return;
  if(!confirm(`Use ${cost} extra copies of ${p.name} to reach ${stages[n+1]}? Your starter and favorite stay.`))return;
  let remove=cost;
  S.club=S.club.filter(c=>{if(c.id!==id || !remove)return true;remove--;return false;});
  legends.stars[id]=n+1;save();renderClub();showToast(`${p.name} · ${upgraded(p).rating} OVR`);
}
const dailyLoot=[500,'ruby',1000,'gold','boots',2500,'ice'];
const todayKey=()=>new Date().toISOString().slice(0,10);
function showCalendar(){
  document.getElementById('calendar').dataset.date=todayKey();
  const claimed=legends.lastDay===todayKey();
  const day=(legends.days-(claimed?1:0))%7;
  document.getElementById('calendar').innerHTML=`<div class="dailyHead"><b>✦ LEGENDS · Daily rewards</b><button id="claimDay" class="btn sm" ${claimed?'disabled':''}>${claimed?'Claimed · resets 00:00 UTC':'Claim day '+(day+1)}</button></div><div class="weekLoot">${dailyLoot.map((item,i)=>`<div class="${day===i?'today':''}"><small>DAY ${i+1} ${i<day||i===day&&claimed?'✓':''}</small>${PACKS[item]?`<img src="${PACKS[item].cover}" alt="">${item} pack`:item==='boots'?'👟 24K boots':'● '+item}</div>`).join('')}</div>`;
  document.getElementById('claimDay').onclick=claimDay;
}
function claimDay(){
  if(legends.lastDay===todayKey())return;
  const item=dailyLoot[legends.days%7];
  legends.days++; legends.lastDay=todayKey();
  if(item==='boots'){
    if(wardrobe.owned.includes('Boots4')){S.coins+=1400;showToast('Boots already owned · +1,400 coins');}
    else {wardrobe.owned.push('Boots4');showToast('24K boots unlocked!');}
  }else if(typeof item==='number'){S.coins+=item;showToast(`+${item} coins`);}
  else revealPack(drawPack(PACKS[item]));
  save();renderCoins();showCalendar();
}
function openExchange(){
  document.querySelector('#exchange p').textContent='Swap a duplicate with the CPU. Upgrades stay with your club.';
  const give=document.getElementById('offerCard'), take=document.getElementById('receiveCard');
  const eligible=collection().filter(r=>r.count>1 && !favorites.has(r.player.id));
  if(!eligible.length)return showToast('You need a non-favorite duplicate.');
  give.replaceChildren(...eligible.map(({player:p})=>new Option(`${p.name} · ${p.rating}`,p.id)));
  give.onchange=()=>{
    const source=PLAYERS.find(p=>p.id===give.value);
    take.replaceChildren(...PLAYERS.filter(p=>p!==source && !p.series).map(p=>new Option(`${p.name} · ${p.rating}`,p.id)));
    take.onchange=()=>{
      const fee=Math.max(0,PLAYERS.find(p=>p.id===take.value).rating-source.rating);
      document.getElementById('tradeFee').textContent=`Fee: ${fee} coins · Base cards only`;
      document.getElementById('swapBtn').disabled=fee>S.coins;
    };take.onchange();
  };give.onchange();
  const box=document.getElementById('exchange');box.showModal();
  document.getElementById('swapBtn').onclick=()=>{
    const from=PLAYERS.find(p=>p.id===give.value),to=PLAYERS.find(p=>p.id===take.value);
    const fee=Math.max(0,to.rating-from.rating);
    if(S.coins<fee||favorites.has(from.id)||S.club.filter(p=>p.id===from.id).length<2)return;
    if(!confirm(`Finally confirm: trade one ${from.name} and ${fee} coins for ${to.name}?`))return;
    S.club.splice(S.club.findIndex(p=>p.id===from.id),1);S.club.push(to);S.coins-=fee;
    save();renderCoins();renderClub();box.close();showToast('Exchange complete');
  };
}
function venueEditor(){
  const venue=legends.venue,dialog=document.getElementById('venue');
  for(const name of ['turf','weather','seats'])document.getElementById(name).value=venue[name];
  document.getElementById('buyLights').textContent=venue.led?'LED boards installed':'Install LED boards · 800 coins';
  document.getElementById('buyLights').disabled=venue.led;
  dialog.showModal();
}
document.getElementById('buyLights').onclick=()=>{
  if(legends.venue.led||S.coins<800)return alert('Not enough coins.');
  if(!confirm('Install LED boards for 800 coins?'))return;
  legends.venue.led=true;S.coins-=800;save();renderCoins();venueEditor();
};
document.getElementById('saveVenue').onclick=()=>{
  for(const name of ['turf','weather','seats']) legends.venue[name]=document.getElementById(name).value;
  save();document.getElementById('venue').close();showToast('Stadium saved');
};
const graphics=document.getElementById('graphics');
graphics.value=legends.quality;
graphics.onchange=()=>{
  legends.quality=graphics.value;save();
  renderer?.setPixelRatio(pixelRatio());matchRenderer?.setPixelRatio(pixelRatio());
};
function pixelRatio(){return {Low:.68,Medium:1,High:Math.min(1.6,window.devicePixelRatio||1)}[legends.quality];}

setInterval(()=>{if(document.getElementById('calendar').dataset.date!==todayKey())showCalendar();},30000);
