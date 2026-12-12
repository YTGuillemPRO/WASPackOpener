/* ============================================================
   WAS PACK OPENER — boot (js/main.js)
   ============================================================ */
refreshTiers();buildPitch();fillApiForm();setSync();renderAll();
if(S.api.mode!=='demo'&&S.api.url&&S.api.int>0)sync(true);
if(!STORE_OK)toast('Storage is blocked in this browser — progress lasts only this session');
/* first visit: welcome CRUZ, your first character (302 OVR) */
if(!S.welcomed){S.welcomed=true;if(!S.club.cruz)S.club.cruz=1;save();cruzIntro();}
/* ESC closes dialogs; confirm modal buttons */
document.addEventListener('keydown',e=>{if(e.key==='Escape'){ovl.classList.remove('on');closeConfirm(false);}});
document.getElementById('cmOk').addEventListener('click',()=>closeConfirm(true));
document.getElementById('cmCancel').addEventListener('click',()=>closeConfirm(false));
document.getElementById('cmodal').addEventListener('click',e=>{if(e.target.id==='cmodal')closeConfirm(false);});
