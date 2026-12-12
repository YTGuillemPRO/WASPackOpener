let scene, camera, renderer, player;
let keys = { w: false, a: false, s: false, d: false, arrowup: false, arrowdown: false, arrowleft: false, arrowright: false };
let isLobbyInitialized = false;
let clock = new THREE.Clock();

function init3DLobby() {
  if (isLobbyInitialized) return;
  const container = document.getElementById('floor');
  if (!container) return;
  
  scene = new THREE.Scene();
  scene.background = new THREE.Color(0x0a140c);
  scene.fog = new THREE.FogExp2(0x0a140c, 0.04);

  camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  camera.position.set(0, 5, 12);
  camera.lookAt(0, 1, 0);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setSize(container.clientWidth, container.clientHeight);
  renderer.shadowMap.enabled = true;
  container.appendChild(renderer.domElement);

  const ambient = new THREE.AmbientLight(0xffffff, 0.6);
  scene.add(ambient);
  const dirLight = new THREE.DirectionalLight(0xffffff, 0.8);
  dirLight.position.set(10, 20, 10);
  dirLight.castShadow = true;
  scene.add(dirLight);

  const floorGeo = new THREE.PlaneGeometry(100, 100);
  const floorMat = new THREE.MeshStandardMaterial({ color: 0x143d22, roughness: 0.8 });
  const floor = new THREE.Mesh(floorGeo, floorMat);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  scene.add(floor);

  player = new THREE.Group();
  
  const bodyGeo = new THREE.BoxGeometry(1.2, 1.2, 0.7);
  const body = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: 0x0099ff }));
  body.position.y = 1.6; body.castShadow = true; player.add(body);

  const headGeo = new THREE.BoxGeometry(0.9, 0.9, 0.9);
  const head = new THREE.Mesh(headGeo, new THREE.MeshStandardMaterial({ color: 0xffbb99 }));
  head.position.y = 2.65; head.castShadow = true; player.add(head);

  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.3, 0.95), new THREE.MeshStandardMaterial({ color: 0x0055ff }));
  hair.position.y = 3.1; player.add(hair);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.2, 0.2), new THREE.MeshStandardMaterial({ color: 0xff3333 }));
  nose.position.set(0, 2.6, 0.5); player.add(nose);

  scene.add(player);

  window.addEventListener('keydown', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = true; });
  window.addEventListener('keyup', (e) => { const k = e.key.toLowerCase(); if (keys.hasOwnProperty(k)) keys[k] = false; });

  isLobbyInitialized = true;
  animate3D();
}

function animate3D() {
  requestAnimationFrame(animate3D);
  if (!player) return;
  const delta = clock.getDelta();
  const speed = 8 * delta;
  let isMoving = false;

  if (keys.w || keys.arrowup) { player.position.z -= speed; isMoving = true; }
  if (keys.s || keys.arrowdown) { player.position.z += speed; isMoving = true; }
  if (keys.a || keys.arrowleft) { player.position.x -= speed; isMoving = true; }
  if (keys.d || keys.arrowright) { player.position.x += speed; isMoving = true; }

  if (isMoving) player.position.y = Math.abs(Math.sin(Date.now() / 100)) * 0.2;
  else player.position.y = 0;

  camera.position.lerp(new THREE.Vector3(player.position.x, 6, player.position.z + 10), 0.1);
  camera.lookAt(player.position.x, player.position.y + 1, player.position.z);
  renderer.render(scene, camera);
}
