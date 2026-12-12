/* ============================================================
   WAS PACK OPENER — data & parsers (js/data.js)
   ============================================================ */
/*__PARSER_START__*/
const ALIAS={name:['name','nombre','jugador','player','gamertag','usuario','username'],pos:['pos','position','posicion','posición','role','rol'],rating:['rating','overall','media','ovr','valoracion','valoración','general'],pac:['pac','pace','ritmo','velocidad','vel'],sho:['sho','shooting','tiro','disparo','tiros'],pas:['pas','passing','pase','pases'],dri:['dri','dribbling','regate','regates','dribles'],def:['def','defending','defensa','defensas'],phy:['phy','physical','fisico','físico','fuerza'],special:['special','especial','icon','hero','heroe','rare','raro']};
function normKey(s){return String(s==null?'':s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim()}
function parseCSV(text){const rows=[];let row=[],cell='',q=false;text=String(text).replace(/\r\n?/g,'\n');for(let i=0;i<text.length;i++){const c=text[i];if(q){if(c==='"'){if(text[i+1]==='"'){cell+='"';i++;}else q=false;}else cell+=c;}else if(c==='"')q=true;else if(c===','){row.push(cell);cell='';}else if(c==='\n'){row.push(cell);cell='';if(row.some(x=>x.trim()!==''))rows.push(row);row=[];}else cell+=c;}row.push(cell);if(row.some(x=>x.trim()!==''))rows.push(row);return rows;}
function pickField(obj,keys,custom){if(custom){const k=Object.keys(obj).find(k=>normKey(k)===normKey(custom));if(k!==undefined&&obj[k]!==undefined&&obj[k]!=='')return obj[k];}const map={};for(const k of Object.keys(obj))map[normKey(k)]=obj[k];for(const key of keys){if(map[normKey(key)]!==undefined&&map[normKey(key)]!=='')return map[normKey(key)];}return undefined;}
function num(v){const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:Math.max(1,Math.min(99,Math.round(n)))}
function numR(v){const n=parseFloat(String(v).replace(',','.'));return isNaN(n)?null:Math.max(1,Math.min(999999,Math.round(n)))}
function extractArray(obj,listKey){if(Array.isArray(obj))return obj;if(listKey){const k=Object.keys(obj).find(k=>normKey(k)===normKey(listKey));if(k&&Array.isArray(obj[k]))return obj[k];}for(const k of Object.keys(obj)){if(Array.isArray(obj[k]))return obj[k];}return null;}
function fillStats(p){let h=0;for(const ch of String(p.name))h=(h*31+ch.charCodeAt(0))>>>0;const base=p.rating;const rnd=()=>{h=(h*1103515245+12345)>>>0;return (h>>>16)%1000/1000};const clamp=v=>Math.max(20,Math.min(99,v));const off={pac:-5,sho:-4,pas:-5,dri:-5,def:-14,phy:-6};['pac','sho','pas','dri','def','phy'].forEach(k=>{if(!p[k])p[k]=clamp(base+off[k]+Math.round(rnd()*14-4));});if(p.pos==='GK'){p.pac=clamp(base-20);p.sho=clamp(base-25);p.pas=clamp(base-10);p.dri=clamp(base-20);p.def=clamp(base-5);p.phy=clamp(base);}return p;}
function mapToPlayer(raw,i,mp){const row={};for(const k of Object.keys(raw))row[k]=raw[k];const name=pickField(row,ALIAS.name,mp&&mp.name);if(name===undefined||String(name).trim()==='')return null;const stats={};['pac','sho','pas','dri','def','phy'].forEach(k=>{stats[k]=num(pickField(row,ALIAS[k],mp&&mp[k]))});let rating=numR(pickField(row,ALIAS.rating,mp&&mp.rating));if(rating===null){const vals=Object.values(stats).filter(v=>v!==null);rating=vals.length?Math.round(vals.reduce((a,b)=>a+b,0)/vals.length):60;}let pos=pickField(row,ALIAS.pos,mp&&mp.pos);pos=pos?String(pos).toUpperCase().slice(0,3):'--';const sp=pickField(row,ALIAS.special,mp&&mp.special);const special=['si','sí','true','1','yes','y'].includes(String(sp).toLowerCase());const p={id:'a'+i+'_'+String(name).toLowerCase().replace(/[^a-z0-9]/g,''),name:String(name).trim().slice(0,20),pos,rating};if(special)p.special=1;['pac','sho','pas','dri','def','phy'].forEach(k=>{if(stats[k]!==null)p[k]=stats[k];});return fillStats(p);}
function parseSheetCSV(text){const rows=parseCSV(text);if(!rows.length)return [];const head=rows[0];const objs=rows.slice(1).map(r=>{const o={};head.forEach((h,i)=>{if(normKey(h))o[h.trim()]=(r[i]!==undefined?r[i]:'').trim();});return o;});return objs.map((o,i)=>mapToPlayer(o,i,null)).filter(Boolean);}
/*__PARSER_END__*/

const POSITIONS=['GK','LB','CB','RB','CDM','CM','CAM','LW','RW','ST'];

const SEED=[
 {id:'p1',name:'CAPTURED_RAPTURE',pos:'LW',rating:86,special:1,pac:88,sho:79,pas:74,dri:87,def:32,phy:56},
 {id:'p2',name:'MARGO5',pos:'ST',rating:87,pac:90,sho:88,pas:72,dri:84,def:38,phy:76},
 {id:'p3',name:'THE RHINO GAMER',pos:'CDM',rating:85,pac:71,sho:74,pas:80,dri:76,def:84,phy:85},
 {id:'p4',name:'ASHERRA',pos:'CAM',rating:84,pac:78,sho:80,pas:83,dri:85,def:44,phy:66},
 {id:'p5',name:'DESTROYERELFOW',pos:'CM',rating:89,special:1,pac:82,sho:85,pas:88,dri:89,def:70,phy:78},
 {id:'p6',name:'JUSTOMTV',pos:'RW',rating:88,pac:92,sho:86,pas:78,dri:90,def:40,phy:70},
 {id:'p7',name:'AHTRLANE',pos:'CB',rating:74,pac:70,sho:45,pas:62,dri:58,def:76,phy:74},
 {id:'p8',name:'JISSE088',pos:'CB',rating:87,special:1,pac:79,sho:60,pas:75,dri:72,def:88,phy:86},
 {id:'p9',name:'SADA',pos:'CB',rating:87,special:1,pac:81,sho:58,pas:74,dri:70,def:89,phy:84},
 {id:'p10',name:'JACKPOT',pos:'LB',rating:74,pac:79,sho:48,pas:66,dri:64,def:72,phy:70},
 {id:'p11',name:'QUESTIONABLE_GAMER',pos:'GK',rating:73,pac:52,sho:28,pas:52,dri:40,def:70,phy:75}
];

const FILLER=[['GOLAZO_TV','ST',92,1],['TIKI_TAKA77','CM',83,0],['ELMURO_QUEST','CB',86,0],['CHISPITA_10','LW',80,0],['TANQUE_RUSSO','ST',77,0],['PEPON_UK','GK',81,0],['LAZER_PASE','CAM',79,0],['MURALLA_04','CB',72,0],['REY_DEL_CAMBIO','CM',76,0],['PICHICHI_XR','ST',88,1],['AIRE_PUROFC','RB',70,0],['DOBLE_PIVOTE','CDM',74,0],['KING_DEFENSOR','LB',68,0],['BRUJA_11','RW',75,0],['TIRO_LIBRE_VR','CM',71,0],['GATO_BLINDADO','GK',66,0],['FUEGO_AMIGO','ST',73,0],['PAUSA_Y_GOL','CAM',69,0],['SUB20_GOAT','CM',64,0],['MADRUGADOR_7','LW',67,0],['PARED_INFINITA','CB',63,0],['SALTAMONTES9','RB',61,0]].map((a,i)=>{const p={id:'f'+i,name:a[0],pos:a[1],rating:a[2]};if(a[3])p.special=1;return fillStats(p);});

/* Your first character — CRUZ (302 OVR) */
const CRUZ=fillStats({id:'cruz',name:'CRUZ',pos:'ST',rating:302,special:1,pac:97,sho:99,pas:94,dri:98,def:52,phy:90});

const PACKS={
 bronze:{key:'bronze',art:'bronze',title:'BRONZE PACK',desc:'4 cards · great to start',cost:200,rolls:[['bronze',78],['silver',20],['gold',2]],n:4},
 gold:{key:'gold',art:'gold',title:'GOLD PACK',desc:'5 cards · solid rarity hit',cost:500,rolls:[['silver',32],['gold',61],['special',7]],n:5},
 special:{key:'special',art:'special',title:'SPECIAL PACK',desc:'5 cards · only for the brave',cost:1000,rolls:[['gold',42],['special',58]],n:5}
};

const SELL={bronze:40,silver:80,gold:200,special:500};

const CPU_NAMES=['FC COMUNITY','VR UNITED','SC OPENERS','INTER WAS','CLUB ELEVEN','ATL. GOLAZO','DEP. DRIBBLE','REAL CANCHA'];

const NPCS=[
 {id:'novo',name:'NOVO',x:76,y:34,ring:'novo',line:'"CRUZ! You made it to the arena 🙌 Me and my mate were just warming up before the match. Here — take my boots and my shirt. You\'ll need them more than me out there."'},
 {id:'maxi',name:'MAXI',x:24,y:34,ring:'',line:'"I saw your first touch from across the lobby, mate. Clean. Take these coins and buy yourself a proper pack."'},
 {id:'lara',name:'LARA',x:50,y:24,ring:'',line:'"A squad without a league is just a friend list. Create one, drop the code in the Discord and let the standings talk."'}
];

const DISCORD_INVITE='https://discord.gg/p247z4XJWp';
