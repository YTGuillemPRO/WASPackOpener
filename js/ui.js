let S = { coins: 10000, club: [] };

function cardHTML(p) {
  const t = getTier(p.rating);
  const isHuge = p.rating >= 1000;
  const displayOvr = isHuge ? (p.rating / 1000).toFixed(1).replace('.0', '') + 'K' : p.rating;
  const imgHTML = p.image ? `<img src="${p.image}" class="wc-img" onerror="this.src='data:image/svg+xml;utf8,<svg xmlns=\\'http://www.w3.org/2000/svg\\' width=\\'100\\' height=\\'100\\'><text x=\\'50%\\' y=\\'50%\\' dominant-baseline=\\'middle\\' text-anchor=\\'middle\\' fill=\\'white\\'>NO FOTO</text></svg>'">` : '';

  return `
  <div class="was-card ${t}">
    <div class="wc-top">
      <div class="wc-ovr">${displayOvr}</div>
      <div class="wc-gem">💎</div>
    </div>
    <div class="wc-image-container">${imgHTML}</div>
    <div class="wc-name">${p.name}</div>
    <div class="wc-stats">
      <div class="wc-stat"><span>${p.pac}</span> FIN</div>
      <div class="wc-stat"><span>${p.pas}</span> PAS</div>
      <div class="wc-stat"><span>${p.sho}</span> SHO</div>
      <div class="wc-stat"><span>${p.def}</span> DEF</div>
    </div>
  </div>`;
}

function renderPacks() {
  document.getElementById('packList').innerHTML = Object.values(PACKS).map((pk, index) => `
    <div class="pack-card" onclick="openPack3D('${Object.keys(PACKS)[index]}')">
      <div class="pack-placeholder" style="border-color: ${pk.color}; color: ${pk.color}; text-shadow: 0 0 10px ${pk.color};">WAS<br>PACK</div>
      <div class="pack-title">${pk.title}</div>
      <div class="pack-price">🪙 ${pk.cost}</div>
    </div>
  `).join('');
}

function renderClub() {
  document.getElementById('clubGrid').innerHTML = S.club.map(p => cardHTML(p)).join('');
}

// Navigation
document.getElementById('nav').addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  document.querySelectorAll('.view').forEach(v => v.classList.remove('on'));
  document.querySelectorAll('#nav button').forEach(x => x.classList.remove('on'));
  document.getElementById('v-' + b.dataset.v).classList.add('on');
  b.classList.add('on');
  if (b.dataset.v === 'club') renderClub();
  if (b.dataset.v === 'lobby') init3DLobby();
});

// ==========================================
// 3D PACK MODEL GENERATION & LOGIC
// ==========================================
let packScene, packCamera, packRenderer, packGroup;
let isDragging = false, wasDragged = false;
let previousMousePosition = { x: 0, y: 0 };
let currentPackType = '';

function createPackTexture(color) {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 768;
  const ctx = canvas.getContext('2d');

  // Fondo oscuro con gradiente
  const grad = ctx.createLinearGradient(0, 0, 512, 768);
  grad.addColorStop(0, '#0a121c');
  grad.addColorStop(1, '#1a2a40');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 768);

  // Bordes dorados
  ctx.strokeStyle = color;
  ctx.lineWidth = 12;
  ctx.strokeRect(20, 20, 472, 728);
  ctx.lineWidth = 4;
  ctx.strokeRect(40, 40, 432, 688);

  // Texto
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 60px "Chakra Petch", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('WE ARE', 256, 250);
  
  ctx.font = '900 90px "Chakra Petch", sans-serif';
  ctx.fillStyle = color;
  ctx.fillText('SOCCER', 256, 350);

  ctx.font = 'bold 30px "Chakra Petch", sans-serif';
  ctx.fillStyle = '#aaaaaa';
  ctx.fillText('CARD OPENER', 256, 420);

  // Estrella central
  ctx.font = '100px Arial';
  ctx.fillText('⚽', 256, 550);

  const texture = new THREE.CanvasTexture(canvas);
  return texture;
}

function openPack3D(type) {
  const pk = PACKS[type];
  if (S.coins < pk.cost) { alert('Not enough coins!'); return; }
  
  currentPackType = type;
  S.coins -= pk.cost;
  document.getElementById('coins').textContent = S.coins;
  
  document.getElementById('pack3dModal').classList.add('on');
  document.getElementById('pack3dHint').textContent = "Drag to rotate. Click the pack to open!";
  document.getElementById('pack3dHint').style.color = "#fff";
  
  init3DPackScene(pk.color);
}

document.getElementById('close3dPack').onclick = () => {
  document.getElementById('pack3dModal').classList.remove('on');
  S.coins += PACKS[currentPackType].cost; // Refund
  document.getElementById('coins').textContent = S.coins;
};

function init3DPackScene(packColorHex) {
  const canvas = document.getElementById('pack3dCanvas');
  
  if(!packScene) {
    packScene = new THREE.Scene();
    packCamera = new THREE.PerspectiveCamera(45, window.innerWidth / (window.innerHeight * 0.75), 0.1, 1000);
    packCamera.position.z = 6;
    
    packRenderer = new THREE.WebGLRenderer({ canvas: canvas, alpha: true, antialias: true });
    packRenderer.setSize(window.innerWidth, window.innerHeight * 0.75);
    
    // Luces para dar el efecto metálico (brillo)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
    packScene.add(ambientLight);
    
    const dirLight1 = new THREE.DirectionalLight(0xffffff, 1.5);
    dirLight1.position.set(5, 5, 5);
    packScene.add(dirLight1);
    
    const dirLight2 = new THREE.DirectionalLight(0xffffff, 1);
    dirLight2.position.set(-5, -5, 5);
    packScene.add(dirLight2);
  }

  if (packGroup) packScene.remove(packGroup);

  packGroup = new THREE.Group();

  // 1. Cuerpo del sobre (Caja achatada)
  const bodyGeo = new THREE.BoxGeometry(3, 4.2, 0.2);
  const texture = createPackTexture(packColorHex);
  
  // Material frontal (Textura)
  const frontMat = new THREE.MeshStandardMaterial({ 
    map: texture, 
    metalness: 0.6, 
    roughness: 0.3 
  });
  
  // Material trasero y laterales (Metal oscuro)
  const sideMat = new THREE.MeshStandardMaterial({ 
    color: 0x05080a, 
    metalness: 0.9, 
    roughness: 0.1 
  });

  const materials = [sideMat, sideMat, sideMat, sideMat, frontMat, sideMat];
  const body = new THREE.Mesh(bodyGeo, materials);
  packGroup.add(body);

  // 2. Bordes sellados (Arriba y Abajo)
  const sealMat = new THREE.MeshStandardMaterial({ 
    color: packColorHex, 
    metalness: 1.0, 
    roughness: 0.2 
  });
  
  const topSeal = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.3, 0.3), sealMat);
  topSeal.position.y = 2.1;
  packGroup.add(topSeal);

  const bottomSeal = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.3, 0.3), sealMat);
  bottomSeal.position.y = -2.1;
  packGroup.add(bottomSeal);

  packScene.add(packGroup);

  // Reset mouse state
  isDragging = false;
  wasDragged = false;

  // Eventos de ratón para rotar
  canvas.onmousedown = (e) => {
    isDragging = true;
    wasDragged = false;
    previousMousePosition = { x: e.offsetX, y: e.offsetY };
  };

  canvas.onmousemove = (e) => {
    if (!isDragging || !packGroup) return;
    const deltaMove = { x: e.offsetX - previousMousePosition.x, y: e.offsetY - previousMousePosition.y };
    
    // Si se mueve más de 3 píxeles, consideramos que es un arrastre (no un click)
    if(Math.abs(deltaMove.x) > 3 || Math.abs(deltaMove.y) > 3) wasDragged = true;

    packGroup.rotation.y += deltaMove.x * 0.01;
    packGroup.rotation.x += deltaMove.y * 0.01;
    previousMousePosition = { x: e.offsetX, y: e.offsetY };
  };

  canvas.onmouseup = () => isDragging = false;
  canvas.onmouseleave = () => isDragging = false;

  // Evento de Click para abrir
  canvas.onclick = () => {
    if (wasDragged) return; // Si estaban rotando, no abrir

    // Animación de apertura (El sobre gira, se encoge y estalla)
    document.getElementById('pack3dHint').textContent = "OPENING...";
    document.getElementById('pack3dHint').style.color = packColorHex;
    
    let scale = 1;
    const anim = setInterval(() => {
      scale -= 0.1;
      packGroup.scale.set(scale, scale, scale);
      packGroup.rotation.y += 0.5;
      if (scale <= 0) {
        clearInterval(anim);
        revealCards();
      }
    }, 30);
  };

  // Bucle de renderizado 3D
  function animatePack() {
    if (!document.getElementById('pack3dModal').classList.contains('on')) return;
    requestAnimationFrame(animatePack);
    
    if (packGroup && !isDragging) {
      // Flotación suave cuando no se está arrastrando
      packGroup.position.y = Math.sin(Date.now() / 1000) * 0.1;
      packGroup.rotation.y += 0.005;
    }
    packRenderer.render(packScene, packCamera);
  }
  animatePack();
}

function revealCards() {
  document.getElementById('pack3dModal').classList.remove('on');
  document.getElementById('ovl').classList.add('on');
  
  const pulls = [];
  for(let i=0; i<3; i++) {
    pulls.push(PLAYERS[Math.floor(Math.random() * PLAYERS.length)]);
  }
  
  S.club.push(...pulls);
  document.getElementById('ovlStage').innerHTML = pulls.map(p => cardHTML(p)).join('');
  document.getElementById('ovlHint').textContent = 'You packed these players!';
}

document.getElementById('ovlOk').onclick = () => {
  document.getElementById('ovl').classList.remove('on');
};

// Init
renderPacks();
