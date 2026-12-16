// Enable only after deploying the Firebase rules and assigning the admin UID.
const customGiftsEnabled = false;
const giftTypes = {nova:6, crown:7};
const adminOpen = document.getElementById('adminOpen');
const adminDialog = document.getElementById('adminDialog');
const recipients = document.getElementById('recipient');
const customChoice = document.getElementById('customChoice');
const grant = document.getElementById('grant');
const grantStatus = document.getElementById('grantStatus');
let giftInventory = [];
let unbindGifts = () => {};
function availableKits() {
  return [...pass.owned.filter(i=>!Object.values(giftTypes).includes(i)), ...giftInventory];
}
for (const [key,i] of Object.entries(giftTypes)) customChoice.add(new Option(kits[i][0],key));
function blueBurst(avatar) {
  if (!avatar || !avatar.label.offsetWidth) return;
  const fx = document.createElement('span');
  fx.className='blueBurst';
  for(let i=0;i<24;i++) {
    const spark=document.createElement('i');
    spark.style.setProperty('--angle',i*15+'deg');
    spark.style.setProperty('--radius',i%2?'85px':'120px');
    fx.append(spark);
  }
  avatar.label.append(fx);
  setTimeout(()=>fx.remove(),1100);
}
function bindCustoms(user) {
  unbindGifts();
  adminOpen.hidden=true;
  adminDialog.close();
  giftInventory=[];
  if(Object.values(giftTypes).includes(pass.kit)){ pass.kit=0; wearJersey(player,kits[0][1]); }
  if (!user || !customGiftsEnabled) return;
  const role=db.ref('admins/'+user.uid);
  const gifts=db.ref('customGifts');
  let previous=null;
  function onRole(snapshot){
    adminOpen.hidden=snapshot.val()!==true;
    if(adminOpen.hidden) adminDialog.close();
  }
  function receive(snapshot){
    const all=snapshot.val() || {};
    giftInventory=Object.keys(giftTypes).filter(k=>all[user.uid]?.[k]).map(k=>giftTypes[k]);
    if(previous) {
      for(const uid of [user.uid,...Object.keys(otherPlayers)]) {
        for(const [key,i] of Object.entries(giftTypes)) {
          if(!all[uid]?.[key] || previous[uid]?.[key]) continue;
          const self=uid===user.uid;
          blueBurst(self?player:otherPlayers[uid]);
          if(self) showToast(`Gift received: ${kits[i][0]}! Equip it in Jersey shop.`);
        }
      }
    }
    previous=all;
    if(machine.open && screenBox.querySelector('.kit')) openLocker();
  }
  role.on('value',onRole,()=>{adminOpen.hidden=true;adminDialog.close();});
  gifts.on('value',receive,()=>{giftInventory=[];});
  unbindGifts=()=>{role.off('value',onRole);gifts.off('value',receive);};
}
adminOpen.onclick=()=>{
  if(adminOpen.hidden || !room?.ready) return showToast('Connect to the arcade first.');
  recipients.replaceChildren();
  for(const [uid,avatar] of Object.entries(otherPlayers)) {
    recipients.add(new Option(`${avatar.label.textContent} · ${uid.slice(-6)}`,uid));
  }
  recipients.add(new Option('My account',currentUser.uid));
  grantStatus.textContent='Choose a player and a jersey.';
  adminDialog.showModal();
};
grant.onclick=async()=>{
  const uid=recipients.value, key=customChoice.value;
  if(adminOpen.hidden || !room?.ready || grant.disabled) return;
  if(uid!==currentUser.uid && !otherPlayers[uid]) {grantStatus.textContent='Player left the arcade.';return;}
  grant.disabled=true;
  try {
    const ref=db.ref(`customGifts/${uid}/${key}`);
    if((await ref.once('value')).exists()) {grantStatus.textContent='Already owned.';return;}
    await ref.set(true);
    grantStatus.textContent='Custom delivered!';
  } catch { grantStatus.textContent='Gift not confirmed. Check database permissions.'; }
  finally { grant.disabled=false; }
};

// Cosmetic preview only. Never change the saved kit or multiplayer payload.
const demoBox = document.getElementById('demoBox');
const demoAvatar = document.getElementById('demoAvatar');
const demoResult = document.getElementById('demoResult');
const demoReset = document.getElementById('demoReset');
const demoChoices = document.getElementById('demoChoices');
let selectedDemo = giftTypes.nova;
function paintDemo(id) {
  document.getElementById('demoShirt').replaceChildren(jerseyCanvas(kits[id][1]));
}
function buildDemoChoices() {
for (const id of Object.values(giftTypes)) {
  const button = document.createElement('button');
  button.className = 'btn ghost';
  button.append(jerseyCanvas(kits[id][1]),kits[id][0]);
  button.setAttribute('aria-pressed', id === selectedDemo);
  button.onclick = () => {
    selectedDemo = id;
    for (const choice of demoChoices.children) choice.setAttribute('aria-pressed', choice === button);
    demoResult.textContent = `${kits[id][0]} selected · Ready to gift`;
  };
  demoChoices.append(button);
}
}
document.getElementById('demoOpen').onclick = () => {
  if (!demoChoices.children.length) buildDemoChoices();
  const equipped = kits.findIndex(k=>k[1]===player?.fabric);
  paintDemo(equipped < 0 ? pass.kit : equipped);
  demoResult.textContent = 'Choose a jersey to try it on.';
  demoBox.showModal();
};
document.getElementById('demoGive').onclick = () => {
  paintDemo(selectedDemo);
  demoAvatar.querySelector('.blueBurst')?.remove();
  blueBurst({label:demoAvatar});
  demoResult.textContent = `${kits[selectedDemo][0]} received! · Local preview`;
  if (player) {
    wearJersey(player,kits[selectedDemo][1]);
    demoReset.hidden = false;
  }
};
document.getElementById('demoClose').onclick = () => demoBox.close();
demoBox.onclose = () => {
  if (!demoReset.hidden && player) blueBurst(player);
};
demoReset.onclick = () => {
  wearJersey(player,kits[pass.kit][1]);
  demoReset.hidden = true;
  showToast('Original jersey restored');
};
