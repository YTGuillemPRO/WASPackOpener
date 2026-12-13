let scene, camera, renderer, player;
let keys = {};
let isLobbyInitialized = false;
let clock = new THREE.Clock();
let npcs = [];

function init3DLobby() {
  if (isLobbyInitialized) return; 
  const container = document.getElementById('floor');
  if (!container || container.children.length > 0) return;
  
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB); // Blue Sky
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

  // Green Grass Floor
  const floorGeo = new THREE.PlaneGeometry(200, 200);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x2E8B57 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Add Trees in the background
  for(let i=0; i<40; i++) {
    createTree((Math.random() - 0.5) * 80, -20 - (Math.random() * 30));
  }

  // Create Player (LIGHT.WAS style)
  player = createAvatar(0x00BFFF, 0, 0, 'LIGHT.WAS'); // Blue shirt
  scene.add(player.group);

  // Create NPCs
  npcs.push(createAvatar(0xff4d4d, 5, -5, 'JACKPOTT'));
  npcs.push(createAvatar(0xff4dfa, -5, -8, 'LIL NEYNEY'));
  npcs.push(createAvatar(0xffd700, 8, 2, 'NOVO'));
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
  
  // Pine tree shape (Orange/Brown like the image)
  const leaves = new THREE.Mesh(new THREE.ConeGeometry(3, 8, 8), new THREE.MeshStandardMaterial({color: 0xCD853F}));
  leaves.position.set(x, 6, z);
  leaves.castShadow = true;

  scene.add(trunk);
  scene.add(leaves);
}

function createAvatar(color, x, z, name) {
  const group = new THREE.Group();
  
  // Legs (Shorts)
  const legGeo = new THREE.BoxGeometry(0.4, 0.8, 0.4);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x00BFFF }); // Blue shorts
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.3, 0.4, 0); legL.castShadow = true; group.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.3, 0.4, 0); legR.castShadow = true; group.add(legR);

  // Shoes
  const bootGeo = new THREE.BoxGeometry(0.45, 0.2, 0.7);
  const bootMat = new THREE.MeshStandardMaterial({ color: 0x222222 });
  const bootL = new THREE.Mesh(bootGeo, bootMat); bootL.position.set(-0.3, 0.1, 0.1); group.add(bootL);
  const bootR = new THREE.Mesh(bootGeo, bootMat); bootR.position.set(0.3, 0.1, 0.1); group.add(bootR);

  // Body (Shirt)
  const bodyGeo = new THREE.BoxGeometry(1.2, 1.2, 0.6);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: color }));
  body.position.y = 1.4; body.castShadow = true; group.add(body);

  // Head
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xffcc99 }));
  head.position.y = 2.4; head.castShadow = true; group.add(head);

  // Hair
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.85), new THREE.MeshStandardMaterial({ color: 0x333333 }));
  hair.position.y = 2.8; hair.castShadow = true; group.add(hair);

  // Sunglasses
  const glasses = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.2, 0.1), new THREE.MeshStandardMaterial({ color: 0x000000 }));
  glasses.position.set(0, 2.45, 0.42); group.add(glasses);

  group.position.set(x, 0, z);

  // Name Tag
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

  // Update floating names
  [player, ...npcs].forEach(ent => {
    if(!ent || !ent.group) return;
    const vector = new THREE.Vector3();
    ent.group.getWorldPosition(vector);
    vector.y += 3.5;
    vector.project(camera);
    
    // Check if behind camera
    if(vector.z > 1) { ent.label.style.display = 'none'; return; }
    
    ent.label.style.display = 'block';
    ent.label.style.left = `${(vector.x * 0.5 + 0.5) * document.getElementById('floor').clientWidth}px`;
    ent.label.style.top = `${(vector.y * -0.5 + 0.5) * document.getElementById('floor').clientHeight}px`;
  });

  renderer.render(scene, camera);
}

// ==========================================
// 3D PACK OPENER (Three.js Scene)
// ==========================================
let packScene, packCamera, packRenderer, packMesh, packReqId;
let isDragging = false;
let previousMousePosition = { x: 0, y: 0 };

function init3DPackScene(imgSrc) {
  const canvas = document.getElementById('pack3dCanvas');
  
  if(!packScene) {
    packScene = new THREE.Scene();
    packCamera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 1000);
    packCamera.position.z = 5;
    
    packRenderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    packRenderer.setSize(window.innerWidth, window.innerHeight * 0.7);
    
    const light = new THREE.AmbientLight(0xffffff, 1);
    packScene.add(light);
    const dirLight = new THREE.DirectionalLight(0xffffff, 2);
    dirLight.position.set(5, 5, 5);
    packScene.add(dirLight);
  }

  // Remove old mesh
  if(packMesh) packScene.remove(packMesh);

  // Create a 3D Box for the pack
  const geometry = new THREE.BoxGeometry(2.5, 3.5, 0.1);
  
  // Load image texture
  const textureLoader = new THREE.TextureLoader();
  textureLoader.load(imgSrc, (texture) => {
    const material = new THREE.MeshStandardMaterial({ map: texture, transparent: true });
    
    // Side material (Gold edge)
    const sideMat = new THREE.MeshStandardMaterial({ color: 0xd4af37 });
    const materials = [
      sideMat, sideMat, // right, left
      sideMat, sideMat, // top, bottom
      material, sideMat // front, back
    ];

    packMesh = new THREE.Mesh(geometry, materials);
    packScene.add(packMesh);
  });

  // Setup Mouse Events
  canvas.onmousedown = (e) => { isDragging = true; previousMousePosition = { x: e.offsetX, y: e.offsetY }; };
  canvas.onmousemove = (e) => {
    if (!isDragging || !packMesh) return;
    const deltaMove = { x: e.offsetX - previousMousePosition.x, y: e.offsetY - previousMousePosition.y };
    packMesh.rotation.y += deltaMove.x * 0.01;
    packMesh.rotation.x += deltaMove.y * 0.01;
    previousMousePosition = { x: e.offsetX, y: e.offsetY };
  };
  canvas.onmouseup = () => isDragging = false;
  canvas.onmouseleave = () => isDragging = false;

  // Click to Open
  canvas.onclick = (e) => {
    // Prevent click if it was a drag
    if (Math.abs(e.offsetX - previousMousePosition.x) > 5) return;
    if (packMesh) {
      // Animation to open (scale down and fade)
      packMesh.rotation.y += Math.PI / 2;
      setTimeout(() => revealCards(), 300);
    }
  };

  // Render Loop
  function animatePack() {
    packReqId = requestAnimationFrame(animatePack);
    if (packMesh) {
      packMesh.rotation.y += 0.005; // Idle spinning
    }
    packRenderer.render(packScene, packCamera);
  }
  animatePack();
}
