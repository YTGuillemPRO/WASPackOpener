// One versioned save per authenticated account. Never combine two economies.
function packProgress(state){
  const {_sync,loggedIn,userName,club,...progress}=state;
  return JSON.stringify({...progress,club:club.map(card=>[card.id,card.finish||''])});
}
function unpackProgress(payload){
  const state=JSON.parse(payload);
  if(!Array.isArray(state.club)||!Number.isFinite(state.coins)||!Array.isArray(state.pass?.owned))throw Error('Invalid save');
  state.club=state.club.map(([id,finish])=>{
    const card=PLAYERS.find(p=>p.id===id);
    if(!card)throw Error('Unknown card');
    return finish?{...card,finish}:card;
  });
  return state;
}
function syncDecision(meta,revision){
  if(!revision)return meta?.revision?'conflict':'upload';
  if(!meta?.revision)return 'conflict';
  if(meta.revision!==revision)return meta.dirty?'conflict':'load';
  return meta.dirty?'upload':'ready';
}
function selectAccount(uid){
  if(uid===saveOwner)return true;
  try{
    // Keep the pre-sync local club intact as a migration backup.
    if(uid&&!localStorage.getItem(accountKey(uid))&&!localStorage.getItem(legacyKey+':imported')){
      localStorage.setItem(accountKey(uid),JSON.stringify(S));
      localStorage.setItem(legacyKey+':imported',uid);
    }
    localStorage.setItem(legacyKey+':active',uid);
    location.reload();
  }catch{showToast('Storage unavailable. Cannot switch saves.');}
  return false;
}
function startCloud(user){
  const ref=db.ref('playerSaves/'+user.uid),box=document.getElementById('cloudBox');
  const button=document.getElementById('cloudClub'),status=document.getElementById('cloudStatus');
  const upload=document.getElementById('cloudSave'),load=document.getElementById('cloudLoad');
  const backup=LS_KEY+':previous';
  let remote,writing=false,timer,initial=true,paused=false;
  const active=()=>currentUser===user && localStorage.getItem(legacyKey+':active')===user.uid;
  function message(label,text){
    button.textContent=label;status.textContent=text;
    upload.disabled=writing||remote===undefined;load.disabled=writing||!remote;
  }
  function summary(v){return `${v.identity?.name||'Club'} · ${v.club.length} cards · ${v.coins} coins · ${v.pass?.xp||0} XP`;}
  function compare(){
    document.getElementById('saveCompare').textContent=`Device: ${summary(S)}\nCloud: ${remote?summary(unpackProgress(remote.payload)):'No save yet'}`;
    if(!box.open)box.showModal();
  }
  function fail(){paused=true;message('Sync paused','Saved locally. Check connection and Firebase permissions, then reload.');}
  function restore(){
    if(!active()||!remote||writing)return;
    try{
      const next=unpackProgress(remote.payload);
      next._sync={revision:remote.revision,dirty:false};
      localStorage.setItem(backup,JSON.stringify(S));
      localStorage.setItem(LS_KEY,JSON.stringify(next));
      paused=true;location.reload();
    }catch{fail();}
  }
  async function write(expected){
    if(!active()||writing||remote===undefined)return;
    clearTimeout(timer);
    const payload=packProgress(S);
    writing=true;message('Saving…','Waiting for Firebase confirmation.');
    try{
      const result=await ref.transaction(old=>{
        if((old?.revision||0)!==expected)return;
        return {revision:expected+1,payload};
      },undefined,false);
      if(!active())return;
      writing=false;
      if(!result.committed){receive(result.snapshot);return;}
      remote=result.snapshot.val();
      S._sync={revision:remote.revision,dirty:payload!==packProgress(S)};
      localStorage.setItem(LS_KEY,JSON.stringify(S));
      paused=false;
      if(S._sync.dirty)queueCloud();else message('Synced ✓','Progress saved to your account.');
    }catch{writing=false;fail();}
  }
  function receive(snapshot){
    if(!active()||writing)return;
    remote=snapshot.val();
    try{if(remote)unpackProgress(remote.payload);}catch{remote=undefined;fail();return;}
    const decision=syncDecision(S._sync,remote?.revision);
    paused=decision==='load'||decision==='conflict';
    if(decision==='load'&&initial)restore();
    else if(paused){message('Choose save','Progress differs. Choose one save, not both. Loading will restart the game.');compare();}
    else if(decision==='upload')write(S._sync?.revision||0);
    else message('Synced ✓','Progress saved to your account.');
    initial=false;
  }
  // Avoid replacing a running match when another device commits a newer version.
  button.hidden=false;button.onclick=compare;
  upload.onclick=()=>{
    if(!confirm('Replace cloud progress with this device?'))return;
    try{if(remote)localStorage.setItem(backup,JSON.stringify(unpackProgress(remote.payload)));}catch{fail();return;}
    write(remote?.revision||0);
  };
  load.onclick=()=>{if(confirm('Use cloud progress and restart?'))restore();};
  queueCloud=()=>{
    if(paused||writing||remote===undefined)return;
    clearTimeout(timer);message('Saving…','Waiting for Firebase confirmation.');
    timer=setTimeout(()=>{if(!paused&&S._sync?.dirty)write(S._sync.revision||0);},350);
  };
  message('Connecting…','Checking account progress…');
  ref.on('value',receive,fail);
}
