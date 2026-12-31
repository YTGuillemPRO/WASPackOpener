const legacyKey='was_opener_save_v2';
const accountKey=uid=>legacyKey+':user:'+uid;
let saveOwner='',LS_KEY=legacyKey,queueCloud=()=>{};
try{
  saveOwner=localStorage.getItem(legacyKey+':active')||'';
  if(saveOwner)LS_KEY=accountKey(saveOwner);
  else if(localStorage.getItem(legacyKey+':imported'))LS_KEY=legacyKey+':guest';
}catch{}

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
  try {
    if(saveOwner)S._sync={revision:S._sync?.revision||0,dirty:true};
    localStorage.setItem(LS_KEY, JSON.stringify(S));
    queueCloud();return true;
  }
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
