// Sunset Island: all destinations share one continuous multiplayer coordinate space.
function buildIsland(block, floor, canvas) {
  const T = THREE, low = legends.quality === 'Low';
  const zones = [
    ['Neon Plaza',0,0,'#6cfaff'], ['Sunset Pier',-24,0,'#ffab65'],
    ['Ice Bay',24,0,'#78baff'], ['Sky Walk',0,20,'#ff86cc']
  ];
  const stops = cabinets.map((c,i)=>({...c,x:[-8,-3,3,8,-5,5][i],z:i<4?-9:14}));
  const games = [['hoops','HOOPS','◎'],['park','PARKOUR','↗'],['red','LIGHTS','●'],['darts','DARTS','➶'],
    ['ice','ICE','❄'],['hockey','HOCKEY','◆'],['pens','PENS','⚽'],['keep','KEEPY','★']];
  games.forEach(([id,title,icon],i)=>{
    const side = i<4?1:2;
    stops.push({title,icon,tone:zones[side][3],x:zones[side][1]+(i%2?3:-3),z:i%4<2?-10:6,play:()=>playSport(id)});
  });
  const sky = document.createElement('canvas');sky.width=16;sky.height=512;
  const brush=sky.getContext('2d'),skyTexture=new T.CanvasTexture(sky);
  scene.add(new T.Mesh(new T.SphereGeometry(180,32,24),new T.MeshBasicMaterial({map:skyTexture,side:T.BackSide,fog:false})));
  scene.fog=new T.FogExp2(0xffb0aa,.014);
  function shape(geo,color,x,y,z,lit=false){
    const Material=lit?T.MeshLambertMaterial:T.MeshBasicMaterial;
    const mesh=new T.Mesh(geo,new Material({color}));mesh.position.set(x,y,z);scene.add(mesh);return mesh;
  }
  const sun=shape(new T.SphereGeometry(10,24,12),0xffedb0,24,14,-112);sun.material.fog=false;
  const water=block(0,-1.55,0,270,1,270,0x268eac);
  // Tileable sea ripples. Scrolling a UV offset needs no per-frame geometry work.
  const seaCanvas=document.createElement('canvas');seaCanvas.width=seaCanvas.height=256;
  const waves=seaCanvas.getContext('2d');waves.fillStyle='#cddff1';waves.fillRect(0,0,256,256);
  for(let i=0;i<950;i++){
    waves.fillStyle=i%4?'#4289a630':'#ffffff88';
    for(const offset of [-256,0])waves.fillRect(offset+Math.random()*256,i*53%256,4+Math.random()*28,1);
  }
  const swell=new T.CanvasTexture(seaCanvas);swell.wrapS=swell.wrapT=T.RepeatWrapping;swell.repeat.set(12,23);water.material.map=swell;
  const starGeo=new T.BufferGeometry(), stars=[];
  for(let i=0;i<1100;i++)stars.push(115*Math.sin(i*2.4),3+(i*47.91)%72,115*Math.cos(i*2.4));
  starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  const night=new T.Points(starGeo,new T.PointsMaterial({color:0xffffff,size:.35,fog:false}));scene.add(night);
  function theme(i){
    const {colors,sea}=islandServers[i],gradient=brush.createLinearGradient(0,0,0,512);
    [0,.34,.45,.5,1].forEach((at,k)=>gradient.addColorStop(at,colors[k]));
    brush.fillStyle=gradient;brush.fillRect(0,0,16,512);skyTexture.needsUpdate=true;
    scene.fog.density=i===1?.015:.011;
    scene.fog.color.set(colors[3]);water.material.color.setHex(sea);
    sun.material.color.set(i?'#d0faff':'#ffedb0');sun.scale.setScalar(i ? .52 : 1);night.visible=i!==0;
  }
  theme(activeServer);
  // Repeated glass facades replace the floating horizontal neon stripes.
  const glass=document.createElement('canvas');glass.width=128;glass.height=512;
  const g=glass.getContext('2d');g.fillStyle='#19263e';g.fillRect(0,0,128,512);
  for(let j=0;j<256;j++){
    g.fillStyle=['#33435d','#223957','#426080','#233450','#ffcc85','#395577','#94ccea'][j*37%7];
    g.fillRect(j%8*16+2,Math.floor(j/8)*16+2,12,10);
  }
  const towers=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial({map:new T.CanvasTexture(glass)}),48);
  const stamp=new T.Object3D();
  for(let i=0;i<48;i++){
    const a=i*2.4,h=7+Math.abs(Math.sin(i*42))*17,r=55+i%8;
    stamp.position.set(Math.sin(a)*r,h/2-1,Math.cos(a)*r);stamp.rotation.y=a;
    stamp.scale.set(3+i%4,h,4);stamp.updateMatrix();towers.setMatrixAt(i,stamp.matrix);
  }
  scene.add(towers);
  const tiles=document.createElement('canvas');tiles.width=tiles.height=128;
  const tc=tiles.getContext('2d');tc.fillStyle='#fff';tc.fillRect(0,0,128,128);
  for(let i=0;i<4;i++){
    tc.fillStyle=['#d4d9df','#cfd4df','#dde1ea','#cdd2dc'][i];
    tc.fillRect(i%2*64,Math.floor(i/2)*64,63,63);
  }
  for(let i=0;i<3800;i++){
    tc.fillStyle=i%2?'#ffffff38':'#27345919';tc.fillRect(Math.random()*128,Math.random()*128,1,1);
  }
  tc.strokeStyle='#8992a7';tc.lineWidth=1;
  for(let i=0;i<4;i++)tc.strokeRect(i%2*64,Math.floor(i/2)*64,64,64);
  const paving=new T.CanvasTexture(tiles);paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(24,16);

  for(let i=0;i<30;i++){
    const theta=i*2.4,r=52+(i%7)*5,h=5+i%9*1.8;
    shape(new T.ConeGeometry(8+i%6,h,6),i%2?0x443480:0x2f5989,Math.sin(theta)*r,h/2-2,Math.cos(theta)*r,true);
  }
  block(0,-.56,4,72,1,48,0x808aa0).material.map=paving;
  const north=paving.clone(),east=paving.clone();
  north.repeat.set(5,16);east.repeat.set(24,3);north.needsUpdate=east.needsUpdate=true;
  block(0,-.035,4,15,.05,48,0x748098).material.map=north;
  block(0,-.03,0,72,.06,9,0x8996ab).material.map=east;
  for(const s of [-1,1]){
    block(0,.012,s*4.35,72,.02,.11,0x73faff);
    block(s*7.35,.013,4,.12,.02,48,0xff97cd);
    block(0,0,4+s*23.9,72,.14,.16,0xffdc98);
    block(s*35.9,0,4,.16,.14,48,0xffdc98);
  }
  for(const [name,x,z,tone] of zones){
    shape(new T.CylinderGeometry(6,6,.08,48),0x222d56,x,.012,z);
    for(const radius of [5.25,5.8])shape(new T.RingGeometry(radius-.1,radius,48),tone,x,.06,z).rotation.x=-Math.PI/2;
    const sign=document.createElement('canvas');sign.width=512;sign.height=96;
    const c=sign.getContext('2d');c.fillStyle='#131839';c.fillRect(0,0,512,96);c.strokeStyle=tone;c.lineWidth=9;c.strokeRect(0,0,512,96);
    c.fillStyle=tone;c.font='italic 900 55px sans-serif';c.textAlign='center';c.fillText(name.toUpperCase(),256,68,470);
    const banner=shape(new T.PlaneGeometry(10,1.875),0xffffff,x,7,z-(z===20?6:9));
    banner.material.map=new T.CanvasTexture(sign);
  }
  // One instanced draw for the entire promenade: rails, posts, bollard lights and sign supports.
  const parts=[];
  function piece(x,y,z,w,h,d,color){parts.push([x,y,z,w,h,d,color]);}
  for(const side of [-1,1]){
    for(const y of [.46,1.04]){
      piece(0,y,4+side*23.8,72,.09,.1,0x34435b);
      piece(side*35.8,y,4,.1,.09,48,0x34435b);
    }
    for(let j=-8;j<=8;j++)for(const [x,z] of [[j*4,4+side*23.8],[side*35.8,4+j*2.8]]){
      piece(x,.57,z,.16,1.22,.16,0x293344);
      piece(x,1.2,z,.19,.13,.19,0xffdf9e);
    }
    for(const [,x,z] of zones)piece(x+side*4.8,3.1,z-(z===20?6:9)-.2,.14,6.3,.14,0x252f48);
  }
  const promenade=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),parts.length);
  parts.forEach(([x,y,z,w,h,d,color],i)=>{
    stamp.rotation.set(0,0,0);stamp.position.set(x,y,z);stamp.scale.set(w,h,d);stamp.updateMatrix();
    promenade.setMatrixAt(i,stamp.matrix);promenade.setColorAt(i,new T.Color(color));
  });
  scene.add(promenade);
  // Baked soft contact shadows plus arched palm fronds with individual leaflet cuts.
  const shade=document.createElement('canvas');shade.width=shade.height=128;
  const sc=shade.getContext('2d'),fade=sc.createRadialGradient(64,64,0,64,64,64);
  fade.addColorStop(0,'#101528aa');fade.addColorStop(1,'#10152800');sc.fillStyle=fade;sc.fillRect(0,0,128,128);
  const shadows=new T.InstancedMesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:new T.CanvasTexture(shade),transparent:true,depthWrite:false}),12+stops.length);
  let shadowIndex=0;
  function shadow(x,z,w,d){
    stamp.rotation.set(-Math.PI/2,0,0);stamp.scale.set(w,d,1);stamp.position.set(x,.029,z);stamp.updateMatrix();
    shadows.setMatrixAt(shadowIndex++,stamp.matrix);
  }
  stops.forEach(c=>shadow(c.x,c.z,7,4));scene.add(shadows);
  const vertices=[];
  for(let j=0;j<14;j++){
    const t=j/14,z=t*3.8,y=2.8*t-4*t*t,w=.14+.52*Math.sin(Math.PI*t);
    for(const side of [-1,1])vertices.push(0,y,z,side*w,y-.22,z+.38,0,2.8*(t+.08)-4*(t+.08)**2,z+.31);
  }
  const blade=new T.BufferGeometry();blade.setAttribute('position',new T.Float32BufferAttribute(vertices,3));blade.computeVertexNormals();
  const leaves=new T.InstancedMesh(blade,new T.MeshLambertMaterial({side:T.DoubleSide}),12*(low?6:10));
  let leafIndex=0;
  for(const x of [-34,-15,15,34]) for(const z of [-17,11,25]){
    const h=5+Math.abs(x+z)%4;
    shape(new T.CylinderGeometry(.16,.36,h,9),0x906044,x,h/2,z,true);
    shadow(x-.8,z+.4,6,4);
    for(let i=0;i<(low?6:10);i++){
      stamp.position.set(x,h,z);stamp.rotation.set(i%2?.13:-.31,i*2.4+x,0,'YXZ');stamp.scale.setScalar(.81+i%3*.1);stamp.updateMatrix();
      leaves.setMatrixAt(leafIndex,stamp.matrix);leaves.setColorAt(leafIndex++,new T.Color([0x1e8058,0x49954a,0x146951][i%3]));
    }
  }
  scene.add(leaves);
  const hud=document.createElement('div');hud.className='islandHud';
  hud.innerHTML='<canvas width="180" height="120" aria-label="Map"></canvas><b></b><button class="btn sm" hidden></button><div class="stick">✥</div>';
  floor.append(hud);
  const map=hud.querySelector('canvas').getContext('2d'), title=hud.querySelector('b'), action=hud.querySelector('button'), stick=hud.querySelector('.stick');
  let yaw=0,dragX=0,dx=0,dz=0,lastMap=-Infinity,near=null;
  floor.addEventListener('contextmenu',e=>e.preventDefault());
  canvas.style.touchAction='none';
  canvas.onpointerdown=e=>{dragX=e.clientX;canvas.setPointerCapture(e.pointerId);};
  canvas.onpointermove=e=>{if(canvas.hasPointerCapture(e.pointerId)){yaw-=(e.clientX-dragX)*.008;dragX=e.clientX;}};
  stick.onpointerdown=e=>{stick.setPointerCapture(e.pointerId);stick.onpointermove(e);};
  stick.onpointermove=e=>{
    if(!stick.hasPointerCapture(e.pointerId))return;
    const r=stick.getBoundingClientRect();dx=(e.clientX-r.left-r.width/2)/28;dz=(e.clientY-r.top-r.height/2)/28;
  };
  stick.onlostpointercapture=()=>{dx=dz=0;};
  window.addEventListener('blur',()=>{keys={};dx=dz=0;});
  action.onclick=()=>near?.play();
  function update(now,speed){
    if(!low&&!reducedMotion.matches)swell.offset.y=now*.000018%1;
    const pos=player.group.position;
    const pressed=(...codes)=>codes.some(k=>keys[k])?1:0;
    yaw+=(pressed('j')-pressed('l'))*speed*.22;
    const cos=Math.cos(yaw),sin=Math.sin(yaw);
    const u=dx+pressed('d','arrowright')-pressed('a','arrowleft');
    const v=dz+pressed('s','arrowdown')-pressed('w','arrowup');
    const step=speed*(keys.shift?1.7:1)/Math.max(1,Math.hypot(u,v));
    const vx=u*cos+v*sin,vz=v*cos-u*sin;
    const free=(x,z)=>!stops.some(c=>Math.abs(c.x-x)<2.45 && z>c.z-1.6 && z<c.z+1.3);
    const x=T.MathUtils.clamp(pos.x+vx*step,-35,35),z=T.MathUtils.clamp(pos.z+vz*step,-19,27);
    if(free(x,pos.z))pos.x=x;
    if(free(pos.x,z))pos.z=z;
    const moving=Math.hypot(u,v)>.01;
    if(moving && !player.acting)player.group.rotation.y=Math.atan2(vx,vz);
    camera.position.set(pos.x+sin*11,6.7,pos.z+cos*11);
    camera.lookAt(pos.x-sin*3,2.55,pos.z-cos*3);camera.updateMatrixWorld();
    near=null;
    for(const c of stops){
      const rx=c.x-pos.x,rz=c.z-pos.z,depth=rx*sin+rz*cos;
      c.group.visible=(!low || rx*rx+rz*rz<625) && !(depth>0 && depth<13 && Math.abs(rx*cos-rz*sin)<2.7);
      if(Math.abs(rx)<2.3 && rz<0 && rz>=-5.6)near=c;
    }
    if(now-lastMap>100){
      lastMap=now;action.hidden=!near;
      if(near)action.textContent='E · '+near.title;
      const zone=zones[pos.x<-13?1:pos.x>13?2:pos.z>10?3:0];
      title.textContent=zone[0];title.style.color=zone[3];
      map.clearRect(0,0,180,120);map.fillStyle='#ffffff22';map.fillRect(0,42,180,16);map.fillRect(74,0,32,120);
      for(const c of stops){map.fillStyle=c.tone;map.fillRect(86+c.x*2.5,47+c.z*2.5,8,6);}
      map.fillStyle='#68ff99';
      for(const avatar of Object.values(otherPlayers)){
        const p=avatar.group.position;
        map.beginPath();map.arc(90+p.x*2.5,50+p.z*2.5,4,0,Math.PI*2);map.fill();
      }
      map.save();map.translate(90+pos.x*2.5,50+pos.z*2.5);map.rotate(-yaw);map.fillStyle='white';map.beginPath();map.moveTo(0,-8);map.lineTo(-5,5);map.lineTo(5,5);map.fill();map.restore();
    }
    return moving;
  }
  function meet(x,z){
    for(const angle of [0,Math.PI/2,-Math.PI/2,Math.PI]){
      const px=x+Math.sin(angle)*3,pz=z+Math.cos(angle)*3;
      if(Math.abs(px)>35 || pz< -19 || pz>27 || stops.some(c=>Math.abs(c.x-px)<2.5 && Math.abs(c.z-pz)<1.7))continue;
      yaw=angle;player.group.position.set(px,0,pz);player.group.rotation.y=angle+Math.PI;return;
    }
    showToast('Ask your friend to move into an open area.');
  }
  return {stops,update,theme,meet,interact:()=>near?near.play():showToast('Move closer to a machine')};
}
