const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm');
function client(uid){
  const elements={};
  const element=()=>({style:{setProperty(){}},children:[],lastElementChild:{},setAttribute(){},append(b){this.children.push(b)},replaceChildren(){this.children=[]},close(){this.open=false},showModal(){this.open=true},click(){this.onclick()}});
  const document={getElementById:id=>elements[id]??=element(),createElement:element};
  const ctx=vm.createContext({document,currentUser:{uid},room:{active:true,online:true,ready:true},player:{group:{position:{set(){}}}},otherPlayers:{},removeAvatar(){},resetDuel(){},publishPlayer(){},statusLobby(){},island:{theme(){},meet(x,z){ctx.destination=[x,z]}}});
  vm.runInContext(fs.readFileSync('js/servers.js','utf8'),ctx);
  return {ctx,elements};
}
test('friends can find each other across rooms and join the latest position',()=>{
  const a=client('a'),b=client('b');
  const all={a:{x:0,z:1,name:'A'},b:{x:7,z:5,name:'B',server:1}};
  b.elements.serverList.children[1].click();
  assert.deepEqual(Object.keys(a.ctx.serverPeers(all)),['a']);
  assert.deepEqual(Object.keys(b.ctx.serverPeers(all)),['b']);
  a.elements.serverMenu.click();
  all.b.x=10;a.ctx.serverPeers(all);
  a.elements.islandFriends.children[0].click();
  assert.deepEqual(a.ctx.destination,[10,5]);
  all.a.server=1;
  for(const c of [a,b])assert.deepEqual(Object.keys(c.ctx.serverPeers(all)),['a','b']);
  a.ctx.clearDirectory();assert.equal(a.elements.islandFriends.children.length,0);
});
