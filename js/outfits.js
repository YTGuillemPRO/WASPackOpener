// Local presets never grant ownership. Check every item again at equip time.
function canWearPreset(fit){
  return !!fit && availableKits().includes(fit.kit) && Object.entries(fit.look).every(([slot,i])=>
    Number.isInteger(i) && gear[slot]?.[i] && ownsGear(slot,i));
}
(() => {
  const el=id=>document.getElementById(id);
  const presets=wardrobe.presets??={};
  function renderFits(){
    const slots=presets[currentUser?.uid||'guest']??=[];
    const rows=el('fitRows');rows.replaceChildren();
    for(let i=0;i<3;i++){
      const fit=slots[i],row=document.createElement('div'),title=document.createElement('b');
      const kit=kits[fit?.kit];
      if(kit)row.append(jerseyCanvas(kit[1]));
      title.textContent=`0${i+1} · ${kit?.[0]||'Empty'}`;row.append(title);
      actionButton(row,fit?'Replace':'Save',()=>{
        if(fit&&!confirm('Replace this outfit with your equipped look?'))return;
        slots[i]={kit:pass.kit,look:{...verifiedLook(wardrobe.look,currentUser?.uid)}};
        save();renderFits();
      });
      if(fit)actionButton(row,canWearPreset(fit)?'Wear':'Locked',()=>{
        if(!canWearPreset(fit))return;
        pass.kit=fit.kit;wardrobe.look={...fit.look};
        for(const avatar of [player,mannequin])if(avatar){
          wearJersey(avatar,kits[pass.kit][1]);dressAvatar(avatar,wardrobe.look);
        }
        save();showGear(category);pushNetwork();el('fits').close();
      }).disabled=!canWearPreset(fit);
      rows.append(row);
    }
  }
  el('openFits').onclick=()=>{renderFits();el('fits').showModal();};

})();
