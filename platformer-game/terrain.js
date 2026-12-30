// The painted cliffs stay fixed. Platforms that can change state are drawn separately.
window.LumenTerrain = (() => {
  const T = 40;
  const biomes = {
    pine:  { stone: ['#0d2029', '#18353e', '#24414a', '#325059', '#4e6d68'], lip: ['#294538', '#64804b', '#b4c971', '#fff3ae'] },
    mesa:  { stone: ['#2a2030', '#462c3a', '#663942', '#8e5043', '#b47553'], lip: ['#813f32', '#c76b37', '#eda85c', '#ffe4a4'] },
    frost: { stone: ['#101b38', '#182d51', '#234569', '#36688d', '#5596b5'], lip: ['#2a6688', '#78c6db', '#c5ebf6', '#f8ffff'] },
    ember: { stone: ['#150f22', '#271c33', '#372339', '#4c2e43', '#77414a'], lip: ['#702332', '#cd442a', '#ff8644', '#ffe595'] },
  };
  let cache;

  function random(seed) {
    return () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  function surface(w, h) {
    const image = document.createElement('canvas');
    image.width = w; image.height = h;
    return image.getContext('2d');
  }

  function shape(c, color, ...xy) {
    c.beginPath();
    c.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.fillStyle = color; c.fill();
  }

  function line(c, color, thickness, ...xy) {
    c.beginPath();
    c.moveTo(xy[0], xy[1]);
    for (let i = 2; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.lineWidth = thickness; c.strokeStyle = color; c.stroke();
  }

  function wash(c, x, y, width, height, top, bottom) {
    const gradient = c.createLinearGradient(0, y, 0, y + height);
    gradient.addColorStop(0, top); gradient.addColorStop(1, bottom);
    c.fillStyle = gradient; c.fillRect(x, y, width, height);
  }

  // Irregular courses of angled rock, overlaid with sunlit facets and split seams.
  function rock(c, w, h, theme, r) {
    const { stone, lip } = biomes[theme];
    const basalt = theme === 'ember';
    const step = theme === 'mesa' ? 15 : basalt ? 39 : 26;
    c.fillStyle = stone[0]; c.fillRect(-4, 0, w + 8, h + 3);
    for (let row = -step; row < h + 4; row += step) {
      for (let x = -r() * 48 - 4; x < w + 4;) {
        const width = (24 + r() * 55) * (basalt ? 0.55 : 1);
        const y = row + r() * 8, right = x + width, foot = y + step * (0.8 + r() * 0.7);
        const knee = x + width * (0.25 + r() * 0.5);
        const dy = 2 + r() * 6;
        const shade = 1 + Math.floor(r() * 2.4);
        shape(c, stone[shade], x, y + 5, knee, y + dy, right - 3, y, right + 1, foot - 4, knee, foot + 3, x - 4, foot);
        shape(c, stone[0] + 'aa', x, y + 5, knee, y + dy, knee - 7, y + dy + 5, x + 3, foot, x - 4, foot);
        shape(c, stone[4] + '92', right - 3, y, knee, y + dy, right - 10, y + dy + 1, right, foot - 3);
        line(c, stone[4] + 'b8', 0.9, x + 8, y + 5, knee, y + dy, right - 4, y);
        if (r() < 0.52) {
          const seam = basalt && r() < 0.35 ? lip[1] : stone[0];
          line(c, seam, 1.2, knee, y + dy, knee - 4, y + 10, knee + 2, y + 13, knee - 3, foot);
        }
        for (let k = 0; k < 6; k++) {
          const xx = x + r() * width, yy = y + 7 + r() * step;
          shape(c, r() < 0.6 ? '#050a182e' : '#fff3cc1d', xx, yy, xx + r() * 8, yy - 2, xx + 2, yy + r() * 2);
        }
        x += width + 0.8;
      }
    }
  }

  function verge(c, x, y, w, theme, r) {
    const { stone, lip } = biomes[theme];
    wash(c, x, y, w, 18, '#060e18ec', '#060e1800');
    for (let i = 0; i < 3; i++) {
      const edge = [x, y, x + w, y];
      for (let px = w; px > 0; px -= 2 + r() * 6) {
        edge.push(x + px, y + (3 - i) * (2 + r() * 2.5));
      }
      shape(c, lip[i], ...edge, x, y + 3);
    }
    line(c, lip[3], 1.8, x, y, x + w, y);
    for (let px = x + 4; px < x + w - 3; px += 3 + r() * 7) {
      const size = 2 + r() * 4;
      if (theme === 'frost') {
        // Wind-packed snow and tapered icicles.
        shape(c, lip[3], px - 5, y + 1, px + 1, y - size * 0.55, px + 8, y + 1);
        const end = y + 5 + r() * 17;
        shape(c, '#7dc6ecbf', px - 2, y + 4, px + 3, y + 4, px, end);
        line(c, '#dcfbffce', 0.9, px + 2, y + 4, px, end - 2);
      } else if (theme === 'ember' || r() < 0.25) {
        const py = y + 1.5 - size;
        shape(c, stone[1], px - size, y + 2, px - 2, py + 1, px + 2, py, px + size, y + 1);
        shape(c, stone[4], px - 2, py + 1, px + 2, py, px + size, y + 1, px + 1, y);
        line(c, lip[3] + 'aa', 0.8, px - 1, py + 1, px + 2, py);
      } else {
        const tall = r() < 0.15;
        const height = tall ? 12 + r() * 7 : size * 1.6;
        for (let blade = -3; blade <= 3; blade++) {
          const tip = px + blade * 2 + r() * 3;
          const top = y - height * (0.3 + r() * 0.7);
          shape(c, lip[blade < 0 ? 1 : 2], px + blade - 1, y + 2, tip, top, px + blade + 1.5, y + 1);
          if (tall && blade % 2) {
            c.fillStyle = theme === 'pine' && r() < 0.4 ? '#ffb479' : lip[3];
            c.beginPath(); c.ellipse(tip, top, 1.4, 2.2, blade * 0.3, 0, 7); c.fill();
          }
        }
      }
    }
    if (theme === 'pine') {
      for (let px = x + 8; px < x + w - 3; px += 23 + r() * 62) {
        const drop = y + 9 + r() * 27;
        line(c, '#183830', 1.6, px, y + 4, px, drop);
        for (let py = y + 5, side = 1; py < drop; py += 4, side *= -1) {
          shape(c, side === 1 ? '#567648' : '#36583e', px, py, px + side * 5, py + 1, px + side * 3, py + 6, px, py + 3);
        }
      }
    }
  }

  // Fragments of the same sun motif appear beneath the moss. In the
  // guardian's court the frieze is intact and runs the length of the floor.
  function frieze(c,x,y,w,theme,intact) {
    const {stone,lip}=biomes[theme];
    const gold=theme==='frost'?'#a9dee1':'#e9ad58';
    c.save();c.translate(x,y);c.globalAlpha=intact?.97:.63;
    shape(c,stone[0],0,0,w,0,w-4,29,8,29);
    wash(c,4,2,w-8,23,stone[3],stone[1]);
    line(c,stone[4],1.5,0,0,w,0);
    line(c,gold+'99',1,6,24,w-6,24);
    for(let u=20;u<w;u+=40) {
      const color=intact?gold:stone[4];
      line(c,stone[0],2,u-20,2,u-20,22);
      line(c,color,1.2,u-18,11,u-10,11,u,2,u+10,11,u+18,11);
      line(c,color,1.2,u-18,15,u-10,15,u,23,u+10,15,u+18,15);
      shape(c,stone[0],u-7,13,u,6,u+7,13,u,20);
      if(intact&&((u-20)/40)%3===1) {
        c.strokeStyle=gold; c.lineWidth=1.5;c.beginPath();c.arc(u,13,6.5,0,7);c.stroke();
        c.fillStyle=lip[3];c.beginPath();c.arc(u,13,3.5,0,7);c.fill();
      } else {
        shape(c,color,u-4,13,u,9,u+4,13,u,17);
      }
    }
    if(!intact) {
      shape(c,stone[0],w-21,0,w-15,0,w-20,9,w-17,15,w-28,26,w-20,14,w-24,11);
      shape(c,stone[2],0,2,19,25,11,29,4,29);
    }
    c.restore();
  }

  // Surface masks follow contiguous spans so strata and moss cross tile boundaries.
  function paintCliff(level, theme, left, right, top, bottom) {
    const w = (right - left) * T, h = (bottom - top) * T;
    const c = surface(w + 16, h + 32), grid = level.grid;
    const r = random(left * 7703 + top * 107 + level.w);
    const solid = (x, y) => grid[y]?.[x] === 1;
    c.translate(8, 24);
    c.save(); c.beginPath();
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
      if (solid(x, y)) c.rect((x - left) * T, (y - top) * T, T, T);
    }
    c.clip();
    rock(c, w, h, theme, r);
    const rim = biomes[theme].stone[4];
    for (let y = top; y < bottom; y++) for (let x = left; x < right; x++) {
      if (!solid(x, y)) continue;
      const px = (x - left) * T, py = (y - top) * T;
      if (!solid(x + 1, y)) {
        shape(c, rim + '88', px + T, py, px + T - 7, py + 6, px + T - 3, py + 26, px + T - 8, py + T, px + T, py + T);
        line(c, rim, 2, px + T - 1, py, px + T - 1, py + T);
      }
      if (!solid(x - 1, y)) shape(c, '#070e2066', px, py, px + 9, py + 2, px + 5, py + T, px, py + T);
      if (!solid(x, y + 1)) wash(c, px, py - 15, T, 55, '#070c1600', '#070c16b0');
    }
    c.restore();
    if(bottom===level.grid.length) {
      const floor=bottom-2, court=level.boss ? level.boss.left/T : right;
      const decor=random(left*211+level.w);
      const band=(x,n,intact)=>frieze(c,(x-left)*T,(floor-top)*T+17,n*T,theme,intact);
      for(let x=left+1;x+2<Math.min(right,court);x+=5+Math.floor(decor()*4)) {
        const length=Math.min(2+Math.floor(decor()*3),right-x,court-x);
        if(length<2)continue;
        let clear=true;
        for(let i=x;i<x+length;i++){
          if(!solid(i,floor)||!solid(i,floor+1)||solid(i,floor-1))clear=false;
        }
        if(clear)band(x,length,false);
      }
      if(court>=left&&court<right)band(court,right-court,true);
    }
    for (let y = top; y < bottom; y++) {
      for (let x = left; x < right;) {
        if (!solid(x, y) || solid(x, y - 1)) { x++; continue; }
        const a = x++;
        while (x < right && solid(x, y) && !solid(x, y - 1)) x++;
        verge(c, (a - left) * T, (y - top) * T, (x - a) * T, theme, r);
      }
    }
    return c.canvas;
  }

  function platform(type, variant) {
    const c = surface(T, T), r = random(variant * 31 + type);
    if (type === 2 || type === 4) {
      const fragile = type === 4;
      c.fillStyle = '#211c28'; c.fillRect(0, 2, T, 11);
      wash(c, 1, 0, T - 2, 11, fragile ? '#ff9580' : '#eec98a', fragile ? '#802835' : '#75432f');
      c.fillStyle = fragile ? '#ffd4af' : '#fff1b7'; c.fillRect(1, 0, 38, 2);
      for (let i = 0; i < 5; i++) {
        const x = r() * 26, y = 3 + 8 * r();
        line(c, '#43202870', 0.9, x, y, x + 8 + r() * 6, y - 1);
      }
      if (fragile) {
        line(c, '#3f1b2e', 2.7, 19, 0, 22, 4, 17, 7, 20, 13);
        shape(c, '#ff846b', 12, 13, 28, 13, 20, 18);
      } else {
        shape(c,'#674332',13,6,20,1,27,6,20,11);
        line(c,'#f7d5a0',1,13,6,20,1,27,6,20,11,13,6);
        shape(c,'#ffce7b',17,6,20,4,23,6,20,8);
        line(c, '#3a2b29', 3.5, 0, 15, 19, 16, 40, 15);
        line(c, '#c59c65', 1.1, 0, 14, 19, 15, 40, 14);
        for (const x of [4, 7, 33, 36]) {
          line(c, '#382a2a', 2.8, x, 1, x - 1, 17);
          line(c, '#d3b485', 1.4, x, 1, x - 1, 16);
        }
      }
    } else if (type === 3) {
      c.fillStyle = '#362128'; c.fillRect(0, 0, 40, 40);
      wash(c, 2, 2, 36, 35, '#e99745', '#82402c');
      line(c, '#ffda93', 2, 2, 36, 2, 2, 38, 2);
      shape(c, '#5c3329', 2, 37, 37, 30, 37, 37);
      line(c, '#441d23', 2, 8, 0, 16, 11, 11, 22, 19, 28, 15, 40);
      line(c, '#441d23', 1.6, 39, 9, 28, 16, 24, 28, 19, 28);
      line(c, '#fff1b3', 3, 12, 15, 20, 23, 28, 15);
    } else {
      const color = type === 5 ? '#fa8dd4' : '#74dfff';
      wash(c, 1, 0, 38, 39, color, '#232348');
      shape(c, '#13234988', 1, 38, 1, 1, 20, 20, 38, 1, 38, 38);
      line(c, '#fffeec', 2, 1, 1, 39, 1);
      c.strokeStyle = color; c.lineWidth = 1.7; c.strokeRect(1, 1, 38, 38);
      shape(c, color, 20, 12, 26, 20, 20, 28, 14, 20);
    }
    return c.canvas;
  }

  function prepare(level, theme) {
    const cliffs = [], tiles = {};
    const grid = level.grid;
    for (let x = 0; x < level.w;) {
      if (!grid.some(row => row[x] === 1)) { x++; continue; }
      const left = x;
      let top = grid.length, bottom = 0;
      while (x < level.w && grid.some(row => row[x] === 1)) {
        for (let y = 0; y < grid.length; y++) if (grid[y][x] === 1) {
          top = Math.min(top, y); bottom = Math.max(bottom, y + 1);
        }
        x++;
      }
      cliffs.push({ left, right: x, top, bottom });
    }
    for (let t = 2; t <= 6; t++) tiles[t] = Array.from({ length: t === 2 || t === 4 ? 4 : 1 }, (_, i) => platform(t, i));
    return { level, theme, cliffs, tiles };
  }

  function draw(ctx, theme, level, camX, time, blinkA) {
    if (!Object.hasOwn(biomes, theme)) theme = 'pine';
    if (cache?.level !== level || cache.theme !== theme) cache = prepare(level, theme);
    const first = Math.max(0, Math.floor(camX / T) - 1);
    const end = Math.min(level.w, Math.ceil((camX + 960) / T) + 1);
    for (const cliff of cache.cliffs) {
      const { left, right, top, bottom } = cliff;
      if (right < first || left > end) continue;
      cliff.image ??= paintCliff(level, theme, left, right, top, bottom);
      ctx.drawImage(cliff.image, left * T - 8, top * T - 24);
    }
    for (let y = 0; y < level.grid.length; y++) for (let x = first; x < end; x++) {
      const t = level.grid[y][x];
      if (t < 2) continue;
      const px = x * T, py = y * T;
      const tiles = cache.tiles[t], tile = tiles[(x + y) % tiles.length];
      if (t === 4) {
        const falling = level.crumbles[x + ',' + y];
        const wobble = falling ? (1 - falling.t / 0.45) * 3 : 0;
        ctx.drawImage(tile, px + Math.sin(time * 76) * wobble, py + wobble);
      } else if (t === 5 || t === 6) {
        ctx.save();
        if ((t === 5) === blinkA) {
          if (time % 2.5 > 2) ctx.globalAlpha *= 0.65 + 0.35 * Math.cos(time * 31);
          ctx.drawImage(tile, px, py);
        } else {
          ctx.setLineDash([5, 4]); ctx.lineWidth = 1.8;
          ctx.strokeStyle = t === 5 ? '#fa8dd4' : '#74dfff';
          ctx.strokeRect(px + 2, py + 2, 36, 36);
        }
        ctx.restore();
      } else ctx.drawImage(tile, px, py);
    }
  }
  return { draw };
})();
