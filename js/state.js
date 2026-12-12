/* ============================================================
   WAS PACK OPENER — state, storage, economy & codes (js/state.js)
   ============================================================ */
const LS='wasOpenerV2';
let S_mem=null;
function lsGet(){try{return window.localStorage.getItem(LS)}catch(e){return S_mem}}
function lsSet(v){try{window.localStorage.setItem(LS,v)}catch(e){S_mem=v}}
const STORE_OK=(function(){try{window.localStorage.setItem('was_t','1');window.localStorage.removeItem('was_t');return true}catch(e){return false}})();

const DEF={coins:654,club:{cruz:1},lineup:{9:'cruz'},custom:[],apiPlayers:null,api:{mode:'demo',url:'',int:30,map:{}},lastSync:null,xp:0,level:1,lastDaily:'',wins:0,draws:0,losses:0,league:null,mgr:'',lastRes:'',items:{},welcomed:false,lobbyTalked:{},lobbyPos:{x:50,y:70}};
let S;try{S=Object.assign(JSON.parse(JSON.stringify(DEF)),JSON.parse(lsGet()||'{}'));}catch(e){S=JSON.parse(JSON.stringify(DEF));}
function save(){lsSet(JSON.stringify(S));}

function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function fmt(n){return Math.round(n).toLocaleString('en-US')}

/* ---- tiers & economy ---- */
let TIERS=null;
function refreshTiers(){const rs=catalog().map(p=>p.rating).sort((a,b)=>a-b);TIERS=rs.length?{s:rs[Math.floor(.4*(rs.length-1))],g:rs[Math.floor(.7*(rs.length-1))],sp:rs[Math.floor(.9*(rs.length-1))]}:{s:65,g:75,sp:85};}
function tier(p){if(!TIERS)refreshTiers();return (p.special||p.rating>=TIERS.sp)?'special':p.rating>=TIERS.g?'gold':p.rating>=TIERS.s?'silver':'bronze'}
function base(){return S.apiPlayers?S.apiPlayers:SEED.concat(FILLER);}
function catalog(){return [CRUZ].concat(base()).concat(S.custom);}
function ownedPlayers(){const cat={};catalog().forEach(p=>cat[p.id]=p);return Object.keys(S.club).map(id=>cat[id]).filter(Boolean);}
/* Big overalls (15k+) quick-sell for their rating in coins */
function sellValue(p){const b=SELL[tier(p)]||40;return p.rating>=1000?Math.max(b,Math.round(p.rating)):b;}

/* ---- shareable codes ---- */
function enc(o){return 'WAS1:'+btoa(unescape(encodeURIComponent(JSON.stringify(o))))}
function dec(s){try{s=String(s).trim();if(!/^WAS1:/.test(s))return null;return JSON.parse(decodeURIComponent(escape(atob(s.slice(5)))))}catch(e){return null}}
function giftCode(p){return enc({g:'gift',n:p.name,pos:p.pos||'--',r:p.rating,sp:p.special||0,st:['pac','sho','pas','dri','def','phy'].map(k=>p[k]||0)})}

/* ---- levels ---- */
function xpNeed(l){return 100+(l-1)*50}
