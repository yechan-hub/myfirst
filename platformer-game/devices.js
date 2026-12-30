// Tile-based mechanisms use the same world clock as the other hazards.
const deviceInfo = {
  bridge:['빛의 가교','청록색 발판을 밟으면 사라진 다리가 4초 동안 나타나요.'],
  belt:['역류하는 돌길','발밑의 돌이 왼쪽으로 흘러요. 위쪽 발판을 타면 더 빨라요.'],
  pendulum:['사슬 향로','추가 가장 높이 올라갔을 때 아래로 달려요. 사슬은 안전해요.'],
  seal:['봉인문','문을 향해 대시하거나 멀리서 공격해 봉인을 깨세요.'],
  jet:['용광로','불꽃이 작아지면 건너세요. 금빛 불티는 분출 예고예요.'],
  pool:['성스러운 샘','샘 안에서는 천천히 내려오고 공중 점프를 한 번 더 할 수 있어요.'],
  ring:['하늘 고리','고리를 통과하면 공중 점프와 대시가 모두 충전돼요.'],
  fall:['낙석','붉은 기둥이 보이면 옆으로 비켜요. 바닥에 닿으면 부서져요.'],
};

function mechanism(kind,x,y,size=1) {
  return {kind,tx:x,x:x*T+20,y:y*T+20,size,cd:0,phase:0,open:false,bx:x*T+20,by:y*T+20};
}

function updateDevices(p,dt) {
  const x=p.x+13, y=p.y+p.h/2;
  p.wet=false;
  for(const d of L.devices){
    const dx=x-d.x;
    d.cd=Math.max(0,d.cd-dt);
    if(d.kind==='bridge'){
      if(Math.abs(dx)<36 && p.onGround && p.y+p.h===480) d.cd=4;
      if(d.open !== (d.cd>0)){
        d.open=d.cd>0;
        for(let i=0;i<d.size;i++)L.grid[12][d.tx+i+2]=d.open?2:0;
        if(d.open){sfx.check();burst(d.x,470,'#acffed',18);}
      }
    }else if(d.kind==='belt'){
      if(dx>=-20 && dx<d.size*T-20 && p.onGround && p.y+p.h===480)p.x-=88*dt;
    }else if(d.kind==='pendulum'){
      const a=Math.sin(worldTime*1.85+d.tx)*.92;
      d.bx=d.x+Math.sin(a)*T*d.size;d.by=d.y+Math.cos(a)*T*d.size;
      if(Math.hypot(x-d.bx,y-d.by)<30 && p.dash<=0)hurt();
    }else if(d.kind==='seal'&&!d.open){
      const shot=shots.find(s=>Math.abs(s.x-d.x)<s.r+16 && s.life>0);
      if(shot || (Math.abs(dx)<42 && p.dash>0)){
        if(shot)shot.life=0;
        d.open=true;shake=8;sfx.brk();burst(d.x,361,'#fff1ab',35,310,.75,4);
      }else if(Math.abs(dx)<24){
        p.x=d.x+(dx<0?-24:24)-13;p.vx=0;
      }
    }else if(d.kind==='jet'){
      const t=(worldTime+d.tx*.47)%3.1;
      d.phase=t<1?0:t<1.75?1:2;
      d.height=96*Math.max(0,Math.min(1,(t-1.75)*6,(3.1-t)*5));
      if(d.height>8 && Math.abs(dx)<27 && p.y+p.h>483-d.height)hurt();
    }else if(d.kind==='pool'){
      if(dx>=-20 && dx<d.size*T-20 && y>d.y && y<490 && !p.pound){
        p.wet=true;
        p.vy=Math.min(p.vy,85);
        if(!d.open){
          d.open=true;p.jumps=Math.max(1,p.jumps);sfx.frz();
          burst(x,y,'#8be9f7',12,80,.5,3);
        }
      }else if(p.onGround || y<d.y-50)d.open=false;
    }else if(d.kind==='ring'){
      if(!d.cd && Math.hypot(dx,y-d.y)<42){
        p.jumps=maxJumps();p.dashLeft=maxDash();p.dashCd=0;
        d.cd=2;sfx.check();burst(x,y,'#9fffe1',24);
      }
    }else if(d.kind==='fall'){
      if(!d.cd && Math.abs(dx)<140)d.cd=3.6;
      if(d.cd>2){
        const t=Math.max(0,2.9-d.cd);
        d.by=80+1060*t*t;
        if(d.by>=460){d.cd=2;shake=5;burst(d.x,466,'#fda76e',17);impact(.65,true);}
        else if(t>0 && Math.abs(dx)<32 && Math.abs(y-d.by)<p.h/2+18)hurt();
      }
    }
    if(player!==p || state!=='play')return;
  }
}

function drawDevices(c) {
  function gem(x,y,r,color) {
    c.save();c.translate(x,y);c.rotate(Math.PI/4);c.fillStyle='#172936';c.strokeStyle=color;c.lineWidth=2;
    c.fillRect(-r,-r,2*r,2*r);c.strokeRect(-r,-r,2*r,2*r);
    c.fillStyle=color;c.fillRect(-r*.45,-r*.45,.9*r,.9*r);c.restore();
  }
  for(const d of L.devices){
    if(d.x>cam.x+W+300 || d.x+Math.max(d.size*T,320)<cam.x)continue;
    c.save();c.translate(d.x,0);
    const mint='#82ffe0',gold='#ffdc87',fire='#ff724c';
    if(d.kind==='bridge'){
      c.fillStyle=d.open?mint:gold;c.fillRect(-25,474,50,6);
      gem(0,459,8,mint);
      for(let i=0;i<d.size;i++){
        c.globalAlpha=d.open?(d.cd<1?.6+.4*Math.sin(worldTime*18):1):.3;
        c.fillStyle=mint;c.fillRect(62+T*i,480,36,d.open?5:1);
      }
    }else if(d.kind==='belt'){
      c.fillStyle='#3c3132';c.fillRect(-20,478,d.size*T,14);
      c.fillStyle=gold;
      for(let i=0;i<d.size*2;i++){
        const x=i*20-(worldTime*88)%20;
        c.beginPath();c.moveTo(x,485);c.lineTo(x+7,481);c.lineTo(x+7,489);c.fill();
      }
    }else if(d.kind==='pendulum'){
      c.beginPath();c.moveTo(0,d.y);c.lineTo(d.bx-d.x,d.by);
      c.strokeStyle='#302634';c.lineWidth=6;c.stroke();c.strokeStyle=gold;c.lineWidth=2;c.setLineDash([5,3]);c.stroke();c.setLineDash([]);
      gem(0,d.y,10,gold);c.translate(d.bx-d.x,d.by);
      c.beginPath();c.arc(0,0,21,0,Math.PI*2);c.fillStyle='#562d2b';c.fill();c.strokeStyle=fire;c.lineWidth=4;c.stroke();
      c.shadowBlur=13;c.shadowColor=fire;gem(0,0,10,gold);
    }else if(d.kind==='seal'){
      c.fillStyle='#45383b';c.fillRect(-22,463,44,17);
      if(!d.open){
        const g=c.createLinearGradient(-11,0,11,0);
        g.addColorStop(0,'#f6c680');g.addColorStop(.5,'#724139');g.addColorStop(1,'#ffce7a');c.fillStyle=g;c.fillRect(-11,0,22,467);
        for(let y=80;y<448;y+=56)gem(0,y,11,gold);
        c.fillStyle='#172734f0';c.fillRect(-102,304,204,29);
        c.textAlign='center';c.fillStyle=gold;c.font='bold 16px system-ui';c.fillText('공격 또는 대시로 봉인 해제',0,324);
      }else gem(0,470,7,mint);
    }else if(d.kind==='jet'){
      c.fillStyle='#452b37';c.fillRect(-22,472,44,12);c.fillStyle=gold;c.fillRect(-19,476,38,3);
      if(d.phase===1){c.fillStyle=gold; for(let j=0;j<5;j++)c.fillRect(-14+j*7,468-(worldTime*140+7*j)%31,3,6);}
      if(d.height){
        c.shadowBlur=13;c.shadowColor=fire;
        for(let k=-1;k<=1;k++){
          c.fillStyle=k===0?'#ffdd76':fire;
          const x=k*11,h=d.height*(k===0?1:.72);
          c.beginPath();c.moveTo(x-9,473);c.quadraticCurveTo(x-14,471-h*.44,x+Math.cos(20*worldTime+k)*6,473-h);
          c.lineTo(x+10,473);c.fill();
        }
      }
    }else if(d.kind==='pool'){
      const g=c.createLinearGradient(0,d.y,0,560);g.addColorStop(0,'#51f7f54f');g.addColorStop(1,'#1052a585');
      c.fillStyle=g;c.fillRect(-20,d.y,d.size*T,560-d.y);c.beginPath();
      for(let x=-20;x<d.size*T-20;x+=5)c.lineTo(x,d.y+Math.sin(x*.061+worldTime*3)*3);
      c.strokeStyle='#99fff0';c.lineWidth=2;c.stroke();
      for(let j=0;j<25;j++){c.beginPath();c.arc(j*22-12,540-(worldTime*36+j*79)%196,2+j%4,0,7);c.strokeStyle='#97deef77';c.stroke();}
    }else if(d.kind==='ring'){
      c.globalAlpha=d.cd?.25:1;c.translate(0,d.y);c.rotate(worldTime);
      c.shadowBlur=9;c.shadowColor=mint;c.lineWidth=3;c.strokeStyle=mint;
      c.beginPath();c.arc(0,0,30,0,7);c.stroke();
      for(let k=0;k<4;k++){gem(0,-30,5,gold);c.rotate(Math.PI/2);}
    }else if(d.kind==='fall' && d.cd>2){
      c.fillStyle='#ff5e422e';c.fillRect(-23,0,46,480);
      c.fillStyle=fire;c.fillRect(-24,475,48,5);gem(0,d.by,17,fire);
    }
    c.restore();
  }
}
