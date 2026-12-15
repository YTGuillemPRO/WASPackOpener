function cardHTML(p) {
  const t = getTier(p.rating);
  const isHuge = p.rating >= 1000;
  const displayOvr = isHuge ? (p.rating / 1000).toFixed(1).replace('.0', '') + 'K' : p.rating;
  const portrait = PLAYERS.find(player => player.id === p.id)?.image;
  const imgHTML = `<img src="${portrait || 'images/avatar.svg'}" decoding="async" class="wc-img" alt="${p.name}">`;
  return `
  <div class="was-card ${t}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">💎</div>
    </div>
    <div class="wc-image-container">${imgHTML}</div>
    <div class="wc-name">${p.name}</div>
    <div class="wc-stats">
      <div class="wc-stat"><span>${p.pac}</span> PAC</div>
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
    
    return `<button class="pack-card" style="--tone:${bgColor}" onclick="openPack3D('${key}')">
      ${coverHTML(key)}
      <span class="pack-title">${pk.title}</span>
      <span class="pack-price"><span class="coin"></span>${pk.cost.toLocaleString('en-US')}</span>
    </button>`;
  }).join('');
}

function coverHTML(key) {
  return `<span class="wrapper"><img src="${PACKS[key].cover}" decoding="async" alt="${key} pack"><span>${key} edition</span></span>`;
}

const favorites = new Set(S.favorites || []);
const filter = document.getElementById('favorites');
const more = document.getElementById('more');
let onlyFavorites = false;
let limit = 12;
function star(p) {
  return `<button class="btn ghost star" data-player="${p.id}" aria-label="Favorite ${p.name}" aria-pressed="${favorites.has(p.id)}">★ ${favorites.has(p.id) ? 'Favorited' : 'Favorite'}</button>`;
}

document.addEventListener('click', e => {
  const id = e.target.closest('.star')?.dataset.player;
  if (!id) return;
  if (favorites.has(id)) favorites.delete(id);
  else favorites.add(id);
  S.favorites = [...favorites];
  if (favorites.has(id)) earn('star');
  save();
  document.querySelectorAll('.star').forEach(button => {
    button.textContent = favorites.has(button.dataset.player) ? '★ Favorited' : '★ Favorite';
    button.setAttribute('aria-pressed', favorites.has(button.dataset.player));
  });
  if (document.querySelector('#v-club.on')) renderClub();
});
filter.onclick = () => {
  onlyFavorites = !onlyFavorites;
  filter.setAttribute('aria-pressed', onlyFavorites);
  limit = 12;
  renderClub();
};
more.onclick = () => { limit += 12; renderClub(); };
function renderClub() {
  const cards = [];
  for (let i = S.club.length - 1; i >= 0; i--) {
    const p = S.club[i];
    const protectedCard = favorites.has(p.id);
    if (onlyFavorites && !protectedCard) continue;
    if (cards.length === limit) { cards.push(''); break; }
    cards.push(`<div>${cardHTML(p)}${star(p)} <button class="btn ghost" ${protectedCard ? 'disabled' : ''} onclick="recycle(${i})">${protectedCard ? 'Protected' : 'Recycle · +200'}</button></div>`);
  }
  more.hidden = cards.length <= limit;
  document.getElementById('clubGrid').innerHTML = cards.join('') || (onlyFavorites ? 'No favorites yet.' : 'Open a pack to start your collection.');
}

document.getElementById('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('#nav button').forEach(x => x.classList.remove('on'));
  document.getElementById('v-' + b.dataset.v).classList.add('on');
  b.classList.add('on');
  updatePass();
  
  if (b.dataset.v === 'club') renderClub();
  if (b.dataset.v === 'lobby') {
    if (window.THREE) return startLobby();
    const script = document.createElement('script');
    script.src = 'vendor/three.min.js';
    script.onload = startLobby;
    script.onerror = () => showToast('Could not load the 3D lobby.');
    document.head.append(script);
  }
});

function startLobby() {
  try { init3DLobby(); } catch { showToast('3D lobby unavailable. Check WebGL support.'); }
}
const preview = document.getElementById('preview');
const inspect = document.getElementById('inspect');
inspect.onclick = async () => {
  const key = currentPackKey;
  inspect.disabled = true;
  inspect.textContent = 'Loading 3D…';
  try {
    await import('https://unpkg.com/@google/model-viewer@4.0.0/dist/model-viewer.min.js');
    if (key !== currentPackKey) return;
    const viewer = document.createElement('model-viewer');
    viewer.setAttribute('camera-controls', '');
    viewer.setAttribute('orientation', '0deg 0deg 0deg');
    viewer.src = PACKS[key].model;
    viewer.addEventListener("load", () => {
      if (!preview.contains(viewer)) return;
      preview.querySelector('.wrapper')?.remove();
      inspect.hidden = true;
    });
    viewer.addEventListener('error', () => { viewer.remove(); inspect.textContent = '3D unavailable'; });
    preview.append(viewer);
  } catch { inspect.textContent = '3D unavailable'; }
};
let currentPackKey = '';

function openPack3D(key) {
  const pk = PACKS[key];
  if (S.coins < pk.cost) { showToast('Not enough coins. Recycle cards in My Club.'); return; }
  
  currentPackKey = key;


  preview.innerHTML = coverHTML(key);
  inspect.hidden = inspect.disabled = false;
  inspect.textContent = 'View in 3D';
  document.getElementById('packTitle').textContent = pk.title + ' · ' + pk.cost + ' coins';
  document.getElementById('packModal').classList.add('on');
}

document.getElementById('cancelPack').onclick = () => {
  preview.replaceChildren();
  currentPackKey = '';
  document.getElementById('packModal').classList.remove('on');
};

document.getElementById('openPackBtn').onclick = () => {
  document.getElementById('packModal').classList.remove('on');
  document.getElementById('ovl').classList.add('on');
  
  const rank = Object.keys(PACKS).indexOf(currentPackKey);
  S.coins -= PACKS[currentPackKey].cost;
  preview.replaceChildren();
  currentPackKey = '';
  renderCoins();
  const pool = PLAYERS.filter(p => p.rating >= [0,1500,2400,3000,5500][rank]);
  const pulls = [];
  for(let i=0; i<3; i++) {
    const choices = i === 0 ? pool : PLAYERS;
    pulls.push(choices[Math.floor(Math.random() * choices.length)]);
  }
  
  S.club.push(...pulls);
  earn("pack", 20);
  save();
  
  document.getElementById('ovlStage').innerHTML = pulls.map(p => `<div>${cardHTML(p)}${star(p)}</div>`).join('');
  document.getElementById('ovlHint').textContent = 'Your new players';
};

document.getElementById('ovlOk').onclick = () => {
  document.getElementById('ovl').classList.remove('on');
};

renderPacks();
renderCoins();

function recycle(i) {
  if (!S.club[i] || !confirm(`¿Reciclar a ${S.club[i].name} por 200 coins?`)) return;
  S.club.splice(i, 1);
  S.coins += 200;
  save();
  renderCoins();
  renderClub();
}
