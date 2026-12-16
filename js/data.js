const PLAYERS = [
  { id: 'p1', name: 'XAVARO', pos: 'ST', rating: 5500, image: 'images/avatar.svg', pas: 99, sho: 99, def: 99 },
  { id: 'p2', name: 'SPYZO', pos: 'CAM', rating: 2400, image: 'images/avatar.svg', pas: 95, sho: 95, def: 80 },
  { id: 'p3', name: 'JACKPOTT2012', pos: 'CM', rating: 3000, image: 'images/jackpot.webp', pas: 96, sho: 96, def: 85 },
  { id: 'p4', name: 'LIL NEYNEY', pos: 'LW', rating: 17500, image: 'images/neyney.webp', pas: 99, sho: 99, def: 99 },
  { id: 'p5', name: 'CRUZ.WAS', pos: 'ST', rating: 500, image: 'images/cruz.webp', pas: 245, sho: 478, def: 784 },
  { id: 'p6', name: 'LIGHT.WAS', pos: 'ST', edition: 'JCC', rating: 7900, image: 'images/light.webp', pas: 99, sho: 99, def: 99 },
  { id: 'p7', name: 'RUBY_PLAYER', pos: 'GK', rating: 800, image: 'images/avatar.svg', pas: 70, sho: 70, def: 90 },
  { id: 'p8', name: 'GOLD_PLAYER', pos: 'CB', rating: 1500, image: 'images/avatar.svg', pas: 80, sho: 80, def: 85 }
];

// TUS 5 MODELOS EXACTOS
const PACKS = {
  ruby: { title: 'RUBY PACK', cost: 500, cover: 'images/pack_cover_ruby.webp', model: 'models/lite/we_are_soccer_ruby.glb' },
  gold: { title: 'GOLD PACK', cost: 1500, cover: 'images/pack_cover_gold.webp', model: 'models/lite/we_are_soccer_gold.glb' },
  emerald: { title: 'EMERALD PACK', cost: 3000, cover: 'images/pack_cover_emerald.webp', model: 'models/lite/we_are_soccer_emerald.glb' },
  purple: { title: 'PURPLE PACK', cost: 4000, cover: 'images/pack_cover_purple.webp', model: 'models/lite/we_are_soccer_purple.glb' },
  ice: { title: 'ICE PACK', cost: 5000, cover: 'images/pack_cover_ice.webp', model: 'models/lite/we_are_soccer_ice.glb' }
};

function getTier(rating) {
  if (rating < 1000) return 'ruby';
  if (rating < 2000) return 'gold';
  if (rating < 3000) return 'diamond';
  if (rating < 4000) return 'purple';
  if (rating < 5000) return 'emerald';
  return 'special';
}
