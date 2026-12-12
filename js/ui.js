/* ============================================================
   WAS PACK OPENER — UI (js/ui.js)
   ============================================================ */

// 1. DISEÑO DE LAS CARTAS DE DIAMANTE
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
    <div class="wc-image-container">
      ${imgHTML}
      <div class="wc-icon">◈</div>
    </div>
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
let _lastCoins=null;
function renderCoins(){const el=document.getElementById('coins');el.textContent=fmt(S.coins);const w=el.closest('.wallet');if(_lastCoins!==null&&_lastCoins!==S.coins){w.classList.remove('bump');void w.offsetWidth;w.classList.add('bump');}_lastCoins=S.coins;}

// NAVEGACIÓN
const VIEWS=['packs','club','lineup','lobby','match','league','studio'];
function go(v){
  VIEWS.forEach(x=>{const el=document.getElementById('v-'+x); if(el) el.classList.toggle('on',x===v);});
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  if(v==='club')renderClub();
  if(v==='lineup')renderLineup();
  if(v==='lobby' && typeof init3DLobby==='function') init3DLobby();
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
  if(S.coins<pk.cost){toast('Not enough coins');return;}
  S.coins-=pk.cost;save();renderCoins();
  const pulls=[];for(let i=0;i<pk.n;i++)pulls.push(pickByTier(roll(pk.rolls)));
  pulls.forEach(p=>S.club[p.id]=(S.club[p.id]||0)+1);save();
  
  stage.innerHTML='<div style="font-size:40px; animation: bump 0.5s infinite alternate;">🎁</div>';
  hint.textContent='Tap to open...';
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
  const g=document.getElementById('clubGrid');
  if(!g) return;
  const cat={};catalog().forEach(p=>cat[p.id]=p);
  const owned=Object.keys(S.club).map(id=>cat[id]).filter(Boolean).sort((a,b)=>b.rating-a.rating);
  g.innerHTML=owned.map(p=>`<div class="own" data-id="${p.id}">${cardHTML(p)}<span class="cnt" style="position:absolute;top:0;right:0;background:#fff;color:#000;padding:2px 6px;border-radius:10px;font-weight:bold;">x${S.club[p.id]}</span></div>`).join('');
}

// LINEUP (Básico para que no rompa)
function buildPitch(){
  const pitch=document.getElementById('pitch');
  if(pitch) pitch.innerHTML='<div style="color:#fff;text-align:center;padding-top:150px;">Cancha cargada. (Juega un partido o usa el Club).</div>';
}
function renderLineup(){}

// AUTH (Firebase)
(function initAuth(){
  const box=document.getElementById('authBox'); if(!box) return;
  const api=window.firebaseAuth;
  const signInBtn=document.getElementById('signInBtn');
  const profile=document.getElementById('userProfile');
  const signOutBtn=document.getElementById('signOutBtn');
  const modal=document.getElementById('authModal');
  const googleBtn=document.getElementById('googleAuthBtn');
  const closeBtn=document.getElementById('authClose');

  if(!api) return;

  signInBtn.addEventListener('click',()=>modal.classList.add('on'));
  closeBtn.addEventListener('click',()=>modal.classList.remove('on'));
  
  googleBtn.addEventListener('click',async()=>{
    try{ await api.signInGoogle(); modal.classList.remove('on'); toast('Signed in!'); }
    catch(err){ toast(api.errorText(err)); }
  });
  signOutBtn.addEventListener('click',async()=>{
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
document.getElementById('stSave')?.addEventListener('click',()=>{
  const name=document.getElementById('stName').value || 'PLAYER';
  const rat=+document.getElementById('stRat').value || 85;
  const p={id:'c'+Date.now(), name:name, pos:'ST', rating:rat, special:1};
  S.custom.push(p);
  S.club[p.id]=(S.club[p.id]||0)+1;
  save(); refreshTiers(); toast('Card saved!'); go('club'); renderAll();
});

function renderAll(){renderCoins();renderPacks();renderClub();renderLvl();}
function renderLvl(){document.getElementById('lvlNum').textContent='LV '+(S.level||1);}
function cruzIntro(){}
