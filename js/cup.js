const cup = S.cup ??= {round:0,titles:0};
const cupFixtures = [
  ['Quarter-final','Harbor United',2500],
  ['Semi-final','Aurora City',5500],
  ['Final','Eclipse FC',9500]
];
function unlockCupBadge(){
  const picker=document.getElementById('teamBadge');
  if(cup.titles && !picker.querySelector('[value="🏆"]'))picker.add(new Option('🏆','🏆'));
}
unlockCupBadge();
function cupPanel(){
  const stage=cupFixtures[cup.round][0];
  return `<section class="cupPanel"><small>⚡ KNOCKOUT · ${cup.titles} TITLES</small><h2>Legends Cup</h2>
    <div class="fixtures">${cupFixtures.map(([round,name,rating],i)=>`<div class="${i===cup.round?'nextUp':''}"><small>${round}</small><b>${name}</b>${i<cup.round?'✓ Won':rating.toLocaleString('en-US')+' OVR'}</div>`).join('')}</div>
    <p>Win all three for 2,500 bonus coins, 150 XP and the 🏆 badge.<br>Draws go to penalties. A loss restarts the cup.</p>
    <button class="btn" data-action="cup" ${S.team.length===3?'':'disabled'}>Play ${stage.toLowerCase()}</button></section>`;
}
function settleCup(g,result){
  if(result!=='win'){
    cup.round=0;
    return 'Eliminated · Try again from the quarter-final';
  }
  if(++cup.round<cupFixtures.length)return `Qualified for the ${cupFixtures[cup.round][0].toLowerCase()}!`;
  cup.round=0;
  cup.titles++;
  unlockCupBadge();
  S.coins+=2500;
  applyXP(150);
  return `🏆 Legends Cup champion! +2,500 coins · +150 XP${cup.titles===1?' · New badge in Edit team':''}`;
}
function showResult(g){
  const result=panel.querySelector('#fullTime');
  finishMatch(g);
  result.innerHTML=`<h2>${g.summary}</h2>${g.cupMessage?`<p>${g.cupMessage}</p>`:''}<button class="btn" data-action="back">Back to squad</button>`;
  if(g.cup && g.result==='win') celebrate(panel.querySelector('#stadium'));
}
function shootout(g){
  const result=panel.querySelector('#fullTime');
  const flash=panel.querySelector('#matchFlash');
  flash.textContent='PENALTIES';
  const pens=g.pens={home:0,away:0,round:0};
  const labels=['Left','Center','Right'];
  let log='';
  function choices(){
    const options=labels.map((text,i)=>`<option value="${i}">${text}</option>`).join('');
    result.innerHTML=`<form class="cupPanel"><small>${pens.round>=3?'SUDDEN DEATH':`ROUND ${pens.round+1} / 3`}</small><h2>Penalties · ${pens.home} : ${pens.away}</h2>
      <div class="strategy"><label>⚽ Shoot<select name="shot">${options}</select></label><label>🧤 Dive<select name="dive">${options}</select></label></div>
      <button class="btn">Take penalty</button></form>`;
    result.querySelector('form').onsubmit=e=>{
      e.preventDefault();
      const fields=e.target.elements;
      const keeper=Math.floor(Math.random()*3),cpu=Math.floor(Math.random()*3);
      const goal=Number(fields.shot.value)!==keeper;
      const conceded=Number(fields.dive.value)!==cpu;
      pens.home+=Number(goal);pens.away+=Number(conceded);pens.round++;
      log=`<p>PK ${pens.round} · ${goal?'Goal!':'Blocked'} (keeper: ${labels[keeper]}) · ${conceded?'Conceded':'Saved!'} (shot: ${labels[cpu]})</p>`+log;
      panel.querySelector('#events').innerHTML=log+g.log.map(line=>`<p>${line}</p>`).join('');
      if(pens.round>=3 && pens.home!==pens.away){
        flash.textContent=`PENS ${pens.home} : ${pens.away}`;
        showResult(g);
      }else choices();
    };
  }
  choices();
  result.scrollIntoView({block:'center'});
}
