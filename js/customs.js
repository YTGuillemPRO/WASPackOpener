// UI hint only. Realtime Database rules enforce every grant independently.
const giftAdminUid = '7Fx8BzZUl2NMaTjRhr4yfMDH7gv1';
const giftTypes = {nova:6, crown:7, light:15};
const adminOpen = document.getElementById('adminOpen');
const adminDialog = document.getElementById('adminDialog');
const recipients = document.getElementById('recipient');
const grant = document.getElementById('grant');
const grantStatus = document.getElementById('grantStatus');
let giftInventory = [];
let customOwners = {};
function paintCustomBadge(avatar, uid) {
  if (!avatar) return;
  const gifts = uid && customOwners[uid];
  const count = Object.keys(giftTypes).filter(k => gifts?.[k] === true).length;
  avatar.label.classList.toggle('lightCreator',gifts?.light===true);
  if(gifts?.light===true) avatar.label.dataset.custom='⚡ LIGHT · CC #001';
  else if (count) avatar.label.dataset.custom = count === 2 ? '♛ CUSTOMS ×2' : '◆ CUSTOM';
  else delete avatar.label.dataset.custom;
}
function updateCustomOwners(all) {
  customOwners = all;
  if(adminDialog.open && !recipients.disabled) refreshGift();
  paintCustomBadge(player,currentUser?.uid);
  for (const [uid, avatar] of Object.entries(otherPlayers)) paintCustomBadge(avatar,uid);
}
let unbindGifts = () => {};
function availableKits() {
  return [...pass.owned.filter(i=>!Object.values(giftTypes).includes(i)), ...giftInventory];
}
// Charge around the avatar first, then release the particles.
const bursts = new Map();
function clearBurst(avatar){
  const fx=bursts.get(avatar);
  if(!fx) return;
  for(const mesh of [fx.points,fx.orb]) {
    avatar.group.remove(mesh);
    mesh.geometry.dispose(); mesh.material.dispose();
  }
  bursts.delete(avatar);
}
function blueBurst(avatar){
  if(!avatar?.group || !document.querySelector('#v-lobby.on')) return;
  clearBurst(avatar);
  const count=64;
  const geometry=new THREE.BufferGeometry();
  const positions=new THREE.BufferAttribute(new Float32Array(count*3),3);
  const colors=new THREE.BufferAttribute(new Float32Array(count*3),3);
  const vectors=[];
  for(let i=0;i<count;i++){
    const angle=i*2.4, speed=1+Math.random()*2.4;
    vectors.push([Math.cos(angle)*speed,Math.random()*5-1,Math.sin(angle)*speed]);
    colors.setXYZ(i,i%4===0 ? .6 : .03,i%3===0 ? .95 : .3,1);
  }
  geometry.setAttribute('position',positions);geometry.setAttribute('color',colors);
  const points=new THREE.Points(geometry,new THREE.PointsMaterial({size:.2,vertexColors:true,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
  points.frustumCulled=false;
  const orb = new THREE.Mesh(new THREE.SphereGeometry(1,32,20),new THREE.ShaderMaterial({
    transparent:true, depthWrite:false,
    uniforms:{charge:{value:0},opacity:{value:0},flare:{value:0}},
    vertexShader:`
      varying vec3 n;
      void main(){
        n=normalMatrix*normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);
      }`,
    fragmentShader:`
      varying vec3 n;
      uniform float charge, opacity, flare;
      void main(){
        vec3 normalDir=normalize(n);
        float rim=pow(1.0-clamp(normalDir.z,0.0,1.0),2.0);
        float highlight=pow(max(0.0,dot(normalDir,normalize(vec3(-0.4,0.55,0.75)))),14.0);
        vec3 base=mix(vec3(0.55,0.96,1.0),vec3(0.01,0.29,1.0),smoothstep(0.0,0.6,charge));
        base=mix(base,vec3(0.015,0.025,0.22),smoothstep(0.55,1.0,charge));
        base+=vec3(0.08,0.48,0.95)*rim+vec3(0.36,0.66,1.0)*highlight*0.65;
        gl_FragColor=vec4(mix(base,vec3(0.64,0.93,1.0),flare),opacity);
      }`
  }));
  orb.position.y=1.5;
  points.visible=false;
  avatar.group.add(points,orb);
  bursts.set(avatar,{points,orb,vectors,positions,start:null});
}
function animateBursts(now){
  for(const [avatar,fx] of bursts){
    fx.start ??= now;
    const elapsed=now-fx.start;
    if(elapsed>=2200 || !avatar.group.parent){clearBurst(avatar);continue;}
    const {orb,points}=fx;
    const uniforms=orb.material.uniforms;
    uniforms.charge.value=Math.min(1,elapsed/1200);
    if(reducedMotion.matches){
      orb.scale.setScalar(1.8);
      uniforms.opacity.value=.6*Math.sin(Math.PI*elapsed/2200);
      continue;
    }
    if(elapsed<1200){
      const t=elapsed/1200;
      orb.scale.setScalar(.75+1.25*(1-(1-t)**3)-.32*t**10);
      uniforms.opacity.value=.35+.55*t;
      continue;
    }
    const t=(elapsed-1200)/1000;
    const r=1-(1-t)**3;
    orb.visible=t<.25;
    orb.scale.setScalar(1.68+2*r);
    uniforms.flare.value=1;
    uniforms.opacity.value=Math.max(0,.82-t*3.28);
    points.visible=true;
    fx.vectors.forEach(([x,y,z],i)=>fx.positions.setXYZ(i,x*r*1.35,1.5+y*r-1.6*t*t,z*r*1.35));
    fx.positions.needsUpdate=true;
    points.material.opacity=1-t*t;
    points.material.size=.26-.18*t;
  }
}
function bindCustoms(user) {
  unbindGifts();
  unbindGifts=()=>{};
  adminOpen.hidden=true;
  adminDialog.close();
  giftInventory=[];
  if(Object.values(giftTypes).includes(pass.kit)){ pass.kit=0; wearJersey(player,kits[0][1]); }
  updateCustomOwners({});
  if (!user) return;
  const role=db.ref('giftAccess');
  const gifts=db.ref('customGifts');
  const rewards=db.ref('arcadeRewards/'+user.uid);
  let previous=null;
  function onRole(){
    if (currentUser !== user) return;
    adminOpen.hidden=user.uid !== giftAdminUid;
    if(adminOpen.hidden) adminDialog.close();
  }
  function receive(snapshot){
    if (currentUser !== user) return;
    const all=snapshot.val() || {};
    const creator=all.ccLightOwner;
    if(typeof creator==='string') all[creator]={...all[creator],light:true};
    updateCustomOwners(all);
    giftInventory=Object.keys(giftTypes).filter(k=>all[user.uid]?.[k]===true).map(k=>giftTypes[k]);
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
  async function collect(snapshot){
    const reward=snapshot.val();
    if(currentUser!==user || reward.claimed || !amounts[reward.kind]?.includes(reward.amount)) return;
    try {
      const claim=await snapshot.ref.child('claimed').transaction(value=>value===true?undefined:true);
      if(!claim.committed || currentUser!==user) return;
      if(reward.kind==='coins') S.coins+=reward.amount;
      applyXP(reward.kind==='xp'?reward.amount:0);
      blueBurst(player);
      showToast(`Received +${reward.amount} ${reward.kind}!`);
    } catch {showToast('Reward pending. Reconnect to retry.');}
  }
  gifts.on('value',receive,()=>{giftInventory=[];updateCustomOwners({});});
  rewards.on('child_added',collect,()=>showToast('Arcade rewards unavailable. Check Firebase rules.'));
  // A successful read of this private path requires no stored role record.
  if(user.uid===giftAdminUid) role.on('value',onRole,()=>{
    adminOpen.hidden=true;
    adminDialog.close();
    showToast('Admin access denied. Check Firebase rules.');
  });
  unbindGifts=()=>{rewards.off('child_added',collect);role.off('value',onRole);gifts.off('value',receive);};
}
const amounts={coins:[250,500,1000,2500],xp:[50,100,250,500]};
const giftChoices=document.getElementById('giftChoices');
let kind='kit', selection;
function chooseKind(next){
  kind=next;
  for(const tab of document.querySelectorAll('#giftTabs button')) tab.setAttribute('aria-pressed',tab.dataset.kind===kind);
  giftChoices.replaceChildren();
  const options=kind==='kit' ? Object.keys(giftTypes) : amounts[kind];
  for(const value of options){
    const button=document.createElement('button');
    button.className='btn ghost';
    if(kind==='kit'){
      const [name,color]=kits[giftTypes[value]];
      button.append(jerseyCanvas(color),name);
    } else {
      button.textContent=kind==='coins'?`🪙 ${value}`:`✦ ${value} XP`;
    }
    button.onclick=()=>{
      selection=value;
      for(const el of giftChoices.children) el.setAttribute('aria-pressed',el===button);
      refreshGift();
    };
    giftChoices.append(button);
  }
  giftChoices.firstChild.click();
}
for(const tab of document.querySelectorAll('#giftTabs button')) tab.onclick=()=>chooseKind(tab.dataset.kind);
function refreshGift(){
  const uid=recipients.value;
  const owned=kind==='kit' && customOwners[uid]?.[selection]===true;
  const creatorGift=kind==='kit' && selection==='light';
  const assigned=creatorGift && !!customOwners.ccLightOwner && !owned;
  const online=room?.ready && room.active && (uid===currentUser?.uid || otherPlayers[uid]);
  grant.disabled=!!owned || assigned || !online;
  const label=kind==='kit'?kits[giftTypes[selection]][0]:`${selection} ${kind==='xp'?'XP':'coins'}`;
  grantStatus.textContent=assigned?'LIGHT · CC #001 has already been assigned.':!online?'Player unavailable. Reopen the panel to refresh.':owned?'This player already owns this jersey.':`${label} → ${recipients.selectedOptions[0].textContent} · ${creatorGift?`One of one. Verify UID: ${uid}`:"Gifts are permanent."}`;
  grant.textContent=assigned?'Assigned':owned?'Already owned':'Send gift';
  for(const [i,button] of [...giftChoices.children].entries()){
    button.classList.toggle('owned',kind==='kit' && customOwners[uid]?.[Object.keys(giftTypes)[i]]===true);
  }
}
recipients.onchange=refreshGift;
adminOpen.onclick=()=>{
  if(currentUser?.uid!==giftAdminUid || adminOpen.hidden || recipients.disabled)return;
  if(!player || !room?.ready || !room.active)return showToast('Connect to the arcade first.');
  document.getElementById('serverBox').close();
  recipients.replaceChildren(new Option('My avatar',currentUser.uid));
  for(const [uid,avatar] of Object.entries(otherPlayers)) recipients.add(new Option(`${avatar.name} · ${uid.slice(-6)}`,uid));
  document.getElementById('giftMode').textContent=`ADMIN / ${islandServers[activeServer].name.toUpperCase()}`;
  chooseKind(kind);
  adminDialog.showModal();
};
document.getElementById('giftClose').onclick=()=>adminDialog.close();
function revealGift(avatar,label){
  adminDialog.close();
  document.getElementById('floor').scrollIntoView({block:'center'});
  blueBurst(avatar);
  showToast(label);
}
grant.onclick=async()=>{
  const uid=recipients.value;
  const label=kind==='kit'?kits[giftTypes[selection]][0]:`+${selection} ${kind==='xp'?'XP':'coins'}`;
  if(currentUser?.uid!==giftAdminUid || adminOpen.hidden || !room?.ready || grant.disabled) return;
  const avatar=uid===currentUser.uid?player:otherPlayers[uid];
  if(!avatar){grantStatus.textContent='Player left the arcade.';return;}
  if(kind==='kit' && selection==='light' && prompt(`Permanent CC #001 assignment. Enter LIGHT’s full Firebase UID to confirm the selected account:`)?.trim()!==uid){
    grantStatus.textContent='Cancelled. The UID must match the selected player.';return;
  }
  if(!confirm(`Send ${label} to ${recipients.selectedOptions[0].textContent}?`)) return;
  const controls=adminDialog.querySelectorAll('button:not(#grant):not(#giftClose),select');
  for(const el of controls)el.disabled=true;
  grant.disabled=true;
  grantStatus.textContent='Sending gift…';
  try {
    if(kind==='kit'){
      const creator=selection==='light';
      const ref=db.ref(creator?'customGifts/ccLightOwner':`customGifts/${uid}/${selection}`);
      if((await ref.once('value')).exists()){grantStatus.textContent='Already owned.';return;}
      await ref.set(creator?uid:true);
    } else {
      await db.ref(`arcadeRewards/${uid}`).push({kind,amount:selection});
    }
    revealGift(avatar,`Sent · ${label}`);
  } catch {grantStatus.textContent='Not confirmed. Check Firebase permissions.';}
  finally {
    for(const el of controls)el.disabled=false;
    grant.disabled=false;
  }
};
