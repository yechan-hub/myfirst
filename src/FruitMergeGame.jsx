import React, { useEffect, useRef, useState } from 'react'

const FRUITS = [
  { e: '🍒', r: 15, c: '#ff3b5c' },
  { e: '🍓', r: 21, c: '#ff5470' },
  { e: '🍇', r: 28, c: '#a855f7' },
  { e: '🍊', r: 34, c: '#ff9a3c' },
  { e: '🍎', r: 42, c: '#ef4444' },
  { e: '🍐', r: 50, c: '#a3e635' },
  { e: '🍑', r: 58, c: '#fda4af' },
  { e: '🍍', r: 67, c: '#facc15' },
  { e: '🥥', r: 77, c: '#a16207' },
  { e: '🍈', r: 88, c: '#86efac' },
  { e: '🍉', r: 100, c: '#22c55e' },
]
const W = 420, H = 640, LINE = 110, G = 1400

export default function FruitMergeGame() {
  const cvRef = useRef(null)
  const st = useRef(null)
  const [score, setScore] = useState(0)
  const [next, setNext] = useState(0)
  const [over, setOver] = useState(false)
  const [best, setBest] = useState(+localStorage.fruitBest || 0)
  const [seed, setSeed] = useState(0)

  useEffect(() => {
    const ctx = cvRef.current.getContext('2d')
    const s = { fruits: [], parts: [], x: W / 2, cur: rand(), nxt: rand(), cool: 0, score: 0, dead: false, danger: 0, id: 0 }
    st.current = s
    setScore(0); setOver(false); setNext(s.nxt)
    function rand() { return Math.floor(Math.random() * 5) }

    let last = performance.now(), raf
    const loop = (now) => {
      const dt = Math.min((now - last) / 1000, 1 / 30); last = now
      if (!s.dead) for (let i = 0; i < 4; i++) step(dt / 4)
      draw(); raf = requestAnimationFrame(loop)
    }
    function step(dt) {
      s.cool -= dt
      const F = s.fruits
      for (const f of F) {
        f.vy += G * dt; f.x += f.vx * dt; f.y += f.vy * dt
        f.vx *= 0.995; f.age += dt
        const r = FRUITS[f.t].r
        if (f.x < r) { f.x = r; f.vx *= -0.3 }
        if (f.x > W - r) { f.x = W - r; f.vx *= -0.3 }
        if (f.y > H - 14 - r) { f.y = H - 14 - r; f.vy *= -0.2; f.vx *= 0.9 }
      }
      for (let i = 0; i < F.length; i++) for (let j = i + 1; j < F.length; j++) {
        const a = F[i], b = F[j]
        if (a.gone || b.gone) continue
        const ra = FRUITS[a.t].r, rb = FRUITS[b.t].r
        const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.01, ov = ra + rb - d
        if (ov <= 0) continue
        if (a.t === b.t && a.t < FRUITS.length - 1) {
          a.gone = b.gone = true
          const t = a.t + 1, nx = (a.x + b.x) / 2, ny = (a.y + b.y) / 2
          F.push({ id: s.id++, t, x: nx, y: ny, vx: 0, vy: -100, age: 1, pop: 1 })
          s.score += (t + 1) * (t + 2) / 2 * 2; setScore(s.score)
          for (let k = 0; k < 18; k++) { const an = Math.random() * 6.28, sp = 100 + Math.random() * 250; s.parts.push({ x: nx, y: ny, vx: Math.cos(an) * sp, vy: Math.sin(an) * sp, l: 0.6, c: FRUITS[t].c }) }
          continue
        }
        const nx = dx / d, ny = dy / d, ma = ra * ra, mb = rb * rb, tot = ma + mb
        a.x -= nx * ov * mb / tot; a.y -= ny * ov * mb / tot
        b.x += nx * ov * ma / tot; b.y += ny * ov * ma / tot
        const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny
        if (rv < 0) { const imp = -1.2 * rv / tot; a.vx -= imp * mb * nx; a.vy -= imp * mb * ny; b.vx += imp * ma * nx; b.vy += imp * ma * ny }
      }
      s.fruits = F.filter(f => !f.gone)
      for (const p of s.parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 600 * dt; p.l -= dt }
      s.parts = s.parts.filter(p => p.l > 0)
      const danger = s.fruits.some(f => f.age > 1.5 && f.y - FRUITS[f.t].r < LINE)
      s.danger = danger ? s.danger + dt : 0
      if (s.danger > 2.5) {
        s.dead = true; setOver(true)
        const b = Math.max(s.score, +localStorage.fruitBest || 0); localStorage.fruitBest = b; setBest(b)
      }
    }
    function fruit(t, x, y, scale = 1, id = 0) {
      const { r, c } = FRUITS[t], R = r * scale
      const rnd = (k) => { const v = Math.sin(k * 127.1 + t * 311.7) * 43758.5; return v - Math.floor(v) }
      // base
      const g = ctx.createRadialGradient(x - R * 0.35, y - R * 0.4, R * 0.1, x, y, R)
      g.addColorStop(0, '#ffffffcc'); g.addColorStop(0.3, c); g.addColorStop(1, shade(c, -0.35))
      ctx.shadowColor = c; ctx.shadowBlur = 16
      const path = () => { ctx.beginPath(); shapePath(t, x, y, R) }
      ctx.fillStyle = g; path(); ctx.fill(); ctx.shadowBlur = 0
      // texture (clipped)
      ctx.save(); path(); ctx.clip()
      ctx.lineCap = 'round'
      if (t === 1 || t === 5 || t === 3) { // seeds / speckles / dimples
        const n = t === 1 ? 22 : 30
        ctx.fillStyle = t === 1 ? '#fde68a' : t === 5 ? '#65a30d88' : '#c2410c55'
        for (let i = 0; i < n; i++) { const a = rnd(i) * 6.28, d = Math.sqrt(rnd(i + 50)) * R; ctx.beginPath(); ctx.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, R * (t === 1 ? 0.05 : 0.035), R * (t === 1 ? 0.08 : 0.035), a, 0, 7); ctx.fill() }
      } else if (t === 2) { // grape bubbles
        ctx.strokeStyle = '#ffffff40'; ctx.lineWidth = 2
        for (let i = 0; i < 7; i++) { const a = i / 7 * 6.28; ctx.beginPath(); ctx.arc(x + Math.cos(a) * R * 0.6, y + Math.sin(a) * R * 0.6, R * 0.35, 0, 7); ctx.stroke() }
      } else if (t === 4 || t === 0) { // streaks
        ctx.strokeStyle = '#ffffff22'; ctx.lineWidth = R * 0.08
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x + i * R * 0.3, y - R); ctx.quadraticCurveTo(x + i * R * 0.45, y, x + i * R * 0.3, y + R); ctx.stroke() }
      } else if (t === 6) { // peach crease
        ctx.strokeStyle = '#e1135044'; ctx.lineWidth = R * 0.07
        ctx.beginPath(); ctx.moveTo(x + R * 0.2, y - R); ctx.quadraticCurveTo(x + R * 0.55, y, x + R * 0.1, y + R); ctx.stroke()
      } else if (t === 7) { // pineapple diamonds
        ctx.strokeStyle = '#92400e88'; ctx.lineWidth = 2
        for (let i = -6; i <= 6; i++) { ctx.beginPath(); ctx.moveTo(x + i * R * 0.3 - R, y - R); ctx.lineTo(x + i * R * 0.3 + R, y + R); ctx.moveTo(x + i * R * 0.3 + R, y - R); ctx.lineTo(x + i * R * 0.3 - R, y + R); ctx.stroke() }
      } else if (t === 8) { // coconut fibers
        ctx.strokeStyle = '#3f1d0b66'; ctx.lineWidth = 1.5
        for (let i = 0; i < 40; i++) { const a = rnd(i) * 6.28, d = rnd(i + 9) * R, l = R * 0.25; const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d, b = rnd(i + 3) * 6.28; ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + Math.cos(b) * l, py + Math.sin(b) * l); ctx.stroke() }
      } else if (t === 9) { // melon net
        ctx.strokeStyle = '#f0fdf4aa'; ctx.lineWidth = 1.5
        for (let i = 0; i < 26; i++) { const a = rnd(i) * 6.28, d = rnd(i + 7) * R; ctx.beginPath(); ctx.arc(x + Math.cos(a) * d, y + Math.sin(a) * d, R * (0.15 + rnd(i + 2) * 0.15), rnd(i + 4) * 6, rnd(i + 4) * 6 + 2.5); ctx.stroke() }
      } else if (t === 10) { // watermelon stripes
        ctx.strokeStyle = '#14532d'; ctx.lineWidth = R * 0.13
        for (let i = -3; i <= 3; i++) { ctx.beginPath(); ctx.moveTo(x + i * R * 0.32, y - R); for (let k = -R; k <= R; k += R / 6) ctx.lineTo(x + i * R * 0.32 * (1 - (k / R) ** 2 * 0.3) + Math.sin(k * 0.3) * R * 0.05, y + k); ctx.stroke() }
      }
      // gloss
      ctx.fillStyle = '#ffffff55'; ctx.beginPath(); ctx.ellipse(x - R * 0.4, y - R * 0.5, R * 0.25, R * 0.13, -0.6, 0, 7); ctx.fill()
      ctx.restore()
      // leaf / stem / accessory
      ctx.lineCap = 'round'
      if (t === 0) { // cherry: long twin stem
        ctx.strokeStyle = '#166534'; ctx.lineWidth = 2.5
        ctx.beginPath(); ctx.moveTo(x, y - R * 0.9); ctx.quadraticCurveTo(x + R * 0.2, y - R * 1.8, x + R * 0.9, y - R * 2); ctx.stroke()
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.ellipse(x + R * 0.9, y - R * 2, R * 0.4, R * 0.18, -0.4, 0, 7); ctx.fill()
      } else if (t === 1) { // strawberry crown
        ctx.fillStyle = '#16a34a'
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.ellipse(x + i * R * 0.22, y - R * 0.85, R * 0.12, R * 0.3, i * 0.45, 0, 7); ctx.fill() }
      } else if (t === 7) { // pineapple spiky crown
        ctx.fillStyle = '#15803d'
        for (let i = -3; i <= 3; i++) { const a = i * 0.28; ctx.beginPath(); ctx.moveTo(x + i * R * 0.12 - R * 0.1, y - R * 0.85); ctx.lineTo(x + Math.sin(a) * R * 0.9, y - R * 0.85 - Math.cos(a) * R * (0.9 - Math.abs(i) * 0.1)); ctx.lineTo(x + i * R * 0.12 + R * 0.1, y - R * 0.85); ctx.fill() }
      } else if (t === 10) { // watermelon crown
        ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#a16207'; ctx.lineWidth = 2
        const cy = y - R * 0.88, cw = R * 0.45
        ctx.beginPath(); ctx.moveTo(x - cw, cy); ctx.lineTo(x - cw, cy - R * 0.3); ctx.lineTo(x - cw / 2, cy - R * 0.15); ctx.lineTo(x, cy - R * 0.38); ctx.lineTo(x + cw / 2, cy - R * 0.15); ctx.lineTo(x + cw, cy - R * 0.3); ctx.lineTo(x + cw, cy); ctx.closePath(); ctx.fill(); ctx.stroke()
        ctx.fillStyle = '#ef4444'; ctx.beginPath(); ctx.arc(x, cy - R * 0.12, R * 0.06, 0, 7); ctx.fill()
      } else if (t === 8) { // coconut tuft
        ctx.strokeStyle = '#3f1d0b'; ctx.lineWidth = 2
        for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(x, y - R * 0.95); ctx.lineTo(x + i * R * 0.12, y - R * 1.15); ctx.stroke() }
      } else if (t !== 2) {
        const top = t === 5 ? y - R * 1.0 : y - R * 0.9
        ctx.strokeStyle = '#78350f'; ctx.lineWidth = Math.max(2, R * 0.07)
        ctx.beginPath(); ctx.moveTo(x, top); ctx.lineTo(x + R * 0.05, top - R * 0.25); ctx.stroke()
        ctx.fillStyle = '#4ade80'
        ctx.beginPath(); ctx.ellipse(x + R * 0.22, top - R * 0.15, R * 0.2, R * 0.09, -0.5, 0, 7); ctx.fill()
      } else { ctx.strokeStyle = '#166534'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(x, y - R * 0.8); ctx.lineTo(x, y - R * 1.1); ctx.stroke() }
      drawFace(t, x, y, R, id)
    }
    function shapePath(t, x, y, R) {
      if (t === 1) { // strawberry: rounded heart-triangle
        ctx.moveTo(x, y + R); ctx.bezierCurveTo(x - R * 1.3, y + R * 0.1, x - R * 1.1, y - R * 1.05, x, y - R * 0.85)
        ctx.bezierCurveTo(x + R * 1.1, y - R * 1.05, x + R * 1.3, y + R * 0.1, x, y + R)
      } else if (t === 2) { // grape cluster
        for (const [ox, oy] of [[0, -0.55], [-0.5, -0.3], [0.5, -0.3], [0, 0], [-0.45, 0.3], [0.45, 0.3], [0, 0.6]]) { ctx.moveTo(x + ox * R + R * 0.45, y + oy * R); ctx.arc(x + ox * R, y + oy * R, R * 0.45, 0, 7) }
      } else if (t === 5) { // pear
        ctx.arc(x, y + R * 0.2, R * 0.8, 0, 7); ctx.moveTo(x + R * 0.5, y - R * 0.5); ctx.arc(x, y - R * 0.5, R * 0.5, 0, 7)
      } else if (t === 6) { // peach: heart-ish bottom point
        ctx.moveTo(x, y + R); ctx.bezierCurveTo(x - R * 1.4, y + R * 0.2, x - R * 0.9, y - R * 1.15, x, y - R * 0.75)
        ctx.bezierCurveTo(x + R * 0.9, y - R * 1.15, x + R * 1.4, y + R * 0.2, x, y + R)
      } else if (t === 7) { ctx.ellipse(x, y + R * 0.05, R * 0.82, R * 0.95, 0, 0, 7) } // pineapple oval
      else if (t === 10) { ctx.ellipse(x, y, R, R * 0.92, 0, 0, 7) }
      else ctx.arc(x, y, R, 0, 7)
    }
    function drawFace(t, x, y, R, id) {
      const ink = '#1f1235', lw = Math.max(1.5, R * 0.05)
      const blink = Math.sin(performance.now() / 600 + id * 1.7) > 0.97
      const ex = R * 0.3, ey = y - R * 0.02, es = Math.max(2.2, R * 0.11)
      ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = lw; ctx.lineCap = 'round'
      const dotEyes = (big = 1) => { for (const s of [-1, 1]) { if (blink) { ctx.beginPath(); ctx.arc(x + s * ex, ey, es, 0.2, Math.PI - 0.2); ctx.stroke(); continue } ctx.fillStyle = ink; ctx.beginPath(); ctx.arc(x + s * ex, ey, es * big, 0, 7); ctx.fill(); ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x + s * ex - es * 0.3 * big, ey - es * 0.35 * big, es * 0.4 * big, 0, 7); ctx.fill(); if (big > 1.3) { ctx.beginPath(); ctx.arc(x + s * ex + es * 0.35, ey + es * 0.4, es * 0.2, 0, 7); ctx.fill() } } ctx.fillStyle = ink }
      const happyEyes = () => { for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(x + s * ex, ey + es * 0.5, es, Math.PI + 0.3, -0.3); ctx.stroke() } }
      const blush = (col = '#ff7aa866') => { ctx.fillStyle = col; for (const s of [-1, 1]) { ctx.beginPath(); ctx.ellipse(x + s * R * 0.52, y + R * 0.2, R * 0.14, R * 0.08, 0, 0, 7); ctx.fill() } ctx.fillStyle = ink }
      const smile = (w = 0.12) => { ctx.beginPath(); ctx.arc(x, y + R * 0.12, R * w, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke() }
      switch (t) {
        case 0: happyEyes(); blush(); smile(); break // cherry ^^
        case 1: { // strawberry wink
          ctx.beginPath(); ctx.arc(x - ex, ey, es, 0, 7); ctx.fill()
          ctx.beginPath(); ctx.moveTo(x + ex - es, ey - es * 0.6); ctx.lineTo(x + ex + es, ey); ctx.lineTo(x + ex - es, ey + es * 0.6); ctx.stroke()
          blush(); ctx.fillStyle = '#e11d48'; ctx.beginPath(); ctx.arc(x, y + R * 0.18, R * 0.1, 0, Math.PI); ctx.fill(); break }
        case 2: { // grape sleepy
          for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * ex - es, ey); ctx.lineTo(x + s * ex + es, ey); ctx.stroke() }
          blush('#f0abfc88'); ctx.beginPath(); ctx.arc(x, y + R * 0.2, R * 0.06, 0, 7); ctx.stroke()
          ctx.font = `bold ${R * 0.35}px Outfit`; ctx.fillText('z', x + R * 0.7, y - R * 0.6); break }
        case 3: dotEyes(1.6); blush(); smile(0.15); break // orange sparkly
        case 4: { // apple tongue out
          dotEyes(); blush()
          ctx.beginPath(); ctx.arc(x, y + R * 0.12, R * 0.16, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke()
          ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.ellipse(x + R * 0.04, y + R * 0.3, R * 0.07, R * 0.09, 0, 0, 7); ctx.fill(); break }
        case 5: dotEyes(); blush(); ctx.beginPath(); ctx.ellipse(x, y + R * 0.25, R * 0.07, R * 0.1, 0, 0, 7); ctx.stroke(); break // pear surprised
        case 6: { // peach kissy
          happyEyes(); blush('#fb718599')
          ctx.beginPath(); ctx.arc(x, y + R * 0.15, R * 0.06, -Math.PI / 2, Math.PI / 2); ctx.arc(x, y + R * 0.27, R * 0.06, -Math.PI / 2, Math.PI / 2); ctx.stroke()
          ctx.font = `${R * 0.3}px serif`; ctx.fillText('💋', x + R * 0.55, y - R * 0.35); break }
        case 7: { // pineapple sunglasses
          ctx.fillStyle = '#111'
          for (const s of [-1, 1]) { ctx.beginPath(); ctx.roundRect(x + s * ex - es * 1.6, ey - es * 1.1, es * 3.2, es * 2, es * 0.6); ctx.fill() }
          ctx.beginPath(); ctx.moveTo(x - ex + es * 1.6, ey - es * 0.5); ctx.lineTo(x + ex - es * 1.6, ey - es * 0.5); ctx.stroke()
          ctx.fillStyle = '#ffffff88'; ctx.fillRect(x - ex - es, ey - es * 0.7, es * 0.8, es * 0.4); ctx.fillRect(x + ex - es, ey - es * 0.7, es * 0.8, es * 0.4)
          ctx.beginPath(); ctx.moveTo(x - R * 0.12, y + R * 0.25); ctx.quadraticCurveTo(x + R * 0.05, y + R * 0.33, x + R * 0.18, y + R * 0.18); ctx.stroke(); break }
        case 8: { // coconut grumpy-cute
          for (const s of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * (ex + es), ey - es * 1.6); ctx.lineTo(x + s * (ex - es), ey - es * 1.0); ctx.stroke() }
          dotEyes(); blush('#fda4af55')
          ctx.beginPath(); ctx.moveTo(x - R * 0.1, y + R * 0.25); ctx.lineTo(x + R * 0.1, y + R * 0.25); ctx.stroke(); break }
        case 9: { // melon cat :3
          dotEyes(); blush()
          ctx.beginPath(); ctx.arc(x - R * 0.06, y + R * 0.15, R * 0.06, 0, Math.PI); ctx.arc(x + R * 0.06, y + R * 0.15, R * 0.06, 0, Math.PI); ctx.stroke()
          for (const s of [-1, 1]) for (const k of [-1, 1]) { ctx.beginPath(); ctx.moveTo(x + s * R * 0.45, y + R * 0.1 + k * R * 0.04); ctx.lineTo(x + s * R * 0.8, y + R * 0.1 + k * R * 0.1); ctx.stroke() }
          break }
        case 10: { // watermelon king big grin
          dotEyes(1.4); blush()
          ctx.fillStyle = '#7f1d1d'; ctx.beginPath(); ctx.arc(x, y + R * 0.1, R * 0.22, 0, Math.PI); ctx.closePath(); ctx.fill()
          ctx.fillStyle = '#fff'; ctx.fillRect(x - R * 0.15, y + R * 0.1, R * 0.3, R * 0.06)
          ctx.fillStyle = '#fb7185'; ctx.beginPath(); ctx.arc(x, y + R * 0.27, R * 0.08, Math.PI, 0); ctx.fill(); break }
      }
    }
    function shade(hex, p) {
      const n = parseInt(hex.slice(1, 7), 16), f = (v) => Math.max(0, Math.min(255, Math.round(v * (1 + p))))
      return `rgb(${f(n >> 16)},${f((n >> 8) & 255)},${f(n & 255)})`
    }
    function draw() {
      const now = performance.now() / 1000
      const bg = ctx.createLinearGradient(0, 0, 0, H)
      bg.addColorStop(0, '#2e1065'); bg.addColorStop(0.45, '#7c3aed'); bg.addColorStop(0.8, '#f472b6'); bg.addColorStop(1, '#fdba74')
      ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H)
      // stars
      for (let i = 0; i < 40; i++) {
        const sx = (Math.sin(i * 91.7) * 0.5 + 0.5) * W, sy = (Math.sin(i * 47.3) * 0.5 + 0.5) * H * 0.55
        ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(now * 1.5 + i)); ctx.fillStyle = '#fff'
        ctx.beginPath(); ctx.arc(sx, sy, 1 + (i % 3) * 0.6, 0, 7); ctx.fill()
      }
      ctx.globalAlpha = 1
      // moon
      ctx.shadowColor = '#fef3c7'; ctx.shadowBlur = 40; ctx.fillStyle = '#fef9c3'
      ctx.beginPath(); ctx.arc(W - 70, 170, 28, 0, 7); ctx.fill(); ctx.shadowBlur = 0
      ctx.fillStyle = '#facc1555'; ctx.beginPath(); ctx.arc(W - 78, 164, 5, 0, 7); ctx.arc(W - 62, 180, 4, 0, 7); ctx.fill()
      // drifting clouds
      ctx.fillStyle = '#ffffff30'
      for (let i = 0; i < 4; i++) {
        const cx = ((now * (8 + i * 4) + i * 150) % (W + 200)) - 100, cy = 200 + i * 90
        for (const [ox, oy, rr] of [[0, 0, 26], [28, -10, 32], [58, 0, 24], [28, 10, 24]]) { ctx.beginPath(); ctx.arc(cx + ox, cy + oy, rr, 0, 7); ctx.fill() }
      }
      // floating hearts
      ctx.font = '16px serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'
      for (let i = 0; i < 6; i++) {
        const hy = H - ((now * 20 + i * 110) % (H + 40)), hx = 40 + i * 65 + Math.sin(now + i) * 12
        ctx.globalAlpha = 0.25; ctx.fillText(['💖', '✨', '🌸'][i % 3], hx, hy)
      }
      ctx.globalAlpha = 1
      // wooden basket walls & floor
      const wood = ctx.createLinearGradient(0, H - 24, 0, H)
      wood.addColorStop(0, '#b45309'); wood.addColorStop(1, '#78350f')
      ctx.fillStyle = wood; ctx.fillRect(0, H - 14, W, 14)
      ctx.fillStyle = '#92400e88'; ctx.fillRect(0, LINE, 6, H - LINE); ctx.fillRect(W - 6, LINE, 6, H - LINE)
      ctx.strokeStyle = '#fbbf2455'; ctx.lineWidth = 1
      for (let x = 20; x < W; x += 40) { ctx.beginPath(); ctx.moveTo(x, H - 14); ctx.lineTo(x, H); ctx.stroke() }
      ctx.setLineDash([10, 8]); ctx.lineWidth = 2
      ctx.strokeStyle = s.danger > 0 ? `rgba(255,60,90,${0.5 + 0.5 * Math.sin(performance.now() / 80)})` : '#ffffff40'
      ctx.beginPath(); ctx.moveTo(0, LINE); ctx.lineTo(W, LINE); ctx.stroke(); ctx.setLineDash([])
      if (!s.dead && s.cool <= 0) {
        ctx.strokeStyle = '#ffffff22'; ctx.beginPath(); ctx.moveTo(s.x, 60); ctx.lineTo(s.x, H); ctx.stroke()
        fruit(s.cur, s.x, 50)
      }
      for (const f of s.fruits) {
        if (f.pop) f.pop = Math.max(0, f.pop - 0.08)
        fruit(f.t, f.x, f.y, 1 + (f.pop || 0) * 0.25, f.id)
      }
      for (const p of s.parts) { ctx.globalAlpha = p.l / 0.6; ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, 7); ctx.fill() }
      ctx.globalAlpha = 1
    }
    const pos = (e) => { const r = cvRef.current.getBoundingClientRect(); const cx = (e.touches ? e.touches[0] : e).clientX; return (cx - r.left) / r.width * W }
    const move = (e) => { const r = FRUITS[s.cur].r; s.x = Math.max(r, Math.min(W - r, pos(e))) }
    const drop = (e) => {
      if (s.dead || s.cool > 0) return
      if (e.changedTouches) { const r = cvRef.current.getBoundingClientRect(); s.x = Math.max(FRUITS[s.cur].r, Math.min(W - FRUITS[s.cur].r, (e.changedTouches[0].clientX - r.left) / r.width * W)) }
      s.fruits.push({ id: s.id++, t: s.cur, x: s.x, y: 50, vx: 0, vy: 0, age: 0 })
      s.cur = s.nxt; s.nxt = rand(); setNext(s.nxt); s.cool = 0.5
    }
    const cv = cvRef.current
    cv.addEventListener('mousemove', move); cv.addEventListener('click', drop)
    cv.addEventListener('touchmove', move, { passive: true }); cv.addEventListener('touchend', drop)
    raf = requestAnimationFrame(loop)
    return () => { cancelAnimationFrame(raf); cv.removeEventListener('mousemove', move); cv.removeEventListener('click', drop); cv.removeEventListener('touchmove', move); cv.removeEventListener('touchend', drop) }
  }, [seed])

  const panel = { background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.15)', borderRadius: 16, padding: '10px 18px', textAlign: 'center', minWidth: 90 }
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 14, color: '#fff', fontFamily: 'Outfit, sans-serif' }}>
      <h2 style={{ fontSize: 34, fontWeight: 900, margin: 0, background: 'linear-gradient(90deg,#ff5470,#facc15,#22c55e)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>🍉 과일 합치기</h2>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={panel}><div style={{ fontSize: 12, opacity: 0.7 }}>점수</div><b style={{ fontSize: 24 }}>{score}</b></div>
        <div style={panel}><div style={{ fontSize: 12, opacity: 0.7 }}>다음</div><span style={{ fontSize: 28 }}>{FRUITS[next].e}</span></div>
        <div style={panel}><div style={{ fontSize: 12, opacity: 0.7 }}>최고</div><b style={{ fontSize: 24 }}>{best}</b></div>
      </div>
      <div style={{ position: 'relative', width: 'min(420px, 94vw)' }}>
        <canvas ref={cvRef} width={W} height={H} style={{ width: '100%', borderRadius: 20, border: '2px solid rgba(255,255,255,0.15)', boxShadow: '0 0 40px rgba(168,85,247,0.35)', cursor: 'pointer', touchAction: 'none' }} />
        {over && (
          <div style={{ position: 'absolute', inset: 0, borderRadius: 20, background: 'rgba(15,23,42,0.8)', backdropFilter: 'blur(6px)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 14 }}>
            <h3 style={{ fontSize: 32, margin: 0 }}>게임 오버!</h3>
            <p style={{ margin: 0 }}>점수 <b>{score}</b> · 최고 <b>{best}</b></p>
            <button onClick={() => setSeed(seed + 1)} style={{ font: '700 18px Outfit, sans-serif', padding: '12px 36px', border: 'none', borderRadius: 30, background: 'linear-gradient(90deg,#ff5470,#facc15)', cursor: 'pointer' }}>다시 하기</button>
          </div>
        )}
      </div>
      <p style={{ opacity: 0.7, fontSize: 13, margin: 0 }}>같은 과일끼리 부딪히면 합쳐져요! {FRUITS.map(f => f.e).join('→')}</p>
    </div>
  )
}
