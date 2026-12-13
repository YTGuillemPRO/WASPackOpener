function cardHTML(p) {
  const t = getTier(p.rating);
  const isHuge = p.rating >= 1000;
  const displayOvr = isHuge ? (p.rating / 1000).toFixed(1).replace('.0', '') + 'K' : p.rating;
  const imgHTML = p.image ? `<img src="${p.image}" class="wc-img" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'100\\'><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'white\\'>NO FOTO</text></svg>'">` : '';

  return `
  <div class="was-card ${t}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">💎</div>
    </div>
    <div class="wc-image-container">${imgHTML}</div>
    <div class="wc-name">${p.name}</div>
    <div class="wc-stats">
      <div class="wc-stat"><span>${p.pac}</span> FIN</div>
      <div class="wc-stat"><span>${p.pas}</span> PAS</div>
      <div class="wc-stat"><span>${p.sho}</span> SHO</div>
      <div class="wc-stat"><span>${p.def}</span> DEF</div>
    </div>
  </div>`;
}

function renderPacks() {
  const packColors = {
    ruby: '#ff4d4d', gold: '#d4af37', emerald: '#69f0ae', purple: '#e040fb', ice: '#4dd0e1'
  };

  document.getElementById('packList').innerHTML = Object.keys(PACKS).map(key => {
    const pk = PACKS[key];
    const bgColor = packColors[key] || '#333';
    
    const fallbackSvg = `data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='200' height='350'><rect width='200' height='350' fill='%23111'/><rect x='10' y='10' width='180' height='330' fill='none' stroke='${bgColor.replace('#','%23')}' stroke-width='4'/><text x='50%' y='45%' dominant-baseline='middle' text-anchor='middle' fill='${bgColor.replace('#','%23')}' font-size='24' font-family='sans-serif' font-weight='bold'>WAS</text><text x='50%' y='55%' dominant-baseline='middle' text-anchor='middle' fill='${bgColor.replace('#','%23')}' font-size='16' font-family='sans-serif'>PACK</text></svg>`;

    return `
    <div class="pack-card" onclick="openPack3D('${key}')">
      <img src="${pk.cover}" class="pack-cover" onerror="this.src='${fallbackSvg}'">
      <div class="pack-overlay">
        <div class="pack-title" style="color:${bgColor}">${pk.title}</div>
        <div class="pack-price">🪙 ${pk.cost}</div>
      </div>
    </div>
  `}).join('');
}

function renderClub() {
  const grid = document.getElementById('clubGrid');
  if (!S.club || S.club.length === 0) {
    grid.innerHTML = '<div style="color:#aaa; font-size:20px; margin-top:50px;">No cards yet. Open a pack!</div>';
    return;
  }
  grid.innerHTML = S.club.map(p => cardHTML(p)).join('');
}

document.getElementById('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('#nav button').forEach(x => x.classList.remove('on'));
  document.getElementById('v-' + b.dataset.v).classList.add('on');
  b.classList.add('on');
  
  if (b.dataset.v === 'club') renderClub();
  if (b.dataset.v === 'lobby') {
    setTimeout(() => { if(typeof init3DLobby === 'function') init3DLobby(); }, 150);
  }
});

let currentPackKey = '';

function openPack3D(key) {
  const pk = PACKS[key];
  if (S.coins < pk.cost) { showToast('Not enough coins!'); return; }
  
  currentPackKey = key;
  S.coins -= pk.cost;
  save();
  renderCoins();

  const viewer = document.getElementById('packViewer');
  viewer.src = pk.model; 
  document.getElementById('packTitle').textContent = pk.title;
  document.getElementById('packModal').classList.add('on');
}

document.getElementById('cancelPack').onclick = () => {
  S.coins += PACKS[currentPackKey].cost;
  save();
  renderCoins();
  document.getElementById('packModal').classList.remove('on');
};

document.getElementById('openPackBtn').onclick = () => {
  document.getElementById('packModal').classList.remove('on');
  document.getElementById('ovl').classList.add('on');
  
  const pulls = [];
  for(let i=0; i<3; i++) {
    pulls.push(PLAYERS[Math.floor(Math.random() * PLAYERS.length)]);
  }
  
  S.club.push(...pulls);
  save();
  
  document.getElementById('ovlStage').innerHTML = pulls.map(p => cardHTML(p)).join('');
  document.getElementById('ovlHint').textContent = 'You packed these players!';
};

document.getElementById('ovlOk').onclick = () => {
  document.getElementById('ovl').classList.remove('on');
};

renderPacks();
renderCoins();
