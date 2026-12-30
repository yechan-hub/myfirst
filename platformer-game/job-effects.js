// Draw in world space, leaving the centre clear for Lumen's face and feet.
// Animations use the simulation clock so they also freeze when paused.
function drawJobEffects(c, p, job, remaining, t) {
  if (!(remaining > 0)) return;
  const tau = Math.PI * 2;
  function motif(x, y, angle, scale, shape) {
    c.save();
    c.translate(x, y); c.rotate(angle); c.scale(scale, scale);
    shape();
    c.restore();
  }
  function paint(d, fill, edge, width = 1) {
    const path = new Path2D(d);
    if (fill) { c.fillStyle = fill; c.fill(path); }
    if (edge) { c.strokeStyle = edge; c.lineWidth = width; c.stroke(path); }
  }
  function star() {
    paint('M0 -6 Q1 -1 5 0 Q1 1 0 6 Q-1 1 -5 0 Q-1 -1 0 -6Z', '#fff6c2', '#ffca63', .7);
  }
  c.save();
  c.translate(p.x + p.w / 2, p.y + p.h / 2);
  c.scale(p.face, 1);
  c.globalAlpha *= Math.min(1, remaining * 6);
  c.lineJoin = c.lineCap = 'round';
  if (job === 'wanderer') {
    // Stars spiral inwards along short, tapered comet tails.
    for (let i = 0; i < 5; i++) {
      const u = (t * .86 + i / 5) % 1;
      motif(0, 0, i * tau / 5 + t * 1.8, 1, () => {
        c.globalAlpha *= Math.sin(Math.PI * u);
        c.translate(47 - 28 * u, 0);
        paint('M-2 -1 Q4 -11 15 -19 Q7 -9 2 2Z', '#4ff6da99');
        paint('M0 0 Q3 -7 11 -14', null, '#b7fff9', 1.3);
        motif(0, 0, Math.PI / 4, .86, star);
      });
    }
  } else if (job === 'knight') {
    const hex = 'M0 -35 30 -17 30 17 0 35 -30 17 -30 -17Z';
    paint(hex, '#ffc75010', '#b9642599', 4);
    paint(hex, null, '#ffdf79', 2);
    for (let i = 0; i < 6; i++) {
      motif(0, 0, i * tau / 6, 1, () => {
        paint('M-11 -25 0 -31 11 -25', null, '#fff6bb', 1.3);
        motif(0, -35, 0, .92 + .18 * Math.sin(5 * t + i), star);
      });
    }
  } else if (job === 'ranger') {
    // Each volley flexes a translucent bow in front of the archer.
    const tension = Math.pow(Math.sin(3 * Math.PI * remaining), 2);
    c.translate(19 + 4 * tension, 0);
    paint('M-7 -25 Q17 0 -7 25 Q12 0 -7 -25Z', '#99ef6e', '#dcffa5', 1.2);
    paint('M-7 -25 L' + (-7 - 6 * tension) + ' 0 -7 25', null, '#d9ffcb99');
    for (let i = 0; i < 5; i++) {
      const u = (1 - remaining + i / 5) % 1;
      motif(46 * u - 22, (i % 2 ? 1 : -1) * (17 + 7 * Math.sin(u * Math.PI)), u * 5, .8, () => {
        c.globalAlpha *= Math.sin(u * Math.PI);
        paint('M-7 1 Q-1 -8 7 -2 Q2 6 -7 1Z', '#44c387', '#c6ff9a');
        paint('M-5 1 3 -1', null, '#ffffb8');
      });
    }
  } else if (job === 'mage') {
    const u = 1 - remaining / .75;
    const radius = 21 + 42 * (1 - Math.pow(1 - u, 3));
    for (let i = 0; i < 10; i++) {
      motif(0, 0, i * tau / 10 + u * .36, 1, () => {
        c.translate(0, -radius + (i % 2) * 10);
        paint('M0 -13 5 0 0 10 -5 0Z', '#559ff1', '#d6ffff', 1.4);
        paint('M0 -12 0 2 -4 0Z M0 2 4 0 0 9Z', '#e8ffff');
        paint('M0 11V17', null, '#8af4ff');
      });
    }
  } else if (job === 'rogue') {
    const reach = p.dash > 0 ? 2 : 1;
    for (let i = 0; i < 3; i++) {
      const u = (t * 2.6 + i / 3) % 1;
      motif(-17 - u * 22 * reach, 5 * Math.cos(t * 6 + i), -.26, 1, () => {
        c.globalAlpha *= (1 - u) * .96;
        paint('M0 -21 Q-16 -1 2 17 Q-25 1 0 -21Z', '#9c67fa', '#e0aaff');
        paint('M-7 -4 -23 -7 -9 0 -28 1 -6 4Z', '#c783ff');
      });
    }
  } else if (job === 'druid') {
    for (let i = -3; i <= 3; i++) {
      const u = (1.2 - remaining) / 1.2;
      const angle = i * (.24 + u * .29);
      motif(8 * i, 21 - u * u * (i ? 24 : 10), angle, .68 + u * .22, () => {
        paint('M0 2 Q-13 -5 0 -21 Q13 -5 0 2Z', '#ea6a9e', '#ffdeee', 1.3);
        paint('M0 -1 Q-6 -8 0 -19 Q3 -9 0 -1Z', '#ffb5c1');
      });
    }
    for (const side of [-1, 1]) motif(side * 22, 36 * remaining - 31, 0, 1, star);
  }
  c.restore();
}
