// Lumen is drawn from the feet up so the foot plant stays anchored during landings.
window.LumenSpirit = (() => {
  const tau = Math.PI * 2;
  // Keep the same articulated body and foot contacts across all outfits.
  const costumes = {
    knight: {
      silk:['#7b152f','#db3532','#ffb743'], robe:['#192e4d','#48627e','#fff5cc'],
      hood:['#914022','#eea943','#ffdf79','#fffed2'], eyes:'#ffdb69'
    },
    ranger: {
      silk:['#893721','#c17e32','#ffdc6d'], robe:['#104748','#379869','#b9ec78'],
      hood:['#105241','#228159','#78ca67','#e0ff8e'], eyes:'#a6ff88'
    },
    mage: {
      silk:['#3e299f','#5364fa','#5ceafa'], robe:['#242352','#6754ba','#ac91ff'],
      hood:['#282465','#46329e','#9668eb','#c4a4ff'], eyes:'#6cfbff'
    },
    rogue: {
      silk:['#50249d','#a343eb','#ff71b7'], robe:['#231836','#58408e','#d299fb'],
      hood:['#151431','#2b295f','#55408b','#9574cb'], eyes:'#fdb2ff'
    },
    druid: {
      silk:['#9c2e65','#fc759f','#ffdbac'], robe:['#126f6e','#5db9a3','#b0f7c4'],
      hood:['#d37389','#ffafa9','#ffe3c2','#fffce0'], eyes:'#ffd1d1'
    }
  };
  // Each promotion changes the cloth and metal palette as well as the silhouette.
  function dyes(dark,mid,light,trim,accent,eyes) {
    return {silk:[dark,accent,light],robe:[dark,mid,light],hood:[dark,mid,light,trim],eyes};
  }
  const promotions={
    wanderer:[dyes('#27485b','#309494','#b8ffea','#fff7c7','#16c9ac','#89ffe8'),
              dyes('#252b76','#5961cf','#aeb4ff','#e8ffff','#8b59e5','#96ffff')],
    knight:[dyes('#162d70','#607898','#bfdfff','#fffde5','#3474ef','#73ddff'),
            dyes('#97261e','#f99623','#ffe795','#fffced','#f34524','#fff497')],
    ranger:[dyes('#592c32','#a45036','#ffcc69','#fff1a6','#308b9a','#ffdf8d'),
            dyes('#063f41','#127b68','#76e485','#fffbd6','#8ec941','#b2ff88')],
    mage:[dyes('#174478','#2e95c7','#8befff','#e0ffff','#55baf3','#d0ffff'),
          dyes('#453177','#9276c9','#f7ecff','#fffde5','#de8eff','#ffe795')],
    rogue:[dyes('#0d1947','#214d82','#76bafc','#dffbff','#3176ee','#96faff'),
           dyes('#220e37','#55193a','#b8354d','#ffb49f','#ed3350','#ff7a96')],
    druid:[dyes('#135848','#45b38d','#fff9c1','#ffffff','#ffbd60','#afffcf'),
           dyes('#762255','#ca456f','#ffb494','#ffffd1','#ee5484','#fff19e')]
  };
  function draw(c, p, t, portrait = false, job = 'wanderer', rank = 0) {
    const gear = Object.hasOwn(promotions,job) && promotions[job][rank-1];
    const outfit = gear || (Object.hasOwn(costumes,job) ? costumes[job] : null);
    const tier = gear ? rank : 0;
    const ellipse = (x,y,w,h,color,angle=0) => {
      c.fillStyle = color; c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); c.fill();
    };
    const path = (d,color) => { c.fillStyle=color; c.fill(new Path2D(d)); };
    const line = (d,color,width=.6) => {
      c.strokeStyle=color;c.lineWidth=width;c.stroke(new Path2D(d));
    };
    const grad = (x,y,X,Y,...colors) => {
      const g=c.createLinearGradient(x,y,X,Y);
      colors.forEach((s,i) => g.addColorStop(i/(colors.length-1),s)); return g;
    };
    const halo = (x,y,r,col) => {
      const g=c.createRadialGradient(x,y,0,x,y,r);
      g.addColorStop(0,col);g.addColorStop(1,'transparent');
      ellipse(x,y,r,r,g);
    };
    const step = p.stride || 0, run = p.onGround ? Math.min(1, Math.abs(p.vx)/240) : 0;
    const breath = Math.sin(t*2.45), wind = Math.sin(t*3.6);
    const facing = p.face, lean = p.dash>0 ? .65 : p.pound ? .22 : Math.min(.21,run*.17);
    c.save();
    c.lineJoin='round';c.lineCap='round';
    c.translate(p.x+p.w/2,p.y+p.h);
    c.scale(facing*p.sx, p.sy*p.h/34);
    if(p.inv>0) c.globalAlpha=.62+.33*Math.cos(p.inv*21);
    if(p.gliding) {
      for(const side of [-1,1]) {
        c.save(); c.scale(side,1); c.rotate(.08*Math.sin(4*t));
        path('M0 -21 Q15 -44 45 -37 Q34 -36 26 -27 L33 -28 Q28 -22 16 -20 L22 -19 Q17 -14 0 -16Z',
          grad(0,-20,38,-33,'#5edfc5','#bbfcfb','#fffbe2'));
        path('M0 -19 Q20 -37 40 -36 Q22 -35 1 -17Z','#427e9799');
        c.restore();
      }
    }
    // Boots lift on alternating halves of a stride.
    for(const i of [-1,1]){
      const phase=step+(i===1?0:Math.PI), air=p.onGround?0:1;
      c.save(); c.translate(i*3,-8);
      c.rotate(.87*run*Math.sin(phase)+air*(i*.45+.22));
      const toe=-3*run*Math.max(0,Math.cos(phase));
      path(`M-2 -1 L2 -1 L2 ${5+toe} Q5 ${5+toe} 4 ${8+toe} L-2.6 ${8+toe}Z`, i===-1?'#0b1928':'#193548');
      ellipse(.9,7.3+toe,3.6,.75,'#785040'); c.restore();
    }
    c.translate(0,-Math.abs(Math.sin(step))*run*1.6+breath*.32);
    c.rotate(lean);
    const tools={c,ellipse,path,line,grad,halo,tier,gear};
    if(tier)mantle(job,tools,wind,portrait);
    // Woven scarf trails in the wind and follows vertical velocity.
    const flow=(p.dash>0?18:run*8)+(portrait?20:0), tail=-23-flow;
    const gust=-18+wind*2.6-Math.min(11,Math.max(-11,p.vy*.015));
    const silk=outfit?.silk || ['#932f29','#ec5633','#ffad53'];
    const cloth=grad(tail,gust,0,-16,...silk);
    if(job==='knight') {
      path('M-5 -20 Q-13 -16 -18 -7 L-15 -8 -17 -5 Q-8 -3 -3 -9Z',
        tier===1 ? grad(-13,-17,-6,-5,'#99e4ff','#2854bd','#112464') : grad(-13,-17,-6,-5,'#fd793d','#c8252d','#581d2b'));
      line('M-15 -6 Q-10 -5 -5 -10','#ffbe4a');
    } else if(job==='ranger') {
      // Three arrows tucked behind the hood.
      for(let i=0;i<3;i++) {
        c.save();c.translate(-8,-10);c.rotate(-.66-i*.19);
        line('M0 0V-18','#e3aa5f',1.1);
        path('M0 -14 L-1.7 -16 V-20 L0 -18.6 1.7 -20 V-16Z',i===1?'#f7a54b':'#edfca2');
        line('M0 -14 V-19.5','#7c4935',.45);c.restore();
      }
    } else if(job==='rogue') {
      path(`M-4 -18 Q-19 -27 ${tail+1} ${gust-11} L${tail+4} ${gust-6} Q-18 -15 -6 -14Z`,cloth);
    }
    path(`M-4 -17 C-13 -22 -16 ${gust+6} ${tail} ${gust-4} L${tail+4} ${gust+1} L${tail-1} ${gust+2} Q${tail+8} ${gust+7} -12 -13 L-2 -13Z`,cloth);
    path(`M-6 -16 Q-16 -10 ${tail+5} ${gust+9} Q-17 ${gust+8} -4 -14Z`,outfit ? silk[0] : '#b6432d');
    path(`M-6 -17 C-13 -21 -16 ${gust+7} ${tail+1} ${gust-3} Q-18 ${gust+6} -6 -17Z`,'#ffe09d');
    // Tunic, belt, shoulder and cuffs.
    const robe=outfit?.robe || ['#1d4e67','#26849a','#9defdb'];
    const flowing=job==='mage'||job==='druid';
    path(flowing?'M-6 -20 Q-10 -8 -14 -4 L-10 -4 -11 -2 Q3 0 10 -4 L5 -18Z':
      'M-6 -20 Q-7 -11 -11 -5 Q-4 -1 7 -6 L5 -18Z',grad(-9,-6,3,-17,...robe));
    if(flowing) {
      path('M-3 -15 Q-5 -4 -9 -3 Q0 -3 3 -9 L7 -4 9 -5 5 -16Z',robe[1]);
      line('M-10 -3 Q1 -2 3 -9 L7 -4 9 -5','#ffe199',.8);
    } else path('M-11 -5 L-8 -5 L-4 -14 L-5 -5 L5 -6 Q-3 -2 -11 -5Z',outfit ? robe[2] : '#8bc9c6');
    path('M-5 -17 L0 -8 L5 -18Z','#ddffe9');
    path('M-6 -11 Q0 -9 6 -12 L6 -10 Q0 -7 -6 -9Z','#76513d');
    ellipse(2,-10.3,1.1,1.2,'#ffc069');
    ellipse(-5,-12.5,2.65,5,outfit?grad(-8,-14,-3,-10,...robe):grad(-8,-14,-3,-10,'#397993','#98f1dd'),run*Math.sin(step)*.8-.3);
    ellipse(-6.4,-9,1.8,2,'#152c40');
    ellipse(6,-13.4,2.6,4.4,outfit?robe[1]:'#5cc6c6',-.62);
    ellipse(8.4,-11.8,1.8,2,'#183c49');
    if(job==='knight') {
      path('M-11 -11 Q-11 -19 -2 -15 L-1 -11 Q-5 -8 -11 -11Z',grad(-10,-15,-8,-10,'#fff7a1','#f6ae3f','#9f432a'));
      line('M-10 -11 Q-6 -9 -2 -11','#ffdf8c');
    }
    // Luminous hood with swept-back tips and a recessed face.
    c.save();c.translate(0,breath*.45);
    if(!outfit || job==='wanderer') {
      path('M-8 -24 Q-13 -25 -17 -38 Q-9 -36 -5 -30 Q-4 -36 -7 -41 Q3 -38 4 -31Z',
        grad(-14,-39,-3,-25,'#effff4','#96e7dd','#348599'));
      path('M-17 -38 Q-10 -36 -7 -29 Q-12 -35 -17 -38 M-7 -41 Q1 -38 3 -32 Q-1 -38 -7 -41','#ffffdd');
    }
    const hood=grad(-8,-15,4,-35,...(outfit?.hood || ['#2e758f','#87d7d5','#e3fff2','#fffbe9']));
    if(outfit)headpieceBack(job,tools,wind,hood);
    path('M-10 -17 Q-15 -25 -10 -31 Q-5 -37 4 -34 Q13 -32 13 -23 Q14 -17 7 -15 Q-4 -12 -10 -17Z',hood);
    path('M-10 -19 Q-17 -32 -4 -34 Q8 -37 12 -27 Q7 -34 -2 -33 Q-12 -32 -10 -19Z',outfit?.hood[3] || '#faffec');
    ellipse(3.15,-24,9.5,7.7,outfit?outfit.hood[0]:'#426878',-.12);
    ellipse(3.3,-23.5,9,7.3,grad(3,-31,3,-16,'#061622','#10324a','#255266'),-.12);
    const blink=p.pound||Math.sin(t*2.2)>.985;
    for(const x of [.3,8]){
      halo(x,-23,4.2,outfit ? outfit.eyes+'8a' : '#39fffb99');
      ellipse(x,-23,1.14,blink?.38:2.7,outfit?.eyes || '#b6fffa');
      if(!blink)ellipse(x,-24,.82,1.35,'white');
    }
    if(outfit)headpieceFront(job,tools);
    if(tier)regalia(job,tools,breath);
    path('M-10 -18 Q-1 -14 9 -18 L8 -14 Q2 -11 -9 -14Z',grad(0,-18,0,-12,...(outfit?[silk[2],silk[1],silk[0]]:['#ffc76a','#ec5924','#8d3020'])));
    ellipse(-7,-16,3.1,2.7,outfit?silk[1]:'#e95022');
    ellipse(-7.3,-16.6,1.7,1.4,outfit?'#ffe591':'#ffad52');
    if(tier) {
      path('M-7 -20 L-3 -16 -7 -12 -11 -16Z','#ffdb82');
      path('M-7 -18.5 L-4.6 -16 -7 -13.5 -9.4 -16Z',gear.hood[0]);
      ellipse(-7,-16,1.15,1.25,gear.eyes);
    }
    c.restore();
    if(outfit){
      c.save();c.translate(9,-12);c.rotate(.055*wind+.09*run*Math.sin(step));
      if(!portrait)c.scale(.82,.82);
      equipment(job,tools,breath);
      c.restore();
    }else if(portrait){
      c.save();c.translate(9,-12);c.rotate(Math.sin(t*2.4)*.1);
      c.strokeStyle='#302622';c.lineWidth=.64;c.beginPath();c.arc(0,2,1.8,Math.PI,2*Math.PI);c.stroke();
      path('M-3 3 L-1 1.5 L1 1.5 L3 3 L2.3 8 L-2.3 8Z','#5d4633');
      path('M-2 3 L2 3 L1.5 7.5 L-1.5 7.5Z','#ffcd5d');
      halo(0,5,14,'#ffb134a8'); ellipse(0,5.5,.95,1.8,'#fffbd2');c.restore();
    }
    c.restore();
  }

  function star({path,c},x,y,r,color) {
    c.save();c.translate(x,y);c.scale(r,r);
    path('M0 -1 L.24 -.23 .87 0 .23 .22 0 1 -.23 .22 -.87 0 -.24 -.23Z',color);
    c.restore();
  }

  function mantle(job,tools,wind,portrait) {
    const {c,path,line,grad,halo,ellipse,tier,gear}=tools;
    const master=tier===2;
    c.save();
    // Mantles are cut shorter on the field so even the highest rank still has
    // clear foot placement. The flutter stays below the weapon silhouettes.
    if(!portrait)c.scale(.78,1);
    c.rotate(.045*wind);
    path('M-4 -17 Q-18 -17 -30 -6 L-21 -8 -24 -4 Q-12 -3 -4 -10Z',grad(-21,-6,-9,-20,...gear.silk));
    line('M-24 -7 L-18 -9 -21 -5 Q-12 -5 -7 -10','#ffdf83',.7);
    if(job==='wanderer') {
      path('M-12 -9 L-21 -23 -16 -26 -7 -11Z','#99633d');
      path('M-12 -10 L-21 -24 -17 -26 -8 -12Z','#ffda8c');
      line('M-19 -20 L-14 -23 M-15 -14 L-10 -17','#a45f2a',1.55);
      ellipse(-19,-25,2.5,1.5,'#98603a',-.52);ellipse(-19,-25,1.5,.7,'#fef3cd',-.52);
    }
    c.restore();
    if(!master)return;
    c.save();
    c.translate(0,-28+wind*.6);
    if(!portrait)c.scale(.84,.84);
    if(job==='rogue') {
      // An eclipse, with a break in its lower arc.
      path('M-18 10 A20 20 0 1 1 19 -5 Q12 -21 -4 -13 Q-17 -8 -18 10Z',
        grad(-17,-14,15,-10,'#9f0f4c','#fc3f67','#ffc085'));
      line('M-20 3 A20 20 0 0 1 16 -12','#ffa28e',.72);
    } else if(job==='ranger'||job==='knight'){
      // Twin falcon/solar wings sprout from the left shoulder.
      for(let i=0;i<3;i++){
        c.save();c.translate(-7,11);c.rotate(-i*.36);
        path('M0 0 Q-22 -2 -25 -21 Q-17 -14 -12 -15Z',
          grad(-19,-18,-7,0,'#fffde1',job==='knight'?'#ffdf72':'#aaf574',gear.hood[1]));
        line('M-22 -17 L-5 -5','#fffcc1',.75);c.restore();
      }
      if(job==='knight') {
        c.rotate(wind*.12);
        for(let i=0;i<11;i++){
          path('M-2 -15 L0 -25 2 -15Z','#ffe585');
          c.rotate(tau/11);
        }
        line('M-17 0 A17 17 0 1 1 17 0','#ffbf45',1.5);
      }
    } else if(job==='druid') {
      for(let i=-3;i<=3;i++){
        c.save();c.rotate(i*.45);
        path('M0 -12 Q-10 -18 0 -25 Q10 -18 0 -12Z',grad(0,-25,0,-13,'#fff4a8','#ff8c59','#c8305e'));
        line('M0 -23 L0 -17','#fff6c8',.7);c.restore();
      }
    } else {
      c.rotate(wind*.28);
      line('M-20 0 A20 20 0 1 1 20 0 M-22 0 A22 22 0 1 1 22 0','#ffe593',.67);
      for(let i=0;i<5;i++){
        c.save();c.rotate(i*Math.PI/4);
        star(tools,-21,0,i===2?4.5:3,'#fff2a1');c.restore();
      }
    }
    if(portrait){
      for(const [x,y,r] of [[-27,-10,2.8],[21,-16,2],[26,5,1.3]]){
        halo(x,y,5,gear.eyes+'66');star(tools,x,y,r+wind*.4,'#fff5bc');
      }
    }
    c.restore();
  }

  function regalia(job,tools,breath) {
    const {c,path,line,grad,ellipse,halo,tier}=tools;
    const master=tier===2;
    const metal=grad(-10,-36,14,-29,'#aa6032','#ffcb52','#fffbc6','#ffc64c','#b66c33');
    if(job==='wanderer') {
      path('M-14 -29 Q-4 -39 10 -32 L14 -28 Q5 -32 -5 -27 L-11 -20Z',
        grad(-6,-35,-6,-23,'#ffe28e','#ad603c','#612e36'));
      line('M-13 -28 Q-6 -36 7 -32 L13 -29','#ffebaa',.95);
      if(master) {
        path('M-9 -25 Q-21 -28 -25 -41 L-15 -36 -17 -42 -7 -35 -4 -32 2 -44 6 -34 12 -38 11 -30 2 -27Z',metal);
        path('M-22 -38 L-10 -32 -15 -38 -5 -31 -9 -29Z','#fffec9');
        star(tools,2,-33,7,'#fff5ad');
        path('M2 -38 L5 -33 2 -28 -1 -33Z','#5740bd');
        star(tools,2,-33,2.4,'#adffff');
      }
      ellipse(-9,-28,4.5,4.6,metal);
      ellipse(-9,-28,3.2,3.2,'#163944');
      star(tools,-9,-28,3.2,'#77fff4');
      line('M-12 -22 L-12 -18','#fce6a1',1.1);
    } else if(job==='knight') {
      path('M-10 -25 L-25 -33 -16 -32 -21 -39 -9 -34Z',
        grad(-19,-38,-12,-27,'#fffed7',master?'#ffd04a':'#b6ecff',master?'#dd7421':'#5781b4'));
      line('M-16 -35 L-10 -30 M-20 -32 L-12 -29','#fffad0',1);
      path('M-2 -34 L2 -32 5 -40 8 -33 13 -36 11 -31 5 -27Z',metal);
      path('M5 -36 L7 -32 5 -28 3 -32Z',master?'#fc4a15':'#3c78ef');
      ellipse(4.5,-33,1,.8,'#fff9ab');
      if(master) {
        path('M-9 -27 L-7 -43 -2 -35 4 -47 9 -35 16 -40 13 -29 5 -33Z',metal);
        line('M-6 -40 L-2 -33 4 -44 9 -33 15 -38','#fff9ae',1);
        halo(4,-36,6,'#fffab3cc');star(tools,4,-36,5,'white');
      }
    } else if(job==='ranger') {
      if(!master) {
        path('M-11 -29 Q-25 -31 -27 -43 L-21 -41 -22 -44 Q-10 -40 -9 -30Z',
          grad(-23,-43,-10,-31,'#fff9c7','#2ac7ca','#07395b'));
        line('M-24 -40 L-10 -30','#e1fffd',.8);
        path('M-8 -30 Q-3 -40 8 -34 L13 -31 17 -26 9 -29 4 -28 -3 -31Z','#fdf5ca');
        path('M8 -34 L15 -31 17 -26 11 -30 7 -30Z','#ffae28');
        path('M1 -34 L8 -32 Q6 -28 1 -34Z','#192b45');
      } else {
        for(const side of [-1,1]) {
          c.save();c.translate(3,-33);c.scale(side,1);
          const branch='M1 1 Q9 -4 12 -10 L13 -17 M9 -6 L17 -9 20 -15 M7 -4 L6 -10 8 -14';
          line(branch,'#844825',3.1);line(branch,'#ffdc76',1.9);
          path('M13 -13 Q8 -19 15 -21 Q19 -16 13 -13Z M16 -8 Q16 -14 25 -12 Q23 -6 16 -8Z','#9ef375');
          line('M13 -14 L15 -20 M17 -9 L23 -11','#fff6ae',.65);c.restore();
        }
        path('M-11 -30 L-4 -31 3 -39 9 -32 14 -30 4 -28Z',metal);
        path('M3 -36 L6 -32 3 -29 0 -32Z','#14976c');
      }
    } else if(job==='mage') {
      const ice=master?'#fffaca':'#abfaff';
      for(let i=0;i<3;i++){
        c.save();c.translate(-10-i*3.6,-30+i);c.rotate(-.3-i*.25);
        path('M0 2 L-2 -5 0 -13 2 -6Z',ice);
        path('M0 2 L0 -13 2 -6Z',master?'#d69a4a':'#398dd6');
        c.restore();
      }
      c.save();c.translate(1,-35);c.rotate(breath*.08);
      if(master) {
        path('M-8 0 L-3 -2 0 -10 3 -2 10 0 2 2 0 7 -2 2Z',metal);
        ellipse(0,0,3.3,3.3,'#581ea5');star(tools,0,0,3.6,'#fff7ab');
      } else {
        for(let i=0;i<6;i++){
          line('M0 0 L0 -7 M-1.5 -5 L0 -4 1.5 -5',ice,.9);c.rotate(tau/6);
        }
        ellipse(0,0,1.8,1.8,'#379de9');ellipse(0,0,.9,.9,'white');
      }
      c.restore();
    } else if(job==='rogue') {
      const moon=master?'#ffcf76':'#bdedff';
      path('M-11 -27 Q-18 -28 -22 -39 L-14 -35 -10 -40 -7 -33Z',moon);
      path('M-11 -28 L-19 -36 -14 -34 -11 -38 -10 -33Z',master?'#bf173a':'#265aaa');
      if(master) {
        path('M-11 -30 L-16 -45 -6 -36 -2 -42 4 -34 16 -46 12 -29 5 -31Z',metal);
        path('M-12 -39 L-4 -33 -2 -39 4 -32 14 -41 10 -32 1 -29 -7 -30Z','#6c184a');
      }
      path('M7 -37 A5 5 0 1 0 10 -30 Q2 -30 7 -37Z',moon);
      star(tools,9,-35,2.7,'#ffffff');
    } else if(job==='druid') {
      for(const side of [-1,1]){
        c.save();c.scale(side,1);
        path('M11 -28 Q14 -39 23 -39 Q22 -28 11 -28Z',master?'#ffc96d':'#79ffb5');
        line('M12 -29 L21 -37 M14 -31 L14 -24','#fff4ad',.85);
        ellipse(14,-24,1.3,1.6,master?'#ff8899':'#fff5a4');c.restore();
      }
      ellipse(2,-32,4,4,metal);
      ellipse(2,-32,3,3,master?'#cf275b':'#129669');
      line('M2 -34 V-30 M0 -32 H4','#fffcd2',1.35);
      if(master)star(tools,2,-43,4+breath*.4,'#fff7bf');
    }
  }

  // The back and front layers share the hood's breathing motion. The plume and
  // feather also react to wind, independently of the held equipment.
  function headpieceBack(job,{c,path,line,grad,ellipse,tier},wind,hood) {
    if(job==='knight') {
      c.save();c.translate(0,-35);c.rotate(.042*wind);
      path('M4 1 Q5 -11 -7 -11 Q-19 -11 -23 1 L-18 -2 -20 3 Q-14 -5 -8 -4 L-11 -1 Q-5 -4 -1 1Z',
        tier===1 ? grad(-14,-11,-12,1,'#c7ffff','#518ffc','#3045ad','#231d57') :
        grad(-14,-11,-12,1,'#ffb344','#ff5025','#b11e2d','#671e32'));
      path('M-19 -4 Q-9 -16 2 -6 Q-5 -10 -12 -6 L-10 -8Z','#ffd877');
      path('M-15 -2 Q-6 -8 1 -1 Q-7 -5 -15 -2',tier===1?'#233e8c':'#961d30');
      c.restore();
      path('M-4 -33 L-3 -38 4 -38 6 -32Z',grad(-4,-36,5,-36,'#933c22','#ffd655','#fff8a5','#a65e23'));
      line('M-3.5 -38 H4.4','#ffdb70',1.1);
    } else if(job==='ranger') {
      path('M-12 -20 Q-13 -31 -21 -34 Q-9 -39 2 -36 Q11 -35 12 -26Z',hood);
      line('M-20 -34 Q-10 -38 -3 -36','#d5f38c',.86);
    } else if(job==='rogue') {
      path('M-12 -26 L-14 -39 Q-6 -37 -3 -33 L5 -32 12 -38 11 -24Z',hood);
      path('M-12 -36 L-7 -32 -11 -30Z M10 -35 L9 -31 7 -32Z','#a258d4');
      path('M-8 -17 Q-18 -17 -19 -10 Q-14 -9 -10 -14 Q-11 -9 -19 -6 Q-9 -3 -5 -16Z',tier===2?'#bc1e43':tier===1?'#3b54c8':'#853bd1');
    } else if(job==='druid') {
      for(const side of [-1,1]) {
        c.save();c.scale(side,1);
        path('M10 -22 Q17 -24 19 -35 Q12 -33 8 -29Z',grad(18,-34,10,-24,'#c8f783','#35b27f','#126575'));
        line('M17 -32 Q16 -28 10 -25','#eafeac',.65);
        ellipse(13.2,-21.2,1.1,1.9,'#ffd579');
        c.restore();
      }
    }
  }

  function headpieceFront(job,{c,path,line,grad,ellipse,halo,tier,gear}) {
    const gold=grad(-9,-31,13,-26,'#af5523','#ffb847','#fff6a4','#ffc450','#b06122');
    if(job==='knight') {
      // Sun-gold cheek plates frame the eyes without covering them.
      path('M-10 -26 Q-3 -34 5 -28 L14 -31 13 -27 8 -28 5 -24 2 -27 -4 -25 -4 -20 0 -16 -7 -17Z','#763523');
      path('M-12 -28 Q-4 -31 1 -29 L5 -31 14 -32 14 -29 8 -29 5 -25 3 -28 -5 -26 -5 -20 -1 -16 -9 -17Z',gold);
      path('M-13 -22 Q-14 -29 -19 -32 L-12 -31 -15 -35 Q-5 -31 -7 -24Z',
        grad(-12,-32,-13,-22,'#fffede','#fff590','#ce6b16'));
      line('M-12 -26 L-9 -23 -8 -19 M-6 -27 L3 -29','#fffaba',.7);
      path('M-2 -34 Q4 -37 9 -32 L5 -26Z',gold);
      path('M5 -34 L7 -31 5 -28 3 -31Z','#d53822');
      path('M5 -34 L5 -31 3 -31Z','#fff49a');
      ellipse(-9.6,-23.7,1.8,1.8,'#aa5726');ellipse(-9.6,-23.9,1.18,1.18,'#ffd262');
    } else if(job==='ranger') {
      path('M-15 -31 Q-5 -44 5 -34 Q11 -33 15 -28 L6 -30 -5 -26 -10 -19Z',
        tier ? grad(-12,-36,-6,-24,...gear.hood.slice().reverse()) : grad(-12,-36,-6,-24,'#ecff92','#8ed852','#20805a','#10544b'));
      line('M-9 -20 Q-4 -31 7 -30 L14 -28','#f0d15c',.9);
      path('M-9 -26 Q-14 -36 -21 -37 Q-17 -45 -9 -39 L-11 -38 Q-5 -35 -9 -26Z',
        grad(-12,-40,-12,-28,'#fff7a9','#ffae30','#b74d28'));
      path('M-21 -37 Q-15 -36 -9 -29 L-9 -26 Q-13 -34 -21 -37Z','#fffbe3');
      line('M-9 -25 Q-10 -33 -19 -38','#773622',.55);
      ellipse(-9,-26,2.2,2.4,'#734925');ellipse(-9,-26,1.55,1.65,'#fce197');
      path('M-9 -27.25 L-8 -26 -9 -24.7 -10 -26Z','#1a946c');
    } else if(job==='mage') {
      path('M-20 -28 Q-14 -32 -11 -39 Q-13 -42 -21 -41 Q-7 -53 3 -44 L12 -30 18 -27 Q1 -30 -8 -25 Q-23 -20 -20 -28Z',
        tier ? grad(-9,-47,-2,-24,...gear.hood.slice().reverse()) : grad(-9,-47,-2,-24,'#9779fb','#503dc3','#302774','#141637'));
      path('M-20 -41 Q-10 -48 -2 -45 L1 -43 Q-6 -45 -10 -42 L-11 -43Z',tier?'#fffde4':'#cdb3ff');
      path('M-12 -34 Q1 -39 8 -35 L10 -32 Q-1 -35 -14 -30Z',gold);
      path('M-22 -26 Q-10 -34 8 -32 Q16 -32 18 -27 Q9 -29 -1 -27 Q-15 -21 -22 -26Z',
        tier ? grad(-19,-27,16,-32,...gear.hood) : grad(-19,-27,16,-32,'#5842b1','#976cf3','#5440a6','#9f86ff'));
      line('M-21 -25 Q-16 -23 -5 -26 Q6 -30 18 -27','#ffdf87',.75);
      path('M1 -40 L2.5 -35 6 -34 2.5 -33 1 -28 -1 -33 -5 -34 -1 -35Z','#fff5ac');
      ellipse(.9,-34,1.15,1.6,'#30dff8');
      line('M-19 -42 L-19 -38','#ffdc78');
      path('M-19 -39 L-17.5 -37 -19 -34 -20.5 -37Z','#8efcfe');
      halo(-19,-37,4,'#41dcffaa');
    } else if(job==='rogue') {
      path('M-12 -29 Q2 -33 12 -32 L13 -28 Q4 -28 2 -26 L-7 -24 -13 -22Z',tier?grad(-7,-30,-5,-25,...gear.silk):grad(-7,-30,-5,-25,'#bd5bed','#7228ba','#371274'));
      path('M-9 -21 L4 -20 12 -22 11 -16 0 -14 -8 -17Z',tier?grad(-6,-21,9,-18,...gear.robe.slice().reverse()):grad(-6,-21,9,-18,'#4d3280','#34245b','#16172f'));
      line('M-7 -21 L4 -20 12 -22 M-11 -25 L2 -28','#d176fe',.55);
      path('M1 -33 L5 -34 8 -30 5 -27 2 -28Z','#a485cb');
      path('M4 -33 L6 -30 5 -28 3 -30Z','#451d6c');
      path('M3 -30 L5 -31 5 -29Z','#ff7bdc');
      line('M-7 -30 L-12 -22 M-5 -30 L-10 -22','#e6c0ff',.75);
    } else if(job==='druid') {
      // Petals fan out from a single golden circlet.
      for(let i=-2;i<=2;i++){
        c.save();c.translate(2,-30);c.rotate(i*.53);
        const y=-14+Math.abs(i)*.9;
        path(`M0 0 Q-7 -4 0 ${y} Q7 -4 0 0`,tier===1 ? grad(0,y,0,0,'#fffbe1','#fffce4','#9be3a6','#1b965a') :
          grad(0,y,0,0,'#fff6e3','#ff9eb2','#ff477d','#9b235d'));
        path(`M0 -2 Q-3 -6 0 ${y+2} Q-1 -7 0 -2Z`,'#ffecda');
        c.restore();
      }
      path('M-11 -31 Q-4 -31 2 -34 Q8 -30 13 -31 L11 -29 Q6 -30 2 -27 Q-5 -30 -10 -28Z',gold);
      line('M-10 -29 Q0 -31 2 -28 Q7 -30 12 -29','#fffadb',.64);
      path('M2 -33 L4 -30 2 -27 0 -30Z','#e73e7c');
      ellipse(1.4,-31,.7,.7,'#fffddd');
    }
  }

  function equipment(job,tools,breath) {
    const {c,path,line,grad,ellipse,halo,tier}=tools;
    const master=tier===2;
    const metal=grad(-1,-10,10,6,'#ffefa6','#ffb743','#fff095','#ae5626');
    if(job==='wanderer'){
      c.translate(5,-1+breath*.5);
      if(master) {
        halo(0,0,14,'#799cffa8');
        line('M-12 5 Q-14 2 0 -3 Q14 -8 12 -4 Q10 1 -7 5Z','#fff4aa',.86);
      }
      ellipse(0,0,8,8,metal);ellipse(0,0,6.5,6.5,master?'#2c2585':'#11474d');
      c.rotate(.31*breath);
      for(let i=0;i<8;i++){
        line('M0 -6 V-5','#ffe68b',.58);c.rotate(tau/8);
      }
      if(master) {
        star(tools,0,0,9,'#fff4bb');
        c.rotate(Math.PI/4);star(tools,0,0,5,'#69fff0');
        ellipse(0,0,1.2,1.2,'white');
      } else {
        path('M-2 0 L2 -6 2 0Z','#ff654e');
        path('M-2 0 L2 0 -2 6Z','#adffff');ellipse(0,0,.94,.94,'#fff8a6');
      }
    } else if(job==='knight') {
      c.translate(3,.55);c.scale(.9,.9);
      if(master) {
        halo(0,-1,14,'#ffb63a99');
        path('M6 -6 L17 -13 14 -7 17 -8 12 -2 14 -2 7 3Z',metal);
        line('M7 -4 L14 -9 M8 -1 L13 -4','#ffffd0',1);
      }
      path('M-8 -8 L0 -11 9 -8 Q10 4 0 11 Q-10 6 -8 -8Z','#642e28');
      path('M-8 -8 L0 -11 9 -8 Q9 4 0 10 Q-9 4 -8 -8Z',metal);
      path('M-6 -6 L0 -9 7 -6 Q7 3 0 8 Q-7 3 -6 -6Z',tier===1 ? grad(-5,-6,7,5,'#62c3fa','#2153cc','#192766') : grad(-5,-6,7,5,'#cb2825','#941c29','#48182e'));
      path('M0 -8 L1.6 -4 5 -5 4 -2 6 0 3 1 3 4 1 3 0 7 -1 3 -4 4 -3 1 -6 -1 -3 -2 -4 -5 -1.5 -4Z',metal);
      ellipse(0,-.9,2.7,3.1,'#ea8116');ellipse(0,-1.3,1.85,2.25,'#fff89d');
      line('M-7 -7 L0 -10 8 -7 M7 -6 Q7 3 0 8','#fffbd1',.67);
      if(master)star(tools,0,-1,5,'#fffde1');
    } else if(job==='ranger') {
      c.translate(2,-2);c.rotate(.13);c.scale(.95,.9);
      const bow='M3 -15 Q0 -12 3 -10 Q12 -3 6 0 Q11 4 3 9 Q0 11 3 13';
      line('M3 -15 L-3 -1 3 13','#fff5a9',.5);
      line(bow,'#493527',3.2);line(bow,metal,2.1);line(bow,'#905525',.7);
      line('M6 -3 L6 3','#1d8f62',2.8);
      line('M-4 0 H15','#eabb62',1.2);
      path('M11 -2.6 L18 0 11 2.6 12.4 0Z','#8af4cf');
      path('M11 -2.6 L18 0 12.4 0Z','#faffc3');
      path('M2 -13 Q1 -18 6 -21 Q8 -15 2 -13Z','#a9eb6d');
      line('M2 -13 L5 -18','#357d46',.55);
      if(tier) {
        for(const side of [-1,1]){
          c.save();c.scale(1,side<0?-.72:1);
          path('M7 -2 L8 -12 14 -17 13 -11 16 -12 13 -7Z',master?'#c0fb51':'#ffdf88');
          line('M7 -2 L12 -13','#fef5d2',.83);c.restore();
        }
        path('M14 -4 L24 0 14 4 16 0Z',master?'#7effa2':'#9af4ff');
        line('M14 -4 L24 0 14 4','#fffbe0',.7);
      }
    } else if(job==='mage') {
      c.translate(1.4,0);c.rotate(.42);
      line('M0 11 V-16','#160f32',2.6);
      line('M0 11 V-16','#9b5644',1.7);
      line('M.4 9 V-13','#f4bf65',.65);
      path('M0 -7 Q-7 -10 -5 -17 Q-4 -12 0 -12 Q4 -12 5 -17 Q7 -10 0 -7Z',metal);
      c.translate(0,breath*.8);
      if(master) {
        ellipse(0,-18,7.5,7.5,metal);ellipse(0,-18,6.6,6.6,'#493897');
        line('M-10 -15 Q-14 -18 7 -22 Q14 -22 9 -19 Q-3 -13 -10 -15Z','#ffdc72',1.1);
        star(tools,0,-25,4,'#ffed93');
      } else if(tier) {
        for(const side of [-1,1]) {
          c.save();c.scale(side,1);
          path('M1 -13 L4 -21 9 -25 7 -17Z','#9af4ff');
          path('M1 -13 L9 -25 7 -17Z','#2885dd');c.restore();
        }
      }
      halo(0,-17,9,'#57d3ffbd');
      path('M0 -25 L4 -18 0 -12 -4 -18Z',grad(0,-25,0,-12,'#fdffff','#59faff','#256acd','#7037d5'));
      path('M0 -25 V-17 L-4 -18Z','#fffad4');
      path('M0 -12 V-17 L4 -18Z','#a6fbff');
      line('M0 -25 L4 -18 0 -12 -4 -18Z','#aefff6',.55);
      path('M-6 -23 L-5.5 -21 -4 -20.6 -5.5 -20 -6 -18 -6.5 -20 -8 -20.6 -6.5 -21Z','#fff2aa');
    } else if(job==='rogue') {
      c.rotate(.86);
      line('M0 7 V-4','#1f1238',2.8);
      line('M0 6 V-4','#ba54c9',1.7);
      path('M-2 -4 L-2 -13 3 -21 2 -13 2 -4Z','#77d8f5');
      path('M-2 -4 L-2 -13 3 -21 0 -13 0 -4Z','#f8ffff');
      path('M2 -4 L2 -13 3 -21 0 -13 0 -4Z','#8553da');
      path('M-5 -6 L0 -4 5 -6 4 -3 0 -2 -4 -3Z',metal);
      ellipse(0,-3.7,1.4,1.3,'#db3ca7');
      ellipse(0,7,1.45,1.45,'#f8c06e');
      if(tier){
        path('M-3 -5 Q-5 -23 8 -29 Q0 -20 3 -6Z',master?'#ff688e':'#b3f7ff');
        path('M-2 -5 Q-4 -19 7 -28 Q0 -19 2 -5Z',master?'#631440':'#296dc4');
        line('M-3 -5 Q-5 -23 8 -29',master?'#ffe296':'white',.82);
        if(master){
          path('M2 -6 L6 -18 9 -22 7 -13Z','#ffb39e');
          line('M-4 -4 L-5 -9 0 -4 5 -9 4 -4','#ffdb74',1);
        }
      }
    } else if(job==='druid') {
      c.translate(8,-3+breath*.7);
      halo(0,0,11,'#68f9c9aa');
      path('M0 7 Q-9 5 -8 -2 Q-2 -2 0 5 Q2 -2 8 -2 Q9 5 0 7Z',grad(0,-3,0,7,'#b3fcb3','#2eb693','#08647b'));
      line('M-7 0 Q-5 4 0 5 Q5 4 7 0','#b7f9c2',.6);
      path('M0 4 Q-8 2 -7 -6 L-3 -4 Q-3 -7 0 -11 Q3 -7 3 -4 L7 -6 Q8 2 0 4Z',grad(0,-10,0,5,'#fff7d4','#ff91a3','#df2166'));
      path('M0 3 Q-5 -1 0 -7 Q5 -1 0 3Z','#fff7bd');
      ellipse(0,-1,1.4,1.65,'#ffac40');
      line('M0 5 V10','#ffdb7a',.7);
      path('M0 7 L2 10 0 13 -2 10Z',metal);
      path('M5 -12 L5.6 -10 7 -9.5 5.6 -9 5 -7 4.4 -9 3 -9.5 4.4 -10Z','#fffadb');
      if(tier) {
        ellipse(0,-2,4.2,4.2,metal);ellipse(0,-2,3.3,3.3,master?'#ff4975':'#14a36c');
        line('M0 -4.4 V.4 M-2.4 -2 H2.4','#fffed9',1.65);
        if(master) {
          path('M7 -1 Q7 -9 13 -10 Q15 -2 7 -1Z','#ff9f90');
          line('M7 -1 L12 -8 M-7 0 Q0 8 8 1','#fff5af',.8);
          star(tools,10,-13,3,'#ffe7a0');
        }
      }
    }
  }

  function title(c,t,job='wanderer',rank=0) {
    c.save();
    // A rock shelf at the lip of the valley.
    let seed=43;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
    const rock=(d,fill)=>{c.fillStyle=fill;c.fill(new Path2D(d))};
    const shade=c.createLinearGradient(0,400,0,535);
    shade.addColorStop(0,'#41665a');shade.addColorStop(.38,'#17363b');shade.addColorStop(1,'#071823');
    rock('M546 540 L576 517 L632 503 L617 475 L655 460 L621 448 L605 426 L646 412 L702 414 L756 409 L820 391 L863 394 L928 368 L960 374 L960 540Z',shade);
    rock('M605 426 L673 428 L703 418 L667 460 L633 449Z M663 475 L742 425 L725 464 L704 476 L710 497 L685 512 L621 520Z','#0d262d');
    rock('M617 475 L656 459 L685 460 L631 500Z M605 426 L646 412 L699 414 L683 421Z M733 449 L810 402 L774 430Z','#54786a');
    rock('M618 476 L655 460 L660 463Z M604 426 L645 412 L680 416 L647 416Z','#e3bc77');
    for(let i=0;i<570;i++){
      const x=615+rand()*350, y=416-Math.max(0,x-727)*.19+Math.sin(x*.063)*2+rand()*10;
      const h=rand()**2*(x>792?48:18)+2;
      c.fillStyle=['#113b3a','#356051','#557e51','#6a894e','#9fa84e','#cdba61'][i%6];
      c.beginPath();c.moveTo(x-2,y);c.quadraticCurveTo(x,y-h*.75,x-h*.38+Math.sin(t*1.7+x)*1.4,y-h);
      c.lineTo(x+2,y);c.fill();
      if(i%21===0){c.fillStyle='#ffdf8d';c.beginPath();c.arc(x-h*.38,y-h,1.7,0,tau);c.fill()}
    }
    c.fillStyle='#0616208c';c.beginPath();c.ellipse(706,415,53,6,0,0,tau);c.fill();
    c.save();c.translate(706,414);c.scale(3.75,3.75);
    draw(c,{x:-13,y:-34,w:26,h:34,vx:0,vy:0,face:-1,onGround:true,sx:1,sy:1},t,true,job,rank);c.restore();
    const veil=c.createLinearGradient(0,0,690,0);
    veil.addColorStop(0,'#051722f5');veil.addColorStop(.45,'#061d29cd');veil.addColorStop(.86,'#08263618');veil.addColorStop(1,'#081e2600');
    c.fillStyle=veil;c.fillRect(0,0,960,540);
    for(let i=0;i<45;i++){
      const x=rand()*960+Math.sin(t*.55+i)*9,y=525-((rand()*420+t*(4+i%8))%440);
      c.globalAlpha=.45+.34*Math.sin(t*1.4+i);
      c.fillStyle='#ffed97';c.beginPath();c.arc(x,y,.5+rand()*1.45,0,tau);c.fill();
    }
    c.restore();
  }
  return {draw,title};
})();
