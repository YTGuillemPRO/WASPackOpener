const kits = [
  ['Sky', '#00bfff', 0], ['Cherry', '#ff306d', 600], ['Mint', '#23ffc5', 900],
  ['Plasma', '#a448ff', 1400], ['Sunburst', '#ffad18', 2200], ['Champion', '#fff583', null]
];
const goals = [ ['arcade','Win new arcade rounds',2,65], ['match','Play a match',1,70], ['rush','Win Target Rush',1,60], ['login','Check in',1,30], ['pack','Open packs',3,60], ['star','Favorite a player',1,30], ['hit','Hit Pulse targets',3,80] ];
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
  document.getElementById('progress').innerHTML = `<b>◆ NEON PASS · LV ${level()}/50</b><progress max="100" value="${level() === 50 ? 100 : pass.xp%100}"></progress>${level() === 50 ? 'MAX' : pass.xp%100+'/100 XP'} <span>Daily missions ${done}/${goals.length} →</span>`;
  if (!document.querySelector('#v-pass.on')) return;
  document.getElementById('missions').innerHTML = goals.map(([id,title,total,xp]) => `<div class="${pass.daily[id] === total ? 'done':''}">${title}<b>${pass.daily[id] || 0}/${total} · +${xp} XP</b></div>`).join('');
  document.getElementById('track').innerHTML = Array.from({length:50},(_,i)=>`<div class="${i<level()?'done':''}">LV ${i+1} ${i<level()?'✓':''}<b>● ${prize(i+1)}</b>${i===49?'Champion jersey':''}</div>`).join('');
}
function openLocker() {
  screenBox.innerHTML = '<h2>Jersey shop</h2>' + kits.map(([name,color,cost],i)=>`<button class="kit" onclick="equip(${i})" ${pass.kit===i || (!pass.owned.includes(i) && cost===null)?'disabled':''}>${name}<b>${pass.kit===i?'Equipped':pass.owned.includes(i)?'Equip':cost===null?'Level 50':cost+' coins'}</b></button>`).join('');
  screenBox.querySelectorAll('.kit').forEach((button,i) => button.prepend(jerseyCanvas(kits[i][1])));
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
  screenBox.innerHTML = `<h2>Target Rush</h2><p>Tap the glowing ball. 15 seconds. 5 hits to win.</p>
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
      const coins = hits >= 5 ? Math.min(hits,25)*20 : 0;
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
