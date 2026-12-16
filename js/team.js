const panel = document.getElementById('teamPanel');
const record = S.record ??= {win:0, draw:0, loss:0, recent:[]};
S.team ??= [];
const rivals = ['Metro FC','Solar United','Neon City'];
let game = null;
const roster = () => PLAYERS.filter(p => S.club.some(card => card.id === p.id));
const lineup = () => S.team.map(id => PLAYERS.find(p => p.id === id));
const strength = squad => Math.round(squad.reduce((sum,p) => sum + p.rating,0)/squad.length);

function renderTeam() {
  if (game) return;
  const owned = roster();
  const squad = lineup();
  panel.innerHTML = `<p class="sub">Live 3D simulation · 3v3 vs CPU · Choose three different players. Select a starter to remove them.</p>
    <p>${record.win} W · ${record.draw} D · ${record.loss} L</p>
    <div class="lineup">${[0,1,2].map(i => squad[i] ? playerTile(squad[i]) : '<span>+<br>Empty slot</span>').join('')}</div>
    <h2>${squad.length}/3 · ${squad.length ? strength(squad).toLocaleString('en-US') : 0} OVR</h2>
    <button class="btn ghost" data-action="best" ${owned.length?'':'disabled'}>Auto pick</button>
    <button class="btn" data-action="play" ${squad.length===3?'':'disabled'}>Play 3D match</button>
    <h2>Available players</h2><div class="bench">${owned.filter(p => !S.team.includes(p.id)).map(playerTile).join('') || 'Open packs to recruit more players.'}</div>
    <h2>Recent results</h2>${record.recent.map(r=>`<p>${r.score} vs ${r.rival} · +${r.coins} coins</p>`).join('') || 'No matches yet.'}`;
}
function playerTile(p) {
  return `<button data-pick="${p.id}"><img src="${p.image}" alt=""><b>${p.name}</b>${p.pos} · ${p.rating.toLocaleString('en-US')}</button>`;
}
panel.onclick = e => {
  const button = e.target.closest('button');
  if (!button || button.disabled) return;
  const {action, pick} = button.dataset;
  if (game) {
    if (action === 'speed') {
      game.speed = game.speed === 1 ? 3 : 1;
      button.textContent = game.speed + '× speed';
    }
    if (action !== 'back' || !game.summary) return;
    game = null;
  } else if (pick) {
    if (S.team.includes(pick)) S.team = S.team.filter(id=>id!==pick);
    else if (S.team.length === 3) return showToast('Remove a starter first.');
    else S.team.push(pick);
  } else if (action === 'best') {
    S.team = roster().sort((a,b)=>b.rating-a.rating).slice(0,3).map(p=>p.id);
  } else if (action === 'play' && S.team.length === 3) {
    const tier = Math.floor(Math.random()*3);
    game = {turn:0, home:0, away:0, rival:rivals[tier], rating:[2000,4500,7000][tier], log:[], speed:1, squad:lineup(), kit:kits[pass.kit][1]};
    return startSimulation(game);
  }
  save();
  renderTeam();
};
function finishMatch(g) {
  if (g.summary) return;
  const result = g.home>g.away?'win':g.home===g.away?'draw':'loss';
  record[result]++;
  const [coins,xp] = {win:[450,50],draw:[200,30],loss:[80,15]}[result];
  S.coins += coins;
  record.recent.unshift({score:`${g.home}–${g.away}`,rival:g.rival,coins});
  record.recent.length = Math.min(record.recent.length,5);
  g.summary = `${result.toUpperCase()} · +${coins} coins · +${xp} XP`;
  earn('match',xp);
}
