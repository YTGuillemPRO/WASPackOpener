const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const source=fs.readFileSync('js/cloud.js','utf8');
const game={coins:810,club:[{id:'p1',finish:'rainbow'},{id:'p1'}],pass:{owned:[0],xp:400},wardrobe:{look:{Hats:1}},team:['p1']};
const ctx=vm.createContext({PLAYERS:[{id:'p1'}]});vm.runInContext(source,ctx);
test('save roundtrip preserves duplicates, finishes and progression without auth state',()=>{
  const payload=ctx.packProgress({...game,loggedIn:true,userName:'test',_sync:{dirty:true}});
  assert.deepEqual(JSON.parse(JSON.stringify(ctx.unpackProgress(payload))),game);
  assert.throws(()=>ctx.unpackProgress(payload.replaceAll('p1','unknown')));
});
test('new device and offline divergence never silently overwrite a cloud save',()=>{
  const decide=ctx.syncDecision;
  assert.equal(decide(undefined,1),'conflict');assert.equal(decide(undefined,null),'upload');
  assert.equal(decide({revision:1,dirty:true},2),'conflict');assert.equal(decide({revision:1},2),'load');
  assert.equal(decide({revision:1,dirty:true},1),'upload');assert.equal(decide({revision:2},2),'ready');
});
test('two clients: first upload, explicit import and automatic clean reload',async()=>{
  let remote=null;
  function client(state){
    const nodes={},store={},user={uid:'test'};
    const ref={on:(e,fn)=>fn({val:()=>remote}),transaction:async fn=>{remote=fn(remote);return {committed:true,snapshot:{val:()=>remote}}}};
    const c=vm.createContext({S:state,PLAYERS:ctx.PLAYERS,currentUser:user,db:{ref:()=>ref},legacyKey:'old',LS_KEY:'save',document:{getElementById:k=>nodes[k]??={showModal(){this.open=true}}},localStorage:{getItem:()=>user.uid,setItem:(k,v)=>store[k]=JSON.parse(v)},location:{reload(){store.loaded=true}},clearTimeout,confirm:()=>true});
    vm.runInContext(source+';startCloud(currentUser)',c);return {nodes,store};
  }
  client({...game});await new Promise(setImmediate);assert.equal(remote.revision,1);
  const phone=client({...game,coins:500});assert.ok(phone.nodes.cloudBox.open);phone.nodes.cloudLoad.onclick();
  assert.equal(phone.store.save.coins,810);assert.equal(phone.store['save:previous'].coins,500);
  remote={revision:2,payload:ctx.packProgress({...game,coins:999})};
  assert.equal(client(phone.store.save).store.save.coins,999);
});
