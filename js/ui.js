/* ============================================================
   WAS CARD OPENER v5 — tabs, modal framework, toast, confetti
   (js/ui.js)
   THE MODAL IS ALWAYS CLOSABLE: ✕ button, outside click and
   ESC all work — no more getting stuck inside a dialog.
   ============================================================ */
const VIEWS=['store','club','encounters','league'];
function go(v){VIEWS.forEach(x=>document.getElementById('v-'+x).classList.toggle('on',x===v));document.querySelectorAll('#nav button').forEach(b=>b.classList.toggle('on',b.dataset.v===v));if(v==='store')renderStore();if(v==='club')renderClub();if(v==='encounters')renderEncounters();if(v==='league')renderLeague();window.scrollTo(0,0);}

let toastT=null;
function toast(m,ok){const t=document.getElementById('toast');t.innerHTML=m;t.className='on'+(ok?' ok':'');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3200);}

/* ---- modal framework ---- */
function openModal(html){const b=document.getElementById('mBox');document.getElementById('mBody').innerHTML=html;b.scrollTop=0;document.getElementById('modal').classList.add('on');}
function closeModal(){document.getElementById('modal').classList.remove('on');if(window._onModalClose){const f=window._onModalClose;window._onModalClose=null;f();}}
document.getElementById('mClose').addEventListener('click',closeModal);
document.getElementById('modal').addEventListener('click',e=>{if(e.target.id==='modal')closeModal();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.getElementById('modal').classList.contains('on'))closeModal();});

/* ---- code output helper (leagues, save codes) ---- */
function showCodeOut(title,code){openModal('<div class="mtitle">'+title+'</div><textarea class="fin ta" id="codeOut" readonly>'+esc(code)+'</textarea><div class="mfoot"><button class="btn" onclick="copyOut()">Copy</button><button class="btn ghost" onclick="closeModal()">Close</button></div>');}
function copyOut(){const ta=document.getElementById('codeOut');ta.focus();ta.select();let ok=false;try{ok=document.execCommand('copy');}catch(e){}if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(ta.value).catch(()=>{});toast(ok?'Copied ✓':'Select the text and copy manually',true);}

/* ---- confetti for rare pulls ---- */
function confetti(n){const l=document.getElementById('cfx');const cols=['#ffd76b','#7bff8f','#7bc5ff','#c77bff','#ff7b7b'];for(let i=0;i<(n||38);i++){const d=document.createElement('i');d.className='cf';d.style.left=(Math.random()*100)+'vw';d.style.background=cols[i%cols.length];d.style.animationDuration=(1.1+Math.random()*1.2)+'s';d.style.animationDelay=(Math.random()*.3)+'s';l.appendChild(d);setTimeout(()=>d.remove(),2800);}}
