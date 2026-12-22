const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const rules=require('../customs.rules.json').rules;
test('gift catalog and simulated RTDB jersey authorization agree',()=>{
  const source=fs.readFileSync('js/customs.js','utf8');
  const {giftCatalog,giftAdminUid,lightUid}=vm.runInNewContext(source.split('const adminOpen')[0]+';({giftCatalog,giftAdminUid,lightUid})');
  assert.equal(new Set(Object.values(giftCatalog)).size,15);
  const check=new vm.Script("String.prototype.matches=function(re){return re.test(this)};"+rules.customGifts.$uid.$kit['.write']);
  const accessories=vm.runInNewContext(fs.readFileSync('js/wardrobe.js','utf8').split('const wardrobe=')[0]+';Object.keys(lightGear)');
  assert.equal(accessories.length,8);
  for(const uid of [giftAdminUid,lightUid,'visitor'])for(const key of [...Object.keys(giftCatalog),...accessories,'invalid']){
    const context={auth:{uid},$kit:key,$uid:'target',root:{child(){return this},exists:()=>true},data:{exists:()=>false},newData:{val:()=>true}};
    assert.equal(check.runInNewContext(context),uid===giftAdminUid?key!=='invalid':uid===lightUid&&(key==='lightFan'||accessories.includes(key)));
    context.data.exists=()=>true;
    assert.equal(check.runInNewContext(context),false);
  }
});
