/* ============================================================
   WAS PACK OPENER — UI: rendering & interactions (js/ui.js)
   Sections: helpers · nav · packs · club · lineup · lobby ·
             match · league · level/daily · studio · live data · auth
   ============================================================ */

/* ---------- helpers ---------- */
function cardHTML(p,big){const t=tier(p);const rl=p.rating>=1000?' long':'';const st=['pac','sho','pas','dri','def','phy'].map(k=>'<div class="st"><b>'+(p[k]??'?')+'</b><i>'+k.toUpperCase()+'</i></div>').join('');return '<div class="card '+t+(big?' big':'')+'"><div class="top"><div><div class="rt'+rl+'">'+p.rating+'</div><div class="ps">'+esc(p.pos||'--')+'</div></div><div class="badge">WAS</div></div><div class="nm">'+esc(p.name)+'</div><div class="stats">'+st+'</div></div>';}
const ovl=document.getElementById('ovl'),stage=document.getElementById('ovlStage'),hint=document.getElementById('ovlHint');
function openOvl(okText){const ok=document.getElementById('ovlOk');ok.textContent=okText||'Awesome!';ok.style.display='';ovl.classList.add('on');}
let toastT=null;
function toast(m){const t=document.getElementById('toast');t.innerHTML=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2800);}
let _lastCoins=null;
function renderCoins(){const el=document.getElementById('coins');el.textContent=fmt(S.coins);const w=el.closest('.wallet');if(_lastCoins!==null&&_lastCoins!==S.coins){w.classList.remove('bump');void w.offsetWidth;w.classList.add('bump');}_lastCoins=S.coins;}
/* clean in-page confirm (no ugly native dialogs) */
let cmResolve=null;
function askConfirm(msg){document.getElementById('cmText').textContent=msg;document.getElementById('cmodal').classList.add('on');return new Promise(res=>{cmResolve=res;});}
function closeConfirm(v){const m=document.getElementById('cmodal');if(!m.classList.contains('on'))return;m.classList.remove('on');if(cmResolve){cmResolve(!!v);cmResolve=null;}}
function copyText(ta,msg){ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy')}catch(e){}if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(ta.value).then(()=>toast(msg),()=>{if(ok)toast(msg)});}else if(ok)toast(msg);}
function showCode(title,code){stage.innerHTML='';hint.textContent=title;const ta=document.createElement('textarea');ta.className='t';ta.value=code;ta.readOnly=true;ta.style.width='min(560px,92vw)';ta.style.height='110px';ta.style.fontSize='11px';ta.onclick=()=>ta.select();stage.appendChild(ta);const row=document.createElement('div');row.className='btns';const cp=document.createElement('button');cp.className='btn';cp.textContent='Copy';cp.onclick=()=>copyText(ta,'Copied ✔');row.appendChild(cp);stage.appendChild(row);openOvl('Awesome!');}

/* ---------- nav ---------- */
const VIEWS=['packs','club','lineup','lobby','match','league','studio','api'];
function go(v){VIEWS.forEach(x=>document.getElementById('v-'+x).classList.toggle('on',x===v));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(v==='api')fillApiForm();if(v==='club')renderClub();if(v==='lineup')renderLineup();if(v==='lobby')renderLobby();if(v==='studio')stPrev();if(v==='match')renderMatch();if(v==='league')renderLeague();}
document.getElementById('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v);});

/* ---------- packs ---------- */
function renderPacks(){document.getElementById('packList').innerHTML=Object.values(PACKS).map(pk=>'<div class="pack" data-k="'+pk.key+'"><div class="art '+pk.art+'"><span>'+pk.title+'</span></div><h3>'+pk.title+'</h3><p>'+pk.desc+'</p><span class="price"><span class="coin"></span>'+fmt(pk.cost)+'</span></div>').join('');}
document.getElementById('packList').addEventListener('click',e=>{const pk=e.target.closest('.pack');if(pk)openPack(pk.dataset.k);});
function roll(rolls){let r=Math.random()*100;for(const [t,w] of rolls){if(r<w)return t;r-=w;}return rolls[0][0];}
function pickByTier(t){const pool=catalog().filter(p=>tier(p)===t);if(pool.length)return pool[Math.floor(Math.random()*pool.length)];const all=catalog();return all[Math.floor(Math.random()*all.length)];}
function openPack(k){const pk=PACKS[k];if(S.coins<pk.cost){toast('Not enough coins · sell duplicates, claim the daily gift or win matches');return;}S.coins-=pk.cost;save();renderCoins();const pulls=[];for(let i=0;i<pk.n;i++)pulls.push(pickByTier(roll(pk.rolls)));pulls.forEach(p=>S.club[p.id]=(S.club[p.id]||0)+1);save();stage.innerHTML='<div class="packAnim '+pk.art+'">'+pk.title+'</div>';hint.textContent='Tap the pack to open it…';document.getElementById('ovlOk').style.display='none';ovl.classList.add('on');stage._pulls=pulls;stage.onclick=()=>revealPulls(pulls);}
function revealPulls(pulls){stage.onclick=null;stage.innerHTML='';hint.textContent='';openOvl('Awesome!');pulls.forEach((p,i)=>{setTimeout(()=>{const w=document.createElement('div');w.innerHTML=cardHTML(p,tier(p)==='special'||p.rating>=85);const c=w.firstChild;if(tier(p)==='special'||p.rating>=85){c.classList.add('glow');hint.textContent='RARE CARD! '+p.name+' ('+fmt(p.rating)+')';}stage.appendChild(c);},i*650);});}
document.getElementById('ovlOk').addEventListener('click',()=>{ovl.classList.remove('on');renderAll();});

/* ---------- club ---------- */
function renderClub(){const g=document.getElementById('clubGrid');const q=(document.getElementById('q').value||'').toLowerCase();const f=document.getElementById('fR').value;const cat={};catalog().forEach(p=>cat[p.id]=p);const owned=Object.keys(S.club).map(id=>cat[id]).filter(Boolean);const list=owned.filter(p=>(!q||p.name.toLowerCase().includes(q))&&(!f||tier(p)===f)).sort((a,b)=>b.rating-a.rating);document.getElementById('clubEmpty').style.display=list.length?'none':'block';g.innerHTML=list.map(p=>'<div class="own" data-id="'+p.id+'"><button class="giftBtn" title="Gift this card">🎁</button>'+cardHTML(p)+'<span class="cnt">x'+S.club[p.id]+'</span></div>').join('');const uniq=owned.length,total=owned.reduce((a,p)=>a+S.club[p.id],0);document.getElementById('clubStats').textContent=uniq+' unique cards · '+total+' total · '+(S.apiPlayers?'live data active':'demo catalog');}
document.getElementById('clubGrid').addEventListener('click',e=>{const gb=e.target.closest('.giftBtn');if(gb){const el=gb.closest('.own');const p=catalog().find(x=>x.id===el.dataset.id);if(p)showCode('Gift code — send it to a friend, they redeem it in their CLUB tab 🎁',giftCode(p));return;}const el=e.target.closest('.own');if(!el)return;const p=catalog().find(x=>x.id===el.dataset.id);if(!p)return;if(S.club[p.id]>1){const val=sellValue(p);askConfirm('Sell 1 duplicate of '+p.name+' for '+fmt(val)+' coins?').then(ok=>{if(ok){S.club[p.id]--;S.coins+=val;save();renderAll();}});}else toast('It is your only '+p.name+' card · cannot be sold');});
document.getElementById('sellDup').addEventListener('click',()=>{let got=0;Object.keys(S.club).forEach(id=>{if(S.club[id]>1){got+=(S.club[id]-1)*sellValue(catalog().find(p=>p.id===id)||CRUZ);S.club[id]=1;}});if(got){S.coins+=got;save();toast('+'+fmt(got)+' coins for duplicates');renderAll();}else toast('No duplicates to sell');});
document.getElementById('redeemBtn').addEventListener('click',()=>{stage.innerHTML='';hint.textContent='Paste a gift code to receive the card 🎁';const ta=document.createElement('textarea');ta.className='t';ta.placeholder='WAS1:…';ta.style.width='min(560px,92vw)';ta.style.height='110px';stage.appendChild(ta);const row=document.createElement('div');row.className='btns';const b=document.createElement('button');b.className='btn';b.textContent='Redeem';b.onclick=()=>{if(redeemGift(ta.value))ovl.classList.remove('on');};row.appendChild(b);stage.appendChild(row);openOvl('Awesome!');});
function redeemGift(code){const d=dec(code);if(!d||d.g!=='gift'||!d.n){toast('Invalid gift code');return false;}const p={id:'g'+Date.now().toString(36)+Math.floor(Math.random()*99),name:String(d.n).slice(0,20),pos:String(d.pos||'--').slice(0,3).toUpperCase(),rating:numR(d.r)||60};if(d.sp)p.special=1;['pac','sho','pas','dri','def','phy'].forEach((k,i)=>{if(d.st&&d.st[i])p[k]=Math.max(1,Math.min(99,Math.round(+d.st[i]||0)))});fillStats(p);S.custom.push(p);S.club[p.id]=(S.club[p.id]||0)+1;save();refreshTiers();renderAll();toast('🎁 '+p.name+' joined your club!');return true;}
document.getElementById('q').addEventListener('input',renderClub);document.getElementById('fR').addEventListener('change',renderClub);

/* ---------- lineup ---------- */
const FORM=[{pos:'GK',x:50,y:92},{pos:'LB',x:12,y:76},{pos:'CB',x:37,y:78},{pos:'CB',x:63,y:78},{pos:'RB',x:88,y:76},{pos:'CM',x:26,y:52},{pos:'CM',x:50,y:56},{pos:'CM',x:74,y:52},{pos:'LW',x:16,y:26},{pos:'ST',x:50,y:18},{pos:'RW',x:84,y:26}];
function buildPitch(){const pitch=document.getElementById('pitch');FORM.forEach((s,i)=>{const d=document.createElement('div');d.className='slot';d.style.left=s.x+'%';d.style.top=s.y+'%';d.dataset.i=i;pitch.appendChild(d);});pitch.addEventListener('click',e=>{const sl=e.target.closest('.slot');if(sl)openPicker(+sl.dataset.i);});}
function posMatch(pp,sp){if(!pp)return false;if(pp===sp)return true;const g={LB:['CB','LB','LWB'],RB:['CB','RB','RWB'],CB:['CB'],CDM:['CM','CDM'],CM:['CM','CDM','CAM'],CAM:['CM','CAM','LW','RW'],LW:['LW','CAM','ST'],RW:['RW','CAM','ST'],ST:['ST','LW','RW'],GK:['GK']};return (g[pp]||[pp]).includes(sp);}
function renderLineup(){FORM.forEach((s,i)=>{const d=document.querySelector('.slot[data-i="'+i+'"]');const pid=S.lineup[i];const p=catalog().find(x=>x.id===pid);d.innerHTML=p?cardHTML(p)+'<div class="pos">'+p.pos+'</div>':'<div class="card silver slot-plus">+</div><div class="pos">'+s.pos+'</div>';});const vals=FORM.map((s,i)=>catalog().find(x=>x.id===S.lineup[i])).filter(Boolean).map(p=>p.rating);document.getElementById('teamRate').textContent=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):'—';}
function openPicker(slotI){const owned=ownedPlayers().sort((a,b)=>b.rating-a.rating);if(!owned.length){toast('Open packs first to get players');return;}const sp=FORM[slotI].pos;stage.innerHTML='';hint.textContent='Pick a player for '+sp+' (best matches first):';owned.slice().sort((a,b)=>((posMatch(b.pos,sp)?1:0)-(posMatch(a.pos,sp)?1:0))||b.rating-a.rating).slice(0,24).forEach(p=>{const w=document.createElement('div');w.style.cursor='pointer';w.innerHTML=cardHTML(p);const c=w.firstChild;if(posMatch(p.pos,sp))c.classList.add('glow');c.onclick=()=>{S.lineup[slotI]=p.id;save();ovl.classList.remove('on');renderLineup();};stage.appendChild(c);});const rm=document.createElement('button');rm.className='btn ghost';rm.textContent='Remove player';rm.onclick=()=>{delete S.lineup[slotI];save();ovl.classList.remove('on');renderLineup();};stage.appendChild(rm);openOvl('Awesome!');}
document.getElementById('autoFill').addEventListener('click',()=>{const owned=ownedPlayers().sort((a,b)=>b.rating-a.rating);const used={};FORM.forEach((s,i)=>{let best=null;for(const p of owned){if(!used[p.id]&&posMatch(p.pos,s.pos)&&(!best||p.rating>best.rating))best=p;}if(!best){for(const p of owned){if(!used[p.id]&&(!best||p.rating>best.rating))best=p;}}if(best){used[best.id]=1;S.lineup[i]=best.id;}});save();renderLineup();toast('Starting XI filled');});
document.getElementById('clearLine').addEventListener('click',()=>{S.lineup={};save();renderLineup();});

/* ---------- lobby & encounters ---------- */
let walkTimer=null;
function setPos(x,y){x=Math.max(4,Math.min(96,x));y=Math.max(6,Math.min(94,y));S.lobbyPos={x:x,y:y};const me=document.getElementById('me');if(me){me.style.left=x+'%';me.style.top=y+'%';}checkNear();}
function walkTo(x,y){clearInterval(walkTimer);walkTimer=setInterval(()=>{const dx=x-S.lobbyPos.x,dy=y-S.lobbyPos.y;const d=Math.hypot(dx,dy);if(d<1.6){clearInterval(walkTimer);return;}const s=Math.min(3,d);setPos(S.lobbyPos.x+dx/d*s,S.lobbyPos.y+dy/d*s);},30);}
function checkNear(){document.querySelectorAll('#floor .w[data-id]').forEach(w=>{const n=NPCS.find(x=>x.id===w.dataset.id);if(!n)return;const d=Math.hypot(n.x-S.lobbyPos.x,(n.y-S.lobbyPos.y)*1.7);w.classList.toggle('near',d<10);});}
function renderLobby(){const floor=document.getElementById('floor');if(!floor)return;floor.innerHTML='<div class="fl-mid"></div><div class="fl-cir"></div>';NPCS.forEach(n=>{const d=document.createElement('div');d.className='w'+(n.ring?' '+n.ring:'');d.style.left=n.x+'%';d.style.top=n.y+'%';d.dataset.id=n.id;d.innerHTML='<span>'+n.name[0]+'</span><span class="tag">'+n.name+'</span><span class="bub">TALK 💬</span>';floor.appendChild(d);});const me=document.createElement('div');me.className='w me';me.id='me';me.innerHTML='<span>C</span><span class="tag">CRUZ</span>';floor.appendChild(me);const p=S.lobbyPos||{x:50,y:70};setPos(p.x,p.y);renderItems();}
function renderItems(){const box=document.getElementById('itemsBox');if(!box)return;const has=[];if(S.items&&S.items.boots)has.push(['🥾',"NOVO'S BOOTS",'+2 OVR to your Starting XI']);if(S.items&&S.items.shirt)has.push(['👕',"NOVO'S SHIRT",'+10% coins from matches']);box.innerHTML=has.length?has.map(i=>'<div class="item"><span class="ie">'+i[0]+'</span><div><b>'+i[1]+'</b><small>'+i[2]+'</small></div></div>').join(''):'<div class="empty" style="padding:16px 0">Empty locker — find NOVO in the lobby and earn his boots &amp; shirt.</div>';const obj=document.getElementById('lobObj');if(obj)obj.textContent=(S.items&&S.items.boots)?'Locker complete — flex those rewards 💪':'Objective: find NOVO and get his boots & shirt 🥾👕';}
function talkTo(id){const n=NPCS.find(x=>x.id===id);if(!n)return;stage.innerHTML='';hint.textContent='';const av=document.createElement('div');av.className='dlg-av'+(n.ring?' '+n.ring:'');av.textContent=n.name[0];stage.appendChild(av);const msg=document.createElement('div');msg.className='dlg-txt';msg.textContent=n.line;stage.appendChild(msg);const row=document.createElement('div');row.className='btns';
 if(id==='novo'){if(!S.items||!S.items.boots){const b=document.createElement('button');b.className='btn';b.textContent="Take NOVO's boots & shirt 🎁";b.onclick=()=>{S.items=S.items||{};S.items.boots=1;S.items.shirt=1;save();renderItems();ovl.classList.remove('on');toast("🥾 NOVO'S BOOTS + 👕 NOVO'S SHIRT added to your locker");};row.appendChild(b);}else{const b=document.createElement('button');b.className='btn ghost';b.textContent='Nice boots, right? Go open packs ⚽';b.onclick=()=>{ovl.classList.remove('on');go('packs');};row.appendChild(b);}}
 if(id==='maxi'){const today=new Date().toDateString();const b=document.createElement('button');b.className='btn';b.textContent=S.lobbyTalked&&S.lobbyTalked.maxi===today?'Already thanked today ✔':'Take +50 coins 💰';b.onclick=()=>{if(S.lobbyTalked&&S.lobbyTalked.maxi===today)return;S.lobbyTalked=S.lobbyTalked||{};S.lobbyTalked.maxi=today;S.coins+=50;save();renderCoins();ovl.classList.remove('on');toast('+50 coins from MAXI');};row.appendChild(b);}
 if(id==='lara'){const b=document.createElement('button');b.className='btn';b.textContent='Create a league 🏆';b.onclick=()=>{ovl.classList.remove('on');go('league');};row.appendChild(b);}
 const cl=document.createElement('button');cl.className='btn ghost';cl.textContent='Close';cl.onclick=()=>ovl.classList.remove('on');row.appendChild(cl);stage.appendChild(row);document.getElementById('ovlOk').style.display='none';ovl.classList.add('on');}
document.getElementById('floor').addEventListener('click',e=>{const w=e.target.closest('.w');if(w){if(w.dataset.id)talkTo(w.dataset.id);return;}const r=e.currentTarget.getBoundingClientRect();walkTo((e.clientX-r.left)/r.width*100,(e.clientY-r.top)/r.height*100);});
document.addEventListener('keydown',e=>{if(!document.getElementById('v-lobby').classList.contains('on'))return;const k=e.key.toLowerCase();let dx=0,dy=0;if(k==='arrowleft'||k==='a')dx=-3;if(k==='arrowright'||k==='d')dx=3;if(k==='arrowup'||k==='w')dy=-3;if(k==='arrowdown'||k==='s')dy=3;if(!dx&&!dy)return;e.preventDefault();clearInterval(walkTimer);setPos(S.lobbyPos.x+dx,S.lobbyPos.y+dy);});

/* ---------- match ---------- */
function myXI(){return FORM.map((s,i)=>catalog().find(x=>x.id===S.lineup[i])||null);}
function teamRating(){const arr=myXI();const base=Math.round(arr.reduce((a,p)=>a+(p?p.rating:40),0)/11);return base+(S.items&&S.items.boots?2:0);}
let playing=false;
function renderMatch(){document.getElementById('myRate').textContent='OVR '+fmt(teamRating());}
document.getElementById('goLineup').addEventListener('click',()=>go('lineup'));
document.getElementById('playMatch').addEventListener('click',()=>{if(playing)return;if(!myXI().some(Boolean)){toast('Fill your Starting XI first (LINEUP tab)');return;}
playing=true;const my=teamRating();const cpu=Math.max(1,Math.round(my*(1+(Math.random()*.06-.03))));const cpn=CPU_NAMES[Math.floor(Math.random()*CPU_NAMES.length)];
document.getElementById('cpuName').textContent=cpn;document.getElementById('cpuRate').textContent='OVR '+fmt(cpu);
const feed=document.getElementById('mfeed');feed.innerHTML='';document.getElementById('mres').classList.remove('on');const pb=document.getElementById('playMatch');pb.disabled=true;pb.style.opacity=.6;
const scEl=document.getElementById('score'),mnEl=document.getElementById('minute');let min=0,gs=0,gc=0;scEl.textContent='0 : 0';mnEl.textContent='MIN 0';
function addEv(cls,txt,m){const d=document.createElement('div');d.className='ev '+cls;d.innerHTML=(m?'<span class="mm">'+m+"'</span>":'')+txt;feed.appendChild(d);feed.scrollTop=feed.scrollHeight;while(feed.children.length>40)feed.removeChild(feed.firstChild);}
const rel=(my-cpu)/Math.max(50,(my+cpu)/2);
const chA=()=>Math.max(1.2,Math.min(9,3.4+rel*25)),chB=()=>Math.max(1.2,Math.min(9,3.4-rel*25));
const tick=setInterval(()=>{min++;mnEl.textContent='MIN '+min;scEl.textContent=gs+' : '+gc;
 if(Math.random()*100<chA()){gs++;addEv('goal','⚽ GOOOAL for your WAS XI!',min);}
 else if(Math.random()*100<12)addEv('','Your attack, the rival cuts it off…',min);
 if(Math.random()*100<chB()){gc++;addEv('opp','😮 Goal for '+cpn,min);}
 else if(Math.random()*100<10)addEv('',cpn+' come close, your defence holds',min);
 if(min===45)addEv('sys','— Half-time · WAS XI '+gs+' – '+gc+' '+cpn+' —');
 if(min>=90){clearInterval(tick);mnEl.textContent='FULL-TIME';const win=gs>gc,draw=gs===gc;let rw=win?220+gs*25:draw?110:55;if(S.items&&S.items.shirt)rw=Math.round(rw*1.1);const xp=win?35:draw?18:10;if(win)S.wins++;else if(draw)S.draws++;else S.losses++;S.coins+=rw;save();renderCoins();addXP(xp);addEv('sys','— Full-time —');
 const r=document.getElementById('mres');r.classList.add('on');const t=document.getElementById('mresTxt');t.className='big '+(win?'win':draw?'draw':'loss');t.textContent=win?'VICTORY!':draw?'DRAW':'DEFEAT…';
 document.getElementById('mresRw').textContent='+'+fmt(rw)+' coins · +'+xp+' XP · Record '+S.wins+'W '+S.draws+'D '+S.losses+'L';
 if(S.league){const rc=enc({g:'res',lg:S.league.id,m:S.mgr||'MANAGER',gf:gs,ga:gc});S.lastRes=rc;save();const lr=document.getElementById('lgRes');lr.style.display='block';document.getElementById('lgResTa').value=rc;}else document.getElementById('lgRes').style.display='none';
 pb.disabled=false;pb.style.opacity=1;playing=false;}
},26);});
document.getElementById('lgResCopy').addEventListener('click',()=>copyText(document.getElementById('lgResTa'),'Copied ✔ — paste it in your league tab or Discord'));

/* ---------- league ---------- */
function renderLeague(){const el=document.getElementById('leagueBody');
 if(!S.league){el.innerHTML='<div class="panel"><h2>Create a league</h2><div class="row"><div><label class="f">League name</label><input class="t" id="lgName" maxlength="28" placeholder="WAS Saturday League"></div><div><label class="f">Your manager name</label><input class="t" id="lgMgr" maxlength="16" placeholder="NOVO"></div><div><label class="f">Discord invite (optional)</label><input class="t" id="lgUrl" value="'+DISCORD_INVITE+'"></div></div><p style="margin-top:12px"><button class="btn" id="lgCreate">Create league &amp; get code</button></p><p class="note" style="margin-top:8px">A league code is generated: send it to your friends on Discord. They join by pasting it below, and every match you play gives a result code that updates the standings here.</p></div><div class="panel"><h2>Join a league</h2><label class="f">League code</label><input class="t" id="lgCode" placeholder="WAS1:…"><label class="f">Your manager name</label><input class="t" id="lgMgr2" maxlength="16" placeholder="NOVO"><p style="margin-top:12px"><button class="btn" id="lgJoinBtn">Join league</button></p></div>';
  document.getElementById('lgCreate').onclick=()=>{const name=(document.getElementById('lgName').value||'').trim()||'WAS League';S.mgr=(document.getElementById('lgMgr').value||'').trim()||'MANAGER';S.league={id:'L'+Date.now().toString(36),name:name,owner:S.mgr,discord:(document.getElementById('lgUrl').value||'').trim(),table:{}};save();renderLeague();toast('League created — share your code');};
  document.getElementById('lgJoinBtn').onclick=()=>{const d=dec(document.getElementById('lgCode').value);if(!d||d.g!=='league'||!d.id){toast('Invalid league code');return;}S.mgr=(document.getElementById('lgMgr2').value||'').trim()||'MANAGER';S.league={id:d.id,name:d.name||'WAS League',owner:d.owner||'',discord:d.discord||'',table:{}};save();renderLeague();toast('You joined '+(d.name||'the league'));};
  return;}
 const L=S.league;const rows=Object.keys(L.table||{}).map(m=>Object.assign({m:m},L.table[m])).sort((a,b)=>(b.w*3+b.d)-(a.w*3+a.d)||((b.gf-b.ga)-(a.gf-a.ga)));
 const tbl='<div class="tbl-wrap"><table class="st"><tr><th>Manager</th><th>W</th><th>D</th><th>L</th><th>GF</th><th>GA</th><th>Pts</th></tr>'+rows.map(r=>'<tr'+(r.m===S.mgr?' class="me"':'')+'><td>'+esc(r.m)+'</td><td>'+r.w+'</td><td>'+r.d+'</td><td>'+r.l+'</td><td>'+r.gf+'</td><td>'+r.ga+'</td><td class="pts">'+(r.w*3+r.d)+'</td></tr>').join('')+(rows.length?'':'<tr><td colspan="7" style="color:var(--mut)">No results yet — play a match in the PLAY tab and share your result code</td></tr>')+'</table></div>';
 el.innerHTML='<div class="panel"><h2>'+esc(L.name)+'</h2><p class="note">Created by <b>'+esc(L.owner||'—')+'</b> · you are <b>'+esc(S.mgr)+'</b>'+(L.discord?' · <a href="'+esc(L.discord)+'" target="_blank" rel="noopener">Join the Discord ↗</a>':'')+'</p>'+tbl+'<label class="f">Submit a result code (from any member)</label><input class="t" id="lgResIn" placeholder="WAS1:…"><p style="margin-top:10px"><button class="btn" id="lgAddRes">Add result</button> <button class="btn ghost" id="lgMyCode">My last result code</button> <button class="btn ghost sm" id="lgShare">League code</button> <button class="btn ghost sm" id="lgLeave">Leave league</button></p><p class="note" style="margin-top:8px">How it works: play matches in the <b>PLAY</b> tab — each one generates a result code. Post it in your Discord; anyone in the league pastes it here and the standings update (3 pts per win, 1 per draw).</p></div>';
 document.getElementById('lgAddRes').onclick=()=>{const d=dec(document.getElementById('lgResIn').value);if(!d||d.g!=='res'||d.lg!==L.id){toast('Invalid result code (is it from this league?)');return;}const m=String(d.m||'GUEST').slice(0,16);const t=L.table[m]||(L.table[m]={w:0,d:0,l:0,gf:0,ga:0});const gf=Math.max(0,Math.round(+d.gf||0)),ga=Math.max(0,Math.round(+d.ga||0));t.gf+=gf;t.ga+=ga;if(gf>ga)t.w++;else if(gf===ga)t.d++;else t.l++;save();renderLeague();toast('Result added: '+m+' '+gf+'-'+ga);};
 document.getElementById('lgMyCode').onclick=()=>{if(!S.lastRes){toast('Play a match first — it generates your result code');return;}showCode('My last result code — post it in your league/Discord',S.lastRes);};
 document.getElementById('lgShare').onclick=()=>showCode('League code — send it to your friends so they can join',enc({g:'league',id:L.id,name:L.name,owner:L.owner,discord:L.discord}));
 document.getElementById('lgLeave').onclick=()=>askConfirm('Leave '+L.name+'?').then(ok=>{if(ok){S.league=null;save();renderLeague();toast('You left the league');}});
}

/* ---------- level & daily gift ---------- */
function renderLvl(){document.getElementById('lvlNum').textContent='LV '+S.level;document.getElementById('xpFill').style.width=Math.min(100,Math.round(S.xp/xpNeed(S.level)*100))+'%';}
function addXP(n){S.xp+=n;while(S.xp>=xpNeed(S.level)){S.xp-=xpNeed(S.level);S.level++;S.coins+=100;toast('LEVEL '+S.level+' reached! +100 coins');}save();renderLvl();renderCoins();}
function renderDaily(){const box=document.getElementById('dailyBox');const today=new Date().toDateString();const claimed=S.lastDaily===today;box.innerHTML='<span class="dt">🎁 DAILY GIFT</span><span class="ds">'+(claimed?'Already claimed today. Come back tomorrow for +150 more.':'Free coins every day to open packs. Don\'t miss it!')+'</span><button class="btn sm'+(claimed?' ghost" style="opacity:.55;cursor:default"':'')+'" id="dailyBtn">'+(claimed?'Claimed ✔':'Claim +150')+'</button>';box.querySelector('#dailyBtn').onclick=()=>{if(S.lastDaily===new Date().toDateString())return;S.coins+=150;S.lastDaily=new Date().toDateString();save();renderCoins();renderDaily();toast('+150 coins from the daily gift');};}

/* ---------- card studio ---------- */
document.getElementById('stPos').innerHTML=POSITIONS.map(p=>'<option>'+p+'</option>').join('');
function stPrev(){const r=Math.max(1,Math.min(999999,+document.getElementById('stRat').value||85));const p=fillStats({name:document.getElementById('stName').value||'YOUR_NAME',pos:document.getElementById('stPos').value,rating:r});document.getElementById('stPrev').innerHTML=cardHTML(p,1);}
['stName','stRat','stPos'].forEach(id=>document.getElementById(id).addEventListener('input',stPrev));
document.getElementById('stSave').addEventListener('click',()=>{const name=(document.getElementById('stName').value||'').trim()||'CUSTOM_CRACK';const p=fillStats({id:'c'+Date.now(),name:name.slice(0,18),pos:document.getElementById('stPos').value,rating:Math.max(1,Math.min(999999,+document.getElementById('stRat').value||85))});S.custom.push(p);S.club[p.id]=(S.club[p.id]||0)+1;save();refreshTiers();toast(name+' card saved to your club');go('club');renderAll();});

/* ---------- live data ---------- */
let timer=null;
function fillApiForm(){const a=S.api;document.getElementById('apiMode').value=a.mode;document.getElementById('apiUrl').value=a.url;document.getElementById('apiInt').value=String(a.int);document.getElementById('mapList').value=a.map.list||'';document.getElementById('mapName').value=a.map.name||'';document.getElementById('mapRating').value=a.map.rating||'';document.getElementById('mapPos').value=a.map.pos||'';jsonMapBoxVis();apiStatusText();}
function jsonMapBoxVis(){document.getElementById('jsonMapBox').style.display=document.getElementById('apiMode').value==='json'?'block':'none';}
document.getElementById('apiMode').addEventListener('change',jsonMapBoxVis);
function apiStatusText(){const st=document.getElementById('apiStatus');if(S.api.mode==='demo'){st.className='status ok';st.textContent='Demo mode active · '+SEED.length+' players from the capture + '+FILLER.length+' fillers. Connect a source for real data.';return;}const t=S.lastSync?new Date(S.lastSync).toLocaleTimeString('en'):'—';const n=S.apiPlayers?S.apiPlayers.length:0;if(S.lastSync){st.className='status ok';st.textContent='✔ '+n+' players synced · last: '+t+(S.api.int?' · next refresh in '+S.api.int+' s':' · manual mode');}else{st.className='status';st.textContent='Configured but not synced yet. Press «Save & test».';}}
function setSync(){if(timer){clearInterval(timer);timer=null;}if(S.api.int>0&&S.api.mode!=='demo')timer=setInterval(sync,S.api.int*1000);}
async function sync(silent){const st=document.getElementById('apiStatus');if(S.api.mode==='demo'){S.apiPlayers=null;S.lastSync=null;save();refreshTiers();apiStatusText();renderAll();return;}try{const url=(S.api.url||'').trim();if(!url)throw new Error('Missing source URL');const res=await fetch(url,{cache:'no-store'});if(!res.ok)throw new Error('HTTP '+res.status+' while reading the source');const txt=await res.text();let list;if(S.api.mode==='sheet'){list=parseSheetCSV(txt);}else{let j;try{j=JSON.parse(txt);}catch(e){throw new Error('The URL did not return valid JSON');}const arr=extractArray(j,S.api.map.list);if(!arr)throw new Error('No player list found in the JSON (use the «Player list» field)');list=arr.map((r,i)=>mapToPlayer(r,i,S.api.map)).filter(Boolean);}if(!list.length)throw new Error('The source returned 0 valid players');S.apiPlayers=list;S.lastSync=Date.now();save();refreshTiers();st.className='status ok';st.textContent='✔ '+list.length+' players synced · last: '+new Date().toLocaleTimeString('en')+(S.api.int?' · next refresh in '+S.api.int+' s':'');renderAll();if(!silent)toast('Data updated ('+list.length+' players)');}catch(e){st.className='status err';st.textContent='✖ '+e.message+'\nKeeping the last good data. If your API blocks CORS, run the included proxy: python was-api-proxy.py https://your-api 8080 and use http://localhost:8080/api/players.json';if(!silent)toast('Sync error: '+e.message);}}
document.getElementById('apiSave').addEventListener('click',()=>{S.api={mode:document.getElementById('apiMode').value,url:document.getElementById('apiUrl').value.trim(),int:+document.getElementById('apiInt').value,map:{list:document.getElementById('mapList').value.trim(),name:document.getElementById('mapName').value.trim(),rating:document.getElementById('mapRating').value.trim(),pos:document.getElementById('mapPos').value.trim()}};save();setSync();sync();});
document.getElementById('apiSync').addEventListener('click',()=>{if(S.api.mode==='demo'){apiStatusText();toast('Nothing to sync in demo mode');}else sync();});

/* ---------- render all & welcome ---------- */
function renderAll(){renderCoins();renderPacks();renderClub();renderLineup();stPrev();apiStatusText();renderDaily();renderLvl();renderLobby();}
function cruzIntro(){stage.innerHTML='';hint.textContent="Meet CRUZ — your first character! 302 OVR, already in your club and your starting XI. Walk the LOBBY to meet NOVO and grab his boots & shirt 🥾👕";const w=document.createElement('div');w.innerHTML=cardHTML(CRUZ,1);const c=w.firstChild;c.classList.add('glow');stage.appendChild(c);openOvl("Let's go ⚽");}

/* ---------- auth (Google + email/password) ---------- */
(function initAuth(){
  const box=document.getElementById('authBox');
  if(!box) return;
  const api=window.firebaseAuth;
  const signInBtn=document.getElementById('signInBtn');
  const profile=document.getElementById('userProfile');
  const avatar=document.getElementById('userAvatar');
  const uname=document.getElementById('userName');
  const signOutBtn=document.getElementById('signOutBtn');
  const modal=document.getElementById('authModal');
  const title=document.getElementById('authTitle');
  const errEl=document.getElementById('authErr');
  const emailEl=document.getElementById('authEmail');
  const passEl=document.getElementById('authPass');
  const submitBtn=document.getElementById('authSubmit');
  const closeBtn=document.getElementById('authClose');
  const switchTxt=document.getElementById('authSwitchText');
  const switchLink=document.getElementById('authSwitch');
  const forgot=document.getElementById('authForgot');
  const googleBtn=document.getElementById('googleAuthBtn');
  let mode='login';

  if(!api){
    signInBtn.disabled=true;
    signInBtn.title='Firebase SDK not loaded';
    console.warn('[auth] window.firebaseAuth missing — check js/firebase.js is loaded before ui.js');
    return;
  }

  function setMode(m){
    mode=m;
    if(m==='login'){
      title.textContent='Sign in';
      submitBtn.textContent='Sign in';
      passEl.autocomplete='current-password';
      switchTxt.textContent='No account?';
      switchLink.textContent='Create one';
      forgot.style.display='';
    }else{
      title.textContent='Create account';
      submitBtn.textContent='Create account';
      passEl.autocomplete='new-password';
      switchTxt.textContent='Already have an account?';
      switchLink.textContent='Sign in';
      forgot.style.display='none';
    }
    errEl.textContent='';
  }
  function openModal(){ modal.classList.add('on'); setTimeout(()=>emailEl.focus(),60); }
  function closeModal(){ modal.classList.remove('on'); errEl.textContent=''; passEl.value=''; }
  function showErr(m){ errEl.textContent=m; }

  signInBtn.addEventListener('click',()=>{ setMode('login'); openModal(); });
  closeBtn.addEventListener('click',closeModal);
  modal.addEventListener('click',e=>{ if(e.target===modal) closeModal(); });
  document.addEventListener('keydown',e=>{ if(e.key==='Escape'&&modal.classList.contains('on')) closeModal(); });

  switchLink.addEventListener('click',e=>{ e.preventDefault(); setMode(mode==='login'?'signup':'login'); });

  forgot.addEventListener('click',async e=>{
    e.preventDefault();
    const email=(emailEl.value||'').trim();
    if(!email){ showErr('Type your email first, then press “Forgot your password?”.'); return; }
    try{ await api.resetPassword(email); showErr(''); toast('Reset email sent to '+email); }
    catch(err){ showErr(api.errorText(err)); }
  });

  async function doEmail(){
    const email=(emailEl.value||'').trim();
    const pass=passEl.value||'';
    if(!email){ showErr('Type your email.'); return; }
    if(!pass){ showErr('Type your password.'); return; }
    submitBtn.disabled=true;
    try{
      if(mode==='login') await api.signInEmail(email,pass);
      else await api.signUpEmail(email,pass);
      closeModal();
      toast(mode==='login'?'Welcome back!':'Account created — welcome!');
    }catch(err){ showErr(api.errorText(err)); }
    submitBtn.disabled=false;
  }
  submitBtn.addEventListener('click',doEmail);
  passEl.addEventListener('keydown',e=>{ if(e.key==='Enter') doEmail(); });
  emailEl.addEventListener('keydown',e=>{ if(e.key==='Enter') passEl.focus(); });

  googleBtn.addEventListener('click',async()=>{
    try{ await api.signInGoogle(); closeModal(); toast('Signed in with Google'); }
    catch(err){ showErr(api.errorText(err)); }
  });

  signOutBtn.addEventListener('click',async()=>{
    try{ await api.signOutUser(); toast('Signed out'); }
    catch(err){ toast(api.errorText(err)); }
  });

  api.onAuth(user=>{
    if(user){
      signInBtn.style.display='none';
      profile.style.display='flex';
      avatar.src=user.photoURL||('data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><rect width="48" height="48" rx="24" fill="#2c3e2c"/><circle cx="24" cy="19" r="8" fill="#c9ff4d"/><path d="M8 44c3-9 9-13 16-13s13 4 16 13" fill="#c9ff4d"/></svg>'));
      uname.textContent=user.displayName||user.email||'Player';
      uname.title=user.email||'';
    }else{
      signInBtn.style.display='';
      profile.style.display='none';
    }
  });
})();
