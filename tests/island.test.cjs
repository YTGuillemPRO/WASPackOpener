const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const THREE=require('../vendor/three.min.js');
test('coast scenery preserves 14 stops across themes and quality settings',()=>{
  const noop=()=>{},gradient={addColorStop:noop};
  const brush=new Proxy({createRadialGradient:()=>gradient,createLinearGradient:()=>gradient},{get:(obj,k)=>obj[k]||noop});
  const node={getContext:()=>brush,querySelector:()=>node,append:noop,style:{},addEventListener:noop};
  for(const quality of ['Low','High']){
    const scene=new THREE.Scene(),ctx=vm.createContext({THREE,scene,legends:{quality},activeServer:0,window:node,document:{createElement:()=>node},cabinets:Array(6).fill({}),islandServers:Array(3).fill({sea:123,colors:Array(5).fill('#ffeedd')})});
    vm.runInContext(fs.readFileSync('js/island.js','utf8'),ctx);
    const map=ctx.buildIsland(()=>new THREE.Mesh(),node,node);
    assert.equal(map.stops.length,14);map.theme(1);map.theme(2);
    for(const mesh of scene.children.filter(m=>m.instanceMatrix))assert.ok(mesh.instanceMatrix.array.every(Number.isFinite));
  }
});
