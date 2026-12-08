/* ============================================================
   WAS CARD OPENER v5 — boot, wallet & My Club (js/game.js)
   No create-your-player: you start as a collector with 500
   coins. Everything runs from the 4 tabs.
   ============================================================ */
function renderCoins(){
 document.getElementById('coins').textContent=fmt(S.coins);
 const lp=document.getElementById('luckPill');
 if(lp)lp.style.display=isLucky()?'':'none';
}

function renderClub(){
 const cat=catalog();const catMap={};cat.forEach(p=>catMap[p.id]=p);
 const owned=Object.keys(S.club);
 const total=owned.reduce((a,id)=>a+S.club[id],0);
 const uniq=owned.filter(id=>catMap[id]).length;
 document.getElementById('clubStats').innerHTML='<b>'+uniq+'</b> / '+cat.length+' unique cards · '+fmt(total)+' copies owned · catalog: REAL players only';
 const cards=owned.map(id=>({p:catMap[id],n:S.club[id]})).filter(x=>x.p).sort((a,b)=>b.p.rating-a.p.rating);
 document.getElementById('clubGrid').innerHTML=cards.map(x=>'<div class="slot">'+cardHTML(x.p)+(x.n>1?'<span class="dupe">×'+x.n+'</span>':'')+'<button class="sell" onclick="sellCard(\''+x.p.id+'\')">Sell '+fmt(sellValue(x.p))+' 🪙</button></div>').join('')||'<div class="empty">No cards yet — open packs in the STORE tab 🃏</div>';
 document.getElementById('clubNameIn').value=S.clubName;
}
function sellCard(id){
 const n=S.club[id]||0;if(!n)return;
 const p=catalog().find(x=>x.id===id);if(!p)return;
 if(n>1)S.club[id]=n-1;else delete S.club[id];
 S.coins+=sellValue(p);save();renderCoins();renderClub();
 toast('Sold '+esc(p.name)+' · +'+fmt(sellValue(p))+' coins',true);
}
function sellDupes(){
 let gain=0;
 Object.keys(S.club).forEach(id=>{const extra=S.club[id]-1;if(extra>0){const p=catalog().find(x=>x.id===id);if(p)gain+=extra*sellValue(p);S.club[id]=1;}});
 if(gain>0){S.coins+=gain;save();renderCoins();renderClub();toast('Duplicates sold · +'+fmt(gain)+' coins',true);}
 else toast('No duplicates to sell');
}
function saveClubName(){
 const v=document.getElementById('clubNameIn').value.trim().slice(0,20)||'MY CLUB';
 S.clubName=v;save();renderLeague();toast('Club name saved ✓',true);
}

/* ---- save / import ---- */
function openSaveCode(){showCodeOut('SAVE CODE — paste it on another device with «Import save»',saveCode());}
function openImportSave(){openModal('<div class="mtitle">IMPORT SAVE</div><label class="flab">Paste your WAS1: code — it replaces the progress on this device</label><textarea class="fin ta" id="impIn"></textarea><div class="mfoot"><button class="btn" onclick="doImportSave()">Import</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div>');}
function doImportSave(){
 if(importSaveCode(document.getElementById('impIn').value)){closeModal();renderAll();toast('Save imported ✓',true);}
 else toast('Invalid save code');
}

function renderAll(){renderCoins();renderStore();renderClub();renderEncounters();renderLeague();}

/* ---- boot ---- */
load();
document.getElementById('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v);});
go('store');
