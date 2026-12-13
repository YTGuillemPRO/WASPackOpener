/* ============================================================
   WAS PACK OPENER — data (js/data.js)
   ============================================================ */

// TUS JUGADORES
// Asegúrate de tener las fotos en tu carpeta "images/" (ej. images/xavaro.png)
const PLAYERS = [
  { id: 'p1', name: 'XAVARO', pos: 'ST', rating: 5500, image: 'images/xavaro.png', pac: 99, pas: 99, sho: 99, def: 99 },
  { id: 'p2', name: 'SPYZO', pos: 'CAM', rating: 2400, image: 'images/spyzo.png', pac: 95, pas: 95, sho: 95, def: 80 },
  { id: 'p3', name: 'JACKPOTT2012', pos: 'CM', rating: 3000, image: 'images/jackpot.png', pac: 96, pas: 96, sho: 96, def: 85 },
  { id: 'p4', name: 'LIL NEYNEY', pos: 'LW', rating: 17500, image: 'images/neyney.png', pac: 99, pas: 99, sho: 99, def: 99 },
  { id: 'p5', name: 'CRUZ.WAS', pos: 'ST', rating: 500, image: 'images/cruz.png', pac: 494, pas: 245, sho: 478, def: 784 },
  { id: 'p6', name: 'LIGHT.WAS', pos: 'ST', rating: 7800, image: 'images/light.png', pac: 99, pas: 99, sho: 99, def: 99 },
  
  // Jugadores de relleno para que los sobres tengan variedad
  { id: 'p7', name: 'RUBY_PLAYER', pos: 'GK', rating: 800, image: 'images/mod1.png', pac: 70, pas: 70, sho: 70, def: 90 },
  { id: 'p8', name: 'GOLD_PLAYER', pos: 'CB', rating: 1500, image: 'images/mod1.png', pac: 80, pas: 80, sho: 80, def: 85 },
  { id: 'p9', name: 'DIAMOND_BOT', pos: 'CDM', rating: 2500, image: 'images/booster1.png', pac: 85, pas: 85, sho: 85, def: 85 },
  { id: 'p10', name: 'PURPLE_VIP', pos: 'CM', rating: 3500, image: 'images/jackpot.png', pac: 90, pas: 90, sho: 90, def: 90 }
];

// LOS PAQUETES
// "color" define el color del brillo metálico del sobre 3D
const PACKS = {
  bronze: { title: 'RUBY PACK', cost: 500, color: '#ff4d4d' },
  gold: { title: 'GOLD PACK', cost: 1500, color: '#d4af37' },
  elite: { title: 'EMERALD PACK', cost: 3000, color: '#69f0ae' }
};

// LÓGICA EXACTA DE RAREZAS (Basado en tu mensaje)
function getTier(rating) {
  if (rating < 1000) return 'ruby';        // 1 - 1k
  if (rating < 2000) return 'gold';        // 1k - 2k
  if (rating < 3000) return 'diamond';     // 2k - 3k
  if (rating < 4000) return 'purple';      // 3k - 4k
  if (rating < 5000) return 'emerald';     // 4k - 5k
  return 'special';                        // 5k+ (Legendario)
}

// FUNCIÓN AUXILIAR (Por si se necesitan estadísticas extra)
function fillStats(p) { 
  if(!p.pac) p.pac=70; 
  if(!p.sho) p.sho=70; 
  if(!p.pas) p.pas=70; 
  if(!p.dri) p.dri=70; 
  if(!p.def) p.def=70; 
  if(!p.phy) p.phy=70;
  return p;
}
