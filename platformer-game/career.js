// Shared between the roster, promotion screen and in-game controls.
function baseEffect(key) {
  if(key==='ranger' && unlocked(key,2,0))return '관통 화살을 5발씩 세 번 쏴요.';
  if(key==='mage' && unlocked(key,7,1))return '넓은 범위의 적을 4초간 얼리고 탄환을 지워요. 보스 체력은 5만큼 줄여요.';
  return JOBS[key].effect;
}
function jobIcon(key,slot) {
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=128;
  canvas.setAttribute('aria-hidden','true');
  paintJobIcon(canvas.getContext('2d'),key,slot);
  return canvas;
}
function careerProgress(key) {
  const bar=xpBar(key);
  return '<div class="xp-row"><b>Lv.'+mastery[key].level+'</b><i><b style="width:'+bar.percent+'%"></b></i><small>'+bar.text+'</small></div>';
}

let toastUntil=0;
function announceJob(text) {
  setLabel('career-toast',text);
  $('career-toast').hidden=false;
  toastUntil=gameTime+2.8;
}
function updateCareerHud() {
  const control=$('career-meter'), data=mastery[job], xp=xpBar(job);
  const ready=readyToPromote() && !practice;
  const label=jobName()+' · Lv.'+data.level;
  control.style.setProperty('--job-color',JOBS[job].hue);
  control.querySelector('b').style.width=xp.percent+'%';
  control.classList.toggle('promotable',ready);
  control.title=label+' · '+xp.text+' · 전직과 스킬 보기';
  control.setAttribute('aria-label',control.title);
  setLabel('career-level','Lv.'+data.level);
  setLabel('career-xp',ready?'전직 가능':practice?'연습':xp.text);
  syncJobButtons();
}

// Repaint the controls only when their job or unlock state changes.
const skillControls=[...document.querySelectorAll('#touch .job-action')];
function syncJobButtons() {
  for(const [i,button] of skillControls.entries()){
    const base=i===3;
    const show=base || learned(job,i);
    button.hidden=!show;
    if(!show)continue;
    const id=job+'-'+mastery[job].rank+'-'+mastery[job].level;
    if(button.dataset.jobKey===id) continue;
    button.dataset.jobKey=id;
    const info=base?JOBS[job]:JOB_ARTS[job][i];
    const name=base?info.skill:info.name;
    button.style.setProperty('--job-color',JOBS[job].hue);
    button.title=jobName()+' · '+name+' ('+(ART_KEYS[i]||'F')+')\n'+(base?baseEffect(job):info.desc);
    button.setAttribute('aria-label',jobName()+' 전용 기술 '+name);
    if(base)setLabel('skill-name',name);
    button.querySelector('canvas')?.remove();
    button.prepend(jobIcon(job,i));
  }
}
function updateJobButton() {
  if(gameTime>=toastUntil && !$('career-toast').hidden) $('career-toast').hidden=true;
  for(const [i,control] of skillControls.entries()) {
    if(control.hidden)continue;
    const cd=i===3?jobCooldown:artCooldown[i], live=i===3?jobTime:artTime[i];
    const status=live>0?'active':cd>0?'charging':'ready';
    if(control.dataset.status!==status)control.dataset.status=status;
    const clock=control.lastElementChild;
    const text=cd>0?Math.ceil(cd)+'초':'';
    if(clock.textContent!==text)clock.textContent=text;
  }
}

function skillList(key) {
  const skills=[], base=JOBS[key];
  const active=JOB_ARTS[key];
  function add(name,description,level,rank,slot,cd){
    const open=unlocked(key,level,rank);
    const row=document.createElement('article');
    row.className='skill-row'+(open?'':' locked');
    const badge=document.createElement('div');
    badge.className='skill-symbol';
    badge.append(jobIcon(key,slot));
    const label=slot>=4?'상시':ART_KEYS[slot]||'F';
    const requirement=rank && mastery[key].rank<rank ? rank+'차 전직'+(level>RANK_LEVELS[rank]?' · Lv.'+level:'') : 'Lv.'+level;
    row.innerHTML='<div><h4><kbd>'+label+'</kbd>'+name+
      (cd?'<em>'+cd+'초</em>':'')+'<small>'+(open?'✓ 습득':requirement)+'</small></h4><p>'+description+'</p></div>';
    row.prepend(badge);
    skills.push(row);
  }
  add(base.skill,baseEffect(key),1,0,3,base.cooldown);
  add(base.traitName,base.passive,1,0,4);
  for(const [i,art] of active.entries()) {
    const [name,desc]=CAREERS[key].traits[i];
    if(!i)add(name,desc,TRAIT_LEVELS[i],i,5+i);
    add(art.name,art.desc,ART_LEVELS[i],i,i,art.cooldown);
    if(i)add(name,desc,TRAIT_LEVELS[i],i,5+i);
  }
  return skills;
}

function showCareer(key,promoted=false) {
  const data=mastery[key], next=data.rank+1, list=$('panel-list');
  const can=!practice && readyToPromote(key);
  setPanelOpen(true);
  $('panel-name').textContent='전직과 스킬';
  $('panel-note').textContent=practice?'연습에서는 경험치를 얻거나 전직할 수 없어요.':
    '본편 경험치  ·  별빛 +2  /  적 처치 +6  /  깃발 +10  /  단계 완료 +35  /  보스 +45';
  list.className='career';
  list.style.setProperty('--job-color',JOBS[key].hue);
  list.innerHTML=`
    <div class="career-path">
      <header><button id="back-jobs">‹ 직업 목록</button><strong></strong></header>
      ${careerProgress(key)}
      <div class="rank-path"></div>
      <button id="btn-promote"></button>
    </div>
    <div class="skill-rows" tabindex="0" role="region" aria-label="스킬 목록"></div>`;
  list.querySelector('strong').textContent='스킬 '+learnedCount(key)+' / 8';
  const path=list.querySelector('.rank-path');
  for(let rank=0;rank<=2;rank++) {
    const row=document.createElement('div');
    row.className='rank'+(rank===data.rank?' current':rank>data.rank?' future':'');
    const canvas=document.createElement('canvas');
    canvas.width=384;canvas.height=288;canvas.setAttribute('aria-hidden','true');
    paintJobPortrait(canvas.getContext('2d'),key,rank);
    const tier=rank?rank+'차 전직':'기본 직업';
    const label=rank===data.rank?'현재':rank<data.rank?'완료':'Lv.'+RANK_LEVELS[rank];
    row.innerHTML='<div><small>'+tier+' · '+label+'</small><h4>'+jobName(key,rank)+'</h4></div>';
    row.prepend(canvas);
    path.append(row);
  }
  const entries=list.querySelector('.skill-rows');
  entries.append(...skillList(key));
  const promote=$('btn-promote');
  promote.disabled=!can;
  promote.textContent=data.rank===2?'최종 전직 완료':practice?'본편에서 전직 가능':
    can ? jobName(key,next)+' 전직'+(key===job?'하기':' 후 선택') : 'Lv.'+RANK_LEVELS[next]+'에 '+next+'차 전직 가능';
  promote.onclick=()=>{
    if(!promoteJob(key))return;
    equipJob(key,false);
    showCareer(key,true);
  };
  $('back-jobs').onclick=()=>showJobs(key);
  list.scrollTop=0;
  if(promoted) {
    list.classList.add('promoted');
    $('panel-name').textContent=jobName(key)+' 전직 완료';
    const row=entries.children[data.rank===1?4:6];
    entries.scrollTop=row.offsetTop;
  }
  (can?promote:$('back-jobs')).focus({preventScroll:true});
}
