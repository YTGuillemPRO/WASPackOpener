const kits = [
  ['Sky', '#00bfff', 0], ['Cherry', '#ff306d', 600], ['Mint', '#23ffc5', 900],
  ['Plasma', '#a448ff', 1400], ['Sunburst', '#ffad18', 2200], ['Champion', '#fff583', null],
  ['Azure Nova','#087bff',null], ['Ice Crown','#86faff',null],
  ['Inferno','#ff5522',1700], ['Orca','#e7f3ff',1250], ['Sakura','#ff92c6',1900],
  ['Venom','#adff26',2600], ['Orbit','#773aff',null], ['Supernova','#ffbf3c',null], ['Aurora','#47ffdf',null],
  ['LIGHT · CC #001','#101cf2',null], ['GUILLEM · OWNER','#d8a429',null], ['Collection Master','#48f9ec',null], ['SPYZO · Carbon','#131c29',null], ['JACKPOT VR · Vegas #9','#170f37',null]
];
const goals = [ ['duel','Finish a 1v1',1,75], ['arcade','Win new arcade rounds',2,65], ['match','Play a match',1,70], ['rush','Win Target Rush',1,60], ['login','Check in',1,30], ['pack','Open packs',3,60], ['star','Favorite a player',1,30], ['hit','Hit Pulse targets',3,80] ];
const pass = S.pass ??= {xp:0, kit:0, owned:[0]};
const machine = document.getElementById('machine');
const screenBox = document.getElementById('screen');
const level = () => Math.floor(pass.xp / 100);
const kitLevels = {10:12, 30:13, 50:5};
function unlockKits(){
  for(const [required,id] of Object.entries(kitLevels)) {
    if(level()>=Number(required) && !pass.owned.includes(id)) pass.owned.push(id);
  }
}
unlockKits();
const prize = n => n % 5 === 0 ? 1500 : 400;
function resetDaily() {
  const day = new Date().toISOString().slice(0,10);
  refreshQuests();
  if (pass.day === day) return;
  pass.day = day;
  pass.daily = {};
  awardDaily('login',0);
}
function earn(action, xp = 0, extra = {}) {
  resetDaily();
  if(['match','duel'].includes(action))winterProgress(2);
  if(['arcade','rush','hit'].includes(action))winterProgress(1);
  awardDaily(action, (eventIndex()===2 || window.liveBonus) ? xp*2 : xp, extra);
}
function awardDaily(action, xp, extra = {}) {
  xp += advanceQuests(action,extra);
  const [,title,target,bonus] = goals.find(g => g[0] === action);
  const count = pass.daily[action] || 0;
  if (count < target) {
    pass.daily[action] = count + 1;
    if (count + 1 === target) {
      xp += bonus;
      showToast(`${title} complete · +${bonus} XP`);
    }
  }
  applyXP(xp);
}
function applyXP(xp) {
  const old = level();
  pass.xp = Math.min(5000, pass.xp + xp);
  for (let n = old + 1; n <= level(); n++) {
    S.coins += prize(n);
    unlockKits();
    showToast(`Level ${n} · +${prize(n)} coins${kitLevels[n] ? ` · ${kits[kitLevels[n]][0]} unlocked!` : ''}`);
  }
  save();
  renderCoins();
  updatePass();
}
function updatePass() {
  resetDaily();
  const done = goals.filter(([key,,target]) => pass.daily[key] === target).length;
  document.getElementById('progress').innerHTML = `<b>◆ RISING STARS PASS · LV ${level()}/50</b><progress max="100" value="${level() === 50 ? 100 : pass.xp%100}"></progress>${level() === 50 ? 'MAX' : pass.xp%100+'/100 XP'} <span>Daily missions ${done}/${goals.length} →</span>`;
  if (!document.querySelector('#v-pass.on')) return;
  renderQuests();
  document.getElementById('track').innerHTML = Array.from({length:50},(_,i)=>`<div class="${i<level()?'done':''}">LV ${i+1} ${i<level()?'✓':''}<b>● ${prize(i+1)}</b>${kitLevels[i+1]?kits[kitLevels[i+1]][0]+' jersey':''}</div>`).join('');
}
function openLocker(selected=pass.kit) {
  const owned=availableKits();
  const [name,color,cost]=kits[selected];
  const locked=cost===null && !owned.includes(selected);
  screenBox.innerHTML=`<h2>Jersey shop</h2>
    <div id="tryKit"><div><h3>${name}</h3><p>${owned.length}/${kits.length} owned · ${S.coins} coins</p>
      <button id="wearKit" class="btn" ${locked || pass.kit===selected || (!owned.includes(selected) && S.coins<cost)?'disabled':''}>
      ${pass.kit===selected?'Equipped':owned.includes(selected)?'Equip':locked?(selected===16?'Owner only':selected===17?'Complete album':selected===14?'Seasonal quests':Object.values(giftTypes).includes(selected)?'Custom gift':'Level '+Object.keys(kitLevels).find(n=>kitLevels[n]===selected)):`Buy · ${cost} coins`}</button></div></div>
    <div id="kitRack">${kits.map(([title,,price],i)=>`<button class="kit" aria-pressed="${selected===i}">${title}<b>${owned.includes(i)?'Owned':price===null?'Exclusive':price+' coins'}</b></button>`).join('')}</div>`;
  const preview=jerseyCanvas(color,identity.numbers[captain()] || 10);
  document.getElementById('tryKit').prepend(preview);
  document.getElementById('wearKit').onclick=()=>equip(selected);
  screenBox.querySelectorAll('.kit').forEach((button,i)=>{
    button.prepend(jerseyCanvas(kits[i][1]));
    button.onclick=()=>openLocker(i);
  });
  if (!machine.open) machine.showModal();
}
function equip(i) {
  const [name,color,cost] = kits[i];
  if (!availableKits().includes(i)) {
    if (cost === null || S.coins < cost) return alert('Not enough coins or level required.');
    if (!confirm(`Buy ${name} for ${cost} coins?`)) return;
    S.coins -= cost;
    pass.owned.push(i);
  }
  pass.kit = i;
  wearJersey(player,color);
  save(); renderCoins(); openLocker();
}
function playPulse() {
  screenBox.innerHTML = `<h2>Pulse</h2><p>Stop the marker in the mint zone.</p><div id="lane"><i></i></div><button class="btn" id="stopPulse">Stop</button><p id="result">Win 100 coins + 15 XP</p>`;
  machine.showModal();
  const marker = screenBox.querySelector('i');
  const stop = document.getElementById('stopPulse');
  stop.onclick = () => {
    marker.style.animationPlayState = 'paused';
    const hit = Math.abs(marker.getBoundingClientRect().left + 2 - marker.parentElement.getBoundingClientRect().left - marker.parentElement.clientWidth/2) <= marker.parentElement.clientWidth*.11;
    if (hit) { S.coins += 100; earn('hit',15); }
    document.getElementById('result').textContent = hit ? 'Perfect! +100 coins · +15 XP' : 'Missed! Try again.';
    stop.textContent = 'Play again';
    stop.onclick = playPulse;
  };
}
updatePass();

let rushTimer;
machine.addEventListener('close', () => clearInterval(rushTimer));
function playRush() {
  clearInterval(rushTimer);
  screenBox.innerHTML = `<h2>Target Rush</h2><p>Tap the glowing ball. 15 seconds. 10 hits to win.</p>
    <p id="rushScore">Personal best: ${pass.best || 0}</p>
    <div id="targets">${'<button disabled></button>'.repeat(9)}</div>
    <button class="btn" id="startRush">Start round</button>`;
  if (!machine.open) machine.showModal();
  const start = document.getElementById('startRush');
  const score = document.getElementById('rushScore');
  const pads = [...screenBox.querySelectorAll('#targets button')];
  start.onclick = () => {
    start.hidden = true;
    const end = performance.now() + 15000;
    let hits = 0, active = -1;
    function next() {
      if (active >= 0) pads[active].disabled = true;
      active = (active + 1 + Math.floor(Math.random() * (active < 0 ? 9 : 8))) % 9;
      pads[active].disabled = false;
    }
    function update() {
      const left = Math.ceil((end - performance.now()) / 1000);
      score.textContent = `${left}s · ${hits} hits · Best ${pass.best || 0}`;
      if (left > 0) return;
      clearInterval(rushTimer);
      pads[active].disabled = true;
      pass.best = Math.max(pass.best || 0, hits);
      const coins = hits >= 10 ? Math.min(hits,25)*20 : 0;
      if (coins) { S.coins += coins; earn('rush', 30); }
      else save();
      score.textContent = `${hits} hits · Best ${pass.best} · ${coins ? `+${coins} coins · +30 XP` : 'Try again!'}`;
      start.hidden = false;
      start.textContent = 'Play again';
    }
    pads.forEach(pad => {
      pad.onclick = () => {
        if (performance.now() >= end || pad.disabled) return;
        hits++; next(); update();
      };
    });
    next(); update();
    rushTimer = setInterval(update, 150);
  };
}
