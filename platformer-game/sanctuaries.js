// The ten sanctuaries share an arena layout, but have different guardians and attacks.
const guardianGifts = ['amber','lotusHeart','sun','veil','lodestar','hourglass','mirror','lion','eclipse'];
const relics = {
  amber: {icon:'🔶',name:'호박석 부적',desc:'부활과 방패 파괴 뒤의 보호 시간이 늘어나요.'},
  lotusHeart: {icon:'🪷',name:'생명의 연꽃',desc:'스테이지를 마치면 잃은 하트 하나를 회복해요.'},
  sun: {icon:'🔱',name:'태양의 창',desc:'긴 사거리를 가진 황금 창으로 적을 관통해요.'},
  veil: {icon:'🌌',name:'그림자 장막',desc:'대시 중 레이저와 회전 불꽃을 통과해요.'},
  lodestar: {icon:'🌟',name:'북극성',desc:'멀리 있는 별빛까지 빠르게 끌어당겨요.'},
  hourglass: {icon:'⌛',name:'영원의 모래',desc:'집중이 4초 동안 이어져요. 8초마다 다시 쓸 수 있어요.'},
  mirror: {icon:'🪞',name:'거울 방패',desc:'방패를 얻고 5초마다 재생해요.'},
  lion: {icon:'🦁',name:'사자의 발톱',desc:'수호자를 밟거나 대시로 맞히면 피해가 두 배예요.'},
  eclipse: {icon:'🌘',name:'월식의 활',desc:'어둠을 뚫는 화살로 수호자에게 두 배 피해를 줘요.'},
  leeway: {icon:'🪽',name:'깃털 샌들',desc:'발판 끝에서 떨어진 뒤에도 잠깐 더 점프할 수 있어요.'},
  reed: {icon:'🏹',name:'갈대 활',desc:'위아래로 퍼지는 다섯 발의 화살을 날려요.'},
  oasis: {icon:'💚',name:'오아시스 샘물',desc:'한 스테이지에서 별빛 12개를 모으면 하트 하나를 회복해요.'},
  moon: {icon:'🌙',name:'초승달 검',desc:'파도처럼 휘며 날아가는 두 검이 적을 관통해요.'},
  echo: {icon:'🌀',name:'바람의 메아리',desc:'대시하며 주변 탄환을 밀어내고 대시 대기 시간을 줄여요.'},
  lastlight: {icon:'🪔',name:'불멸의 등불',desc:'스테이지마다 한 번, 마지막 하트를 잃을 때 되살아나요.'},
  nova: {icon:'☄️',name:'별의 대장간',desc:'발사 간격이 25% 짧아져요.'},
};

function addArena(level, index) {
  const start = level.w + 1;
  const b = level.boss = {
    index, left:start*T, right:(start+18)*T, x:(start+14)*T, y:336, w:116, h:144,
    active:false, t:0, flash:0, hp:12+index*2, maxHp:12+index*2, gift:guardianGifts[index],
  };
  level.w = start+22;
  for(let y=0;y<ROWS;y++) while(level.grid[y].length<level.w) level.grid[y].push(y>=GROUND ? 1 : 0);
  level.checks.push({tx:start, ty:11, on:false});
  level.goal={x:b.right+60,y:440};
  level.signs.push({x:b.left-75,y:346,text:'수호자의 제단 · 공격을 꾹 누르세요'});
  return level;
}

function resetArena(b) {
  if (!b) return;
  b.active=false; b.t=0; b.flash=0; b.threats=undefined;
}

function strikeGuardian(b, damage) {
  if (!b.active || b.flash>0 || b.hp<=0) return;
  b.hp=Math.max(0,b.hp-damage);
  b.flash=.31;
  shake=4;
  impact(.6,true);
  burst(b.x+26,b.y+66,'#ffcd79',10,160,.35,3);
  if (b.hp) return;
  resetArena(b);
  shake=12;
  burst(b.x+b.w/2,b.y+70,'#ffe2a2',90,330,1.25,5);
  sfx.win();
  const gift = relics[b.gift];
  if (gift) {
    abilities.add(b.gift);
    if (b.gift==='mirror') player.shield=true;
  }
  banner={icon:gift?.icon || '☀',title:gift ? gift.name+' 획득!' : '일식이 걷혔어요!',sub:gift?.desc || '빛의 문으로 들어가 마지막 여정을 마치세요.',t:3};
  updateHud(); saveGame();
}

function updateArena(b,p,dt,worldDt) {
  if(!b.hp) return;
  if(!b.active) {
    if(p.x+p.w/2<b.left+T) return;
    b.active=true;
    L.bullets=[]; shots=[];
    // Stop previous-room hazards following the player into a locked fight.
    p.shield=true; p.shieldCd=0;
    banner=null; sfx.warp();
    updateHud();
  }
  b.flash=Math.max(0,b.flash-dt);
  b.t+=worldDt;
  if(p.x<b.left) { p.x=b.left; p.vx=Math.max(0,p.vx); }
  if(p.x+p.w>b.x+b.w/2) { p.x=b.x+b.w/2-p.w; p.vx=Math.min(0,p.vx); }
  if(overlap(p,b)) {
    if(p.dash>0 || (p.vy>0 && p.y+p.h<=b.y+24)) {
      const diving=p.pound;
      strikeGuardian(b,(diving?3:2)*(has('lion')?2:1));
      p.dash=p.pound=p.windup=0;
      p.vy=-670; p.vx=p.x<b.x?-310:310; p.wallLock=.16;
      p.jumps=maxJumps(); p.dashLeft=maxDash();
      p.y=Math.min(p.y,b.y-p.h);
    } else {
      p.x=p.x+p.w/2<b.x+b.w/2 ? b.x-p.w : b.x+b.w;
      p.vx=0;
      hurt();
    }
  }
  if (player===p && b.active && state==='play') window.LumenGuardians.update(b,p,worldDt);
}

function drawArena(b) {
  if(!b.hp || b.left-cam.x>W+50)return;
  ctx.save();
  // Bronze uprights and a curtain of runes on the sealed exit.
  for(const x of [b.left,b.right]){
    ctx.fillStyle='#152932'; ctx.fillRect(x-13,208,26,272);
    ctx.fillStyle='#53706b'; ctx.fillRect(x-9,208,15,272);
    ctx.fillStyle='#af8650';
    for(const y of [207,218,443,461])ctx.fillRect(x-19,y,38,8);
    ctx.beginPath();ctx.moveTo(x-14,207);ctx.lineTo(x,173);ctx.lineTo(x+14,207);ctx.fill();
    ctx.fillStyle=x===b.right?'#ff9777':'#a0fbdc';
    for(let i=0;i<8;i++){
      ctx.globalAlpha=.58+.3*Math.cos(b.t*3+i);
      ctx.save();ctx.translate(x,245+24*i);ctx.rotate(Math.PI/4);ctx.fillRect(-3,-3,6,6);ctx.restore();
    }
    ctx.globalAlpha=1;
  }
  window.LumenGuardians.draw(ctx,b,gameTime);
  ctx.restore();
}

function drawBossMeter(b) {
  const data=window.LumenGuardians.list[b.index];
  ctx.save();ctx.translate(W/2,98);
  ctx.fillStyle='rgba(8,21,29,.94)';roundRect(-200,-28,400,73,10);ctx.fill();
  ctx.textAlign='center';ctx.fillStyle='#ffe4ac';ctx.font='bold 20px system-ui';
  ctx.fillText(data.name+'  ·  '+b.hp+' / '+b.maxHp,0,-6);
  ctx.fillStyle='#442536';ctx.fillRect(-180,2,360,8);
  ctx.fillStyle=b.flash>.22?'#fff4bf':b.hp*2<=b.maxHp?'#fa745f':'#e7b358';
  ctx.fillRect(-180,2,360*b.hp/b.maxHp,8);
  ctx.font='bold 16px system-ui';ctx.fillStyle='#dfede8';
  ctx.fillText(b.t<2.3?'공격(C)을 꾹 눌러요 · 밟기와 대시도 가능해요':data.tip,0,33,368);
  ctx.restore();
}
