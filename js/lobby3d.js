/* ============================================================
   WAS PACK OPENER — 3D Lobby Engine (js/lobby3d.js)
   ============================================================ */
let scene, camera, renderer, player;
let keys = { w: false, a: false, s: false, d: false, arrowup: false, arrowdown: false, arrowleft: false, arrowright: false };
let isLobbyInitialized = false;
let clock = new THREE.Clock();

function init3DLobby() {
  if (isLobbyInitialized) return; // Evitar que se reinicie si cambias de pestaña
  
  const container = document.getElementById('floor');
  if (!container) return;
  
  // Limpiar el contenedor por si había el diseño 2D antiguo
  container.innerHTML = ''; 

  // 1. Escena y Cámara
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a140c);
  scene.fog = new THREE.FogExp2(0x0a140c, 0.04);

  camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 12);
  camera.lookAt(0, 1, 0);

  // 2. Renderizador
  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  // 3. Luces
  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);

  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  dirLight.shadow.mapSize.width = 2048;
  dirLight.shadow.mapSize.height = 2048;
  scene.add(dirLight);

  const pointLight = new THREE.PointLight(0xc9ff4d, 1, 20); // Luz verde
  pointLight.position.set(0, 5, 0);
  scene.add(pointLight);

  // 4. Suelo (Césped)
  const floorGeo = new THREE.PlaneGeometry(100, 100);
  const floorMat = new THREE.MeshStandardMaterial({ 
    color: 0x143d22, 
    roughness: 0.8,
    metalness: 0.2
  });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  // Líneas del campo (detalle)
  const gridHelper = new THREE.GridHelper(100, 50, 0x88aa88, 0x224422);
  gridHelper.position.y = 0.01;
  scene.add(gridHelper);

  // 5. Crear el Personaje (Estilo Bloque / Low Poly)
  player = new THREE.Group();

  // Piernas (Pantalón corto)
  const legGeo = new THREE.BoxGeometry(0.5, 1, 0.5);
  const legMat = new THREE.MeshStandardMaterial({ color: 0xffffff }); // Blanco
  const legL = new THREE.Mesh(legGeo, legMat);
  legL.position.set(-0.35, 0.5, 0);
  legL.castShadow = true;
  player.add(legL);
  const legR = new THREE.Mesh(legGeo, legMat);
  legR.position.set(0.35, 0.5, 0);
  legR.castShadow = true;
  player.add(legR);

  // Botas (Doradas)
  const bootGeo = new THREE.BoxGeometry(0.55, 0.4, 0.8);
  const bootMat = new THREE.MeshStandardMaterial({ color: 0xffcc00, metalness: 0.8, roughness: 0.2 });
  const bootL = new THREE.Mesh(bootGeo, bootMat);
  bootL.position.set(-0.35, 0.2, 0.15);
  bootL.castShadow = true;
  player.add(bootL);
  const bootR = new THREE.Mesh(bootGeo, bootMat);
  bootR.position.set(0.35, 0.2, 0.15);
  bootR.castShadow = true;
  player.add(bootR);

  // Cuerpo (Camiseta Azul de WAS)
  const bodyGeo = new THREE.BoxGeometry(1.2, 1.2, 0.7);
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x0099ff }); // Azul
  const body = new THREE.Mesh(bodyGeo, bodyMat);
  body.position.y = 1.6;
  body.castShadow = true;
  player.add(body);

  // Cabeza (Piel)
  const headGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
  const headMat = new THREE.MeshStandardMaterial({ color: 0xffbb99 }); 
  const head = new THREE.Mesh(headGeo, headMat);
  head.position.y = 2.65;
  head.castShadow = true;
  player.add(head);

  // Pelo (Azul)
  const hairGeo = new THREE.BoxGeometry(0.95, 0.3, 0.95);
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x0055ff });
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.y = 3.1;
  hair.castShadow = true;
  player.add(hair);

  // Nariz (Roja)
  const noseGeo = new THREE.BoxGeometry(0.2, 0.2, 0.2);
  const noseMat = new THREE.MeshStandardMaterial({ color: 0xff3333 });
  const nose = new THREE.Mesh(noseGeo, noseMat);
  nose.position.set(0, 2.6, 0.5);
  player.add(nose);

  scene.add(player);

  // 6. Controles de Teclado
  window.addEventListener('keydown', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) keys[k] = true;
  });
  window.addEventListener('keyup', (e) => {
    const k = e.key.toLowerCase();
    if (keys.hasOwnProperty(k)) keys[k] = false;
  });

  // 7. Bucle de Animación
  isLobbyInitialized = true;
  animate3D();
}

function animate3D() {
  requestAnimationFrame(animate3D);

  if (!player) return;

  const delta = clock.getDelta();
  const speed = 8 * delta; // Velocidad de movimiento
  let isMoving = false;

  // Movimiento
  if (keys.w || keys.arrowup) { player.position.z -= speed; isMoving = true; }
  if (keys.s || keys.arrowdown) { player.position.z += speed; isMoving = true; }
  if (keys.a || keys.arrowleft) { player.position.x -= speed; isMoving = true; }
  if (keys.d || keys.arrowright) { player.position.x += speed; isMoving = true; }

  // Rotación del personaje según hacia donde camina
  if (keys.a || keys.arrowleft) player.rotation.y = Math.PI / 2;
  if (keys.d || keys.arrowright) player.rotation.y = -Math.PI / 2;
  if (keys.w || keys.arrowup) player.rotation.y = 0;
  if (keys.s || keys.arrowdown) player.rotation.y = Math.PI;

  // Animación de caminar (Rebote)
  if (isMoving) {
    player.position.y = Math.abs(Math.sin(Date.now() / 100)) * 0.2;
  } else {
    player.position.y = 0;
  }

  // Cámara sigue al jugador (Vista de pájaro / 3ra persona)
  const cameraOffset = new THREE.Vector3(0, 6, 10);
  const targetPos = player.position.clone().add(cameraOffset);
  
  // Suavizar movimiento de cámara
  camera.position.lerp(targetPos, 0.1);
  camera.lookAt(player.position.x, player.position.y + 1, player.position.z);

  renderer.render(scene, camera);
}

// Escuchar el cambio de tamaño de la ventana
window.addEventListener('resize', () => {
  if (!isLobbyInitialized) return;
  const container = document.getElementById('floor');
  if (!container) return;
  
  camera.aspect = container.clientWidth / container.clientHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(container.clientWidth, container.clientHeight);
});
