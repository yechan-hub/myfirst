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

    sanctuary(g,p,phase);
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

  // A distant causeway and terraced sanctuaries. The arch openings show the
  // landscape behind them, and the entire skyline is reflected by the lake.
  function sanctuary(g,p,phase) {
    g.save();
    const silhouettes = gradient(g,173,175,p.hills[1]+'98',p.hills[0]+'84',p.fog+'37');
    g.fillStyle=silhouettes;
    const y=288+phase*6;
    for(let x=0; x<SKY; x+=53) {
      if (x>512 && x<691) continue;
      g.beginPath(); g.moveTo(x,y); g.lineTo(x+53,y);
      g.lineTo(x+53,LAKE); g.lineTo(x+48,LAKE);
      g.lineTo(x+48,y+37); g.bezierCurveTo(x+45,y+3,x+8,y+3,x+5,y+37);
      g.lineTo(x+5,LAKE); g.lineTo(x,LAKE); g.fill();
      g.fillRect(x-2,y-2,6,14);
      if(random()<.38)g.fillRect(x,y-3-random()*16,4,19);
    }
    for(const [cx,sz] of [[156,.85],[406,1.13],[786,.64],[986,1.5]]) {
      g.save();g.translate(cx,y);g.scale(sz,sz);
      g.fillRect(-73,0,146,(LAKE-y)/sz);
      for(let k=0;k<7;k++) {
        const w=17+k*8;
        g.fillRect(-w,-56+k*8,w*2,8);
        g.fillRect(-w-2,-57+k*8,w*2+4,2);
      }
      for(let i=0;i<3;i++)g.fillRect(-14+11*i,-73,5,17);
      g.fillRect(-17,-77,34,5);g.fillRect(-11,-80,22,3);
      g.fillRect(-2,-91,4,12);
      for(let side of [-1,1]) {
        for(let i=0;i<3;i++) {
          const x=side*(46+13*i),h=23+random()*41;
          g.fillRect(x,-h,7,h); g.fillRect(x-1,-h,9,3);
          g.fillRect(x+2,-h-5,3,7);
        }
      }
      g.restore();
    }
    g.restore();
  }

  function polygon(g,color,...coords) {
    g.beginPath();g.moveTo(coords[0],coords[1]);
    for(let i=2;i<coords.length;i+=2)g.lineTo(coords[i],coords[i+1]);
    g.closePath();g.fillStyle=color;g.fill();
  }
  function arc(g,x,y,r,color,width,a=0,b=Math.PI*2) {
    g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=color;g.lineWidth=width;g.stroke();
  }

  function dial(g,x,y,r,metal) {
    g.save();g.translate(x,y);
    arc(g,0,0,r,metal,.9);
    arc(g,0,0,r+7,metal,.7);
    for(let i=0;i<48;i++){
      g.rotate(Math.PI/24);
      g.fillStyle=metal;g.fillRect(-.65,r+1,1.3,i%2?2:4.5);
      if(!(i%6))polygon(g,metal,-3,r+7,0,r+19,3,r+7,0,r+5);
    }
    g.restore();
  }
  // Worn sun-facing facets, chipped corners and seams. Local coordinates
  // let the same masonry become a pier or a wedge in the vaulted crown.
  function stone(g,p,x,y,w,h,flare=0) {
    const [high,mid,deep]=p.hills;
    g.save();g.translate(x,y);
    const chip=2+random()*6, left=flare, right=w-flare;
    polygon(g,deep,0,1,w,0,right,h+3,left,h+3);
    polygon(g,gradient(g,0,h,high,mid,deep),0,2,w-chip,0,w,chip,
      right-1,h-1,left+chip,h,left,h-chip);
    g.clip();
    polygon(g,'#08132268',0,4,w*.48,0,w*.28,h*.4,w*.33,h*.57,w*.16,h,0,h);
    polygon(g,p.stone+'45',w-3,0,right-4,h,left,h-1,right-7,h-5,w-8,h*.25);
    for(let i=0;i<w*h/70;i++){
      const u=random()*w,v=random()*h;
      polygon(g,i%2?'#08162c3c':'#fff9b623',u,v,u+random()*7,v-1.7,u+1,v+2.5);
    }
    if (random()>.26) {
      const u=w*(.25+random()*.55);
      polygon(g,deep+'ce',u,0,u-3,7,u+4,12,u-4,25,u+1,12,u-5,8,u-3,0);
    }
    polygon(g,p.fog+'a0',0,2,w,0,w,1.7,0,3);
    g.restore();
  }

  function ivy(g,x,y,w,h) {
    for(let i=0;i<w*.4;i++) {
      const u=random()*w,xx=x+u;
      const height=h*random()**2*(.65+.35*Math.sin(u*.18))+5;
      g.fillStyle='#172f2a'; g.fillRect(xx,y,1,height);
      for(let v=-random()*9;v<height;v+=3) {
        const side=random()>.5?1:-1, size=2+random()*6;
        const shade=v<0?'#95a94e':random()<.5?'#285648':'#446f43';
        polygon(g,shade,xx,y+v,xx+side*size,y+v-1,xx+side*size*.7,y+v+size,xx,y+v+3);
        if(v<1) polygon(g,'#dae17a',xx,y+v,xx+side*size,y+v-1,xx,y+v+2);
      }
    }
  }

  // Carved piers taper upward. Vines, ice, and inset geodes differ by biome.
  function pier(g,theme,p,x,y,height) {
    g.save(); g.translate(x,y);
    for(let v=height-40;v>=-39;v-=40) {
      stone(g,p,-22,Math.max(v,0),44,Math.min(v+40,40));
    }
    const inset=p.hills[2], gilt=theme==='frost'?'#8cd6df':'#edb966';
    g.fillStyle=inset+'af';g.fillRect(-12,7,24,height-7);
    for(const s of [-1,1]){
      g.fillStyle='#00071c65';g.fillRect(s*16,9,3,height-10);
      g.fillStyle=p.stone+'72';g.fillRect(s*16,9,1,height-13);
      g.fillStyle=gilt+'9c';g.fillRect(s*11,19,1,height-24);
      polygon(g,gilt+'a6',s*11,43,s*9,52,s*11,60,s*13,52);
    }
    for(let v=35,k=0;v<height-22;v+=26,k++) {
      g.save();g.translate(0,v);g.rotate(k%3===1?Math.PI:0);
      g.strokeStyle=gilt+'ce';g.lineWidth=1.35;
      g.beginPath();
      g.moveTo(-6,-7);g.lineTo(0,0);g.lineTo(6,-7);
      g.moveTo(0,-9);g.lineTo(0,8);
      if(k%3===0){g.moveTo(-6,-7);g.lineTo(0,-13);g.lineTo(6,-7);}
      if(k%3===1){g.moveTo(-6,3);g.lineTo(0,8);g.lineTo(6,3);}
      g.stroke();
      disc(g,0,10,1.4,gilt);g.restore();
    }
    for(const v of [16,height-18]) {
      stone(g,p,-26,v-9,52,10);
      g.fillStyle=gilt+'b6';g.fillRect(-25,v-3,50,1.4);
    }
    stone(g,p,-34,-9,68,16,4);
    stone(g,p,-31,height-18,62,18,-3);
    if(theme==='pine')ivy(g,x<0?-34:-15,-8,45,82);
    if(theme==='frost') {
      g.fillStyle=p.snow;g.fillRect(-32,-10,63,3);
      for(let i=0;i<12;i++){
        const a=52*random()-26;
        polygon(g,p.ice+'b7',a,-9,a+5,-9,a+2,5+random()*26);
      }
    }
    g.restore();
  }

  function gate(g,theme,p,x,base,scale,hero) {
    g.save();g.translate(x,base);g.scale(scale,scale);
    const pi=Math.PI, gilt=theme==='frost'?'#baf6fd':'#ffce74';
    for(const s of [-1,1]) {
      const h=hero||s<0?210:145+random()*65;
      pier(g,theme,p,s*167,-h,h);
    }
    g.translate(0,-216);
    for(let k=-8;k<=8;k++) {
      if(!hero && k>=-3)continue;
      g.save();g.rotate(k*pi/17);
      const size=k===0?59:37+random()*7;
      g.translate(0,-146-size);
      stone(g,p,-18,0,36,size,4);
      g.fillStyle=gilt+'8e';g.fillRect(-15,size-6,30,1.2);
      const y=size-18;
      polygon(g,p.hills[2],0,y-12,10,y,0,y+12,-10,y);
      polygon(g,gilt+'d6',0,y-9,8,y,0,y+9,-8,y);
      polygon(g,p.hills[1],0,y-7,6,y,0,y+7,-6,y);
      if(!k) {
        wash(g,0,y,36,38,'#26fcd9b2');
        polygon(g,'#d1ffed',0,y-8,5,y,0,y+8,-5,y);
      } else disc(g,0,y,2,gilt+'ba');
      g.restore();
    }
    if(hero) {
      arc(g,0,0,140,gilt,1,pi,2*pi);
      arc(g,0,0,133,gilt,.7,pi,2*pi);
      for(let i=-25;i<=25;i++) {
        g.save();g.rotate(i*pi/50);g.fillStyle=gilt;
        g.fillRect(-.8,-140,1.6,i%5?4:15);
        if(!(i%5))polygon(g,gilt,0,-130,3,-124,0,-117,-3,-124);
        g.restore();
      }
    }
    if(theme==='pine') {
      ivy(g,-183,-83,50,93);
      if(hero) {
        ivy(g,139,-92,43,78);ivy(g,-112,-159,42,50);ivy(g,47,-172,57,60);
      } else ivy(g,-130,-132,27,63);
    }
    g.restore();
  }

  function plinth(g,p,x,y,w) {
    const [high,mid,deep]=p.hills;
    g.fillStyle=gradient(g,y,25,mid,deep);g.fillRect(x,y,w,25);
    g.fillStyle=high;g.fillRect(x,y,w,2);
    for(let i=0;i<3;i++) {
      const top=y+7+i*8,left=x-7*i;
      g.fillStyle=deep;g.fillRect(left,top,w+i*14,8);
      g.fillStyle=mid;g.fillRect(left,top,w+i*14,1.5);
    }
    for(let i=0;i<w*.75;i++){
      const u=x-20+random()*(w+20),v=y+7+random()*26;
      g.fillStyle=random()<.5?high+'71':deep+'ad';
      g.fillRect(u,v,random()*32,.5+random());
    }
  }

  function ruins(g,theme,p,seed,title) {
    const torches=[];
    const torch=(x,y,s)=>{
      g.save();g.translate(x,y);g.scale(s,s);
      pier(g,theme,p,0,13,84);
      polygon(g,p.hills[2],-29,0,29,0,18,15,-18,15);
      g.fillStyle='#f0ba6e';g.fillRect(-30,-1,60,3);
      wash(g,0,-11,65,67,'#f78b3775');
      torches.push({x,y,s});
      g.restore();
    };
    if(title) {
      gate(g,theme,p,690,426,1,true);
      pier(g,theme,p,951,91,325);
      pier(g,theme,p,421,164,269);
      torch(586,345,.86);torch(907,300,.92);
      plinth(g,p,370,426,283);
      wash(g,690,172,166,120,'#ffda7b48');
      dial(g,690,172,51,'#b07e36c4');
      arc(g,690,172,38,'#fffcce',2);
      // Edge light crosses the court from the sun, behind the spirit.
      polygon(g,gradient(g,140,284,'#fff5bc60','#ffe59e00'),640,137,690,142,540,453,339,454);
      wash(g,531,432,206,58,p.hills[2]+'bf');
      return torches;
    }
    // Set back in the middle distance so the architecture doesn't read as
    // extra collision geometry. The landmarks drift with the nearer shore.
    const offset=(seed*89)%201;
    const later=seed>=24;
    gate(g,theme,p,271+offset,430,later?.81:.63,false);
    pier(g,theme,p,1127,196+offset*.4,236-offset*.4);
    pier(g,theme,p,1192,276,154);
    plinth(g,p,1090,429,146);
    if(later) {
      gate(g,theme,p,862-offset*.5,430,.45,false);
      torch(1037,362,.66);
      plinth(g,p,1009,426,55);
      plinth(g,p,862-offset*.5-104,429,208);
    }
    const half=later?174:143;
    const center=271+offset;
    plinth(g,p,center-half,429,half*2);
    torch(595,362,.69);
    plinth(g,p,567,427,56);
    g.save();g.globalCompositeOperation='source-atop';
    g.fillStyle=gradient(g,89,362,p.sky[1]+'83',p.hills[0]+'5e',p.hills[2]);
    g.fillRect(0,0,TILE,H);g.restore();
    return torches;
  }

  function flame(g,x,y,s,t) {
    g.save();g.translate(x,y); g.scale(s,s);
    g.globalAlpha=.76+.13*Math.cos(7*t);
    const bend=3*Math.sin(t*10);
    for(let k=0;k<2;k++){
      g.beginPath();g.moveTo(-17,0);
      g.quadraticCurveTo(-23,-11,-10,-25);
      g.quadraticCurveTo(-11,-16,-6,-16);
      g.quadraticCurveTo(5,-26,bend-3,-44+4*Math.cos(11*t));
      g.quadraticCurveTo(14+bend,-29,10,-15);
      g.lineTo(15,-21);g.quadraticCurveTo(23,-6,14,0);
      g.fillStyle=k?'#fff9b7':'#ff952f';g.fill();g.scale(.63,.62);
    }
    g.restore();
  }

  function build(theme,seed,title) {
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
    const relief=surface(title?W:TILE,H);
    const torches=ruins(relief,theme,p,seed,title);
    const flecks=Array.from({length:68},()=>[random(),random(),random(),random()*6.28]);
    return {theme, seed, p, title, sky:skyLayer.canvas, bank, front, flecks, relief:relief.canvas, torches};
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

  function draw(g,theme='pine',camX=0,time=0,seed=0,title=false) {
    if (!palettes[theme]) theme='pine';
    if(!cache || cache.theme!==theme || cache.seed!==seed || cache.title!==title) cache=build(theme,seed,title);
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
    g.globalAlpha=1; scroll(g,bank,camX,.108);
    if(title) {
      scroll(g,front,camX,.32);
      g.drawImage(cache.relief,0,0);
    } else scroll(g,cache.relief,camX,.21);
    for(const {x,y,s} of cache.torches) {
      const px=title?x:((x-Math.round(camX*.21)+50)%TILE+TILE)%TILE-50;
      if(px<W+46)flame(g,px,y,s,time+x);
    }
    if(!title)scroll(g,front,camX,.32);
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
