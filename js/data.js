/* ============================================================
   WAS PACK OPENER — data & parsers (js/data.js)
   ============================================================ */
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

const POSITIONS=['GK','LB','CB','RB','CDM','CM','CAM','LW','RW','ST'];

// TUS JUGADORES (Asegúrate de tener las fotos en la carpeta images/)
const SEED=[
 {id:'p1',name:'XAVARO',pos:'ST',rating:5500,special:1,image:'images/xavaro.png',pac:99,sho:99,pas:99,dri:99,def:99,phy:99},
 {id:'p2',name:'SPYZO',pos:'CAM',rating:2400,special:1,image:'images/spyzo.png',pac:95,sho:95,pas:95,dri:95,def:80,phy:85},
 {id:'p3',name:'JACKPOTT2012',pos:'CM',rating:3000,special:1,image:'images/jackpot.png',pac:96,sho:96,pas:96,dri:96,def:85,phy:88},
 {id:'p4',name:'LIL NEYNEY',pos:'LW',rating:17500,special:1,image:'images/neyney.png',pac:99,sho:99,pas:99,dri:99,def:99,phy:99},
 {id:'p5',name:'CRUZ.WAS',pos:'ST',rating:302,special:1,image:'images/cruz.png',pac:494,sho:478,pas:245,dri:600,def:784,phy:500}
];

const CRUZ = SEED[4];

const FILLER=[];

const PACKS={
 bronze:{key:'bronze',art:'bronze',title:'BRONZE PACK',desc:'4 cards · great to start',cost:200,rolls:[['bronze',78],['silver',20],['gold',2]],n:4},
 silver:{key:'silver',art:'silver',title:'SILVER PACK',desc:'4 cards · solid rarity hit',cost:400,rolls:[['silver',60],['gold',40]],n:4},
 gold:{key:'gold',art:'gold',title:'GOLD PACK',desc:'5 cards · solid rarity hit',cost:500,rolls:[['silver',32],['gold',61],['special',7]],n:5},
 special:{key:'special',art:'special',title:'SPECIAL PACK',desc:'5 cards · only for the brave',cost:1000,rolls:[['gold',42],['special',58]],n:5},
 diamond:{key:'diamond',art:'silver',title:'DIAMOND PACK',desc:'5 cards · 100% Special',cost:2500,rolls:[['special',100]],n:5},
 elite:{key:'elite',art:'gold',title:'ELITE PACK',desc:'3 cards · Super OVR',cost:5000,rolls:[['special',100]],n:3}
};

const SELL={bronze:40,silver:80,gold:200,special:500, diamond:1000, elite:2500};

const CPU_NAMES=['FC COMUNITY','VR UNITED','SC OPENERS','INTER WAS','CLUB ELEVEN','ATL. GOLAZO'];

const NPCS=[
 {id:'novo',name:'NOVO',x:76,y:34,ring:'novo',line:'"¡CRUZ! Toma mis botas y mi camiseta."'},
 {id:'maxi',name:'MAXI',x:24,y:34,ring:'',line:'"Toma estas monedas."'},
 {id:'lara',name:'LARA',x:50,y:24,ring:'',line:'"Crea una liga."'}
];

const DISCORD_INVITE='https://discord.gg/p247z4XJWp';
