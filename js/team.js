const panel = document.getElementById('teamPanel');
const record = S.record ??= {win:0, draw:0, loss:0, recent:[]};
S.team ??= [];
const rivals = ['Metro FC','Solar United','Neon City'];
let game = null;
const roster = () => PLAYERS.filter(p => S.club.some(card => card.id === p.id));
const lineup = () => S.team.map(id => PLAYERS.find(p => p.id === id));
const strength = squad => Math.round(squad.reduce((sum,p) => sum + p.rating,0)/squad.length);

function renderTeam() {
  if (game) return renderMatch();
  const owned = roster();
  const squad = lineup();
  panel.innerHTML = `<p class="sub">3v3 vs CPU · Choose three different players. Select a starter to remove them.</p>
    <p>${record.win} W · ${record.draw} D · ${record.loss} L</p>
    <div class="lineup">${[0,1,2].map(i => squad[i] ? playerTile(squad[i]) : '<span>+<br>Empty slot</span>').join('')}</div>
    <h2>${squad.length}/3 · ${squad.length ? strength(squad).toLocaleString('en-US') : 0} OVR</h2>
    <button class="btn ghost" data-action="best" ${owned.length?'':'disabled'}>Auto pick</button>
    <button class="btn" data-action="play" ${squad.length===3?'':'disabled'}>Play match</button>
    <h2>Available players</h2><div class="bench">${owned.filter(p => !S.team.includes(p.id)).map(playerTile).join('') || 'Open packs to recruit more players.'}</div>
    <h2>Recent results</h2>${record.recent.map(r=>`<p>${r.score} vs ${r.rival} · +${r.coins} coins</p>`).join('') || 'No matches yet.'}`;
}
function playerTile(p) {
  return `<button data-pick="${p.id}"><img src="${p.image}" alt=""><b>${p.name}</b>${p.pos} · ${p.rating.toLocaleString('en-US')}</button>`;
}
panel.onclick = e => {
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  const {action, pick, lane} = button.dataset;
  if (game) {
    if (action === 'back' && game.turn === 6) game = null;
    else if (lane && game.turn < 6) resolveTurn(lane);
  } else if (pick) {
    if (S.team.includes(pick)) S.team = S.team.filter(id=>id!==pick);
    else if (S.team.length === 3) return showToast('Remove a starter first.');
    else S.team.push(pick);
  } else if (action === 'best') {
    S.team = roster().sort((a,b)=>b.rating-a.rating).slice(0,3).map(p=>p.id);
  } else if (action === 'play' && S.team.length === 3) {
    const tier = Math.floor(Math.random()*3);
    game = {turn:0, home:0, away:0, rival:rivals[tier], rating:[2000,4500,7000][tier], log:[]};
  }
  save();
  renderTeam();
};
const lanes = ['Left','Center','Right'];
function resolveTurn(lane) {
  const g = game;
  const attack = g.turn % 2 === 0;
  const cpu = lanes[Math.floor(Math.random()*3)];
  const shooter = lineup()[Math.floor(g.turn/2)];
  const power = attack ? (strength(lineup()) + shooter.rating)/2 : strength(lineup());
  const edge = (power-g.rating)/(power+g.rating);
  const chance = Math.min(.95,Math.max(.05,(lane===cpu ? .12 : .72) + (attack ? edge : -edge)*.28));
  const goal = Math.random() < chance;
  if (goal) g[attack?'home':'away']++;
  g.turn++;
  g.log.unshift(`${attack ? shooter.name : g.rival} shot ${(attack?lane:cpu).toLowerCase()} · keeper ${(attack?cpu:lane).toLowerCase()} · ${goal?'GOAL!':'Saved!'}`);
  if (g.turn !== 6) return;
  const result = g.home>g.away?'win':g.home===g.away?'draw':'loss';
  record[result]++;
  const [coins,xp] = {win:[450,50],draw:[200,30],loss:[80,15]}[result];
  S.coins += coins;
  record.recent.unshift({score:`${g.home}–${g.away}`,rival:g.rival,coins});
  record.recent.length = Math.min(record.recent.length,5);
  g.summary = `${result.toUpperCase()} · +${coins} coins · +${xp} XP`;
  earn('match',xp);
}
function renderMatch() {
  const g = game;
  panel.innerHTML = `<div class="lineup scoreboard"><span>My Team<br>${strength(lineup())} OVR</span><strong>${g.home} : ${g.away}</strong><span>${g.rival}<br>${g.rating} OVR</span></div>
    ${g.summary ? `<h2>${g.summary}</h2><button class="btn" data-action="back">Back to squad</button>` : `
    <h2>Round ${Math.floor(g.turn/2)+1}/3 · ${g.turn%2?'Defend — choose where to dive':lineup()[g.turn/2].name+' — aim your shot'}</h2>
    ${lanes.map(l=>`<button class="btn" data-lane="${l}">${l}</button>`).join('')}`}
    <div aria-live="polite">${g.log.map(line=>`<p>${line}</p>`).join('')}</div>`;
}
