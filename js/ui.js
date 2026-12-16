function cardHTML(saved) {
  const p = PLAYERS.find(player => player.id === saved.id) || saved;
  const t = getTier(p.rating);
  const isHuge = p.rating >= 1000;
  const displayOvr = isHuge ? (p.rating / 1000).toFixed(1).replace('.0', '') + 'K' : p.rating;
  const portrait = p.image;
  const imgHTML = `<img src="${portrait || 'images/avatar.svg'}" decoding="async" class="wc-img" alt="${p.name}">`;
  return `
  <div class="was-card ${t}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">${p.edition ? `<small class="edition">${p.edition}</small>` : '💎'}</div>
    </div>
    <div class="wc-image-container">${imgHTML}</div>
    <div class="wc-name">${p.name}</div>
    <div class="wc-stats">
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
  if (b.dataset.v === "team") renderTeam();
  if (b.dataset.v === 'lobby') {
    loadThree().then(startLobby).catch(() => showToast('Could not load the 3D lobby.'));
  }
});
let threeLoading;
function loadThree() {
  if (window.THREE) return Promise.resolve();
  return threeLoading ??= new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'vendor/three.min.js';
    script.onload = resolve;
    script.onerror = () => { threeLoading = null; reject(); };
    document.head.append(script);
  });
}

function startLobby() {
  try { init3DLobby(); } catch { showToast('3D lobby unavailable. Check WebGL support.'); }
}
const preview = document.getElementById('preview');
const inspect = document.getElementById('inspect');
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
async function showModel(key) {
  const cover = preview.querySelector('.wrapper');
  inspect.hidden = false;
  inspect.textContent = 'Loading 3D…';
  try {
    await import('../vendor/model-viewer.min.js');
    if (!preview.contains(cover)) return;
    const viewer = document.createElement('model-viewer');
    viewer.setAttribute('camera-controls', '');
    viewer.setAttribute('interaction-prompt', 'none');
    viewer.setAttribute('camera-orbit', '-12deg 87deg auto');
    viewer.setAttribute('alt', PACKS[key].title);
    viewer.style.opacity = '0';
    viewer.addEventListener('load', () => {
      if (!preview.contains(viewer)) return;
      cover.hidden = true;
      viewer.style.opacity = '1';
      inspect.textContent = 'Drag to rotate · Switch to 2D';
      if (!reducedMotion.matches) viewer.cameraOrbit = '6deg 90deg auto';
    });
    viewer.addEventListener('error', () => {
      if (!preview.contains(viewer)) return;
      cover.hidden = false;
      viewer.remove();
      inspect.textContent = 'Retry 3D';
    });
    viewer.src = PACKS[key].model;
    preview.append(viewer);
  } catch { if (preview.contains(cover)) inspect.textContent = 'Retry 3D'; }
}
inspect.onclick = () => {
  if (preview.querySelector('model-viewer') || inspect.textContent === 'Loading 3D…') {
    preview.innerHTML = coverHTML(currentPackKey);
    inspect.textContent = 'View in 3D';
  } else showModel(currentPackKey);
};
let currentPackKey = '';

function openPack3D(key) {
  const pk = PACKS[key];
  if (S.coins < pk.cost) { showToast('Not enough coins. Recycle cards in My Club.'); return; }
  
  currentPackKey = key;


  preview.innerHTML = coverHTML(key);
  inspect.hidden = inspect.disabled = false;
  preview.style.setProperty('--glow', ['#ff416e','#ffcb51','#38ffc2','#c369ff','#65deff'][Object.keys(PACKS).indexOf(key)]);
  showModel(key);
  document.getElementById('packTitle').textContent = pk.title + ' · ' + pk.cost + ' coins';
  document.getElementById('packModal').classList.add('on');
}

document.getElementById('cancelPack').onclick = () => {
  preview.replaceChildren();
  currentPackKey = '';
  document.getElementById('packModal').classList.remove('on');
};

const openButton = document.getElementById('openPackBtn');
openButton.onclick = async () => {
  if (!currentPackKey || openButton.disabled) return;
  const controls = [openButton, inspect, document.getElementById('cancelPack')];
  controls.forEach(button => button.disabled = true);
  if (!reducedMotion.matches) {
    preview.classList.add('burst');
    await new Promise(resolve => setTimeout(resolve, 720));
    preview.classList.remove('burst');
  }
  controls.forEach(button => button.disabled = false);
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
  if (S.club[i] && S.team.includes(S.club[i].id) && S.club.filter(p => p.id === S.club[i].id).length === 1) return showToast("Remove this player from My Team first.");
  if (!S.club[i] || !confirm(`¿Reciclar a ${S.club[i].name} por 200 coins?`)) return;
  S.club.splice(i, 1);
  S.coins += 200;
  save();
  renderCoins();
  renderClub();
}
