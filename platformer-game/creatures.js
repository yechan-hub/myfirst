// Creatures are painted around the center of their feet. Direction, cooldowns,
// and poses come from the simulation. The renderer never advances game state.
window.LumenCreatures = (() => {
  const shapes = new Map();
  const ink = '#201931', gold = '#ffcb68', ivory = '#fff3c9', red = '#ff453a';
  const sides = [-1,1];

  function draw(c,e,time) {
    const frozen = e.frozen > 0 && e.alive;
    const t = frozen ? 0 : time;
    const face = e.type==='turret' ? e.dir : (e.vx>0 ? 1 : -1);
    const life = e.alive ? 1 : Math.max(0,e.squish/.4);
    if (!life) return;
    const oval = (x,y,w,h,col,a=0) => {
      c.fillStyle=col; c.beginPath(); c.ellipse(x,y,w,h,a,0,Math.PI*2); c.fill();
    };
    const shape = (d,col,border) => {
      let path=shapes.get(d);
      if (!path) { path=new Path2D(d); shapes.set(d,path); }
      c.fillStyle=col; c.fill(path);
      if (border) { c.strokeStyle=border; c.stroke(path); }
    };
    const shade = (top,bottom,...colors) => {
      const g=c.createLinearGradient(0,top,0,bottom);
      colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color));
      return g;
    };
    function light(x,y,r,color) {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,color); g.addColorStop(1,color.slice(0,7)+'00');
      oval(x,y,r,r,g);
    }
    const eye = (x,y,s,a=0,color=gold) => {
      oval(x,y,s*1.15,s*1.43,ink,a);
      oval(x+.25,y-.15,s*.82,s*1.08,color,a);
      oval(x+s*.29,y-.28*s,s*.39,s*.62,ivory,a);
    };
    function legs(speed,span,color) {
      for (const side of sides) {
        const phase = t*speed+(side>0 ? Math.PI : 0);
        const lift = Math.max(0,Math.cos(phase))*2.8;
        c.save(); c.translate(side*span+Math.sin(phase)*2,-lift);
        oval(0,-4,2.4,4.1,color,.44*Math.sin(phase));
        oval(1,-1.6,3.6,1.8,ink);
        oval(2,-2.2,2.3,.68,'#d68a65'); c.restore();
      }
    }
    c.save();
    c.translate(e.x+e.w/2,e.y+e.h);
    c.lineJoin='round'; c.lineWidth=1; c.shadowBlur=0;
    c.globalAlpha*=life;
    c.scale(face*(e.alive?1:1.17),e.alive?1:.09+life*.36);
    c.save();

    if(e.type==='frog') {
      const spring = e.onG && e.cd<.24;
      c.scale(e.onG?1:.86,!e.onG?1.15:spring?.84:1+.028*Math.sin(t*5));
      const moss=shade(-24,-3,'#d3ed86','#4ea866','#185049');
      for(const s of sides) {
        oval(s*11,-7,5,7,'#1f594a',s*.6);
        oval(s*12,-2.1,5,2.1,'#79bc58');
      }
      oval(0,-11,13,10.5,ink); oval(0,-11.5,12.4,9.7,moss);
      oval(1,-8.3,8,6.8,'#d5dd93');
      oval(0,-16.5,14,7.5,moss);
      for(const s of sides) {
        const x=s*7+1;
        oval(x,-21,6.3,6.9,'#98cb5f');
        oval(x,-21,5.1,5.7,shade(-26,-16,'#fffbcf','#f7ae48'));
        oval(x+1,-21,3.3,4.4,ink); oval(x+2,-23,1.25,1.55,'white');
        oval(s*11,-15.5,2.1,1.1,'#ff8964');
        oval(s*6,-4.7,1.9,4.7,'#519751',s*.35);
        oval(s*7,-1.3,3,1.25,'#b5d96e');
      }
      shape('M-6 -15 Q2 -11 9 -15 Q3 -7 -6 -15Z',ink);
      if(spring) light(0,-19,16,'#ffc93d77');
    } else if(e.type==='charger') {
      const rush=e.charge>0;
      if(rush){
        light(4,-12,32,'#ff4b2280');
        shape('M-12 -17L-34 -20L-13 -13 M-8 -8L-30 -10L-18 -6','#ffbe79b8');
      }
      legs(rush?30:8,10,'#7e4237');
      c.translate(0,-Math.abs(Math.sin(t*(rush?30:8)))*1.4);
      c.rotate(rush?.105:0);
      shape('M-16 -9 Q-19 -18 -11 -21 L-15 -26 L-4 -24 L-8 -29 L3 -25 L1 -30 Q12 -27 15 -16 L15 -7 Q3 -1 -9 -4Z',
        shade(-30,-4,rush?'#ffbe4b':'#efa760',rush?'#ca3435':'#9b513b','#452336'),ink);
      shape('M-15 -26 L-4 -24 L-8 -29 L3 -25 L1 -30 L10 -25 L1 -23 L2 -21 L-7 -22Z',rush?red:'#ba673c');
      oval(7,-12,9,9,'#412337');
      shape('M-3 -13 Q-10 -19 -6 -25 Q2 -22 4 -16Z','#582637');
      shape('M-3 -16 L-5 -23 L1 -18Z','#e38967');
      oval(14,-9.5,4.8,5,'#cc745b'); oval(16,-10,1.1,2,ink);
      eye(8,-15,2.8,-.7,rush?red:gold);
      shape('M3 -21 L14 -16 L11 -15 L4 -17Z',rush?red:'#dc8046');
      shape('M3 -9 Q13 -3 20 -16 Q18 -3 6 -5Z',ivory);
    } else if(e.type==='ghost') {
      c.globalAlpha*=e.shy?.48:.94;
      const sway=2*Math.sin(t*5);
      c.translate(0,Math.sin(t*3)*1.6);
      light(0,-15,27,'#ba9aff91');
      c.beginPath(); c.moveTo(-15,-1);
      c.bezierCurveTo(-15,-12,-15,-28,0,-28);
      c.bezierCurveTo(15,-28,14,-13,15,0);
      for(let j=0;j<3;j++){
        const x=15-j*10;
        c.quadraticCurveTo(x-5+sway,-10+Math.sin(t*6+j)*3,x-10,-1);
      }
      c.fillStyle=shade(-28,0,'#fff8f2','#dac8ff','#8a66d5'); c.fill(); c.strokeStyle='#fffaee'; c.stroke();
      oval(2,-16,10.5,7.8,shade(-24,-9,'#2a1d4b','#643f83'));
      for(const s of sides) {
        if(e.shy) oval(2+s*4.5,-15.6,4.5,5.4,'#e5d8ff',s*.5);
        else {
          eye(2+s*4.5,-16,2.2,-s*.22,'#ff8296');
          oval(s*14,-11,3.25,5.7,'#d9bdff',s*.7);
        }
      }
      if(!e.shy) oval(2,-10.5,2,2.4,'#ff6a88');
    } else if(e.type==='thwomp') {
      const angry=e.st!=='wait';
      if(angry) light(0,-18,41,'#ff3c297f');
      if(e.st==='fall') {
        c.fillStyle=shade(-65,-32,'#ff642e00','#ff963dcc');
        for(const x of [-18,-10,4,14]) c.fillRect(x,-64,3,30);
      }
      for(let x=-15;x<=15;x+=10){
        c.save(); c.translate(x,-2);
        shape('M-5 -3 L5 -3 L0 6Z',angry?red:'#938a88',ink);
        shape('M-5 -3 L0 -3 L0 6Z','#453947'); c.restore();
      }
      shape('M-20 -34 L-14 -40 H13 L20 -34 V-7 L15 -1 H-15 L-20 -7Z',shade(-40,-1,'#ecd0a4','#83747b','#483c52'),ink);
      shape('M-16 -31 L-10 -35 H11 L16 -30 V-10 L11 -6 H-12 L-16 -10Z',shade(-34,-6,'#2d2c43','#483c51'),'#372633');
      for(const side of sides) {
        c.save(); c.scale(side,1);
        shape('M3 -25 L13 -28 L12 -20 L6 -18Z',angry?red:'#f9d490');
        shape('M4 -24 L11 -25 L9 -21 L6 -21Z',ivory);
        shape('M1 -25 L15 -33 L17 -28 L3 -22Z',shade(-32,-22,'#b9a192','#685064'));
        shape('M11 -39 L7 -34 L8 -32 L4 -28 L6 -32 L5 -34Z','#514352');
        c.restore();
      }
      shape('M-11 -11 L-8 -15 L8 -15 L11 -11Z',angry?red:'#a68a75');
      shape('M0 -40 L4 -35 L0 -29 L-4 -35Z',angry?gold:'#9ebcb9',ink);
    } else if(e.type==='bat') {
      c.translate(0,-11);
      const flap=Math.sin(t*17+(e.ox||0)*.01);
      for(const s of sides) {
        c.save(); c.scale(s,1); c.translate(6,0); c.rotate(flap*.65);
        shape('M0 0 Q7 -15 20 -11 Q15 -6 19 3 Q12 -1 11 6 Q6 1 2 7Z',
          shade(-11,6,'#fa907d','#964977','#432854'),ink);
        shape('M1 1 Q6 -14 20 -11 Q11 -10 10 5 Q10 -3 12 -7 Q6 -5 1 1Z','#592848');
        shape('M2 -4 Q10 -15 20 -11 Q10 -12 2 -4Z','#ffbc83');
        c.restore();
        oval(7*s,-8,3.6,7.2,ink,.42*s);
        oval(7*s,-8,2.2,5.6,'#e77580',.42*s);
      }
      oval(0,0,10.5,10.5,shade(-10,10,'#e79cb5','#783e77','#372048'));
      oval(1,1,8.9,7.8,'#2d193e');
      for(const s of sides) {
        eye(1+s*4,-1,2.15,s*.42);
        c.save(); c.translate(1+s*3,4); shape('M-1.5 0 H1.5 L0 4Z',ivory); c.restore();
      }
      oval(1,2,2,1,'#d96880');
    } else if(e.type==='turret') {
      const charge = Math.max(0,1-Math.max(0,e.cd)/e.rate);
      const hot = charge>.74;
      shape('M-15 0 L-14 -7 L-11 -10 V-22 Q-10 -31 1 -31 Q12 -31 13 -20 V-9 L16 -5 V0Z',
        shade(-31,0,'#ffe2a4','#9a6854','#413750','#212539'),ink);
      shape('M-14 -3 H14 V-6 H-14 M-10 -11 H12 V-14 H-10','#bf8452');
      c.save(); c.translate(0,charge<.09?1:0);
      shape('M2 -33 H21 V-26 H2 M17 -35 H24 V-24 H17Z',shade(-35,-24,'#f9d685','#785454','#29263e'),ink);
      oval(23,-30,1.7,4.6,ink);
      if(hot) light(24,-30,charge*12,'#ff671cc0');
      c.restore();
      oval(0,-21,10.1,10.1,'#362d41');
      oval(0,-21,8,8,'#16192d');
      light(0,-21,9+9*charge,hot?'#ff201bea':'#ffa42399');
      oval(0,-21,2+charge*3,2+charge*3,hot?red:gold);
      oval(.8,-22,1.6,1.8,ivory);
      c.strokeStyle=hot?red:gold; c.lineWidth=1.7;
      c.beginPath(); c.arc(0,-21,8,-Math.PI/2,Math.PI*(charge*2-.5)); c.stroke();
    } else {
      const spiked=e.type==='spiky';
      legs(9,7,'#8f4c62');
      c.scale(1,1+.035*Math.sin(t*11));
      if(spiked) for (let i=-2;i<=2;i++) {
        c.save(); c.translate(i*5.3,-22+i*i); c.rotate(i*.27);
        shape('M-4 2 L0 -11 L4 2Z',gold,ink);
        shape('M0 -11 L4 2 L0 -1Z','#ff7854'); c.restore();
      }
      else {
        shape('M-9 -21 Q-15 -25 -13 -29 Q-6 -29 -4 -23 M-5 -22 Q-8 -29 -2 -30 Q0 -24 -1 -21Z','#f1817d',ink);
      }
      const coat=spiked?shade(-26,-3,'#ffac62','#ce3842','#562342'):shade(-26,-3,'#ffbf8b','#ae5678','#512d58');
      shape('M-14 -9 C-17 -19 -9 -26 0 -26 C12 -26 17 -13 13 -7 Q9 -1 -7 -4 Q-14 -5 -14 -9Z',coat,ink);
      oval(3,-13,11,8.6,'#392034');
      for(const s of sides) {
        eye(3+s*4.7,-14,2.4,s*.42,spiked?gold:'#ffaf86');
        oval(3+s*7.6,-10,1.7,.8,'#ed7060');
      }
      shape('M1 -10 L5 -10 L3 -7Z',ivory);
      oval(-10,-17,1.1,1.6,'#ffc37c');
    }
    c.restore();

    if(frozen) {
      const w=e.w/2+3, h=e.h+4;
      c.fillStyle=shade(-h,3,'#e2ffffbc','#87cdff64','#6ccdecbf');
      c.strokeStyle='#e5ffff'; c.lineWidth=1.5;
      c.beginPath(); c.moveTo(-w,-h+5); c.lineTo(-w+6,-h); c.lineTo(w-5,-h);
      c.lineTo(w,-h+7); c.lineTo(w-1,0); c.lineTo(-w+4,1); c.closePath(); c.fill(); c.stroke();
      shape('M-14 -20 L-10 -28 L4 -28 L-13 -11Z M5 -3 L14 -14 L14 -5Z','#f5ffff99');
      if(e.frozen<1)shape('M13 -24 L1 -16 L5 -13 L-5 -3 L8 -13 L4 -16Z','#f9ffff');
    }
    c.restore();
  }
  return {draw};
})();
