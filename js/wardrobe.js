// Stable item indexes are shared by local saves and arcade presence.
const gear = {
  Boots: [['Carbon','#202338',0],['Polar','#efffff',0],['Volt','#bdff10',450],['Hot pink','#ff2391',600],['24K','#ffbb26',1400]],
  Socks: [['White','#f4f7ff',0],['Midnight','#16204a',0],['Ocean','#26cbff',200],['Candy','#fa4678',300],['Lime','#63ffb2',350]],
  Hair: [['Classic','#291d20',0],['Copper curls','#a64d22',0],['Blonde spikes','#ffda68',400],['Ice fade','#cdefff',650],['Violet hawk','#a044ff',900]],
  Hats: [['None','#595871',0],['Street cap','#fc3656',500],['Frost beanie','#32cdff',700],['Top hat','#251e52',1100],['Royal crown','#ffcb28',2200],['Horns','#ff3355',1300],['Halo','#ffe876',2000]],
  Glasses: [['None','#595871',0],['Shades','#13142a',350],['Cyber visor','#00edff',750],['Sunset visor','#ff509a',850]],
  Back: [['None','#111',0],['Wings','#cdefff',2000],['Backpack','#ec6741',600]],
  Effect: [['None','#111',0],['Aura','#44ffef',1250],['Star trail','#fcdb48',1500],['Boot sparks','#ff7fff',850]],
  Skin: [['Peach','#ffcc99',0],['Bronze','#b56f43',0],['Umber','#6d402d',0]],
  Face: [['Smile','#fff',0],['Grin','#fff',0],['Surprise','#ffabcd',0]],
  Tag: [['Classic','#fff',0],['Spectrum','#ef85ff',700]]
};
gear.Trail=[['None','#111',0]];
const lightGear={
  lightBoots:['Boots','Lightning boots','#101cf2'],lightSocks:['Socks','Neon socks','#14132a'],
  lightHair:['Hair','Golden streaks','#352321'],lightHat:['Hats','Wave bucket hat','#101cf2'],
  lightGlasses:['Glasses','Amber shades','#ff8c19'],lightWings:['Back','Storm wings','#ffcb42'],
  lightAura:['Effect','Electric aura','#65edff'],lightTrail:['Trail','Comet trail','#ffcf47']
};
for(const [key,[slot,name,color]] of Object.entries(lightGear))gear[slot].push(['LIGHT · '+name,color,null,key]);
gear.Boots.push(['Collector gold','#edc268',null],['Royal sparks','#e5a62e',null,'owner']);
gear.Hats.push(['Floating crown','#fac338',null,'owner'],['Master halo','#51ffe0',null]);
gear.Back.push(['Galaxy wings','#af74fc',null,'owner'],['Master wings','#51ffe0',null]);
gear.Effect.push(['Royal lightning','#b151ff',null,'owner']);
const popsicleIndex=gear.Boots.push(['Popsicle','#ff84ae',950])-1;
gear.Guards=[['None','#111',0]];
const spyzoGear={
  spyzoBoots:['Boots','Carbon boots'],spyzoCap:['Hats','Carbon cap'],
  spyzoSocks:['Socks','Wing socks'],spyzoGuards:['Guards','Shin guards']
};
for(const [key,[slot,name]] of Object.entries(spyzoGear))gear[slot].push(['SPYZO · '+name,'#131c29',null,key]);
const spyzoIndex=gear.Boots.length-1;
const jackpotGear={jackpotHat:['Hats','Lucky straw hat','#ffd159'],jackpotBoots:['Boots','Royal flush boots','#a80d18']};
for(const [key,[slot,name,color]] of Object.entries(jackpotGear))gear[slot].push(['JACKPOT · '+name,color,null,key]);

// Append only: saved outfits use numeric indices.
const eclipse={};
for(const [slot,name,color] of [
  ['Hats','Solar diadem','#ffe197'],['Back','Eclipse blades','#42edff'],
  ['Boots','Starforged','#191432'],['Effect','Twin orbits','#62faff']
]) eclipse[slot]=gear[slot].push(['OWNER · '+name,color,null,'owner'])-1;

// Continuous woven fabric and embroidered lettering around a curved band.
function jackpotFabric(ribbon){
  const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=128;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle=ribbon?'#af091e':'#e6ae43';ctx.fillRect(0,0,1024,128);
  for(let y=0;y<128;y+=8)for(let x=-16;x<1024;x+=16){
    ctx.strokeStyle=ribbon?'#ff848438':(x+y)%16?'#aa6618':'#ffed91';
    ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x+14,y+7);ctx.stroke();
  }
  if(ribbon){
    ctx.fillStyle='#ffdf66';ctx.fillRect(0,3,1024,6);ctx.fillRect(0,119,1024,6);
    ctx.font='italic 1000 78px Arial';ctx.textAlign='center';ctx.lineWidth=9;ctx.strokeStyle='#500813';
    for(const x of [0,512,1024]){ctx.strokeText('JACKPOT',x,92,246);ctx.fillText('JACKPOT',x,92,246);}
    for(const x of [167,345,679,857])ctx.fillText('★',x,91,55);
  }
  return new THREE.CanvasTexture(canvas);
}
function spyzoPrint(wing=false){
  const c=document.createElement('canvas');c.width=256;c.height=wing?256:80;
  const ctx=c.getContext('2d');
  if(wing){
    const gradient=ctx.createLinearGradient(0,0,0,175);
    gradient.addColorStop(0,'#e6ff49');gradient.addColorStop(1,'#308aca');
    ctx.fillStyle=gradient;
    for(let j=0;j<5;j++){
      ctx.beginPath();ctx.moveTo(15+j*19,6+j*32);
      ctx.lineTo(184,76+j*20);ctx.lineTo(224,185);ctx.lineTo(163,94+j*18);ctx.fill();
    }
  }
  ctx.font='italic 1000 65px Arial';ctx.textAlign='center';
  ctx.fillStyle='#d3fc59';ctx.fillText('SPYZO',128,c.height-13);
  ctx.fillStyle='#fff';ctx.fillText('SPYZO',128,c.height-17);
  return new THREE.CanvasTexture(c);
}
function bootArt(i){
  if(gear.Boots[i]?.[3]==='jackpotBoots')return 'images/jackpot-boots.webp';
  if(i===spyzoIndex)return 'images/spyzo-boots.svg';
  if(gear.Boots[i]?.[3]==='lightBoots')return 'images/light/boots.svg';
  if(i===popsicleIndex)return 'images/light/popsicle.svg';
}
function verifiedLook(look,uid){
  const result={...look};
  for(const slot of Object.keys(gear)){
    const key=gear[slot][result[slot]]?.[3];
    if(key && (key==='owner'?uid!==giftAdminUid:customOwners[uid]?.[key]!==true))result[slot]=0;
  }
  return result;
}
const wardrobe=S.wardrobe ??= {owned:[],look:{}};
function dressAvatar(a,look={}) {
  const ids=Object.keys(gear).map(k=>Number.isInteger(look[k]) && gear[k][look[k]] ? look[k] : 0);
  const detail = legends.quality !== 'Low' && ['floor','fitting','fittingPreview'].includes(a.label.parentElement?.id);
  const key=ids.join(':')+detail;
  if(a.outfit===key) return;
  a.outfit=key;
  for(const m of a.accessories || []){
    m.parent.remove(m); if(m.isInstancedMesh)m.dispose?.(); m.geometry.dispose(); m.material.map?.dispose(); m.material.dispose();
  }
  a.accessories=[];
  const [boots,socks,hair,hat,glasses]=ids;
  const [bootColor,sockColor,hairColor,hatColor,lens]=Object.values(gear).map((items,i)=>items[ids[i]][1]);
  function add(parent,shape,color,x,y,z){
    const mesh=new THREE.Mesh(shape,new THREE.MeshLambertMaterial({color}));
    mesh.position.set(x,y,z);parent.add(mesh);a.accessories.push(mesh);return mesh;
  }
  function block(parent,color,x,y,z,w,h,d){return add(parent,new THREE.BoxGeometry(w,h,d),color,x,y,z);}
  const dark='#111633',white='#ffffff';
  a.shoeL.material.color.set(bootColor);
  a.legL.material.color.set(a.fabric===kits[15][1]?'#101cf2':dark);
  function print(parent,x,y,z,w,h,wing=false){
    const panel=add(parent,new THREE.PlaneGeometry(w,h),white,x,y,z);
    panel.material.map=spyzoPrint(wing);panel.material.alphaTest=.3;
    return panel;
  }
  const wingSocks=gear.Socks[socks][3]==='spyzoSocks';
  for(const leg of [a.legL,a.legR]){
    block(leg,sockColor,0,-.04,0,.414,.39,.414);
    block(leg,wingSocks?'#c6ef52':socks===1?white:dark,0,.09,0,.42,.045,.42);
    if(wingSocks){
      const side=leg===a.legL?-1:1;
      const logo=print(leg,side*.212,-.06,0,.29,.29,true);
      logo.rotation.y=side*Math.PI/2;
      block(leg,'#235683',0,-.2,0,.42,.06,.42);
    }
    if(look.Guards===1){
      block(leg,'#0c1321',0,-.045,.224,.33,.36,.042);
      print(leg,0,-.045,.248,.31,.34,true);
    }
  }
  const jackpotBoots=gear.Boots[boots][3]==='jackpotBoots';
  const trim=jackpotBoots?'#ffcc37':boots===spyzoIndex?'#cafd45':boots===1?dark:boots===popsicleIndex?'#82eaff':white;
  for(const shoe of [a.shoeL,a.shoeR]){
    // Rounded toe and outsole; keep small details in one instanced mesh per boot.
    const toe=add(shoe,new THREE.SphereGeometry(1,detail?14:8,6),jackpotBoots?'#191118':bootColor,0,-.003,.256);
    toe.scale.set(.205,.104,.15);
    const sole=add(shoe,new THREE.CylinderGeometry(1,1,1,16),trim,0,-.074,.048);
    sole.scale.set(.224,.042,.366);
    if(!detail){block(shoe,trim,0,.105,.15,.24,.018,.065);continue;}
    const marks=new THREE.InstancedMesh(new THREE.BoxGeometry(),new THREE.MeshLambertMaterial({color:trim}),12);
    const stamp=new THREE.Object3D();let n=0;
    for(const side of [-1,1]){
      for(const z of [.055,.14,.225]){
        stamp.position.set(.052*side,.108,z);stamp.rotation.y=side*.36;stamp.scale.set(.146,.021,.028);
        stamp.updateMatrix();marks.setMatrixAt(n++,stamp.matrix);
      }
      for(const z of [-.17,.07,.285]){
        stamp.position.set(side*.116,-.101,z);stamp.rotation.y=0;stamp.scale.set(.066,.056,.066);
        stamp.updateMatrix();marks.setMatrixAt(n++,stamp.matrix);
      }
    }
    shoe.add(marks);a.accessories.push(marks);
  }
  a.hair.material.color.set(hairColor);
  a.hair.scale.y=hair===3 ? .55 : 1;
  const root=a.group;
  for(const side of [-1,1]){
    if(detail && !glasses){
      block(root,white,side*.175,2.435,.402,.13,.136,.018);
      block(root,'#264265',side*.168,2.435,.415,.09,.113,.016);
      block(root,dark,side*.168,2.445,.425,.065,.084,.012);
      block(root,'#d8876f',side*.235,2.32,.402,.097,.021,.01);
      if(!ids[8])block(root,'#a65242',side*.095,2.23,.405,.057,.03,.018).rotation.z=side*.65;
    }else block(root,dark,side*.175,2.45,.403,.065,.094,.02);
    if(detail){
      block(root,gear.Skin[ids[7]][1],side*.415,2.34,0,.1,.19,.15);
      block(root,hairColor,side*.18,2.565,.409,.16,.033,.024).rotation.z=side*.12;
      if(!glasses) block(root,white,side*.175-.012,2.47,.436,.027,.03,.012);
      const arm=side<0?a.armL:a.armR;
      block(arm,side<0?white:dark,0,-.29,0,.324,.125,.324);
      block(root,hairColor,side*.29,2.665,.392,.175,.14,.08).rotation.z=side*.19;
    }
    if(hair===1 || hair===3) block(root,hairColor,side*.4,2.66,0,.09,.3,.76);
  }
  block(root,'#a65242',0,2.21,.405,.17,.033,.02);
  if(!hat || hat===4){
    if(hair===1) for(let j=-1;j<=1;j++) for(const z of [-.27,.27]) add(root,new THREE.IcosahedronGeometry(.245,0),hairColor,j*.29,2.9,z);
    if(hair===2) for(let j=-2;j<=2;j++) add(root,new THREE.ConeGeometry(.175,.43,5),hairColor,j*.16,3,.14).rotation.z=-.32;
    if(hair===4) block(root,hairColor,0,3,0,.25,.42,.89);
  }
  if(gear.Hats[hat][3]==='jackpotHat'){
    const crown=add(root,new THREE.CylinderGeometry(.44,.65,.53,32),white,0,3.09,0);
    crown.material.map=jackpotFabric(false);
    const brim=add(root,new THREE.CylinderGeometry(.92,.94,.065,36),white,0,2.84,0);
    brim.material.map=jackpotFabric(false);
    add(root,new THREE.TorusGeometry(.93,.023,6,36),'#ffd55d',0,2.84,0).rotation.x=Math.PI/2;
    const band=add(root,new THREE.CylinderGeometry(.558,.653,.23,40,1,true,-Math.PI),white,0,2.986,0);
    band.material.map=jackpotFabric(true);
    const star=new THREE.Shape();
    for(let i=0;i<10;i++){
      const angle=i*Math.PI/5,r=i%2?.052:.119;
      star[i?'lineTo':'moveTo'](Math.sin(angle)*r,Math.cos(angle)*r);
    }
    const pin=add(root,new THREE.ExtrudeGeometry(star,{depth:.025,bevelThickness:.009,bevelSize:.009,bevelSegments:1}),'#ffdf56',0,3.22,.525);
    pin.rotation.x=-.37;
    pin.material.emissive.setHex(0x562300);
  }else if(gear.Hats[hat][3]==='spyzoCap'){
    block(root,hatColor,0,2.97,0,.96,.26,.96);
    const dome=add(root,new THREE.SphereGeometry(.54,16,8),hatColor,0,3.02,0);
    dome.scale.y=.52;
    block(root,'#244965',0,2.839,.55,.96,.072,.63);
    block(root,hatColor,0,2.86,.55,.96,.055,.63);
    block(root,'#d3fa55',0,2.863,.868,.87,.019,.009);
    print(root,0,3.02,.545,.78,.22);
    add(root,new THREE.SphereGeometry(.056,8,6),hatColor,0,3.31,0);
  }else if(hat===1){
    block(root,hatColor,0,2.99,0,.94,.32,.92);
    block(root,hatColor,0,2.86,.51,.94,.08,.56);
    block(root,white,0,3,.468,.16,.16,.02);
  } else if(hat===2){
    add(root,new THREE.SphereGeometry(.54,12,8),hatColor,0,2.88,0);
    block(root,white,0,2.88,0,.97,.14,.97);
    add(root,new THREE.IcosahedronGeometry(.14,1),white,0,3.45,0);
  } else if(hat===3){
    add(root,new THREE.CylinderGeometry(.48,.47,.68,12),hatColor,0,3.23,0);
    add(root,new THREE.CylinderGeometry(.72,.72,.08,16),dark,0,2.94,0);
    add(root,new THREE.CylinderGeometry(.49,.49,.12,12),'#ffcb28',0,3.06,0);
  } else if(hat===4){
    add(root,new THREE.CylinderGeometry(.58,.54,.21,10),hatColor,0,3.03,0);
    for(let j=0;j<7;j++) add(root,new THREE.ConeGeometry(.19,.35,4),hatColor,Math.sin(j*6.283/7)*.49,3.28,Math.cos(j*6.283/7)*.49);
    block(root,'#e30951',0,3.07,.57,.15,.15,.08).rotation.z=.78;
  }
  const [back,effect,skin,face,tag]=ids.slice(5);
  a.armL.material.color.set(gear.Skin[skin][1]);
  a.label.classList.toggle('spectrum',!!tag);
  if(face) block(root,face===1?white:dark,0,2.21,.43,face===1 ? .26 : .14,.13,.04);
  if(back===1) for(const side of [-1,1]) for(let j=0;j<3;j++)block(root,'#bef5ff',side*(1+j*.13),1.45+j*.28,-.37,1.45,.23,.2).rotation.z=side*.48;
  if(back===2)block(root,'#ec6741',0,1.45,-.49,1,.98,.4);
  if(hat===5)for(const side of [-1,1])add(root,new THREE.ConeGeometry(.18,.74,6),hatColor,side*.4,3.14,0).rotation.z=-side*.38;
  if(hat===6)add(root,new THREE.TorusGeometry(.52,.055,6,20),hatColor,0,3.34,0).rotation.x=Math.PI/2;
  const gold='#ffd34b';
  const custom=slot=>gear[slot][ids[Object.keys(gear).indexOf(slot)]]?.[3]?.startsWith('light');
  if(custom('Hats')){
    const band=add(root,new THREE.CylinderGeometry(.505,.59,.43,32,1,true,-Math.PI),white,0,3.04,0);
    band.material.map=bucketFabric(false);
    add(root,new THREE.CylinderGeometry(.51,.51,.055,32),'#ef123e',0,3.27,0);
    const brim=add(root,new THREE.CylinderGeometry(.59,.78,.18,32,1,true),white,0,2.74,0);
    brim.material.map=bucketFabric(true);brim.material.side=THREE.DoubleSide;
  }
  if(custom('Hair'))for(let j=-2;j<=2;j++)block(root,j===1?gold:hairColor,j*.155,2.705,.4,.16,.23,.12).rotation.z=-.32;
  for(const side of [-1,1]){
    const neon=side<0?'#44eeff':'#ff509b';
    if(custom('Socks'))block(side<0?a.legL:a.legR,neon,0,.01,0,.43,.056,.43);
    const art=bootArt(boots);
    if(art){
      const shoe=side<0?a.shoeL:a.shoeR;
      const pop=boots===popsicleIndex;
      block(shoe,boots===spyzoIndex?'#233e57':pop?'#5434ff':'#ff1726',0,.05,.004,.405,.091,.604);
      const panel=add(shoe,new THREE.PlaneGeometry(.69,.263),white,side*.214,.023,.034);
      panel.rotation.y=side*Math.PI/2;
      const map=new THREE.TextureLoader().load(art);
      if(side===(jackpotBoots?-1:1)){map.repeat.x=-1;map.offset.x=1;}
      panel.material.map=map;
      panel.material.alphaTest=.4;
      panel.material.side=THREE.DoubleSide;
    }
    if(custom('Back'))for(let j=0;j<3;j++){
      const x=side*(1.3-j*.13),y=1.96-j*.36;
      block(root,'#181630',x,y,-.48,1.83,.27,.13).rotation.z=side*.62;
      block(root,j===1?neon:gold,x,y,-.48,1.86,.08,.16).rotation.z=side*.62;
    }
  }
  a.crown=[];
  a.blades=[];
  const glow=mesh=>{mesh.material.emissive.copy(mesh.material.color).multiplyScalar(.68);return mesh;};
  if(hat===eclipse.Hats){
    const start=a.accessories.length;
    add(root,new THREE.CylinderGeometry(.55,.49,.16,12),'#151027',0,3.28,0);
    glow(add(root,new THREE.TorusGeometry(.55,.026,6,32),gold,0,3.36,0)).rotation.x=Math.PI/2;
    for(let i=0;i<8;i++){
      const theta=i*Math.PI/4;
      const gem=glow(add(root,new THREE.OctahedronGeometry(.125),i%2?gold:'#4dfaff',.53*Math.sin(theta),3.42,.53*Math.cos(theta)));
      gem.scale.y=i%2?1.45:2.35;
    }
    a.crown=a.accessories.slice(start).map(mesh=>[mesh,mesh.position.y]);
  }
  if(back===eclipse.Back){
    for(const [radius,color] of [[.87,gold],[.98,'#8844ff']])
      glow(add(root,new THREE.TorusGeometry(radius,.027,6,48),color,0,2.16,-.7));
    for(const side of [-1,1])for(let i=0;i<4;i++){
      const angle=side*(1.02+i*.39);
      const blade=add(root,new THREE.OctahedronGeometry(1),'#23194d',side*(1.54-i*.09),2.56-i*.5,-.63);
      blade.scale.set(.225,1.32-i*.13,.12);blade.rotation.z=-angle;
      const vein=glow(add(blade,new THREE.OctahedronGeometry(1),i%2?gold:'#46eeff',0,0,0));
      vein.scale.set(.35,1.04,1.14);
      a.blades.push([blade,side,blade.position.x]);
    }
  }
  if(boots===eclipse.Boots)for(const shoe of [a.shoeL,a.shoeR]){
    glow(block(shoe,'#42edff',0,-.05,.04,.43,.035,.68));
    for(const side of [-1,1])for(let i=0;i<3;i++){
      const fin=glow(add(shoe,new THREE.OctahedronGeometry(.075),i===1?'#47ffff':gold,side*.21,.08+i*.05,-.08-i*.076));
      fin.scale.z=2.25;fin.rotation.x=.5;
    }
  }
  if(hat===8){
    const start=a.accessories.length;
    add(root,new THREE.CylinderGeometry(.48,.45,.19,10),dark,0,3.44,0);
    add(root,new THREE.CylinderGeometry(.49,.49,.06,10),gold,0,3.36,0);
    for(let j=0;j<6;j++)add(root,new THREE.ConeGeometry(.16,.31,4),gold,.39*Math.sin(j*Math.PI/3),3.63,.39*Math.cos(j*Math.PI/3));
    a.crown=a.accessories.slice(start).map(mesh=>[mesh,mesh.position.y]);
  }
  if(hat===9)add(root,new THREE.TorusGeometry(.55,.065,6,24),hatColor,0,3.35,0).rotation.x=Math.PI/2;
  if(back===4||back===5)for(const side of [-1,1])for(let j=0;j<5;j++){
    const wing=block(root,[gear.Back[back][1],gold,'#614bf7'][j%3],side*(1.48-j*.14),2.34-j*.32,-.5,2.4-j*.18,.21,.16);
    wing.rotation.z=side*(.75-j*.09);
  }
  a.royalBoots=boots===7;
  a.lightTrail=!!custom('Trail');
  a.effect=effect;
  if(effect || a.lightTrail || a.royalBoots){
    const geo=new THREE.BufferGeometry();
    geo.setAttribute('position',new THREE.BufferAttribute(new Float32Array(((a.lightTrail||a.royalBoots)?48:24)*3),3));
    const colors=[];
    for(let j=0;j<geo.attributes.position.count;j++)colors.push(...new THREE.Color(effect===eclipse.Effect && j>=12 && j<24?gold:j>=24?(a.royalBoots||j%2?gold:'#ff52af'):gear.Effect[effect][1]).toArray());
    geo.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
    const dust=new THREE.Points(geo,new THREE.PointsMaterial({size:.11,vertexColors:true}));
    dust.frustumCulled=false; root.add(dust);a.accessories.push(dust);a.dust=dust;animateDust(a,0);
  }
  if(glasses){
    block(root,dark,0,2.46,.43,.9,.07,.09);
    if(glasses===1 || custom('Glasses')) for(const side of [-1,1]) block(root,lens,side*.207,2.44,.46,.34,.2,.08);
    else block(root,lens,0,2.46,.46,.86,.17,.09);
    block(root,white,-.22,2.49,.512,.14,.025,.015);
  }
}

const locker=document.getElementById('wardrobe');
const gearTabs=document.getElementById('gearTabs');
const rack=document.getElementById('gearRack');
const buyGear=document.getElementById('buyGear');
let category='Boots', selectedGear=0, mannequin, fittingScene, fittingCamera, fittingRenderer;
function renderFitting(){
  if(!mannequin) return;
  dressAvatar(mannequin,{...verifiedLook(wardrobe.look,currentUser?.uid),[category]:selectedGear});
  fittingRenderer.render(fittingScene,fittingCamera);
}
function ownsGear(slot,i){
  const [,,price,key]=gear[slot][i];
  if(key==='owner')return currentUser?.uid===giftAdminUid;
  if(price===null&&!key)return wardrobe.owned.includes(slot+i);
  return key?customOwners[currentUser?.uid]?.[key]===true:!price || wardrobe.owned.includes(slot+i);
}
function selectGear(i){
  selectedGear=i;
  const [name,,price]=gear[category][i];
  const owned=ownsGear(category,i);
  const active=(verifiedLook(wardrobe.look,currentUser?.uid)[category]||0)===i;
  document.getElementById('gearPrice').textContent=`${name} · Balance: ${S.coins.toLocaleString('en-US')}`;
  buyGear.disabled=active || (!owned && (price===null || price>S.coins));
  buyGear.textContent=active?'Equipped':owned?'Equip':price===null?'Creator gift only':price>S.coins?`Need ${price-S.coins} coins`:`Buy & equip · ${price}`;
  Array.from(rack.children).forEach((btn,j)=>btn.setAttribute('aria-pressed',i===j));
  renderFitting();
}
function showGear(k){
  category=k;
  for(const b of gearTabs.children)b.setAttribute('aria-pressed',b.textContent===k);
  rack.replaceChildren();
  gear[k].forEach(([name,color,price],i)=>{
    const b=document.createElement('button');b.className='btn ghost';
    const art=k==='Boots' && bootArt(i);
    b.innerHTML=`${art?`<img alt="" style="width:80px;max-width:100%" src="${art}">`:`<i style="background:${color}"></i>`}${name}<small>${ownsGear(k,i)?'Owned':price===null?'Gift only':price+' coins'}</small>`;
    b.onclick=()=>selectGear(i);rack.append(b);
  });
  selectGear(verifiedLook(wardrobe.look,currentUser?.uid)[k]||0);
}
for(const k of Object.keys(gear)){
  const btn=document.createElement('button');btn.className='btn ghost';btn.textContent=k;btn.onclick=()=>showGear(k);gearTabs.append(btn);
}
buyGear.onclick=()=>{
  const key=category+selectedGear;
  const [name,,price]=gear[category][selectedGear];
  if(price===null && !ownsGear(category,selectedGear))return;
  if(price && !wardrobe.owned.includes(key)){
    if(S.coins<price || !confirm(`Buy ${name} for ${price} coins?`))return;
    S.coins-=price;wardrobe.owned.push(key);
  }
  wardrobe.look[category]=selectedGear;
  if(player) dressAvatar(player,verifiedLook(wardrobe.look,currentUser?.uid));
  save();renderCoins();showGear(category);
};
document.getElementById('openWardrobe').onclick=async()=>{
  document.getElementById('eclipseSuit').hidden=currentUser?.uid!==giftAdminUid;
  document.getElementById('ownerSuit').hidden=currentUser?.uid!==giftAdminUid;
  locker.showModal();showGear(category);
  const stage=document.getElementById('fitting');
  try {
    await loadThree();
    if(!fittingRenderer){
      fittingRenderer=new THREE.WebGLRenderer({alpha:true,antialias:true});
      fittingRenderer.setSize(360,400,false);
      fittingScene=new THREE.Scene();
      fittingCamera=new THREE.OrthographicCamera(-1.8,1.8,2,-2,.1,20);
      fittingCamera.position.set(0,2.4,7);fittingCamera.lookAt(0,1.8,0);
      const mount=document.createElement('div');mount.id='fittingPreview';
      mannequin=createAvatar(equippedColor(),'',mount);
      mannequin.group.rotation.y=-.32;
      const light=new THREE.DirectionalLight(0xffffff,.65);light.position.set(4,6,6);
      fittingScene.add(mannequin.group,light,new THREE.AmbientLight(0xffffff,.92));
      stage.replaceChildren(fittingRenderer.domElement);
      fittingRenderer.domElement.onpointerdown=e=>{
        const x=e.clientX, angle=mannequin.group.rotation.y;
        e.target.setPointerCapture(e.pointerId);
        e.target.onpointermove=evt=>{mannequin.group.rotation.y=angle+(evt.clientX-x)*.025;renderFitting();};
        e.target.onlostpointercapture=()=>{e.target.onpointermove=null;};
      };
    }
    wearJersey(mannequin,equippedColor());renderFitting();
  } catch {stage.textContent='3D preview unavailable';}
};

function animateDust(a,time){
  for(const [blade,side,x] of a.blades||[]){
    blade.rotation.y=side*.28*Math.sin(time/430);
    blade.position.x=x+side*.11*Math.cos(time/430);
  }
  for(const [mesh,base] of a.crown||[])mesh.position.y=base+.09*Math.sin(time/360);
  if(!a.effect && !a.lightTrail && !a.royalBoots)return;
  const pos=a.dust.geometry.attributes.position;
  const t=time/800;
  a.trail ??= [];
  a.trail.unshift(a.group.position.clone());a.trail.length=Math.min(24,a.trail.length);
  for(let i=0;i<24;i++){
    const v=(i/24+t)%1,angle=i*2.4+t;
    const old=a.trail[i]||a.group.position;
    if(a.royalBoots){
      pos.setXYZ(i+24,(i%2?.32:-.32)+.24*Math.sin(angle),.1+.42*v,.28*Math.cos(angle));
      if(!a.effect)pos.setXYZ(i,0,-10,0);
    }else if(a.lightTrail){
      const dx=old.x-a.group.position.x,dz=old.z-a.group.position.z,rot=a.group.rotation.y;
      pos.setXYZ(i+24,dx*Math.cos(rot)-dz*Math.sin(rot)+.24*Math.sin(angle),.14+.4*v,dx*Math.sin(rot)+dz*Math.cos(rot));
      if(!a.effect)pos.setXYZ(i,0,-10,0);
    }
    if(a.effect===eclipse.Effect){
      const phase=i*Math.PI/6+t*(i<12?1:-1);
      pos.setXYZ(i,1.26*Math.cos(phase),1.45+(i<12?1:-1)*Math.sin(phase),1.26*Math.sin(phase));
    }
    if(a.effect===4 || a.effect===5){
      const arc=t*2+Math.floor(i/8)*2.094+(i%2)*.19;
      pos.setXYZ(i,Math.sin(arc)*1.18,.15+(i%8)*.4,Math.cos(arc)*1.18);
    }
    if(a.effect===1)pos.setXYZ(i,Math.sin(angle)*1.2,v*3,Math.cos(angle)*1.2);
    if(a.effect===2)pos.setXYZ(i,old.x-a.group.position.x+.3*Math.cos(angle),.2+.25*v,old.z-a.group.position.z+.3*Math.sin(angle));
    if(a.effect===3)pos.setXYZ(i,Math.sin(angle)*.56,.1+v*.45,Math.cos(angle)*.35);
  }
  pos.needsUpdate=true;
}
document.getElementById('equipLight').onclick=()=>{
  const gifts=customOwners[currentUser?.uid];
  let equipped=0;
  for(const [key,[slot]] of Object.entries(lightGear)){
    if(gifts?.[key]!==true)continue;
    wardrobe.look[slot]=gear[slot].findIndex(item=>item[3]===key);
    equipped++;
  }
  if(gifts?.lightFan && availableKits().includes(15)){
    pass.kit=15;
    wearJersey(player,kits[15][1]);wearJersey(mannequin,kits[15][1]);
    equipped++;
  }
  if(player)dressAvatar(player,verifiedLook(wardrobe.look,currentUser?.uid));
  save();showGear(category);
  document.getElementById('gearPrice').textContent=equipped?`LIGHT · ${equipped}/9 equipped`:'No LIGHT gifts yet.';
};
