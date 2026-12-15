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
document.getElementById('signInBtn').onclick = () => {
  const provider = new firebase.auth.GoogleAuthProvider();
  auth.signInWithPopup(provider).catch(err => showToast(err.message));
};

document.getElementById('signOutBtn').onclick = () => auth.signOut();

auth.onAuthStateChanged(user => {
  const btn = document.getElementById('signInBtn');
  const profile = document.getElementById('userProfile');
  
  if (user) {
    currentUser = user;
    btn.style.display = 'none';
    profile.style.display = 'flex';
    document.getElementById('userAvatar').src = user.photoURL || '';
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
