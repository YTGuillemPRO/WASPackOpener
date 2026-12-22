const career=S.career??={season:1,tier:3,week:0,points:[0,0,0,0,0,0],training:{},stats:{},round:0,titles:0,claimed:[]};
const leagueClubs=['Your team','Atlas FC','Comet City','Marina SC','Falcon United','North Stars'];
const knockout=['Quarter-final','Semi-final','Final'];
function fixtures(week){
  const i=week%5;
  return [[0,i+1],[(i+1)%5+1,(i+4)%5+1],[(i+2)%5+1,(i+3)%5+1]];
}
function standings(){return leagueClubs.map((name,id)=>({id,name,pts:career.points[id]})).sort((a,b)=>b.pts-a.pts||a.id-b.id);}
function careerPanel(){
  const disabled=S.team.length<3?'disabled':'';
  const next=leagueClubs[fixtures(career.week)[0][1]];
  return `<section class="career"><small>SEASON ${career.season} · DIVISION ${career.tier} · ${career.week}/10</small>
    <h2>Island League</h2><p>Top two go up · Bottom two go down · Ties favor your club</p>
    ${standings().map((r,i)=>`<div class="tableLine ${r.id?'':'home'}"><span>${i+1}. ${r.name}</span><b>${r.pts} pts</b></div>`).join('')}
    <button class="btn" data-action="league" ${disabled}>Play vs ${next}</button>
    <h3>Champions League · ${career.titles} titles</h3><button class="btn ghost" data-action="champions" ${disabled}>${knockout[career.round]} · ${['Atlas FC','North Stars','Eclipse FC'][career.round]}</button>
    <details><summary>Transfer market & training</summary><p>Train for +2% base OVR per session, up to five. Transfers use coins against CPU offers.</p>
    ${PLAYERS.map(p=>{
      const own=S.club.some(c=>c.id===p.id),n=career.training[p.id]||0,stats=career.stats[p.id]||[0,0];
      const price=own?500*(n+1):p.rating*4;
      return `<div class="tableLine"><span>${p.name} · ${upgraded(p).rating}<br>${stats[0]} goals · ${stats[1]} assists</span><button class="btn ghost sm" data-career="${p.id}" ${S.coins<price||own&&n>=5?'disabled':''}>${own&&n>=5?'MAX':`${own?'Train':'Sign'} · ${price}`}</button></div>`;
    }).join('')}</details></section>`;
}
panel.addEventListener('click',e=>{
  const p=PLAYERS.find(p=>p.id===e.target.dataset.career);
  if(!p||game)return;
  const own=S.club.some(c=>c.id===p.id),n=career.training[p.id]||0,price=own?500*(n+1):p.rating*4;
  if(S.coins<price||own&&n>=5||!confirm(`${own?'Train':'Sign'} ${p.name} for ${price} coins?`))return;
  S.coins-=price;if(own)career.training[p.id]=n+1;else S.club.push(p);
  save();renderCoins();renderTeam();panel.querySelector('.career details').open=true;
},true);
function setupCareerGame(g,action){
  if(action==='league'){
    const rival=fixtures(career.week)[0][1];
    Object.assign(g,{competition:action,rival:leagueClubs[rival],rating:[0,8500,4400,1400][career.tier]+rival*400});
  }else if(action==='champions')Object.assign(g,{competition:action,cup:true,stage:knockout[career.round],rival:['Atlas FC','North Stars','Eclipse FC'][career.round],rating:[4800,8000,11500][career.round]});
}
function settleCareer(g,result){
  if(g.competition==='champions'){
    if(result!=='win'){career.round=0;return 'Eliminated · Start again in the quarter-final';}
    if(++career.round<3)return 'Qualified · '+knockout[career.round];
    career.titles++;career.round=0;S.coins+=4000;return 'Champions League winner · +4,000 coins';
  }
  for(const [a,b] of fixtures(career.week)){
    const outcome=a===0?result:['win','loss','draw'][Math.floor(Math.random()*3)];
    if(outcome==='draw'){career.points[a]++;career.points[b]++;}else career.points[outcome==='win'?a:b]+=3;
  }
  const rank=standings().findIndex(r=>!r.id)+1;
  if(++career.week<10)return `League · #${rank} · ${career.points[0]} points`;
  const old=career.tier,bonus=(7-rank)*400;
  career.tier=Math.max(1,Math.min(3,old+(rank<=2?-1:rank>=5?1:0)));
  career.season++;career.points.fill(0);career.week=0;S.coins+=bonus;
  return `Season finish #${rank} · ${career.tier<old?'Promoted':career.tier>old?'Relegated':'Stayed'} · Division ${career.tier} · +${bonus} coins`;
}
function albumMilestones(count){
  const box=document.getElementById('milestones');box.replaceChildren();
  ['2,500 coins','Exclusive pack','Collector boots','Collection Master'].forEach((title,i)=>{
    const b=document.createElement('button'),percent=(i+1)*25;
    b.className='btn ghost sm';b.disabled=career.claimed.includes(i)||count*100<PLAYERS.length*percent;
    b.textContent=`${percent}% · ${title}${career.claimed.includes(i)?' ✓':''}`;
    b.onclick=()=>{
      if(career.claimed.includes(i)||roster().length*100<PLAYERS.length*percent)return;
      career.claimed.push(i);
      if(i===0)S.coins+=2500;
      if(i===1)revealPack([PACKS.galaxy,PACKS.rainbow,PACKS.creator].map(pack=>drawPack(pack)[0]));
      if(i===2)wardrobe.owned.push('Boots6');
      if(i===3){pass.owned.push(17);wardrobe.owned.push('Hats9','Back5');if(!reducedMotion.matches)box.animate([{transform:'scale(.85)'},{transform:'scale(1.08)'},{transform:'none'}],700);}
      save();renderCoins();renderAlbum();showToast(title+' unlocked!');
    };box.append(b);
  });
}
