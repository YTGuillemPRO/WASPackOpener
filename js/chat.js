// Match whole words, allowing punctuation between letters without matching e.g. "classic".
const chatWords=['fuck','fucking','fucker','motherfucker','shit','bullshit','bitch','bitches','asshole','dick','cunt','bastard','puta','puto','putas','putos','mierda','joder','gilipollas','cabron','cabrones','polla','coño','cojones','pendejo','hijoputa','hijo de puta','imbecil','maricon','zorra','merda','collons','cabró','fill de puta'];
function chatPattern(word){
  const variants={a:'[aáàä4@]',e:'[eéèë3]',i:'[iíìï1!]',o:'[oóòö0]',u:'[uúùü]',s:'[s5$]',n:'[nñ]',ñ:'[nñ]'};
  return [...word.replaceAll(' ','')].map(c=>(variants[c]||c)+'+').join('[^\\p{L}\\p{N}]*');
}
const profanity=new RegExp('(^|[^\\p{L}\\p{N}])(?:'+chatWords.map(chatPattern).join('|')+')(?=$|[^\\p{L}\\p{N}])','giu');
function cleanChat(value){
  return String(value).normalize('NFKC').replace(/[\p{Cf}\p{Cc}]/gu,'').replace(/\s+/g,' ').trim().replace(profanity,'$1***');
}

(() => {
  const el=id=>document.getElementById(id),box=el('worldChat'),feed=el('chatFeed');
  const input=el('chatText'),send=el('chatSend'),hint=el('chatHint'),reset=el('chatReset');
  let query,user,lastSend=0,timer,muted=new Set(),messages=[];
  function storeMuted(){
    try{localStorage.setItem('chatMuted:'+user.uid,JSON.stringify([...muted]));}catch{}
    reset.hidden=!muted.size;
  }
  reset.onclick=()=>{muted.clear();storeMuted();render();};
  function render(){
    const bottom=feed.scrollHeight-feed.clientHeight-feed.scrollTop<40;
    feed.replaceChildren();
    for(const {id,name,text,at} of messages){
      if(muted.has(id))continue;
      const row=document.createElement('article'),title=document.createElement('b');
      if(id!==user.uid){
        const button=document.createElement('button');button.textContent='Mute';
        button.onclick=()=>{muted.add(id);storeMuted();render();};row.append(button);
      }
      title.textContent=`${id===user.uid?'You':cleanChat(name)} · ${new Date(at).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})}`;
      row.append(title,document.createElement('br'),document.createTextNode(cleanChat(text)));feed.append(row);
    }
    if(bottom)feed.scrollTop=feed.scrollHeight;
  }
  function receive(snapshot){
    const id=snapshot.key,{name,text,at}=snapshot.val();
    if(messages.some(m=>m.id===id&&m.at===at))return;
    messages.push({id,name,text,at});messages.sort((a,b)=>a.at-b.at);messages=messages.slice(-50);render();
  }
  function stop(){
    query?.off('child_added',receive);query?.off('child_changed',receive);query=null;
  }
  box.onclose=stop;
  box.onkeydown=e=>e.stopPropagation();
  el('chatOpen').onclick=()=>{
    if(!currentUser||!db)return showToast('Sign in to use global chat.');
    keys={};stop();
    if(user!==currentUser){
      user=currentUser;messages=[];input.value='';
      try{muted=new Set(JSON.parse(localStorage.getItem('chatMuted:'+user.uid)||'[]'));}catch{muted=new Set();}
    }
    reset.hidden=!muted.size;box.showModal();render();
    send.disabled=Date.now()<lastSend+3000;
    hint.textContent='160 characters · One message every 3 seconds';
    // One slot per UID bounds database growth. Keep the live conversation locally.
    query=db.ref('worldChat').orderByChild('at').limitToLast(50);
    const denied=()=>{hint.textContent='Chat unavailable. Check Firebase rules.';send.disabled=true;};
    query.on('child_added',receive,denied);query.on('child_changed',receive,denied);
  };
  el('chatForm').onsubmit=async e=>{
    e.preventDefault();
    const raw=input.value,text=cleanChat(raw);
    if(!text||send.disabled||!query||user!==currentUser||Date.now()<lastSend+3000)return;
    const name=cleanChat(user.displayName||'Player').slice(0,24)||'Player';
    send.disabled=true;hint.textContent='Sending…';
    try{
      await db.ref('worldChat/'+user.uid).set({text:text.slice(0,160),name,at:firebase.database.ServerValue.TIMESTAMP});
      if(input.value===raw)input.value='';
      lastSend=Date.now();hint.textContent=text.includes('***')?'Message filtered.':'Sent ✓';
      clearTimeout(timer);timer=setTimeout(()=>{send.disabled=false;},3000);
    }catch{hint.textContent='Not sent. Wait 3 seconds or check your connection.';send.disabled=false;}
  };
})();
