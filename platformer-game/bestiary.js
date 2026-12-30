// Guardians of the ruins. The collision box follows each pose; all clocks
// are stepped by the world's delta so that freezing and focus work together.
window.LumenBestiary = (() => {
  const catalog = {
    scarab:   {name:'청동 풍뎅이', tip:'날개를 접으면 굴러와요. 몸을 말 때 뛰어넘으세요.', w:32,h:24},
    sentinel: {name:'석창 파수병', tip:'창끝이 빛나면 한 걸음 물러나세요. 찌른 뒤 빈틈이 생겨요.', w:27,h:38},
    asp:      {name:'태양 코브라', tip:'목을 세우면 독침을 쏴요. 앉으면 피할 수 있어요.', w:28,h:24},
    jackal:   {name:'황혼 자칼', tip:'첫 도약에 이어 한 번 더 뛰어요. 두 번째 착지를 노리세요.', w:32,h:27},
    urn:      {name:'춤추는 토기', tip:'뚜껑이 떨린 뒤 높이 솟아요. 공중에 있을 때 아래로 지나가세요.', w:26,h:30},
    oracle:   {name:'별의 사제', tip:'높은 곳과 낮은 곳에 번갈아 쏴요. 두 발이 지나갈 때까지 앉아 보세요.', w:26,h:36},
    tortoise: {name:'옥갑 거북', tip:'등껍질이 금빛일 땐 무적이에요. 밟고 튀어 오르거나 머리가 나올 때 공격하세요.', w:34,h:24},
    lotus:    {name:'가시 연꽃', tip:'꽃봉오리가 흔들리면 줄기가 자라요. 낮아질 때 뛰어넘으세요.', w:25,h:22},
    ibis:     {name:'황금 따오기', tip:'날개를 접으면 비스듬히 내려와요. 머리 위로 넘거나 대시하세요.', w:33,h:21,flying:true},
    moth:     {name:'월광 나방', tip:'누운 8자 모양으로 날아요. 바깥쪽에서 방향이 바뀌어요.', w:25,h:23,flying:true},
    ankh:     {name:'생명의 열쇠', tip:'루멘의 높이를 따라와요. 높이 유인한 뒤 아래로 지나가세요.', w:22,h:35,flying:true},
    orbiter:  {name:'천구의 눈', tip:'별의 궤도를 돌아요. 가까이 가면 회전 방향이 바뀌어요.', w:27,h:27,flying:true},
  };
  const types = Object.keys(catalog);
  const info = type => catalog[type];
  const clamp = (n,lo,hi) => Math.min(hi,Math.max(lo,n));
  const turn = Math.PI * 2;
  const wave = (t, start, end) => Math.sin(Math.PI*clamp((t-start)/(end-start),0,1));
  function create(type,x,y=info(type).flying?8:GROUND-1) {
    const {w,h,flying=false} = info(type);
    const left = x*T+(T-w)/2, top = (y+1)*T-h;
    return {type, ancient:true, flying, alive:true, squish:0, x:left, y:top, w,h, ox:left, oy:top,
      vx:0, vy:0, dir:-1, t:0, angle:0, attack:-1, cooldown:0, warning:0, onG:!flying};
  }

  function resize(e,height) {
    e.y += e.h-height;
    e.h = height;
  }
  // Position is limited even when chasing. A guardian never wanders across
  // the level to camp at a distant checkpoint.
  function walk(e,dt,speed,reach) {
    if (Math.abs(e.x-e.ox)>=reach && (e.x-e.ox)*e.dir>0) e.dir *= -1;
    e.vx = speed*e.dir;
    enemyGround(e,dt,true);
    if (e.vx) e.dir = Math.sign(e.vx);
  }
  function shoot(e,height,speed) {
    const x=e.x+(e.dir>0?e.w:-12);
    L.bullets.push({x, y:e.y+e.h-height, w:12,h:8,vx:e.dir*speed,life:1.6});
    sfx.shoot();
  }

  function update(e,p,dt) {
    e.t+=dt;
    e.cooldown-=dt;
    e.warning=0;
    const dx=p.x+p.w/2-e.x-e.w/2, distance=Math.abs(dx);
    const facing=Math.sign(dx)||e.dir;
    const dy=p.y+p.h-e.y-e.h;
    const last=e.attack;
    function attack(range,windup,end,rest) {
      if(e.attack<0 && e.cooldown<=0 && distance<range && Math.abs(dy)<260) {
        e.dir=facing;
        e.attack=0;
      }
      if(e.attack>=0) {
        e.attack+=dt;
        if(e.attack<windup) e.warning=e.attack/windup;
        if(e.attack>=end) { e.attack=-1; e.cooldown=rest; }
      }
      return e.attack;
    }
    const crossed = moment => last<moment && e.attack>=moment;
    switch(e.type) {
      case 'scarab': {
        const a=attack(255,.46,1.08,1.7);
        const rolling=a>=.46;
        resize(e,rolling?21:24);
        walk(e,dt,rolling?262:a>=0?0:48,rolling?98:68);
        if (rolling) e.angle+=dt*17;
        break;
      }
      case 'sentinel': {
        if(e.attack<0)e.dir=facing;
        const a=attack(162,.52,1.06,1.2);
        // Expand only toward the tip, preserving the guard's original center.
        const reach=28*Math.min(1,clamp((a-.52)/.10,0,1),clamp((1.06-a)/.24,0,1));
        e.x=e.ox+(e.dir<0?-reach:0); e.w=catalog.sentinel.w+reach;
        enemyGround(e,dt,false);
        break;
      }
      case 'asp': {
        if(e.attack<0)e.dir=facing;
        const a=attack(375,.64,1.05,1.45);
        resize(e,24+17*wave(a,0,1.05));
        enemyGround(e,dt,false);
        if(crossed(.64) && dx*e.dir>32)shoot(e,34,245);
        break;
      }
      case 'jackal': {
        const a=attack(265,.42,1.28,1.35);
        if(e.onG && (crossed(.42)||crossed(.81))) {
          e.vy=a<.81?-355:-490;
          e.dir=facing;
        }
        const sprint=e.vy!==0 && a>=.42;
        e.vx=sprint?e.dir*172:0;
        if((e.x-e.ox)*e.dir>86)e.vx=0;
        enemyGround(e,dt,false);
        if(e.vx)e.dir=Math.sign(e.vx);
        break;
      }
      case 'urn': {
        const a=attack(210,.56,1.34,1.1);
        if(crossed(.56) && e.onG)e.vy=-790;
        enemyGround(e,dt,false);
        if(a<0)e.dir=facing;
        break;
      }
      case 'oracle': {
        if(e.attack<0)e.dir=facing;
        const a=attack(365,.62,1.38,1.7);
        if(a>.72 && a<1.12)e.warning=(a-.72)/.4;
        if(crossed(.62)&&dx*e.dir>42)shoot(e,92,212);
        if(crossed(1.12)&&dx*e.dir>42)shoot(e,34,228);
        enemyGround(e,dt,false);
        break;
      }
      case 'tortoise': {
        const a=attack(197,.44,1.48,2.45);
        e.immune=a>=.44;
        resize(e,e.immune?20:24);
        walk(e,dt,a<0?37:0,65);
        break;
      }
      case 'lotus': {
        const a=attack(218,.52,1.72,1.2);
        resize(e,22+64*wave(a,.52,1.72));
        enemyGround(e,dt,false);
        break;
      }
      case 'ibis': {
        const a=attack(276,.44,1.8,1.25);
        if(a<0)e.dir=facing;
        const dive=wave(a,.44,1.8);
        e.x=e.ox+e.dir*dive*89;
        e.y=e.oy+Math.min(106,GROUND*T-e.h-e.oy-9)*dive*dive+Math.sin(e.t*4)*5;
        break;
      }
      case 'moth': {
        e.x=e.ox+Math.sin(e.t*1.65)*68;
        e.y=e.oy+Math.sin(e.t*3.3)*38;
        e.dir=Math.cos(e.t*1.65)>0?1:-1;
        break;
      }
      case 'ankh': {
        e.dir=facing;
        e.x=e.ox+Math.sin(e.t*2)*18;
        const target=distance<295?clamp(p.y,e.oy-75,e.oy+69):e.oy;
        e.y+=clamp(target-e.y,-95*dt,95*dt);
        break;
      }
      case 'orbiter': {
        const a=attack(176,.42,1.48,1.3);
        if(crossed(.42))e.reverse=!e.reverse;
        e.angle+=dt*(e.reverse?-1:1)*(a>=.42?3.25:1.96);
        e.x=e.ox+Math.cos(e.angle)*52;
        e.y=e.oy+Math.sin(e.angle)*56;
        break;
      }
    }
  }

  // Paint all guardians at the center of their feet, facing right in local space.
  // Cache the small collection of contour paths; animated joints use transforms.
  const paths=new Map();
  const ink='#172135', lacquer='#12334a', jade='#28dbbf', gold='#ffc766', bone='#fff1bf', fire='#ff705c';
  const sides=[-1,1];
  function draw(c,e,gameTime=0) {
    const life=e.alive?1:clamp(e.squish/.4,0,1);
    if(!life)return;
    const frozen=e.alive && e.frozen>0;
    const t=frozen?0:gameTime;
    const sin=Math.sin, cos=Math.cos;
    function oval(x,y,w,h,color,rotation=0) {
      c.fillStyle=color;c.beginPath();c.ellipse(x,y,w,h,rotation,0,turn);c.fill();
    }
    function path(d,fill,border=ink,width=1.2) {
      let shape=paths.get(d);
      if(!shape){shape=new Path2D(d);paths.set(d,shape);}
      if(fill){c.fillStyle=fill;c.fill(shape);}
      if(border){c.strokeStyle=border;c.lineWidth=width;c.stroke(shape);}
    }
    function line(x,y,X,Y,color,width) {
      c.lineWidth=width;c.strokeStyle=color;c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.stroke();
    }
    function ring(x,y,r,color,width) {
      c.strokeStyle=color;c.lineWidth=width;c.beginPath();c.arc(x,y,r,0,turn);c.stroke();
    }
    function enamel(y0,y1,a,b,d) {
      const g=c.createLinearGradient(0,y0,0,y1);
      g.addColorStop(0,a);g.addColorStop(.46,b);g.addColorStop(1,d);return g;
    }
    function glow(x,y,r,color) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color+'b8');g.addColorStop(1,color+'00');oval(x,y,r,r,g);
    }
    function facet(x,y,r,col=jade) {
      c.save();c.translate(x,y);c.scale(r,r);
      path('M0 -1.35L1 0L0 1.35L-1 0Z',col,ink,.23);
      path('M0 -1.25L-.8 0H0Z',bone,null);
      path('M0 1.2L.84 0H0Z','#321a4b80',null);
      c.restore();
    }
    function eye(x,y,col=gold,r=2.5) {
      oval(x,y,r+1,r+.5,ink);
      oval(x+.15,y-.2,r,r*.77,col);
      oval(x+.8,y-.5,r*.38,r*.64,bone);
    }
    function feet(spread,step=1) {
      for(const s of sides){
        const x=s*spread+sin(t*10)*2.5*s*step;
        const y=Math.max(0,s*cos(t*10))*-2.7*step;
        line(x,y-7,x-1,y-3,ink,4);
        oval(x,y-1.8,4.3,1.8,ink);
        oval(x+1,y-2.5,2.8,1,gold);
      }
    }
    c.save();
    c.translate(e.x+e.w/2,e.y+e.h);
    c.lineJoin='round';c.lineCap='round';c.shadowBlur=0;
    c.globalAlpha*=life;
    c.scale(e.dir*(e.alive?1:1.16),e.alive?1:.09+life*.33);
    const metal=enamel(-28,0,'#ffe39a','#d29247','#744237');
    const turquoise=enamel(-25,-2,'#74fff1','#149fa4','#1d3d64');
    const stone=enamel(-30,0,'#b3cbbe','#537e7a','#193547');
    const clay=enamel(-29,-2,'#ffd09c','#dd663b','#602544');
    const tell=e.warning;
    if(tell>0 && !frozen && e.alive){
      c.save();c.translate(0,-e.h-12-sin(t*13));
      glow(0,0,13+tell*4,'#ff6633');
      path('M0 -7L6 5H-6Z',gold,ink);
      line(0,-2.8,0,.5,ink,1.7);oval(0,3,1,1,ink);c.restore();
    }
    c.save();
    switch(e.type) {
      case 'scarab': {
        if(e.attack>=.46){
          c.translate(0,-11);c.rotate(e.angle);
          oval(0,0,12,12,ink);ring(0,0,10,gold,1.7);
          for(let k=0;k<5;k++){
            c.rotate(turn/5);
            path('M0 0Q-5 -2 -4 -8L3 -9Q1 -6 0 0Z',jade,null);
          }
          facet(0,0,4,gold);
          break;
        }
        for(let i=-1;i<2;i++){
          const x=i*8+sin(t*14+i*2)*2;
          line(i*5,-10,x,-5,ink,3);line(x,-5,x+3,-1,ink,2);oval(x+2,-2,2,.8,gold);
        }
        c.translate(0,Math.abs(sin(t*10))*.9);
        path('M-16 -10Q-13 -27 1 -24Q11 -23 14 -10Q5 -2 -14 -6Z',metal);
        path('M-14 -10Q-11 -22 0 -22L6 -13Q-5 -7 -14 -10Z',turquoise);
        path('M-11 -11L-5 -15L-1 -14L0 -20',null,bone,1);
        facet(-4,-15,3.4,gold);
        oval(10,-11,7,6,ink);eye(12,-12);
        path('M11 -16Q18 -19 17 -24Q23 -18 16 -13Z',gold);
        break;
      }
      case 'sentinel': {
        const thrust=e.w-catalog.sentinel.w;
        c.translate(-thrust/2,0);
        feet(7,0);
        path('M-10 -26L8 -25L14 -5L-13 -4Z',stone);
        path('M-10 -22L1 -16L10 -22V-17L1 -12L-10 -17Z',gold);
        facet(1,-11,3);
        path('M-14 -38L0 -42L13 -37L11 -23L1 -20L-12 -24Z',stone);
        path('M-14 -38L0 -42L13 -37L12 -34H-13Z',metal);
        path('M-9 -32H11L7 -25H-5Z',ink,null);
        for(const side of sides)eye(2+side*4,-29,tell?fire:jade,1.8);
        facet(1,-37,3.3);
        c.save();c.translate(thrust-2,-15);
        line(-15,0,12,0,ink,4);line(-15,-.5,12,-.5,gold,1.8);
        if(tell)glow(12,0,9+tell*3,fire);
        path('M6 0L10 -4L19 0L10 4Z',tell?fire:bone);
        path('M8 0H17L10 3Z','#b9763d',null);
        oval(6,0,4.2,4.2,ink);oval(6,-1,3,2.6,stone);
        c.restore();
        break;
      }
      case 'asp': {
        oval(0,-5,15,5.5,ink); oval(-1,-6,13,4.6,metal);oval(0,-7,9,2.6,lacquer);
        const sway=sin(t*3)*1.8;
        line(0,-7,sway,-e.h+7,ink,10);
        line(0,-7,sway,-e.h+7,gold,7);
        for(let y=10;y<e.h-6;y+=4)line(-3,y*-1,3,-y,'#9a4b34',1);
        c.translate(sway,-e.h+8);
        path('M-2 11C-20 -4 -12 -14 1 -10C13 -14 18 2 4 11Z',turquoise);
        path('M-9 -5L-4 3L0 -6L5 4L10 -4',null,gold,1.7);
        oval(4,-1,9,6.3,ink);oval(4,-2,8,4.7,'#2c6674');
        eye(6,-2,fire);
        facet(1,-7,2.8,gold);
        if(tell){glow(12,1,9,fire);path('M11 1L19 0L22 -2M19 0L22 2',null,fire,1.3);}
        break;
      }
      case 'jackal': {
        const run=!e.onG;
        c.translate(0,run?-2:tell*3);
        for(const side of sides){
          const x=side*8;
          const foot=x+side*(run?6:0);
          line(x,-12,foot,-3,ink,5);line(foot-1,-3,foot+3,-3,gold,2);
        }
        c.rotate(run?clamp(e.vy/1650,-.22,.22):0);
        path('M-11 -12Q-24 -10 -22 -23Q-20 -17 -10 -18Z','#42345d');
        path('M-15 -9Q-17 -22 -5 -19L10 -23L12 -9Q-1 -12 -9 -6Z','#3b355e');
        path('M3 -22L9 -11L7 -9L-1 -19Z',gold);
        path('M2 -16L0 -34L7 -26L11 -35L14 -22L21 -18L17 -14L7 -14Z',lacquer);
        path('M2 -30L4 -21L7 -23ZM11 -31L9 -23L12 -24Z',gold,null);
        eye(11,-20,fire,2.1);facet(6,-13,2.6);
        line(-11,-15,-5,-16,'#9279aa',1.3);
        break;
      }
      case 'urn': {
        c.scale(e.onG?1:.9,e.onG?1:1.09);
        for(const s of sides)ring(s*11,-19,4,gold,2);
        path('M-10 -25Q-16 -17 -12 -10L-7 -3L-9 0H9L7 -3L12 -10Q16 -17 10 -25Z',clay);
        path('M-13 -19H13L12 -12H-12Z',lacquer);
        for(const s of sides)eye(s*5,-15.5,jade,2.1);
        path('M-10 -10L-5 -6L0 -10L5 -6L10 -10',null,bone,1.3);
        c.translate(sin(t*54)*tell,-tell*3);
        c.rotate(tell*cos(t*26)*.14);
        path('M-13 -24V-27L-3 -29V-32H3V-29L13 -27V-24Z',metal);
        facet(0,-27,2.5);break;
      }
      case 'oracle': {
        c.translate(0,-1+sin(t*3)*1.6);
        ring(0,-26,13,'#ffcc78b8',1.1);
        path('M-6 -24L7 -24L15 -3L5 -6L0 -1L-5 -6L-15 -3Z',enamel(-24,-3,'#ec8cba','#80519b','#352552'));
        path('M-10 -20L0 -16L10 -20L0 -11Z',gold);
        path('M-11 -21Q-15 -34 0 -40Q14 -32 11 -21L0 -17Z','#744c91');
        path('M-8 -22Q-6 -33 1 -34Q9 -29 9 -22L1 -19Z',ink,gold);
        eye(2,-26,'#f590e4',3.4);
        facet(0,-10,3.5);
        const lift=e.attack>=0&&e.attack<.7?54*clamp(e.attack/.48,0,1):0;
        line(13,-4,13,-28,'#b87747',2.6);
        if(lift>0)line(13,-28,13,-28-lift,'#ffe56799',1);
        glow(13,-29-lift,8+tell*9,'#ff9bc4');
        facet(13,-29-lift,4.2,tell?bone:'#ff92e8');break;
      }
      case 'tortoise': {
        if(!e.immune){
          feet(9,1);
          oval(13,-10,7,6,ink);oval(13,-11,6,4.8,'#67b188');eye(15,-12,gold,1.7);
        } else {
          c.translate(0,4);
          glow(0,-13,24,gold);
        }
        path('M-17 -6C-15 -32 11 -31 14 -6Z',e.immune?metal:turquoise);
        path('M-8 -10L-7 -18L0 -23L6 -17L6 -10M-7 -18L-13 -15M6 -17L11 -15',null,ink,1.6);
        path('M-18 -9H16L14 -4H-16Z',e.immune?bone:metal);
        facet(-1,-15,3.5,e.immune?bone:gold);
        break;
      }
      case 'lotus': {
        const length=e.h-22;
        if(length>0){
          line(0,-3,0,-length-10,ink,7);line(0,-3,0,-length-10,jade,3);
          for(let i=0;i<length/11;i++){
            const s=(i%2)*2-1;
            oval(s*6,-7-i*10,8,2.2,'#65b863',s*-.64);
          }
        }
        for(const s of sides)oval(s*7,-4,9,3.7,'#1b9877',s*.42);
        c.translate(1.6*tell*sin(t*33),-length-10);
        const petals=enamel(-14,5,'#fff4c8','#ff7580','#ae245a');
        for(let i=-2;i<=2;i++){
          c.save();c.rotate(i*(.45+length*.005));
          path('M0 6Q-11 -2 0 -15Q11 -2 0 6Z',petals);
          line(0,-11,0,-4,'#ffd5b0',1);c.restore();
        }
        eye(0,0,gold,4.4);
        break;
      }
      case 'ibis': {
        const dive=e.attack>.44&&e.attack<1.1;
        c.translate(0,-10);c.rotate(dive?.28:0);
        path('M-5 -2L-23 -6L-17 1L-22 3L-8 5Z','#f6b759');
        path('M-13 1Q-8 -8 3 -4L9 -10L15 -7L13 1Q2 14 -13 1Z','#feeabb');
        path('M11 -7Q23 -8 25 3L20 -1L11 -2Z',metal);
        oval(10,-6,6,5,ink);eye(11,-6,jade,2);
        path('M1 -5L7 -1L4 5',null,'#ca583f',2.8);
        c.rotate(dive?-.77:.49*sin(t*12));
        path('M-1 3Q-16 2 -25 -17L-18 -12L-20 -21L-10 -15L-10 -19Q6 -9 -1 3Z',metal);
        path('M-3 -2L-13 -13L-9 -6L-15 -9L-7 -2Z',lacquer,null);
        facet(-5,-4,2.6);
        break;
      }
      case 'moth': {
        c.translate(0,-11);
        for(const s of sides){
          c.save(); c.scale(s*(.8+.24*sin(12*t)),1);
          path('M0 0C7 0 22 1 15 9L10 16L9 9Q0 11 0 0Z','#6599ec');
          path('M1 2Q0 -14 23 -15C19 -6 22 6 1 2Z',enamel(-15,2,'#dbecff','#926fe3','#433569'));
          path('M2 -2L18 -12L11 -3Z','#fbc38d',null);
          oval(11,-5,4.2,4,ink);facet(11,-5,2.8,'#ffc0ee');
          line(0,-6,6,-14,bone,1.2);
          c.restore();
        }
        oval(0,0,4,10,ink);eye(0,-3,jade,2.7);
        break;
      }
      case 'ankh': {
        c.translate(0,-21);
        glow(0,0,21,'#51fbe4');
        ring(0,-6,8,ink,6);ring(0,-6,8,gold,3.3);
        path('M-12 1H12V6H4L5 16L0 21L-5 16L-4 6H-12Z',metal);
        line(0,4,0,14,ink,2);
        eye(0,-6,jade,3.1);
        facet(0,3,3.5);
        for(const s of sides){
          const h=sin(t*5+s)*3;
          line(9*s,6,13*s,10+h,gold,1);facet(13*s,11+h,2.4,jade);
        }
        break;
      }
      case 'orbiter': {
        c.translate(0,-13);
        const x=e.dir*(e.ox-e.x),y=e.oy-e.y;
        c.strokeStyle='#ffd67155'; c.lineWidth=1;
        c.beginPath();c.ellipse(x,y,52,56,0,0,turn);c.stroke();
        facet(x,y,2.5,gold);
        c.save();c.rotate(e.angle*1.9);
        oval(0,0,14,14,ink);ring(0,0,12,gold,1.5);
        for(let k=0;k<8;k++){
          c.rotate(turn/8);
          path('M-3 -11L0 -18L3 -11Z',metal);
          line(0,-12,0,-15,bone,1);
        }
        c.restore();
        glow(0,0,13,tell?fire:jade);
        path('M-11 0Q0 -13 11 0Q0 13 -11 0Z',bone);
        oval(0,0,6,6,ink);facet(0,0,4,tell?fire:jade);
        break;
      }
    }
    c.restore();
    if(frozen) {
      c.scale((e.w+6)/32,(e.h+3)/34);
      path('M-15 -4L-16 -28L-10 -34L10 -34L16 -28L14 0L-10 0Z',enamel(-34,0,'#cfffffc7','#69cdff88','#47a9dc96'),'#d9ffff');
      path('M-14 -25L-9 -32L6 -32L-13 -14Z','#eeffffa6',null);
      if(e.frozen<1)path('M12 -31L1 -18L7 -17L-3 -3',null,bone,1.6);
    }
    c.restore();
  }
  return {types,info,create,update,draw};
})();
