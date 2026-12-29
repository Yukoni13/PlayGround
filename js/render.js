/* FOOT FIVE — rendu Canvas 2D du stade, des joueurs et du ballon
   Les éléments fixes (stade, pelouse, tribunes, tracés, buts) sont pré-rendus
   dans un calque hors-écran puis recopiés en une seule opération par image. */
(function () {
  'use strict';

  const C = window.F5Config;
  const { FIELD: F, GOAL: G, MATCH: M } = C;
  const PI = Math.PI;
  const TAU = PI * 2;

  const FONT_NUM = '"Barlow Condensed", "Arial Narrow", sans-serif';
  const FONT_DISPLAY = '"Lilita One", "Arial Black", sans-serif';

  function clamp(v, a, b) {
    return v < a ? a : v > b ? b : v;
  }
  function rgba(hex, a) {
    const h = hex.replace('#', '');
    const n = parseInt(
      h.length === 3
        ? h
            .split('')
            .map((c) => c + c)
            .join('')
        : h,
      16
    );
    return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
  }
  function seeded(seed) {
    let s = seed >>> 0;
    return function () {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function parseHex(hex) {
    const h = (hex || '#ffffff').replace('#', '');
    const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
    return [parseInt(full.slice(0, 2), 16), parseInt(full.slice(2, 4), 16), parseInt(full.slice(4, 6), 16)];
  }
  function shade(hex, amt) {
    const [r, g, b] = parseHex(hex);
    const f = (v) => clamp(Math.round(v + (amt < 0 ? v * amt : (255 - v) * amt)), 0, 255);
    return `rgb(${f(r)},${f(g)},${f(b)})`;
  }

  const RIBBON_TEXT = 'FOOT FIVE  ★  ARENA  ★  FOOT FIVE  ★  ARENA  ★  ';

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d', { alpha: false });
      this.staticCanvas = document.createElement('canvas');
      this.staticCtx = this.staticCanvas.getContext('2d', { alpha: false });
      this.staticDirty = true;
      this.staticKitId = null;
      this.cw = 600;
      this.ch = 900;
      this.dpr = 1;
      this.scale = 1;
      this.viewH = 900;
      this.offsetY = 0;
      this.crowdPatterns = [];
      this.speckles = [];
      this.time = 0;
      this.flash = 0;
      this.buildStatic();
      this.resize();
    }

    buildStatic() {
      const rnd = seeded(1337);
      for (let i = 0; i < 380; i++) {
        this.speckles.push({
          x: F.x + rnd() * F.w,
          y: F.y + rnd() * F.h,
          r: 0.6 + rnd() * 1.6,
          a: 0.03 + rnd() * 0.07,
          light: rnd() > 0.5,
        });
      }
      const palette = ['#23394f', '#2e4f66', '#1a2c3c', '#3a6078', '#d9ff43', '#2ee6c5', '#f6f1e2', '#ff5a5f', '#ffd447', '#8b6cff'];
      for (let row = 0; row < 8; row++) {
        let x = -12 + rnd() * 8;
        while (x < 612) {
          const pal = rnd() < 0.72 ? palette[(rnd() * 4) | 0] : palette[4 + ((rnd() * 6) | 0)];
          this.crowdPatterns.push({
            row,
            x,
            y: row * 8 + (rnd() - 0.5) * 3,
            w: 5 + rnd() * 3.2,
            h: 4 + rnd() * 2,
            c: pal,
            a: 0.45 + rnd() * 0.5,
          });
          x += 7 + rnd() * 5;
        }
      }
    }

    resize() {
      const rect = this.canvas.getBoundingClientRect();
      const cw = Math.max(240, rect.width || window.innerWidth);
      const ch = Math.max(360, rect.height || window.innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.cw = cw;
      this.ch = ch;
      this.dpr = dpr;
      this.canvas.width = Math.round(cw * dpr);
      this.canvas.height = Math.round(ch * dpr);
      this.scale = cw / C.W;
      this.viewH = ch / this.scale;
      this.offsetY = (this.viewH - C.H) / 2;
      this.staticDirty = true;
    }

    /* ============================================================ */
    /* Calque statique                                               */
    /* ============================================================ */

    ensureStatic(engine) {
      if (!this.staticDirty && this.staticKitId === engine.kit.id) return;
      this.staticDirty = false;
      this.staticKitId = engine.kit.id;
      const c = this.staticCanvas;
      c.width = this.canvas.width;
      c.height = this.canvas.height;
      const g = this.staticCtx;
      const s = this.dpr * this.scale;
      g.setTransform(s, 0, 0, s, 0, 0);

      this.paintBackdrop(g, engine);
      g.save();
      g.translate(0, this.offsetY);
      this.paintRim(g, engine);
      this.paintField(g, engine);
      this.paintGoals(g, engine);
      this.paintMarkings(g);
      g.restore();
      this.paintVignette(g);
    }

    paintBackdrop(ctx, engine) {
      const vh = this.viewH;
      const oy = this.offsetY;
      const accent = engine.kit.ui;

      const bg = ctx.createLinearGradient(0, 0, 0, vh);
      bg.addColorStop(0, '#06151f');
      bg.addColorStop(0.45, '#071c27');
      bg.addColorStop(1, '#040e15');
      ctx.fillStyle = bg;
      ctx.fillRect(0, 0, 600, vh);

      const glow = (x, y, r, color) => {
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, color);
        g.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g;
        ctx.fillRect(x - r, y - r, r * 2, r * 2);
      };
      glow(40, oy + 10, 300, rgba(accent, 0.13));
      glow(570, oy + 30, 320, 'rgba(46,230,197,0.11)');
      glow(300, vh - 40, 380, 'rgba(46,230,197,0.06)');

      ctx.save();
      ctx.translate(0, oy);
      const yMin = -oy;
      const yMax = vh - oy;
      this.paintCrowdBand(ctx, yMin, 56, true);
      this.paintCrowdBand(ctx, 846, yMax, false);
      ctx.restore();

      // Assombrissement bas pour les contrôles
      if (vh - oy > 880) {
        const low = ctx.createLinearGradient(0, vh - 190, 0, vh);
        low.addColorStop(0, 'rgba(3,10,15,0)');
        low.addColorStop(1, 'rgba(3,10,15,0.72)');
        ctx.fillStyle = low;
        ctx.fillRect(0, vh - 190, 600, 190);
      }

      // Assombrissement haut pour le scoreboard
      const topH = Math.max(90, oy + 105);
      const top = ctx.createLinearGradient(0, 0, 0, topH);
      top.addColorStop(0, 'rgba(3,10,15,0.82)');
      top.addColorStop(1, 'rgba(3,10,15,0)');
      ctx.fillStyle = top;
      ctx.fillRect(0, 0, 600, topH);
    }

    paintCrowdBand(ctx, y0, y1, top) {
      const h = y1 - y0;
      if (h <= 4) return;
      const g = ctx.createLinearGradient(0, y0, 0, y1);
      if (top) {
        g.addColorStop(0, '#081a25');
        g.addColorStop(1, '#0b2433');
      } else {
        g.addColorStop(0, '#0b2433');
        g.addColorStop(1, '#071722');
      }
      ctx.fillStyle = g;
      ctx.fillRect(0, y0, 600, h);
      const rows = Math.max(1, Math.floor(h / 7.4));
      for (const d of this.crowdPatterns) {
        if (d.row >= rows + 1) continue;
        const y = top ? y1 - 6 - d.row * 7.4 : y0 + 5 + d.row * 7.4;
        if (y < y0 - 3 || y > y1 + 3) continue;
        ctx.globalAlpha = d.a;
        ctx.fillStyle = d.c;
        this.roundRect(ctx, d.x, y, d.w, d.h, 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      // Petits spots de projecteurs sur la foule
      ctx.fillStyle = 'rgba(255,255,255,0.05)';
      for (let x = 20; x < 600; x += 96) ctx.fillRect(x, y0, 46, h);
    }

    paintRim(ctx, engine) {
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 8;
      const rim = ctx.createLinearGradient(0, 50, 0, 850);
      rim.addColorStop(0, '#14394d');
      rim.addColorStop(0.5, '#0c293b');
      rim.addColorStop(1, '#081f2e');
      ctx.fillStyle = rim;
      this.roundRect(ctx, 24, 50, 552, 800, 24);
      ctx.fill();
      ctx.restore();

      this.roundRect(ctx, 24, 50, 552, 800, 24);
      ctx.strokeStyle = 'rgba(217,255,67,0.34)';
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Rubans LED (texte fixe ; le défilement est animé par-dessus)
      ctx.save();
      ctx.beginPath();
      ctx.rect(50, 53, 500, 12);
      ctx.clip();
      ctx.font = `700 9px ${FONT_NUM}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = 'rgba(246,241,226,0.5)';
      const w = ctx.measureText(RIBBON_TEXT).width;
      for (let x = 56; x < 580; x += w) ctx.fillText(RIBBON_TEXT, x, 59.5);
      ctx.restore();

      // Petits pixels LED latéraux
      for (let y = 78; y < 826; y += 16) {
        ctx.fillStyle = 'rgba(217,255,67,0.4)';
        ctx.fillRect(31, y, 2.4, 8);
        ctx.fillStyle = 'rgba(46,230,197,0.35)';
        ctx.fillRect(566.6, y + 8, 2.4, 8);
      }
    }

    paintField(ctx, engine) {
      ctx.save();
      this.roundRect(ctx, F.x, F.y, F.w, F.h, 16);
      ctx.clip();

      const base = ctx.createLinearGradient(0, F.y, 0, F.y2);
      base.addColorStop(0, '#0f6d4c');
      base.addColorStop(0.5, '#0d7f56');
      base.addColorStop(1, '#0b6f4c');
      ctx.fillStyle = base;
      ctx.fillRect(F.x, F.y, F.w, F.h);

      const bands = 10;
      const bh = F.h / bands;
      for (let i = 0; i < bands; i++) {
        ctx.fillStyle = i % 2 === 0 ? 'rgba(255,255,255,0.045)' : 'rgba(0,25,18,0.09)';
        ctx.fillRect(F.x, F.y + i * bh, F.w, bh + 0.5);
      }

      const light = ctx.createRadialGradient(300, 430, 30, 300, 450, 420);
      light.addColorStop(0, 'rgba(210,255,220,0.12)');
      light.addColorStop(0.55, 'rgba(210,255,220,0.03)');
      light.addColorStop(1, 'rgba(0,0,0,0.16)');
      ctx.fillStyle = light;
      ctx.fillRect(F.x, F.y, F.w, F.h);

      for (const s of this.speckles) {
        ctx.fillStyle = s.light ? `rgba(255,255,255,${s.a})` : `rgba(0,30,20,${s.a + 0.04})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, TAU);
        ctx.fill();
      }

      const side = ctx.createLinearGradient(F.x, 0, F.x + 70, 0);
      side.addColorStop(0, 'rgba(0,20,14,0.26)');
      side.addColorStop(1, 'rgba(0,20,14,0)');
      ctx.fillStyle = side;
      ctx.fillRect(F.x, F.y, 70, F.h);
      const side2 = ctx.createLinearGradient(F.x2, 0, F.x2 - 70, 0);
      side2.addColorStop(0, 'rgba(0,20,14,0.26)');
      side2.addColorStop(1, 'rgba(0,20,14,0)');
      ctx.fillStyle = side2;
      ctx.fillRect(F.x2 - 70, F.y, 70, F.h);

      // Teinte du club à domicile
      const tint = ctx.createRadialGradient(300, 800, 20, 300, 800, 310);
      tint.addColorStop(0, rgba(engine.kit.ui, 0.09));
      tint.addColorStop(1, rgba(engine.kit.ui, 0));
      ctx.fillStyle = tint;
      ctx.fillRect(F.x, F.y, F.w, F.h);

      ctx.restore();
    }

    paintMarkings(ctx) {
      ctx.save();
      ctx.strokeStyle = 'rgba(246,244,232,0.86)';
      ctx.lineWidth = 2.8;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      this.roundRect(ctx, F.x + 1.4, F.y + 1.4, F.w - 2.8, F.h - 2.8, 15);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(F.x, 450);
      ctx.lineTo(F.x2, 450);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(300, 450, 64, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(300, 450, 4, 0, TAU);
      ctx.fillStyle = 'rgba(246,244,232,0.9)';
      ctx.fill();

      // Logo central stylisé (éclair)
      ctx.save();
      ctx.translate(300, 450);
      ctx.strokeStyle = 'rgba(246,244,232,0.18)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 46, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = 'rgba(246,244,232,0.16)';
      ctx.beginPath();
      ctx.moveTo(6, -30);
      ctx.lineTo(-16, 4);
      ctx.lineTo(-2, 4);
      ctx.lineTo(-9, 30);
      ctx.lineTo(16, -6);
      ctx.lineTo(2, -6);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Surfaces
      const boxW = 300;
      const boxX = 300 - boxW / 2;
      const depth = 114;
      ctx.strokeRect(boxX, F.y, boxW, depth);
      ctx.strokeRect(boxX, F.y2 - depth, boxW, depth);
      ctx.strokeRect(228, F.y, 144, 46);
      ctx.strokeRect(228, F.y2 - 46, 144, 46);

      for (const py of [F.y + 86, F.y2 - 86]) {
        ctx.beginPath();
        ctx.arc(300, py, 3.2, 0, TAU);
        ctx.fillStyle = 'rgba(246,244,232,0.9)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(300, F.y + 86, 62, 0.48, PI - 0.48);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(300, F.y2 - 86, 62, PI + 0.48, TAU - 0.48);
      ctx.stroke();

      // Arcs de coin
      const cr = 15;
      const corners = [
        [F.x, F.y, 0, PI / 2],
        [F.x2, F.y, PI / 2, PI],
        [F.x2, F.y2, PI, PI * 1.5],
        [F.x, F.y2, PI * 1.5, TAU],
      ];
      for (const [cx, cy, a0, a1] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, cr, a0 + 0.02, a1 - 0.02);
        ctx.stroke();
      }
      ctx.restore();
    }

    paintGoals(ctx) {
      for (const top of [true, false]) {
        const netTop = top ? G.topNet : F.y2;
        const netBottom = top ? F.y : G.bottomNet;
        const netH = netBottom - netTop;

        const ng = ctx.createLinearGradient(0, netTop, 0, netBottom);
        ng.addColorStop(0, 'rgba(4,18,27,0.86)');
        ng.addColorStop(1, 'rgba(8,30,42,0.72)');
        ctx.fillStyle = ng;
        ctx.fillRect(G.x1, netTop, G.w, netH);

        ctx.save();
        ctx.beginPath();
        ctx.rect(G.x1, netTop, G.w, netH);
        ctx.clip();
        ctx.strokeStyle = 'rgba(240,245,240,0.3)';
        ctx.lineWidth = 1;
        for (let x = G.x1; x <= G.x2; x += 9.25) {
          ctx.beginPath();
          ctx.moveTo(x, netTop);
          ctx.lineTo(x, netBottom);
          ctx.stroke();
        }
        for (let y = netTop; y <= netBottom; y += 8.2) {
          ctx.beginPath();
          ctx.moveTo(G.x1, y);
          ctx.lineTo(G.x2, y);
          ctx.stroke();
        }
        ctx.strokeStyle = 'rgba(240,245,240,0.09)';
        for (let x = G.x1 - netH; x < G.x2; x += 18) {
          ctx.beginPath();
          ctx.moveTo(x, netBottom);
          ctx.lineTo(x + netH, netTop);
          ctx.stroke();
        }
        ctx.restore();

        // Montants
        ctx.strokeStyle = '#f7f5ea';
        ctx.lineCap = 'round';
        ctx.lineWidth = 5.4;
        const backTop = top ? G.topNet : F.y2;
        const backBot = top ? F.y : G.bottomNet;
        ctx.beginPath();
        ctx.moveTo(G.x1, backBot);
        ctx.lineTo(G.x1, backTop);
        ctx.lineTo(G.x2, backTop);
        ctx.lineTo(G.x2, backBot);
        ctx.stroke();
      }
    }

    paintVignette(ctx) {
      const vh = this.viewH;
      const g = ctx.createRadialGradient(300, vh / 2, vh * 0.36, 300, vh / 2, vh * 0.76);
      g.addColorStop(0, 'rgba(0,0,0,0)');
      g.addColorStop(1, 'rgba(0,8,14,0.36)');
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, 600, vh);
    }

    /* ============================================================ */
    /* Rendu par image                                               */
    /* ============================================================ */

    render(engine, dt, opts = {}) {
      this.ensureStatic(engine);
      const ctx = this.ctx;
      const t = (this.time += dt || 0);
      const dpr = this.dpr;
      const scale = this.scale;

      this.flash = Math.max(0, this.flash - (dt || 0) * 2.6);
      const shake = engine.shake || 0;
      const sx = shake > 0.01 ? (Math.random() * 2 - 1) * 7 * shake : 0;
      const sy = shake > 0.01 ? (Math.random() * 2 - 1) * 7 * shake : 0;

      // Calque statique (pixels physiques)
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      if (shake > 0.01) {
        ctx.fillStyle = '#04121b';
        ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        ctx.drawImage(this.staticCanvas, Math.round(sx * scale * dpr), Math.round(sy * scale * dpr));
      } else {
        ctx.drawImage(this.staticCanvas, 0, 0);
      }

      // Monde dynamique
      ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
      ctx.save();
      ctx.translate(sx, this.offsetY + sy);

      this.drawRibbonFx(ctx, t);
      this.drawFieldFx(ctx, t, engine);
      this.drawGoalFx(ctx, t, engine);
      this.drawAimGuide(ctx, t, engine);
      this.drawPassTarget(ctx, t, engine);
      this.drawGroundParticles(ctx, engine);
      this.drawBallShadow(ctx, engine);

      const ps = engine.players.slice().sort((a, b) => a.y - b.y);
      const sel = engine.selected;
      const playing = engine.phase === 'play' || engine.phase === 'countdown';
      if (playing) {
        for (const p of ps) {
          if (p === sel) this.drawSelectedRing(ctx, p, t, engine);
        }
      }
      for (const p of ps) this.drawPlayer(ctx, p, t, engine);
      this.drawBall(ctx, t, engine);
      this.drawAirParticles(ctx, engine);

      ctx.restore();

      // Flash plein écran
      if (this.flash > 0.01) {
        ctx.setTransform(dpr * scale, 0, 0, dpr * scale, 0, 0);
        ctx.fillStyle = `rgba(255,255,255,${this.flash * 0.55})`;
        ctx.fillRect(0, 0, 600, this.viewH);
      }
    }

    triggerFlash(strength) {
      this.flash = Math.max(this.flash, strength == null ? 1 : strength);
    }

    drawRibbonFx(ctx, t) {
      // Ruban supérieur défilant
      ctx.save();
      ctx.beginPath();
      ctx.rect(50, 53, 500, 12);
      ctx.clip();
      ctx.font = `700 9px ${FONT_NUM}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0c293b';
      ctx.fillRect(50, 53, 500, 12);
      ctx.fillStyle = 'rgba(246,241,226,0.6)';
      const w = ctx.measureText(RIBBON_TEXT).width;
      const off = (t * 26) % w;
      for (let x = 50 - off; x < 580; x += w) ctx.fillText(RIBBON_TEXT, x, 59.5);
      ctx.restore();

      ctx.save();
      ctx.beginPath();
      ctx.rect(50, 837, 500, 12);
      ctx.clip();
      ctx.font = `700 9px ${FONT_NUM}`;
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#0a2333';
      ctx.fillRect(50, 837, 500, 12);
      ctx.fillStyle = 'rgba(246,241,226,0.55)';
      const off2 = ((t * -22) % w + w) % w;
      for (let x = 50 - off2 - w; x < 580; x += w) ctx.fillText(RIBBON_TEXT, x, 843.5);
      ctx.restore();
    }

    drawFieldFx(ctx, t, engine) {
      if (!engine.golden) return;
      ctx.save();
      this.roundRect(ctx, F.x, F.y, F.w, F.h, 16);
      ctx.clip();
      const pulse = 0.07 + 0.05 * Math.sin(t * 6);
      const gg = ctx.createLinearGradient(0, F.y, 0, F.y2);
      gg.addColorStop(0, `rgba(255,212,71,${pulse + 0.05})`);
      gg.addColorStop(0.5, 'rgba(255,212,71,0)');
      gg.addColorStop(1, `rgba(255,212,71,${pulse + 0.05})`);
      ctx.fillStyle = gg;
      ctx.fillRect(F.x, F.y, F.w, F.h);
      ctx.restore();
    }

    drawGoalFx(ctx, t, engine) {
      if (engine.phase !== 'celebrate' || engine.celebTeam == null) return;
      const top = engine.celebTeam === 0; // les Éclairs marquent en haut
      const accent = top ? engine.kit.ui : '#ff5a3d';
      const lineY = top ? F.y : F.y2;
      const backY = top ? G.topNet : G.bottomNet;

      ctx.save();
      const halo = ctx.createRadialGradient(300, lineY, 10, 300, lineY, 150);
      halo.addColorStop(0, rgba(accent, 0.45));
      halo.addColorStop(1, rgba(accent, 0));
      ctx.fillStyle = halo;
      ctx.fillRect(G.x1 - 110, lineY - 90, G.w + 220, 180);

      // Cadre lumineux
      const pulse = 0.55 + 0.45 * Math.sin(t * 16);
      ctx.strokeStyle = rgba(accent, 0.55 + 0.4 * pulse);
      ctx.lineCap = 'round';
      ctx.lineWidth = 5.4;
      ctx.beginPath();
      ctx.moveTo(G.x1, lineY);
      ctx.lineTo(G.x1, backY);
      ctx.lineTo(G.x2, backY);
      ctx.lineTo(G.x2, lineY);
      ctx.stroke();

      // Filet qui ondule
      ctx.beginPath();
      ctx.rect(G.x1, Math.min(lineY, backY), G.w, Math.abs(backY - lineY));
      ctx.clip();
      ctx.strokeStyle = rgba(accent, 0.5);
      ctx.lineWidth = 1.2;
      const sway = Math.sin(t * 20) * 2.2;
      for (let x = G.x1; x <= G.x2; x += 9.25) {
        ctx.beginPath();
        ctx.moveTo(x, backY);
        ctx.quadraticCurveTo(x + sway, (backY + lineY) / 2, x, lineY);
        ctx.stroke();
      }
      ctx.restore();
    }

    /* ============================================================ */
    /* Joueurs                                                       */
    /* ============================================================ */

    drawSelectedRing(ctx, p, t, engine) {
      const ui = engine.kit.ui;
      const pulse = 0.5 + 0.5 * Math.sin(t * 7);
      ctx.save();
      ctx.translate(p.x, p.y + 4);
      // Halo extérieur (deux traits fins, pas de shadowBlur)
      ctx.strokeStyle = rgba(ui, 0.22 + pulse * 0.1);
      ctx.lineWidth = 6.5;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21 + pulse * 1.5, 13 + pulse, 0, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = ui;
      ctx.lineWidth = 2.2;
      ctx.beginPath();
      ctx.ellipse(0, 0, 21 + pulse * 1.5, 13 + pulse, 0, 0, TAU);
      ctx.stroke();
      ctx.fillStyle = rgba(ui, 0.16 + pulse * 0.08);
      ctx.beginPath();
      ctx.ellipse(0, 0, 21, 13, 0, 0, TAU);
      ctx.fill();
      ctx.restore();

      // Chevron au-dessus de la tête
      const bob = Math.sin(t * 6.5) * 2.2;
      ctx.save();
      ctx.translate(p.x, p.y - 35 + bob);
      ctx.fillStyle = ui;
      ctx.strokeStyle = 'rgba(6,20,29,0.85)';
      ctx.lineWidth = 2.6;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      ctx.moveTo(-6.5, -5);
      ctx.lineTo(0, 3);
      ctx.lineTo(6.5, -5);
      ctx.lineTo(0, -1.5);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    }

    drawPlayer(ctx, p, t, engine) {
      const kit = p.kit;
      const sliding = p.slideT > 0;
      const stunned = p.stun > 0.05 && !sliding;
      const speed = Math.hypot(p.vx, p.vy);
      const moving = speed > 18 && !sliding;
      const swing = moving ? Math.sin(p.runPhase * 2) * 4.2 : 0;
      const legA = moving ? Math.sin(p.runPhase * 2) * 4.8 : 0;
      const legB = -legA;
      const bob = moving ? Math.abs(Math.sin(p.runPhase * 2)) * 1.4 : 0;

      // Ombre
      ctx.fillStyle = sliding ? 'rgba(0,0,0,0.18)' : 'rgba(0,0,0,0.3)';
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 5, sliding ? 21 : 15, sliding ? 8 : 8.5, 0, 0, TAU);
      ctx.fill();

      ctx.save();
      ctx.translate(p.x, p.y - bob);
      ctx.rotate(p.dir + PI / 2);
      if (sliding) {
        ctx.rotate(-0.95);
        ctx.scale(1.06, 0.9);
      }

      ctx.lineJoin = 'round';

      // Jambes / chaussures
      for (let i = 0; i < 2; i++) {
        const lx = i === 0 ? -5.6 : 5.6;
        const off = i === 0 ? legA : legB;
        ctx.fillStyle = '#f1c9a5';
        ctx.beginPath();
        ctx.ellipse(lx, 7 + off * 0.55, 3.4, 5.2, 0, 0, TAU);
        ctx.fill();
        ctx.fillStyle = '#101a22';
        ctx.beginPath();
        ctx.ellipse(lx, 12.2 + off, 3.9, 3.4, 0, 0, TAU);
        ctx.fill();
        if (!p.isGK) {
          ctx.fillStyle = kit.ui || '#f6f1e2';
          ctx.fillRect(lx - 3, 13.4 + off, 6, 1.4);
        }
      }

      // Manches / bras
      for (const side of [-1, 1]) {
        const sw = swing * side * 0.6;
        ctx.fillStyle = kit.primary;
        ctx.beginPath();
        ctx.ellipse(side * 12.3, -1 + sw, 4.4, 6.2, side * 0.35, 0, TAU);
        ctx.fill();
        ctx.fillStyle = p.isGK ? kit.secondary || kit.accent : p.skin;
        ctx.beginPath();
        ctx.arc(side * 13.6, 4.2 + sw, p.isGK ? 3.5 : 2.9, 0, TAU);
        ctx.fill();
      }

      // Torse
      ctx.fillStyle = kit.primary;
      this.roundRect(ctx, -12, -11, 24, 27, 9);
      ctx.fill();
      ctx.save();
      this.roundRect(ctx, -12, -11, 24, 27, 9);
      ctx.clip();
      // Ombre bas du torse
      ctx.fillStyle = 'rgba(0,0,0,0.14)';
      ctx.fillRect(-12, 7.5, 24, 9);
      // Col
      ctx.fillStyle = kit.accent || '#ffffff';
      ctx.fillRect(-12, -11, 24, 3.2);
      // Manches / flancs
      ctx.fillStyle = rgba(kit.secondary, 0.95);
      ctx.fillRect(6.6, -11, 6, 27);
      ctx.fillStyle = rgba(kit.secondary, 0.5);
      ctx.fillRect(-12, -11, 3.6, 27);
      ctx.restore();

      // Contour du torse
      ctx.strokeStyle = 'rgba(4,16,24,0.35)';
      ctx.lineWidth = 1.3;
      this.roundRect(ctx, -12, -11, 24, 27, 9);
      ctx.stroke();

      // Numéro
      ctx.fillStyle = kit.number || '#ffffff';
      ctx.font = `400 12px ${FONT_DISPLAY}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(String(p.number), -0.6, 2.2);

      // Tête
      const hx = 0;
      const hy = -12.5;
      ctx.fillStyle = shade(p.skin, -0.18);
      ctx.beginPath();
      ctx.arc(hx, hy + 6.5, 4.2, 0, TAU);
      ctx.fill();
      ctx.fillStyle = p.skin;
      ctx.beginPath();
      ctx.arc(hx, hy, 8.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = 'rgba(4,16,24,0.3)';
      ctx.lineWidth = 1.2;
      ctx.stroke();
      // Petit reflet sur le visage
      ctx.fillStyle = 'rgba(255,255,255,0.13)';
      ctx.beginPath();
      ctx.ellipse(hx - 2.8, hy - 1.6, 3.4, 2.6, -0.4, 0, TAU);
      ctx.fill();

      // Coiffure (calotte vers l'avant)
      ctx.fillStyle = p.hair;
      ctx.beginPath();
      ctx.arc(hx, hy, 8.75, PI * 0.98, TAU * 1.01);
      ctx.quadraticCurveTo(hx + 5, hy - 1.5, hx + 0.5, hy - 2.2);
      ctx.quadraticCurveTo(hx - 4.5, hy - 2, hx - 8.75, hy + 0.2);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.ellipse(hx - 2.6, hy - 5.4, 4.2, 2.6, -0.35, 0, TAU);
      ctx.fill();

      // Yeux
      ctx.fillStyle = 'rgba(15,20,26,0.72)';
      ctx.beginPath();
      ctx.arc(hx - 3.1, hy + 2.4, 1.05, 0, TAU);
      ctx.arc(hx + 3.1, hy + 2.4, 1.05, 0, TAU);
      ctx.fill();

      // Gants du gardien
      if (p.isGK) {
        ctx.fillStyle = kit.secondary || '#0a2230';
        ctx.beginPath();
        ctx.arc(-14.2, 5, 4.6, 0, TAU);
        ctx.arc(14.2, 5, 4.6, 0, TAU);
        ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,0.25)';
        ctx.beginPath();
        ctx.arc(-15.2, 4, 1.8, 0, TAU);
        ctx.arc(13.2, 4, 1.8, 0, TAU);
        ctx.fill();
      }

      ctx.restore();

      // Étoiles d'étourdissement
      if (stunned) {
        ctx.save();
        ctx.translate(p.x, p.y - 30);
        ctx.fillStyle = '#ffd447';
        for (let i = 0; i < 3; i++) {
          const a = t * 6 + (i * TAU) / 3;
          this.drawPolygon(ctx, Math.cos(a) * 11, Math.sin(a) * 4.5, 3.6, 5, -PI / 2);
          ctx.fill();
        }
        ctx.restore();
      }

      // Anneau de réception
      if (p.receiveAssist > 0 && !p.hasBall && !p.isGK && engine.ball.passTo === p) {
        const pulse = 0.5 + 0.5 * Math.sin(t * 12);
        ctx.strokeStyle = rgba(engine.kit.ui, 0.45 + 0.35 * pulse);
        ctx.lineWidth = 2.2;
        ctx.beginPath();
        ctx.ellipse(p.x, p.y + 4, 19 + pulse * 3, 11 + pulse * 2, 0, 0, TAU);
        ctx.stroke();
      }

      // Jauge de charge (tir)
      if (p === engine.selected && engine.charging && engine.charge > 0) {
        ctx.save();
        ctx.translate(p.x, p.y - 2);
        const r = 24;
        const charge = clamp(engine.charge, 0, 1);
        ctx.lineWidth = 4.4;
        ctx.lineCap = 'round';
        ctx.strokeStyle = 'rgba(4,16,24,0.55)';
        ctx.beginPath();
        ctx.arc(0, 0, r, -PI / 2, -PI / 2 + TAU);
        ctx.stroke();
        ctx.strokeStyle = charge > 0.86 ? '#ff5a3d' : engine.kit.ui;
        ctx.beginPath();
        ctx.arc(0, 0, r, -PI / 2, -PI / 2 + TAU * charge);
        ctx.stroke();
        ctx.restore();
      }
    }

    /* ============================================================ */
    /* Ballon                                                        */
    /* ============================================================ */

    ballScreenY(b) {
      return b.y - b.z * 0.52;
    }

    drawBallShadow(ctx, engine) {
      const b = engine.ball;
      const k = clamp(1 - b.z / 170, 0.35, 1);
      ctx.fillStyle = `rgba(0,0,0,${0.34 * k})`;
      ctx.beginPath();
      ctx.ellipse(b.x, b.y + 3, 8.6 * k + 1.5, 5 * k + 1, 0, 0, TAU);
      ctx.fill();
    }

    drawBall(ctx, t, engine) {
      const b = engine.ball;
      const r = M.ballRadius;
      const by = this.ballScreenY(b);

      // Traînée
      if (b.trail && b.trail.length > 1) {
        ctx.save();
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.strokeStyle = 'rgba(255,244,180,0.26)';
        ctx.lineWidth = 8;
        ctx.beginPath();
        ctx.moveTo(b.trail[0].x, this.ballScreenY(b.trail[0]));
        for (let i = 1; i < b.trail.length; i++) ctx.lineTo(b.trail[i].x, this.ballScreenY(b.trail[i]));
        ctx.stroke();
        ctx.strokeStyle = 'rgba(255,252,230,0.5)';
        ctx.lineWidth = 3;
        ctx.stroke();
        ctx.restore();
      }

      // Halo léger
      ctx.fillStyle = 'rgba(255,250,220,0.12)';
      ctx.beginPath();
      ctx.arc(b.x, by, 15, 0, TAU);
      ctx.fill();

      ctx.save();
      ctx.translate(b.x, by);
      ctx.rotate(b.rot);

      // Corps du ballon
      ctx.fillStyle = '#f7f3e6';
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.fill();

      // Motif
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, r - 0.4, 0, TAU);
      ctx.clip();
      ctx.fillStyle = '#132433';
      this.drawPolygon(ctx, 0, 0, 3.4, 5, PI / 5);
      ctx.fill();
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 - PI / 2;
        this.drawPolygon(ctx, Math.cos(a) * 10.6, Math.sin(a) * 10.6, 4.2, 5, a + PI / 5);
        ctx.fill();
      }
      ctx.strokeStyle = '#132433';
      ctx.lineWidth = 1.2;
      for (let i = 0; i < 5; i++) {
        const a = (i * TAU) / 5 - PI / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * 3.3, Math.sin(a) * 3.3);
        ctx.lineTo(Math.cos(a) * 6.8, Math.sin(a) * 6.8);
        ctx.stroke();
      }
      // Ombre basse
      ctx.fillStyle = 'rgba(20,32,40,0.16)';
      ctx.beginPath();
      ctx.arc(2.2, 2.6, r, 0, TAU);
      ctx.fill();
      // Reflet
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath();
      ctx.ellipse(-r * 0.36, -r * 0.42, r * 0.32, r * 0.19, -0.6, 0, TAU);
      ctx.fill();
      ctx.restore();

      ctx.strokeStyle = 'rgba(10,25,36,0.5)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    /* ============================================================ */
    /* Aides au tir / à la passe                                     */
    /* ============================================================ */

    drawAimGuide(ctx, t, engine) {
      if (!engine.charging || engine.phase !== 'play') return;
      const p = engine.selected;
      if (!p || engine.ball.owner !== p) return;
      const plan = engine.getShotPlan(p, true);
      const tx = plan.aimX;
      const ty = plan.goalY;

      ctx.save();
      ctx.lineCap = 'round';
      const mx = (p.x + tx) / 2;
      const my = (p.y + ty) / 2;
      const steps = 18;
      ctx.setLineDash([2, 8]);
      ctx.lineDashOffset = -t * 40;
      ctx.lineWidth = 3.2;
      ctx.strokeStyle = 'rgba(255,255,255,0.75)';
      ctx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const u = i / steps;
        const x = (1 - u) * (1 - u) * p.x + 2 * (1 - u) * u * mx + u * u * tx;
        const y = (1 - u) * (1 - u) * (p.y - 8) + 2 * (1 - u) * u * my + u * u * ty;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      const pulse = 0.5 + 0.5 * Math.sin(t * 11);
      const rr = 11 + pulse * 2.4;
      const col = engine.charge > 0.86 ? '#ff5a3d' : engine.kit.ui;
      ctx.strokeStyle = rgba(col, 0.28);
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(tx, ty, rr, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = col;
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.arc(tx, ty, rr, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(tx - 4.5, ty);
      ctx.lineTo(tx + 4.5, ty);
      ctx.moveTo(tx, ty - 4.5);
      ctx.lineTo(tx, ty + 4.5);
      ctx.stroke();
      ctx.restore();
    }

    drawPassTarget(ctx, t, engine) {
      const b = engine.ball;
      if (b.owner || !b.passTo || b.passFlight <= 0) return;
      const p = b.passTo;
      const pulse = 0.5 + 0.5 * Math.sin(t * 10);
      const ui = p.team === 0 ? engine.kit.ui : engine.awayKit.ui;
      ctx.save();
      ctx.strokeStyle = rgba(ui, 0.45 + 0.35 * pulse);
      ctx.lineWidth = 2.2;
      ctx.setLineDash([4, 5]);
      ctx.lineDashOffset = -t * 26;
      ctx.beginPath();
      ctx.ellipse(p.x, p.y + 5, 22 + pulse * 4, 13 + pulse * 2.5, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    /* ============================================================ */
    /* Particules                                                    */
    /* ============================================================ */

    drawGroundParticles(ctx, engine) {
      for (const p of engine.particles) {
        if (p.type !== 'grass') continue;
        const life = clamp(p.life / p.maxLife, 0, 1);
        ctx.save();
        ctx.globalAlpha = Math.min(1, life * 1.6);
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot || 0);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
        ctx.restore();
      }
    }

    drawAirParticles(ctx, engine) {
      for (const p of engine.particles) {
        if (p.type === 'grass') continue;
        const life = clamp(p.life / p.maxLife, 0, 1);
        if (p.type === 'spark') {
          const fx = p.x - (p.vx || 0) * 0.028;
          const fy = p.y - (p.vy || 0) * 0.028;
          ctx.save();
          ctx.globalAlpha = Math.min(1, life * 1.7);
          ctx.lineCap = 'round';
          ctx.strokeStyle = p.color;
          ctx.lineWidth = p.size * 1.9;
          ctx.globalAlpha = Math.min(1, life * 1.7) * 0.3;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.globalAlpha = Math.min(1, life * 1.7);
          ctx.lineWidth = p.size * 0.85;
          ctx.beginPath();
          ctx.moveTo(fx, fy);
          ctx.lineTo(p.x, p.y);
          ctx.stroke();
          ctx.restore();
        } else if (p.type === 'confetti') {
          const px = p.x + Math.sin(p.phase + (p.maxLife - p.life) * 7) * 10 * p.sway;
          ctx.save();
          ctx.globalAlpha = clamp(life * 2.2, 0, 1);
          ctx.translate(px, p.y);
          ctx.rotate(p.rot);
          const squash = Math.abs(Math.sin(p.rot * 1.7 + p.phase));
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.w / 2, (-p.h * (0.35 + 0.65 * squash)) / 2, p.w, p.h * (0.35 + 0.65 * squash));
          ctx.restore();
        }
      }
      ctx.globalAlpha = 1;
    }

    /* ============================================================ */
    /* Utilitaires                                                   */
    /* ============================================================ */

    roundRect(ctx, x, y, w, h, r) {
      // Tracé manuel : compatible avec les navigateurs mobiles sans CanvasRenderingContext2D.roundRect.
      const rr = Math.max(0, Math.min(r, w / 2, h / 2));
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.lineTo(x + w - rr, y);
      ctx.arcTo(x + w, y, x + w, y + rr, rr);
      ctx.lineTo(x + w, y + h - rr);
      ctx.arcTo(x + w, y + h, x + w - rr, y + h, rr);
      ctx.lineTo(x + rr, y + h);
      ctx.arcTo(x, y + h, x, y + h - rr, rr);
      ctx.lineTo(x, y + rr);
      ctx.arcTo(x, y, x + rr, y, rr);
      ctx.closePath();
    }

    drawPolygon(ctx, cx, cy, r, n, rot) {
      ctx.beginPath();
      for (let i = 0; i < n; i++) {
        const a = rot + (i * TAU) / n;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
    }
  }

  window.F5Renderer = Renderer;
})();
