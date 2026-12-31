const panel = document.getElementById('teamPanel');
const record = S.record ??= {win:0, draw:0, loss:0, recent:[]};
S.team ??= [];
const rivals = ['Metro FC','Solar United','Neon City'];
let game = null;
const roster = () => PLAYERS.filter(p => S.club.some(card => card.id === p.id)).map(upgraded);
const lineup = () => S.team.map(id => PLAYERS.find(p => p.id === id)).map(upgraded);
const strength = squad => Math.round(squad.reduce((sum,p) => sum + p.rating,0)/squad.length);

function renderTeam() {
  if (game) return;
  const owned = roster();
  const squad = lineup();
  const previous = [panel.querySelector('#plan')?.value,panel.querySelector('#opponent')?.value];
  panel.innerHTML = `<div class="teamBanner"><div class="teamBrand"></div><button class="btn ghost" data-action="edit">Edit team</button></div><p class="sub">Live 3D simulation · ${Math.max(3,squad.length)}v${Math.max(3,squad.length)} vs CPU · Choose 3–7 different players. Last slot plays goalkeeper. Select a starter to remove them.</p>
    ${rankBar()}<button class="btn ghost" onclick="venueEditor()">Home stadium</button><p>${record.win} W · ${record.draw} D · ${record.loss} L &nbsp; | &nbsp; 🔥 ${record.streak || 0} win streak</p>
    <div class="lineup">${Array.from({length:7},(_,i)=>i).map(i => squad[i] ? playerTile(squad[i]) : '<span>+<br>Empty slot</span>').join('')}</div>
    <h2>${squad.length}/7 · ${squad.length ? strength(squad).toLocaleString('en-US') : 0} OVR</h2>
    <div class="strategy"><label>Game plan <select id="plan"><option>Balanced</option><option>Attack</option><option>Defend</option></select></label>
    <label>Opponent <select id="opponent"><option value="random">Random</option>${rivals.map((name,i)=>`<option value="${i}">${name} · ${[2000,4500,7000][i]} OVR</option>`).join('')}</select></label></div>
    <button class="btn ghost" data-action="best" ${owned.length?'':'disabled'}>Auto pick</button>
    <button class="btn" data-action="play" ${squad.length>=3?'':'disabled'}>Play 3D match</button>
    ${careerPanel()}${cupPanel()}
    <h2>Available players</h2><div class="bench">${owned.filter(p => !S.team.includes(p.id)).map(playerTile).join('') || 'Open packs to recruit more players.'}</div>
    <h2>Trophy cabinet</h2><div class="trophies">${trophyHTML()}</div>
    <h2>Recent results</h2>${record.recent.map(r=>`<p>${r.score} vs ${r.rival} · +${r.coins} coins</p>`).join('') || 'No matches yet.'}`;
  paintBrand(panel.querySelector('.teamBrand'),identity);
  if (previous[1]) { panel.querySelector('#plan').value=previous[0]; panel.querySelector('#opponent').value=previous[1]; }
}
function playerTile(p) {
  const starter = S.team.includes(p.id);
  const tag = starter ? `${captain()===p.id?'© ':''}#${identity.numbers[p.id]} · ` : '';
  return `<button data-pick="${p.id}"><img src="${p.image}" alt=""><b>${p.name}</b>${tag}${p.pos} · ${p.rating.toLocaleString('en-US')}</button>`;
}
panel.onclick = e => {
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  const {action, pick} = button.dataset;
  if (game) {
    if (action === 'pause') {
      game.paused = !game.paused;
      button.textContent = game.paused ? 'Resume' : 'Pause';
    }
    if (action === 'camera') {
      game.follow = !game.follow;
      button.textContent = game.follow ? 'Wide view' : 'Follow ball';
    }
    if (action === 'speed') {
      game.speed = game.speed === 1 ? 2 : game.speed === 2 ? 3 : 1;
      button.textContent = game.speed + '× speed';
    }
    if (action !== 'back' || !game.summary) return;
    game = null;
  } else if (action === 'edit') {
    return editTeam();
  } else if (pick) {
    if (S.team.includes(pick)) S.team = S.team.filter(id=>id!==pick);
    else if (S.team.length >= 7) return showToast('Remove a starter first.');
    else S.team.push(pick);
  } else if (action === 'best') {
    S.team = roster().sort((a,b)=>b.rating-a.rating).slice(0,7).map(p=>p.id);
  } else if (['play','cup','league','champions'].includes(action) && S.team.length >= 3) {
    const choice = fieldValue('opponent');
    const tier = choice === 'random' ? Math.floor(Math.random()*3) : Number(choice);
    game = {plan:fieldValue("plan"), follow:true, turn:0, home:0, away:0, rival:rivals[tier], rating:[2000,4500,7000][tier], log:[], speed:1, squad:lineup(), kit:equippedColor()};
    if(action==='cup'){
      const [stage,name,rating]=cupFixtures[cup.round];
      Object.assign(game,{cup:true,stage,rival:name,rating});
    }
    setupCareerGame(game,action);
    return startSimulation(game);
  }
  syncNumbers();
  save();
  renderTeam();
};
function finishMatch(g) {
  if (g.summary) return;
  const {home,away}=g.pens||g;
  const result = g.result = home>away?'win':home===away?'draw':'loss';
  record[result]++;
  for(const [scorer,helper] of g.scorers||[]){(career.stats[scorer]??=[0,0])[0]++;(career.stats[helper]??=[0,0])[1]++;}
  record.streak = result === 'win' ? (record.streak || 0)+1 : 0;
  record.bestStreak = Math.max(record.bestStreak || 0,record.streak);
  const [coins,xp] = {win:[450,50],draw:[200,30],loss:[80,15]}[result];
  S.coins += coins;
  record.recent.unshift({score:`${g.cup?'🏆 ':''}${g.home}–${g.away}${g.pens?` (${home}–${away} pens)`:''}`,rival:g.rival,coins});
  record.recent.length = Math.min(record.recent.length,5);
  g.summary = `${result.toUpperCase()} · +${coins} coins · +${xp} XP`;
  if(g.competition) g.cupMessage=settleCareer(g,result);
  else if(g.cup) g.cupMessage=settleCup(g,result);
  g.summary+=scoreRank(result);
  earn('match',xp,{goals:g.home, wins:result==='win'?1:0});
}

const identity = S.identity ??= {name:'Neon FC', badge:'⚡', color:'#6245db', numbers:{}};
const captain = () => S.team.includes(identity.captain) ? identity.captain : S.team[0];
function syncNumbers() {
  const used = new Set();
  for (const id of S.team) {
    let num = identity.numbers[id];
    if (!num || used.has(num)) num = [9,10,7,8,4,5,1].find(n => !used.has(n));
    used.add(num);
    identity.numbers[id] = num;
  }
  identity.captain = captain();
}
syncNumbers();
function paintBrand(node,team) {
  const shield = document.createElement('span');
  shield.className = 'shield';
  shield.style.setProperty('--crest',team.color);
  shield.textContent = team.badge;
  const title = document.createElement('strong');
  title.textContent = team.name;
  node.replaceChildren(shield,title);
  if (node.id === 'teamPreview') node.append(jerseyCanvas(kits[Number(fieldValue('teamKit'))]?.[1] || equippedColor()));
}
function trophyHTML() {
  const trophies = [['Legends Cup',cup.titles,1],['First win',record.win,1],['Win streak',record.bestStreak||0,3],['Club legend',record.win,10]];
  return trophies.map(([label,count,target])=>`<div class="${count>=target?'earned':''}">${count>=target?'🏆':'🔒'} <b>${label}</b><small>${Math.min(count,target)}/${target}</small></div>`).join('');
}
const editor = document.getElementById('teamEditor');
const teamForm = document.getElementById('teamForm');
const fieldValue = id => document.getElementById(id).value;
function readBrand() {
  return {name:fieldValue('teamName').trim(),badge:fieldValue('teamBadge'),color:fieldValue('teamColor')};
}
function editTeam() {
  document.getElementById('teamName').value = identity.name;
  document.getElementById('teamBadge').value = identity.badge;
  document.getElementById('teamColor').value = identity.color;
  const options=availableKits();
  document.getElementById('teamKit').innerHTML = (options.includes(pass.kit)?'':'<option selected value="-1">Keep current jersey</option>') + options.map(i=>`<option value="${i}" ${pass.kit===i?'selected':''}>${kits[i][0]}</option>`).join('');
  document.getElementById('shirtList').innerHTML = lineup().map(p=>`<div><label><input type="radio" name="captain" value="${p.id}" ${captain()===p.id?'checked':''}> ${p.name}</label><input aria-label="${p.name} number" type="number" min="1" max="99" required id="shirt-${p.id}" value="${identity.numbers[p.id]}"></div>`).join('') || 'Pick starters to assign numbers.';
  document.getElementById('teamError').textContent = '';
  paintBrand(document.getElementById('teamPreview'),identity);
  editor.showModal();
}
teamForm.oninput = () => paintBrand(document.getElementById('teamPreview'),readBrand());
teamForm.onsubmit = e => {
  e.preventDefault();
  const brand = readBrand();
  const numbers = S.team.map(id=>Number(fieldValue('shirt-'+id)));
  const error = document.getElementById('teamError');
  if (brand.name.length<2) return error.textContent = 'Enter at least two characters.';
  if (new Set(numbers).size !== numbers.length) return error.textContent = 'Each player needs a different number.';
  Object.assign(identity,brand);
  identity.captain = teamForm.querySelector(':checked[type=radio]')?.value;
  S.team.forEach((id,i)=>identity.numbers[id]=numbers[i]);
  const chosen = Number(fieldValue('teamKit'));
  if(availableKits().includes(chosen))pass.kit=chosen;
  wearJersey(player,equippedColor());
  save(); editor.close(); renderTeam(); showToast('Team saved!');
};
