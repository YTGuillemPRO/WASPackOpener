/* ============================================================
   WAS PACK OPENER — UI (js/ui.js)
   ============================================================ */

function cardHTML(p,big){
  const t=tier(p);
  const isHuge = p.rating >= 1000;
  const displayOvr = isHuge ? (p.rating/1000).toFixed(1).replace('.0','') + 'K' : p.rating;
  const imgHTML = p.image ? `<img src="${p.image}" class="wc-img" alt="${p.name}" onerror="this.style.display='none'">` : '';
  
  return `
  <div class="was-card ${t}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">💎</div>
    </div>
    <div class="wc-image-container">${imgHTML}</div>
    <div class="wc-name">${esc(p.name)}</div>
    <div class="wc-stats">
      <div class="wc-stat"><span>${p.pac}</span> FIN</div>
      <div class="wc-stat"><span>${p.pas}</span> PAS</div>
      <div class="wc-stat"><span>${p.sho}</span> SHO</div>
      <div class="wc-stat"><span>${p.def}</span> DEF</div>
    </div>
  </div>`;
}

const ovl=document.getElementById('ovl'),stage=document.getElementById('ovlStage'),hint=document.getElementById('ovlHint');
function openOvl(okText){const ok=document.getElementById('ovlOk');ok.textContent=okText||'Awesome!';ok.style.display='';ovl.classList.add('on');}
let toastT=null;
function toast(m){const t=document.getElementById('toast');t.innerHTML=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2800);}
function renderCoins(){document.getElementById('coins').textContent=fmt(S.coins);}

// NAVEGACIÓN
const VIEWS=['packs','club','lobby','match','league','studio'];
function go(v){
  VIEWS.forEach(x=>{
    const el=document.getElementById('v-'+x); 
    if(el) el.classList.toggle('on',x===v);
  });
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  
  if(v==='club') renderClub();
  if(v==='lobby') setTimeout(()=>{ if(typeof init3DLobby==='function') init3DLobby(); }, 100);
  if(v==='match') renderMatch();
}
document.getElementById('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v);});

// PAQUETES
function renderPacks(){
  document.getElementById('packList').innerHTML=Object.values(PACKS).map(pk=>
    `<div class="pack" data-k="${pk.key}">
      <div class="art ${pk.art}"><span>${pk.title}</span></div>
    </div>`
  ).join('');
}
document.getElementById('packList').addEventListener('click',e=>{const pk=e.target.closest('.pack');if(pk)openPack(pk.dataset.k);});
function roll(rolls){let r=Math.random()*100;for(const [t,w] of rolls){if(r<w)return t;r-=w;}return rolls[0][0];}
function pickByTier(t){const pool=catalog().filter(p=>tier(p)===t);if(pool.length)return pool[Math.floor(Math.random()*pool.length)];const all=catalog();return all[Math.floor(Math.random()*all.length)];}

function openPack(k){
  const pk=PACKS[k];
  if(S.coins<pk.cost){toast('No tienes suficientes monedas');return;}
  S.coins-=pk.cost;save();renderCoins();
  
  const pulls=[];for(let i=0;i<pk.n;i++)pulls.push(pickByTier(roll(pk.rolls)));
  pulls.forEach(p=>S.club[p.id]=(S.club[p.id]||0)+1);save();
  
  stage.innerHTML='<div style="font-size:40px; animation: bump 0.5s infinite alternate;">🎁</div>';
  hint.textContent='Haz clic para abrir...';
  document.getElementById('ovlOk').style.display='none';
  ovl.classList.add('on');
  stage.onclick=()=>revealPulls(pulls);
}

function revealPulls(pulls){
  stage.onclick=null;stage.innerHTML='';hint.textContent='';openOvl('Awesome!');
  pulls.forEach((p,i)=>{
    setTimeout(()=>{
      const w=document.createElement('div');
      w.innerHTML=cardHTML(p,true);
      stage.appendChild(w);
    },i*400);
  });
}
document.getElementById('ovlOk').addEventListener('click',()=>{ovl.classList.remove('on');renderClub();});

// CLUB
function renderClub(){
  const g=document.getElementById('clubGrid'); if(!g) return;
  const cat={};catalog().forEach(p=>cat[p.id]=p);
  const owned=Object.keys(S.club).map(id=>cat[id]).filter(Boolean).sort((a,b)=>b.rating-a.rating);
  g.innerHTML=owned.map(p=>`<div class="own">${cardHTML(p)}<span class="cnt" style="position:absolute;top:10px;right:10px;background:#fff;color:#000;padding:2px 8px;border-radius:10px;font-weight:bold;">x${S.club[p.id]}</span></div>`).join('');
}

// MATCH
let playing = false;
function renderMatch(){ document.getElementById('myRate').textContent = 'OVR ' + (S.level * 10); }

document.getElementById('playMatch').addEventListener('click',()=>{
  if(playing) return;
  playing = true;
  const feed = document.getElementById('mfeed');
  feed.innerHTML = 'Comienza el partido...<br>';
  let gs = 0, gc = 0, min = 0;
  document.getElementById('score').textContent = '0 : 0';
  
  const int = setInterval(()=>{
    min += 5;
    document.getElementById('minute').textContent = 'MIN ' + min;
    
    if(Math.random() > 0.7) { gs++; feed.innerHTML += `⚽ <b>GOL TUYO</b> (Min ${min})<br>`; }
    if(Math.random() > 0.8) { gc++; feed.innerHTML += `😮 Gol del rival (Min ${min})<br>`; }
    
    document.getElementById('score').textContent = gs + ' : ' + gc;
    feed.scrollTop = feed.scrollHeight;
    
    if(min >= 90) {
      clearInterval(int);
      playing = false;
      feed.innerHTML += `--- FIN DEL PARTIDO (${gs}-${gc}) ---<br>`;
      const rw = gs > gc ? 500 : (gs === gc ? 200 : 50);
      S.coins += rw;
      save(); renderCoins();
      toast(`+${rw} monedas`);
    }
  }, 300);
});

// AUTH
(function initAuth(){
  const api=window.firebaseAuth; if(!api) return;
  const signInBtn=document.getElementById('signInBtn');
  const profile=document.getElementById('userProfile');
  const modal=document.getElementById('authModal');
  
  signInBtn.addEventListener('click',()=>modal.classList.add('on'));
  document.getElementById('authClose').addEventListener('click',()=>modal.classList.remove('on'));
  
  document.getElementById('googleAuthBtn').addEventListener('click',async()=>{
    try{ await api.signInGoogle(); modal.classList.remove('on'); toast('Signed in!'); }
    catch(err){ toast(api.errorText(err)); }
  });
  document.getElementById('signOutBtn').addEventListener('click',async()=>{
    try{ await api.signOutUser(); toast('Signed out'); }
    catch(err){ toast(api.errorText(err)); }
  });

  api.onAuth(user=>{
    if(user){
      signInBtn.style.display='none';
      profile.style.display='flex';
      document.getElementById('userAvatar').src=user.photoURL || 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"%3E%3Ccircle cx="24" cy="24" r="24" fill="%23333"/%3E%3C/svg%3E';
      document.getElementById('userName').textContent=user.displayName || 'Player';
    }else{
      signInBtn.style.display='';
      profile.style.display='none';
    }
  });
})();

// STUDIO
document.getElementById('stSave').addEventListener('click',()=>{
  const name=document.getElementById('stName').value || 'PLAYER';
  const rat=+document.getElementById('stRat').value || 85;
  const p={id:'c'+Date.now(), name:name, pos:'ST', rating:rat, special:1, pac:99, sho:99, pas:99, def:99};
  S.custom.push(p);
  S.club[p.id]=(S.club[p.id]||0)+1;
  save(); refreshTiers(); toast('Carta guardada!'); go('club'); renderAll();
});

function renderAll(){renderCoins();renderPacks();renderClub();renderLvl();}
function renderLvl(){document.getElementById('lvlNum').textContent='LV '+(S.level||1);}
