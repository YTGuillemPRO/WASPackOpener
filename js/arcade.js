const cabinets = [
  ['Echo','ECHO','♫','#a78bff',()=>startCabinet('echo')],
  ['Pulse','PULSE','◆','#44ffdf',playPulse],
  ['Target Rush','RUSH','◎','#ffc950',playRush],
  ['Glove Hero','GLOVE','⚽','#60caff',()=>startCabinet('glove')],
  ['Flash','FLASH','ϟ','#ff7566',()=>startCabinet('flash')],
  ['Jersey shop','JERSEYS','★','#ff55c9',()=>openLocker()]
].map(([name,title,icon,tone,play],i)=>({name,title,icon,tone,play,x:(i-2.5)*4.4}));
const menu=document.getElementById('cabinetMenu');
for(const c of cabinets){
  const button=document.createElement('button');
  button.style.setProperty('--neon',c.tone);
  button.innerHTML=`<b>${c.icon}</b>${c.name}`;
  button.onclick=c.play;
  menu.append(button);
}
const arcadeRules={
  echo:['Echo','Repeat the four lights in order.',180,20],
  glove:['Glove Hero','Tap the lane with the ball before it lands. Save 4 of 6.',250,30],
  flash:['Flash','Wait for green, then tap within 450 ms.',100,15]
};
let cabinetTimer;
machine.addEventListener('close',()=>clearTimeout(cabinetTimer));
window.addEventListener('blur',()=>{keys={};});
function startCabinet(id){
  clearTimeout(cabinetTimer);
  const [name,rules,coins,xp]=arcadeRules[id];
  const wins=pass.arcadeWins ??= {};
  screenBox.innerHTML=`<h2>${name}</h2><p>${rules}</p><div id="playGrid"></div><p id="arcadeMsg">${wins[id]||0} wins · +${coins} coins · +${xp} XP</p><button class="btn" id="launchGame">Start</button>`;
  if(!machine.open) machine.showModal();
  const grid=screenBox.querySelector('#playGrid');
  const msg=screenBox.querySelector('#arcadeMsg');
  const launch=screenBox.querySelector('#launchGame');
  let ended=false;
  function later(fn,delay){
    cabinetTimer=setTimeout(()=>{if(machine.open && grid.isConnected && !ended)fn();},delay);
  }
  function finish(won,detail){
    if(ended || !machine.open) return;
    ended=true;
    clearTimeout(cabinetTimer);
    grid.replaceChildren();
    if(won){
      wins[id]=(wins[id]||0)+1;
      S.coins+=coins;
      earn('arcade',xp);
    }
    msg.textContent=`${detail} · ${won?`+${coins} coins · +${xp} XP`:'Try again!'}`;
    launch.hidden=false;launch.textContent='Play again';launch.onclick=()=>startCabinet(id);
  }
  launch.onclick=()=>{
    launch.hidden=true;
    const count={echo:4,glove:3,flash:1}[id];
    grid.className=id;
    const pads=Array.from({length:count},(_,i)=>{
      const pad=document.createElement('button');
      pad.textContent=i+1;
      grid.append(pad);return pad;
    });
    if(id==='echo'){
      const seq=Array.from({length:4},()=>Math.floor(Math.random()*4));
      let step=0;
      msg.textContent='Watch…';
      function light(){
        if(step===seq.length){
          step=0;msg.textContent='Your turn';
          pads.forEach((pad,i)=>pad.onclick=()=>{
            if(i!==seq[step])return finish(false,'Wrong light');
            msg.textContent=`${++step} / 4`;
            if(step===4)finish(true,'Perfect memory!');
          });return;
        }
        const pad=pads[seq[step++]];
        pad.classList.add('lit');
        later(()=>{pad.classList.remove('lit');later(light,180);},480);
      }
      later(light,400);
    } else if(id==='glove'){
      let shots=0,saves=0;
      function shoot(){
        const lane=Math.floor(Math.random()*3);
        msg.textContent=`Shot ${++shots}/6 · ${saves} saves`;
        pads[lane].innerHTML='<span>⚽</span>';
        function settle(choice){
          clearTimeout(cabinetTimer);
          if(choice===lane)saves++;
          pads.forEach((p,i)=>{p.onclick=null;p.textContent=i+1;});
          msg.textContent=choice===lane?'Saved!':'Goal!';
          if(shots===6)return finish(saves>=4,`${saves}/6 saves`);
          later(shoot,420);
        }
        pads.forEach((pad,i)=>pad.onclick=()=>settle(i));
        later(()=>settle(-1),850);
      }
      shoot();
    } else {
      const pad=pads[0];let ready;
      pad.textContent='WAIT';msg.textContent='Don’t tap yet…';
      pad.onclick=()=>{
        if(!ready)return finish(false,'Too soon');
        const ms=Math.round(performance.now()-ready);
        finish(ms<=450,`${ms} ms`);
      };
      later(()=>{
        pad.classList.add('lit');pad.textContent='TAP!';ready=performance.now();
        later(()=>finish(false,'Too slow'),1000);
      },1300+Math.random()*2700);
    }
  };
}
