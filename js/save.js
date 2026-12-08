/* ============================================================
   WAS CARD OPENER v5 — state, localStorage & transfer codes
   (js/save.js) · 100% local: no accounts, no servers
   ============================================================ */
const LS='wasCardV5';
const S={v:5,coins:500,club:{},clubName:'MY CLUB',daily:'',gifts:{},lucky:'',leagues:[]};

function load(){try{const d=JSON.parse(localStorage.getItem(LS)||'null');if(d&&d.v===5&&d.s&&typeof d.s.coins==='number')Object.assign(S,d.s);}catch(e){}}
function save(){try{localStorage.setItem(LS,JSON.stringify({v:5,s:S}));}catch(e){}}

function fmt(n){return Number(n).toLocaleString('en-US');}
function todayStr(){return new Date().toDateString();}

/* ---- shareable codes (base64 JSON) ---- */
function b64o(o){return btoa(unescape(encodeURIComponent(JSON.stringify(o))));}
function unb64(str){try{return JSON.parse(decodeURIComponent(escape(atob(String(str).trim().replace(/\s+/g,'')))));}catch(e){return null;}}

/* Full progress code — MY CLUB → «💾 Save code» */
function saveCode(){return 'WAS1:'+b64o({v:5,s:S});}
function importSaveCode(str){const raw=String(str).trim().replace(/^WAS1:/,'');const d=unb64(raw);if(!d||d.v!==5||!d.s||typeof d.s.coins!=='number'||!d.s.club)return false;Object.keys(S).forEach(k=>delete S[k]);Object.assign(S,d.s);save();return true;}
