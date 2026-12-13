let scene, camera, renderer, player;
let keys = {};
let isLobbyInitialized = false;
let clock = new THREE.Clock();
let otherPlayers = {}; 
let lastNetUpdate = 0;

function init3DLobby() {
  if (isLobbyInitialized) return; 
  const container = document.getElementById('floor');
  if (!container || container.children.length > 0) return;

  if (container.clientWidth === 0) {
    setTimeout(init3DLobby, 100);
    return;
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 30, 100);

  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 12);

  // OPTIMIZACIÓN: Sin antialias y resolución limitada
  renderer = new THREE.WebGLRenderer({ antialias: false }); 
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1)); 
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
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

  // Suelo de césped (Lambert es más rápido que Standard)
  const floorGeo = new THREE.PlaneGeometry(200, 200);
  const floorMat = new THREE.MeshLambertMaterial({ color: 0x228B22 }); 
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Árboles
  for(let i=0; i<15; i++) { // Reducidos a 15
    createTree((Math.random() - 0.5) * 80, -20 - (Math.random() * 30));
  }

  // Crear a TU jugador
  player = createAvatar(0x00BFFF, currentUser ? currentUser.displayName : 'Tú');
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
  animate3D();
}

function createTree(x, z) {
  // Usamos MeshLambertMaterial para que vaya fluido
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.4, 0.5, 3), new THREE.MeshLambertMaterial({color: 0x5D4037}));
  trunk.position.set(x, 1.5, z);
  trunk.castShadow = true;
  
  const leafMat = new THREE.MeshLambertMaterial({color: 0x2E7D32});
  const cone1 = new THREE.Mesh(new THREE.ConeGeometry(2.5, 4, 6), leafMat); // 6 lados en vez de 8
  cone1.position.set(x, 4, z); cone1.castShadow = true;
  
  const cone2 = new THREE.Mesh(new THREE.ConeGeometry(2, 3, 6), leafMat);
  cone2.position.set(x, 6, z); cone2.castShadow = true;

  scene.add(trunk);
  scene.add(cone1);
  scene.add(cone2);
}

function createAvatar(color, name) {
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
  document.getElementById('floor').appendChild(div);

  return { group, label: div, name: name };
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
    color: 0x00BFFF 
  });

  db.ref('lobby').on('value', (snapshot) => {
    const players = snapshot.val() || {};
    
    for (let uid in players) {
      if (uid === myUid) continue; 
      
      if (!otherPlayers[uid]) {
        otherPlayers[uid] = createAvatar(players[uid].color || 0xff0000, players[uid].name);
        scene.add(otherPlayers[uid].group);
      }
      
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

function animate3D() {
  requestAnimationFrame(animate3D);
  if (!player) return;
  
  const speed = 0.15;
  let isMoving = false;

  if (keys['w'] || keys['arrowup']) { player.group.position.z -= speed; isMoving = true; }
  if (keys['s'] || keys['arrowdown']) { player.group.position.z += speed; isMoving = true; }
  if (keys['a'] || keys['arrowleft']) { player.group.position.x -= speed; isMoving = true; }
  if (keys['d'] || keys['arrowright']) { player.group.position.x += speed; isMoving = true; }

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
      x: player.group.position.x, 
      z: player.group.position.z 
    });
    lastNetUpdate = Date.now();
  }

  renderer.render(scene, camera);
}
