/* ============================================================
   WAS CARD OPENER v5 — encounters lobby (js/encounters.js)
   Tap a user → dialog with their line + daily gift.
   Every dialog is closable: ✕, outside click or ESC.
   ============================================================ */
function encIcon(t){return t==='gear'?'🥾':t==='coins'?'🪙':'🏆';}
function renderEncounters(){
 const f=document.getElementById('lobbyFloor');
 f.innerHTML=ENCOUNTERS.map(e=>'<button class="enc'+(e.ring==='vip'?' vip':'')+'" style="left:'+e.x+'%;top:'+e.y+'%" data-id="'+e.id+'" aria-label="'+esc(e.name)+'"><span class="ava">'+encIcon(e.type)+'</span><span class="enm">'+esc(e.name)+'</span></button>').join('');
}
document.getElementById('lobbyFloor').addEventListener('click',e=>{const b=e.target.closest('.enc');if(b)openEnc(ENCOUNTERS.find(x=>x.id===b.dataset.id));});

function openEnc(en){
 if(!en)return;
 const claimed=S.gifts[en.id]===todayStr();
 let inner='';
 if(en.type==='league'){
  inner='<button class="btn" onclick="closeModal();go(\'league\')">🏆 Open Leagues</button>';
 }else{
  const lbl=en.type==='gear'?'🥾 Claim boots + shirt · LUCKY 24h':'🪙 Claim +50 coins';
  inner='<button class="btn" '+(claimed?'disabled':'')+' onclick="claimGift(\''+en.id+'\')">'+lbl+(claimed?' ✓':'')+'</button>';
 }
 openModal('<div class="encdlg"><div class="encava'+(en.ring==='vip'?' vip':'')+'">'+encIcon(en.type)+'</div><h3>'+esc(en.name)+'</h3><p class="eline">'+esc(en.line)+'</p>'+inner+'<p class="mhint">Close with ✕, outside click or ESC</p></div>');
}
function claimGift(id){
 const en=ENCOUNTERS.find(x=>x.id===id);
 if(!en||en.type==='league'||S.gifts[id]===todayStr())return;
 S.gifts[id]=todayStr();
 if(en.type==='gear'){S.lucky=new Date(Date.now()+24*3600*1000).toISOString();toast('🍀 LUCKY for 24h — better pack odds!',true);}
 else{S.coins+=50;toast('+'+50+' coins from '+esc(en.name)+' 🪙',true);}
 save();renderCoins();closeModal();
}
