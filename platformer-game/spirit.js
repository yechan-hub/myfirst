// Lumen is drawn from the feet up so the foot plant stays anchored during landings.
window.LumenSpirit = (() => {
  const tau = Math.PI * 2;
  function draw(c, p, t, portrait = false) {
    const ellipse = (x,y,w,h,color,angle=0) => {
      c.fillStyle = color; c.beginPath(); c.ellipse(x,y,w,h,angle,0,tau); c.fill();
    };
    const path = (d,color) => { c.fillStyle=color; c.fill(new Path2D(d)); };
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
    const cloth=grad(tail,gust,0,-16,'#932f29','#ec5633','#ffad53');
    path(`M-4 -17 C-13 -22 -16 ${gust+6} ${tail} ${gust-4} L${tail+4} ${gust+1} L${tail-1} ${gust+2} Q${tail+8} ${gust+7} -12 -13 L-2 -13Z`,cloth);
    path(`M-6 -16 Q-16 -10 ${tail+5} ${gust+9} Q-17 ${gust+8} -4 -14Z`,'#b6432d');
    path(`M-6 -17 C-13 -21 -16 ${gust+7} ${tail+1} ${gust-3} Q-18 ${gust+6} -6 -17Z`,'#ffe09d');
    // Tunic, belt, shoulder and cuffs.
    path('M-6 -20 Q-7 -11 -11 -5 Q-4 -1 7 -6 L5 -18Z',grad(-9,-6,3,-17,'#1d4e67','#26849a','#9defdb'));
    path('M-11 -5 L-8 -5 L-4 -14 L-5 -5 L5 -6 Q-3 -2 -11 -5Z','#8bc9c6');
    path('M-5 -17 L0 -8 L5 -18Z','#ddffe9');
    path('M-6 -11 Q0 -9 6 -12 L6 -10 Q0 -7 -6 -9Z','#76513d');
    ellipse(2,-10.3,1.1,1.2,'#ffc069');
    ellipse(-5,-12.5,2.65,5,grad(-8,-14,-3,-10,'#397993','#98f1dd'),run*Math.sin(step)*.8-.3);
    ellipse(-6.4,-9,1.8,2,'#152c40');
    ellipse(6,-13.4,2.6,4.4,'#5cc6c6',-.62);
    ellipse(8.4,-11.8,1.8,2,'#183c49');
    // Luminous hood with swept-back tips and a recessed face.
    c.save();c.translate(0,breath*.45);
    path('M-8 -24 Q-13 -25 -17 -38 Q-9 -36 -5 -30 Q-4 -36 -7 -41 Q3 -38 4 -31Z',
      grad(-14,-39,-3,-25,'#effff4','#96e7dd','#348599'));
    path('M-17 -38 Q-10 -36 -7 -29 Q-12 -35 -17 -38 M-7 -41 Q1 -38 3 -32 Q-1 -38 -7 -41','#ffffdd');
    const hood=grad(-8,-15,4,-35,'#2e758f','#87d7d5','#e3fff2','#fffbe9');
    path('M-10 -17 Q-15 -25 -10 -31 Q-5 -37 4 -34 Q13 -32 13 -23 Q14 -17 7 -15 Q-4 -12 -10 -17Z',hood);
    path('M-10 -19 Q-17 -32 -4 -34 Q8 -37 12 -27 Q7 -34 -2 -33 Q-12 -32 -10 -19Z','#faffec');
    ellipse(3.15,-24,9.5,7.7,'#426878',-.12);
    ellipse(3.3,-23.5,9,7.3,grad(3,-31,3,-16,'#061622','#10324a','#255266'),-.12);
    const blink=p.pound||Math.sin(t*2.2)>.985;
    for(const x of [.3,8]){
      halo(x,-23,4.2,'#39fffb99');
      ellipse(x,-23,1.14,blink?.38:2.7,'#b6fffa');
      if(!blink)ellipse(x,-24,.82,1.35,'white');
    }
    path('M-10 -18 Q-1 -14 9 -18 L8 -14 Q2 -11 -9 -14Z',grad(0,-18,0,-12,'#ffc76a','#ec5924','#8d3020'));
    ellipse(-7,-16,3.1,2.7,'#e95022');
    ellipse(-7.3,-16.6,1.7,1.4,'#ffad52');
    c.restore();
    if(portrait){
      c.save();c.translate(9,-12);c.rotate(Math.sin(t*2.4)*.1);
      c.strokeStyle='#302622';c.lineWidth=.64;c.beginPath();c.arc(0,2,1.8,Math.PI,2*Math.PI);c.stroke();
      path('M-3 3 L-1 1.5 L1 1.5 L3 3 L2.3 8 L-2.3 8Z','#5d4633');
      path('M-2 3 L2 3 L1.5 7.5 L-1.5 7.5Z','#ffcd5d');
      halo(0,5,14,'#ffb134a8'); ellipse(0,5.5,.95,1.8,'#fffbd2');c.restore();
    }
    c.restore();
  }

  function title(c,t) {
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
    draw(c,{x:-13,y:-34,w:26,h:34,vx:0,vy:0,face:-1,onGround:true,sx:1,sy:1},t,true);c.restore();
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
