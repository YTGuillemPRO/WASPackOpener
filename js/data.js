/* ============================================================
   WAS PACK OPENER — data & parsers (js/data.js)
   ============================================================ */
const POSITIONS=['GK','LB','CB','RB','CDM','CM','CAM','LW','RW','ST'];

// TUS JUGADORES REALES
const SEED=[
 {id:'p1', name:'Xavaro', pos:'ST', rating:5500, special:1, pac:99,sho:99,pas:99,dri:99,def:99,phy:99},
 {id:'p2', name:'Spyzo', pos:'CAM', rating:2400, special:1, pac:95,sho:95,pas:95,dri:95,def:80,phy:85},
 {id:'p3', name:'JackPott2012', pos:'CM', rating:3000, special:1, pac:96,sho:96,pas:96,dri:96,def:85,phy:88},
 {id:'p4', name:'Lil NEYNEY', pos:'LW', rating:17500, special:1, pac:99,sho:99,pas:99,dri:99,def:99,phy:99},
 {id:'p5', name:'joeycruz', pos:'ST', rating:302, special:1, pac:85,sho:80,pas:75,dri:82,def:40,phy:70}
];

const CRUZ=fillStats({id:'cruz',name:'CRUZ',pos:'ST',rating:302,special:1,pac:97,sho:99,pas:94,dri:98,def:52,phy:90});

// MÁS PAQUETES (no solo 3)
const PACKS={
 bronze:{key:'bronze',art:'bronze',title:'BRONZE PACK',desc:'4 cards',cost:200,rolls:[['bronze',80],['silver',20]],n:4},
 silver:{key:'silver',art:'silver',title:'SILVER PACK',desc:'4 cards',cost:400,rolls:[['silver',60],['gold',40]],n:4},
 gold:{key:'gold',art:'gold',title:'GOLD PACK',desc:'5 cards',cost:500,rolls:[['silver',20],['gold',70],['special',10]],n:5},
 special:{key:'special',art:'special',title:'SPECIAL PACK',desc:'5 cards',cost:1000,rolls:[['gold',40],['special',60]],n:5},
 diamond:{key:'diamond',art:'silver',title:'DIAMOND PACK',desc:'5 cards · 100% Special',cost:2500,rolls:[['special',100]],n:5},
 elite:{key:'elite',art:'gold',title:'ELITE PACK',desc:'3 cards · Super OVR',cost:5000,rolls:[['special',100]],n:3}
};

const SELL={bronze:40,silver:80,gold:200,special:500, diamond:1000, elite:2500};

const CPU_NAMES=['FC COMUNITY','VR UNITED','SC OPENERS','INTER WAS','CLUB ELEVEN','ATL. GOLAZO'];

const NPCS=[
 {id:'novo',name:'NOVO',x:76,y:34,ring:'novo',line:'"CRUZ! Toma mis botas y mi camiseta."'},
 {id:'maxi',name:'MAXI',x:24,y:34,ring:'',line:'"Toma estas monedas."'},
 {id:'lara',name:'LARA',x:50,y:24,ring:'',line:'"Crea una liga."'}
];

const DISCORD_INVITE='https://discord.gg/p247z4XJWp';
