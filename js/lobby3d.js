let scene, camera, renderer, player;
let keys = { w: false, a: false, s: false, d: false, arrowup: false, arrowdown: false, arrowleft: false, arrowright: false };
let isLobbyInitialized = false;
let clock = new THREE.Clock();

function init3DLobby() {
  if (isLobbyInitialized) return; 
  const container = document.getElementById('floor');
  if (!container || container.children.length > 0) return;
  
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x87CEEB); // Cielo azul
  scene.fog = new THREE.Fog(0x87CEEB, 20, 100);

  camera = new THREE.PerspectiveCamera(50, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 10);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  // Luces
  const ambient = new THREE.AmbientLight(0xffffff, 0.8);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 1);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  // Suelo verde (Césped)
  const floorGeo = new THREE.PlaneGeometry(200, 200);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x4CAF50 }); // Verde césped
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);
  
  // Líneas blancas
  const lineMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const line = new THREE.Mesh(new THREE.PlaneGeometry(200, 2), lineMat);
  line.rotation.x = -Math.PI / 2;
  line.position.y = 0.01;
  scene.add(line);

  // ====== CREAR EL PERSONAJE (ESTILO WAS) ======
  player = new THREE.Group();

  // Piernas (Piel)
  const legGeo = new THREE.BoxGeometry(0.4, 0.6, 0.4);
  const legMat = new THREE.MeshStandardMaterial({ color: 0xffbb99 });
  const legL = new THREE.Mesh(legGeo, legMat); legL.position.set(-0.3, 0.3, 0); legL.castShadow = true; player.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat); legR.position.set(0.3, 0.3, 0); legR.castShadow = true; player.add(legR);

  // Botas (Doradas)
  const bootGeo = new THREE.BoxGeometry(0.45, 0.3, 0.7);
  const bootMat = new THREE.MeshStandardMaterial({ color: 0xFFD700, metalness: 0.5, roughness: 0.2 });
  const bootL = new THREE.Mesh(bootGeo, bootMat); bootL.position.set(-0.3, 0.15, 0.1); bootL.castShadow = true; player.add(bootL);
  const bootR = new THREE.Mesh(bootGeo, bootMat); bootR.position.set(0.3, 0.15, 0.1); bootR.castShadow = true; player.add(bootR);

  // Cuerpo (Camiseta Azul)
  const bodyGeo = new THREE.BoxGeometry(1.1, 1.0, 0.6);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x00BFFF }); // Azul claro
  const body = new THREE.Mesh(bodyGeo, bodyMat); body.position.y = 1.1; body.castShadow = true; player.add(body);

  // Cuello blanco de la camiseta
  const collarGeo = new THREE.BoxGeometry(1.15, 0.15, 0.65);
  const collarMat = new THREE.MeshStandardMaterial({ color: 0xffffff });
  const collar = new THREE.Mesh(collarGeo, collarMat); collar.position.y = 1.6; player.add(collar);

  // Brazos (Piel)
  const armGeo = new THREE.BoxGeometry(0.3, 0.8, 0.3);
  const armL = new THREE.Mesh(armGeo, legMat); armL.position.set(-0.7, 1.1, 0); armL.castShadow = true; player.add(armL);
  const armR = new THREE.Mesh(armGeo, legMat); armR.position.set(0.7, 1.1, 0); armR.castShadow = true; player.add(armR);

  // Cabeza (Piel)
  const headGeo = new THREE.BoxGeometry(0.8, 0.8, 0.8);
  const head = new THREE.Mesh(headGeo, legMat); head.position.y = 2.1; head.castShadow = true; player.add(head);

  // Nariz (Roja)
  const noseGeo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xff3333 });
  const nose = new THREE.Mesh(noseGeo, noseMat); nose.position.set(0, 2.1, 0.45); player.add(nose);

  // Pelo / Gorro (Azul oscuro)
  const hairGeo = new THREE.BoxGeometry(0.85, 0.3, 0.85);
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x0055ff });
  const hair = new THREE.Mesh(hairGeo, hairMat); hair.position.y = 2.6; hair.castShadow = true; player.add(hair);

  scene.add(player);

  // Controles
  window.addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = true; });
  window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = false; });

  isLobbyInitialized = true;
  animate3D();
}

function animate3D() {
  requestAnimationFrame(animate3D);
  if (!player) return;
  const delta = clock.getDelta();
  const speed = 10 * delta;
  let isMoving = false;

  if (keys.w || keys.arrowup) { player.position.z -= speed; isMoving = true; }
  if (keys.s || keys.arrowdown) { player.position.z += speed; isMoving = true; }
  if (keys.a || keys.arrowleft) { player.position.x -= speed; isMoving = true; }
  if (keys.d || keys.arrowright) { player.position.x += speed; isMoving = true; }

  // Rotación del personaje
  if (keys.a || keys.arrowleft) player.rotation.y = Math.PI / 2;
  if (keys.d || keys.arrowright) player.rotation.y = -Math.PI / 2;
  if (keys.w || keys.arrowup) player.rotation.y = 0;
  if (keys.s || keys.arrowdown) player.rotation.y = Math.PI;

  // Animación de caminar
  if (isMoving) player.position.y = Math.abs(Math.sin(Date.now() / 100)) * 0.2;
  else player.position.y = 0;

  // Cámara sigue al jugador
  camera.position.x = player.position.x;
  camera.position.z = player.position.z + 10;
  camera.lookAt(player.position.x, player.position.y + 1.5, player.position.z);

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  if (!isLobbyInitialized) return;
  const container = document.getElementById('floor');
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});
