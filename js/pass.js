const kits = [
  ['Sky', '#00bfff', 0], ['Cherry', '#ff306d', 600], ['Mint', '#23ffc5', 900],
  ['Plasma', '#a448ff', 1400], ['Sunburst', '#ffad18', 2200], ['Champion', '#fff583', null]
];
const goals = [ ['login','Check in',1,30], ['pack','Open packs',3,60], ['star','Favorite a player',1,30], ['hit','Hit Pulse targets',3,80] ];
const pass = S.pass ??= {xp:0, kit:0, owned:[0]};
const machine = document.getElementById('machine');
const screenBox = document.getElementById('screen');
const level = () => Math.floor(pass.xp / 100);
const prize = n => n % 5 === 0 ? 1500 : 400;
function resetDaily() {
  const day = new Date().toISOString().slice(0,10);
  if (pass.day === day) return;
  pass.day = day;
  pass.daily = {};
  earn('login');
}
function earn(action, xp = 0) {
  resetDaily();
  const [,title,target,bonus] = goals.find(g => g[0] === action);
  const count = pass.daily[action] || 0;
  if (count < target) {
    pass.daily[action] = count + 1;
    if (count + 1 === target) {
      xp += bonus;
      showToast(`${title} complete · +${bonus} XP`);
    }
  }
  const old = level();
  pass.xp = Math.min(5000, pass.xp + xp);
  for (let n = old + 1; n <= level(); n++) {
    S.coins += prize(n);
    if (n === 50) pass.owned.push(5);
    showToast(`Level ${n} · +${prize(n)} coins${n === 50 ? ' · Champion unlocked!' : ''}`);
  }
  save();
  renderCoins();
  updatePass();
}
function updatePass() {
  resetDaily();
  const done = goals.filter(([key,,target]) => pass.daily[key] === target).length;
  document.getElementById('progress').innerHTML = `<b>◆ NEON PASS · LV ${level()}/50</b><progress max="100" value="${level() === 50 ? 100 : pass.xp%100}"></progress>${level() === 50 ? 'MAX' : pass.xp%100+'/100 XP'} <span>Daily missions ${done}/4 →</span>`;
  if (!document.querySelector('#v-pass.on')) return;
  document.getElementById('missions').innerHTML = goals.map(([id,title,total,xp]) => `<div class="${pass.daily[id] === total ? 'done':''}">${title}<b>${pass.daily[id] || 0}/${total} · +${xp} XP</b></div>`).join('');
  document.getElementById('track').innerHTML = Array.from({length:50},(_,i)=>`<div class="${i<level()?'done':''}">LV ${i+1} ${i<level()?'✓':''}<b>● ${prize(i+1)}</b>${i===49?'Champion jersey':''}</div>`).join('');
}
function openLocker() {
  screenBox.innerHTML = '<h2>Jersey shop</h2>' + kits.map(([name,color,cost],i)=>`<button class="kit" onclick="equip(${i})" ${pass.kit===i || (!pass.owned.includes(i) && cost===null)?'disabled':''}><i style="background:${color}"></i>${name}<b>${pass.kit===i?'Equipped':pass.owned.includes(i)?'Equip':cost===null?'Level 50':cost+' coins'}</b></button>`).join('');
  if (!machine.open) machine.showModal();
}
function equip(i) {
  const [name,color,cost] = kits[i];
  if (!pass.owned.includes(i)) {
    if (cost === null || S.coins < cost) return alert('Not enough coins or level required.');
    if (!confirm(`Buy ${name} for ${cost} coins?`)) return;
    S.coins -= cost;
    pass.owned.push(i);
  }
  pass.kit = i;
  player?.body.material.color.set(color);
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
