// Jobs are separate from the 34 collectible abilities. Equipping one never
// changes the contents of the player's inventory or the pickups in a level.
const JOBS = {
  wanderer:{
    name:'빛의 탐험가', role:'수집', hue:'#87f5dd', skill:'별빛 자석', duration:4, cooldown:10,
    passive:'새 깃발을 지나면 전용 기술이 바로 충전돼요.',
    effect:'4초 동안 멀리 있는 별빛까지 끌어당겨요.'
  },
  knight:{
    name:'태양 기사', role:'방어', hue:'#ffcd69', skill:'태양 방벽', duration:3, cooldown:14,
    passive:'부활하거나 방패가 깨지면 보호 시간이 0.8초 늘어요.',
    effect:'3초 동안 공격과 함정 피해를 막아요. 낙사는 막을 수 없어요.'
  },
  ranger:{
    name:'숲의 궁수', role:'원거리', hue:'#b3ed83', skill:'숲의 연사', duration:1, cooldown:7,
    passive:'모든 무기의 발사 간격이 18% 짧아져요.',
    effect:'바라보는 쪽으로 관통 화살을 3발씩 세 번 쏴요.'
  },
  mage:{
    name:'별빛 마법사', role:'빙결', hue:'#93c8ff', skill:'서리 폭발', duration:.75, cooldown:11,
    passive:'첫 단계부터 시간 집중(E)을 쓸 수 있어요.',
    effect:'주변 적을 4초간 얼리고 탄환을 지워요. 가까운 보스의 체력은 3만큼 줄여요.'
  },
  rogue:{
    name:'그림자 자객', role:'기동', hue:'#d6a4ff', skill:'그림자 걸음', duration:3, cooldown:9,
    passive:'대시 대기 시간이 25% 짧아져요.',
    effect:'공중 점프와 대시를 채우고 3초 동안 대시할 때 공격과 함정을 피할 수 있어요.'
  },
  druid:{
    name:'연꽃 사제', role:'회복', hue:'#ffa4c5', skill:'연꽃의 기도', duration:1.2, cooldown:22,
    passive:'별빛 하나를 모을 때마다 전용 기술 대기 시간이 1초 줄어요.',
    effect:'하트 하나를 회복해요. 하트가 가득 차면 방패를 받아요.'
  }
};
const JOB_KEY = 'lumen_job';
const MAX_JOB_COOLDOWN = Math.max(...Object.values(JOBS).map(info=>info.cooldown));
function readJob() {
  try {
    const key = localStorage.getItem(JOB_KEY);
    if (Object.hasOwn(JOBS,key)) return key;
  } catch {}
  return 'wanderer';
}
let preferredJob = readJob(), job = preferredJob;
let jobTime = 0, jobCooldown = 0;
const canFocus = () => job==='mage' || has('focus') || has('hourglass');
const jobProtects = () => jobTime>0 && (job==='knight' || (job==='rogue' && player.dash>0));

function fireVolley(p) {
  for (const vy of [-150,0,150]) {
    shots.push({type:'reed', x:p.x+p.w/2+p.face*14, y:p.y+p.h*.45, vx:p.face*850, vy,
      life:1, r:7, pierce:true, hit:new Set(), age:0});
  }
  sfx.shoot();
}

function frostNova(p) {
  const x=p.x+p.w/2, y=p.y+p.h/2;
  const within = e => Math.hypot(e.x+e.w/2-x, e.y+e.h/2-y)<=300;
  for (const e of L.enemies) {
    if (e.alive && !e.immune && within(e)) {
      e.frozen=4;
      burst(e.x+e.w/2,e.y+e.h/2,'#b6ecff',9,150,.38);
    }
  }
  L.bullets=L.bullets.filter(b=>!within(b));
  // A weapon hit just before the cast must not consume an entire nova.
  if (L.boss?.active && within(L.boss)) strikeGuardian(L.boss,3,true);
  sfx.frz();
}

// Advance only in fixed simulation steps, never while a panel is open.
function updateJob(p,dt) {
  const remaining = jobTime;
  jobTime = Math.max(0,jobTime-dt);
  jobCooldown = Math.max(0,jobCooldown-dt);
  if (job==='ranger' && remaining>0) {
    for (const at of [.64,.28]) if (remaining>at && jobTime<=at) fireVolley(p);
  }
  if (!hit('KeyF') || jobCooldown>0) return;
  const info=JOBS[job];
  jobCooldown=info.cooldown;
  jobTime=info.duration;
  burst(p.x+13,p.y+p.h/2,info.hue,16,180,.5,3);
  switch(job) {
    case 'wanderer': sfx.coin(); break;
    case 'knight': sfx.check(); break;
    case 'ranger': fireVolley(p); break;
    case 'mage': frostNova(p); break;
    case 'rogue':
      p.dashLeft=maxDash(); p.dashCd=0; p.jumps=maxJumps();
      sfx.dash();
      break;
    case 'druid':
      if (lives<3) lives++;
      else { p.shield=true; p.shieldCd=0; }
      sfx.warp(); updateHud(); saveGame();
      break;
  }
}

function updateJobButton() {
  const button=$('job-skill'), info=JOBS[job];
  if (button.dataset.jobKey!==job) {
    button.dataset.jobKey=job;
    button.style.setProperty('--job-color',info.hue);
    button.title=info.name+' · '+info.skill+' (F)\n'+info.effect;
    button.setAttribute('aria-label',info.name+' 전용 기술 '+info.skill);
    setLabel('skill-name',info.skill);
  }
  const seconds = Math.ceil(jobCooldown);
  const status = jobTime>0 ? 'active' : seconds>0 ? 'charging' : 'ready';
  if (button.dataset.status!==status) button.dataset.status=status;
  setLabel('skill-clock',seconds ? seconds+'초' : '직업');
}

function refreshJobName() {
  setLabel('job-name',JOBS[job].name);
  $('btn-jobs').style.setProperty('--job-color',JOBS[job].hue);
}

function equipJob(key) {
  if (!Object.hasOwn(JOBS,key)) return;
  if (job!==key) {
    // Changing costumes cannot refresh the skill in the middle of a fight.
    jobTime=0;
    job=key;
    if (!canFocus()) focusLeft=0;
    if (!practice) {
      preferredJob=key;
      storeProgress(JOB_KEY,key);
    }
  }
  refreshJobName();
  if (state==='pause') {
    updateHud();
    updatePauseSummary();
  }
  closePanel();
}

// A still illustration on each seal keeps the menu independent of the game clock.
function paintJobPortrait(c,key) {
  if (typeof Path2D==='undefined') return;
  const hue=JOBS[key].hue;
  const {oval,gem,line,spark,pose}=artTools(c);
  c.save(); c.scale(c.canvas.width/240,c.canvas.height/180);
  const halo=c.createRadialGradient(120,92,2,120,92,108);
  halo.addColorStop(0,hue+'91');halo.addColorStop(.55,hue+'33');halo.addColorStop(1,hue+'00');
  c.fillStyle=halo; c.fillRect(0,0,240,180);
  for(const r of [66,71,80]) oval(120,92,r,r,null,r===71?'#ffdc936d':hue+'44',1);
  for(let i=0;i<32;i++){
    pose(120,92,Math.PI*i/16,()=>{
      if(i%8===0) gem(0,-78,4,hue);
      else line('M0 -76V'+(i%4?'-73':'-68'),i%4?hue+'70':'#f4d68e',1.4);
    });
  }
  for(const [x,y,r] of [[51,49,6],[170,25,4],[201,121,5],[72,143,4],[26,117,3],[216,64,3]]) spark(x,y,r,hue);
  oval(123,157,58,8,'#020e19ac',null);
  oval(123,157,52,5,null,hue+'8a',1);
  c.translate(127,155);c.scale(2.57,2.57);
  window.LumenSpirit.draw(c,{x:-13,y:-34,w:26,h:34,vx:0,vy:0,face:1,onGround:true,sx:1,sy:1},.2,true,key);
  c.restore();
}

function showJobs() {
  const list=$('panel-list');
  $('panel-name').textContent='직업 선택';
  $('panel-note').textContent=practice ? '여기서 바꾼 직업은 이번 연습에만 적용돼요.' :
    state==='pause' ? '직업을 바꾸면 사용 중인 기술은 끝나고 남은 대기 시간은 유지돼요.' :
    '모은 능력과 진행 기록은 그대로예요. 모험 중에도 일시정지 메뉴에서 바꿀 수 있어요.';
  list.className='jobs';
  list.innerHTML=`
    <div class="job-roster" role="group" aria-label="직업 목록"></div>
    <div class="job-details">
      <div aria-live="polite" aria-atomic="true">
        <h3><b></b><em></em></h3>
        <h4>상시 효과</h4><p class="passive"></p>
        <h4><kbd>F</kbd><strong></strong><small></small></h4><p class="effect"></p>
      </div>
      <button id="btn-equip"></button>
    </div>`;
  const roster=list.querySelector('.job-roster'), details=list.querySelector('.job-details');
  let selected=job;
  function preview(key) {
    selected=key;
    const info=JOBS[key];
    for(const el of roster.children) el.setAttribute('aria-pressed',String(el.dataset.job===key));
    details.style.setProperty('--job-color',info.hue);
    details.querySelector('b').textContent=info.name;
    details.querySelector('em').textContent=info.role;
    details.querySelector('.passive').textContent=info.passive;
    details.querySelector('strong').textContent=info.skill;
    details.querySelector('small').textContent='대기 '+info.cooldown+'초';
    details.querySelector('.effect').textContent=info.effect;
    $('btn-equip').textContent=key===job ? '현재 직업 유지' : info.name+' 선택';
  }
  const keys=Object.keys(JOBS);
  for(const [i,key] of keys.entries()){
    const info=JOBS[key];
    const button=document.createElement('button');
    button.dataset.job=key;
    button.style.setProperty('--job-color',info.hue);
    button.setAttribute('aria-label',info.name+(key===job?' · 현재 직업':''));
    if (key===job) button.className='equipped';
    const canvas=document.createElement('canvas');
    canvas.width=480;canvas.height=360;canvas.setAttribute('aria-hidden','true');
    paintJobPortrait(canvas.getContext('2d'),key);
    button.append(canvas,info.name);
    button.onclick=()=>preview(key);
    button.onkeydown=e=>{
      const shift={ArrowLeft:-1,ArrowRight:1,ArrowUp:-3,ArrowDown:3}[e.key];
      if(!shift)return;
      e.preventDefault();
      const next=(i+shift+keys.length)%keys.length;
      roster.children[next].focus({preventScroll:true});
      preview(keys[next]);
    };
    roster.append(button);
  }
  $('btn-equip').onclick=()=>equipJob(selected);
  preview(job);
  setPanelOpen(true);
  list.scrollTop=0;
  roster.querySelector('.equipped').focus({preventScroll:true});
}
