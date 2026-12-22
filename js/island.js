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
  const starGeo=new T.BufferGeometry(), stars=[];
  for(let i=0;i<1100;i++)stars.push(115*Math.sin(i*2.4),3+(i*47.91)%72,115*Math.cos(i*2.4));
  starGeo.setAttribute('position',new T.Float32BufferAttribute(stars,3));
  const night=new T.Points(starGeo,new T.PointsMaterial({color:0xffffff,size:.35,fog:false}));scene.add(night);
  function theme(i){
    const {colors,sea}=islandServers[i],gradient=brush.createLinearGradient(0,0,0,512);
    [0,.34,.45,.5,1].forEach((at,k)=>gradient.addColorStop(at,colors[k]));
    brush.fillStyle=gradient;brush.fillRect(0,0,16,512);skyTexture.needsUpdate=true;
    scene.fog.color.set(colors[3]);water.material.color.setHex(sea);
    sun.material.color.set(i?'#d0faff':'#ffedb0');sun.scale.setScalar(i ? .52 : 1);night.visible=i!==0;
  }
  theme(activeServer);
  // Batch skyline windows and pier lights instead of adding individual draw calls.
  const towers=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial({color:0x29264e}),48);
  const lamps=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshBasicMaterial(),48*6);
  const stamp=new T.Object3D();
  for(let i=0;i<48;i++){
    const a=i*2.4,h=5+(i*19%16),r=48+i%8;
    stamp.position.set(Math.sin(a)*r,h/2-1,Math.cos(a)*r);stamp.rotation.y=a;
    stamp.scale.set(3,h,3);stamp.updateMatrix();towers.setMatrixAt(i,stamp.matrix);
    for(let k=0;k<6;k++){
      stamp.position.y=h-1-k*h/8;stamp.scale.set(3.04,k ? .1 : .32,3.04);stamp.updateMatrix();
      lamps.setMatrixAt(i*6+k,stamp.matrix);lamps.setColorAt(i*6+k,new T.Color(['#86fff7','#ffd3a6','#f288ff'][i%3]));
    }
  }
  scene.add(towers,lamps);
  const tiles=document.createElement('canvas');tiles.width=tiles.height=128;
  const tc=tiles.getContext('2d');tc.fillStyle='#fff';tc.fillRect(0,0,128,128);
  tc.strokeStyle='#b2bddf';tc.lineWidth=3;tc.strokeRect(0,0,128,128);
  tc.fillStyle='#b2bddf';tc.fillRect(5,5,4,4);tc.fillRect(119,119,4,4);
  const paving=new T.CanvasTexture(tiles);paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(24,16);

  for(let i=0;i<30;i++){
    const theta=i*2.4,r=52+(i%7)*5,h=5+i%9*1.8;
    shape(new T.ConeGeometry(8+i%6,h,6),i%2?0x443480:0x2f5989,Math.sin(theta)*r,h/2-2,Math.cos(theta)*r,true);
  }
  block(0,-.56,4,72,1,48,0x344167).material.map=paving;
  block(0,-.035,4,15,.05,48,0x515786);
  block(0,-.03,0,72,.06,9,0x586395);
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
  for(const x of [-34,-15,15,34]) for(const z of [-17,11,25]){
    const h=5+Math.abs(x+z)%4;
    shape(new T.CylinderGeometry(.18,.43,h,6),0x915071,x,h/2,z,true);
    for(let i=0;i<(low?4:7);i++){
      const a=i*2.4;
      const leaf=shape(new T.OctahedronGeometry(1),i%2?0x13bc9a:0x197980,x+Math.sin(a)*1.25,h+.2,z+Math.cos(a)*1.25,true);
      leaf.scale.set(.76,.34,2.1);leaf.rotation.order='YXZ';leaf.rotation.y=a;leaf.rotation.x=.32;
    }
  }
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
