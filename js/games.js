// Small canvas games share the arcade wallet and a single active animation loop.
const sports={
  hoops:['Basketball','Tap when the guide turns green. Score 3 of 8.'],
  pens:['Penalty Challenge','Tap the goal away from the moving keeper. Score 4 of 6.'],
  park:['Parkour','Tap or press Space to jump over 8 hurdles.'],
  red:['Red Light, Green Light','Hold to run. Release on amber and stay still on red. Reach the flag in 18s.'],
  ice:['Ice Floor','Steer the sliding ball by holding a direction on the rink. Collect 5 stars in 10s.'],
  hockey:['Air Hockey 1v1','Local two-player · Drag on each half or use A/D and ←/→. First to 3.'],
  keep:['Keepy Uppy','Tap the football before it drops. Keep it up for 10 touches.'],
  darts:['Football Darts','Tap to shoot at the bouncing target. Score 160 points in 6 shots.']
};
for(const [id,[name]] of Object.entries(sports)){
  const b=document.createElement('button');b.className='btn ghost';b.textContent=name;
  b.onclick=()=>playSport(id);document.getElementById('extraGames').append(b);
}
let sportStop=()=>{};
machine.addEventListener('close',()=>sportStop());
function playSport(id){
  sportStop();
  const [name,help]=sports[id];
  screenBox.innerHTML=`<h2>${name}</h2><small>${help}</small><p id="playInfo">${id==='hockey'?'Local friendly':'Win · 200 coins + 20 XP'}</p><canvas id="playField" width="360" height="300"></canvas><button class="btn" id="playStart">Start</button>`;
  if(!machine.open) machine.showModal();
  const canvas=document.getElementById('playField'),ctx=canvas.getContext('2d');
  const info=document.getElementById('playInfo'),start=document.getElementById('playStart');
  let running=false,frame,last=0,time=0,score=0,shots=0,rival=0,held=false;
  let x=180,y=160,vx=0,vy=0,target=80,ty=90,obstacle=330,hero=240,top=180,bottom=180;
  const pressed=new Set();
  function end(won){
    if(!running)return;
    running=false;
    if(id==='hockey')info.textContent=`${score===3?'Gold':'Mint'} wins · ${score} : ${rival}`;
    else {
      if(won){S.coins+=200;earn('arcade',20);}
      info.textContent=`${score} · ${won?'Victory! +200 coins · +20 XP':'Try again'}`;
    }
    start.hidden=false;start.textContent='Play again';start.onclick=()=>playSport(id);
  }
  function tap(px,py){
    if(!running)return;
    held=true;
    if(id==='hoops' && !vy){vy=-490;shots++;}
    if(id==='park' && hero>=240)vy=-395;
    if(id==='keep' && Math.hypot(x-px,y-py)<38){vy=-310;vx=(Math.random()-.5)*220;if(++score>=10)end(true);}
    if(id==='pens' && px>=24 && px<=336 && py>=55 && py<=196){
      if(Math.abs(px-target)>41)score++;
      x=px;y=py;if(++shots===6)end(score>=4);
    }
    if(id==='darts'){
      const dist=Math.hypot(px-target,py-ty);
      score+=dist<16?50:dist<34?30:dist<55?15:0;
      if(++shots===6)end(score>=160);
    }
  }
  function pointer(e){
    if(!running)return;
    const r=canvas.getBoundingClientRect(),px=(e.clientX-r.left)*360/r.width,py=(e.clientY-r.top)*300/r.height;
    if(e.type==='pointerdown'){canvas.setPointerCapture(e.pointerId);tap(px,py);}
    if(id==='ice'){target=px;ty=py;}
    if(id==='hockey' && e.buttons){if(py<150)top=px;else bottom=px;}
  }
  canvas.onpointerdown=canvas.onpointermove=pointer;
  canvas.onlostpointercapture=()=>held=false;
  function key(e){
    if(!running)return;
    const k=e.key.toLowerCase();
    if(!['a','d','arrowleft','arrowright',' '].includes(k))return;
    e.preventDefault();
    if(e.type==='keydown'){
      pressed.add(k);if(k===' '&&!e.repeat&&['park','red','hoops'].includes(id))tap(180,250);
    }else{pressed.delete(k);if(k===' ')held=false;}
  }
  window.addEventListener('keydown',key);window.addEventListener('keyup',key);
  sportStop=()=>{running=false;cancelAnimationFrame(frame);window.removeEventListener('keydown',key);window.removeEventListener('keyup',key);};
  const mint='#5bffd2',gold='#ffcd5a',pink='#ff5474';
  function rect(x,y,w,h,c){ctx.fillStyle=c;ctx.fillRect(x,y,w,h);}
  function dot(x,y,r,c){ctx.fillStyle=c;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();}
  function ball(x,y){dot(x,y,15,'white');dot(x,y,6,'#17213b');}
  function label(s,x,y){ctx.fillStyle='white';ctx.font='bold 18px Arial';ctx.textAlign='center';ctx.fillText(s,x,y);}
  function loop(now){
    if(!running||!machine.open||!canvas.isConnected)return;
    const dt=last?Math.min(.04,(now-last)/1000):0;last=now;time+=dt;
    rect(0,0,360,300,'#080f26');for(let i=0;i<300;i+=30)rect(0,i,360,1,'#162442');
    let text=`Score ${score}`;
    if(id==='hoops'){
      target=180+100*Math.sin(time*1.25);
      if(!vy){
        const aligned=Math.abs(100*Math.sin((time+1.43)*1.25))<42;
        for(let i=114;i<238;i+=13)dot(x,i,3,aligned?'#49ffad':'#8193ba');
        if(aligned)text+=' · SHOOT!';
      }
      rect(target-55,90,110,6,gold);rect(target-49,96,98,32,'#ffffff33');
      if(vy){
        const prev=y;y+=vy*dt;vy+=530*dt;
        if(prev<90 && y>=90 && Math.abs(target-x)<49)score++;
        if(y>=260){vy=0;y=256;if(shots===8)return end(score>=3);}
      }
      dot(x,y,15,'#ff923a');rect(x-15,y,30,2,'#703500');text+=` · ${shots}/8`;
    }else if(id==='pens'){
      target=180+114*Math.sin(time*4);
      rect(20,50,320,150,'white');rect(25,55,310,140,'#144952');
      rect(target-40,65,80,130,pink);label('GK',target,133);ball(x,y);text+=` · ${shots}/6`;
    }else if(id==='park'){
      hero=Math.min(240,hero+vy*dt);vy+=960*dt;obstacle-=dt*(205+score*15);
      rect(0,260,360,4,mint);rect(obstacle,216,22,44,pink);ball(60,hero);
      if(obstacle<74 && obstacle>24 && hero>202)return end(false);
      if(obstacle<0){obstacle=330+Math.random()*60;if(++score===8)return end(true);}
    }else if(id==='red'){
      const phase=time%3.1;
      const red=phase>2.1;dot(180,80,38,red?pink:phase>1.6?gold:mint);
      if(held&&red)return end(false);
      if(held)score+=dt*15;
      rect(20,216,320,4,'white');ball(20+score*3.2,200);label('⚑',334,183);
      if(score>=100)return end(true);if(time>=18)return end(false);
      text=`${Math.floor(score)}% · ${Math.ceil(18-time)}s`;
    }else if(id==='ice'){
      if(held){vx+=(target-x)*dt*4;vy+=(ty-y)*dt*4;}
      vx*=Math.exp(-dt*1.2);vy*=Math.exp(-dt*1.2);x+=vx*dt;y+=vy*dt;
      if(x<15||x>345)vx*=-.8;if(y<15||y>285)vy*=-.8;
      x=Math.max(15,Math.min(x,345));y=Math.max(15,Math.min(y,285));
      dot(obstacle,hero,20,gold);label('★',obstacle,hero+6);ball(x,y);
      if(Math.hypot(x-obstacle,y-hero)<32){obstacle=30+Math.random()*300;hero=30+Math.random()*240;if(++score===5)return end(true);}
      if(time>=10)return end(false);text+=` · ${Math.ceil(10-time)}s`;
    }else if(id==='keep'){
      x+=vx*dt;y+=vy*dt;vy+=460*dt;if(x<15||x>345)vx*=-1;
      ball(x,y);if(y>315)return end(false);
    }else if(id==='darts'){
      target=180+117*Math.sin(time*2.8);ty=150+84*Math.cos(time*4);
      dot(target,ty,55,mint);dot(target,ty,34,pink);dot(target,ty,16,gold);text+=` · ${shots}/6`;
    }else{
      top+=((+pressed.has('d'))-(+pressed.has('a')))*300*dt;
      bottom+=((+pressed.has('arrowright'))-(+pressed.has('arrowleft')))*300*dt;
      top=Math.max(38,Math.min(322,top));bottom=Math.max(38,Math.min(322,bottom));
      x+=vx*dt;y+=vy*dt;
      if(x<10||x>350){x=Math.max(10,Math.min(350,x));vx*=-1;}
      if((vy<0&&y<=38&&y>=23&&Math.abs(x-top)<47)||(vy>0&&y>=262&&y<=277&&Math.abs(x-bottom)<47)){
        vx=(x-(vy<0?top:bottom))*6;vy=-Math.sign(vy)*Math.min(320,Math.abs(vy)+10);
      }
      if(y<0||y>300){if(y<0)rival++;else score++;if(score===3||rival===3)return end(true);x=180;y=150;vx=130;vy*=-1;}
      rect(0,150,360,2,'#6475b1');rect(top-38,20,76,10,gold);rect(bottom-38,270,76,10,mint);dot(x,y,10,'white');text=`Gold ${score} : ${rival} Mint`;
    }
    if(running){info.textContent=text;frame=requestAnimationFrame(loop);}
  }
  rect(0,0,360,300,'#0d1738');label(name,180,154);
  start.onclick=()=>{running=true;start.hidden=true;if(id==='hoops'||id==='pens')y=256;if(id==='hockey'){vx=100;vy=170;}frame=requestAnimationFrame(loop);};
}
