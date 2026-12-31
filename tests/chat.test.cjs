const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const clean=vm.runInNewContext(fs.readFileSync('js/chat.js','utf8').split('(() =>')[0]+';cleanChat');
test('filter handles accents, leetspeak, spacing and word boundaries',()=>{
  assert.equal(clean('Hey, F.U.C.K! mierda cabrón sh1t'),'Hey, ***! *** *** ***');
  assert.equal(clean('p\u200buta hijo de puta'),'*** ***');
  assert.equal(clean('Classic pass, computadora!'),'Classic pass, computadora!');
});
test('chat rules restrict writers and apply a per-account cooldown',()=>{
  const rules=require('../customs.rules.json').rules.worldChat;
  const check=new vm.Script(rules.$uid['.write']);
  const ctx={auth:{uid:'a'},$uid:'a',now:4000,data:{exists:()=>true,child:()=>({val:()=>1000})},newData:{exists:()=>true}};
  assert.equal(check.runInNewContext(ctx),true);
  assert.equal(check.runInNewContext({...ctx,now:3999}),false);
  assert.equal(check.runInNewContext({...ctx,$uid:'b'}),false);
});
