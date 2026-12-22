function cardHTML(saved) {
  const p = upgraded(PLAYERS.find(player => player.id === saved.id) || saved);
  const t = getTier(p.rating);
  const isHuge = p.rating >= 1000;
  const displayOvr = isHuge ? (p.rating / 1000).toFixed(1).replace('.0', '') + 'K' : p.rating;
  const portrait = p.image;
  const imgHTML = `<img src="${portrait || 'images/avatar.svg'}" decoding="async" class="wc-img" alt="${p.name}">`;
  return `
  <div class="was-card ${t} evo${p.boost}" data-finish="${saved.finish||S.finishes?.[p.id]||''}" data-card="${p.id}" data-series="${p.series||'standard'}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">${p.edition ? `<small class="edition">${p.edition}</small>` : '<i class="cutGem"></i>'}</div>
    </div>
    <div class="wc-image-container">${imgHTML}</div>
    <div class="wc-name">${p.name}</div>
    <div class="wc-stats">
      <div class="wc-stat"><span>${p.fin ?? p.pos}</span> ${p.fin == null ? "POS" : "FIN"}</div>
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

  function packButton(key) {
    const pk = PACKS[key];
    const bgColor = pk.tone || packColors[key];
    
    return `<button class="pack-card" data-pack="${key}" style="--tone:${bgColor}" onclick="openPack3D('${key}')">
      ${coverHTML(key)}
      <span class="pack-title">${pk.title}</span>
      <small style="color:#cbd5ea">${pk.min.toLocaleString("en-US")} – ${pk.max.toLocaleString("en-US")} OVR</small>
      <span class="pack-price"><span class="coin"></span>${pk.cost.toLocaleString('en-US')}</span>
    </button>`;
  }
  document.getElementById("winterList").innerHTML=["holly","ice","aurora"].map(packButton).join("");
  document.getElementById("packList").innerHTML=Object.keys(PACKS).filter(k=>!PACKS[k].series).map(packButton).join("");
  winterProgress();
}

function coverHTML(key) {
  return `<span class="wrapper"><img src="${PACKS[key].cover}" decoding="async" alt="${key} pack">${PACKS[key].series?'':`<span>${key} edition</span>`}</span>`;
}

const favorites = new Set(S.favorites || []);
const filter = document.getElementById('favorites');
const order = document.getElementById('clubOrder');
const extras = document.getElementById('extras');
let onlyFavorites = false;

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

  renderClub();
};
order.onchange = renderClub;
function collection() {
  const groups = new Map();
  for (let i=S.club.length-1;i>=0;i--) {
    const p=S.club[i];
    if (!groups.has(p.id)) groups.set(p.id,{player:upgraded(PLAYERS.find(x=>x.id===p.id)||p),index:i,count:0});
    groups.get(p.id).count++;
  }
  return [...groups.values()].filter(row=>!onlyFavorites || favorites.has(row.player.id));
}
const albumView = document.getElementById('album');
const albumButton = document.getElementById('albumToggle');
const ownership = document.getElementById('albumStatus');
const packFilter = document.getElementById('albumPack');
for (const [key, pack] of Object.entries(PACKS)) packFilter.add(new Option(pack.title, key));
albumButton.onclick = () => {
  albumView.hidden = !albumView.hidden;
  document.getElementById('clubInventory').hidden = !albumView.hidden;
  albumButton.setAttribute('aria-expanded', String(!albumView.hidden));
  albumButton.textContent = albumView.hidden ? 'Card album' : 'Back to inventory';
  renderClub();
};
ownership.onchange = packFilter.onchange = renderAlbum;
function renderAlbum() {
  const owned = new Set(S.club.map(card => card.id));
  albumMilestones(roster().length);
  const pool = packFilter.value ? packPool(PACKS[packFilter.value]) : PLAYERS;
  const total = pool.filter(p => owned.has(p.id)).length;
  document.getElementById('albumCount').textContent = `${total} / ${pool.length} collected · ${pool.length-total} missing`;
  const slots = pool.filter(p => ownership.value === 'all' || owned.has(p.id) === (ownership.value === 'owned'));
  document.getElementById('albumGrid').innerHTML = slots.map(p => {
    const found = owned.has(p.id);
    const packs = Object.values(PACKS).filter(pack => packPool(pack).includes(p)).map(pack => pack.title.replace(' PACK',''));
    return `<article class="${found?'collected':'missing'}"><b>#${String(PLAYERS.indexOf(p)+1).padStart(3,'0')} · ${found?'✓ OWNED':'MISSING'}</b>${cardHTML(p)}<small>${packs.join(' / ')}</small></article>`;
  }).join('') || (total === pool.length ? 'Collection complete!' : 'No owned cards in this selection.');
}
function renderClub() {
  if (!albumView.hidden) return renderAlbum();
  const rows=collection();
  if (order.value==='best') rows.sort((a,b)=>b.player.rating-a.player.rating);
  if (order.value==='copies') rows.sort((a,b)=>b.count-a.count);
  const unique=roster().length;
  document.getElementById('collectionStats').innerHTML=`<b>${unique} / ${PLAYERS.length} players</b> <progress max="${PLAYERS.length}" value="${unique}"></progress> ${S.club.length} cards`;
  const count=rows.reduce((n,row)=>n+(favorites.has(row.player.id)?0:row.count-1),0);
  extras.hidden=!count;
  extras.textContent=`Recycle ${count} extra${count===1?'':'s'} · +${count*200}`;
  const cards=rows.map(({player:p,index,count})=>{
    const protectedCard=favorites.has(p.id) || (count===1 && S.team.includes(p.id));
    return `<div><div class="copyTag">×${count} ${S.team.includes(p.id)?' · STARTER':''}</div>${cardHTML(p)}${evolutionPanel(p,count)}${star(p)} <button class="btn ghost" ${protectedCard?'disabled':''} onclick="recycle(${index})">${protectedCard?'Protected':'Recycle · +200'}</button></div>`;
  });
  document.getElementById('clubGrid').innerHTML=cards.join('') || (onlyFavorites?'No favorites yet.':'Open a pack to start your collection.');
}
extras.onclick=()=>{
  if (onlyFavorites) return;
  const seen=new Set();
  const keep=S.club.filter(p=>{
    if (favorites.has(p.id)) return true;
    if (seen.has(p.id)) return false;
    seen.add(p.id);
    return true;
  });
  const count=S.club.length-keep.length;
  if (!count || !confirm(`Recycle ${count} extra cards for ${count*200} coins? Keep one of each player and all favorites.`)) return;
  S.club=keep;
  S.coins+=count*200;
  save(); renderCoins(); renderClub();
};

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
  syncLobby();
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
  if(key==='free' && S.nextFree>Date.now())return showToast(`Free pack in ${Math.ceil((S.nextFree-Date.now())/60000)} min`);
  tenButton.hidden=!pk.cost;
  tenButton.textContent=`Open ×10 · ${(pk.cost*10).toLocaleString()} coins`;
  tenButton.disabled=S.coins<pk.cost*10;
  openButton.disabled = S.coins < pk.cost;
  openButton.textContent = openButton.disabled ? `Need ${pk.cost-S.coins} more coins` : 'OPEN PACK';
  
  currentPackKey = key;


  preview.dataset.pack=key;
  preview.innerHTML = coverHTML(key);
  inspect.hidden = inspect.disabled = false;
  preview.style.setProperty('--glow', pk.tone || ['#ff416e','#ffcb51','#38ffc2','#c369ff','#65deff'][Object.keys(PACKS).indexOf(key)]);
  if(legends.quality!=='Low') showModel(key);
  else inspect.textContent='View in 3D';
  document.getElementById('packTitle').textContent = pk.title + ' · ' + pk.cost + ' coins';
  document.getElementById('packModal').classList.add('on');
}

document.getElementById('cancelPack').onclick = () => {
  preview.replaceChildren();
  currentPackKey = '';
  document.getElementById('packModal').classList.remove('on');
};

document.getElementById('oddsBtn').onclick=()=>{
  const pool=packPool(PACKS[currentPackKey]).sort((a,b)=>b.rating-a.rating);
  const total=pool.reduce((n,p)=>n+oddsWeight(p),0);
  document.getElementById('oddsList').innerHTML=`<p>Each of the 3 draws is independent. Duplicates are possible.</p>`+pool.map(p=>`<div class="oddRow"><img src="${p.image}" alt=""><b>${p.name}<small>${p.rating.toLocaleString('en-US')} OVR · ${S.club.some(x=>x.id===p.id)?'Owned':'Missing'}</small></b><strong>${(100*oddsWeight(p)/total).toFixed(2)}%</strong></div>`).join('');
  document.getElementById('odds').showModal();
};
const openButton = document.getElementById('openPackBtn');
const tenButton=document.getElementById('tenPacks');
tenButton.onclick=()=>buyPacks(10);
openButton.onclick=()=>buyPacks(1);
async function buyPacks(quantity){
  if (!currentPackKey || openButton.disabled) return;
  const pack=PACKS[currentPackKey];
  if(S.coins<quantity*pack.cost || (!pack.cost && (quantity!==1 || S.nextFree>Date.now())))return;
  if(quantity===10&&!confirm(`Open 10 packs for ${pack.cost*10} coins?`))return;
  const controls = [tenButton,openButton, inspect, document.getElementById('oddsBtn'), document.getElementById('cancelPack')];
  controls.forEach(button => button.disabled = true);
  if (!reducedMotion.matches) {
    preview.classList.add('burst');
    await new Promise(resolve => setTimeout(resolve, 720));
    preview.classList.remove('burst');
  }
  controls.forEach(button => button.disabled = false);
  document.getElementById('packModal').classList.remove('on');
  document.getElementById('ovl').classList.add('on');
  
  const pulls=Array.from({length:quantity},()=>drawPack(pack)).flat();
  if(!pack.cost){S.nextFree=Date.now()+14400000;freePackClock();}
  S.coins-=quantity*pack.cost;
  preview.replaceChildren();
  currentPackKey = '';
  renderCoins();
  winterProgress(pack.cost?quantity:0);
  revealPack(pulls);
};
function revealPack(pulls){
  document.getElementById("ovl").classList.add("on");
  const seen=new Set(S.club.map(p=>p.id));
  const results=pulls.map(p=>{
    const fresh=!seen.has(p.id);
    seen.add(p.id);
    return `<div><div class="copyTag">${fresh?'★ NEW PLAYER':'DUPLICATE'}</div>${cardHTML(p)}${star(p)}</div>`;
  });
  S.finishes??={};
  for(const p of pulls)if(['rainbow','galaxy','retro','creator'].includes(p.finish))S.finishes[p.id]=p.finish;
  S.club.push(...pulls);
  for(let i=0;i<pulls.length;i+=3)earn("pack",20);
  save();
  
  winterProgress();
  document.getElementById('ovlStage').innerHTML = results.join('');
  document.getElementById('ovlHint').textContent = 'Pack results';
  walkout(pulls);
};

document.getElementById('ovlOk').onclick = () => {
  document.getElementById('ovl').classList.remove('on');
};

function winterProgress(amount=0){
  const event=S.winter ??= {flakes:0};
  event.flakes+=amount;
  const bar=document.getElementById('winterRewards');
  const owned=PLAYERS.filter(p=>p.series && S.club.some(c=>c.id===p.id)).length;
  bar.innerHTML=`<b>❄ ${event.flakes} · ${owned}/9 event players</b>`;
  for(const [key,price] of [['holly',6],['ice',14],['aurora',22]]){
    const b=document.createElement('button');b.className='btn ghost sm';
    b.textContent=`${PACKS[key].title} · ${price} ❄`;
    b.disabled=event.flakes<price;
    b.onclick=()=>{
      if(event.flakes<price || !confirm(`Spend ${price} snowflakes on ${PACKS[key].title}?`))return;
      event.flakes-=price;revealPack(drawPack(PACKS[key]));
    };
    bar.append(b);
  }
}
renderPacks();
renderCoins();
showCalendar();

function recycle(i) {
  if (S.club[i] && S.team.includes(S.club[i].id) && S.club.filter(p => p.id === S.club[i].id).length === 1) return showToast("Remove this player from My Team first.");
  if (!S.club[i] || favorites.has(S.club[i].id) || !confirm(`Recycle ${S.club[i].name} for 200 coins?`)) return;
  S.club.splice(i, 1);
  S.coins += 200;
  save();
  renderCoins();
  renderClub();
}

// Keep the renderer mounted while switching between the world and its HUD.
(() => {
  const el=id=>document.getElementById(id);
  const tools=el('islandTools'), people=el('islandPeople'), play=el('islandPlay');
  people.append(el('tradePanel'),el('duelHub'),el('islandSettings'));
  play.append(el('eventBar'),el('cabinetMenu'),el('legendGamesTitle'),el('extraGames'));
  const openTools=social=>{
    people.hidden=!social;
    play.hidden=social;
    el('islandHeading').textContent=social?'Social & settings':'Island games';
    tools.showModal();
    tools.scrollTop=0;
  };
  el('islandGames').onclick=()=>openTools(false);
  el('islandSocial').onclick=()=>openTools(true);
  el('islandShop').onclick=()=>el('openWardrobe').click();
  tools.addEventListener('click',e=>{
    if(e.target.closest('#cabinetMenu button,#extraGames button,#challengers button,#islandSettings button')) tools.close();
  });
  let previous='packs',expanded=false;
  const expand=el('expandIsland');
  expand.hidden=!document.fullscreenEnabled;
  expand.onclick=async()=>{
    try {
      if(document.fullscreenElement)await document.exitFullscreen();
      else {await document.documentElement.requestFullscreen();expanded=true;}
    }catch{showToast('Fullscreen is unavailable in this browser.');}
  };
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement)expanded=false;});
  el('nav').addEventListener('click',e=>{
    const view=e.target.closest('button')?.dataset.v;
    if(!view)return;
    keys={};
    if(view!=='lobby'){
      previous=view;
      if(expanded && document.fullscreenElement)document.exitFullscreen().catch(()=>{});
    }
  });
  el('leaveIsland').onclick=()=>document.querySelector(`#nav [data-v="${previous}"]`).click();
})();
function freePackClock(){
  const label=document.querySelector('#packList [data-pack=free] .pack-price');
  if(!label)return;
  const left=Math.max(0,Math.ceil(((S.nextFree||0)-Date.now())/60000));
  label.textContent=left?`${Math.floor(left/60)}h ${left%60}m`:'FREE · Ready';
}
freePackClock();setInterval(freePackClock,30000);
