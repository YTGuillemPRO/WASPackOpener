const LS_KEY = 'was_opener_save_v2';

const defaultState = {
  coins: 500,
  starterPack: true,
  club: [],
  loggedIn: false,
  userName: ''
};

let S = defaultState;
try {
  const stored = JSON.parse(localStorage.getItem(LS_KEY));
  if (Array.isArray(stored?.club) && Number.isFinite(stored.coins)) S = stored;
} catch { showToast('Could not load saved progress'); }

const firstVisit = S === defaultState;

function save() {
  try { localStorage.setItem(LS_KEY, JSON.stringify(S)); return true; }
  catch { showToast('Could not save on this device'); return false; }
}

function renderCoins() {
  document.getElementById('coins').textContent = S.coins;
}

function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg;
  t.classList.add('on');
  setTimeout(() => t.classList.remove('on'), 3000);
}
