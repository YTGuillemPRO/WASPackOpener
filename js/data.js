const PLAYERS = [
  { id: 'p1', name: 'XAVARO', pos: 'ST', rating: 5500, image: 'images/avatar.svg', fin: 99, pas: 99, sho: 99, def: 99 },
  { id: 'p2', name: 'SPYZO', pos: 'CAM', rating: 2400, image: 'images/avatar.svg', fin: 95, pas: 95, sho: 95, def: 80 },
  { id: 'p3', name: 'JACKPOTT2012', pos: 'CM', rating: 3000, image: 'images/cards/jackpot.webp', fin: 96, pas: 96, sho: 96, def: 85 },
  { id: 'p4', name: 'LIL NEYNEY', pos: 'LW', rating: 17500, image: 'images/cards/neyney.webp', fin: 99, pas: 99, sho: 99, def: 99 },
  { id: 'p5', name: 'CRUZ.WAS', pos: 'ST', rating: 500, image: 'images/cards/cruz.webp', fin: 494, pas: 245, sho: 478, def: 784 },
  { id: 'p6', name: 'LIGHT.WAS', edition: 'JCC', pos: 'CM', rating: 7900, image: 'images/cards/light.webp', fin: 7600, pas: 3400, sho: 7000, def: 13500 },
  { id: 'p7', name: 'RUBY_PLAYER', pos: 'GK', rating: 800, image: 'images/avatar.svg', fin: 70, pas: 70, sho: 70, def: 90 },
  { id: 'p8', name: 'GOLD_PLAYER', pos: 'CB', rating: 1500, image: 'images/avatar.svg', fin: 80, pas: 80, sho: 80, def: 85 },
  ...[
    // Name, position, OVR, pack, shirt, hat, hair, skin, glasses, PAS, SHO, DEF
    ['FLURRY','GK',1200,'holly','#197c53',2,1,1,0,74,62,94],
    ['GINGER','RW',2100,'holly','#d73b21',1,1,0,1,88,93,77],
    ['JINGLE','CM',3400,'holly','#7c141f',3,3,2,0,97,89,90],
    ['NOEL','ST',4800,'holly','#ff2959',4,2,0,2,94,99,89],
    ['FROST','CB',8800,'ice','#277ad3',2,3,2,2,96,89,99],
    ['BLIZZARD','LW',12500,'ice','#31bed2',6,3,1,1,99,99,94],
    ['LUMEN','GK',9500,'aurora','#5a32ba',1,2,2,3,99,94,99],
    ['SOLSTICE','CM',13500,'aurora','#198677',5,1,1,0,99,98,98],
    ['POLARIS','ST',19900,'aurora','#832add',4,4,0,2,99,99,99]
  ].map(([name,pos,rating,series,shirt,Hats,Hair,Skin,Glasses,pas,sho,def],i)=>({
    id:`p${i+9}`,name,pos,rating,series,shirt,pas,sho,def,
    look:{Hats,Hair,Skin,Glasses,Boots:4,Socks:0},image:`images/cards/${name.toLowerCase()}.webp`
  })),
  // TOM's OVR is provisional until confirmed.
  {id:'p18',name:'LAMINE.TOM',edition:'JCC',pos:'RW',rating:7000,image:'images/avatar.svg',pas:94,sho:96,def:78},
  {id:'p19',name:'LAMINE.LUXIALDO',pos:'LW',rating:7400,image:'images/cards/luxialdo.webp',pas:96,sho:97,def:81}
];

// TUS 5 MODELOS EXACTOS
const PACKS = {
  ruby: { min: 500, max: 1500, title: 'RUBY PACK', cost: 500, cover: 'images/pack_cover_ruby.webp', model: 'models/lite/we_are_soccer_ruby.glb' },
  gold: { min: 800, max: 2400, title: 'GOLD PACK', cost: 1500, cover: 'images/pack_cover_gold.webp', model: 'models/lite/we_are_soccer_gold.glb' },
  emerald: { min: 1500, max: 5500, title: 'EMERALD PACK', cost: 3000, cover: 'images/pack_cover_emerald.webp', model: 'models/lite/we_are_soccer_emerald.glb' },
  purple: { min: 3000, max: 7900, title: 'PURPLE PACK', cost: 4000, cover: 'images/pack_cover_purple.webp', model: 'models/lite/we_are_soccer_purple.glb' },
  ice: { series:'ice', tone:'#95ecff', min: 5500, max: 17500, title: 'ICE PACK', cost: 5000, cover: 'images/pack_cover_ice.webp?v=classic1', model: 'models/lite/we_are_soccer_ice.glb?v=classic1' },
  holly:{series:'holly',tone:'#ffb689',min:1200,max:4800,title:'HOLLY PACK',cost:1800,cover:'images/pack_cover_holly.webp?v=classic1',model:'models/lite/we_are_soccer_holly.glb?v=classic1'},
  aurora:{series:'aurora',tone:'#86ffcf',min:9500,max:19900,title:'AURORA PACK',cost:8500,cover:'images/pack_cover_aurora.webp?v=classic1',model:'models/lite/we_are_soccer_aurora.glb?v=classic1'}
};

function getTier(rating) {
  if (rating < 1000) return 'ruby';
  if (rating < 2000) return 'gold';
  if (rating < 3000) return 'diamond';
  if (rating < 4000) return 'purple';
  if (rating < 5000) return 'emerald';
  return 'special';
}

for(const [key,base,cost,ids,tone] of [
  ['rainbow','emerald',3600,[2,3,1,6],'#53ffd9'],['creator','gold',4800,[3,6,18,4],'#ffd761'],
  ['mystery','purple',2100,[5,7,8,2,3,1,6,18,19,4],'#c686ff'],['retro','ruby',950,[5,7,8,2],'#ffe1ab'],
  ['galaxy','ice',7400,[1,6,4],'#928cff'],['free','gold',0,[5,7,8,2],'#9cf5be']]){
  const ratings=ids.map(id=>PLAYERS[id-1].rating);
  PACKS[key]={...PACKS[base],series:null,edition:key,ids,cost,tone,title:key.toUpperCase()+' PACK',min:Math.min(...ratings),max:Math.max(...ratings)};
}
function packPool({min, max, series,ids}) {
  if(ids)return ids.map(id=>PLAYERS[id-1]);
  return PLAYERS.filter(p => p.series ? p.series===series : (!series || series==='ice') && p.rating>=min && p.rating<=max);
}
function oddsWeight(p){return 1/Math.pow(p.rating,.85);}
function drawPack(pack) {
  const pool = packPool(pack);
  const sum=pool.reduce((n,p)=>n+oddsWeight(p),0);
  return Array.from({length:3},()=>{
    let roll=Math.random()*sum;
    const card=pool.find(p=>(roll-=oddsWeight(p))<=0)||pool[pool.length-1];
    return pack.edition?{...card,finish:pack.edition}:card;
  });
}
