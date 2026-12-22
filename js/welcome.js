(() => {
  const byId = id => document.getElementById(id);
  const starter = byId('starterPack');
  starter.hidden = !S.starterPack;
  starter.onclick = () => {
    if (!S.starterPack) return;
    S.starterPack = false;
    starter.hidden = true;
    revealPack(['p5','p8','p7'].map(id => PLAYERS.find(player => player.id === id)));
  };
  if (!firstVisit) return;
  save();
  const tour = byId('welcome');
  const steps = [
    ['Welcome to WAS!', 'Start with 500 coins and a free pack of three different players. Your progress saves on this device.'],
    ['Build your collection', 'In My Club, star your favorite cards to protect them. Open Card album to see where to find missing players.'],
    ['Play your first match', 'Go to My Team and press Auto pick. Start with 3 players and grow to 7. The last starter guards your goal. Choose a game plan and press Play 3D match.'],
    ['Make it yours', 'Edit your club in My Team. Visit Arcade for outfits and games, then check Pass for missions. Your free pack is waiting in Packs.']
  ];
  let page = 0;
  function display() {
    byId('tourStep').textContent = `FIRST STEPS · ${page+1} / ${steps.length}`;
    byId('tourTitle').textContent = steps[page][0];
    byId('tourText').textContent = steps[page][1];
    byId('tourNext').textContent = page === steps.length-1 ? 'Open free pack' : 'Next';
  }
  byId('tourSkip').onclick = () => tour.close();
  byId('tourNext').onclick = () => {
    if (++page < steps.length) return display();
    tour.close();
    starter.click();
  };
  display();
  tour.showModal();
})();
