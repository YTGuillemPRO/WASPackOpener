let currentUser = null;
let scene, camera, renderer, player;
let keys = {};
let isLobbyInitialized = false;
let otherPlayers = {}; 
let lastNetUpdate = 0;

function init3DLobby() {
  if (!window.THREE) return showToast("3D unavailable");
  if (isLobbyInitialized) return; 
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
  renderer = new THREE.WebGLRenderer({ antialias: false }); 
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1)); 
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = false;
  renderer.shadowMap.type = THREE.BasicShadowMap; 
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(20, 30, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 512; 
  dirLight.shadow.mapSize.height = 512;
  scene.add(dirLight);

  buildArcade();
  player = createAvatar(kits[pass.kit][1], currentUser ? currentUser.displayName : 'You');
  new ResizeObserver(() => {
    if (!container.clientWidth) return;
    camera.aspect = container.clientWidth / container.clientHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(container.clientWidth, container.clientHeight);
  }).observe(container);
  window.addEventListener('keydown', e => {
    if (e.repeat || machine.open || !container.offsetWidth || e.key.toLowerCase() !== 'e') return;
    const {x,z} = player.group.position;
    if (z > -3 || Math.abs(x)>8) return showToast('Move closer to a machine');
    if (Math.abs(x)<2.5) playRush(); else if (x < 0) playPulse(); else openLocker();
  });
  scene.add(player.group);

  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  // INICIAR MULTIJUGADOR
  if (currentUser) {
    initMultiplayer(currentUser);
  } else {
    showToast("Log in to see other real players.");
  }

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
  block(0,-.11,0,30,.2,42,0x17132c);
  const grid = new THREE.GridHelper(40,20,0x54348a,0x54348a);
  scene.add(grid);
  block(0,5,-12,30,10,.4,0x211946);
  for (const side of [-1,1]) {
    const tone = side < 0 ? '#44ffdf' : '#ff55c9';
    block(side*14,5,0,.3,10,40,0x151430);
    for (const y of [.3,7,7.5]) {
      block(side*13.8,y,0,.1,.09,40,tone);
      block(side*7,y,-11.7,14,.09,.1,tone);
    }
    for (let i=0;i<5;i++) block(side*(9+i*.85),2,-10,.45,3+Math.sin(i)*2,.5,tone);
  }
  for (const [side,tone,title] of [[-1,'#44ffdf','PULSE'],[0,'#ffc950','RUSH'],[1,'#ff55c9','JERSEYS']]) {
    const x = side*5;
    for (const dx of [-1.92,1.92]) {
      block(x+dx,1.15,-7.36,.07,2.3,.08,tone);
      block(x+dx,.02,-5,.07,.04,4,tone);
    }
    block(x,.02,-3,3.9,.04,.08,tone);
    for (const dx of [-.75,0,.75]) block(x+dx,2.56,-7.7,.36,.14,.28,tone);
    block(x,2.5,-9,4,5,2,0x342653);
    block(x,1.2,-7.9,4,2.4,1,0x11132a);
    block(x,2.45,-7.9,4,.1,1,tone);
    block(x,4,-7.95,3.8,2.6,.2,tone);
    const canvas = document.createElement('canvas');
    canvas.width=512; canvas.height=320;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#0d1028';ctx.fillRect(0,0,512,320);
    ctx.fillStyle=tone;ctx.textAlign='center';ctx.font='bold 78px sans-serif';
    ctx.fillText(title,256,144);
    ctx.font='bold 34px sans-serif';ctx.fillText(side<=0?'[ E ]  PLAY':'[ E ]  SHOP',256,222);
    block(x,4,-7.8,3.6,2.4,.1,0xffffff).material.map=new THREE.CanvasTexture(canvas);

  }
}

function createAvatar(color, name, container = document.getElementById("floor")) {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshLambertMaterial({ color: 0xffcc99 });
  
  const legGeo = new THREE.BoxGeometry(0.4, 0.8, 0.4);
  const legMat = new THREE.MeshLambertMaterial({ color: 0x00BFFF });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.3, 0.4, 0); group.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.3, 0.4, 0); group.add(legR);

  const shoeGeo = new THREE.BoxGeometry(0.4, 0.2, 0.6);
  const shoeMat = new THREE.MeshLambertMaterial({ color: 0x222222 });
  const shoeL = new THREE.Mesh(shoeGeo, shoeMat); shoeL.position.set(-0.3, 0.1, 0.1); group.add(shoeL);
  const shoeR = new THREE.Mesh(shoeGeo, shoeMat); shoeR.position.set(0.3, 0.1, 0.1); group.add(shoeR);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.6), new THREE.MeshLambertMaterial({ color: color }));
  body.position.y = 1.4; group.add(body);

  const armGeo = new THREE.BoxGeometry(0.3, 1.0, 0.3);
  const armL = new THREE.Mesh(armGeo, skinMat); armL.position.set(-0.75, 1.4, 0); group.add(armL);
  const armR = new THREE.Mesh(armGeo, skinMat); armR.position.set(0.75, 1.4, 0); group.add(armR);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), skinMat);
  head.position.y = 2.4; group.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.85), new THREE.MeshLambertMaterial({ color: 0x222222 }));
  hair.position.y = 2.8; group.add(hair);

  const div = document.createElement('div');
  div.textContent = name;
  div.className = 'npc-label';
  container.appendChild(div);

  return { group, body, legL, legR, shoeL, shoeR, armL, armR, hair, label: div, name: name };
}

// ==========================================
// MULTIJUGADOR (FIREBASE REALTIME)
// ==========================================
function initMultiplayer(user) {
  const myUid = user.uid;
  const playerRef = db.ref('lobby/' + myUid);
  
  playerRef.onDisconnect().remove();
  
  playerRef.set({ 
    name: user.displayName || 'Player', 
    x: 0, z: 0, 
    color: kits[pass.kit][1]
  });

  db.ref('lobby').on('value', (snapshot) => {
    const players = snapshot.val() || {};
    
    for (let uid in players) {
      if (uid === myUid) continue; 
      
      if (!otherPlayers[uid]) {
        otherPlayers[uid] = createAvatar(players[uid].color || 0xff0000, players[uid].name);
        scene.add(otherPlayers[uid].group);
      }
      
      otherPlayers[uid].body.material.color.set(players[uid].color);
      otherPlayers[uid].group.position.x = players[uid].x;
      otherPlayers[uid].group.position.z = players[uid].z;
    }
    
    for (let uid in otherPlayers) {
      if (!players[uid]) {
        scene.remove(otherPlayers[uid].group);
        otherPlayers[uid].label.remove();
        delete otherPlayers[uid];
      }
    }
  });
}

let lastFrame = 0;
function animate3D(now) {
  requestAnimationFrame(animate3D);
  if (machine.open || !player || !renderer.domElement.offsetWidth) return;
  
  const elapsed = now - lastFrame;
  if (elapsed < 32) return;
  lastFrame = now;
  const speed = Math.min(elapsed, 60) * 0.009;
  let isMoving = false;

  if (keys['w'] || keys['arrowup']) { player.group.position.z -= speed; isMoving = true; }
  if (keys['s'] || keys['arrowdown']) { player.group.position.z += speed; isMoving = true; }
  if (keys['a'] || keys['arrowleft']) { player.group.position.x -= speed; isMoving = true; }
  if (keys['d'] || keys['arrowright']) { player.group.position.x += speed; isMoving = true; }

  const pos = player.group.position;
  pos.z = THREE.MathUtils.clamp(pos.z,-6,6);
  pos.x = THREE.MathUtils.clamp(pos.x,-10,10);
  if (isMoving) player.group.position.y = Math.abs(Math.sin(Date.now() / 150)) * 0.15;
  else player.group.position.y = 0;

  camera.position.x = player.group.position.x;
  camera.position.z = player.group.position.z + 10;
  camera.lookAt(player.group.position.x, player.group.position.y + 1.5, player.group.position.z);

  const allAvatars = [player, ...Object.values(otherPlayers)];
  allAvatars.forEach(ent => {
    if(!ent || !ent.group) return;
    const vector = new THREE.Vector3();
    ent.group.getWorldPosition(vector);
    vector.y += 3.5;
    vector.project(camera);
    
    if(vector.z > 1) { ent.label.style.display = 'none'; return; }
    
    ent.label.style.display = 'block';
    ent.label.style.left = `${(vector.x * 0.5 + 0.5) * document.getElementById('floor').clientWidth}px`;
    ent.label.style.top = `${(vector.y * -0.5 + 0.5) * document.getElementById('floor').clientHeight}px`;
  });

  if (currentUser && Date.now() - lastNetUpdate > 100) {
    db.ref('lobby/' + currentUser.uid).update({ 
      color: kits[pass.kit][1],
      x: player.group.position.x, 
      z: player.group.position.z 
    });
    lastNetUpdate = Date.now();
  }

  renderer.render(scene, camera);
}
