/* ============================================================
   WAS CARD OPENER v5 — data: real roster, rarities & packs
   (js/data.js)
   Roster policy: REAL players only. The 11 below come from the
   community capture; the rest is whatever you add to PLAYERS
   in js/config.js (Discord submissions). No invented cards.
   ============================================================ */

/* Deterministic stats for players who didn't send the 6 in-game
   stats — same name always gets the same numbers. */
function fillStats(p){let h=0;for(const ch of String(p.name))h=(h*31+ch.charCodeAt(0))>>>0;const base=p.rating;const rnd=()=>{h=(h*1103515245+12345)>>>0;return (h>>>16)%1000/1000};const clamp=v=>Math.max(20,Math.min(99,v));const off={pac:-5,sho:-4,pas:-5,dri:-5,def:-14,phy:-6};['pac','sho','pas','dri','def','phy'].forEach(k=>{if(!p[k])p[k]=clamp(Math.min(base,99)+off[k]+Math.round(rnd()*14-4));});if(p.pos==='GK'){p.pac=clamp(base-20);p.sho=clamp(base-25);p.pas=clamp(base-10);p.dri=clamp(base-20);p.def=clamp(base-5);p.phy=clamp(base);}return p;}

/* Real players captured from the community screenshots */
const SEED=[
 {id:'p1',name:'CAPTURED_RAPTURE',pos:'LW',rating:86,pac:88,sho:79,pas:74,dri:87,def:32,phy:56},
 {id:'p2',name:'MARGO5',pos:'ST',rating:87,pac:90,sho:88,pas:72,dri:84,def:38,phy:76},
 {id:'p3',name:'THE RHINO GAMER',pos:'CDM',rating:85,pac:71,sho:74,pas:80,dri:76,def:84,phy:85},
 {id:'p4',name:'ASHERRA',pos:'CAM',rating:84,pac:78,sho:80,pas:83,dri:85,def:44,phy:66},
 {id:'p5',name:'DESTROYERELFOW',pos:'CM',rating:89,pac:82,sho:85,pas:88,dri:89,def:70,phy:78},
 {id:'p6',name:'JUSTOMTV',pos:'RW',rating:88,pac:92,sho:86,pas:78,dri:90,def:40,phy:70},
 {id:'p7',name:'AHTRLANE',pos:'CB',rating:74,pac:70,sho:45,pas:62,dri:58,def:76,phy:74},
 {id:'p8',name:'JISSE088',pos:'CB',rating:87,pac:79,sho:60,pas:75,dri:72,def:88,phy:86},
 {id:'p9',name:'SADA',pos:'CB',rating:87,pac:81,sho:58,pas:74,dri:70,def:89,phy:84},
 {id:'p10',name:'JACKPOT',pos:'LB',rating:74,pac:79,sho:48,pas:66,dri:64,def:72,phy:70},
 {id:'p11',name:'QUESTIONABLE_GAMER',pos:'GK',rating:73,pac:52,sho:28,pas:52,dri:40,def:70,phy:75}
];

/* Community roster — built from the REAL players list in js/config.js */
const ROSTER=PLAYERS.map((a,i)=>{const p={id:'u'+i,name:String(a.name||'PLAYER').slice(0,20),pos:String(a.pos||'—').slice(0,3).toUpperCase(),rating:Math.max(1,Math.min(999999,Math.round(+a.rating||60)))};if(a.mod)p.mod=1;return fillStats(p);});

function catalog(){return SEED.concat(ROSTER);}

/* Rarities by OVR (the community standard):
   1–999 ruby · 1k–2k gold · 2k–3k diamond · 3k–4k amethyst ·
   4k–5k emerald · 5k+ icon */
const RARITIES=[
 {k:'ruby',n:'RUBY',min:1,sell:40},
 {k:'gold',n:'GOLD',min:1000,sell:120},
 {k:'diamond',n:'DIAMOND',min:2000,sell:300},
 {k:'amethyst',n:'AMETHYST',min:3000,sell:800},
 {k:'emerald',n:'EMERALD',min:4000,sell:2000},
 {k:'icon',n:'ICON',min:5000,sell:5000}
];
const RORDER=RARITIES.map(x=>x.k);
const RSHORT={ruby:'RUB',gold:'GLD',diamond:'DIA',amethyst:'AME',emerald:'EME',icon:'ICO'};
function rarity(p){const r=p.rating;let out='ruby';for(const x of RARITIES)if(r>=x.min)out=x.k;return out;}
function rarityIdx(k){return RORDER.indexOf(k);}
/* Big overalls (1k+) quick-sell for at least their rating in coins */
function sellValue(p){const b=RARITIES[rarityIdx(rarity(p))].sell;return p.rating>=1000?Math.max(b,p.rating):b;}

/* Packs — odds target a rarity; if the real roster has no card of
   that rarity yet, the pull falls to the best rarity below it.
   As your community submits 1k+/2k+ players, the packs fill up. */
const PACKS={
 bronze:{key:'bronze',title:'BRONZE PACK',desc:'4 cards · great to start',cost:200,n:4,rolls:[['ruby',82],['gold',15],['diamond',3]]},
 gold:{key:'gold',title:'GOLD PACK',desc:'5 cards · solid rarity hit',cost:500,n:5,rolls:[['ruby',40],['gold',42],['diamond',15],['amethyst',3]]},
 special:{key:'special',title:'SPECIAL PACK',desc:'5 cards · only for the brave',cost:1000,n:5,rolls:[['ruby',20],['gold',30],['diamond',30],['amethyst',17],['emerald',3]]}
};
