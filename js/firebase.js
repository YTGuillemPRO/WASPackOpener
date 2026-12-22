let db;
const firebaseConfig = {
  apiKey: "AIzaSyDQ_Uw527gob6oFN1AFzH9eP__vVYMiQuI",
  authDomain: "was-pack-opener.firebaseapp.com",
  projectId: "was-pack-opener",
  storageBucket: "was-pack-opener.firebasestorage.app",
  messagingSenderId: "191072337974",
  appId: "1:191072337974:web:f762fe3be134ed47c01897",
  databaseURL: "https://was-pack-opener-default-rtdb.firebaseio.com"
};


if (!window.firebase || !firebase.auth || !firebase.database) {
  document.getElementById("authBox").hidden = true;
} else {
try { firebase.initializeApp(firebaseConfig); } catch(e) { console.log("Firebase init error:", e); }
const auth = firebase.auth();
db = firebase.database();



document.getElementById('signInBtn').disabled = false;
const dialog = document.getElementById('loginDialog');
const email = document.getElementById('loginEmail');
const submit = document.getElementById('emailSubmit');
const message = document.getElementById('loginStatus');
const password = document.getElementById('loginPassword');
const form = document.getElementById('emailLogin');
dialog.addEventListener('close', () => {
  form.reset();
  message.textContent = 'Use your email and password.';
});
document.getElementById('signInBtn').onclick = () => dialog.showModal();
document.getElementById('googleLogin').onclick = () => {
  auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())
    .catch(err => message.textContent = err.message);
};
async function emailLogin(action) {
  if (submit.disabled || !email.reportValidity()) return;
  const controls = dialog.querySelectorAll('#emailLogin button, #googleLogin');
  controls.forEach(button => button.disabled = true);
  const address = email.value.trim();
  message.textContent = 'Please wait…';
  try {
    if (action === 'forgotPassword') {
      await auth.sendPasswordResetEmail(address);
      message.textContent = 'If an account exists, check your inbox for a reset link.';
    } else if (action === 'createAccount') {
      await auth.createUserWithEmailAndPassword(address, password.value);
    } else {
      await auth.signInWithEmailAndPassword(address, password.value);
    }
  } catch (err) {
    const errors = {
      'auth/operation-not-allowed': 'Email/password sign-in is not enabled in Firebase.',
      'auth/weak-password': 'Choose a stronger password with at least 6 characters.',
      'auth/email-already-in-use': 'Try signing in or resetting your password.',
      'auth/too-many-requests': 'Please wait before trying again.',
      'auth/network-request-failed': 'Check your connection and try again.'
    };
    message.textContent = errors[err.code] || 'Check your email and password and try again.';
  } finally {
    controls.forEach(button => button.disabled = false);
  }
}
form.onsubmit = event => {
  event.preventDefault();
  emailLogin(event.submitter?.id);
};
document.getElementById('forgotPassword').onclick = () => emailLogin('forgotPassword');

document.getElementById('copyUid').onclick = async () => {
  if (!currentUser) return;
  const uid = currentUser.uid;
  try {
    await navigator.clipboard.writeText(uid);
    showToast('Your Firebase UID was copied.');
  } catch { prompt('Copy your Firebase UID', uid); }
};
document.getElementById('editName').onclick = async () => {
  const user = currentUser;
  if (!user) return;
  const displayName = prompt('Choose your player name (2–20 characters)', user.displayName || '')?.trim();
  if (displayName == null) return;
  if (displayName.length < 2 || displayName.length > 20) return showToast('Use 2–20 characters.');
  try {
    await user.updateProfile({displayName});
    if (currentUser !== user) return;
    S.userName = displayName;
    document.getElementById('userName').textContent = displayName;
    save();
    syncLobby();
    showToast('Name updated!');
  } catch { showToast('Could not save your name. Please try again.'); }
};
document.getElementById('signOutBtn').onclick = async () => {
  leaveLobby();
  try { await auth.signOut(); } catch { syncLobby(); showToast('Sign out failed.'); }
};

auth.onAuthStateChanged(user => {
  const btn = document.getElementById('signInBtn');
  const profile = document.getElementById('userProfile');
  
  if (user) {
    dialog.close();
    currentUser = user;
    btn.style.display = 'none';
    profile.style.display = 'flex';
    document.getElementById('userAvatar').src = user.photoURL || 'images/avatar.svg';
    document.getElementById('userName').textContent = user.displayName || 'Player';
    S.loggedIn = true;
    S.userName = user.displayName;
  } else {
    currentUser = null;
    btn.style.display = 'block';
    profile.style.display = 'none';
    S.loggedIn = false;
  }
  bindCustoms(user);
  resumeTrade(user);
  syncLobby();
  save();
});
}

// Explicit, device-to-device transfer. Never load remote HTML or account permissions.
const cloudBackupEnabled = false; // Enable only after testing private RTDB rules.
if (db && cloudBackupEnabled) {
  document.getElementById("cloudClub").hidden = false;
  const box = document.getElementById('cloudBox');
  const status = document.getElementById('cloudStatus');
  const upload = document.getElementById('cloudSave');
  const restore = document.getElementById('cloudLoad');
  document.getElementById('cloudClub').onclick = () => {
    status.textContent = '';
    box.showModal();
  };
  async function transfer(write) {
    const user = currentUser;
    if (!user || game) return status.textContent = 'Sign in and finish your match first.';
    const ref = db.ref(`clubBackups/${user.uid}`);
    upload.disabled = restore.disabled = true;
    status.textContent = 'Connecting…';
    try {
      if (write) {
        status.textContent = '';
        if (!confirm('Replace this account’s cloud backup with the current device club?')) return;
        await ref.set(JSON.stringify({cards:S.club.map(p=>p.id), coins:S.coins, team:S.team, favorites:[...favorites]}));
        status.textContent = 'Club uploaded.';
        return;
      }
      const raw = (await ref.once('value')).val();
      if (currentUser !== user || !box.open || game) return;
      if (!raw) return status.textContent = 'No backup found.';
      const data = JSON.parse(raw);
      const catalog = new Map(PLAYERS.map(p=>[p.id,p]));
      if (![data.cards,data.team,data.favorites].every(ids=>Array.isArray(ids) && ids.every(id=>catalog.has(id))) ||
          !Number.isSafeInteger(data.coins) || data.coins<0 || data.team.length>7 ||
          new Set(data.team).size!==data.team.length || !data.team.every(id=>data.cards.includes(id))) throw Error();
      status.textContent = '';
      if (!confirm(`Replace local club with ${data.cards.length} cards and ${data.coins} coins?`)) return;
      const next = {...S, club:data.cards.map(id=>catalog.get(id)), team:data.team, coins:data.coins, favorites:data.favorites, starterPack:false};
      localStorage.setItem(LS_KEY, JSON.stringify(next));
      location.reload();
    } catch {
      status.textContent = 'Transfer failed. Check your connection and Firebase backup permissions.';
    } finally { upload.disabled = restore.disabled = false; }
  }
  upload.onclick = () => transfer(true);
  restore.onclick = () => transfer(false);
}
