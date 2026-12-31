// UI hint only. Realtime Database rules enforce every grant independently.
const giftAdminUid = '7Fx8BzZUl2NMaTjRhr4yfMDH7gv1';
const lightUid = 'T8OPflFXqoXoKzG6UFcccDPy8e22';
const spyzoUid='W0VgSUFsopfp6CinVLDE5niE4nb2';
const jackpotUid='PtpQwdOXREPGXksV9Su94jEA1ZB3';
const manualBadges={badgeCustom:'Custom',badgeJcc:'JCC'};
const creatorName=uid=>uid===lightUid?'LIGHT':uid===spyzoUid?'SPYZO':uid===jackpotUid?'JACKPOT':'';
const creatorItems=uid=>uid===jackpotUid?['jackpotShirt',...Object.keys(jackpotGear)]:uid===spyzoUid?['spyzoShirt',...Object.keys(spyzoGear)]:uid===lightUid?['lightFan',...Object.keys(lightGear)]:[];
const canOpenGifts = uid => uid===giftAdminUid || !!creatorName(uid);
const giftTypes = {nova:6, crown:7, lightFan:15,spyzoShirt:18,jackpotShirt:19};
const giftCatalog = {...giftTypes,cherry:1,mint:2,plasma:3,sunburst:4,champion:5,inferno:8,orca:9,sakura:10,venom:11,orbit:12,supernova:13,aurora:14};
const giftName = key => jackpotGear[key]?`JACKPOT · ${jackpotGear[key][1]}`: spyzoGear[key]?`SPYZO · ${spyzoGear[key][1]}`: lightGear[key]?`LIGHT · ${lightGear[key][1]}`:key==='lightFan'?'LIGHT · Fan jersey':kits[giftCatalog[key]][0];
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
  const badges=[];
  if(uid===giftAdminUid)badges.push('Owner');
  if(uid===lightUid)badges.push('LIGHT');
  if(uid===jackpotUid)badges.push('JACKPOT');
  if(uid===spyzoUid)badges.push('SPYZO');
  for(const [key,title] of Object.entries(manualBadges))if(gifts?.[key]===true)badges.push(title);
  if(avatar.master || (avatar===player && S.career?.claimed.includes(3)))badges.push('Master');
  const label=avatar.label, title=badges.join(' · ');
  if(label.title===title && label.childElementCount===Number(!!title))return;
  label.title=title;
  label.querySelector('.crestRow')?.remove();
  if(!title)return;
  const row=document.createElement('span');row.className='crestRow';
  for(const badge of badges){
    const icon=document.createElement('i');icon.dataset.crest=badge;row.append(icon);
  }
  label.append(row);
}
function updateCustomOwners(all) {
  customOwners = all;
  refreshJersey();
  if(player) dressAvatar(player,verifiedLook(wardrobe.look,currentUser?.uid));
  for(const [id,a] of Object.entries(otherPlayers))dressAvatar(a,verifiedLook(a.remoteLook||{},id));
  if(locker.open)showGear(category);
  if(adminDialog.open && !recipients.disabled) refreshGift();
  paintCustomBadge(player,currentUser?.uid);
  for (const [uid, avatar] of Object.entries(otherPlayers)) paintCustomBadge(avatar,uid);
}
let unbindGifts = () => {};
function availableKits() {
  return [...new Set([...pass.owned.filter(i=>i!==16&&!Object.values(giftTypes).includes(i)), ...giftInventory,...(currentUser?.uid===giftAdminUid?[16]:[])])];
}
// Never persist a temporary fallback while Firebase is resolving ownership.
function equippedColor(){
  return kits[availableKits().includes(pass.kit) && kits[pass.kit] ? pass.kit : 0][1];
}
function refreshJersey(){
  const color=equippedColor();
  wearJersey(player,color);
  wearJersey(mannequin,color);
}
// Charge around the avatar first, then release the particles.
const sparkSteps=8;
const bursts = new Map();
function clearBurst(avatar){
  const fx=bursts.get(avatar);
  if(!fx) return;
  for(const mesh of [fx.points,fx.orb,fx.rays]) {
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
  const positions=new THREE.BufferAttribute(new Float32Array(count*sparkSteps*3),3);
  const colors=new THREE.BufferAttribute(new Float32Array(count*sparkSteps*3),3);
  const vectors=[];
  for(let i=0;i<count;i++){
    const angle=i*2.4, speed=1+Math.random()*2.4;
    vectors.push([Math.cos(angle)*speed,Math.random()*5-1,Math.sin(angle)*speed]);
    for(let j=0;j<sparkSteps;j++){
      const f=1-j/sparkSteps;
      colors.setXYZ(i*sparkSteps+j,f**4*.38,f*(i%3?.97:.74),f);
    }
  }
  geometry.setAttribute('position',positions);geometry.setAttribute('color',colors);
  // One draw call for all luminous heads and their fading tails.
  const points=new THREE.Points(geometry,new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexColors:true,
    uniforms:{intensity:{value:0}},
    vertexShader:`varying vec3 tint;
      void main(){
        tint=color;
        vec4 view=modelViewMatrix*vec4(position,1.0);
        gl_Position=projectionMatrix*view;
        gl_PointSize=clamp(165.0*color.b/max(0.1,-view.z),1.0,45.0);
      }`,
    fragmentShader:`varying vec3 tint; uniform float intensity;
      void main(){
        vec2 p=gl_PointCoord*2.0-1.0;
        float d=dot(p,p);
        float glow=exp(-5.0*d)+exp(-32.0*d);
        gl_FragColor=vec4(tint,glow*intensity);
      }`
  }));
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
        float vein=sin(12.0*normalDir.y+charge*11.0+2.0*sin(normalDir.x*8.0-charge*13.0));
        base+=vec3(.05,.8,1.)*pow(abs(vein),32.)*charge*charge;
        gl_FragColor=vec4(mix(base,vec3(0.64,0.93,1.0),flare),opacity);
      }`
  }));
  orb.position.y=1.5;
  points.visible=false;
  const spikes=[];
  for(let i=0;i<44;i++){
    const a=i*2.4, y=1-(i+.5)/22, radius=Math.sqrt(1-y*y);
    const x=Math.cos(a)*radius,z=Math.sin(a)*radius,len=2+Math.random()*3;
    spikes.push(-z*.09,0,x*.09,z*.09,0,-x*.09,x*len,y*len,z*len);
  }
  const fan=new THREE.BufferGeometry();
  fan.setAttribute('position',new THREE.Float32BufferAttribute(spikes,3));
  const rays=new THREE.Mesh(fan,new THREE.MeshBasicMaterial({color:0x96ffff,transparent:true,side:THREE.DoubleSide,depthWrite:false,blending:THREE.AdditiveBlending}));
  rays.position.y=1.7;rays.visible=false;
  avatar.group.add(points,orb,rays);
  bursts.set(avatar,{points,orb,rays,vectors,positions,start:null});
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
    const t=elapsed/1200;
    points.visible=true;
    // Spiral in, then follow staggered ballistic arcs. Sample earlier times for tails.
    fx.vectors.forEach(([x,y,z],i)=>{
      for(let j=0;j<sparkSteps;j++){
        const k=i*sparkSteps+j;
        if(t<1){
          const u=Math.max(0,t-j*.009), angle=i*2.4+u*u*5;
          const radius=(3.5+Math.abs(x))*(1-u**3);
          fx.positions.setXYZ(k,radius*Math.cos(angle),1.7+(y-1)*(1-u),radius*Math.sin(angle));
        }else{
          const u=Math.max(0,(t-1)*(1.1+i%5*.1)-j*.013);
          const r=1.7*(1-Math.exp(-4*u));
          fx.positions.setXYZ(k,x*r,1.7+(y+2)*r-10*u*u,z*r);
        }
      }
    });
    fx.positions.needsUpdate=true;
    if(t<1){
      orb.scale.setScalar(.55+1.55*(1-(1-t)**3)-1.5*t**12);
      uniforms.opacity.value=.24+.64*t;
      points.material.uniforms.intensity.value=t*t;
      continue;
    }
    const age=elapsed-1200;
    const flash=Math.max(0,1-age/330);
    orb.visible=flash>0;
    orb.scale.setScalar(.6+2.9*(1-flash**4));
    uniforms.flare.value=Math.min(1,flash*1.6);
    uniforms.opacity.value=flash**2;
    fx.rays.visible=flash>0;
    fx.rays.scale.setScalar(.25+1.45*(1-flash**3));
    fx.rays.material.opacity=flash;
    points.material.uniforms.intensity.value=Math.min(1,(1000-age)/300);

  }
}
function bindCustoms(user) {
  unbindGifts();
  unbindGifts=()=>{};
  adminOpen.hidden=true;
  adminDialog.close();
  giftInventory=[];
  updateCustomOwners({});
  if (!user) return;
  const role=db.ref('giftAccess');
  const gifts=db.ref('customGifts');
  const rewards=db.ref('arcadeRewards/'+user.uid);
  let previous=null;
  function onRole(){
    if (currentUser !== user) return;
    adminOpen.hidden=!canOpenGifts(user.uid);
    adminOpen.textContent=creatorName(user.uid)?'⚡ Creator panel · '+creatorName(user.uid):'♛ Admin panel · Send gifts';
    if(adminOpen.hidden) adminDialog.close();
  }
  function receive(snapshot){
    if (currentUser !== user) return;
    const all=snapshot.val() || {};
    all[lightUid]={...all[lightUid],lightFan:true};
    for(const key of Object.keys(lightGear))all[lightUid][key]=true;
    all[spyzoUid]={...all[spyzoUid],spyzoShirt:true};
    for(const key of Object.keys(spyzoGear))all[spyzoUid][key]=true;
    all[jackpotUid]={...all[jackpotUid],jackpotShirt:true,jackpotHat:true,jackpotBoots:true};
    giftInventory=Object.keys(giftCatalog).filter(k=>all[user.uid]?.[k]===true).map(k=>giftCatalog[k]);
    updateCustomOwners(all);
    if(previous) {
      for(const uid of [user.uid,...Object.keys(otherPlayers)]) {
        for(const key of [...Object.keys(giftCatalog),...Object.keys(lightGear),...Object.keys(spyzoGear),...Object.keys(jackpotGear)]) {
          if(!all[uid]?.[key] || previous[uid]?.[key]) continue;
          const self=uid===user.uid;
          blueBurst(self?player:otherPlayers[uid]);
          if(self) showToast(`Gift received: ${giftName(key)}! Equip in ${lightGear[key] || spyzoGear[key] || jackpotGear[key]?'Avatar shop':'Jersey shop'}.`);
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
  if(canOpenGifts(user.uid)) role.on('value',onRole,()=>{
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
  const restricted=!!creatorName(currentUser?.uid);
  kind=restricted?'kit':next;
  for(const tab of document.querySelectorAll('#giftTabs button')) tab.setAttribute('aria-pressed',tab.dataset.kind===kind);
  giftChoices.replaceChildren();
  document.getElementById('giftFilter').hidden=kind!=='kit' || restricted;
  document.getElementById('giftFilter').value='';
  const options=restricted?creatorItems(currentUser.uid):kind==='badge'?Object.keys(manualBadges):
    kind==='kit'?[...Object.keys(giftCatalog),...Object.keys(lightGear),...Object.keys(spyzoGear),...Object.keys(jackpotGear)]:amounts[kind];
  for(const value of options){
    const button=document.createElement('button');
    button.className='btn ghost';
    if(kind==='kit'){

      button.dataset.kit=value;
      if(jackpotGear[value]){
        const art=document.createElement('img');art.width=90;art.alt='';
        art.src=value==='jackpotBoots'?'images/jackpot-boots.webp':'images/crests/jackpot.webp';
        button.append(art,giftName(value));
      }else if(value==='spyzoBoots'){
        button.innerHTML='<img alt="" width="100" src="images/spyzo-boots.svg">SPYZO · Carbon boots';
      }else if(value==='lightHat'||value==='lightFan'||value==='lightBoots'){
        const art=document.createElement('img');art.src=value==='lightBoots'?'images/light/boots.svg':`images/light/${value==='lightHat'?'bucket':'kit'}.png?v=li3`;
        art.alt='';art.style.cssText='height:96px;max-width:100%;object-fit:contain;border-radius:10px';
        button.append(art,giftName(value));
      }else if(lightGear[value] || spyzoGear[value]){
        const slot=document.createElement('strong');
        slot.textContent='⚡ '+(lightGear[value] || spyzoGear[value])[0];slot.style.color=spyzoGear[value]?'#d3fa55':'#ffda74';
        button.append(slot,giftName(value));
      }else button.append(jerseyCanvas(kits[giftCatalog[value]][1]),giftName(value));
    } else if(kind==='badge'){
      button.innerHTML=`<img width="64" alt="" src="images/crests/${manualBadges[value].toLowerCase()}.svg">${manualBadges[value]}`;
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
  giftChoices.scrollTop=0;
}
for(const tab of document.querySelectorAll('#giftTabs button')) tab.onclick=()=>chooseKind(tab.dataset.kind);
function refreshGift(){
  const uid=recipients.value;
  if(!giftChoices.querySelector('button:not([hidden])')){grant.disabled=true;return;}
  const owned=kind==='kit' && customOwners[uid]?.[selection]===true;
  document.getElementById('giftSummary').textContent=uid?`${Object.keys(giftCatalog).filter(key=>customOwners[uid]?.[key]===true).length} / 17 jerseys · ${[...Object.keys(lightGear),...Object.keys(spyzoGear),...Object.keys(jackpotGear)].filter(key=>customOwners[uid]?.[key]===true).length} / 14 accessories · ${uid.slice(-6)}`:'';
  const online=room?.ready && room.active && (uid===currentUser?.uid || otherPlayers[uid]);
  grant.disabled=!!owned || !online;
  const label=kind==='kit'?giftName(selection):`${selection} ${kind==='xp'?'XP':'coins'}`;
  const badge=kind==='badge';
  const remove=badge && customOwners[uid]?.[selection]===true;
  grant.textContent=badge?(remove?'Remove badge':'Give badge'):owned?'Already owned':'Send gift';
  grantStatus.textContent=!uid?'Waiting for another player in this room.':!online?'Player unavailable. Reopen the panel to refresh.':owned?'This player already owns this item.':`${badge?manualBadges[selection]:label} → ${recipients.selectedOptions[0].textContent} · ${badge?'Cosmetic only. No creator access.':'Gifts do not grant badges.'}`;
  for(const button of giftChoices.children){
    button.classList.toggle('owned',kind==='kit' && customOwners[uid]?.[button.dataset.kit]===true);
  }
}
document.getElementById('giftFilter').oninput=e=>{
  const q=e.target.value.trim().toLowerCase();
  for(const button of giftChoices.children)button.hidden=!button.textContent.toLowerCase().includes(q);
  const first=giftChoices.querySelector('button:not([hidden])');
  if(first)first.click();
  else {grant.disabled=true;grantStatus.textContent='No matching gifts.';}
};
recipients.onchange=refreshGift;
adminOpen.onclick=()=>openGiftMenu();
function openGiftMenu(target){
  if(target && !otherPlayers[target])return showToast('Player left the room.');
  if(!canOpenGifts(currentUser?.uid) || adminOpen.hidden || recipients.disabled)return;
  if(!player || !room?.ready || !room.active)return showToast('Connect to the arcade first.');
  document.getElementById('serverBox').close();
  const creator=creatorName(currentUser.uid);
  document.getElementById('eventConsole').hidden=creator;
  document.getElementById('giftTabs').hidden=creator;
  recipients.replaceChildren();
  if(!creator)recipients.add(new Option('My avatar',currentUser.uid));
  for(const [uid,avatar] of Object.entries(otherPlayers)) recipients.add(new Option(`${avatar.name} · ${uid.slice(-6)}`,uid));
  document.getElementById('giftMode').textContent=`${creator?creator+' · CREATOR':'ADMIN'} / ${islandServers[activeServer].name.toUpperCase()}`;
  if(target)recipients.value=target;
  chooseKind('kit');
  adminDialog.showModal();
  adminDialog.scrollTop=0;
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
  const label=kind==='kit'?giftName(selection):`+${selection} ${kind==='xp'?'XP':'coins'}`;
  if(!canOpenGifts(currentUser?.uid) || adminOpen.hidden || !room?.ready || grant.disabled) return;
  const avatar=uid===currentUser.uid?player:otherPlayers[uid];
  if(!avatar){grantStatus.textContent='Player left the arcade.';return;}
  if(currentUser.uid!==giftAdminUid && (kind!=='kit' || !creatorItems(currentUser.uid).includes(selection) || uid===currentUser.uid))return;
  const badge=kind==='badge';
  const remove=badge && customOwners[uid]?.[selection]===true;
  const action=badge?`${remove?'Remove':'Give'} ${manualBadges[selection]} badge ${remove?'from':'to'}`:`Send ${label} to`;
  if(!confirm(`${action} ${recipients.selectedOptions[0].textContent}?`))return;
  const controls=adminDialog.querySelectorAll('button:not(#grant):not(#giftClose),select');
  for(const el of controls)el.disabled=true;
  grant.disabled=true;
  grantStatus.textContent='Sending gift…';
  try {
    if(badge){
      if(!Object.hasOwn(manualBadges,selection))return;
      await db.ref(`customGifts/${uid}/${selection}`).set(remove?null:true);
      adminDialog.close();
      showToast(remove?'Badge removed':'Badge granted');
      return;
    }
    if(kind==='kit'){
      const ref=db.ref(`customGifts/${uid}/${selection}`);
      if((await ref.once('value')).exists()){grantStatus.textContent='Already owned.';return;}
      await ref.set(true);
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
