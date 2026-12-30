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
  function draw(c, p, t, portrait = false, job = 'wanderer') {
    const outfit = Object.hasOwn(costumes,job) ? costumes[job] : null;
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
    // Woven scarf trails in the wind and follows vertical velocity.
    const flow=(p.dash>0?18:run*8)+(portrait?20:0), tail=-23-flow;
    const gust=-18+wind*2.6-Math.min(11,Math.max(-11,p.vy*.015));
    const silk=outfit?.silk || ['#932f29','#ec5633','#ffad53'];
    const cloth=grad(tail,gust,0,-16,...silk);
    if(job==='knight') {
      path('M-5 -20 Q-13 -16 -18 -7 L-15 -8 -17 -5 Q-8 -3 -3 -9Z',
        grad(-13,-17,-6,-5,'#fd793d','#c8252d','#581d2b'));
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
    if(!outfit) {
      path('M-8 -24 Q-13 -25 -17 -38 Q-9 -36 -5 -30 Q-4 -36 -7 -41 Q3 -38 4 -31Z',
        grad(-14,-39,-3,-25,'#effff4','#96e7dd','#348599'));
      path('M-17 -38 Q-10 -36 -7 -29 Q-12 -35 -17 -38 M-7 -41 Q1 -38 3 -32 Q-1 -38 -7 -41','#ffffdd');
    }
    const hood=grad(-8,-15,4,-35,...(outfit?.hood || ['#2e758f','#87d7d5','#e3fff2','#fffbe9']));
    const tools={c,ellipse,path,line,grad,halo};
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
    path('M-10 -18 Q-1 -14 9 -18 L8 -14 Q2 -11 -9 -14Z',grad(0,-18,0,-12,...(outfit?[silk[2],silk[1],silk[0]]:['#ffc76a','#ec5924','#8d3020'])));
    ellipse(-7,-16,3.1,2.7,outfit?silk[1]:'#e95022');
    ellipse(-7.3,-16.6,1.7,1.4,outfit?'#ffe591':'#ffad52');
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

  // The back and front layers share the hood's breathing motion. The plume and
  // feather also react to wind, independently of the held equipment.
  function headpieceBack(job,{c,path,line,grad,ellipse},wind,hood) {
    if(job==='knight') {
      c.save();c.translate(0,-35);c.rotate(.042*wind);
      path('M4 1 Q5 -11 -7 -11 Q-19 -11 -23 1 L-18 -2 -20 3 Q-14 -5 -8 -4 L-11 -1 Q-5 -4 -1 1Z',
        grad(-14,-11,-12,1,'#ffb344','#ff5025','#b11e2d','#671e32'));
      path('M-19 -4 Q-9 -16 2 -6 Q-5 -10 -12 -6 L-10 -8Z','#ffd877');
      path('M-15 -2 Q-6 -8 1 -1 Q-7 -5 -15 -2','#961d30');
      c.restore();
      path('M-4 -33 L-3 -38 4 -38 6 -32Z',grad(-4,-36,5,-36,'#933c22','#ffd655','#fff8a5','#a65e23'));
      line('M-3.5 -38 H4.4','#ffdb70',1.1);
    } else if(job==='ranger') {
      path('M-12 -20 Q-13 -31 -21 -34 Q-9 -39 2 -36 Q11 -35 12 -26Z',hood);
      line('M-20 -34 Q-10 -38 -3 -36','#d5f38c',.86);
    } else if(job==='rogue') {
      path('M-12 -26 L-14 -39 Q-6 -37 -3 -33 L5 -32 12 -38 11 -24Z',hood);
      path('M-12 -36 L-7 -32 -11 -30Z M10 -35 L9 -31 7 -32Z','#a258d4');
      path('M-8 -17 Q-18 -17 -19 -10 Q-14 -9 -10 -14 Q-11 -9 -19 -6 Q-9 -3 -5 -16Z','#853bd1');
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

  function headpieceFront(job,{c,path,line,grad,ellipse,halo}) {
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
        grad(-12,-36,-6,-24,'#ecff92','#8ed852','#20805a','#10544b'));
      line('M-9 -20 Q-4 -31 7 -30 L14 -28','#f0d15c',.9);
      path('M-9 -26 Q-14 -36 -21 -37 Q-17 -45 -9 -39 L-11 -38 Q-5 -35 -9 -26Z',
        grad(-12,-40,-12,-28,'#fff7a9','#ffae30','#b74d28'));
      path('M-21 -37 Q-15 -36 -9 -29 L-9 -26 Q-13 -34 -21 -37Z','#fffbe3');
      line('M-9 -25 Q-10 -33 -19 -38','#773622',.55);
      ellipse(-9,-26,2.2,2.4,'#734925');ellipse(-9,-26,1.55,1.65,'#fce197');
      path('M-9 -27.25 L-8 -26 -9 -24.7 -10 -26Z','#1a946c');
    } else if(job==='mage') {
      path('M-20 -28 Q-14 -32 -11 -39 Q-13 -42 -21 -41 Q-7 -53 3 -44 L12 -30 18 -27 Q1 -30 -8 -25 Q-23 -20 -20 -28Z',
        grad(-9,-47,-2,-24,'#9779fb','#503dc3','#302774','#141637'));
      path('M-20 -41 Q-10 -48 -2 -45 L1 -43 Q-6 -45 -10 -42 L-11 -43Z','#cdb3ff');
      path('M-12 -34 Q1 -39 8 -35 L10 -32 Q-1 -35 -14 -30Z',gold);
      path('M-22 -26 Q-10 -34 8 -32 Q16 -32 18 -27 Q9 -29 -1 -27 Q-15 -21 -22 -26Z',
        grad(-19,-27,16,-32,'#5842b1','#976cf3','#5440a6','#9f86ff'));
      line('M-21 -25 Q-16 -23 -5 -26 Q6 -30 18 -27','#ffdf87',.75);
      path('M1 -40 L2.5 -35 6 -34 2.5 -33 1 -28 -1 -33 -5 -34 -1 -35Z','#fff5ac');
      ellipse(.9,-34,1.15,1.6,'#30dff8');
      line('M-19 -42 L-19 -38','#ffdc78');
      path('M-19 -39 L-17.5 -37 -19 -34 -20.5 -37Z','#8efcfe');
      halo(-19,-37,4,'#41dcffaa');
    } else if(job==='rogue') {
      path('M-12 -29 Q2 -33 12 -32 L13 -28 Q4 -28 2 -26 L-7 -24 -13 -22Z',grad(-7,-30,-5,-25,'#bd5bed','#7228ba','#371274'));
      path('M-9 -21 L4 -20 12 -22 11 -16 0 -14 -8 -17Z',grad(-6,-21,9,-18,'#4d3280','#34245b','#16172f'));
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
        path(`M0 0 Q-7 -4 0 ${y} Q7 -4 0 0`,grad(0,y,0,0,'#fff6e3','#ff9eb2','#ff477d','#9b235d'));
        path(`M0 -2 Q-3 -6 0 ${y+2} Q-1 -7 0 -2Z`,'#ffecda');
        c.restore();
      }
      path('M-11 -31 Q-4 -31 2 -34 Q8 -30 13 -31 L11 -29 Q6 -30 2 -27 Q-5 -30 -10 -28Z',gold);
      line('M-10 -29 Q0 -31 2 -28 Q7 -30 12 -29','#fffadb',.64);
      path('M2 -33 L4 -30 2 -27 0 -30Z','#e73e7c');
      ellipse(1.4,-31,.7,.7,'#fffddd');
    }
  }

  function equipment(job,{c,path,line,grad,ellipse,halo},breath) {
    const metal=grad(-1,-10,10,6,'#ffefa6','#ffb743','#fff095','#ae5626');
    if(job==='knight') {
      c.translate(3,.55);c.scale(.9,.9);
      path('M-8 -8 L0 -11 9 -8 Q10 4 0 11 Q-10 6 -8 -8Z','#642e28');
      path('M-8 -8 L0 -11 9 -8 Q9 4 0 10 Q-9 4 -8 -8Z',metal);
      path('M-6 -6 L0 -9 7 -6 Q7 3 0 8 Q-7 3 -6 -6Z',grad(-5,-6,7,5,'#cb2825','#941c29','#48182e'));
      path('M0 -8 L1.6 -4 5 -5 4 -2 6 0 3 1 3 4 1 3 0 7 -1 3 -4 4 -3 1 -6 -1 -3 -2 -4 -5 -1.5 -4Z',metal);
      ellipse(0,-.9,2.7,3.1,'#ea8116');ellipse(0,-1.3,1.85,2.25,'#fff89d');
      line('M-7 -7 L0 -10 8 -7 M7 -6 Q7 3 0 8','#fffbd1',.67);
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
    } else if(job==='mage') {
      c.translate(1.4,0);c.rotate(.42);
      line('M0 11 V-16','#160f32',2.6);
      line('M0 11 V-16','#9b5644',1.7);
      line('M.4 9 V-13','#f4bf65',.65);
      path('M0 -7 Q-7 -10 -5 -17 Q-4 -12 0 -12 Q4 -12 5 -17 Q7 -10 0 -7Z',metal);
      c.translate(0,breath*.8);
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
    }
  }

  function title(c,t,job='wanderer') {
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
    draw(c,{x:-13,y:-34,w:26,h:34,vx:0,vy:0,face:-1,onGround:true,sx:1,sy:1},t,true,job);c.restore();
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
