const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const rules=require('../customs.rules.json').rules;
test('gift catalog and simulated RTDB jersey authorization agree',()=>{
  const source=fs.readFileSync('js/customs.js','utf8');
  const {giftCatalog,giftAdminUid,lightUid,spyzoUid,jackpotUid}=vm.runInNewContext(source.split('const adminOpen')[0]+';({giftCatalog,giftAdminUid,lightUid,spyzoUid,jackpotUid})');
  assert.equal(new Set(Object.values(giftCatalog)).size,17);
  const check=new vm.Script("String.prototype.matches=function(re){return re.test(this)};"+rules.customGifts.$uid.$kit['.write']);
  const accessories=vm.runInNewContext(fs.readFileSync('js/wardrobe.js','utf8').split('const wardrobe=')[0]+';Object.keys(lightGear)');
  assert.equal(accessories.length,8);
  for(const uid of [giftAdminUid,lightUid,spyzoUid,jackpotUid,'visitor'])for(const key of [...Object.keys(giftCatalog),...accessories,'spyzoBoots','spyzoCap','spyzoSocks','spyzoGuards','jackpotHat','jackpotBoots','invalid']){
    const context={auth:{uid},$kit:key,$uid:'target',root:{child(){return this},exists:()=>true},data:{exists:()=>false},newData:{exists:()=>true,val:()=>true}};
    assert.equal(check.runInNewContext(context),uid===giftAdminUid?key!=='invalid':uid===jackpotUid?key.startsWith('jackpot'):uid===spyzoUid?key.startsWith('spyzo'):uid===lightUid&&(key==='lightFan'||accessories.includes(key)));
    context.data.exists=()=>true;
    assert.equal(check.runInNewContext(context),false);
  }
});
test('only the owner can grant or revoke Custom and JCC, never role badges',()=>{
  const source=fs.readFileSync('js/customs.js','utf8');
  const roles=vm.runInNewContext(source.split('const adminOpen')[0]+';[giftAdminUid,lightUid,spyzoUid,jackpotUid]');
  const check=new vm.Script('String.prototype.matches=function(re){return re.test(this)};'+rules.customGifts.$uid.$kit['.write']);
  for(const uid of [...roles,'visitor'])for(const key of ['badgeCustom','badgeJcc','badgeOwner','badgeSpyzo','badgeLight','badgeJackpot'])for(const value of [true,null,false]){
    const ctx={auth:{uid},$kit:key,$uid:'target',root:{child(){return this},exists:()=>true},data:{exists:()=>value===null},newData:{exists:()=>value!==null,val:()=>value}};
    assert.equal(check.runInNewContext(ctx),uid===roles[0] && ['badgeCustom','badgeJcc'].includes(key) && value!==false);
  }
});
test('waiting for ownership never replaces the saved jersey with the fallback',()=>{
  const src=fs.readFileSync('js/customs.js','utf8');
  const ctx={pass:{owned:[0],kit:15},kits:Array.from({length:19},(_,i)=>['Kit',i]),currentUser:{uid:'visitor'},player:{},mannequin:{},wearJersey:(a,color)=>a.color=color};
  vm.runInNewContext(src.split('const adminOpen')[0]+'let giftInventory=[];'+src.slice(src.indexOf('function availableKits'),src.indexOf('// Charge around')),ctx);
  ctx.refreshJersey();assert.equal(ctx.player.color,0);assert.equal(ctx.pass.kit,15);
  vm.runInNewContext('giftInventory=[15];refreshJersey()',ctx);
  assert.equal(ctx.player.color,15);assert.equal(ctx.mannequin.color,15);
});
test('Eclipse cosmetics are reserved for the owner, even with copied outfit IDs',()=>{
  const src=fs.readFileSync('js/wardrobe.js','utf8').split('const wardrobe=')[0];
  const {eclipse,verifiedLook}=vm.runInNewContext(src+';({eclipse,verifiedLook})',{giftAdminUid:'owner'});
  assert.deepEqual(Object.values(verifiedLook(eclipse,'owner')),Object.values(eclipse));
  assert.deepEqual(Object.values(verifiedLook(eclipse,'visitor')),[0,0,0,0]);
});
