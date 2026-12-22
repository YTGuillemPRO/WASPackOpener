const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
function runGame(){
  const context=vm.createContext({S:{coins:0},panel:{addEventListener(){}},document:{getElementById:()=>({replaceChildren(){},append(){}})}});
  const run=code=>vm.runInContext(code,context);
  for(const f of ['data','career'])run(fs.readFileSync(`js/${f}.js`,'utf8'));
  return run;
}
test('ten rounds, six clubs and two games per pairing; promotion and relegation',()=>{
  const run=runGame(),pairs={};
  for(let week=0;week<10;week++){
    const matches=run(`fixtures(${week})`);assert.equal(new Set(matches.flat()).size,6);
    for(const pair of matches){const k=pair.sort().join();pairs[k]=(pairs[k]||0)+1;}
  }
  assert.equal(Object.keys(pairs).length,15);assert.ok(Object.values(pairs).every(n=>n===2));
  run(`for(let i=0;i<10;i++)settleCareer({},'win')`);assert.equal(run('career.tier'),2);
  run(`for(let i=0;i<10;i++)settleCareer({},'loss')`);assert.equal(run('career.tier'),3);
});
test('Champions elimination resets progress; three wins award one title',()=>{
  const run=runGame();run(`for(const r of ['win','loss','win','win','win'])settleCareer({competition:'champions'},r)`);
  assert.equal(run('career.titles'),1);assert.equal(run('S.coins'),4000);
});
test('special cards retain player IDs, boosted rarity is reflected in weights',()=>{
  const run=runGame();assert.ok(run('oddsWeight(PLAYERS[4])>oddsWeight(PLAYERS[3])'));
  assert.ok(run(`drawPack(PACKS.rainbow).every(p=>p.finish==='rainbow'&&PLAYERS.some(c=>c.id===p.id))`));
});
