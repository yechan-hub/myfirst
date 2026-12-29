// The painted horizon, two shores and their reflections are built once per stage.
window.LumenLandscape = (() => {
  const W = 960, H = 540, SKY = 1152, TILE = 1440, LAKE = 346;
  const palettes = {
    pine: {
      sky: ['#143952', '#80abb9', '#ffcea4'], light: '#ffbe7c', fog: '#ffe5b7',
      peak: '#577689', stone: '#f2cab1', snow: '#fff0d7', ice: '#acc5d4',
      hills: ['#527e85', '#225361', '#102e3d'], water: ['#80b5b5', '#123448'],
    },
    mesa: {
      sky: ['#383453', '#df8068', '#ffd18b'], light: '#ffb64c', fog: '#ffce98',
      peak: '#a45d5c', stone: '#ffaf63',
      hills: ['#9b5551', '#663b4a', '#342438'], water: ['#d79067', '#462c42'],
    },
    frost: {
      sky: ['#091536', '#25416d', '#9ce0ea'], light: '#8ef5ef', fog: '#adeafa',
      peak: '#274571', stone: '#72c2de', snow: '#c5f7fc', ice: '#5c88b4',
      hills: ['#466c93', '#294b71', '#122640'], water: ['#64bdd4', '#14274b'],
    },
    ember: {
      sky: ['#211833', '#783954', '#ff8b56'], light: '#ff632e', fog: '#ff9664',
      peak: '#512e4c', stone: '#b55354',
      hills: ['#69354c', '#40263e', '#211b32'], water: ['#a65453', '#2c1b39'],
    },
  };
  let random, cache;
  function surface(w, h) {
    const c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c.getContext('2d');
  }
  function gradient(g, y, h, ...colors) {
    const paint = g.createLinearGradient(0, y, 0, y + h);
    colors.forEach((col, i) => paint.addColorStop(i / (colors.length - 1), col));
    return paint;
  }
  function wash(g, x, y, w, h, color) {
    g.save(); g.translate(x,y); g.scale(w,h);
    const glow = g.createRadialGradient(0, 0, 0, 0, 0, 1);
    glow.addColorStop(0, color); glow.addColorStop(1, color.slice(0,7) + '00');
    g.fillStyle = glow; g.fillRect(-1,-1,2,2); g.restore();
  }
  function disc(g, x, y, r, color) {
    g.fillStyle = color; g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill();
  }

  // Midpoint displacement retains hand-placed silhouettes while breaking up their edges.
  function ridge(points, roughness) {
    const heights = new Float32Array(points[points.length - 1][0] + 1);
    function divide(a, b) {
      if (b - a < 2) return;
      const m = (a + b) >> 1;
      heights[m] = (heights[a] + heights[b]) / 2 + (random() - .5) * Math.pow(b-a, .74) * roughness;
      divide(a, m); divide(m, b);
    }
    points.forEach(([x, y], i) => {
      heights[x] = y;
      if (i) divide(points[i-1][0], x);
    });
    return heights;
  }
  function contour(g, heights, bottom) {
    g.beginPath(); g.moveTo(0,bottom);
    for (let x = 0; x < heights.length; x++) g.lineTo(x, heights[x]);
    g.lineTo(heights.length - 1, bottom); g.closePath();
  }

  function sky(g, theme, p, sunY) {
    g.fillStyle = gradient(g,0,258,...p.sky); g.fillRect(0,0,SKY,H);
    const night = theme === 'frost';
    g.fillStyle = '#f8feff';
    for (let i = 0; i < (night ? 425 : 72); i++) {
      const s = .3 + random() ** 5 * 1.5;
      g.globalAlpha = (.2 + random() * .7) * (night ? 1 : .57);
      g.fillRect(random()*SKY,random()**2 * (night ? 230 : 117),s,s);
    }
    g.globalAlpha = 1;
    if (night) {
      for (let i=0; i<2; i++) {
        const base = ridge([[0,123],[172,78],[308,122],[462,77],[541,101],[764,85],[942,18],[SKY,104]],.17);
        const glow = gradient(g,-120,120,'#da8fff00','#867bf646','#38f3ba80','#83f5eb00');
        for (let x=-50; x<SKY; x+=2) {
          const y = base[Math.max(0,x)] + i*32;
          g.save(); g.translate(x,y); g.transform(1,0,-.36,1,0,0);
          g.globalAlpha = (.55 + random() * .45) * (i ? .5 : .9);
          g.fillStyle = glow; g.fillRect(0,-120,2.5,120); g.restore();
        }
      }
      g.globalAlpha = 1;
    }
    wash(g,690,sunY,465,319,p.light+'89');
    wash(g,690,sunY,187,166,p.fog+'d0');
    const radius = night ? 21 : theme==='mesa' ? 44 : 30;
    disc(g,690,sunY,radius,night?'#edffff':'#fff7d8');
    // Strata of fine vapor and broken, backlit cloud edges.
    for (let i=0; i<46; i++) {
      const x = random()*SKY, y = 46 + random()*171, w = 16 + random()*125;
      const h = 1.5 + random()*random()*12;
      wash(g,x,y,w*1.6,h*1.9,p.fog+'1c');
      for (let j=0; j<14; j++) {
        const offset = random()*2-1;
        const v = y+offset*4 - h*(1-Math.abs(offset))*random();
        wash(g,x+offset*w,v,w*(.12+random()*.46),h*(.15+random()*.72),p.fog+'33');
      }
    }
    wash(g,690,sunY,290,5,p.fog+'8c');
  }

  function peaks(g, theme, p) {
    const desert = theme === 'mesa', fire = theme === 'ember';
    const points = desert
      ? [[0,184],[124,233],[272,229],[292,193],[301,111],[336,100],[381,108],[390,168],[408,176],[429,229],[519,243],[530,155],[568,151],[579,203],[627,247],[775,242],[791,196],[799,131],[824,125],[837,203],[882,228],[916,90],[1073,78],[1081,163],[SKY,209]]
      : fire
      ? [[0,240],[104,182],[203,232],[313,245],[431,193],[505,107],[525,109],[596,203],[724,253],[831,210],[947,165],[1040,204],[SKY,214]]
      : [[0,168],[73,134],[158,198],[217,162],[286,190],[357,121],[388,129],[436,77],[504,141],[529,129],[602,193],[686,243],[758,202],[830,118],[875,159],[904,145],[976,202],[1068,157],[SKY,218]];
    for (const [i, point] of points.entries()) {
      if (!i || i === points.length-1 || (fire && point[0] >= 505 && point[0] <= 525)) continue;
      point[1] += (random()-.5) * (desert ? 34 : 65);
    }
    const crest = ridge(points, desert ? .45 : .92);
    g.save(); contour(g,crest,LAKE); g.clip();
    g.fillStyle = p.peak; g.fillRect(0,0,SKY,LAKE);
    // Split rock faces into crags, lighting the slopes which face the sun.
    for (let x=0; x<SKY;) {
      const width = Math.floor(1+random()**2*16);
      const far = Math.min(SKY,x+width), y = crest[x];
      const slope = crest[Math.min(SKY,x+13)]-crest[Math.max(0,x-13)];
      const lit = (x<690 ? 1 : -1) * (slope + crest[far]-y) > random()*14-4;
      const tilt = (desert ? 4 : 72) * (slope/50 + random()-.5);
      const drop = Math.max(0,(lit ? 198 : 162) - y + random()*27);
      g.beginPath(); g.moveTo(x-2,y-12); g.lineTo(far+2,crest[far]-12);
      const edge=desert?2:9;
      for (let i=1; i<=24; i++) g.lineTo(far + tilt*i/16+(random()-.33)*edge,y+i*6);
      for (let i=24; i>0; i--) g.lineTo(x + tilt*i/16-(random()-.33)*edge,y+i*6);
      g.closePath();
      g.globalAlpha = .3+random()*.55;
      g.fillStyle = gradient(g,y,140,lit?p.stone:p.sky[0],p.peak+'00'); g.fill();
      if (p.snow && drop>0) {
        g.globalAlpha = .55+random()*.42;
        g.fillStyle = gradient(g,y,drop,lit?p.snow:p.ice,lit?p.snow:p.ice,p.peak+'00'); g.fill();
      }
      x = far;
    }
    g.globalAlpha = 1;
    if (p.snow) {
      // Smaller broken ridges and patches of snow crossing the large planes.
      for (let i=0; i<3900; i++) {
        const x=1+Math.floor(random()*(SKY-2)), y=crest[x]+random()**1.7*130;
        const d=(crest[x+1]-crest[x-1])*.22 + random()-.5;
        const size=1+random()**3*14;
        g.fillStyle = random()>.48 ? p.snow+'3e' : p.peak+'57';
        g.beginPath(); g.moveTo(x,y);
        g.lineTo(x+size*d,y+size);
        g.lineTo(x+size*d*.56-1.3,y+size*.41);
        g.fill();
      }
    }
    if (desert) {
      for(let i=0; i<75; i++){
        g.fillStyle = random()<.6 ? '#ffbd7a25' : '#3b203431';
        g.fillRect(0,82+random()*197,SKY,.25+random()**3*5);
      }
    }
    if (fire) {
      for (let i=0; i<12; i++) {
        g.beginPath(); g.moveTo(513,108);
        let x=513;
        const dx=(random()-.5)*14;
        for (let j=0; j<24; j++) {
          x += dx+(random()-.5)*8; g.lineTo(x,109+j*5);
        }
        g.strokeStyle=gradient(g,110,60+random()*80,'#ffdb87','#ff562c','#fb4e1700');
        g.lineWidth=.7+random()*1.6; g.stroke();
      }
    }
    g.fillStyle = gradient(g,122,204,p.fog+'00',p.fog+'c0');
    g.fillRect(0,0,SKY,LAKE);
    g.restore();
    if (fire) {
      for (let i=0; i<60; i++) {
        const d=random()*116;
        wash(g,514-d*.95+random()*d*.5,107-d,18+d*.72,10+d*.38,'#321a382c');
      }
      wash(g,513,107,100,62,'#ff4e2cb3'); wash(g,513,107,29,14,'#ffb455d1');
    }
  }

  function horizon(g, theme, p, phase) {
    const sunY=(theme==='frost'?114:172) + [0,-29,15,31][phase];
    sky(g,theme,p,sunY);
    // Beyond the main massif, silhouettes dissolve into atmospheric haze.
    const distant = ridge([[0,202],[180,126],[294,182],[482,110],[620,170],[699,212],[758,154],[953,116],[SKY,214]],.88);
    contour(g,distant,LAKE);
    g.fillStyle=gradient(g,100,168,p.peak+'98',p.fog+'c0'); g.fill();
    peaks(g,theme,p);
    wash(g,690,sunY,244,188,p.fog+'87');
    const foothills = ridge([[0,227],[146,184],[318,276],[453,231],[544,259],[702,302],[851,237],[947,225],[SKY,282]],.6);
    contour(g,foothills,LAKE);
    g.fillStyle=gradient(g,190,158,p.hills[0],p.hills[0]+'7f',p.fog); g.fill();
    for(let i=0;i<56;i++){
      wash(g,random()*SKY,219+random()*119,25+random()*186,1+random()**2*26,p.fog+'37');
    }
    wash(g,690,265,420,191,p.fog+'70');

    // The lake reflects the mountain range in broken strips.
    g.fillStyle=gradient(g,LAKE,H-LAKE,...p.water); g.fillRect(0,LAKE,SKY,H-LAKE);
    wash(g,690,LAKE,200,177,p.fog+'b8');
    g.save(); g.translate(0,2*LAKE); g.scale(1,-1);
    g.globalAlpha=.29; g.drawImage(g.canvas,0,0,SKY,LAKE,0,0,SKY,LAKE);
    g.restore();
    for(let i=0;i<820;i++){
      const x=random()*SKY, y=LAKE+random()**2*195;
      g.fillStyle = random()<.6?p.fog+'24':p.hills[1]+'24';
      g.fillRect(x,y,2+random()**2*84,.45+random()*.9);
    }
    g.fillStyle=gradient(g,LAKE,H-LAKE,p.hills[2]+'00',p.hills[2]+'ce');
    g.fillRect(0,LAKE,SKY,H-LAKE);
  }

  function fir(g, x, y, h, color) {
    const breadth = h*(.11 + random()*.09), lean = (random()-.5)*h*.08;
    g.fillStyle=color;
    g.beginPath();
    g.moveTo(x-h*.013,y+2); g.lineTo(x+lean,y-h); g.lineTo(x+h*.013,y+2);
    const boughs = Math.ceil(3+h*.17);
    for (let i=0; i<boughs; i++) {
      const f = (i+random())/boughs, cy=y-h*(1-f*.88), cx=x+lean*(1-f*.88);
      for(const side of [-1,1]) {
        const reach = side*breadth*(.08+f*.92)*(.53+random()*.55);
        g.moveTo(cx,cy-h*.042);
        g.lineTo(cx+reach*.56,cy+h*.025);
        g.lineTo(cx+reach*.91,cy+h*.064);
        g.lineTo(cx+reach*.74,cy+h*.062);
        g.lineTo(cx+reach,cy+h*(.042+random()*.08));
        g.lineTo(cx+reach*.64,cy+h*.086);
        g.lineTo(cx+reach*.82,cy+h*.125);
        g.lineTo(cx,cy+h*.065);
      }
    }
    g.fill();
  }
  function cactus(g,x,y,h,c) {
    g.strokeStyle=c; g.lineCap='round'; g.lineWidth=h*.084;
    g.beginPath(); g.moveTo(x,y); g.lineTo(x,y-h);
    for (const s of [-1,1]) {
      const base=y-h*(.3+random()*.27);
      g.moveTo(x,base); g.quadraticCurveTo(x+s*h*.2,base,x+s*h*.2,base-h*.11);
      g.lineTo(x+s*h*.2,base-h*(.13+random()*.23));
    }
    g.stroke();
  }

  // Closed banks repeat across the camera. The center is left clear for a view down the valley.
  function shore(theme,p,near) {
    const g=surface(TILE,H);
    const base=near?427:371;
    const shape = near
      ? [[0,346],[102,360],[208,406],[346,443],[782,449],[937,392],[1098,404],[1219,452],[1310,403],[TILE,346]]
      : [[0,270],[102,218],[287,299],[400,289],[558,333],[680,381],[779,341],[928,290],[1056,233],[1220,338],[1335,323],[TILE,270]];
    const heights = ridge(shape,.56);
    const color = p.hills[near?2:1];
    const forest = theme==='pine'||theme==='frost';
    g.save(); g.beginPath(); g.rect(0,0,TILE,base); g.clip();
    contour(g,heights,base);
    g.fillStyle=gradient(g,180,base-180,color,p.hills[near?2:0]); g.fill();
    for(let x=0; x<TILE; x+=1+random()*(near?6:3)){
      if (heights[x|0]>=base) continue;
      const y=heights[x|0]+3;
      const h=(near?92:41) * (.12 + random()**2) * Math.min(1,(base-y+4)/39,x/25,(TILE-x)/25);
      if (forest && h>3) fir(g,x,y,h,color);
      if (theme==='mesa' && random()<.063 && h>9) cactus(g,x,y,h*.75,color);
      if (!forest) {
        const w=4+random()*24, dy=5+random()*9;
        g.fillStyle=color; g.beginPath();
        g.moveTo(x-w*.5,y); g.lineTo(x-w*.27,y-dy*random());
        g.lineTo(x+w*.28,y-dy); g.lineTo(x+w*.5,y+3); g.fill();
      }
    }
    if(!near) {
      g.globalCompositeOperation='source-atop';
      g.fillStyle=gradient(g,228,base-228,p.fog+'00',p.fog+'30',p.fog+'66');
      g.fillRect(0,228,TILE,base-228); g.globalCompositeOperation='source-over';
    }
    if(forest) {
      if (!near) {
        contour(g, heights, base);
        g.fillStyle=gradient(g,246,base-246,color,p.hills[0]); g.fill();
      }
      for(let x=45; x<TILE-36; x+=4+random()*(near?19:8)) {
        const y=heights[x|0]+(near?19:27);
        if(y>base) continue;
        const h=near?39+random()**2*131:17+random()**2*55;
        fir(g,x,y,h,color);
      }
    }
    if(!near) {
      g.globalCompositeOperation='source-atop';
      g.fillStyle=gradient(g,245,base-245,p.fog+'00',p.fog+'2e',p.fog+'70');
      g.fillRect(0,245,TILE,base-245);
    }
    g.restore();
    g.save(); g.translate(0,base); g.scale(1,-.67); g.globalAlpha=near ? .65 : .31;
    g.drawImage(g.canvas,0,0,TILE,base,0,-base,TILE,base);
    g.restore();
    g.globalCompositeOperation='source-atop';
    g.fillStyle=gradient(g,base,96,color+'00',color+'c0');
    g.fillRect(0,base,TILE,H-base);
    g.globalCompositeOperation='source-over';
    return g.canvas;
  }

  function build(theme,seed) {
    let state = 237 + (seed+11)*7393;
    random = () => (state=state*16807%2147483647)/2147483647;
    const p=palettes[theme], skyLayer=surface(SKY,H);
    const phase = seed & 3;
    horizon(skyLayer,theme,p,phase);
    // Change the time of day across each chapter, leaving the playfield untinted.
    if (phase) {
      const tint = [null, '#4bbcee', '#f0746a', '#493574'][phase];
      skyLayer.fillStyle=gradient(skyLayer,0,H,tint+'60',tint+'16',tint+'00');
      skyLayer.fillRect(0,0,SKY,H);
    }
    const bank=shore(theme,p,false), front=shore(theme,p,true);
    const flecks=Array.from({length:68},()=>[random(),random(),random(),random()*6.28]);
    return {theme, seed, p, sky:skyLayer.canvas, bank, front, flecks};
  }
  function scroll(g,layer,camX,speed) {
    const dx = ((Math.round(camX*speed)%TILE)+TILE)%TILE;
    g.drawImage(layer,-dx,0);
    if(dx+W>TILE)g.drawImage(layer,TILE-dx,0);
  }

  function birds(g, time, dx) {
    g.strokeStyle='#243347a0'; g.lineWidth=1;
    const x = (time*18+590)%1220 - 80 - dx;
    for (let i=0; i<6; i++) {
      const px = x - i*13;
      const py = 136 + Math.cos(time*.5+i*.33)*6 + (i%2 ? i*5 : -i*3);
      const rise = 1 + Math.sin(time*4+i*2)*2.4;
      const w = 4 + i%3;
      g.beginPath(); g.moveTo(px-w,py-rise); g.quadraticCurveTo(px-2,py-3,px,py);
      g.quadraticCurveTo(px+2,py-3,px+w,py-rise); g.stroke();
    }
  }

  function draw(g,theme='pine',camX=0,time=0,seed=0) {
    if (!palettes[theme]) theme='pine';
    if(!cache || cache.theme!==theme || cache.seed!==seed) cache=build(theme,seed);
    const {p,sky,bank,front,flecks}=cache;
    const dx=Math.max(0,Math.min(SKY-W,Math.round(camX*.022)));
    g.save();
    g.globalAlpha=1; g.shadowColor='transparent';
    g.drawImage(sky,-dx,0);
    if(theme==='pine'||theme==='mesa') birds(g,time,dx);
    g.fillStyle=p.fog;
    for(const [u,v,s,f] of flecks){
      const y=v*v;
      g.globalAlpha=.4+.32*Math.sin(time*(s*3+1.1)+f);
      g.fillRect(690-dx+(u-.5)*(48+y*159)+2*Math.sin(time+f),LAKE+y*126,2+s*12,.5+s*.8);
    }
    g.globalAlpha=1; scroll(g,bank,camX,.108); scroll(g,front,camX,.32);
    if(theme==='frost'||theme==='ember') {
      const snow=theme==='frost';
      g.fillStyle=snow?'#d9f6ff':'#ffa561';
      for(const [u,v,s,f] of flecks) {
        const x=((u*W-camX*(.32+s*.2)+time*7+Math.cos(f+time)*12)%W+W)%W;
        const y=(v*H + time*(10+s*23)%H);
        g.globalAlpha=(.32+s*.38)*(.72+.28*Math.sin(time+f));
        g.fillRect(x,snow?y%H:H-y%H,.6+s*1.5,1+s*1.9);
      }
    }
    g.restore();
  }
  return { draw };
})();
