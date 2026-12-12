/* ============================================================
   WAS PACK OPENER — Firebase auth (js/firebase.js)
   Compat SDK loaded as a classic script BEFORE the rest of
   the app, so window.firebaseAuth is ready for ui.js.
   ============================================================ */

/* Your web app's Firebase configuration */
const firebaseConfig = {
  apiKey: "AIzaSyDQ_Uw527gob6oFN1AFzH9eP__vVYMiQuI",
  authDomain: "was-pack-opener.firebaseapp.com",
  projectId: "was-pack-opener",
  storageBucket: "was-pack-opener.firebasestorage.app",
  messagingSenderId: "191072337974",
  appId: "1:191072337974:web:f762fe3be134ed47c01897",
  measurementId: "G-NNCX0SKQ5W"
};

firebase.initializeApp(firebaseConfig);
try { firebase.analytics(); } catch (e) { /* analytics optional, never breaks the game */ }

const fbAuth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

/* Friendly error messages */
function fbError(err){
  const code = (err && err.code) || '';
  const map = {
    'auth/invalid-email': 'That email address is not valid.',
    'auth/missing-password': 'Please type your password.',
    'auth/user-not-found': 'No account with that email. Create one first.',
    'auth/wrong-password': 'Wrong password. Try again or reset it.',
    'auth/invalid-credential': 'Wrong email or password.',
    'auth/email-already-in-use': 'That email is already registered. Sign in instead.',
    'auth/weak-password': 'Password too weak — use at least 6 characters.',
    'auth/popup-closed-by-user': 'Google popup closed before finishing.',
    'auth/popup-blocked': 'Your browser blocked the Google popup. Allow popups for this site.',
    'auth/cancelled-popup-request': 'Another popup was already open.',
    'auth/too-many-requests': 'Too many attempts. Wait a minute and try again.',
    'auth/operation-not-allowed': 'This sign-in method is not enabled in Firebase.',
    'auth/unauthorized-domain': 'This domain is not authorised in Firebase → Authentication → Settings → Authorized domains.'
  };
  return map[code] || (err && err.message) || 'Something went wrong.';
}

window.firebaseAuth = {
  signInGoogle:  () => fbAuth.signInWithPopup(googleProvider),
  signInEmail:   (email, pass) => fbAuth.signInWithEmailAndPassword(email, pass),
  signUpEmail:   (email, pass) => fbAuth.createUserWithEmailAndPassword(email, pass),
  resetPassword: (email) => fbAuth.sendPasswordResetEmail(email),
  signOutUser:   () => fbAuth.signOut(),
  onAuth:        (cb) => fbAuth.onAuthStateChanged(cb),
  currentUser:   () => fbAuth.currentUser,
  errorText:     fbError
};
