const POSITIONS=['GK','LB','CB','RB','CDM','CM','CAM','LW','RW','ST'];

const SEED=[
 {id:'p1', name:'XAVARO', pos:'ST', rating:5500, special:1, image:'images/xavaro.png', pac:99,sho:99,pas:99,dri:99,def:99,phy:99},
 {id:'p2', name:'SPYZO', pos:'CAM', rating:2400, special:1, image:'images/spyzo.png', pac:95,sho:95,pas:95,dri:95,def:80,phy:85},
 {id:'p3', name:'JACKPOTT2012', pos:'CM', rating:3000, mod:1, image:'images/jackpot.png', pac:96,sho:96,pas:96,dri:96,def:85,phy:88},
 {id:'p4', name:'LIL NEYNEY', pos:'LW', rating:17500, special:1, image:'images/neyney.png', pac:99,sho:99,pas:99,dri:99,def:99,phy:99},
 {id:'p5', name:'CRUZ.WAS', pos:'ST', rating:302, special:1, image:'images/cruz.png', pac:494,sho:478,pas:245,dri:600,def:784,phy:500},
 // Mods & Boosters
 {id:'m1', name:'MOD_WAS', pos:'CM', rating:2800, mod:1, image:'images/mod1.png', pac:90,sho:90,pas:90,dri:90,def:90,phy:90},
 {id:'b1', name:'BOOSTER', pos:'ST', rating:9900, booster:1, image:'images/booster1.png', pac:99,sho:99,pas:99,dri:99,def:99,phy:99}
];

const CRUZ = SEED[4];
const FILLER=[];

const PACKS={
 bronze:{key:'bronze',art:'bronze',title:'BRONZE PACK',desc:'4 cards',cost:200,rolls:[['bronze',78],['silver',20],['gold',2]],n:4},
 gold:{key:'gold',art:'gold',title:'GOLD PACK',desc:'5 cards',cost:500,rolls:[['silver',32],['gold',61],['special',7]],n:5},
 booster:{key:'booster',art:'booster',title:'BOOSTER PACK',desc:'Server Boosters',cost:3500,rolls:[['booster',100]],n:1}
};

const SELL={bronze:40,silver:80,gold:200,special:500, mod:1000, booster:2500};
const CPU_NAMES=['FC COMUNITY','VR UNITED','SC OPENERS','INTER WAS'];
const NPCS=[ {id:'novo',name:'NOVO',x:76,y:34,line:'"CRUZ! Here."'} ];
const DISCORD_INVITE='';

function fillStats(p){ 
  if(!p.pac) p.pac=70; if(!p.sho) p.sho=70; if(!p.pas) p.pas=70; 
  if(!p.dri) p.dri=70; if(!p.def) p.def=70; if(!p.phy) p.phy=70;
  return p;
}
