let scene, camera, renderer, player;
let keys = { w: false, a: false, s: false, d: false, arrowup: false, arrowdown: false, arrowleft: false, arrowright: false };
let isLobbyInitialized = false;
let clock = new THREE.Clock();
let npcs = [];

function init3DLobby() {
  if (isLobbyInitialized) return; 
  const container = document.getElementById('floor');
  if (!container || container.children.length > 0) return;
  
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB);
  scene.fog = new THREE.Fog(0x87CEEB, 20, 100);

  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 10);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const floorGeo = new THREE.PlaneGeometry(200, 200);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x4CAF50 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  
  // Linea blanca
  const line = new THREE.Mesh(new THREE.PlaneGeometry(200, 2), new THREE.MeshStandardMaterial({ color: 0xffffff }));
  line.rotation.x = -Math.PI / 2; line.position.y = 0.01; scene.add(line);

  // ====== JUGADOR (CRUZ) ======
  player = createAvatar(0x00BFFF, 0, 0, 'CRUZ'); // Azul
  scene.add(player.group);

  // ====== NPCs (OTROS JUGADORES) ======
  npcs.push(createAvatar(0xff4d4d, 5, -5, 'JACKPOTT')); // Rojo (Mod)
  npcs.push(createAvatar(0xff4dfa, -5, -8, 'LIL NEYNEY')); // Fucsia (Booster)
  npcs.push(createAvatar(0xffd700, 8, 2, 'NOVO')); // Dorado
  
  npcs.forEach(n => scene.add(n.group));

  window.addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = true; });
  window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = false; });

  isLobbyInitialized = true;
  animate3D();
}

// Función para crear avatares (Jugador y NPCs)
function createAvatar(color, x, z, name) {
  const group = new THREE.Group();
  
  // Piernas
  const legGeo = new THREE.BoxGeometry(0.4, 0.6, 0.4);
  const legMat = new THREE.MeshStandardMaterial({ color: 0x333333 });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.3, 0.3, 0); legL.castShadow = true; group.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.3, 0.3, 0); legR.castShadow = true; group.add(legR);

  // Botas doradas
  const bootGeo = new THREE.BoxGeometry(0.45, 0.3, 0.7);
  const bootMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.5 });
  const bootL = new THREE.Mesh(bootGeo, bootMat); bootL.position.set(-0.3, 0.15, 0.1); group.add(bootL);
  const bootR = new THREE.Mesh(bootGeo, bootMat); bootR.position.set(0.3, 0.15, 0.1); group.add(bootR);

  // Cuerpo (Camiseta)
  const bodyGeo = new THREE.BoxGeometry(1.1, 1.0, 0.6);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: color }));
  body.position.y = 1.1; body.castShadow = true; group.add(body);

  // Cabeza
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.8, 0.8), new THREE.MeshStandardMaterial({ color: 0xffbb99 }));
  head.position.y = 2.1; head.castShadow = true; group.add(head);

  // Pelo
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.3, 0.85), new THREE.MeshStandardMaterial({ color: 0x222222 }));
  hair.position.y = 2.6; hair.castShadow = true; group.add(hair);

  group.position.set(x, 0, z);

  // HTML Label (Nombre flotante)
  const div = document.createElement('div');
  div.textContent = name;
  div.className = 'npc-label';
  div.id = 'label_' + name.replace(/\s/g, '');
  document.getElementById('floor').appendChild(div);

  return { group, label: div, name: name };
}

function animate3D() {
  requestAnimationFrame(animate3D);
  if (!player) return;
  
  const delta = clock.getDelta();
  const speed = 10 * delta;
  let isMoving = false;

  // Movimiento de CRUZ
  if (keys.w || keys.arrowup) { player.group.position.z -= speed; isMoving = true; }
  if (keys.s || keys.arrowdown) { player.group.position.z += speed; isMoving = true; }
  if (keys.a || keys.arrowleft) { player.group.position.x -= speed; isMoving = true; }
  if (keys.d || keys.arrowright) { player.group.position.x += speed; isMoving = true; }

  if (isMoving) {
    player.group.position.y = Math.abs(Math.sin(Date.now() / 100)) * 0.2;
  } else {
    player.group.position.y = 0;
  }

  // Cámara sigue a CRUZ
  camera.position.x = player.group.position.x;
  camera.position.z = player.group.position.z + 10;
  camera.lookAt(player.group.position.x, player.group.position.y + 1.5, player.group.position.z);

  // Actualizar posiciones de los nombres (Labels)
  const allEntities = [player, ...npcs];
  allEntities.forEach(ent => {
    if(!ent || !ent.group) return;
    
    // Convertir posición 3D a 2D para el HTML
    const vector = new THREE.Vector3();
    ent.group.getWorldPosition(vector);
    vector.y += 3.2; // Poner el texto encima de la cabeza
    vector.project(camera);

    const x = (vector.x * .5 + .5) * document.getElementById('floor').clientWidth;
    const y = (vector.y * -.5 + .5) * document.getElementById('floor').clientHeight;

    if (vector.z > 1) { // Si está detrás de la cámara, ocultar
      ent.label.style.display = 'none';
    } else {
      ent.label.style.display = 'block';
      ent.label.style.left = `${x}px`;
      ent.label.style.top = `${y}px`;
    }
  });

  renderer.render(scene, camera);
}
