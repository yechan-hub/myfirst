// The three slots are G, R and V. Logic runs on fixed simulation steps only.
// Use the closest point on each hitbox so the edge of a large guardian counts.
function artRange(p, target) {
  const x=p.x+p.w/2, y=p.y+p.h/2;
  return Math.hypot(Math.max(0,target.x-x,x-target.x-target.w),
                    Math.max(0,target.y-y,y-target.y-target.h));
}
function artLane(p, length, height, both=false) {
  const x=p.x+p.w/2;
  const area={x:both || p.face<0 ? x-length : x, y:p.y+p.h/2-height,
    w:both ? 2*length : length, h:2*height};
  return target=>overlap(area,target);
}
function artSweep(test, damage, bind=false) {
  const color=JOBS[job].hue;
  for(const e of L.enemies) {
    if(!e.alive || e.immune || !test(e)) continue;
    if(bind) {
      e.frozen=Math.max(e.frozen||0,3);
      burst(e.x+e.w/2,e.y+e.h/2,color,9,130,.45);
    } else hitEnemy(e,color);
  }
  // An independent skill damage pulse must not be eaten by a simultaneous C shot.
  if(damage && L.boss?.active && test(L.boss)) strikeGuardian(L.boss,damage,true);
}
function artCleanse(p,radius) {
  if(L.bullets.length) L.bullets=L.bullets.filter(b=>artRange(p,b)>radius);
}
function artShot(p,type,vx,vy,life,pierce=false) {
  shots.push({type,x:p.x+p.w/2,y:p.y+p.h/2,vx,vy,life,r:9,pierce,hit:new Set(),age:0});
}
function artShield(p) {
  p.shield=true;
  p.shieldCd=0;
}
function falconShot(p) {
  let target=null, distance=860;
  for(const e of L.enemies) {
    if(!e.alive || e.immune) continue;
    const d=artRange(p,e);
    if(d<distance) { distance=d; target=e; }
  }
  if(L.boss?.active && artRange(p,L.boss)<=860) target=L.boss;
  if(target) {
    const x=p.x+p.w/2, y=p.y+p.h/2;
    const dx=target.x+target.w/2-x, dy=target.y+target.h/2-y;
    for(let i=1;i<=24;i++) burst(x+dx*i/24,y+dy*i/24,'#daff92',2,40,.28,3);
    if(target===L.boss) strikeGuardian(target,3,true);
    else hitEnemy(target,'#daff92');
  } else artShot(p,'reed',p.face*1150,0,.75,true);
  sfx.shoot();
}

const JOB_ARTS = {
  wanderer:[
    {name:'별빛 도약',cooldown:8,duration:3,
      desc:'점프를 채우고 3초간 공중 점프가 하나 늘어요. 꾹 누르면 천천히 내려와요.',
      cast(p){ p.jumps=maxJumps(); sfx.djump(); },
      tick(p){
        if(!p.pound && p.vy>125 && down('Space','ArrowUp','KeyW','KeyZ')) p.vy=125;
      }},
    {name:'북두칠성',cooldown:10,duration:.8,
      desc:'일곱 별이 흩어졌다가 가까운 적을 쫓아요.',
      cast(p){
        for(let i=0;i<7;i++) {
          const a=i*Math.PI*2/7;
          artShot(p,'star',Math.cos(a)*390,Math.sin(a)*390,2);
        }
        sfx.warp();
      }},
    {name:'은하 순례',cooldown:19,duration:4,
      desc:'4초 동안 주변 탄환을 지우고 가까운 적을 네 번 공격해요.',
      cast(){ sfx.warp(); },
      tick(p){ artCleanse(p,165); },
      interval:1, pulse(p){ artSweep(e=>artRange(p,e)<=165,1); }}
  ],
  knight:[
    {name:'방패 강타',cooldown:6,duration:.42,
      desc:'방패로 앞쪽 적과 탄환을 쓸어내요. 보스 피해 2.',
      cast(p){
        const ahead=artLane(p,168,72);
        L.bullets=L.bullets.filter(b=>!ahead(b));
        artSweep(ahead,2); sfx.pound();
      }},
    {name:'성벽 돌진',cooldown:12,duration:3,
      desc:'3초간 대시 횟수 제한이 사라지고 대기 시간이 절반이 돼요. 대시마다 충격파가 퍼져요.',
      cast(p){ p.dashLeft=maxDash(); p.dashCd=0; sfx.dash(); },
      tick(p,dt){ p.dashLeft=maxDash(); if(p.dashCd>0) p.dashCd-=dt; }},
    {name:'천벌의 검',cooldown:21,duration:1,
      desc:'하늘의 검으로 주변을 치고 방패를 얻어요. 보스 피해 5.',
      cast(p){ artShield(p); artSweep(e=>artRange(p,e)<=225,5); sfx.pound(); }}
  ],
  ranger:[
    {name:'덩굴 덫',cooldown:8,duration:.85,
      desc:'앞쪽 적을 3초간 묶어요. 보스에게는 피해를 1 줘요.',
      cast(p){ artSweep(artLane(p,350,105),1,true); sfx.frz(); }},
    {name:'매의 눈',cooldown:11,duration:.65,
      desc:'가까운 적을 자동 조준해요. 보스를 우선 공격해 피해를 3 줘요.',
      cast:falconShot},
    {name:'화살비',cooldown:19,duration:2.5,
      desc:'바라보는 쪽에 화살비를 다섯 번 내려요. 보스는 매회 피해 1.',
      cast(){ sfx.windup(); },
      interval:.5, pulse(p){ artSweep(artLane(p,370,235),1); sfx.shoot(); }}
  ],
  mage:[
    {name:'쌍성탄',cooldown:6,duration:.64,
      desc:'바닥에서 튕기는 두 불덩이를 양쪽으로 던져요.',
      cast(p){
        for(const sign of [-1,1]) artShot(p,'fire',sign*535,-225,1.8,true);
        sfx.zap();
      }},
    {name:'수정 결계',cooldown:12,duration:3,
      desc:'3초간 주변 탄환을 지워요. 앉아 있는 동안 공격과 함정을 막아요.',
      cast(){ sfx.frz(); },
      tick(p){ artCleanse(p,100); }},
    {name:'초신성',cooldown:20,duration:.95,
      desc:'넓은 범위의 적과 탄환을 빛으로 휩쓸어요. 보스 피해 5.',
      cast(p){ artCleanse(p,465); artSweep(e=>artRange(p,e)<=465,5); sfx.zap(); }}
  ],
  rogue:[
    {name:'수리검',cooldown:7,duration:.58,
      desc:'여덟 방향으로 적을 관통하는 수리검을 던져요.',
      cast(p){
        for(let i=0;i<8;i++) {
          const a=i*Math.PI/4;
          artShot(p,'eclipse',Math.cos(a)*710,Math.sin(a)*710,.62,true);
        }
        sfx.shoot();
      }},
    {name:'연막탄',cooldown:13,duration:2,
      desc:'주변 탄환을 지우고 2초간 공격과 함정을 피해요.',
      cast(p){ artCleanse(p,215); sfx.dash(); }},
    {name:'칠흑난무',cooldown:17,duration:1.5,
      desc:'가까운 적을 다섯 번 연속으로 베어요. 보스는 매회 피해 1.',
      cast(){ sfx.windup(); },
      interval:.3, pulse(p){ artSweep(e=>artRange(p,e)<=180,1); sfx.dash(); }}
  ],
  druid:[
    {name:'가시 채찍',cooldown:7,duration:.52,
      desc:'양옆의 적을 긴 가시 덩굴로 쳐요. 보스 피해 2.',
      cast(p){ artSweep(artLane(p,225,60,true),2); sfx.shoot(); }},
    {name:'꽃잎 정화',cooldown:14,duration:4,
      desc:'방패를 얻고 4초간 꽃잎으로 주변 탄환을 지워요.',
      cast(p){ artShield(p); sfx.check(); },
      tick(p){ artCleanse(p,145); }},
    {name:'만개',cooldown:25,duration:2,
      desc:'하트를 모두 회복하고 2초간 공격과 함정을 막아요.',
      cast(){ lives=3; sfx.warp(); }}
  ]
};

function castArt(index,p) {
  const info=JOB_ARTS[job][index];
  burst(p.x+p.w/2,p.y+p.h/2,JOBS[job].hue,15,225,.48,3);
  info.cast(p);
  if(info.pulse) info.pulse(p);
}
function tickArts(p,dt) {
  for(let i=0;i<3;i++) {
    const left=artTime[i];
    if(!(left>0)) continue;
    const info=JOB_ARTS[job][i];
    if(info.tick) info.tick(p,dt);
    // Pulse at cast, then on interval boundaries strictly inside the duration.
    // This uses the slot timer alone, so switching jobs cannot leave a delayed attack.
    if(info.interval) {
      const elapsed=info.duration-left;
      const beat=Math.floor((elapsed+1e-8)/info.interval);
      const boundary=beat*info.interval;
      if(beat>0 && boundary<info.duration-1e-8 && boundary>elapsed-dt+1e-8) info.pulse(p);
    }
  }
}
function onArtDash(p) {
  if(job!=='knight' || artTime[1]<=0) return;
  artSweep(e=>artRange(p,e)<=105,0);
  artCleanse(p,105);
  burst(p.x+p.w/2,p.y+p.h/2,'#ffcd69',20,360,.36,4);
}
function artProtects(p) {
  return (artTime[1]>0 && (job==='rogue' || (job==='mage' && p.crouch))) ||
         (job==='druid' && artTime[2]>0);
}

// The hero stays legible through all three layers. Rings, blade arcs and other
// accents are deterministic; drawing an extra frame never changes the fight.
function drawArts(c,p,t) {
  if(!(artTime[0] || artTime[1] || artTime[2])) return;
  const {oval,path,line,spark,pose}=artTools(c);
  const hue=JOBS[job].hue, tau=2*Math.PI;
  function orbit(n,r,angle,shape) {
    for(let k=0;k<n;k++) {
      const a=angle+tau*k/n;
      pose(Math.cos(a)*r,Math.sin(a)*r,a,shape);
    }
  }
  function petals(count,r,width) {
    orbit(count,r,t*2,()=>{
      path('M-10 0 Q0 -12 11 0 Q0 12 -10 0Z','#e964a2','#ffe3ed',1.5);
      line('M-6 0L5 -1','#ffd3ae',width);
    });
  }
  for(let i=0;i<3;i++) {
    if(!(artTime[i]>0)) continue;
    const info=JOB_ARTS[job][i], age=info.duration-artTime[i];
    const u=age/info.duration, spread=1-(1-u)**3;
    c.save();
    c.translate(p.x+p.w/2,p.y+p.h/2);
    c.scale(p.face,1);
    c.globalAlpha*=Math.min(1,artTime[i]*5);
    c.lineJoin=c.lineCap='round';
    if(job==='wanderer') {
      if(i===0) {
        for(const side of [-1,1]) pose(0,12,0,()=>{
          path('M5 4 Q22 3 36 -11 Q35 -1 26 1 L31 2 Q18 9 5 4Z','#7cf7d4aa','#d1fff8',1);
          spark(25,7+Math.sin(7*t)*5,5);
        },side,1);
      } else if(i===1) {
        orbit(7,24+spread*74,t,()=>spark(0,0,8,hue));
        oval(0,0,24+spread*74,24+spread*74,null,'#a9ffe298',1.3);
      } else {
        const r=165*(age%1);
        oval(0,0,r,r,null,'#a2ffec88',2);
        orbit(6,145,t*1.8,()=>{
          path('M-7 -27 0 1 9 -55Z','#71ffda70',null);
          spark(0,0,10);
        });
      }
    } else if(job==='knight') {
      if(i===0) {
        pose(22+spread*115,0,0,()=>{
          path('M-10 -60 Q46 0 -10 60 Q24 0 -10 -60Z','#ffc24a90','#fff0b7',2);
          path('M-15 -16 0 -23 15 -16 Q16 8 0 22 Q-16 8 -15 -16Z','#9b542a','#ffce6a',3);
          spark(0,-2,14);
        });
      } else if(i===1) {
        for(let k=0;k<3;k++) pose(-22-12*k,3,0,()=>{
          line('M-7 -9 2 0 -7 9',hue,p.dash>0?4:2);
        });
      } else {
        for(const side of [-1,1]) pose(side*92,-200*Math.max(0,1-6*u),0,()=>{
          path('M-10 -101 H10 V-6 L0 17 -10 -6Z','#ffae40bb','#ffedab',2);
          path('M0 -91 6 -8 0 11Z','#ffffdd',null);
          path('M-32 -111 0 -101 32 -111 26 -94 0 -97 -26 -94Z',hue,'#fff5dd',2);
          line('M0 -102V-133',hue,7); spark(0,-102,16);
        });
        oval(0,14,225*spread,22,null,'#ffe8a4b0',2);
      }
    } else if(job==='ranger') {
      if(i===0) {
        for(let k=0;k<5;k++) pose(45+k*67,12,0,()=>{
          path('M-18 8 Q10 -13 -7 -27 Q31 -15 2 2 L18 -6 Q17 4 5 8Z','#49954a','#d9ff9f',1.5);
        },1,.3+.7*spread);
      } else if(i===1) {
        const radius=19+29*(1-spread);
        oval(0,0,radius,radius,null,hue,1.6);
        orbit(4,radius,0,()=>line('M-7 0H12','#faffe4',2.5));
      } else {
        for(let k=0;k<11;k++) {
          const phase=(age/.5+k*.053)%1;
          pose(30+k*31+30*phase,phase*258-221,-.12,()=>{
            line('M0 -73V-6','#ceff9588',2);
            path('M0 7 -5 -8 0 -5 5 -8Z','#8add7d','#f3ffb4',1.2);
          });
        }
      }
    } else if(job==='mage') {
      if(i===0) {
        for(const side of [-1,1]) pose(side*(16+64*spread),-19*Math.sin(Math.PI*u),0,()=>{
          oval(0,0,11,11,null,'#ffb367',3); spark(0,0,10);
        });
      } else if(i===1) {
        const r=p.crouch?32:45;
        oval(0,0,r,r,p.crouch?'#9bdcff27':null,hue,p.crouch?3:1);
        orbit(6,r,t,()=>path('M-7 0 0 -5 10 0 0 5Z','#7997f7','#ecffff',1));
      } else {
        const r=35+430*spread;
        oval(0,0,r,r,null,'#bcf9ff77',3);
        orbit(16,r,t*.3,()=>{
          path('M-155 0 0 -4 0 4Z','#a7ccff55',null);
          spark(0,0,12);
        });
      }
    } else if(job==='rogue') {
      if(i===0) {
        orbit(8,24+spread*95,0,()=>{
          pose(0,0,t*14,()=>path('M0 -11 3 -2 11 0 2 3 0 11 -3 2 -11 0 -2 -3Z',hue,'#fff1ff',1));
        });
      } else if(i===1) {
        for(let k=0;k<8;k++) {
          const a=t*2+k*tau/8;
          oval(Math.cos(a)*28,Math.sin(a)*17,18,15,'#8a4be443','#dea7ff55',1);
        }
      } else {
        const beat=Math.floor(age/.3);
        pose(0,0,beat*2.5,()=>{
          path('M-171 -27 Q-8 -73 171 23 Q-4 -47 -171 -27Z','#be74f5a0','#ffe3ff',1.8);
          path('M-124 49 Q40 -42 146 -39 Q37 -55 -124 49Z','#9b74f3ab','#d9a6ff',1.3);
        });
      }
    } else if(job==='druid') {
      if(i===0) {
        for(const side of [-1,1]) pose(0,4,0,()=>{
          path('M13 0 Q66 -44 129 -9 T225 5 Q202 41 129 0 Q67 -36 13 7Z','#59985e','#c2f999',1.5);
          for(const [x,y] of [[41,-13],[72,-20],[111,-14],[151,1],[197,12]]) {
            pose(x,y,.45,()=>path('M-5 1 1 -13 6 2Z','#fb83ad','#ffdadf',1.2));
          }
        },side*(.3+.7*spread),1);
      } else if(i===1) {
        petals(7,49,1.5);
      } else {
        petals(10,60+8*Math.sin(4*t),2);
        for(const side of [-1,1]) pose(27*side,19-((age*60)%64),0,()=>{
          line('M-6 0H6 M0 -6V6','#fffbc3',4);
        });
      }
    }
    c.restore();
  }
}
