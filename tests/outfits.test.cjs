const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
test('outfits require current ownership of both the jersey and every accessory',()=>{
  const context={availableKits:()=>[0,15],gear:{Boots:[[],[]]},ownsGear:()=>true};
  const check=vm.runInNewContext(fs.readFileSync('js/outfits.js','utf8').split('(() =>')[0]+';canWearPreset',context);
  const fit={kit:15,look:{Boots:1}};
  assert.ok(check(fit));
  assert.ok(!check({...fit,kit:16}));
  assert.ok(!check({...fit,look:{Boots:999}}));
  context.ownsGear=()=>false;
  assert.ok(!check(fit));
});
