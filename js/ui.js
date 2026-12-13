let S = { coins: 10000, club: [] };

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
  document.getElementById('packList').innerHTML = Object.values(PACKS).map((pk, index) => `
    <div class="pack-card" onclick="openPack3D('${pk.img}', '${Object.keys(PACKS)[index]}')">
      <img src="${pk.img}" class="pack-img" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'200\\' height=\\'200\\'><rect width=\\'200\\' height=\\'200\\' fill=\\'%23333\\'/><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'white\\' font-size=\\'20\\'>PACK IMG</text></svg>'">
      <div class="pack-title">${pk.title}</div>
      <div class="pack-price">🪙 ${pk.cost}</div>
    </div>
  `).join('');
}

function renderClub() {
  document.getElementById('clubGrid').innerHTML = S.club.map(p => cardHTML(p)).join('');
}

// Navigation
document.getElementById('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('#nav button').forEach(x => x.classList.remove('on'));
  document.getElementById('v-' + b.dataset.v).classList.add('on');
  b.classList.add('on');
  if (b.dataset.v === 'club') renderClub();
  if (b.dataset.v === 'lobby') init3DLobby();
});

// 3D Pack Opening Flow
let currentPackType = '';
function openPack3D(imgSrc, type) {
  const pk = PACKS[type];
  if (S.coins < pk.cost) { alert('Not enough coins!'); return; }
  
  currentPackType = type;
  S.coins -= pk.cost;
  document.getElementById('coins').textContent = S.coins;
  
  document.getElementById('pack3dModal').classList.add('on');
  init3DPackScene(imgSrc);
}

document.getElementById('close3dPack').onclick = () => {
  document.getElementById('pack3dModal').classList.remove('on');
  S.coins += PACKS[currentPackType].cost; // Refund if canceled
  document.getElementById('coins').textContent = S.coins;
};

function revealCards() {
  document.getElementById('pack3dModal').classList.remove('on');
  document.getElementById('ovl').classList.add('on');
  
  const pulls = [];
  // Pull 3 random players
  for(let i=0; i<3; i++) {
    pulls.push(PLAYERS[Math.floor(Math.random() * PLAYERS.length)]);
  }
  
  S.club.push(...pulls); // Add to club
  document.getElementById('ovlStage').innerHTML = pulls.map(p => cardHTML(p)).join('');
  document.getElementById('ovlHint').textContent = 'You packed these players!';
}

document.getElementById('ovlOk').onclick = () => {
  document.getElementById('ovl').classList.remove('on');
};

// Init
renderPacks();
