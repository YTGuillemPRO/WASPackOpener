// Run with: node --test tests/legends.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
function fixture(){
  const S={coins:0,club:[]};
  const context=vm.createContext({S,document:{getElementById:()=>({dataset:{},replaceChildren(){}}),querySelector:()=>null},
    setInterval(){},confirm:()=>true,save:()=>true,renderClub(){},renderCoins(){},showToast(){},
    revealPack(cards){S.club.push(...cards);},wardrobe:{owned:[]},favorites:new Set()});
  for(const name of ['data','legends','trading'])vm.runInContext(fs.readFileSync(path.join(__dirname,'../js/'+name+'.js'),'utf8'),context);
  return code=>vm.runInContext(code,context);
}
test('a daily reward cannot be collected twice, even across a seven-day cycle',()=>{
  const run=fixture();
  run('claimDay(); claimDay()');assert.equal(run('S.coins'),500);
  for(let i=1;i<7;i++)run('legends.lastDay=null; claimDay(); claimDay()');
  assert.equal(run('legends.days'),7);assert.equal(run('S.club.length'),9);
  assert.equal(run('wardrobe.owned[0]'),'Boots4');
});
test('evolution consumes only extras, caps at five stars and keeps base ratings unchanged',()=>{
  const run=fixture();
  run('S.club=Array(11).fill(PLAYERS[5]); for(let n=0;n<6;n++) evolve("p6")');
  assert.equal(run('S.club.length'),1);assert.equal(run('legends.stars.p6'),4);
  assert.equal(run('PLAYERS[5].rating'),7900);assert.equal(run('upgraded(PLAYERS[5]).rating'),10010);
});
test('promotion bonuses are paid once, trophies never go negative',()=>{
  const run=fixture();
  run('scoreRank("loss")');assert.equal(run('seasonRank().points'),0);
  run('for(let i=0;i<3;i++)scoreRank("win");scoreRank("loss");scoreRank("loss");scoreRank("win")');
  assert.equal(run('S.coins'),500);assert.equal(run('division()'),1);
});
test('reserved cards are restored or delivered once, favorites are protected',()=>{
  const run=fixture();
  run('S.club=[PLAYERS[0],PLAYERS[0]]; const offer={key:"demo",give:"p1",take:"p2"};favorites.add("p1")');
  assert.equal(run('reserveTrade(offer)'),false);
  run('favorites.clear();reserveTrade(offer);settleTrade("demo",false)');
  assert.equal(run('S.club.length'),2);
  run('reserveTrade(offer);settleTrade("demo",true);settleTrade("demo",true)');
  assert.equal(run('S.club.map(c=>c.id).join()'),'p1,p2');
});
test('festive players stay in their own packs and all pools match their ranges',()=>{
  const run=fixture();
  assert.equal(run('PLAYERS.filter(p=>p.series).length'),9);
  assert.equal(run('new Set(PLAYERS.map(p=>p.id)).size'),17);
  assert.equal(run(`Object.values(PACKS).every(pack=>{
    const pool=packPool(pack);
    return pool.length>=3 && pool.every(p=>p.rating>=pack.min && p.rating<=pack.max && (!p.series || p.series===pack.series));
  })`),true);
  assert.equal(run('packPool(PACKS.ice).length'),5);
  assert.equal(run('packPool(PACKS.holly).length'),4);
  assert.equal(run('packPool(PACKS.aurora).length'),3);
});
