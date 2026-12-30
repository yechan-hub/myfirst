// Career records belong to the player, independently of any one campaign.
// A stage always restores the same set of rewarded enemies on a checkpoint load.
const CAREERS = {
  wanderer: {
    ranks:['유적 길잡이','별의 개척자'],
    traits:[
      ['별빛 인력','가까운 별빛을 끌어당겨요. 자석이 있으면 범위가 더 넓어져요.'],
      ['낙하 부적','스테이지마다 한 번, 깃털이 없어도 낙사할 때 목숨을 지켜요.'],
      ['천체 순환','별빛마다 G·R·V의 남은 대기 시간이 1초씩 줄어요.']
    ]
  },
  knight: {
    ranks:['성휘 기사','태양 성기사'],
    traits:[
      ['방패 반격','방패가 깨질 때 충격파로 주변의 적을 쓰러뜨려요.'],
      ['수호 맹세','새 깃발에 도달하면 방패를 얻어요.'],
      ['성전','대시나 밟기로 보스를 공격하면 피해가 2 늘어요.']
    ]
  },
  ranger: {
    ranks:['매의 사수','신목의 명궁'],
    traits:[
      ['부채꼴 사격','숲의 연사가 한 번에 화살 5발씩을 쏴요.'],
      ['바람살','무기 공격에 관통 화살을 한 발 더 쏴요. 2초마다 발동해요.'],
      ['맹금의 표식','보스에게 투사체가 주는 피해가 1 늘어요.']
    ]
  },
  mage: {
    ranks:['서리 술사','천상의 현자'],
    traits:[
      ['늘어난 시간','시간 집중이 1초 더 이어져요.'],
      ['혹한','서리 폭발의 반경이 40% 넓어지고 보스 피해가 2 늘어요.'],
      ['시간의 지배자','시간 집중을 6초마다 쓸 수 있어요.']
    ]
  },
  rogue: {
    ranks:['달빛 암살자','월영 군주'],
    traits:[
      ['칼바람','대시를 시작할 때 가까운 탄환을 지워요.'],
      ['추격','적을 쓰러뜨리면 대시 횟수와 대기 시간이 초기화돼요.'],
      ['잔영','공중에서 대시를 한 번 더 쓸 수 있어요.']
    ]
  },
  druid: {
    ranks:['생명의 사제','만개한 성자'],
    traits:[
      ['이슬 한 모금','스테이지의 여덟 번째 별빛을 모으면 하트 하나를 회복해요.'],
      ['정화의 빛','연꽃의 기도가 주변 탄환도 지우고 1초간 몸을 보호해요.'],
      ['윤회','스테이지마다 한 번 마지막 하트를 잃을 때 되살아나요.']
    ]
  }
};
const MASTERY_KEY='lumen_mastery_v1';
const RANK_LEVELS=[1,5,12], TRAIT_LEVELS=[2,7,15];
const ART_LEVELS=[3,5,12], ART_KEYS=['G','R','V'];
const MAX_JOB_LEVEL=15;
// 40 XP to level 2, then six more per level. XP is cumulative across promotions.
const xpForLevel=level=>(level-1)*(40+3*(level-2));
function levelForXP(xp) {
  let level=1;
  while(level<MAX_JOB_LEVEL && xp>=xpForLevel(level+1)) level++;
  return level;
}
function readMastery() {
  let raw;
  try { raw=JSON.parse(localStorage.getItem(MASTERY_KEY)); } catch {}
  const records={};
  for(const key of Object.keys(CAREERS)) {
    const entry=raw?.[key];
    const xp=Number.isSafeInteger(entry?.xp) ? Math.max(0,Math.min(entry.xp,xpForLevel(MAX_JOB_LEVEL))) : 0;
    const level=levelForXP(xp);
    const rank=Number.isInteger(entry?.rank) ? Math.max(0,Math.min(entry.rank,RANK_LEVELS.filter(n=>level>=n).length-1)) : 0;
    records[key]={xp,level,rank};
  }
  return records;
}
const mastery=readMastery();
const jobName=(key=job,rank=mastery[key].rank)=>rank ? CAREERS[key].ranks[rank-1] : JOBS[key].name;
function readyToPromote(key=job) {
  const {rank,level}=mastery[key];
  return rank<2 && level>=RANK_LEVELS[rank+1];
}
const unlocked=(key,level,rank)=>mastery[key].level>=level && mastery[key].rank>=rank;
const trait=(key,index)=>job===key && unlocked(key,TRAIT_LEVELS[index],index);
const learned=(key,index)=>unlocked(key,ART_LEVELS[index],index);
const learnedCount=key=>2+ART_LEVELS.filter((n,i)=>learned(key,i)).length+
  TRAIT_LEVELS.filter((n,i)=>unlocked(key,n,i)).length;
function xpBar(key) {
  const {level,xp}=mastery[key], base=xpForLevel(level);
  const need=xpForLevel(level+1)-base;
  const full=level===MAX_JOB_LEVEL;
  return {percent:full?100:(xp-base)*100/need, text:full?'최고 레벨':(xp-base)+' / '+need+' XP'};
}

let masteryDirty=false;
function saveMastery() {
  if(!practice && masteryDirty){
    storeProgress(MASTERY_KEY,JSON.stringify(mastery));
    masteryDirty=false;
  }
}
function gainJobXP(amount) {
  if(practice || state!=='play') return;
  const data=mastery[job];
  if(data.level===MAX_JOB_LEVEL)return;
  const old=data.level;
  const gain=Math.min(amount,xpForLevel(MAX_JOB_LEVEL)-data.xp);
  data.xp+=gain;
  L.jobXP+=gain;
  data.level=levelForXP(data.xp);
  masteryDirty=true;
  if(data.level!==old) {
    const skill=ART_LEVELS.indexOf(data.level), passive=TRAIT_LEVELS.indexOf(data.level);
    let reason='';
    if(readyToPromote()) reason=' · 전직 가능';
    else if(skill>=0) reason=' · '+ART_KEYS[skill]+' '+JOB_ARTS[job][skill].name;
    else if(passive>=0) reason=' · '+CAREERS[job].traits[passive][0];
    announceJob(jobName()+' Lv.'+data.level+reason);
    sfx.check();
  }
  updateCareerHud();
}

function promoteJob(key) {
  if(practice || !Object.hasOwn(CAREERS,key) || !readyToPromote(key))return false;
  mastery[key].rank++;
  masteryDirty=true;
  saveMastery();
  sfx.win();
  return true;
}

function careerOnKill(e) {
  const index=L.enemies.indexOf(e);
  if(index>=0 && !L.paidEnemies.has(index)){
    L.paidEnemies.add(index);
    gainJobXP(6);
  }
  if(trait('rogue',1)) { player.dashLeft=maxDash();player.dashCd=0; }
}

function shieldBurst(p) {
  for(const e of L.enemies) {
    if(e.alive && Math.hypot(e.x+e.w/2-p.x-13,e.y+e.h/2-p.y-p.h/2)<165) hitEnemy(e,JOBS.knight.hue);
  }
  rings.push({x:p.x+13,y:p.y+p.h/2,r:8,life:.32});
}
function careerOnStar() {
  if(trait('wanderer',2)) {
    for(let i=0;i<3;i++)artCooldown[i]=Math.max(0,artCooldown[i]-1);
  }
  if(trait('druid',0) && lives<3 && L.coins.filter(c=>c.got).length===8) {lives++;sfx.check();}
  gainJobXP(2);
}

const artTime=[0,0,0],artCooldown=[0,0,0];
let windArrowCooldown=0;
function stopArts() {
  artTime.fill(0);
  jobTime=0;
  if(player) {
    player.jumps=Math.min(player.jumps,maxJumps());
    player.dashLeft=Math.min(player.dashLeft,maxDash());
  }
}
function loadCareer(saved) {
  windArrowCooldown=jobTime=0;
  artTime.fill(0);
  L.jobXP=Number.isSafeInteger(saved?.jobXP) && saved.jobXP>=0 ? saved.jobXP : 0;
  L.paidEnemies=new Set(Array.isArray(saved?.paidEnemies)?saved.paidEnemies.filter(i=>Number.isInteger(i) && L.enemies[i]):[]);
  L.fallCharmUsed=!!saved?.fallCharmUsed;
  L.rebirthUsed=!!saved?.rebirthUsed;
  for(let i=0;i<3;i++) {
    const seconds=saved?.artCooldown?.[i];
    artCooldown[i]=Number.isFinite(seconds)?Math.min(60,Math.max(0,seconds)):0;
  }
  $('career-toast').hidden=true;
}
function advanceArts(p,dt) {
  windArrowCooldown=Math.max(0,windArrowCooldown-dt);
  const jumping=job==='wanderer' && artTime[0]>0;
  for(let i=0;i<3;i++){
    artTime[i]=Math.max(0,artTime[i]-dt);
    artCooldown[i]=Math.max(0,artCooldown[i]-dt);
  }
  if(jumping && !artTime[0]) p.jumps=Math.min(p.jumps,maxJumps());
  tickArts(p,dt);
  for(let i=0;i<3;i++) {
    if(!hit('Key'+ART_KEYS[i]) || !learned(job,i) || artCooldown[i]>0) continue;
    const info=JOB_ARTS[job][i];
    artCooldown[i]=info.cooldown;
    artTime[i]=info.duration;
    castArt(i,p);
    updateHud();
    saveGame();
  }
}
