const PLAYERS = [
  { id: 'p1', name: 'XAVARO', pos: 'ST', rating: 5500, image: 'images/avatar.svg', fin: 99, pas: 99, sho: 99, def: 99 },
  { id: 'p2', name: 'SPYZO', pos: 'CAM', rating: 2400, image: 'images/avatar.svg', fin: 95, pas: 95, sho: 95, def: 80 },
  { id: 'p3', name: 'JACKPOTT2012', pos: 'CM', rating: 3000, image: 'images/cards/jackpot.webp', fin: 96, pas: 96, sho: 96, def: 85 },
  { id: 'p4', name: 'LIL NEYNEY', pos: 'LW', rating: 17500, image: 'images/cards/neyney.webp', fin: 99, pas: 99, sho: 99, def: 99 },
  { id: 'p5', name: 'CRUZ.WAS', pos: 'ST', rating: 500, image: 'images/cards/cruz.webp', fin: 494, pas: 245, sho: 478, def: 784 },
  { id: 'p6', name: 'LIGHT.WAS', edition: 'JCC', pos: 'CM', rating: 7900, image: 'images/cards/light.webp', fin: 7600, pas: 3400, sho: 7000, def: 13500 },
  { id: 'p7', name: 'RUBY_PLAYER', pos: 'GK', rating: 800, image: 'images/avatar.svg', fin: 70, pas: 70, sho: 70, def: 90 },
  { id: 'p8', name: 'GOLD_PLAYER', pos: 'CB', rating: 1500, image: 'images/avatar.svg', fin: 80, pas: 80, sho: 80, def: 85 }
];

// TUS 5 MODELOS EXACTOS
const PACKS = {
  ruby: { min: 500, max: 1500, title: 'RUBY PACK', cost: 500, cover: 'images/pack_cover_ruby.webp', model: 'models/lite/we_are_soccer_ruby.glb' },
  gold: { min: 800, max: 2400, title: 'GOLD PACK', cost: 1500, cover: 'images/pack_cover_gold.webp', model: 'models/lite/we_are_soccer_gold.glb' },
  emerald: { min: 1500, max: 5500, title: 'EMERALD PACK', cost: 3000, cover: 'images/pack_cover_emerald.webp', model: 'models/lite/we_are_soccer_emerald.glb' },
  purple: { min: 3000, max: 7900, title: 'PURPLE PACK', cost: 4000, cover: 'images/pack_cover_purple.webp', model: 'models/lite/we_are_soccer_purple.glb' },
  ice: { min: 5500, max: 17500, title: 'ICE PACK', cost: 5000, cover: 'images/pack_cover_ice.webp', model: 'models/lite/we_are_soccer_ice.glb' }
};

function getTier(rating) {
  if (rating < 1000) return 'ruby';
  if (rating < 2000) return 'gold';
  if (rating < 3000) return 'diamond';
  if (rating < 4000) return 'purple';
  if (rating < 5000) return 'emerald';
  return 'special';
}

function packPool({min, max}) {
  return PLAYERS.filter(p => p.rating >= min && p.rating <= max);
}
function drawPack(pack) {
  const pool = packPool(pack);
  return Array.from({length:3}, () => pool[Math.floor(Math.random()*pool.length)]);
}
