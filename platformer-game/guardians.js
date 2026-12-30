// Ancient guardians. All timers use the hazard clock so focus also slows warnings.
window.LumenGuardians = (() => {
  const list = [
    {name:'이끼 거신', tip:'땅을 치면 점프로 충격파를 넘으세요.'},
    {name:'태양매', tip:'붉은 선이 보이면 앉아서 광선을 피하세요.'},
    {name:'청동 독전갈', tip:'바닥의 가시가 솟는 순간 뛰어오르세요.'},
    {name:'설산의 사슴왕', tip:'고드름이 떨어질 자리는 붉게 빛나요. 옆으로 피하세요.'},
    {name:'황금 코브라', tip:'빛줄기는 앉아서, 독가시는 점프로 피하세요.'},
    {name:'조수의 파수꾼', tip:'솟구치는 물기둥 사이로 이동하고 파도를 넘으세요.'},
    {name:'붉은 날개 사자', tip:'떨어지는 불덩이를 비켜선 뒤 불길을 넘으세요.'},
    {name:'흑요석 거미', tip:'거미줄 기둥 사이의 빈 공간을 찾으세요.'},
    {name:'별을 삼킨 용', tip:'바닥을 훑는 파동과 별똥별이 번갈아 와요.'},
    {name:'일식의 군주', tip:'세로 빛은 옆으로 피하고 가로 빛은 숙여 피하세요.'},
  ];
  // Upper glaze, lower glaze, highlight, inner light, shadow.
  const palettes = [
    ['#a5c581','#476366','#dbec95','#8dffbd','#22343a'],
    ['#ffd692','#be5737','#ffe79a','#fff675','#482447'],
    ['#d79158','#6e3c42','#ffcda1','#91ff8c','#2f1934'],
    ['#c6eeff','#5a8bbc','#f5fdff','#62ffe6','#233258'],
    ['#f4c665','#a55628','#ffffaf','#55ffcd','#23394a'],
    ['#6bd6ce','#306598','#b8febd','#b9fffb','#172b54'],
    ['#ffab54','#a72c38','#ffe79a','#ffdb51','#3d1532'],
    ['#b695ce','#493c6e','#ffc4d9','#ff5096','#23172d'],
    ['#6ab7b5','#25436a','#ffe39d','#94fbff','#1b1b3a'],
    ['#9c83b9','#433263','#ffd696','#ffd06d','#170f2f']
  ];
  const floor=480;
  const clamp=(n,lo,hi)=>Math.min(hi,Math.max(lo,n));
  const tau=2*Math.PI;

  function cast(b,p) {
    const enraged=b.hp<=b.maxHp/2;
    const beat=b.beat++, target=p.x+p.w/2;
    const speed=300+b.index*5+(enraged?15:0);
    const warn=enraged?.92:1.05;
    const width=b.x-b.left;
    const add=(kind,x,y,w,h,life,delay=0,vx=0)=>{
      b.threats.push({kind,x,y,w,h,life,wait:warn+delay,lead:warn,vx});
    };
    const wave=(delay=0)=>add('wave',b.x-18,floor-32,30,32,(width+20)/speed,delay,-speed);
    const ray=(delay=0)=>add('ray',b.left,445,width+10,10,.44,delay);
    const column=(kind,x,delay=0)=>{
      const w=kind==='spike'?54:kind==='fall'?44:50;
      const h=kind==='spike'?78:floor-72;
      // Ignore extra lanes outside the arena instead of stacking them at a wall.
      if (x<b.left || x>b.x) return;
      const left=clamp(x-w/2,b.left,b.x-w);
      add(kind,left,floor-h,w,h,kind==='fall'?.66:.37,delay);
    };
    const lanes=(kind,gap,count=1,delay=0)=>{
      for(let i=-count;i<=count;i++) column(kind,target+i*gap,delay);
    };
    switch(b.index) {
      case 0:
        wave();
        if(enraged) wave(1.15);
        break;
      case 1:
        ray();
        if(enraged) column('fall',target,1.15);
        break;
      case 2:
        lanes('spike',142,enraged?2:1);
        if(enraged) column('spike',target+(beat%2?70:-70),1);
        break;
      case 3:
        lanes('fall',enraged?125:165,enraged?2:1);
        if(enraged) column('fall',target+62,1.08);
        break;
      case 4:
        if(beat%2) lanes('spike',130);
        else ray();
        if(enraged) wave(1.05);
        break;
      case 5:
        if(beat%2) wave();
        else lanes('pillar',176);
        if(enraged && !(beat%2)) lanes('pillar',132,1,1.14);
        break;
      case 6:
        lanes('fall',170);
        wave(1.28);
        if(enraged) column('fall',target+88,.38);
        break;
      case 7:
        lanes('pillar',136,2);
        if(enraged) {
          for(let i=-2;i<2;i++) column('pillar',target+68+i*136,1.23);
        } else column('spike',target-70,1.2);
        break;
      case 8:
        if(beat%2) lanes('fall',145,2);
        else { wave(); wave(1.18); }
        if(enraged && beat%2) ray(1.46);
        break;
      case 9:
        if(beat%3===0) { lanes('pillar',154,2); ray(1.25); }
        if(beat%3===1) { ray(); wave(1.04); }
        if(beat%3===2) { lanes('fall',136,2); lanes('spike',160,1,1.11); }
        if(enraged) wave(2.33);
        break;
    }
    // Leave a breathing space after the *last* attack, even after phase changes.
    b.nextCast=b.t+Math.max(0,...b.threats.map(a=>a.wait+a.life))+(enraged?.07:.36);
    if(typeof beep==='function') beep(enraged?174:116,.22,'triangle',.055,88);
  }

  function update(b,p,dt) {
    if (!b.active || b.hp<=0) return;
    if (!b.threats || b.t<b.lastTime) {
      b.threats=[]; b.nextCast=1.25; b.beat=0;
    }
    b.lastTime=b.t;
    if (b.t>=b.nextCast) cast(b,p);
    for(const a of b.threats) {
      a.wait-=dt;
      if(a.wait>0) continue;
      a.x+=a.vx*dt; a.life-=dt;
      if(a.kind==='fall') {
        a.h=44;
        a.y=72+Math.min(1,((.66-a.life)/.56)**2)*(floor-72-a.h);
      }
      // Slightly forgiving compared with the visible boundary. One hit per hazard.
      if(!a.hit && p.x+p.w-3>a.x && p.x+3<a.x+a.w &&
          p.y+p.h-1>a.y && p.y+3<a.y+a.h) {
        a.hit=true; hurt(); return;
      }
    }
    if(b.threats.some(a=>a.life<=0)) b.threats=b.threats.filter(a=>a.life>0);
  }

  const cache = new Map();
  function draw(c,b,time) {
    if(b.hp<=0) return;
    const [top,bottom,edge,glow,shadow]=palettes[b.index];
    const ink='#160f25', white='#fffbdc';
    const enraged=b.hp<=b.maxHp/2;
    const gem=b.flash>.22?white:enraged?'#ff6145':glow;
    const t=time*(b.active?(enraged?1.3:1):.38);
    const attacks=b.active?b.threats||[]:[];
    const charging=attacks.some(a=>a.wait>0 && a.wait<=a.lead);
    const pulse=Math.sin(t*3.8), sway=Math.sin(t*2.6);
    const breath=3*pulse-(charging?5:0);
    function pose(x,y,r,fn,sx=1,sy=1){
      c.save(); c.translate(x,y); if(r)c.rotate(r); c.scale(sx,sy); fn(); c.restore();
    }
    function mirror(fn) { fn(); pose(0,0,0,fn,-1); }
    function shade(y1,y2,...colors){
      const g=c.createLinearGradient(0,y1,0,y2);
      colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));
      return g;
    }
    function path(d,fill,stroke=ink,width=2){
      let form=cache.get(d);
      if(!form){form=new Path2D(d);cache.set(d,form);}
      if(fill){c.fillStyle=fill;c.fill(form);}
      if(stroke){c.lineWidth=width;c.strokeStyle=stroke;c.stroke(form);}
    }
    function oval(x,y,w,h,col,rot=0){
      c.beginPath();c.ellipse(x,y,w,h,rot,0,tau);c.fillStyle=col;c.fill();
    }
    function halo(x,y,r,color){
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color+'a0');g.addColorStop(1,color+'00');
      oval(x,y,r,r,g);
    }
    function ring(x,y,r,color,width=1,start=0,end=tau) {
      c.strokeStyle=color; c.lineWidth=width; c.beginPath(); c.arc(x,y,r,start,end); c.stroke();
    }
    function line(x1,y1,x2,y2,color,width){
      c.beginPath(); c.moveTo(x1,y1); c.lineTo(x2,y2); c.strokeStyle=color; c.lineWidth=width;c.stroke();
    }
    function jewel(x,y,r,col=gem) {
      pose(x,y,0,()=>{
        path('M0 -12L9 0 0 12 -9 0Z',ink,edge,1);
        if(!b.active)return;
        halo(0,0,18+2*pulse,col);
        path('M0 -8L6 0 0 8 -6 0Z',col,null);
        path('M0 -8L1 0 -6 0Z',white,null);
        path('M6 0L0 8 1 0Z','#372b4970',null);
      },r/10,r/10);
    }
    function eye(x,y,r,angle=-.25) {
      pose(x,y,angle,()=>{
        oval(0,0,10,6,ink);
        if(!b.active){line(-6,0,6,0,bottom,2);return;}
        halo(0,0,17,gem);
        oval(0,0,7,3.5,gem);oval(-1,0,1.6,3,white);
      },r/9,r/9);
    }

    // Red outlines preview exact lanes, independent of the guardian palette.
    function warning(a) {
      const f=1-a.wait/a.lead;
      const x=a.x+a.w/2;
      const danger=a.wait<.28?'#ffdc82':'#ff7055';
      c.fillStyle='rgba(255,68,35,'+(.08+.18*f)+')';
      if(a.kind==='ray'||a.kind==='wave'){
        const y=a.kind==='ray'?a.y+5:floor-14;
        const x0=b.left, span=b.x-x0;
        c.fillRect(x0,y-6,span,12);
        c.setLineDash([10,7]);
        line(x0,y,b.x,y,danger,2);
        c.setLineDash([]);
        line(b.x-span*f,y,b.x,y,danger,3);
        for(let u=x0+48;u<b.x;u+=92)pose(u,y,0,()=>{
          if(a.kind==='wave')path('M-7 -10L0 -18L7 -10',null,danger,3);
          else path('M-7 9L0 16L7 9',null,danger,3);
        });
      }else {
        c.fillRect(a.x,a.y,a.w,a.h);
        for(const sx of [a.x,a.x+a.w])line(sx,a.y,sx,floor,danger,1.5);
        line(x-f*a.w/2,floor-3,x+f*a.w/2,floor-3,danger,5);
        pose(x,floor-61+6*Math.sin(a.wait*14),0,()=>{
          path('M0 -16L14 8H-14Z',danger,ink,1);
          path('M0 -7V0M0 4V5',null,ink,3);
        });
      }
    }
    function attack(a) {
      const hot=enraged?'#ff5839':glow;
      const x=a.x+a.w/2,y=a.y+a.h/2;
      if(a.kind==='wave') {
        pose(x,y,0,()=>{
          halo(0,0,42,hot);
          path('M-16 15Q-8 -8 9 -20L5 -5L22 -10L14 5L38 11L15 14Z',hot,ink);
          path('M-12 13L2 -4L0 7L13 11Z',white,null);
        });
      } else if(a.kind==='ray') {
        line(b.left,y,b.x+30,y,hot+'5c',25);
        line(b.left,y,b.x+30,y,hot,12);
        line(b.left,y,b.x+30,y,white,5);
      } else if(a.kind==='spike'){
        for(let i=-1;i<=1;i++)pose(x+i*15,floor,0,()=>{
          path('M-12 0L0 -78L12 0Z',hot,ink);
          path('M0 -75L1 -5L-8 -1Z',white,null);
        },1,1-.27*Math.abs(i));
      } else if(a.kind==='fall'){
        pose(x,y,0,()=>{
          halo(0,0,46,hot);
          if(b.index===3) {
            path('M-21 -9L-10 -23H10L21 -9L0 22Z',top,hot);
            path('M-10 -22L-3 -9L0 22L10 -22Z',bottom,null);
            path('M-21 -8H20M-10 -22L0 22',null,white,2);
          } else {
            path('M-21 0L-14 -50L-7 -29L3 -69L20 0Z',shade(-65,0,hot+'00',hot),null);
            pose(0,0,t*5,()=>{
              path('M-22 -6L-10 -21L13 -18L22 4L10 21L-14 15Z',bottom,hot,3);
              jewel(0,0,14);
            });
          }
        });
      } else {
        if(b.index===7) {
          c.fillStyle=hot+'99';c.fillRect(a.x,a.y,a.w,a.h);
          for(let j=0;j<12;j++) {
            const y=a.y+34*j;
            line(x-23,y,x+23,y+34,white,2);
            line(x+23,y,x-23,y+34,white,2);
          }
          for(const dx of [-23,0,23])line(x+dx,a.y,x+dx,floor,white,3);
        } else {
          c.fillStyle=shade(a.y,floor,hot+'82',hot,white);
          c.fillRect(a.x,a.y,a.w,a.h);
          line(x,a.y,x,floor,white,9);
          for(let j=0;j<6;j++)oval(x,floor-((time*350+65*j)%390),31,4,white);
        }
      }
    }

    c.save();c.lineJoin='round'; c.lineCap='round';c.shadowBlur=0;
    for(const a of attacks) if(a.wait>0 && a.wait<a.lead)warning(a);
    for(const a of attacks) if(a.wait<=0)attack(a);
    c.translate(b.x+b.w/2,b.y+b.h);
    c.scale(b.w/116,b.h/144);
    oval(0,-2,73,9,'#0b112480');
    if(b.active){
      halo(0,-84,116,charging?'#ff7644':gem);
      for(let i=0;i<9;i++){
        const r=83+8*Math.sin(i+time*4);
        const ang=i*tau/9+time*.45;
        const x=r*Math.cos(ang),y=-84+r*.85*Math.sin(ang);
        oval(x,y,1.5,3,gem,ang+.5);
      }
    }
    if(b.flash>.22) c.translate(-2,1);
    const metal=shade(-130,-24,edge,top,bottom,shadow);
    const gold=shade(-136,-38,'#fff5ab','#ebae56','#885033');
    const shell=shade(-136,-40,top,bottom,shadow);
    const crack='#1f1529a8';

    // Segmented pauldrons, filigree and wings share a carved bronze trim.
    function wing(x,y,angle,scale=1){
      pose(x,y,angle,()=>{
        for(let i=0;i<6;i++)pose(3,0,i*.26-.62,()=>{
          const long=1-i*.084;
          pose(0,0,0,()=>{
            path('M0 -9Q28 -15 83 -28Q72 2 34 8L4 12Z',shade(-24,10,edge,top,bottom,shadow),ink);
            path('M14 0L70 -18L28 1',edge,null);
            path('M53 -13L57 -7L64 -17',null,edge,1.2);
          },long,1);
        });
        path('M-7 19L-6 -11L23 -30L40 -22L19 -13L25 -6L9 3L11 14Z',shade(-25,13,edge,top,bottom),ink);
        jewel(6,-10,8);
      },scale,scale);
    }
    function paw(x,y,size=1) {
      pose(x,y,0,()=>{
        path('M-14 -40L14 -37L11 -15L19 -4L14 0H-17L-19 -8L-11 -16Z',shade(-42,0,top,bottom,shadow));
        path('M-14 -22L13 -20L12 -14L-13 -17Z','#d19a52',ink,1);
        for(let j=-1;j<=1;j++)pose(j*10,0,0,()=>path('M-4 0L0 -9L5 0Z',edge,ink,1));
      },size,size);
    }
    function chin(){
      path('M-25 -72L-18 -55L0 -44L18 -55L25 -72Z',shadow);
      path('M-17 -66L0 -55L17 -66',null,edge,2);
      jewel(0,-54,6);
    }

    function colossus(){
      mirror(()=>{
        paw(23,0,1.22);
        path('M3 -62L31 -72L41 -27L14 -21L6 -34Z',metal);
        path('M13 -43L28 -39L32 -48',null,edge,2);
        pose(0,breath,0,()=>{
          path('M27 -92L62 -89L78 -74L71 -53L39 -57Z',metal);
          path('M36 -83L58 -80L65 -73L60 -63L43 -68Z',shadow,edge,1.6);
          jewel(52,-72,7);
        });
        pose(58,-37+breath*(charging?3:1),.13*sway,()=>{
          path('M-18 -22L14 -22L20 -10L19 18L8 26L-17 23L-22 -1Z',shade(-25,22,edge,top,bottom,shadow));
          path('M-16 -12L14 -12M-17 -7L16 -7',null,shadow,2);
          for(let i=-1;i<=1;i++)pose(i*11,16,0,()=>path('M-4 0V-12L4 -14L5 2L0 6Z',bottom,ink,1));
        });
      });
      pose(0,breath,0,()=>{
        path('M-44 -84L0 -98L44 -84L34 -39L0 -25L-34 -39Z',metal);
        path('M-43 -123L-30 -138H31L44 -123L37 -71L24 -60H-24L-37 -71Z',metal);
        path('M-38 -116L-28 -125H27L38 -116L31 -77L0 -63L-31 -77Z',shadow,edge);
        mirror(()=>{
          path('M3 -98L29 -111L27 -90L14 -84Z','#47776d',ink,1);
          eye(16,-95,11,-.35);
          path('M4 -105L22 -115L23 -120L34 -116L31 -110L7 -99Z',gold);
          path('M3 -80L16 -78L28 -84L16 -73H6Z',bottom,ink,1);
          path('M14 -137L22 -128L20 -119L28 -114',null,crack,2);
          path('M1 -63L28 -73L23 -57L2 -47Z',gold);
          for(let i=0;i<4;i++){
            const x=10+i*8;
            oval(x,-136+2*Math.sin(x),8,4+i%3,'#63884a');
            oval(x,-139+2*Math.sin(x),6,2,'#b4ce68');
          }
          path('M31 -136Q43 -117 33 -99M37 -134Q47 -126 47 -114',null,'#74a64a',3);
        });
        jewel(0,-119,12);jewel(0,-52,15);
      });
    }

    function hawk(){
      const flap=Math.sin(t*3)*.21;
      pose(0,breath,0,()=>{
        ring(0,-100,60,edge,2);
        ring(0,-100,56,'#ad663a',3);
        pose(0,-100,t*.16,()=>{
          for(let i=0;i<16;i++)pose(0,0,i*tau/16,()=>{
            path('M-3 -57L0 -70L3 -57Z',edge,ink,1);
          });
        });
        mirror(()=>wing(38,-79,flap-.15,.98));
        mirror(()=>{
          path('M-1 -82L29 -91L39 -58L18 -26L29 -18L8 -10L0 -1Z',metal);
          path('M6 -38L17 -46L14 -27L6 -23Z',gold);
          pose(31,-23+sway*2,0,()=>{
            for(let i=-1;i<=1;i++) pose(i*7,1,.2*i,()=>path('M-4 -8Q5 -6 2 7L-2 12Q0 4 -4 2Z',edge,ink,1));
          });
        });
        path('M-38 -111Q0 -154 38 -111L37 -91L28 -68L0 -48L-28 -68L-37 -91Z',shade(-136,-53,'#ffedbc','#e7a355','#783640'));
        mirror(()=>{
          path('M3 -102L22 -111L49 -129L41 -106L26 -90L10 -83Z',shadow,ink);
          path('M1 -106L14 -117L53 -134L42 -119L5 -98Z',gold,ink,1);
          eye(18,-99,12,-.48);
          path('M35 -89L21 -85L15 -67L31 -75Z',edge,ink,1);
          path('M3 -50L30 -66L26 -53L5 -40Z',shadow,edge,1.5);
        });
        path('M-13 -88L0 -100L13 -88L10 -73L0 -57L-11 -77Z',gold);
        path('M0 -96L0 -59L-9 -81Z',white,null);
        jewel(0,-121,11);jewel(0,-45,10);
      });
    }

    function scorpion(){
      // The stinger unfurls along a curved chain, independent of the shell.
      let x=24,y=-56;
      for(let i=0;i<10;i++){
        const angle=-.62-i*.368+.046*Math.sin(t*2.8+i*.63)+(charging?-.079:0);
        const nx=x+16*Math.cos(angle),ny=y+16*Math.sin(angle);
        pose(x,y,angle,()=>{
          path('M-7 -7Q2 -17 14 -10L20 -5V6L10 10L-8 8Z',shade(-13,11,top,bottom,shadow));
          path('M2 -10L6 0L2 9',null,edge,2);
        });
        x=nx;y=ny;
      }
      pose(x,y,sway*.28,()=>{
        path('M17 -12Q-10 -30 -19 -6L-12 16L-9 4L7 -2Z',shade(-12,18,top,bottom,shadow));
        path('M-12 -4Q-5 18 -24 24Q0 23 5 -3Z',edge);
        jewel(0,-8,11);
      });
      mirror(()=>{
        for(let j=0;j<3;j++)pose(38,-27-j*4,sway*.045-j*.23,()=>{
          path('M-9 10L14 -7L31 9L31 29L21 11L11 7Z',shade(-7,21,top,bottom,shadow));
        });
        pose(56,-52+breath,.3+sway*.13,()=>{
          path('M-14 12Q-28 -11 -11 -32L6 -50L3 -23L-3 -12L11 -6L9 8Z',shade(-51,9,edge,top,bottom));
          pose(4,-8,charging?-.55:.18*sway,()=>{
            path('M-4 15Q24 4 19 -19L11 -34L6 -14L-3 -6Z',shade(-34,8,edge,top,bottom));
          });
          jewel(0,0,8);
        });
      });
      pose(0,breath*.6,0,()=>{
        path('M-45 -55L-26 -95L4 -104L34 -92L44 -54L32 -12L0 -4L-32 -12Z',metal);
        mirror(()=>{
          path('M0 -92L38 -68L25 -71L5 -82Z',gold,ink,1);
          path('M5 -67L36 -73L34 -41L12 -38Z',shadow);
          eye(20,-52,13,-.38);eye(28,-64,5);
          path('M12 -36L34 -38Q30 -14 7 -8L17 -25Z',edge);
          path('M4 -75L26 -87L8 -82Z',glow,ink,1);
        });
        jewel(0,-76,13); jewel(0,-28,7);
      });
    }

    function stag(){
      mirror(()=>{
        pose(24,-25,.1,()=>{
          path('M-10 -35L12 -31L6 -12L8 12L15 25H-13L-7 11L-14 -14Z',shade(-30,23,top,bottom,shadow));
          path('M-11 15H8L13 22H-10Z',edge,ink,1);
        });
        path('M0 -106L44 -94L50 -53L39 -39L31 -47L13 -19L0 -33Z',metal);
      });
      pose(0,breath,.04*sway,()=>{
        mirror(()=>{
          pose(17,-102,-.03*sway,()=>{
            path('M-4 14L19 -13L18 -39L5 -58L12 -82L12 -60L23 -54L28 -75L34 -48L28 -23L47 -38L49 -64L55 -44L70 -63L64 -38L47 -22L34 -13L26 1L13 21Z',shade(-72,18,white,'#90d5f1','#4064a6'));
            path('M1 12L24 -20L25 -43M26 -16L53 -33',null,white,2);
            jewel(39,-18,7);
          });
          path('M21 -90Q39 -107 61 -94Q49 -67 23 -72Z',top);
          path('M26 -83Q43 -96 51 -90Q41 -77 28 -77Z','#8e7cac',null);
        });
        path('M-33 -97L-18 -121L0 -110L18 -121L33 -97L26 -66L12 -46L9 -37L0 -33L-9 -37L-12 -46L-26 -66Z',metal);
        mirror(()=>{
          path('M2 -99L15 -109L30 -98L12 -85L6 -56Z',top,null);
          path('M12 -84L27 -93L23 -75L8 -68Z',shadow);
          eye(17,-80,9,-.34);
          path('M3 -90L15 -102L11 -90L4 -71Z',white,ink,1);
          path('M20 -59L41 -64L13 -38Z',edge,ink,1);
        });
        oval(0,-46,10,6,ink); oval(-2,-47,4,1,top);
        jewel(0,-105,12);jewel(0,-31,8);
      });
    }

    function cobra(){
      for(let j=0;j<3;j++){
        const w=53-j*8;
        oval(0,-12-13*j,w+2,14,ink);
        oval(0,-12-13*j,w,12,shade(-26-j*13,-13*j,top,bottom,shadow));
        for(let k=-3;k<=3;k++) oval(k*w/4,-13-13*j,3,5,'#daac51',-.5);
      }
      pose(sway*6,breath,0,()=>{
        path('M-20 -22Q-12 -56 -49 -82Q-76 -126 -18 -139Q0 -149 18 -139Q76 -126 49 -82Q12 -56 20 -22Z',metal);
        mirror(()=>{
          path('M13 -60Q69 -109 34 -127L12 -130L24 -111L14 -82Z',shadow,edge,2);
          path('M16 -63L42 -90L27 -91L44 -107L18 -101Z','#228880',edge,1);
          for(let j=0;j<3;j++)oval(23+j*7,-92-j*9,4,6,top,.55);
        });
        for(let j=0;j<4;j++)pose(0,-57+j*10,0,()=>{
          path('M-17 -10H17L16 1L0 6L-16 1Z',shade(-10,5,edge,bottom),ink,1);
        });
        path('M-33 -112L-15 -136H15L33 -112L22 -87L17 -69L0 -62L-17 -69L-22 -87Z',metal);
        mirror(()=>{
          path('M3 -98L31 -113L24 -91L5 -87Z',shadow);
          eye(15,-98,11,-.33);
          path('M7 -75L17 -77L10 -56Z',white);
          path('M4 -107L22 -119L37 -123L5 -101Z',edge,ink,1);
        });
        pose(0,-66,sway*.14,()=>path('M-2 0L-3 23L-10 31L0 26L9 32L3 22L2 0Z','#ff4a6e',ink,1));
        path('M-11 -120L0 -157L11 -120L0 -109Z',gold);
        jewel(0,-125,12);
        oval(-6,-81,2,3,shadow);oval(6,-81,2,3,shadow);
      });
    }

    function tide(){
      // Each arm is a tapering articulated spiral. The inner suckers trail the bend.
      function arm(i){
        let x=10,y=-48;
        for(let j=0;j<12;j++){
          const a=1.41-i*.43-j*j*.013-.26*Math.sin(t*3+i*.85-j*.4);
          const nx=x+7*Math.cos(a),ny=Math.min(-8,y+7*Math.sin(a));
          const width=20-1.25*j;
          line(x,y,nx,ny,ink,width+3);
          line(x,y,nx,ny,i%2?bottom:shadow,width);
          line(x,y-2,nx,ny-2,top,width*.63);
          if(j%2===1) oval(x-Math.sin(a)*width*.26,y+Math.cos(a)*width*.26,width*.2,width*.16,edge,a);
          x=nx;y=ny;
        }
        oval(x,y,3,3,gem);
      }
      mirror(()=>{arm(3);arm(1);arm(2);arm(0);});
      pose(0,breath,0,()=>{
        path('M-36 -54Q-68 -125 0 -129Q68 -125 36 -54L12 -24L-12 -24Z',metal);
        mirror(()=>{
          path('M8 -84L41 -99L37 -67L17 -58L8 -66Z',shadow,top);
          eye(24,-74,15,-.27);
          path('M3 -89L23 -100L38 -96L9 -79Z',gold);
          path('M7 -52L21 -61Q23 -34 7 -17Q16 -31 7 -52Z',top,ink,1);
          for(let i=0;i<3;i++) oval(35+i*2,-59+i*7,2.4,2.4,edge);
        });
        path('M-48 -140L-29 -121L-23 -140L-11 -123L0 -151L11 -123L23 -140L29 -121L48 -140L36 -99L0 -90L-36 -99Z',gold);
        path('M-36 -116L0 -107L36 -116L32 -103L0 -94L-32 -103Z',shadow,edge);
        path('M-10 -52L0 -67L10 -52L0 -29Z',gold);
        jewel(0,-105,16);
      });
    }

    function lion(){
      mirror(()=>{
        wing(37,-75,-.2+.17*pulse,.86);
        paw(32,0,1.2);
      });
      pose(0,breath*.65,0,()=>{
        // Radiating layered locks of a lion's mane.
        pose(0,-84,0,()=>{
          for(let i=0;i<18;i++){
            pose(0,0,i*tau/18+.04*Math.sin(t*3+i),()=>{
              path('M-15 -22L-22 -52L-12 -45L-5 -69L6 -56L18 -64L13 -31Z',shade(-68,-23,i%2?edge:top,'#ea5836','#8e183a',shadow));
              path('M-7 -56L-2 -38L-11 -42L1 -28',null,'#ffec815f',2);
            });
          }
        });
        path('M-29 -111L-15 -125H15L29 -111L38 -81L29 -63L15 -50H-15L-29 -63L-38 -81Z',metal);
        mirror(()=>{
          path('M18 -113L39 -127L43 -105L33 -96Z',top);
          path('M26 -112L37 -118L36 -102Z',shadow,null);
          path('M7 -94L37 -104L27 -81L12 -78Z',shadow);
          eye(20,-91,10,-.33);
          path('M7 -100L17 -112L40 -109L21 -103L10 -93Z',gold);
          path('M8 -73L34 -76L26 -61L20 -64L19 -56L5 -61Z',edge,ink,1);
        });
        oval(0,-61,19,18,shadow);
        oval(0,-57,10,7,'#de4459');
        mirror(()=>{
          path('M8 -68L18 -68L11 -48Z',white,ink,1);
          oval(9,-72,12,8,'#ffc889');
          for(let j=0;j<3;j++)oval(9+3*j,-71+2*(j%2),1,1,shadow);
        });
        path('M-12 -79Q0 -84 12 -79L0 -69Z',ink);
        jewel(0,-116,11);jewel(0,-31,12);
      });
    }

    function spider(){
      mirror(()=>{
        for(let i=0;i<4;i++){
          const bend=4*Math.sin(t*3.4+i*1.8);
          const kx=47+i*11+bend,ky=-124+i*26+breath;
          const fx=86-i*10,fy=i===3?-4:-89+i*32;
          const attachX=22,attachY=-80+i*7;
          line(attachX,attachY,kx,ky,ink,17);
          line(attachX,attachY,kx,ky,bottom,12);
          line(attachX,attachY-4,kx,ky-4,top,3);
          pose(kx,ky,Math.atan2(fy-ky,fx-kx)-Math.PI/2,()=>{
            const len=Math.hypot(fy-ky,fx-kx);
            pose(0,0,0,()=>path('M-9 0L3 -9L9 5L1 43L-4 26Z',shade(-7,43,edge,bottom,shadow)),1,len/43);
          });
          jewel(kx,ky,7);
        }
      });
      pose(0,breath,0,()=>{
        path('M0 -144L32 -134L44 -113L33 -78L0 -60L-33 -78L-44 -113L-32 -134Z',metal);
        mirror(()=>{
          path('M0 -139L28 -128L37 -112L17 -120L12 -113L1 -121Z',shadow,edge,1);
          path('M3 -108L23 -113L14 -98L7 -97Z',edge,ink,1);
        });
        jewel(0,-120,14);
        path('M-39 -72L-24 -95L0 -88L24 -95L39 -72L31 -31L10 -22L0 -32L-10 -22L-31 -31Z',shell);
        mirror(()=>{
          path('M7 -43L24 -52L35 -27L18 -7L18 -24Z',shade(-50,-8,edge,top,bottom));
          path('M10 -39L13 -14L2 -27Z',white,ink,1);
          eye(12,-54,12,-.62);
          eye(27,-65,8,-.5);
          eye(21,-77,6);
          eye(8,-73,5);
        });
      });
    }

    function dragon(){
      pose(0,breath,0,()=>{
        ring(0,-87,70,'#b3f9ff88',1.7);
        ring(0,-87,66,'#b3f9ff88',1);
        pose(0,-87,t*.6,()=>{
          for(let i=0;i<7;i++)pose(0,0,i*tau/7,()=>jewel(0,-68,i%2?6:9));
        });
      });
      // Coiled plated body tapers toward the left and the head turns to the hero.
      let x=-56,y=-26;
      for(let j=0;j<18;j++){
        const nx=-52+j*7, ny=-27+5*Math.sin(t*2-j*.43)-Math.max(0,j-9)**2*.86;
        const r=7+Math.min(14,j*1.5);
        pose(nx,ny,Math.atan2(ny-y,nx-x),()=>{
          path('M-9 -8L-14 -28L8 -12Z',gold);
          oval(0,0,r,r,ink);
          oval(0,0,r-1,r-1,shade(-r,r,top,bottom,shadow));
          path('M-6 -11L1 0L-8 11',null,edge,1);
        });
        x=nx; y=ny;
      }
      pose(-6,breath,.04*pulse,()=>{
        for(let i=0;i<6;i++)pose(19,-86,-1+i*.36+.09*Math.sin(i+t*4),()=>{
          path('M0 -13L27 -22L22 -12L62 -16L42 -2L58 0L17 13L-6 8Z',shade(-25,8,top,bottom,shadow));
          path('M8 -7L26 -10L21 -6L44 -10',null,edge,1.3);
        });
        path('M0 -113L24 -153L24 -136L56 -157L39 -128L10 -107Z',gold);
        path('M-29 -109L-26 -149L-18 -136L1 -158L-5 -127L-13 -104Z',gold);
        path('M-39 -75L-36 -110L-13 -125L19 -120L35 -92L13 -64L-8 -45L-50 -52L-65 -65L-60 -80Z',metal);
        path('M-60 -62L-39 -60L-9 -73L-24 -48L-57 -51Z',shadow);
        for(let i=0;i<3;i++)pose(-48+14*i,-62-i*3,0,()=>path('M-4 1L6 -1L-1 16Z',white,ink,1));
        path('M-36 -100L-6 -92L23 -106L3 -80L-30 -79Z',shadow);
        eye(-16,-90,13,.13);
        path('M-41 -114L-24 -114L-9 -105L20 -114L-13 -94Z',gold);
        path('M-55 -72Q-87 -81 -81 -46Q-76 -17 -103 -26M-30 -73Q25 -53 25 -29Q18 -6 2 -21',null,edge,2.5);
        oval(-52,-73,6,3,shadow,.2);
        jewel(4,-114,10);jewel(16,-74,7);
      });
    }

    function eclipse(){
      pose(0,-100,t*.12,()=>{
        halo(0,0,113,'#ff9c2b');
        oval(0,0,72,72,'#130b23');
        ring(0,0,72,edge,3);
        ring(0,0,64,edge,1);
        ring(0,0,53,gem,1.5);
        for(let i=0;i<24;i++)pose(0,0,i*tau/24,()=>{
          path('M-6 -72L0 -86L6 -72Z',i%3===0?gem:gold);
          if(i%3===0)path('M-5 -61L0 -54L5 -61',null,edge,1.5);
          else line(0,-64,0,-61,edge,2);
        });
      });
      mirror(()=>{
        for(let j=0;j<3;j++){
          const r=-.85+j*.78+.11*Math.sin(t*3+j);
          pose(24,-68,r,()=>{
            path('M-6 -13Q18 -6 37 -12L44 9L14 15L1 10Z',shade(-14,13,top,bottom,shadow));
            path('M31 -12L38 -13L44 9L36 11Z',edge);
            pose(54,breath,.2*j,()=>{
              path('M-13 4L-11 -9L-5 -21L0 -9L8 -19L10 -6L19 -9L9 7L-3 14Z',gold);
              jewel(0,0,8);
              if(j===1) {
                line(0,-21,0,-60,edge,2);
                path('M-9 -44L0 -83L9 -44L0 -35Z',shade(-80,-35,white,top,bottom));
                line(0,-41,0,-67,edge,1.5);
              }
            });
          });
        }
      });
      pose(0,breath*.8,0,()=>{
        path('M-35 -85L-24 -36L-38 -2L0 -13L38 -2L24 -36L35 -85Z',shell);
        mirror(()=>{
          path('M1 -71L35 -75L17 -39L26 -16L6 -27Z',gold);
          path('M12 -43L17 -32L11 -34L6 -40Z',shadow,ink,1);
        });
        jewel(0,-37,16);
        path('M-35 -108L-17 -134L0 -122L17 -134L35 -108L31 -74L0 -53L-31 -74Z',metal);
        mirror(()=>{
          path('M9 -95L34 -108L25 -80L5 -69Z',shadow);
          eye(18,-89,12,-.48);
          path('M3 -98L19 -110L50 -119L26 -99L5 -91Z',gold);
          path('M12 -110L19 -145L33 -126L46 -142L37 -117L17 -102Z',gold);
          path('M7 -68L19 -78L17 -56L7 -50Z',edge,ink);
        });
        path('M0 -161L12 -120L0 -83L-12 -120Z',gold);
        jewel(0,-118,12);
      });
    }
    const forms=[colossus,hawk,scorpion,stag,cobra,tide,lion,spider,dragon,eclipse];
    forms[b.index]();
    if(b.flash>.22){ c.globalAlpha*=.7; halo(0,-73,98,'#fff3c7'); }
    c.restore();
  }
  return { list, update, draw };
})();
