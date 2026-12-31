let currentUser = null;
let scene, camera, renderer, player, island;
let keys = {};
let isLobbyInitialized = false;
let otherPlayers = Object.create(null);
let lastNetUpdate = 0;

function init3DLobby() {
  if (!window.THREE) return showToast("3D unavailable");
  if (isLobbyInitialized) {refreshJersey();return;}
  const container = document.getElementById('floor');
  if (!container || container.children.length > 0) return;

  if (container.clientWidth === 0) {

    return;
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x100d2c);
  scene.fog = new THREE.Fog(0x100d2c, 30, 100);

  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 12);

  // OPTIMIZACIÓN: Sin antialias y resolución limitada
  renderer = new THREE.WebGLRenderer({ antialias: legends.quality==='High' });
  renderer.setPixelRatio(pixelRatio());
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.BasicShadowMap; 
  container.appendChild(renderer.domElement);

  const ambient = new THREE.HemisphereLight(0xfff1f8, 0xaba1e8, .95);
  scene.add(ambient);
  
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(20, 30, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 512; 
  dirLight.shadow.mapSize.height = 512;
  scene.add(dirLight);

  const rim = new THREE.DirectionalLight(0x90eaff,.6);rim.position.set(-12,6,-12);scene.add(rim);
  buildArcade();
  player = createAvatar(equippedColor(), currentUser?.displayName || 'You');
  new ResizeObserver(() => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }).observe(container);
  window.addEventListener('keydown', e => {
    if (e.repeat || document.querySelector("dialog[open]") || !container.offsetWidth || e.key.toLowerCase() !== 'e') return;
    island.interact();
  });
  wearJersey(player,equippedColor());
  dressAvatar(player,verifiedLook(wardrobe.look,currentUser?.uid));
  paintCustomBadge(player,currentUser?.uid);
  player.label.classList.add('profileLink');
  player.label.onclick=()=>profileOf();
  scene.add(player.group);

  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  player.group.position.set(Math.random()*8-4,0,Math.random()*4+1);
  syncLobby();
  isLobbyInitialized = true;
  requestAnimationFrame(animate3D);
}

function buildArcade() {
  const cube = new THREE.BoxGeometry();
  function block(x,y,z,w,h,d,color) {
    const mesh = new THREE.Mesh(cube,new THREE.MeshBasicMaterial({color}));
    mesh.scale.set(w,h,d); mesh.position.set(x,y,z); scene.add(mesh);
    return mesh;
  }
  island=buildIsland(block,document.getElementById('floor'),renderer.domElement);
  const faces = [];
  for (const stop of island.stops) {
    const {x,tone,title,icon}=stop;
    const first=scene.children.length;
    const glow = document.createElement('canvas');
    glow.width=glow.height=128;
    const brush=glow.getContext('2d');
    const halo=brush.createRadialGradient(64,64,0,64,64,64);
    halo.addColorStop(0,tone+'99'); halo.addColorStop(1,tone+'00');
    brush.fillStyle=halo; brush.fillRect(0,0,128,128);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(6,11),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(glow),transparent:true,depthWrite:false,blending:THREE.AdditiveBlending}));
    pool.rotation.x=-Math.PI/2; pool.position.set(x,.015,-6); scene.add(pool);
    const aura=pool.clone(); aura.rotation.x=0; aura.position.set(x,4,-10); scene.add(aura);
    block(x,5.5,-8.4,4.15,.18,1.8,tone);
    block(x,1.35,-7.36,1.5,.4,.1,0x070821);
    block(x,1.35,-7.29,.86,.07,.05,tone);
    for (const dx of [-1.92,1.92]) {
      block(x+dx,1.15,-7.36,.07,2.3,.08,tone);
      block(x+dx,.02,-5,.07,.04,4,tone);
    }
    block(x,.02,-3,3.9,.04,.08,tone);
    // Recessed controls and lit coin return.
    block(x,2.55,-7.69,3.72,.09,.56,0x181634);
    block(x-1.12,2.78,-7.62,.085,.42,.085,0xb8d1ef);
    const stick = new THREE.Mesh(new THREE.IcosahedronGeometry(.17,1),new THREE.MeshLambertMaterial({color:tone}));
    stick.position.set(x-1.12,3,-7.62);scene.add(stick);
    for (const dx of [.36,.84,1.32]) block(x+dx,2.64,-7.6,.31,.12,.26,dx===.84?0xffffff:tone);
    if (legends.quality !== 'Low') {
      block(x,.28,-7.36,3.7,.06,.12,tone);
      for (const side of [-1,1]) {
        block(x+side*1.89,4,-7.8,.095,2.65,.18,0x090e23);
        for(let j=0;j<3;j++) block(x+side*1.25,.82+j*.15,-7.37,.68,.055,.09,0x49527c);
      }
    }
    block(x,2.5,-9,4,5,2,0x342653);
    block(x,1.2,-7.9,4,2.4,1,0x11132a);
    block(x,2.45,-7.9,4,.1,1,tone);
    block(x,4,-7.95,3.8,2.6,.2,tone);
    const canvas = document.createElement('canvas');
    canvas.width=512; canvas.height=320;
    const ctx=canvas.getContext('2d');
    const bg=ctx.createLinearGradient(0,0,0,320);
    bg.addColorStop(0,'#080920'); bg.addColorStop(1,tone+'66');
    ctx.fillStyle=bg;ctx.fillRect(0,0,512,320);
    ctx.strokeStyle=tone;ctx.lineWidth=2;ctx.globalAlpha=.38;
    ctx.beginPath();
    for(let i=-8;i<=8;i++){ctx.moveTo(256+i*9,204);ctx.lineTo(256+i*80,320);}
    for(const y of [208,218,234,260,300]){ctx.moveTo(0,y);ctx.lineTo(512,y);}
    ctx.stroke();ctx.globalAlpha=1;
    ctx.strokeRect(8,8,496,304);
    ctx.fillStyle=tone;ctx.font='bold 16px monospace';ctx.fillText('WAS // 0'+(faces.length+1),22,36);
    for(let j=0;j<5;j++)ctx.fillRect(422+j*13,31-j*3,8,6+j*3);
    ctx.fillStyle='#0003';for(let y=0;y<320;y+=6) ctx.fillRect(0,y,512,2);
    ctx.fillStyle=tone;ctx.textAlign='center';ctx.shadowColor=tone;ctx.shadowBlur=18;
    ctx.font='bold 86px sans-serif';ctx.fillText(icon,256,100);
    ctx.font='italic 900 76px sans-serif';ctx.fillText(title,256,194,485);
    ctx.shadowBlur=0;ctx.fillStyle='#fff';ctx.font='bold 32px sans-serif';ctx.fillText('[ E ]  ENTER',256,270);
    const face=block(x,4,-7.8,3.6,2.4,.1,0xffffff);
    face.material.map=new THREE.CanvasTexture(canvas);
    face.userData.play=stop.play;
    stop.group=new THREE.Group();
    stop.group.add(...scene.children.slice(first));
    stop.group.position.z=stop.z+9;
    scene.add(stop.group);
    faces.push(face);
  }
  const ray = new THREE.Raycaster();
  let downX,downY;
  renderer.domElement.addEventListener('pointerdown',e=>{downX=e.clientX;downY=e.clientY;});
  renderer.domElement.addEventListener('click', e=>{
    if(Math.hypot(e.clientX-downX,e.clientY-downY)>6)return;
    const r=renderer.domElement.getBoundingClientRect();
    ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},camera);
    ray.intersectObjects(faces.filter(f=>f.parent.visible))[0]?.object.userData.play();
  });
}

// Bevel the edges but retain flat areas for the kit UVs and face accessories.
function avatarBox(w,h,d,detail) {
  if (!detail) return new THREE.BoxGeometry(w,h,d);
  const geo=new THREE.BoxGeometry(w,h,d,5,5,5), pos=geo.attributes.position;
  const r=Math.min(w,h,d)*.19;
  const limit=new THREE.Vector3(w/2-r,h/2-r,d/2-r), min=limit.clone().negate();
  const v=new THREE.Vector3(), center=new THREE.Vector3();
  for(let i=0;i<pos.count;i++){
    v.fromBufferAttribute(pos,i);center.copy(v).clamp(min,limit);
    v.sub(center).normalize().multiplyScalar(r).add(center);
    pos.setXYZ(i,v.x,v.y,v.z);
  }
  geo.computeVertexNormals();return geo;
}

function createAvatar(color, name, container = document.getElementById("floor")) {
  const detailed = legends.quality!=='Low' && ['floor','fitting','fittingPreview'].includes(container.id);
  const box=(w,h,d)=>avatarBox(w,h,d,detailed);
  const group = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xffcc99 });
  
  const legGeo = box(0.4, 0.8, 0.4);
  const legMat = new THREE.MeshLambertMaterial({ color: 0x00BFFF });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.3, 0.4, 0); group.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.3, 0.4, 0); group.add(legR);

  const shoeGeo = box(0.4, 0.2, 0.6);
  const shoeMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat); shoeL.position.set(-0.3, 0.1, 0.1); group.add(shoeL);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat); shoeR.position.set(0.3, 0.1, 0.1); group.add(shoeR);

  const body = new THREE.Mesh(box(1.2, 1.2, 0.6), new THREE.MeshLambertMaterial({ color: color }));
  body.position.y = 1.4; group.add(body);

  const armGeo = box(0.3, 1.0, 0.3);
  const armL = new THREE.Mesh(armGeo, skinMat); armL.position.set(-0.75, 1.4, 0); group.add(armL);
  const armR = new THREE.Mesh(armGeo, skinMat); armR.position.set(0.75, 1.4, 0); group.add(armR);

  const head = new THREE.Mesh(box(0.8, 0.8, 0.8), skinMat);
  head.position.y = 2.4; group.add(head);

  const hair = new THREE.Mesh(box(0.85, 0.3, 0.85), new THREE.MeshLambertMaterial({ color: 0x222222 }));
  hair.position.y = 2.8; group.add(hair);

  if(container.id==='floor'){
    const shade=new THREE.Mesh(new THREE.CircleGeometry(.84,20),new THREE.MeshBasicMaterial({color:0x090720,transparent:true,opacity:.38,depthWrite:false}));
    shade.rotation.x=-Math.PI/2;shade.position.y=.07;shade.scale.y=.65;group.add(shade);
  }
  const div = document.createElement('div');
  const nameText = document.createTextNode(name);
  div.append(nameText);
  div.className = 'npc-label';
  container.appendChild(div);

  return { group, body, legL, legR, shoeL, shoeR, armL, armR, hair, label: div, nameText, name: name };
}

// ==========================================
// MULTIJUGADOR (FIREBASE REALTIME)
// ==========================================
let room = null;
const presence = document.getElementById('presence');
function removeAvatar(uid) {
  const avatar = otherPlayers[uid];
  scene.remove(avatar.group);
  avatar.label.remove();
  avatar.group.traverse(part => {
    part.geometry?.dispose();
    part.material?.map?.dispose();
    part.material?.dispose();
  });
  delete otherPlayers[uid];
}
function leaveLobby() {
  if (!room) return;
  clearDirectory();
  resetDuel();
  stopCommunity();
  const old = room;
  room = null;
  old.connected.off('value', old.connect);
  old.list.off('value', old.receive);
  Object.keys(otherPlayers).forEach(removeAvatar);
  if (old.online) old.ref.remove().catch(() => showToast('Could not remove lobby presence.'));
}
function statusLobby() {
  if (!room) return;
  const connected=room.ready && room.active && room.online && !room.error;
  document.getElementById('networkState').textContent=room.error?'Sync error':connected?`${1+Object.keys(otherPlayers).length} online`:room.online?'Connecting…':'Offline';
  if(serverBox.open)renderServers();
  const names = Object.values(otherPlayers).map(a => a.label.textContent);
  presence.textContent = room.error || (!room.ready ? 'Connecting…' :
    `Online · ${names.length+1} players · ${[player.label.textContent, ...names].join(' • ')}`);
}
function publishPlayer(session) {
  const {x,z} = player.group.position;
  const info = {x,z,server:activeServer,facing:player.group.rotation.y,look:verifiedLook(wardrobe.look,currentUser?.uid),color:equippedColor(),name:player.name};
  if(!session.profile || Date.now()-session.profileAt>3000){session.profile=publicStats();session.profileAt=Date.now();}
  info.profile=session.profile;
  info.social=networkPayload();
  Object.assign(info,tradePresence());
  if(player.move && Date.now()-player.move.time<3000)info.move=player.move;
  if (session.duel) info.duel = session.duel;
  const key = JSON.stringify(info);
  if (key === session.last) return;
  session.last = key;
  const version = session.version;
  session.ref.set(JSON.parse(key)).then(() => {
    if (session === room && version === session.version) {
      session.ready = true;
      statusLobby();
    }
  }).catch(error=>{if(version===session.version)session.fail(error);});
}
function syncLobby() {
  if (!player) return;
  player.name = player.nameText.data = currentUser ? currentUser.displayName || 'Player' : 'You';
  paintCustomBadge(player,currentUser?.uid);
  if (!currentUser || !document.querySelector('#v-lobby.on')) {
    leaveLobby();
    document.getElementById('networkState').textContent='Sign in';
    presence.textContent = 'Sign in to join other players.';
    return;
  }
  const uid = currentUser.uid;
  if (room?.uid === uid) {
    if (room.active) publishPlayer(room);
    return;
  }
  leaveLobby();
  const session = room = {uid, ref:db.ref('lobby/'+uid), list:db.ref('lobby'),
    connected:db.ref('.info/connected'), version:0};
  session.fail = error => {
    if (session !== room) return;
    resetDuel();
    stopCommunity();clearDirectory();
    session.version++;
    session.ready=session.active = false;
    session.error = /permission/i.test(error?.code || error?.message || '') ? 'Firebase denied lobby access. Check the lobby rules.' : 'Multiplayer sync failed. Try reconnecting.';
    statusLobby();
  };
  session.connect = async snap => {
    if (session !== room) return;
    const version = ++session.version;
    session.active = session.ready = false;
    session.online = snap.val() === true;
    session.last = null;
    statusLobby();
    if (!session.online) {stopCommunity();clearDirectory();Object.keys(otherPlayers).forEach(removeAvatar);return resetDuel();}
    session.error = null;
    try {
      await session.ref.onDisconnect().remove();
      if (session !== room || version !== session.version) return;
      session.active = true;
      publishPlayer(session);
    } catch (error) { if(version===session.version)session.fail(error); }
  };
  session.receive = snap => {
    if (session !== room || session.error) return;
    const all=snap.val()||{};
    syncCommunity(all);
    const players = serverPeers(all);
    for (const [id,p] of Object.entries(players)) {
      if (id === uid || !Number.isFinite(p?.x) || !Number.isFinite(p.z)) continue;
      const name = String(p.name || 'Player').slice(0,24);
      if (!otherPlayers[id]) {
        otherPlayers[id] = createAvatar(p.color || 0xff0000,name);
        paintCustomBadge(otherPlayers[id],id);
        otherPlayers[id].label.classList.add('profileLink');
        otherPlayers[id].label.onclick=()=>profileOf(id);
        scene.add(otherPlayers[id].group);
      }
      const avatar = otherPlayers[id];
      if (avatar.name !== name) { avatar.name=name; avatar.nameText.data=name; }
      if(p.color===kits[16][1] && id!==giftAdminUid)p.color=kits[0][1];
      wearJersey(avatar,kits.find(k=>k[1]===p.color)?.[1] || '#00bfff');
      avatar.master=p.social?.master===true;paintCustomBadge(avatar,id);
      avatar.remoteLook=p.look || {};
      dressAvatar(avatar,verifiedLook(avatar.remoteLook,id));
      avatar.move=p.move;
      if(!avatar.acting && Number.isFinite(p.facing))avatar.group.rotation.y=p.facing;
      avatar.group.position.set(p.x,0,p.z);
    }
    for (const id of Object.keys(otherPlayers)) if (!players[id]) removeAvatar(id);
    statusLobby();
    syncDuels(players);
  };
  session.connected.on('value',session.connect,session.fail);
  session.list.on('value',session.receive,session.fail);
}

let lastFrame = 0;
function animate3D(now) {
  requestAnimationFrame(animate3D);
  if (document.querySelector("dialog[open]") || !player || !renderer.domElement.offsetWidth) return;
  
  const elapsed = now - lastFrame;
  if (elapsed < (legends.quality==='Low'?48:legends.quality==='High'?16:32)) return;
  lastFrame = now;
  const speed = Math.min(elapsed, 60) * 0.009;
  const isMoving = island.update(now,speed);
  if (isMoving) player.group.position.y = Math.abs(Math.sin(Date.now() / 150)) * 0.15;
  else player.group.position.y = 0;

  const stride = isMoving ? Math.sin(now/96)*.45 : 0;
  player.legL.rotation.x=player.armR.rotation.x=stride;
  player.legR.rotation.x=player.armL.rotation.x=-stride;
  const allAvatars = [player, ...Object.values(otherPlayers)];
  allAvatars.forEach(ent => {
    if(!ent || !ent.group) return;
    animateLook(ent);
    animateDust(ent,now);
    const vector = new THREE.Vector3();
    ent.group.getWorldPosition(vector);
    vector.y += 4.1;
    vector.project(camera);
    
    if(vector.z > 1) { ent.label.style.display = 'none'; return; }
    
    ent.label.style.display = 'block';
    ent.label.style.left = `${(vector.x * 0.5 + 0.5) * document.getElementById('floor').clientWidth}px`;
    ent.label.style.top = `${(vector.y * -0.5 + 0.5) * document.getElementById('floor').clientHeight}px`;
  });

  if (room?.active && Date.now() - lastNetUpdate > 100) {
    publishPlayer(room);
    lastNetUpdate = Date.now();
  }

  animateLive(now);
  animateBursts(now);
  renderer.render(scene, camera);
}
