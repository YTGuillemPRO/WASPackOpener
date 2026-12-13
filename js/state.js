const LS_KEY = 'was_opener_save_v2';

const defaultState = {
  coins: 10000,
  club: [],
  loggedIn: false,
  userName: ''
};

let S = JSON.parse(localStorage.getItem(LS_KEY)) || defaultState;

function save() {
  localStorage.setItem(LS_KEY, JSON.stringify(S));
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
