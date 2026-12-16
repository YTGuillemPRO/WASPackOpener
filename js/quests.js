// UTC calendar periods, independent of the permanent 50-level reward track.
const questLists = {
  season: [
    ['login','Regular starter','Check in on 7 different days',7,200,800],
    ['pack','Collector','Open 20 packs',20,250,1500],
    ['match','Matchday','Finish 12 CPU matches',12,250,1200],
    ['goals','Golden boot','Score 15 goals vs CPU',15,200,1000],
    ['wins','Title contender','Win 6 CPU matches',6,300,1500],
    ['games','Arcade legend','Win 25 arcade rounds',25,250,1250],
    ['duel','Rivals','Complete 5 online duels',5,250,1200],
    ['rush','Quick feet','Win Target Rush 8 times',8,150,750]
  ],
  week: [
    ['login','Show up','Check in on 3 different days',3,80,300],
    ['pack','Fresh faces','Open 6 packs',6,100,400],
    ['goals','On target','Score 5 goals vs CPU',5,100,500],
    ['games','Arcade run','Win 8 arcade rounds',8,120,600],
    ['duel','Face off','Finish 2 online duels',2,100,500]
  ]
};
let questPeriod='season';
const questTabs=document.getElementById('questTabs');
questTabs.onclick=e=>{
  const period=e.target.dataset.period;
  if(!period) return;
  questPeriod=period;
  for(const b of questTabs.children) b.setAttribute('aria-pressed',b.dataset.period===period);
  updatePass();
};
function questDates(now=new Date()) {
  const day=86400000;
  const midnight=Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate());
  return {day:midnight+day,week:midnight+(7-(now.getUTCDay()+6)%7)*day,
    season:Date.UTC(now.getUTCFullYear(),now.getUTCMonth()+1,1)};
}
function refreshQuests(){
  const dates=questDates();
  pass.quests ??= {};
  for(const period of Object.keys(questLists)) {
    if(pass.quests[period]?.end===dates[period]) continue;
    // Credit today's existing check-in when upgrading a previous save.
    const login=pass.day===new Date().toISOString().slice(0,10)?1:0;
    pass.quests[period]={end:dates[period],counts:{login}};
  }
}
function completedSeason(){
  const counts=pass.quests.season.counts;
  return questLists.season.filter(([id,,,target])=>counts[id]>=target).length;
}
function advanceQuests(action,extra){
  const increments={...extra,[action]:1};
  if(['hit','arcade','rush'].includes(action)) increments.games=1;
  let xp=0, coins=0;
  for(const [period,list] of Object.entries(questLists)) {
    const counts=pass.quests[period].counts;
    for(const [id,,,target,bonus,reward] of list){
      const old=counts[id]||0;
      if(!increments[id] || old>=target) continue;
      counts[id]=Math.min(target,old+increments[id]);
      if(counts[id]===target){xp+=bonus;coins+=reward;}
    }
  }
  const season=pass.quests.season;
  if(!season.awarded && completedSeason()>=6){
    season.awarded=true;
    coins+=2500;
    if(!pass.owned.includes(14)) pass.owned.push(14);
  }
  S.coins+=coins;
  if(coins) showToast(`Quest rewards · +${coins} coins · +${xp} XP`);
  return xp;
}
function renderQuests(){
  const season=pass.quests.season;
  const month=new Date(season.end-1).toLocaleString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
  const banner=document.getElementById('seasonBanner');
  banner.innerHTML=`<div><small>${month} · SEASON REWARD</small><h2>${pass.owned.includes(14)?'Aurora · Owned':'Aurora jersey'}</h2>
    <progress max="8" value="${completedSeason()}"></progress> ${completedSeason()} / 8<br>
    ${season.awarded?'Season bonus collected!':'Finish 6 seasonal quests · +2,500 coins'}</div>`;
  banner.prepend(jerseyCanvas(kits[14][1],10));
  const end=questDates()[questPeriod];
  const hours=Math.ceil((end-Date.now())/3600000);
  document.getElementById('questReset').textContent=`Resets in ${Math.floor(hours/24)}d ${hours%24}h · ${new Date(end).toISOString().slice(0,10)} at 00:00 UTC`;
  const daily=questPeriod==='day';
  const list=daily?goals.map(([id,title,n,xp])=>[id,title,'',n,xp,0]):questLists[questPeriod];
  const counts=daily?pass.daily:pass.quests[questPeriod].counts;
  document.getElementById('missions').innerHTML=list.map(([id,title,desc,target,xp,coins])=>{
    const count=counts[id]||0;
    return `<div class="${count>=target?'done':''}"><strong>${title}</strong><small>${desc}</small><progress value="${count}" max="${target}"></progress> ${count}/${target}<b>+${xp} XP ${coins?'· '+coins+' coins':''}</b>${count>=target?'✓ Collected':''}</div>`;
  }).join('');
}
setInterval(()=>{if(document.querySelector('#v-pass.on')) updatePass();},60000);
