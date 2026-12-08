/* ============================================================
   WAS CARD OPENER v5 — card renderer (js/cards.js)
   Colors come from the OVR rarity:
   ruby · gold · diamond · amethyst · emerald · icon
   ============================================================ */
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}

function cardHTML(p,big){const r=rarity(p);const rl=p.rating>=1000?' long':'';const st=['pac','sho','pas','dri','def','phy'].map(k=>'<div class="st"><b>'+(p[k]??'?')+'</b><i>'+k.toUpperCase()+'</i></div>').join('');const badge=p.mod?'MOD':RSHORT[r];return '<div class="card '+r+(big?' big':'')+'"><div class="top"><div><div class="rt'+rl+'">'+fmt(p.rating)+'</div><div class="ps">'+esc(p.pos||'--')+'</div></div><div class="badge'+(p.mod?' mod':'')+'">'+badge+'</div></div><div class="nm">'+esc(p.name)+'</div><div class="stats">'+st+'</div></div>';}
