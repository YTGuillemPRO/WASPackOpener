// Walkout styling belongs to the card, never to the collector's saved outfit.
function cardActor(p) {
  if(p.series){
    const avatar=createAvatar(p.shirt,p.name,document.createDocumentFragment());
    dressAvatar(avatar,p.look);
    wearJersey(avatar,p.shirt,Number(p.id.slice(1)));
    return avatar;
  }
  const light=p.id==='p6', ney=p.id==='p4';
  const shirt=light?'#08d6ed':ney?'#b51031':'#132b41';
  const trim=light?'#ff80d0':'#ffcb50';
  const black='#14121e', gold='#edb54a';
  const a=createAvatar(shirt,p.name,document.createDocumentFragment());
  dressAvatar(a,{Skin:ney?2:0,Socks:light?2:1,Boots:light?1:0});
  if(!ney) a.armL.material.color.set(light?'#ca916f':'#e0a27c');
  const mesh=(parent,geometry,color,x,y,z)=>{
    const part=new THREE.Mesh(geometry,new THREE.MeshLambertMaterial({color}));
    part.position.set(x,y,z);parent.add(part);return part;
  };
  const box=(parent,c,x,y,z,w,h,d)=>mesh(parent,new THREE.BoxGeometry(w,h,d),c,x,y,z);
  const head=a.group;
  a.legL.material.color.set(shirt);
  a.hair.material.color.set(ney?black:'#302329');
  for(const arm of [a.armL,a.armR]){
    box(arm,shirt,0,.27,0,.35,.5,.36);
    box(arm,trim,0,.04,0,.36,.035,.37);
  }
  const fabric=document.createElement('canvas');fabric.width=fabric.height=256;
  const pen=fabric.getContext('2d');
  pen.fillStyle=shirt;pen.fillRect(0,0,256,256);
  if(light){
    for(let i=0;i<3;i++){
      pen.fillStyle=i===1?'#533785':trim;
      pen.beginPath();pen.moveTo(i*24,0);pen.lineTo(i*24+20,0);pen.lineTo(i*24+198,256);pen.lineTo(i*24+178,256);pen.fill();
    }
  } else if(ney){
    pen.fillStyle='#67031d66';
    for(let y=0;y<256;y+=48)for(let x=0;x<256;x+=48){
      pen.beginPath();pen.moveTo(x,y);pen.lineTo(x+48,y+24);pen.lineTo(x,y+48);pen.fill();
    }
  }
  pen.strokeStyle=trim;pen.lineWidth=10;pen.beginPath();pen.moveTo(64,0);pen.lineTo(128,42);pen.lineTo(192,0);pen.stroke();
  pen.fillStyle=trim;pen.font='bold 34px Arial';pen.fillText('★',181,85);pen.fillRect(0,238,256,7);
  a.body.material.color.setHex(0xffffff);a.body.material.map=new THREE.CanvasTexture(fabric);
  if(light){
    a.hair.visible=false;
    const hat=mesh(head,new THREE.CylinderGeometry(.39,.56,.34,20),black,0,2.93,0);
    hat.rotation.z=-.08;
    mesh(hat,new THREE.CylinderGeometry(.7,.71,.048,24),black,0,-.17,0);
    mesh(hat,new THREE.CylinderGeometry(.535,.57,.075,20),gold,0,-.135,0);
    box(hat,gold,0,.018,.494,.46,.05,.045).rotation.z=.55;
    box(head,black,0,2.48,.44,.91,.06,.06);
    for(const s of [-1,1]){
      box(head,black,s*.208,2.46,.46,.39,.26,.08);
      for(let j=0;j<6;j++)box(head,new THREE.Color('#ffbf17').lerp(new THREE.Color('#93171c'),j/5),s*.208,2.37+j*.036,.507,.32,.038,.015);
      box(head,'#633125',s*.082,2.29,.427,.17,.035,.03).rotation.z=-s*.2;
    }
  }else if(ney){
    for(const s of [-1,1]){
      mesh(head,new THREE.SphereGeometry(.17,12,8),black,s*.46,2.44,.05);
      box(head,black,s*.46,2.7,.05,.08,.5,.12);
      box(head,black,s*.203,2.47,.449,.39,.22,.1);
      box(head,'#44455d',s*.203,2.5,.504,.23,.028,.02).rotation.z=.26;
    }
    for(let i=0;i<8;i++)mesh(head,new THREE.IcosahedronGeometry(.16,1),black,(i-3.5)*.115,2.82+.08*Math.sin(i),.36);
    box(head,black,.41,2.32,.35,.04,.04,.53).rotation.x=.42;
    mesh(head,new THREE.SphereGeometry(.085,10,8),black,.38,2.21,.595);
    for(let i=-5;i<=5;i++)mesh(head,new THREE.SphereGeometry(.039,6,5),gold,i*.073,1.75+i*i*.009,.332);
  }else{
    box(head,'#302329',-.16,2.715,.417,.45,.16,.09).rotation.z=.25;
    box(head,'#ffffff',0,2.225,.43,.21,.061,.03);
  }
  return a;
}
let cinemaRenderer;
function walkout(pulls){
  const best=pulls.reduce((a,b)=>a.rating>b.rating?a:b);
  if(best.rating<5500 || reducedMotion.matches || legends.quality==='Low')return;
  const overlay=document.createElement('div');
  overlay.id='walkout';
  overlay.style.setProperty('--light',best.rating>=10000?'#ffd560':best.rating>=7900?'#39e9ff':'#ba80ff');
  overlay.innerHTML=`<small>★ RISING STARS ★</small><h1>0</h1><div class="arrival"><img src="${best.image}" alt=""></div><h2>${best.name}</h2><button class="btn ghost">Skip</button>`;
  document.body.append(overlay);
  const score=overlay.querySelector('h1');
  const start=performance.now();
  let actor,world,camera3;
  function close(){
    if(!overlay.isConnected)return;
    overlay.remove();
    world?.traverse(m=>{m.geometry?.dispose();m.material?.map?.dispose();m.material?.dispose();});
    cinemaRenderer?.renderLists.dispose();
  }
  overlay.querySelector('button').onclick=close;
  loadThree().then(()=>{
    if(!overlay.isConnected)return;
    cinemaRenderer??=new THREE.WebGLRenderer({alpha:true,antialias:true});
    cinemaRenderer.setSize(320,360,false);
    world=new THREE.Scene();camera3=new THREE.PerspectiveCamera(36,320/360,.1,50);camera3.position.set(0,1.6,6.6);
    actor=cardActor(best);
    const key=new THREE.DirectionalLight(0xffffff,1);key.position.set(3,5,5);
    world.add(actor.group,key,new THREE.AmbientLight(0xffffff,.7));
    overlay.querySelector('.arrival').replaceChildren(cinemaRenderer.domElement);
  }).catch(()=>{});
  function frame(now){
    if(!overlay.isConnected)return;
    const t=(now-start)/1000;
    if(t>3.5)return close();
    score.textContent=Math.round(best.rating*Math.min(t/1.8,1)).toLocaleString('en-US')+' OVR';
    if(actor){
      const run=Math.max(0,1-t/2);
      const stride=Math.sin(t*13)*Math.min(1,run*4);
      actor.group.rotation.y=.32*Math.sin(t*2.7);
      actor.group.position.set(0,.12*Math.abs(stride),-8*run);
      actor.armL.rotation.x=actor.legR.rotation.x=stride*.6;
      actor.armR.rotation.x=actor.legL.rotation.x=-stride*.6;
      actor.armR.rotation.z=2.6*Math.min(1,Math.max(0,t-2)*4);
      cinemaRenderer.render(world,camera3);
    }
    if(t>1.8&&!overlay.querySelector('i'))celebrate(overlay);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
function celebrate(node){
  if(reducedMotion.matches||legends.quality==='Low')return;
  for(let i=0;i<36;i++){
    const bit=document.createElement('i');bit.className='confetti';
    bit.style.cssText=`left:${Math.random()*98}%;background:hsl(${i*37},95%,65%);animation-delay:${Math.random()*.4}s`;
    node.append(bit);setTimeout(()=>bit.remove(),2300);
  }
}
function stadiumEffects(world,box,field){
  const v=legends.venue;
  world.background=new THREE.Color(v.weather==='Day'?0x77b5db:0x101934);
  for(const side of [-1,1]){
    for(let i=0;i<3;i++)box(0,.24+i*.48,side*(9.7+i*.65),29,.46,.65,v.seats);
    if(v.led)box(0,.38,side*9.2,29,.23,.15,identity.color);
  }
  const c=document.createElement('canvas'); c.width=c.height=128;
  const ctx=c.getContext('2d');ctx.fillStyle=identity.color;ctx.beginPath();ctx.arc(64,64,63,0,2*Math.PI);ctx.fill();
  ctx.font='78px sans-serif';ctx.textAlign='center';ctx.fillText(identity.badge,64,90);
  const badge=new THREE.Mesh(new THREE.PlaneGeometry(4,4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,opacity:.7}));
  badge.rotation.x=-Math.PI/2;badge.position.y=.05;world.add(badge);
  if(['Rain','Snow'].includes(v.weather)){
    const weather=document.createElement('div');weather.className='weather '+v.weather;field.append(weather);
  }
}
