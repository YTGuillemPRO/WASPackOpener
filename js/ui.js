/* ============================================================
   WAS PACK OPENER — UI (js/ui.js)
   ============================================================ */

// DISEÑO EXACTO DE LAS CARTAS (CRUZ.WAS)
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
let cmResolve=null;
function askConfirm(msg){document.getElementById('cmText').textContent=msg;document.getElementById('cmodal').classList.add('on');return new Promise(res=>{cmResolve=res;});}
function closeConfirm(v){const m=document.getElementById('cmodal');if(!m.classList.contains('on'))return;m.classList.remove('on');if(cmResolve){cmResolve(!!v);cmResolve=null;}}

// NAVEGACIÓN
const VIEWS=['packs','club','lineup','lobby','match','league','api'];
function go(v){
  VIEWS.forEach(x=>document.getElementById('v-'+x).classList.toggle('on',x===v));
  document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));
  if(v==='api')fillApiForm();
  if(v==='club')renderClub();
  if(v==='lineup')renderLineup();
  if(v==='lobby') setTimeout(()=>{ if(typeof init3DLobby==='function') init3DLobby(); }, 100);
  if(v==='match')renderMatch();
  if(v==='league')renderLeague();
}
document.getElementById('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v);});

// PAQUETES
function renderPacks(){
  document.getElementById('packList').innerHTML=Object.values(PACKS).map(pk=>
    `<div class="pack" data-k="${pk.key}">
      <div class="art ${pk.art}">
        <span class="pack-title">${pk.title}</span>
        <span class="pack-price"><span class="coin"></span>${fmt(pk.cost)}</span>
      </div>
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
  
  stage.innerHTML='<div class="packAnim '+pk.art+'">'+pk.title+'</div>';
  hint.textContent='Tap the pack to open it…';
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
document.getElementById('ovlOk').addEventListener('click',()=>{ovl.classList.remove('on');renderAll();});

// CLUB
function renderClub(){
  const g=document.getElementById('clubGrid');
  const q=(document.getElementById('q').value||'').toLowerCase();
  const cat={};catalog().forEach(p=>cat[p.id]=p);
  const owned=Object.keys(S.club).map(id=>cat[id]).filter(Boolean);
  const list=owned.filter(p=>!q||p.name.toLowerCase().includes(q)).sort((a,b)=>b.rating-a.rating);
  document.getElementById('clubEmpty').style.display=list.length?'none':'block';
  g.innerHTML=list.map(p=>`<div class="own" data-id="${p.id}">${cardHTML(p)}<span class="cnt">x${S.club[p.id]}</span></div>`).join('');
}
document.getElementById('q').addEventListener('input',renderClub);

// MATCH
let playing=false;
function renderMatch(){document.getElementById('myRate').textContent='OVR '+(S.level*10);}
document.getElementById('playMatch').addEventListener('click',()=>{
  if(playing)return;
  playing=true;
  const feed=document.getElementById('mfeed');feed.innerHTML='';
  const pb=document.getElementById('playMatch');pb.disabled=true;
  const scEl=document.getElementById('score'),mnEl=document.getElementById('minute');
  let min=0,gs=0,gc=0;
  
  const tick=setInterval(()=>{
    min+=5;mnEl.textContent='MIN '+min;scEl.textContent=gs+' : '+gc;
    if(Math.random()>0.7){gs++;feed.innerHTML+='⚽ GOL TUYO!<br>';}
    if(Math.random()>0.8){gc++;feed.innerHTML+='😮 Gol rival<br>';}
    feed.scrollTop=feed.scrollHeight;
    if(min>=90){clearInterval(tick);mnEl.textContent='FULL-TIME';playing=false;pb.disabled=false;S.coins+=200;save();renderCoins();toast('+200 coins!');}
  },100);
});

// LEVEL
function renderLvl(){document.getElementById('lvlNum').textContent='LV '+S.level;document.getElementById('xpFill').style.width='50%';}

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
      document.getElementById('userAvatar').src=user.photoURL || '';
      document.getElementById('userName').textContent=user.displayName || 'Player';
    }else{
      signInBtn.style.display='';
      profile.style.display='none';
    }
  });
})();

// RE-RENDER BASE
function renderAll(){renderCoins();renderPacks();renderClub();renderLvl();}
function fillApiForm(){}
function renderLineup(){}
function renderLeague(){}
