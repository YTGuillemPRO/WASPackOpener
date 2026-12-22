// Each possession has a buildup, pass, run, shot and replay hold.
function possession(g) {
  const home = g.turn % 2 === 0;
  const striker = Math.floor(g.turn / 2) % (g.squad.length-1);
  const rating = strength(g.squad);
  const power = home ? (rating + g.squad[striker].rating) / 2 : rating;
  const edge = (power - g.rating) / (power + g.rating);
  const risk = {Attack:.14, Balanced:0, Defend:-.14}[g.plan];
  const chance = .45 + (home ? edge : -edge)*.34 + risk;
  const roll = Math.random();
  return {
    home, striker, side: Math.random() < .5 ? -1 : 1,
    goal:roll < chance, miss:roll > Math.max(.81,chance),
    cross:Math.random() < .5, width:2+Math.random()*3, height:.4+Math.random()*1.2
  };
}
async function startSimulation(g) {
  panel.innerHTML = `${g.cup?`<p>🏆 ${g.competition?'Champions League':'Legends Cup'} · ${g.stage}</p>`:""}<div class="matchBar"><b class="teamBrand"></b><strong id="score">0 : 0</strong><b>${g.rival}</b></div>
    <div class="pitchFrame"><div id="stadium"><span>Preparing pitch…</span></div><div id="matchFlash" hidden></div></div>
    <div class="matchBar"><b id="minute">0′</b><span id="commentary"></span><button class="btn ghost" data-action="speed">1× speed</button></div>
    <div id="matchControls"><button class="btn ghost" data-action="pause">Pause</button><button class="btn ghost" data-action="camera">Wide view</button>
      <div class="strategy">${['Defend','Balanced','Attack'].map(plan=>`<button class="btn ghost" data-plan="${plan}" aria-pressed="${plan===g.plan}">${plan}</button>`).join('')}</div>
      <small>Next play: Attack creates chances for both teams. Defend reduces them.</small></div>
    <div id="stats"></div>
    <div id="fullTime" aria-live="polite"></div><div id="events"></div>`;
  paintBrand(panel.querySelector('.teamBrand'), identity);
  const field = panel.querySelector('#stadium');
  const score = panel.querySelector('#score');
  const minute = panel.querySelector('#minute');
  const commentary = panel.querySelector('#commentary');
  const flash = panel.querySelector('#matchFlash');
  const stats = [[0,0],[0,0],[0,0]];
  function updateStats() {
    panel.querySelector('#stats').innerHTML = stats.map(([a,b],i)=>`<div><b>${a}</b>${['Shots','On target','Saves'][i]}<b>${b}</b></div>`).join('');
  }
  updateStats();
  panel.querySelectorAll('[data-plan]').forEach(btn=>btn.onclick=()=>{
    g.plan=btn.dataset.plan;
    panel.querySelectorAll('[data-plan]').forEach(b=>b.setAttribute('aria-pressed',b===btn));
  });
  let view;
  try {
    await loadThree();
    view = createPitch(field,g);
  } catch {
    panel.querySelector('[data-action=camera]').hidden=true;
    field.textContent = '3D unavailable · Live commentary mode';
  }
  let play = possession(g), elapsed = 0, last = 0;
  function tick(now) {
    if (g.paused || !panel.offsetWidth || document.hidden) {
      last = 0;
      requestAnimationFrame(tick);
      return;
    }
    if (now-last < 32) { requestAnimationFrame(tick); return; }
    elapsed += last ? Math.min(100,now-last)*g.speed : 0;
    last = now;
    if (g.turn === 3 && elapsed < 2400) {
      flash.hidden=false;
      flash.textContent='HALF TIME';
      commentary.textContent='Second half coming up';
      return requestAnimationFrame(tick);
    }
    const t = Math.min((elapsed-(g.turn===3?2400:0))/6000,1);
    if (t<.84) flash.hidden=true;
    const name = play.home ? g.squad[play.striker].name : g.rival;
    minute.textContent = Math.floor((g.turn+t)*15)+'′';
    view?.draw(play,t);
    if (t < .84) {
      commentary.textContent = t < .36 ? (play.cross?'High cross into space…':'Quick pass through midfield…') : t < .69 ? `${name} breaks through` : `${name} shoots!`;
    } else if (!play.logged) {
      play.logged = true;
      if(play.goal && play.home){
        celebrate(field);
        const scorer=g.squad[play.striker].id,helper=g.squad[(play.striker+1)%(g.squad.length-1)].id;
        (g.scorers??=[]).push([scorer,helper]);
      }
      if (play.goal) g[play.home?'home':'away']++;
      score.textContent = `${g.home} : ${g.away}`;
      const team = play.home ? 0 : 1;
      stats[0][team]++;
      if (!play.miss) stats[1][team]++;
      if (!play.miss && !play.goal) stats[2][1-team]++;
      updateStats();
      commentary.textContent = play.goal ? `GOAL! ${name}` : play.miss ? `${name} shoots wide` : `Saved! ${name} denied`;
      flash.hidden=false;
      flash.textContent=play.goal?'GOAL!':play.miss?'WIDE':'SAVE!';
      g.log.unshift(`${minute.textContent} · ${commentary.textContent}`);
      panel.querySelector('#events').innerHTML = g.log.map(line=>`<p>${line}</p>`).join('');
    }
    if (t === 1) {
      if (++g.turn === 6) {
        flash.textContent='FULL TIME';
        panel.querySelector('#matchControls').hidden=true;
        view?.dispose();
        panel.querySelector('[data-action=speed]').hidden = true;
        commentary.textContent = 'Full time';
        if(g.cup && g.home===g.away) shootout(g);
        else showResult(g);
        return;
      }
      play = possession(g);
      elapsed = 0;
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

let matchRenderer;
function createPitch(field,g) {
  const T = THREE;
  const world = new T.Scene();
  world.background = new T.Color(0x101934);
  const cam = new T.OrthographicCamera(-16,16,10,-10,.1,100);
  cam.position.set(0,25,30);
  cam.lookAt(0,0,0);
  const engine = matchRenderer ??= new T.WebGLRenderer({antialias:false});
  engine.setPixelRatio(pixelRatio());
  field.replaceChildren(engine.domElement);
  const light = new T.DirectionalLight(0xffffff,.72);
  light.position.set(-6,12,8);
  world.add(light,new T.AmbientLight(0xffffff,.85));
  const cube = new T.BoxGeometry();
  function box(x,y,z,w,h,d,color=0xffffff) {
    const part = new T.Mesh(cube,new T.MeshBasicMaterial({color}));
    part.position.set(x,y,z); part.scale.set(w,h,d); world.add(part);
    return part;
  }
  stadiumEffects(world,box,field);
  const turf={Grass:[0x117953,0x16865b],Lagoon:[0x095678,0x0f678b],Galaxy:[0x412978,0x533593]}[legends.venue.turf];
  for(let i=0;i<14;i++) box(-13+i*2,-.12,0,2,.2,18,turf[i%2]);
  box(0,0,0,.08,.04,16);
  const ring = new T.Mesh(new T.RingGeometry(2.9,3,48),new T.MeshBasicMaterial({color:0xffffff}));
  ring.rotation.x=-Math.PI/2; world.add(ring);
  for(const s of [-1,1]) {
    box(0,0,8*s,26,.05,.1);
    box(13*s,0,0,.1,.05,16);
    box(9*s,0,0,.1,.05,9);
    const net = box(14*s,1.2,0,.04,2.4,6,0xcbeaff);
    net.material.transparent=true;
    net.material.opacity=.24;
    for(let j=-3;j<=3;j++) box(14*s,1.2,j,.03,2.4,.03);
    for(let j=0;j<=3;j++) box(14*s,j*.8,0,.03,.03,6);
    box(13*s,2.4,0,.14,.14,6);
    for(const z of [-1,1]) {
      box(11*s,0,4.5*z,4,.05,.1);
      box(13*s,1.2,z*3,.14,2.4,.14);
      box(13.7*s,0,z*3,1.4,.1,.1);
    }
    box(0,.15,s*9,28,.3,.2,0x72eada);
  }
  const ball = new T.Mesh(new T.SphereGeometry(.34,14,10),new T.MeshLambertMaterial({color:0xffffff}));
  world.add(ball);
  const size = g.squad.length;
  const opponents = ['Ace','Kai','Rio','Sol','Max','Leo','Sky'].slice(0,size);
  const actors = [...g.squad.map(p=>p.name),...opponents].map((name,i)=>{
    const color = i<size ? g.kit : (g.kit==='#ff306d'?'#2840ce':'#ed2352');
    const number = i<size ? identity.numbers[g.squad[i].id] : [11,8,9,6,4,2,1][i-size];
    const isCaptain = i<size && g.squad[i].id === captain();
    const a = createAvatar(color,`${isCaptain?"© ":""}${number} · ${name}`,field);
    a.group.scale.setScalar(size > 5 ? .66 : .78);
    if (isCaptain) {
      const band = new T.Mesh(cube,new T.MeshBasicMaterial({color:0xffdf42}));
      band.scale.set(.34,.22,.34);
      band.position.y=.2;
      a.armL.add(band);
    }
    a.hair.material.color.setHex([0x302320,0x975622,0x101219][i%3]);
    a.legL.material.color.setHex(0x192145);
    wearJersey(a,color,number);
    if(i<size) dressAvatar(a,verifiedLook(wardrobe.look,currentUser?.uid));
    a.label.style.borderBottom=`2px solid ${color}`;
    a.shadow = box(0,.03,0,1.35,.015,.54,0x105239);
    world.add(a.group);
    return a;
  });
  const point = new T.Vector3();
  let width = 0;
  const clamp = x => Math.max(0,Math.min(1,x));
  function draw({home,striker,side,goal,miss,cross,width:spread,height},t) {
    if (width !== field.clientWidth) {
      width=field.clientWidth;
      engine.setSize(width,width*.625,false);
    }
    const dir = home?1:-1;
    const run=clamp(t/.69), shot=clamp((t-.69)/.15);
    const origin=[-5+run*5,side*(cross?6:3)];
    const target=[-1+run*9,-side*spread];
    const keeper=[11.9,side*(goal?-1.8:2)*shot];
    const spots=[target,origin,[-11,0], [5+run*4,side*3], [2+run*4,-side*5.7],keeper,
      [-7+run*3,-side*6],[-8+run*3,side*5],[-6+run*4,0],[-2+run*5,-side*7.6],
      [7+run*3,-side*1.4],[6+run*4,side*6],[3+run*3,0],[1+run*2,side*7.6]];
    const passTime=clamp((t-.16)/.23);
    const mix=T.MathUtils.lerp;
    const x=mix(origin[0],target[0],passTime)+.65;
    const z=mix(origin[1],target[1],passTime);
    ball.position.set(dir*mix(x,miss?14.6:goal?13.7:11.3,shot),.35+Math.sin(Math.PI*passTime)*(cross?2.7:.2)+Math.sin(Math.PI*shot)*height,mix(z,side*(miss?4.1:2),shot));
    const zoom = g.follow ? 1+.36*Math.sin(Math.PI*t) : 1;
    cam.zoom=zoom;
    cam.position.x=ball.position.x*(zoom-1)*1.6;
    cam.updateProjectionMatrix();
    cam.updateMatrixWorld();
    actors.forEach((a,i)=>{
      const attacking = (i<size)===home;
      const slot = i % size;
      const fieldIndex = (slot + size-1 - (attacking ? striker : 0)) % (size-1);
      const role = slot===size-1 ? (attacking ? 2 : 5)
        : fieldIndex<2 ? fieldIndex+(attacking ? 0 : 3) : fieldIndex+(attacking ? 4 : 8);
      const [x,z]=spots[role];
      const step = role!==2 && role!==5 && run<1 ? Math.sin(t*55):0;
      a.group.position.set(dir*x,.1*Math.abs(step),z);
      const jump = goal && role===0 && t>.84 ? Math.sin((t-.84)*Math.PI/.16) : 0;
      a.group.position.y+=jump*.8;
      a.group.rotation.z=role===5 ? side*dir*shot*(goal?-1:1)*.85 : 0;
      a.armL.rotation.z=-jump*2.4;
      a.armR.rotation.z=jump*2.4;
      a.group.rotation.y=(attacking?dir:-dir)*.78;
      a.legL.rotation.x=a.armR.rotation.x=step*.65;
      a.legR.rotation.x=a.armL.rotation.x=-step*.65;
      if (role===0 && t>.63 && t<.75) a.legR.rotation.x=-Math.sin((t-.63)*Math.PI/.12);
      a.shoeL.position.z=.1-step*.23;
      a.shoeR.position.z=.1+step*.23;
      animateDust(a,performance.now());
      a.shadow.position.set(dir*x,.03,z);
      point.copy(a.group.position); point.y+=3.4; point.project(cam);
      a.label.style.left=`${50+point.x*50}%`;
      a.label.style.top=`${50-point.y*50}%`;
    });
    engine.render(world,cam);
  }
  function dispose() {
    world.traverse(obj=>{
      obj.geometry?.dispose();
      obj.material?.map?.dispose();
      obj.material?.dispose();
    });
    engine.renderLists.dispose();
  }
  return {draw,dispose};
}
