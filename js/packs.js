/* ============================================================
   WAS CARD OPENER v5 — store: packs, daily gift, reveal
   (js/packs.js)
   Reveal is a small state machine: idle → anim → reveal → done.
   Cards are credited to the club AT BUY TIME, so closing the
   modal early never loses a pull. All timers are cleaned up.
   ============================================================ */
const RVO={st:'idle',timers:[]};

function roll(rolls,lucky){let r=Math.random()*100+(lucky?8:0);for(const[t,w]of rolls){if(r<w)return t;r-=w;}return rolls[rolls.length-1][0];}
function pickByRarity(k){const c=catalog();let pool=c.filter(p=>rarity(p)===k);if(pool.length)return pool[Math.floor(Math.random()*pool.length)];const i=rarityIdx(k);for(let j=i-1;j>=0;j--){pool=c.filter(p=>rarity(p)===RORDER[j]);if(pool.length)return pool[Math.floor(Math.random()*pool.length)];}for(let j=i+1;j<RORDER.length;j++){pool=c.filter(p=>rarity(p)===RORDER[j]);if(pool.length)return pool[Math.floor(Math.random()*pool.length)];}return c[Math.floor(Math.random()*c.length)];}
function isLucky(){return !!S.lucky&&new Date(S.lucky)>new Date();}

function renderStore(){
 const claimed=S.daily===todayStr();
 document.getElementById('dailyBox').innerHTML='<span class="di">🎁</span><div><b>DAILY GIFT</b><small>'+(claimed?'Already claimed today · come back tomorrow for +150 more.':'+150 coins every day. Free.')+'</small></div><button class="btn" '+(claimed?'disabled':'')+' onclick="claimDaily()">'+(claimed?'Claimed ✓':'Claim +150')+'</button>';
 const jb=document.getElementById('joinBtn');if(jb)jb.href=DISCORD_INVITE;
 document.getElementById('packList').innerHTML=Object.values(PACKS).map(pk=>'<div class="pack" data-k="'+pk.key+'"><div class="art '+pk.key+'"><span>'+pk.title+'</span></div><h3>'+pk.title+'</h3><p>'+pk.desc+'</p><span class="price"><span class="coin"></span>'+fmt(pk.cost)+'</span></div>').join('');
 renderCoins();
}
function claimDaily(){if(S.daily===todayStr()){toast('Already claimed today · come back tomorrow');return;}S.daily=todayStr();S.coins+=150;save();renderStore();toast('+150 coins claimed 🎁',true);}

/* ---- buy & reveal ---- */
function buyPack(k){
 if(RVO.st!=='idle')return;
 const pk=PACKS[k];if(!pk)return;
 if(S.coins<pk.cost){toast('Not enough coins · claim the daily gift, sell duplicates or visit MAXI in Encounters');return;}
 S.coins-=pk.cost;
 const pulls=[];for(let i=0;i<pk.n;i++)pulls.push(pickByRarity(roll(pk.rolls,isLucky())));
 pulls.forEach(p=>S.club[p.id]=(S.club[p.id]||0)+1);
 save();renderCoins();
 openReveal(pk,pulls);
}
function cleanupReveal(){RVO.timers.forEach(clearTimeout);RVO.timers=[];RVO.st='idle';window._onModalClose=null;}
function openReveal(pk,pulls){
 cleanupReveal();
 window._onModalClose=cleanupReveal;
 RVO.st='anim';
 openModal('<div class="packAnim '+pk.key+'" id="tapPack">'+pk.title+'</div><div class="mtap">TAP THE PACK TO OPEN IT</div>');
 const el=document.getElementById('tapPack');
 el.onclick=()=>{if(RVO.st!=='anim')return;RVO.st='reveal';doReveal(pk,pulls);};
}
function isRare(p){const r=rarity(p);return r==='amethyst'||r==='emerald'||r==='icon'||!!p.mod;}
function doReveal(pk,pulls){
 document.getElementById('mBody').innerHTML='<div class="mtitle">'+pk.title+' OPENED</div><div class="pulls" id="pulls"></div><div class="mfoot"><button class="btn" onclick="closeModal()">Sweet!</button></div>';
 let best=null;
 pulls.forEach((p,i)=>{
  RVO.timers.push(setTimeout(()=>{
   const w=document.createElement('div');w.innerHTML=cardHTML(p,true);
   const c=w.firstChild;document.getElementById('pulls').appendChild(c);
   if(isRare(p)){c.classList.add('glow');confetti();}
   if(!best||rarityIdx(rarity(p))>rarityIdx(rarity(best)))best=p;
  },i*650));
 });
 RVO.timers.push(setTimeout(()=>{
  if(best&&isRare(best))toast('🔥 RARE! '+esc(best.name)+' · '+fmt(best.rating)+' OVR',true);
  RVO.st='done';
 },pulls.length*650+80));
}
document.getElementById('packList').addEventListener('click',e=>{const pk=e.target.closest('.pack');if(pk)buyPack(pk.dataset.k);});
