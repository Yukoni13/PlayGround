/* Dessins procéduraux des 20 monstres (coordonnées normalisées : haut -50, pieds +50) */
(function () {
  const SF = window.SF;
  const R = SF.Render;
  const D = (R.enemyDrawers = {});

  function ln(c, x1, y1, x2, y2, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); }
  function ci(c, x, y, r, fill, stroke, lw) { c.beginPath(); c.arc(x, y, r, 0, 7); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } }
  function poly(c, pts, fill, stroke, lw) { c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo'](p[0], p[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2.5; c.lineJoin = 'round'; c.stroke(); } }
  function glow(c, x, y, r, color, a) { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, R.rgba(color, a === undefined ? 0.5 : a)); g.addColorStop(1, R.rgba(color, 0)); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function eyes(c, x, y, gap, color, w) { ln(c, x - gap, y, x - gap * 0.3, y, color, w || 2.4); ln(c, x + gap * 0.3, y, x + gap, y, color, w || 2.4); }

  function begin(c, e, g) {
    const def = e.def;
    const flash = e.hitFlash > 0;
    const scale = e.h / 100;
    c.save();
    // ombre
    const gy = 2;
    const hover = Math.max(0, -e.restY - e.h / 2);
    const sh = 1 - Math.min(0.6, hover / 500);
    c.fillStyle = 'rgba(0,0,0,.42)';
    c.beginPath(); c.ellipse(e.x, gy, e.r * 1.25 * sh, 9 * sh, 0, 0, 7); c.fill();
    c.translate(e.x, e.y + (e.bob || 0));
    if (e.enraged) {
      const aura = c.createRadialGradient(0, 0, e.h * 0.25, 0, 0, e.h * 0.9);
      aura.addColorStop(0, 'rgba(255,70,90,0)'); aura.addColorStop(0.78, 'rgba(255,70,90,.16)'); aura.addColorStop(1, 'rgba(255,70,90,0)');
      c.fillStyle = aura; c.beginPath(); c.arc(0, 0, e.h * 0.9, 0, 7); c.fill();
    }
    if (e.downTimer > 0) {
      c.translate(0, e.h * 0.22);
      c.rotate((e.fallDir || 1) * 1.28);
    } else if (e.hitLean) c.rotate(e.hitLean);
    c.scale(scale, scale);
    return { c: flash ? '#ffffff' : def.color, a: flash ? '#ffffff' : def.accent, d: flash ? '#ffe4e8' : '#171b2c', def, p: e.walkPhase || 0, f: e.facing || 1 };
  }
  function end(c) { c.restore(); }
  function cap(c, col, w) { c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.lineJoin = 'round'; }

  D.slime = function (c, e, g) {
    const k = begin(c, e, g), t = g.time, sq = 1 + Math.sin(t * 5 + e.id) * 0.06;
    c.save(); c.scale(1 / sq, sq);
    c.fillStyle = k.d; c.beginPath(); c.ellipse(2, 4, 45, 42, 0, 0, 7); c.fill();
    const gr = c.createLinearGradient(0, -40, 0, 46); gr.addColorStop(0, k.c); gr.addColorStop(1, k.a);
    c.fillStyle = gr; c.beginPath(); c.moveTo(-42, 40); c.quadraticCurveTo(-50, -2, -26, -28); c.quadraticCurveTo(0, -50, 28, -26); c.quadraticCurveTo(50, 0, 42, 40); c.quadraticCurveTo(0, 48, -42, 40); c.closePath(); c.fill();
    c.strokeStyle = k.d; c.lineWidth = 3; c.stroke();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(-18, -26, 12, 6, -0.5, 0, 7); c.fill();
    // noyau
    c.fillStyle = R.rgba('#ffffff', 0.18); c.beginPath(); c.arc(8, 8, 17, 0, 7); c.fill();
    c.fillStyle = k.d; c.beginPath(); c.arc(2, -3, 7, 0, 7); c.fill();
    c.beginPath(); c.arc(26, -3, 7, 0, 7); c.fill();
    ci(c, 4, -5, 2.6, '#fff'); ci(c, 28, -5, 2.6, '#fff');
    ln(c, 8, 15, 24, 15, k.d, 2.6);
    // petites bulles
    ci(c, -26, 18, 5, null, k.a, 2); ci(c, 34, 26, 3, k.a);
    c.restore(); end(c);
  };

  D.gobelin = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 8;
    c.lineJoin = 'round';
    // oreilles
    poly(c, [[-14, -30], [-42, -42], [-18, -14]], k.c, k.d, 3);
    poly(c, [[14, -30], [42, -42], [18, -14]], k.c, k.d, 3);
    ci(c, 0, -20, 19, k.c, k.d, 3.5);
    // yeux
    poly(c, [[-13, -24], [-2, -20], [-12, -16]], k.a); poly(c, [[13, -24], [2, -20], [12, -16]], k.a);
    ci(c, -8, -20, 2, k.d); ci(c, 8, -20, 2, k.d);
    ln(c, -7, -9, 9, -8, k.d, 2.5);
    ln(c, 6, -8, 9, -4, '#fff', 2);
    // corps courbé
    cap(c, k.d, 17); ln(c, 0, 0, 4, 30, k.d, 17);
    cap(c, '#5b8c4b', 11); ln(c, 0, 0, 4, 30, '#6fae58', 11);
    ln(c, -2, 2, -22, 16 + sw * 0.4, k.d, 15); ln(c, -2, 2, -22, 16 + sw * 0.4, k.c, 9);
    ln(c, 3, 2, 26, 12 - sw * 0.5, k.d, 15); ln(c, 3, 2, 26, 12 - sw * 0.5, k.c, 9);
    ln(c, -5, 30, -17, 48, k.d, 13); ln(c, -5, 30, -17, 48, k.c, 7);
    ln(c, 9, 30, 20, 48, k.d, 13); ln(c, 9, 30, 20, 48, k.c, 7);
    // ceinture / pagne
    poly(c, [[-15, 24], [19, 24], [23, 38], [-19, 38]], '#5a3b2c', k.d, 2);
    ci(c, 2, 30, 4, k.a, k.d, 1.6);
    // dague à la main
    c.save(); c.translate(-25, 15); c.rotate(0.7 + sw * 0.04);
    ln(c, -8, 0, 4, 0, '#3c2d25', 5); poly(c, [[4, -4], [28, 0], [4, 4]], k.a, k.d, 1.8);
    c.restore(); end(c);
  };

  D.guepe = function (c, e, g) {
    const k = begin(c, e, g), t = g.time, flap = Math.sin(t * 28) * 12;
    // ailes
    c.fillStyle = 'rgba(190,235,255,.35)'; c.strokeStyle = 'rgba(220,245,255,.7)'; c.lineWidth = 1.5;
    for (const s of [-1, 1]) {
      c.save(); c.translate(-2, -8); c.rotate(s * (0.25 + flap * 0.018));
      c.beginPath(); c.ellipse(-22, s * 20, 24, 10, s * 0.7, 0, 7); c.fill(); c.stroke();
      c.restore();
    }
    // abdomen
    c.save(); c.translate(-20, 8); c.rotate(-0.22);
    c.beginPath(); c.ellipse(0, 0, 30, 15, 0, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 3; c.stroke();
    c.fillStyle = k.d;
    for (let i = -1; i <= 1; i++) c.fillRect(-10 + i * 13, -13, 5, 26);
    // dard
    poly(c, [[-28, -6], [-52, 0], [-28, 6]], k.a, k.d, 2);
    c.restore();
    // thorax + tête
    ci(c, 8, 0, 17, k.d); ci(c, 8, 0, 13, k.c);
    ci(c, 27, -5, 12, k.d); ci(c, 27, -5, 9, k.c);
    ci(c, 31, -8, 3.6, k.a); ci(c, 25, -8, 3.6, k.a);
    ln(c, 20, -14, 30, -27, k.d, 2.5); ln(c, 26, -13, 40, -24, k.d, 2.5);
    ci(c, 30, -27, 2.6, k.a); ci(c, 40, -24, 2.6, k.a);
    // pattes
    for (let i = 0; i < 3; i++) {
      const x = -8 + i * 12;
      ln(c, x, 10, x - 5, 26, k.d, 3); ln(c, x - 5, 26, x - 11, 34, k.d, 2.4);
    }
    end(c);
  };

  D.squelette = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 9;
    cap(c, k.c, 6);
    // jambes
    ln(c, 0, 12, -8 + sw * 0.4, 30, k.c, 6); ln(c, -8 + sw * 0.4, 30, -12, 48, k.c, 5);
    ln(c, 0, 12, 9 - sw * 0.4, 30, k.c, 6); ln(c, 9 - sw * 0.4, 30, 13, 48, k.c, 5);
    // bassin + colonne + côtes
    poly(c, [[-11, 9], [11, 9], [7, 18], [-7, 18]], k.c, k.d, 2.5);
    ln(c, 0, -18, 0, 10, k.c, 6);
    c.strokeStyle = k.c; c.lineWidth = 4;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.ellipse(0, -14 + i * 7, 16 - i * 1.4, 4.5, 0, 0.15, Math.PI - 0.15); c.stroke(); }
    // bras + épée
    ln(c, 0, -26, -20, -8, k.c, 5); ln(c, 0, -26, 23, -14 + sw * 0.3, k.c, 5);
    c.save(); c.translate(23, -14 + sw * 0.3); c.rotate(-0.55 + sw * 0.02);
    ln(c, -4, 0, 4, 0, '#55412f', 4); ln(c, 3, -6, 3, 6, k.a, 3); poly(c, [[4, -5], [6, -5], [46, -1], [46, 2], [4, 5]], '#cfc9b8', k.d, 2);
    c.restore();
    // crâne
    ci(c, 0, -37, 17, k.c, k.d, 3);
    poly(c, [[-10, -26], [10, -26], [7, -16], [-7, -16]], k.c, k.d, 2);
    ci(c, -7, -39, 5, k.d); ci(c, 6, -39, 5, k.d);
    ci(c, -7, -39, 2.2, k.a); ci(c, 6, -39, 2.2, k.a);
    poly(c, [[-2, -32], [2, -32], [0, -27]], k.d);
    for (let i = -1; i <= 1; i++) ln(c, i * 4, -22, i * 4, -17, k.d, 1.5);
    end(c);
  };

  D.bandit = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 11;
    // cape / sacoche
    poly(c, [[-12, -24], [-30, 6], [-16, 24], [4, -8]], '#5c3c44', k.d, 2.5);
    cap(c, k.d, 17); ln(c, 0, -20, 0, 4, k.d, 17); cap(c, k.c, 10); ln(c, 0, -20, 0, 4, k.c, 10);
    ln(c, 0, -18, -20, 0 + sw * 0.5, k.d, 15); ln(c, 0, -18, -20, 0 + sw * 0.5, k.c, 8);
    ln(c, 0, -18, 24, -6 - sw * 0.5, k.d, 15); ln(c, 0, -18, 24, -6 - sw * 0.5, k.c, 8);
    ln(c, 0, 4, -12 - sw * 0.3, 28, k.d, 14); ln(c, 0, 4, -12 - sw * 0.3, 28, k.c, 8); ln(c, -12 - sw * 0.3, 28, -16, 48, k.d, 12); ln(c, -16, 48, 8, 48, '#2b2a38', 7);
    ln(c, 0, 4, 12 + sw * 0.3, 28, k.d, 14); ln(c, 0, 4, 12 + sw * 0.3, 28, k.c, 8); ln(c, 12 + sw * 0.3, 28, 16, 48, k.d, 12); ln(c, 16, 48, -6, 48, '#2b2a38', 7);
    // tête + bandana
    ci(c, 0, -37, 15, k.c, k.d, 3);
    poly(c, [[-16, -42], [16, -42], [14, -33], [-14, -33]], k.a, k.d, 2);
    ln(c, -12, -33, -27, -22 + Math.sin(g.time * 8) * 3, k.a, 4);
    ln(c, -10, -40, -2, -42, k.d, 2.5); ln(c, 3, -42, 11, -40, k.d, 2.5);
    // gourdin
    c.save(); c.translate(25, -8 - sw * 0.5); c.rotate(-0.2 + sw * 0.03);
    ln(c, -8, 0, 42, 0, '#4a3528', 8); ci(c, 44, 0, 10, '#9c7a5a', k.d, 2.5);
    for (const p of [[40, -6], [48, 2], [42, 6]]) ci(c, p[0], p[1], 2.2, k.a);
    c.restore(); end(c);
  };

  D.mage = function (c, e, g) {
    const k = begin(c, e, g), bob = Math.sin(g.time * 3 + e.id) * 3;
    c.translate(0, bob);
    // robe
    poly(c, [[-24, 48], [-17, -8], [-8, -22], [8, -22], [17, -8], [27, 48], [8, 50], [-2, 44], [-12, 50]], k.c, k.d, 3);
    poly(c, [[-10, 10], [12, 10], [18, 48], [2, 44], [-8, 48]], '#2a2546', k.d, 2);
    // capuche
    poly(c, [[-21, -24], [-8, -42], [4, -64], [14, -38], [22, -22], [8, -12], [-8, -12]], k.c, k.d, 3);
    ci(c, 0, -29, 12, k.d);
    ci(c, -5, -30, 2.6, k.a); ci(c, 5, -30, 2.6, k.a); glow(c, 0, -30, 16, k.a, 0.25);
    // bras + bâton
    ln(c, 8, -10, 26, 2, k.d, 12); ln(c, 8, -10, 26, 2, k.c, 7);
    c.save(); c.translate(28, 4); c.rotate(0.08);
    ln(c, 0, -44, 0, 44, '#3b315a', 5);
    ci(c, 0, -46, 9, k.a, k.d, 2); glow(c, 0, -46, 22, k.a, 0.5);
    ci(c, -2, -48, 2.5, '#fff'); c.restore();
    // main libre
    ln(c, -8, -10, -27, 4, k.d, 11); ln(c, -8, -10, -27, 4, k.c, 6);
    end(c);
  };

  D.momie = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 6;
    // jambes bandelettes
    ln(c, -6, 20, -12, 48, k.d, 15); ln(c, -6, 20, -12, 48, k.c, 10);
    ln(c, 8, 20, 14, 48, k.d, 15); ln(c, 8, 20, 14, 48, k.c, 10);
    // corps
    poly(c, [[-19, -22], [19, -22], [22, 22], [-22, 22]], k.c, k.d, 3.5);
    c.strokeStyle = k.a; c.lineWidth = 3;
    for (let i = 0; i < 5; i++) { c.beginPath(); c.moveTo(-20, -14 + i * 8); c.lineTo(20, -9 + i * 8); c.stroke(); }
    // bras tendus
    ln(c, 16, -14, 45, -10 + sw, k.d, 14); ln(c, 16, -14, 45, -10 + sw, k.c, 9);
    ln(c, 18, -4, 40, 2 - sw, k.d, 13); ln(c, 18, -4, 40, 2 - sw, k.c, 8);
    // tête
    ci(c, 0, -39, 17, k.c, k.d, 3.5);
    c.strokeStyle = k.a; c.lineWidth = 3;
    c.beginPath(); c.moveTo(-15, -45); c.lineTo(15, -40); c.moveTo(-16, -34); c.lineTo(14, -29); c.stroke();
    ci(c, -5, -40, 2.6, k.a); ci(c, 6, -39, 2.6, k.a);
    ln(c, -5, -28, 7, -26, k.d, 2.5);
    // faux
    c.save(); c.translate(46, -9 + sw); c.rotate(0.15);
    ln(c, 0, -46, 0, 38, '#6b5236', 5); c.strokeStyle = '#d8d2be'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -46); c.quadraticCurveTo(34, -56, 42, -20); c.quadraticCurveTo(22, -38, 0, -36); c.fillStyle = '#d8d2be'; c.fill(); c.restore();
    end(c);
  };

  D.chevalier = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 8;
    // cape
    poly(c, [[-14, -26], [-34, 20], [-10, 38], [10, -8]], '#5f6c93', k.d, 2.5);
    // jambes
    ln(c, -5, 20, -13 - sw * 0.3, 34, k.d, 17); ln(c, -5, 20, -13 - sw * 0.3, 34, k.c, 11); ln(c, -13 - sw * 0.3, 34, -15, 48, k.d, 15); ln(c, -13, 34, -15, 48, k.c, 10);
    ln(c, 6, 20, 13 + sw * 0.3, 34, k.d, 17); ln(c, 6, 20, 13 + sw * 0.3, 34, k.c, 11); ln(c, 13 + sw * 0.3, 34, 15, 48, k.d, 15); ln(c, 13, 34, 15, 48, k.c, 10);
    // torse armure
    poly(c, [[-18, -26], [18, -26], [22, 10], [12, 24], [-12, 24], [-22, 10]], k.c, k.d, 3.5);
    poly(c, [[-12, -20], [12, -20], [10, 8], [-10, 8]], '#7e8cb3', k.d, 2);
    ln(c, 0, -19, 0, 10, k.a, 3); poly(c, [[-7, -3], [7, -3], [0, 9]], k.a, k.d, 1.5);
    // bras + épée
    ln(c, -16, -20, -28, -2, k.d, 16); ln(c, -16, -20, -28, -2, k.c, 10);
    ln(c, 16, -20, 28, -6 - sw * 0.3, k.d, 16); ln(c, 16, -20, 28, -6 - sw * 0.3, k.c, 10);
    c.save(); c.translate(29, -8 - sw * 0.3); c.rotate(-0.45 + sw * 0.03);
    ln(c, -2, 0, 2, 0, '#40372f', 5); ln(c, 2, -7, 2, 7, k.a, 4); poly(c, [[3, -6], [46, -3], [52, 0], [46, 3], [3, 6]], '#dfe6f5', k.d, 2.5);
    c.restore();
    // casque
    poly(c, [[-14, -38], [-11, -56], [0, -64], [14, -55], [17, -36], [10, -25], [-8, -25]], k.c, k.d, 3.5);
    poly(c, [[-11, -42], [13, -42], [12, -36], [-10, -36]], '#1a1e2e');
    eyes(c, 1, -39, 7, k.a, 3);
    poly(c, [[-2, -60], [2, -72], [6, -60]], k.a, k.d, 2);
    end(c);
  };

  D.sanglier = function (c, e, g) {
    const k = begin(c, e, g), run = Math.sin(k.p) * 9;
    // pattes
    for (const [x, ph] of [[-26, 1], [-16, -1], [16, -1], [26, 1]]) {
      ln(c, x, 14, x + run * ph * 0.45, 34, k.d, 13); ln(c, x, 14, x + run * ph * 0.45, 34, k.c, 8); ln(c, x + run * ph * 0.45, 34, x + run * ph * 0.45, 48, k.d, 10); ln(c, x + run * ph * 0.45, 34, x + run * ph * 0.45, 48, k.c, 6);
    }
    // corps
    c.beginPath(); c.ellipse(-2, 4, 38, 29, -0.05, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 3.5; c.stroke();
    // plaques de fer
    c.fillStyle = '#4e556d'; c.strokeStyle = k.d; c.lineWidth = 2;
    for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(-26 + i * 14, -22); c.lineTo(-18 + i * 14, -36); c.lineTo(-10 + i * 14, -22); c.closePath(); c.fill(); c.stroke(); }
    c.strokeStyle = k.a; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-24, -8); c.quadraticCurveTo(0, 4, 26, -8); c.stroke();
    // tête
    c.beginPath(); c.ellipse(34, 10, 23, 19, 0.15, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 3; c.stroke();
    c.beginPath(); c.ellipse(49, 18, 11, 9, 0.1, 0, 7); c.fillStyle = k.a; c.fill(); c.stroke();
    ci(c, 41, 3, 3.5, '#ff5f6d'); glow(c, 41, 3, 10, '#ff5f6d', 0.35);
    // défenses
    for (const s of [-1, 1]) {
      c.strokeStyle = k.d; c.lineWidth = 11; c.beginPath(); c.moveTo(44, 18); c.quadraticCurveTo(56, 26, 68 + s * 3, 2 + s * 4); c.stroke();
      c.strokeStyle = '#f1ebdf'; c.lineWidth = 6; c.beginPath(); c.moveTo(44, 18); c.quadraticCurveTo(56, 26, 68 + s * 3, 2 + s * 4); c.stroke();
    }
    // queue
    ln(c, -38, -2, -52, -16, k.d, 6); ln(c, -52, -16, -46, -26, k.a, 4);
    end(c);
  };

  D.golem = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 7;
    // jambes blocs
    c.fillStyle = k.c; c.strokeStyle = k.d; c.lineWidth = 3.5;
    c.beginPath(); c.roundRect(-27, 18, 22, 31, 6); c.fill(); c.stroke();
    c.beginPath(); c.roundRect(5, 18, 22, 31, 6); c.fill(); c.stroke();
    // torse
    poly(c, [[-31, -26], [-15, -38], [17, -37], [33, -22], [28, 20], [-26, 22]], k.c, k.d, 4);
    poly(c, [[-12, -22], [10, -22], [8, 6], [-10, 7]], '#8a745d', k.d, 2);
    c.strokeStyle = k.a; c.lineWidth = 3.2; c.beginPath(); c.moveTo(-8, -16); c.lineTo(4, -8); c.lineTo(-3, 0); c.stroke();
    glow(c, 0, -8, 24, k.a, 0.35);
    // bras
    c.save(); c.translate(-30, -14); c.rotate(0.25 + sw * 0.03);
    c.fillStyle = k.c; c.beginPath(); c.roundRect(-18, 0, 20, 44, 8); c.fill(); c.stroke();
    c.beginPath(); c.arc(-8, 50, 16, 0, 7); c.fill(); c.stroke(); c.restore();
    c.save(); c.translate(30, -12); c.rotate(-0.3 - sw * 0.03);
    c.fillStyle = k.c; c.beginPath(); c.roundRect(-2, 0, 20, 44, 8); c.fill(); c.stroke();
    c.beginPath(); c.arc(8, 50, 16, 0, 7); c.fill(); c.stroke(); c.restore();
    // tête
    poly(c, [[-15, -38], [-12, -55], [0, -62], [14, -54], [16, -38], [0, -31]], k.c, k.d, 3.5);
    eyes(c, 0, -47, 7, k.a, 3);
    // fissures
    c.strokeStyle = k.a; c.lineWidth = 2;
    c.beginPath(); c.moveTo(-20, -20); c.lineTo(-16, -10); c.lineTo(-20, -2); c.moveTo(23, 2); c.lineTo(18, 10); c.stroke();
    end(c);
  };

  D.bete = function (c, e, g) {
    const k = begin(c, e, g), run = Math.sin(k.p) * 10;
    // pattes
    for (const [x, ph] of [[-24, 1], [-10, -1], [20, -1], [34, 1]]) {
      ln(c, x, 10, x + run * ph * 0.5, 32, k.d, 15); ln(c, x, 10, x + run * ph * 0.5, 32, k.c, 9);
      ln(c, x + run * ph * 0.5, 32, x + run * ph * 0.5 - 3, 47, k.d, 12); ln(c, x + run * ph * 0.5, 32, x + run * ph * 0.5 - 3, 47, k.c, 6);
    }
    // corps massif
    c.beginPath(); c.ellipse(-2, 0, 40, 28, -0.08, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 4; c.stroke();
    // fourrure en pointes
    poly(c, [[-34, -10], [-46, -28], [-22, -22], [-20, -42], [0, -25], [8, -44], [20, -23], [36, -34], [30, -6]], k.c, k.d, 3);
    // tête
    poly(c, [[26, -18], [49, -22], [58, -6], [42, 14], [22, 6]], k.c, k.d, 3.5);
    poly(c, [[28, -20], [34, -44], [40, -19]], k.c, k.d, 3); poly(c, [[44, -20], [56, -38], [52, -14]], k.c, k.d, 3);
    poly(c, [[52, -4], [65, 0], [53, 8]], k.d, k.d, 2);
    ci(c, 42, -9, 3.5, '#ff5f6b'); glow(c, 42, -9, 10, '#ff5f6b', 0.4);
    // crocs
    poly(c, [[46, 8], [50, 20], [52, 7]], '#fff', k.d, 1.5); poly(c, [[55, 4], [59, 14], [59, 2]], '#fff', k.d, 1.5);
    // hache de la bête portée sur le dos
    c.save(); c.translate(-6, -28); c.rotate(-0.35);
    ln(c, -28, 0, 36, 0, '#4a3326', 6);
    poly(c, [[20, 0], [34, -24], [52, -14], [42, 0], [52, 14], [34, 24]], '#dfe3ee', k.d, 2.5);
    c.restore();
    // queue
    c.strokeStyle = k.d; c.lineWidth = 9; c.beginPath(); c.moveTo(-38, -8); c.quadraticCurveTo(-58, -18, -54, -38); c.stroke();
    c.strokeStyle = k.a; c.lineWidth = 4; c.beginPath(); c.moveTo(-38, -8); c.quadraticCurveTo(-58, -18, -54, -38); c.stroke();
    end(c);
  };

  D.sorciere = function (c, e, g) {
    const k = begin(c, e, g), fl = Math.sin(g.time * 2.6 + e.id) * 5;
    c.translate(0, fl - 8);
    // robe flottante en lambeaux
    poly(c, [[-28, 36], [-16, 30 + fl], [-6, 42], [4, 32 - fl], [16, 40], [30, 30], [16, -10], [0, -20], [-16, -10]], k.c, k.d, 3.5);
    poly(c, [[-12, 3], [14, 3], [18, 32], [2, 28], [-10, 34]], '#3d2f52', k.d, 2);
    // chapeau
    poly(c, [[-34, -30], [0, -42], [34, -28], [8, -23], [-8, -23]], k.c, k.d, 3.5);
    poly(c, [[-14, -30], [-4, -68], [7, -66], [17, -30]], k.c, k.d, 3.5);
    poly(c, [[-12, -36], [15, -36], [13, -30], [-11, -30]], k.a, k.d, 2);
    // visage sous le chapeau
    ci(c, 0, -20, 12, k.d); ci(c, -4, -20, 2.6, k.a); ci(c, 5, -20, 2.6, k.a); glow(c, 0, -20, 16, k.a, 0.3);
    // bras + faux
    ln(c, 12, -4, 35, 2, k.d, 11); ln(c, 12, -4, 35, 2, k.c, 6);
    c.save(); c.translate(36, 3); c.rotate(0.1);
    ln(c, 0, -42, 0, 38, '#4c3a2c', 5);
    c.strokeStyle = '#b7f2c3'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -42); c.quadraticCurveTo(34, -52, 46, -18); c.quadraticCurveTo(24, -36, 0, -32); c.stroke();
    c.restore(); end(c);
  };

  D.chevalier_noir = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 8;
    // cape déchirée
    poly(c, [[-12, -30], [-42, 8], [-30, 24], [-36, 42], [-8, 30], [6, -6]], '#362c4a', k.d, 2.5);
    // jambes
    ln(c, -5, 22, -14 - sw * 0.4, 36, k.d, 18); ln(c, -5, 22, -14 - sw * 0.4, 36, k.c, 12); ln(c, -14 - sw * 0.4, 36, -15, 49, k.d, 16); ln(c, -14, 36, -15, 49, k.c, 10);
    ln(c, 6, 22, 14 + sw * 0.4, 36, k.d, 18); ln(c, 6, 22, 14 + sw * 0.4, 36, k.c, 12); ln(c, 14 + sw * 0.4, 36, 15, 49, k.d, 16); ln(c, 14, 36, 15, 49, k.c, 10);
    // torse
    poly(c, [[-20, -28], [20, -28], [24, 12], [12, 26], [-12, 26], [-24, 12]], k.c, k.d, 4);
    poly(c, [[-10, -22], [10, -22], [7, 4], [-7, 4]], '#463d62', k.d, 2);
    c.strokeStyle = k.a; c.lineWidth = 3; c.beginPath(); c.moveTo(-6, -16); c.lineTo(4, -8); c.lineTo(-4, -2); c.lineTo(6, 6); c.stroke(); glow(c, 0, -6, 28, k.a, 0.35);
    // épaulières à pointes
    poly(c, [[-26, -26], [-38, -34], [-22, -14]], k.c, k.d, 3); poly(c, [[26, -26], [38, -34], [22, -14]], k.c, k.d, 3);
    // bras + épée noire
    ln(c, 20, -22, 32, -6 - sw * 0.3, k.d, 17); ln(c, 20, -22, 32, -6 - sw * 0.3, k.c, 11);
    c.save(); c.translate(33, -8 - sw * 0.3); c.rotate(-0.5 + sw * 0.04);
    ln(c, 0, 0, 0, 0, '#1e1b2e', 6); ln(c, 2, -8, 2, 8, k.a, 4);
    poly(c, [[3, -7], [58, -4], [68, 0], [58, 4], [3, 7]], '#332c4c', k.d, 2.5);
    c.strokeStyle = k.a; c.lineWidth = 2; c.beginPath(); c.moveTo(8, 0); c.lineTo(58, 0); c.stroke();
    c.restore();
    ln(c, -20, -20, -30, 0, k.d, 15); ln(c, -20, -20, -30, 0, k.c, 9);
    // heaume cornu
    poly(c, [[-15, -38], [-13, -58], [0, -66], [14, -57], [17, -36], [10, -26], [-9, -26]], k.c, k.d, 3.5);
    poly(c, [[-12, -44], [-32, -66], [-18, -50], [-16, -36]], k.a, k.d, 2.5);
    poly(c, [[12, -44], [32, -66], [18, -50], [16, -36]], k.a, k.d, 2.5);
    c.fillStyle = '#120f1d'; c.beginPath(); c.roundRect(-11, -43, 23, 8, 3); c.fill();
    eyes(c, 1, -39, 8, k.a, 3.5); glow(c, 0, -39, 20, k.a, 0.35);
    end(c);
  };

  D.ogre = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 7;
    // jambes épaisses
    ln(c, -16, 20, -20, 36, k.d, 26); ln(c, -16, 20, -20, 36, k.c, 19); ln(c, -20, 36, -18, 50, k.d, 24); ln(c, -20, 36, -18, 50, k.c, 17);
    ln(c, 16, 20, 20, 36, k.d, 26); ln(c, 16, 20, 20, 36, k.c, 19); ln(c, 20, 36, 18, 50, k.d, 24); ln(c, 20, 36, 18, 50, k.c, 17);
    // ventre
    c.beginPath(); c.ellipse(0, 2, 38, 34, 0, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 4; c.stroke();
    c.fillStyle = '#b9825a'; c.beginPath(); c.ellipse(0, 6, 24, 23, 0, 0, 7); c.fill();
    c.strokeStyle = k.d; c.lineWidth = 2.5; c.beginPath(); c.arc(0, 1, 5, 0, 7); c.stroke();
    // tablier de forge
    poly(c, [[-16, 8], [16, 8], [20, 40], [-20, 40]], '#4c3c36', k.d, 2.5);
    poly(c, [[-9, 16], [9, 16], [11, 30], [-11, 30]], '#332b2c', k.d, 1.5);
    // bras + massue
    ln(c, -32, -20, -45, 2, k.d, 24); ln(c, -32, -20, -45, 2, k.c, 17);
    c.save(); c.translate(-47, 4); c.rotate(0.3);
    ln(c, 0, -36, 0, 34, '#3e2c20', 15); ln(c, 0, -36, 0, 34, '#6b4e3a', 10);
    c.fillStyle = '#7d5d44'; c.strokeStyle = k.d; c.lineWidth = 3; c.beginPath(); c.ellipse(0, -38, 18, 25, 0, 0, 7); c.fill(); c.stroke();
    for (const p of [[-8, -46], [8, -42], [0, -30]]) ci(c, p[0], p[1], 4, '#aeb3c6', k.d, 1.5);
    c.restore();
    ln(c, 32, -16, 44, 8 - sw * 0.4, k.d, 23); ln(c, 32, -16, 44, 8 - sw * 0.4, k.c, 16);
    // tête
    ci(c, 2, -38, 21, k.c, k.d, 4);
    poly(c, [[-18, -42], [-27, -56], [-10, -52]], k.c, k.d, 2.5);
    poly(c, [[22, -42], [13, -56], [30, -52]], k.c, k.d, 2.5);
    ci(c, -7, -39, 3.6, k.a); ci(c, 10, -39, 3.6, k.a);
    ln(c, -12, -29, 13, -28, k.d, 3);
    poly(c, [[-6, -27], [-3, -18], [0, -27]], '#fff', k.d, 1.4); poly(c, [[6, -27], [9, -18], [12, -27]], '#fff', k.d, 1.4);
    // cicatrice
    ln(c, 13, -48, 17, -43, k.a, 2);
    end(c);
  };

  D.golem_basalte = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 6, t = g.time;
    // jambes
    poly(c, [[-32, 14], [-8, 16], [-10, 47], [-35, 47]], k.c, k.d, 4); poly(c, [[8, 16], [32, 14], [36, 47], [10, 47]], k.c, k.d, 4);
    c.strokeStyle = k.a; c.lineWidth = 3; c.beginPath(); c.moveTo(-22, 24); c.lineTo(-18, 36); c.lineTo(-24, 44); c.moveTo(20, 26); c.lineTo(26, 38); c.stroke();
    // torse anguleux
    poly(c, [[-38, -28], [-14, -42], [12, -44], [40, -24], [32, 14], [8, 24], [-10, 24], [-34, 12]], k.c, k.d, 4.5);
    poly(c, [[-18, -24], [8, -28], [16, -6], [-2, 10], [-20, -4]], '#4c445e', k.d, 2);
    c.strokeStyle = k.a; c.lineWidth = 4; c.lineJoin = 'round'; c.shadowColor = k.a; c.shadowBlur = 12;
    c.beginPath(); c.moveTo(-10, -24); c.lineTo(0, -10); c.lineTo(-8, 0); c.lineTo(4, 14); c.stroke();
    c.beginPath(); c.moveTo(22, -18); c.lineTo(16, -4); c.lineTo(26, 4); c.stroke(); c.shadowBlur = 0;
    glow(c, 0, -4, 36, k.a, 0.4);
    // bras énormes
    c.save(); c.translate(-38, -16); c.rotate(0.22 + sw * 0.02);
    poly(c, [[-20, 4], [14, -4], [22, 26], [8, 46], [-22, 40], [-30, 18]], k.c, k.d, 4);
    poly(c, [[-24, 40], [8, 46], [4, 62], [-24, 58]], '#4b445d', k.d, 3);
    c.strokeStyle = k.a; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, 10); c.lineTo(-4, 24); c.lineTo(-14, 34); c.stroke(); c.restore();
    c.save(); c.translate(40, -14); c.rotate(-0.28 - sw * 0.02);
    poly(c, [[-14, -4], [20, 4], [30, 18], [22, 40], [-8, 46], [-22, 26]], k.c, k.d, 4);
    poly(c, [[-8, 46], [24, 40], [26, 58], [-4, 62]], '#4b445d', k.d, 3);
    c.strokeStyle = k.a; c.lineWidth = 3; c.beginPath(); c.moveTo(8, 8); c.lineTo(16, 22); c.lineTo(8, 34); c.stroke(); c.restore();
    // tête
    poly(c, [[-17, -42], [-13, -58], [0, -66], [15, -57], [18, -42], [4, -34], [-8, -34]], k.c, k.d, 4);
    poly(c, [[-11, -49], [11, -49], [8, -42], [-8, -42]], '#1a1722');
    eyes(c, 0, -46, 6, k.a, 3.5); glow(c, 0, -46, 20, k.a, 0.45);
    poly(c, [[-10, -58], [-18, -68], [-2, -62]], k.a, k.d, 2); poly(c, [[10, -58], [20, -68], [4, -62]], k.a, k.d, 2);
    // braises
    for (let i = 0; i < 4; i++) { const ph = (t * 0.8 + i * 0.25) % 1; ci(c, -22 + i * 15, -50 - ph * 28, 2.2 * (1 - ph), k.a); }
    end(c);
  };

  D.dragon_cendre = function (c, e, g) {
    const k = begin(c, e, g), t = g.time, flap = Math.sin(t * 4.2) * 0.28;
    // queue
    c.strokeStyle = k.d; c.lineWidth = 24; c.beginPath(); c.moveTo(-32, 10); c.quadraticCurveTo(-70, 26, -82, -6); c.stroke();
    c.strokeStyle = k.c; c.lineWidth = 17; c.beginPath(); c.moveTo(-32, 10); c.quadraticCurveTo(-70, 26, -82, -6); c.stroke();
    poly(c, [[-82, -6], [-98, -20], [-76, -18]], k.a, k.d, 2.5);
    // aile arrière
    c.save(); c.translate(-8, -16); c.rotate(-0.35 + flap);
    drawWing(c, k, 0.85, '#3a2e3f'); c.restore();
    // corps
    c.beginPath(); c.ellipse(0, 4, 44, 33, 0.05, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 4; c.stroke();
    c.fillStyle = k.a; c.beginPath(); c.ellipse(8, 14, 24, 17, 0, 0, 7); c.fill();
    // pattes
    for (const [x, s] of [[-22, 1], [16, 1]]) {
      ln(c, x, 26, x - 4, 44, k.d, 15); ln(c, x, 26, x - 4, 44, k.c, 9);
      poly(c, [[x - 12, 44], [x + 8, 44], [x + 2, 54], [x - 16, 50]], k.c, k.d, 2.5);
      poly(c, [[x - 12, 48], [x - 20, 57], [x - 8, 52]], k.a, k.d, 1.5);
    }
    // cou + tête
    poly(c, [[18, -18], [36, -48], [52, -40], [40, -4]], k.c, k.d, 4);
    poly(c, [[32, -50], [58, -56], [80, -40], [76, -25], [42, -24]], k.c, k.d, 4);
    poly(c, [[48, -52], [60, -78], [64, -52]], k.a, k.d, 3);
    poly(c, [[58, -56], [72, -76], [72, -53]], k.a, k.d, 3);
    ci(c, 66, -45, 4.5, '#ffe66d'); glow(c, 66, -45, 14, '#ffe66d', 0.5);
    ln(c, 78, -38, 86, -30, k.d, 2.5);
    ci(c, 82, -31, 2, k.a);
    poly(c, [[64, -30], [72, -26], [66, -23]], '#fff', k.d, 1.5);
    // flammes à la bouche
    for (let i = 0; i < 3; i++) { const ph = (t * 2 + i * 0.33) % 1; glow(c, 86 + ph * 16, -32 - ph * 8, 10 - ph * 4, k.a, 0.45 * (1 - ph)); }
    // lance-flammes intégré sur le dos
    c.save(); c.translate(4, -28); c.rotate(0.15);
    c.fillStyle = '#3a3c4c'; c.strokeStyle = k.d; c.lineWidth = 2.5; c.beginPath(); c.roundRect(-26, -8, 50, 16, 6); c.fill(); c.stroke();
    c.fillStyle = k.a; c.fillRect(20, -5, 20, 10); c.fillStyle = '#2a2c3a'; c.beginPath(); c.arc(-18, 14, 10, 0, 7); c.fill(); c.restore();
    // aile avant
    c.save(); c.translate(6, -22); c.rotate(-0.1 - flap);
    drawWing(c, k, 1.05, null); c.restore();
    // plaque de cendre
    c.fillStyle = R.rgba('#ffcf8a', 0.8); for (let i = 0; i < 4; i++) ci(c, -20 + i * 9, -12 + (i % 2) * 8, 2.4, k.a);
    end(c);
  };
  function drawWing(c, k, sc, fill) {
    c.save(); c.scale(sc, sc);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-22, -64, -72, -82); c.quadraticCurveTo(-54, -48, -60, -36); c.quadraticCurveTo(-36, -46, -40, -24); c.quadraticCurveTo(-18, -30, -18, -8); c.quadraticCurveTo(-6, -8, 0, 0); c.closePath();
    c.fillStyle = fill || k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 4; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = k.a; c.lineWidth = 2.5; c.globalAlpha = 0.7;
    c.beginPath(); c.moveTo(-8, -8); c.lineTo(-60, -66); c.moveTo(-14, -12); c.lineTo(-46, -38); c.stroke(); c.globalAlpha = 1; c.restore();
  }

  D.archimage = function (c, e, g) {
    const k = begin(c, e, g), t = g.time, bob = Math.sin(t * 2.2) * 5;
    c.translate(0, bob - 10);
    // orbes orbitaux
    for (let i = 0; i < 3; i++) {
      const a = t * 1.6 + i * 2.1, ox = Math.cos(a) * 46, oy = Math.sin(a) * 16 - 10;
      glow(c, ox, oy, 18, k.a, 0.5); ci(c, ox, oy, 5, k.a, '#fff', 1.2);
    }
    // robe royale
    poly(c, [[-34, 48], [-22, -6], [-10, -24], [10, -24], [22, -6], [36, 48], [16, 52], [2, 42], [-14, 52]], k.c, k.d, 4);
    poly(c, [[-24, 22], [24, 22], [30, 48], [2, 42], [-28, 48]], '#372c63', k.d, 2.5);
    ln(c, 0, -18, 0, 30, k.a, 5); poly(c, [[-8, -8], [8, -8], [0, 6]], k.a, k.d, 1.5);
    // épaules
    poly(c, [[-24, -18], [-42, -22], [-28, -2]], k.c, k.d, 3); poly(c, [[24, -18], [42, -22], [28, -2]], k.c, k.d, 3);
    // capuche / couronne
    poly(c, [[-18, -28], [-12, -46], [0, -57], [12, -46], [18, -28], [0, -20]], k.c, k.d, 3.5);
    ci(c, 0, -36, 11, k.d);
    ci(c, -4.5, -36, 2.8, k.a); ci(c, 4.5, -36, 2.8, k.a); glow(c, 0, -36, 16, k.a, 0.4);
    poly(c, [[-17, -47], [-22, -64], [-8, -55], [0, -70], [8, -55], [22, -64], [17, -47]], k.a, k.d, 2.5);
    ci(c, 0, -57, 3.6, k.a); ci(c, -10, -53, 2.6, '#fff'); ci(c, 10, -53, 2.6, '#fff');
    // sceptre
    c.save(); c.translate(30, -4); c.rotate(0.1);
    ln(c, 0, -42, 0, 44, '#3c3264', 5);
    c.strokeStyle = k.a; c.lineWidth = 3.5; c.beginPath(); c.arc(0, -48, 12, 0, Math.PI * 2); c.stroke();
    ci(c, 0, -48, 6, k.a); glow(c, 0, -48, 26, k.a, 0.55);
    c.restore();
    // mains
    ln(c, -22, -10, -34, 2, k.c, 9); ln(c, 22, -10, 30, -4, k.c, 9);
    ci(c, -35, 3, 5, '#fff'); ci(c, 30, -4, 5, '#fff');
    end(c);
  };

  D.roi = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 5, t = g.time;
    // cape immense
    poly(c, [[-20, -30], [-58, 16], [-46, 50], [-16, 40], [-8, 4]], '#5b2b4a', k.d, 3.5);
    c.strokeStyle = '#ffd166'; c.lineWidth = 2.5; c.beginPath(); c.moveTo(-56, 16); c.lineTo(-46, 50); c.stroke();
    // jambes
    ln(c, -12, 20, -22, 36, k.d, 22); ln(c, -12, 20, -22, 36, k.c, 15); ln(c, -22, 36, -22, 49, k.d, 20); ln(c, -22, 36, -22, 49, k.c, 13);
    ln(c, 12, 20, 22, 36, k.d, 22); ln(c, 12, 20, 22, 36, k.c, 15); ln(c, 22, 36, 22, 49, k.d, 20); ln(c, 22, 36, 22, 49, k.c, 13);
    // armure
    poly(c, [[-30, -30], [30, -30], [34, 12], [20, 26], [-20, 26], [-34, 12]], k.c, k.d, 4.5);
    poly(c, [[-15, -24], [15, -24], [10, 8], [-10, 8]], '#5a4c3a', k.d, 2.5);
    c.strokeStyle = '#fff1c1'; c.lineWidth = 3; c.beginPath(); c.moveTo(-8, -18); c.lineTo(0, -6); c.lineTo(-6, 4); c.moveTo(8, -18); c.lineTo(0, -6); c.stroke();
    // ceinture
    poly(c, [[-30, 12], [32, 12], [30, 22], [-28, 22]], '#3d2e22', k.d, 2); ci(c, 0, 17, 5, k.a, k.d, 1.6);
    // épaulières
    poly(c, [[-32, -30], [-48, -24], [-42, -6], [-24, -12]], k.c, k.d, 3.5); poly(c, [[32, -30], [48, -24], [42, -6], [24, -12]], k.c, k.d, 3.5);
    ci(c, -40, -19, 4, k.a); ci(c, 40, -19, 4, k.a);
    // bras + épée royale
    ln(c, 34, -22, 48, -2 + sw * 0.4, k.d, 22); ln(c, 34, -22, 48, -2 + sw * 0.4, k.c, 15);
    c.save(); c.translate(50, 0 + sw * 0.4); c.rotate(-0.12 + sw * 0.02);
    ln(c, 0, -18, 0, 14, '#4c3724', 9); ln(c, 0, -22, 0, -14, k.a, 8);
    ln(c, -14, -24, 14, -24, k.a, 7);
    poly(c, [[-10, -24], [-7, -92], [0, -110], [7, -92], [10, -24]], '#fff0b8', k.d, 3.5);
    c.strokeStyle = '#c39c4a'; c.lineWidth = 3; c.beginPath(); c.moveTo(0, -30); c.lineTo(0, -98); c.stroke();
    c.fillStyle = k.a; c.beginPath(); c.arc(0, -62, 4, 0, 7); c.fill(); c.restore();
    ln(c, -32, -20, -48, 4, k.d, 20); ln(c, -32, -20, -48, 4, k.c, 13);
    // tête + couronne
    ci(c, 0, -42, 19, k.c, k.d, 4);
    poly(c, [[-16, -45], [16, -45], [14, -35], [-14, -35]], '#3a2d25');
    eyes(c, 0, -41, 8, '#ffe66d', 3.5); glow(c, 0, -41, 22, '#ffe66d', 0.4);
    ln(c, -10, -30, 11, -30, '#3a2d25', 3); ln(c, 4, -30, 6, -25, k.c, 2.5);
    poly(c, [[-20, -56], [-24, -78], [-10, -64], [0, -84], [10, -64], [24, -78], [20, -56]], k.a, k.d, 3);
    ci(c, 0, -63, 4, '#ff6b6b', k.d, 1.5); ci(c, -12, -61, 2.6, '#fff'); ci(c, 12, -61, 2.6, '#fff');
    end(c);
  };

  D.dragon_orage = function (c, e, g) {
    const k = begin(c, e, g), t = g.time, flap = Math.sin(t * 2.8) * 0.22;
    // Aura d’orage
    glow(c, 0, -4, 130, k.a, 0.16);
    // grande envergure (visuellement ~10x le héros, masse indépendante)
    c.save(); c.translate(-10, -18); c.rotate(-0.12 + flap);
    giantWing(c, k, 1.2, '#252c60', true, t); c.restore();
    c.save(); c.translate(12, -22); c.rotate(0.1 - flap);
    giantWing(c, k, 1.32, null, false, t); c.restore();
    // queue longue
    c.strokeStyle = k.d; c.lineWidth = 26; c.beginPath(); c.moveTo(-30, 14); c.quadraticCurveTo(-78, 40, -110, 4); c.quadraticCurveTo(-126, -12, -140, 6); c.stroke();
    c.strokeStyle = k.c; c.lineWidth = 18; c.beginPath(); c.moveTo(-30, 14); c.quadraticCurveTo(-78, 40, -110, 4); c.quadraticCurveTo(-126, -12, -140, 6); c.stroke();
    poly(c, [[-140, 6], [-162, 0], [-140, -10]], k.a, k.d, 2.5);
    // corps
    c.beginPath(); c.ellipse(0, 4, 48, 36, 0, 0, 7); c.fillStyle = k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 4.5; c.stroke();
    // plaques pectorales
    c.fillStyle = '#6e83d6'; c.beginPath(); c.ellipse(12, 14, 26, 20, 0, 0, 7); c.fill(); c.strokeStyle = k.d; c.lineWidth = 2.5; c.stroke();
    c.strokeStyle = k.a; c.lineWidth = 3; c.beginPath(); c.moveTo(0, 2); c.lineTo(12, 12); c.lineTo(4, 20); c.lineTo(18, 26); c.stroke(); glow(c, 10, 14, 22, k.a, 0.35);
    // pattes griffues
    for (const [x, dx] of [[-22, -4], [22, 6]]) {
      ln(c, x, 28, x + dx, 48, k.d, 17); ln(c, x, 28, x + dx, 48, k.c, 10);
      poly(c, [[x + dx - 14, 48], [x + dx + 8, 48], [x + dx + 2, 58], [x + dx - 18, 55]], k.c, k.d, 2.5);
    }
    // cou
    poly(c, [[20, -20], [38, -52], [58, -44], [44, -4]], k.c, k.d, 4.5);
    // tête
    poly(c, [[36, -56], [62, -64], [88, -48], [84, -30], [48, -28]], k.c, k.d, 4.5);
    poly(c, [[52, -60], [66, -94], [72, -62]], k.a, k.d, 3.5);
    poly(c, [[64, -64], [84, -90], [82, -60]], k.a, k.d, 3.5);
    // œil électrique
    ci(c, 74, -52, 5.5, '#fff7b0', k.d, 2); glow(c, 74, -52, 20, k.a, 0.6);
    // dents
    poly(c, [[70, -36], [76, -28], [80, -37]], '#fff', k.d, 1.5); poly(c, [[82, -38], [87, -30], [90, -41]], '#fff', k.d, 1.5);
    // arcs électriques autour de la tête
    c.strokeStyle = k.a; c.lineWidth = 2.5; c.shadowColor = k.a; c.shadowBlur = 12;
    for (let i = 0; i < 3; i++) {
      const ph = (t * 2.2 + i * 0.4) % 1; c.globalAlpha = 1 - ph;
      c.beginPath(); c.moveTo(50 + i * 12, -66); c.lineTo(42 + i * 14 - ph * 8, -80); c.lineTo(52 + i * 12, -86 - ph * 6); c.lineTo(44 + i * 12, -100 - ph * 8); c.stroke();
    }
    c.globalAlpha = 1; c.shadowBlur = 0;
    // canon draconique intégré à l’épaule
    c.save(); c.translate(6, -30); c.rotate(0.08);
    c.fillStyle = '#373a57'; c.strokeStyle = k.d; c.lineWidth = 3; c.beginPath(); c.roundRect(-30, -12, 70, 24, 8); c.fill(); c.stroke();
    c.fillStyle = '#555b82'; c.fillRect(26, -9, 26, 18); c.fillStyle = k.a; c.beginPath(); c.ellipse(54, 0, 7, 10, 0, 0, 7); c.fill();
    ci(c, -18, 18, 12, '#2c2f4a', k.d, 2.5); ci(c, -18, 18, 4, k.a);
    c.restore();
    // marques dorsales
    for (let i = 0; i < 4; i++) poly(c, [[-26 + i * 14, -28], [-20 + i * 14, -40 - (i % 2) * 8], [-12 + i * 14, -26]], k.a, k.d, 2);
    end(c);
  };
  function giantWing(c, k, sc, fill, back, t) {
    c.save(); c.scale(sc, sc);
    c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-30, -84, -98, -110); c.quadraticCurveTo(-78, -68, -88, -48); c.quadraticCurveTo(-60, -64, -64, -34); c.quadraticCurveTo(-38, -44, -40, -18); c.quadraticCurveTo(-20, -22, 0, 0); c.closePath();
    c.fillStyle = fill || k.c; c.fill(); c.strokeStyle = k.d; c.lineWidth = 4.5; c.lineJoin = 'round'; c.stroke();
    c.strokeStyle = k.a; c.lineWidth = 3; c.globalAlpha = back ? 0.45 : 0.8;
    c.beginPath(); c.moveTo(-10, -10); c.lineTo(-84, -92); c.moveTo(-20, -14); c.lineTo(-68, -56); c.moveTo(-28, -18); c.lineTo(-54, -36); c.stroke();
    if (!back) {
      const flick = Math.sin(t * 9) * 5;
      c.beginPath(); c.moveTo(-40, -80); c.lineTo(-52, -72 + flick); c.lineTo(-44, -62); c.stroke();
    }
    c.globalAlpha = 1; c.restore();
  }

  D.titan = function (c, e, g) {
    const k = begin(c, e, g), sw = Math.sin(k.p) * 6, t = g.time;
    // jambes
    poly(c, [[-36, 10], [-8, 10], [-10, 34], [-14, 48], [-40, 48], [-34, 32]], k.c, k.d, 4.5);
    poly(c, [[8, 10], [36, 10], [34, 32], [40, 48], [14, 48], [10, 34]], k.c, k.d, 4.5);
    c.fillStyle = '#4d556b'; c.fillRect(-38, 36, 26, 8); c.fillRect(12, 36, 26, 8);
    // torse réacteur
    poly(c, [[-42, -32], [-16, -46], [18, -46], [44, -30], [36, 12], [12, 24], [-14, 24], [-38, 10]], k.c, k.d, 5);
    poly(c, [[-22, -26], [20, -26], [28, -4], [16, 12], [-16, 12], [-28, -4]], '#3b425a', k.d, 3);
    // coeur lumineux
    glow(c, 0, -6, 38, k.a, 0.6); ci(c, 0, -6, 14, '#ff8c9b', k.d, 3); ci(c, 0, -6, 7, '#fff1c1'); ci(c, -4, -10, 3, 'rgba(255,255,255,.7)');
    c.strokeStyle = k.a; c.lineWidth = 3; c.beginPath(); c.moveTo(-20, -20); c.lineTo(-10, -12); c.moveTo(20, -20); c.lineTo(12, -14); c.stroke();
    for (let i = 0; i < 3; i++) ci(c, 34 - i * 0, 18 - i * 0, 0, null);
    // épaulières
    poly(c, [[-44, -30], [-60, -16], [-52, 2], [-34, -8]], k.c, k.d, 4); poly(c, [[44, -30], [60, -16], [52, 2], [34, -8]], k.c, k.d, 4);
    ci(c, -50, -14, 5, k.a); ci(c, 50, -14, 5, k.a);
    // bras + marteau titanesque
    ln(c, 44, -20, 58, 4 - sw * 0.5, k.d, 26); ln(c, 44, -20, 58, 4 - sw * 0.5, k.c, 18);
    c.save(); c.translate(60, 6 - sw * 0.5); c.rotate(0.12 + sw * 0.015);
    ln(c, 0, -26, 0, 22, '#3c3f55', 11);
    c.fillStyle = '#7f88a3'; c.strokeStyle = k.d; c.lineWidth = 4; c.beginPath(); c.roundRect(-30, -86, 60, 54, 10); c.fill(); c.stroke();
    c.fillStyle = '#5b647e'; c.beginPath(); c.roundRect(-22, -80, 20, 42, 5); c.fill(); c.fillStyle = k.a; c.fillRect(-20, -64, 44, 8); glow(c, 0, -58, 36, k.a, 0.35);
    c.fillStyle = '#474d65'; c.beginPath(); c.roundRect(-24, -40, 48, 12, 4); c.fill(); c.restore();
    ln(c, -44, -18, -58, 10 + sw * 0.5, k.d, 26); ln(c, -44, -18, -58, 10 + sw * 0.5, k.c, 18);
    poly(c, [[-66, 10], [-50, 10], [-48, 30], [-58, 24], [-66, 32]], k.c, k.d, 3);
    // tête encastrée
    poly(c, [[-19, -44], [-15, -62], [0, -69], [16, -62], [20, -44], [8, -36], [-8, -36]], k.c, k.d, 4);
    poly(c, [[-12, -54], [13, -54], [10, -44], [-10, -44]], '#131725');
    eyes(c, 0, -50, 7, k.a, 3.5); glow(c, 0, -50, 22, k.a, 0.5);
    // antennes / évents
    ln(c, -12, -63, -16, -76, k.a, 3); ln(c, 12, -63, 16, -76, k.a, 3);
    for (let i = 0; i < 3; i++) { const ph = (t + i * 0.3) % 1; ci(c, -16 + i * 16, -80 - ph * 16, 2 * (1 - ph), k.a); }
    // câbles
    c.strokeStyle = k.d; c.lineWidth = 3; c.beginPath(); c.moveTo(18, -30); c.quadraticCurveTo(34, -10, 30, 18); c.stroke();
    end(c);
  };

  D._default = function (c, e, g) {
    const k = begin(c, e, g);
    ci(c, 0, 0, 36, k.c, k.d, 4); eyes(c, 0, -8, 8, k.a, 3);
    end(c);
  };
  D._helpers = { ln, ci, poly, glow, eyes };
})();
