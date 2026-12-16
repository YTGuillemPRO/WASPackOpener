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
    actor=createAvatar(kits[pass.kit][1],best.name,document.createDocumentFragment());
    wearJersey(actor,kits[pass.kit][1],identity.numbers[best.id]||10);
    dressAvatar(actor,wardrobe.look);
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
