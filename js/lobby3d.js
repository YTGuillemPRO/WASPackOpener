let scene, camera, renderer, player;
let keys = {};
let isLobbyInitialized = false;
let clock = new THREE.Clock();
let npcs = [];

function init3DLobby() {
  if (isLobbyInitialized) return; 
  const container = document.getElementById('floor');
  if (container.children.length > 0) return;

  // Arreglo para que no salga negro (espera a tener tamaño)
  if (container.clientWidth === 0) {
    setTimeout(init3DLobby, 100);
    return;
  }

  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 30, 100);

  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 10);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(20, 30, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const floorGeo = new THREE.PlaneGeometry(200, 200);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x2E8B57 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  for(let i=0; i<50; i++) {
    createTree((Math.random() - 0.5) * 100, -20 - (Math.random() * 40));
  }

  player = createAvatar(0x00BFFF, 0, 0, 'LIGHT.WAS');
  scene.add(player.group);

  npcs.push(createAvatar(0xff4d4d, 5, -5, 'JACKPOTT'));
  npcs.push(createAvatar(0xff4dfa, -5, -8, 'LIL NEYNEY'));
  npcs.forEach(n => scene.add(n.group));

  window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

  isLobbyInitialized = true;
  animate3D();
}

function createTree(x, z) {
  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.5, 4), new THREE.MeshStandardMaterial({color: 0x8B4513}));
  trunk.position.set(x, 2, z);
  trunk.castShadow = true;
  
  const leaves = new THREE.Mesh(new THREE.ConeGeometry(3, 8, 8), new THREE.MeshStandardMaterial({color: 0xCD853F}));
  leaves.position.set(x, 6, z);
  leaves.castShadow = true;

  scene.add(trunk);
  scene.add(leaves);
}

function createAvatar(color, x, z, name) {
  const group = new THREE.Group();
  
  const legGeo = new THREE.BoxGeometry(0.4, 0.8, 0.4);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x00BFFF });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.3, 0.4, 0); legL.castShadow = true; group.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.3, 0.4, 0); legR.castShadow = true; group.add(legR);

  const body = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, 0.6), new THREE.MeshStandardMaterial({ color: color }));
  body.position.y = 1.4; body.castShadow = true; group.add(body);

  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xffcc99 }));
  head.position.y = 2.4; head.castShadow = true; group.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.85), new THREE.MeshStandardMaterial({ color: 0x333333 }));
  hair.position.y = 2.8; hair.castShadow = true; group.add(hair);

  group.position.set(x, 0, z);

  const div = document.createElement('div');
  div.textContent = name;
  div.className = 'npc-label';
  document.getElementById('floor').appendChild(div);

  return { group, label: div, name: name };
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

  if (isMoving) player.group.position.y = Math.abs(Math.sin(Date.now() / 100)) * 0.2;
  else player.group.position.y = 0;

  camera.position.x = player.group.position.x;
  camera.position.z = player.group.position.z + 10;
  camera.lookAt(player.group.position.x, player.group.position.y + 1.5, player.group.position.z);

  [player, ...npcs].forEach(ent => {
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

  renderer.render(scene, camera);
}
