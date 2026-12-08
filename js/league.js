/* ============================================================
   WAS CARD OPENER v5 — leagues with Discord codes (js/league.js)
   Flow: create league → send the WASL: code in the Discord →
   friends join with it → after each match the winner generates
   a WASR: result code → the other side pastes it (Add result).
   Codes are deduped by id, so pasting twice is safe.
   ============================================================ */
function findL(id){return S.leagues.find(l=>l.id===id);}
function standings(l){const m={};(l.members||[]).forEach(n=>m[n]={n:n,w:0,l:0});(l.results||[]).forEach(r=>{if(m[r.w])m[r.w].w++;if(m[r.l])m[r.l].l++;});return Object.values(m).sort((a,b)=>b.w-a.w||a.l-b.l);}

function renderLeague(){
 const el=document.getElementById('leagueBody');
 if(!S.leagues.length){el.innerHTML='<div class="empty">No leagues yet. Create one and drop the code in the Discord 🏆</div>';return;}
 el.innerHTML=S.leagues.map(l=>{
  const st=standings(l);
  return '<div class="lcard"><div class="lhead"><h3>'+esc(l.name)+' <span class="lid">#'+esc(l.id)+'</span></h3><div class="lbtns"><button class="btn sm" onclick="leagueCode(\''+l.id+'\')">🔗 League code</button><button class="btn sm ghost" onclick="openResultForm(\''+l.id+'\')">+ Result</button></div></div><table class="ltable"><tr><th>#</th><th>CLUB</th><th>W</th><th>L</th></tr>'+st.map((m,i)=>'<tr><td>'+(i+1)+'</td><td>'+esc(m.n)+'</td><td>'+m.w+'</td><td>'+m.l+'</td></tr>').join('')+'</table></div>';
 }).join('')+'<div class="lactions"><button class="btn" onclick="openCreateLeague()">➕ Create league</button><button class="btn ghost" onclick="openJoinLeague()">📥 Join with code</button><button class="btn ghost" onclick="openAddResult()">📊 Add result code</button></div>';
}

/* ---- create / join ---- */
function openCreateLeague(){openModal('<div class="mtitle">CREATE LEAGUE</div><label class="flab">League name</label><input class="fin" id="lgName" maxlength="24" placeholder="e.g. WAS NIGHT LEAGUE"><div class="mfoot"><button class="btn" onclick="doCreateLeague()">Create + get code</button></div>');}
function doCreateLeague(){
 const name=document.getElementById('lgName').value.trim()||'MY LEAGUE';
 const lg={id:Math.random().toString(36).slice(2,6).toUpperCase(),name:name,members:[S.clubName],results:[]};
 S.leagues.push(lg);save();
 leagueCode(lg.id);renderLeague();
}
function leagueCode(id){const l=findL(id);if(!l)return;showCodeOut('LEAGUE CODE — send it in the Discord','WASL:'+b64o({id:l.id,name:l.name,members:l.members}));}
function openJoinLeague(){openModal('<div class="mtitle">JOIN LEAGUE</div><label class="flab">Paste the league code (WASL:…)</label><textarea class="fin ta" id="lgIn"></textarea><div class="mfoot"><button class="btn" onclick="doJoinLeague()">Join</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div>');}
function doJoinLeague(){
 const d=unb64(String(document.getElementById('lgIn').value).replace(/^WASL:/,''));
 if(!d||!d.id||!d.name){toast('Invalid league code');return;}
 let l=findL(d.id);
 if(!l){l={id:d.id,name:String(d.name).slice(0,24),members:[],results:Array.isArray(d.results)?d.results:[]};S.leagues.push(l);}
 if(!l.members.includes(S.clubName))l.members.push(S.clubName);
 save();closeModal();renderLeague();toast('Joined '+esc(l.name)+' ✓',true);
}

/* ---- results ---- */
function openResultForm(id){
 const l=findL(id);if(!l)return;
 if(!l.members||l.members.length<2){toast('Need at least 2 clubs — share the league code first');return;}
 const opts=l.members.map(m=>'<option>'+esc(m)+'</option>').join('');
 openModal('<div class="mtitle">NEW RESULT — '+esc(l.name)+'</div><label class="flab">Winner + their goals</label><div class="frow"><select class="fin" id="rW">'+opts+'</select><input class="fin sc" id="rWs" type="number" min="0" value="3"></div><label class="flab">Loser + their goals</label><div class="frow"><select class="fin" id="rL">'+opts+'</select><input class="fin sc" id="rLs" type="number" min="0" value="1"></div><div class="mfoot"><button class="btn" onclick="doMakeResult(\''+id+'\')">Generate result code</button></div>');
}
function doMakeResult(id){
 const l=findL(id);if(!l)return;
 const w=document.getElementById('rW').value,lo=document.getElementById('rL').value;
 const ws=Math.max(0,parseInt(document.getElementById('rWs').value)||0),ls=Math.max(0,parseInt(document.getElementById('rLs').value)||0);
 if(w===lo){toast('Winner and loser must be different clubs');return;}
 const res={id:Math.random().toString(36).slice(2,8),w:w,l:lo,ws:ws,ls:ls};
 if(!l.results.some(r=>r.id===res.id)){
  l.results.push(res);
  if(!l.members.includes(w))l.members.push(w);
  if(!l.members.includes(lo))l.members.push(lo);
  save();
 }
 showCodeOut('RESULT CODE — the other club pastes it with «Add result code»','WASR:'+b64o({lg:id,w:w,l:lo,ws:ws,ls:ls,id:res.id}));
 renderLeague();
}
function openAddResult(){openModal('<div class="mtitle">ADD RESULT CODE</div><label class="flab">Paste the WASR: code you received</label><textarea class="fin ta" id="rIn"></textarea><div class="mfoot"><button class="btn" onclick="doApplyResult()">Add result</button><button class="btn ghost" onclick="closeModal()">Cancel</button></div>');}
function doApplyResult(){
 const d=unb64(String(document.getElementById('rIn').value).replace(/^WASR:/,''));
 if(!d||!d.lg||!d.w||!d.l||d.w===d.l){toast('Invalid result code');return;}
 const l=findL(d.lg);
 if(!l){toast('You are not in that league — join with the league code first');return;}
 if(l.results.some(r=>r.id===d.id)){toast('That result was already counted');return;}
 if(!l.members.includes(d.w))l.members.push(d.w);
 if(!l.members.includes(d.l))l.members.push(d.l);
 l.results.push({id:d.id,w:d.w,l:d.l,ws:d.ws,ls:d.ls});
 save();closeModal();renderLeague();toast('Result added ✓',true);
}
