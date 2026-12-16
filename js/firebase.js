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
let returning = auth.isSignInWithEmailLink(location.href);
const cleanUrl = location.origin + location.pathname;
const pendingKey = 'wasPendingEmail';
document.getElementById('signInBtn').onclick = () => dialog.showModal();
document.getElementById('googleLogin').onclick = () => {
  auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())
    .catch(err => message.textContent = err.message);
};
async function emailLogin(event) {
  event?.preventDefault();
  if (submit.disabled) return;
  submit.disabled = true;
  message.textContent = returning ? 'Signing in…' : 'Sending your link…';
  const address = email.value.trim();
  try {
    if (returning) {
      await auth.signInWithEmailLink(address, location.href);
      history.replaceState(null, '', cleanUrl);
      try { localStorage.removeItem(pendingKey); } catch {}
      returning = false;
      submit.textContent = 'Send sign-in link';
      email.value = '';
      message.textContent = 'No password needed. Open the link in your inbox.';
    } else {
      await auth.sendSignInLinkToEmail(address, {url: cleanUrl, handleCodeInApp:true});
      try { localStorage.setItem(pendingKey, address); } catch {}
      message.textContent = 'Check your inbox or spam folder. Open the link to finish signing in.';
    }
  } catch (err) {
    message.textContent = err.code === 'auth/operation-not-allowed'
      ? 'Email link sign-in is not enabled in Firebase yet.' : err.message;
  } finally { submit.disabled = false; }
}
document.getElementById('emailLogin').onsubmit = emailLogin;
if (returning) {
  submit.textContent = 'Confirm email';
  message.textContent = 'Enter the email address that received this link.';
  dialog.showModal();
  try { email.value = localStorage.getItem(pendingKey) || ''; } catch {}
  if (email.value) emailLogin();
}

document.getElementById('signOutBtn').onclick = () => auth.signOut();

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
  save();
});
}
