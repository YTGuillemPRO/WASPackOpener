/* ============================================================
   WAS CARD OPENER v5 — SITE OWNER CONFIG (js/config.js)
   ★ Edit this file to customize the game for YOUR community ★
   ============================================================ */

/* Your Discord invite — used by the «Join the Discord» banner
   and pre-loaded when creating leagues. */
const DISCORD_INVITE='https://discord.gg/p247z4XJWp';

/* ============================================================
   ★ COMMUNITY ROSTER — REAL PLAYERS ONLY, NO INVENTED ONES ★
   Players join your Discord and send their VR name + OVR
   (+ in-game pic, optional). Add one line per submission:

   name   : exact VR name (shows on the card)
   pos    : position if they told you (ST, CM, GK…). '—' if unknown
   rating : their OVR in the real game (3k, 15k…)
   mod    : 1 = MOD badge on the card (game moderators)

   Rarities are automatic by OVR:
   1–999 RUBY · 1k–2k GOLD · 2k–3k DIAMOND · 3k–4k AMETHYST ·
   4k–5k EMERALD · 5k+ ICON
*/
const PLAYERS=[
 {name:'JackPott2012',pos:'—',rating:3000,mod:1}
];

/* ============================================================
   Lobby encounters — the USERS players meet in the ENCOUNTERS tab.
   name : username shown on the floor (keep it short)
   type : 'gear'   → boots + shirt: LUCKY 24h (better pack odds)
          'coins'  → +50 coins, once per day
          'league' → opens the LEAGUES tab
   x, y : position on the floor (0–100)
   ring : 'vip' = glowing purple aura, '' = normal look
   line : what they say when you tap them
   All dialogs can be closed with ✕, outside click or ESC.
*/
const ENCOUNTERS=[
 {id:'novo',name:'NOVO',type:'gear',x:76,y:40,ring:'vip',line:'"Hey! Me and my mate were just warming up before the match. Take my boots and my shirt — you\'ll feel the luck out there."'},
 {id:'maxi',name:'MAXI',type:'coins',x:24,y:40,ring:'',line:'"I saw your first touch from across the lobby, mate. Clean. Take these coins and buy yourself a proper pack."'},
 {id:'lara',name:'LARA',type:'league',x:50,y:28,ring:'',line:'"A squad without a league is just a friend list. Create one, drop the code in the Discord and let the standings talk."'}
];
