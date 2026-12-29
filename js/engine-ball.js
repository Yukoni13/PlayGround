/* FOOT FIVE — ballon, buts, tacles, ramassage et particules */
(function () {
  'use strict';

  const C = window.F5Config;
  const { FIELD: F, GOAL: G, MATCH: M } = C;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);

  const P = window.F5Engine.prototype;

  /* ------------------------------------------------------------ */
  /* Ballon                                                        */
  /* ------------------------------------------------------------ */

  P.updateBall = function (dt) {
    // Sous-pas de physique : à bas framerate (20-30 i/s), un tir rapide peut parcourir
    // plus de 30 px par image et traverser le gardien ou la ligne de but sans être vu.
    if (dt > 1 / 75) {
      const n = Math.ceil(dt * 90);
      const h = dt / n;
      for (let i = 0; i < n; i++) {
        this.updateBall(h);
        if (this.phase !== 'play') break;
      }
      return;
    }

    const b = this.ball;
    const r = M.ballRadius;
    const owner = b.owner;

    if (owner) {
      const o = owner;
      let tx;
      let ty;
      if (o.isGK) {
        tx = o.x;
        ty = o.y + (o.team === 0 ? -17 : 17);
      } else {
        const fx = Math.cos(o.dir);
        const fy = Math.sin(o.dir);
        tx = o.x + fx * 15 + o.vx * 0.02;
        ty = o.y + fy * 15 + o.vy * 0.02;
      }
      const k = 1 - Math.exp(-dt * 26);
      b.x += (tx - b.x) * k;
      b.y += (ty - b.y) * k;
      b.x = clamp(b.x, F.x + 10, F.x2 - 10);
      b.y = clamp(b.y, F.y + 10, F.y2 - 10);
      b.z = 0;
      b.vz = 0;
      b.vx = o.vx;
      b.vy = o.vy;
      b.rot += (Math.hypot(o.vx, o.vy) * dt) / r;
      if (b.trail.length) b.trail.length = 0;
      return;
    }

    // Physique libre
    if (b.z > 0 || b.vz !== 0) {
      b.vz -= 920 * dt;
      b.z += b.vz * dt;
      if (b.z <= 0) {
        b.z = 0;
        if (b.vz < -95) {
          b.vz = -b.vz * 0.5;
          this.emit('bounce', { quiet: true });
        } else {
          b.vz = 0;
        }
      }
    }

    const damp = Math.exp(-0.42 * dt);
    b.vx *= damp;
    b.vy *= damp;
    let sp = Math.hypot(b.vx, b.vy);
    if (sp < 4) {
      b.vx = 0;
      b.vy = 0;
      sp = 0;
    }

    b.x += b.vx * dt;
    b.y += b.vy * dt;
    b.rot += (sp / r) * dt;

    if (sp > 360) {
      b.trail.push({ x: b.x, y: b.y, z: b.z });
      if (b.trail.length > 9) b.trail.shift();
    } else if (b.trail.length) {
      b.trail.shift();
    }

    // Rebords latéraux (football de salon : le ballon reste en jeu)
    const sideRest = 0.72;
    if (b.x < F.x + r) {
      b.x = F.x + r;
      if (b.vx < 0) {
        b.vx = -b.vx * sideRest;
        this.onBoardHit(sp);
      }
    } else if (b.x > F.x2 - r) {
      b.x = F.x2 - r;
      if (b.vx > 0) {
        b.vx = -b.vx * sideRest;
        this.onBoardHit(sp);
      }
    }

    // Lignes de but
    const inMouth = b.x > G.x1 + 5 && b.x < G.x2 - 5;
    const nearPost = Math.abs(b.x - G.x1) <= 13 || Math.abs(b.x - G.x2) <= 13;

    if (b.y - r < F.y) {
      if (inMouth) {
        if (b.z < 44) {
          this.scoreGoal(0);
          return;
        }
        b.y = F.y + r;
        b.vy = Math.abs(b.vy) * 0.65;
      } else {
        b.y = F.y + r;
        if (b.vy < 0) {
          b.vy = Math.abs(b.vy) * 0.72;
          if (nearPost) {
            this.emit('post', { x: b.x, y: F.y });
            this.shake = Math.max(this.shake || 0, 0.32);
          } else {
            this.onBoardHit(sp);
          }
        }
      }
    }

    if (b.y + r > F.y2) {
      if (inMouth) {
        if (b.z < 44) {
          this.scoreGoal(1);
          return;
        }
        b.y = F.y2 - r;
        b.vy = -Math.abs(b.vy) * 0.65;
      } else {
        b.y = F.y2 - r;
        if (b.vy > 0) {
          b.vy = -Math.abs(b.vy) * 0.72;
          if (nearPost) {
            this.emit('post', { x: b.x, y: F.y2 });
            this.shake = Math.max(this.shake || 0, 0.32);
          } else {
            this.onBoardHit(sp);
          }
        }
      }
    }

    // Arrêts des gardiens
    if (b.z <= 30) {
      for (const gk of [this.home[0], this.away[0]]) {
        const reach = gk.gkReach + (b.passTo === gk ? 4 : 0);
        const dx = b.x - gk.x;
        const dy = b.y - gk.y;
        if (dx * dx + dy * dy > reach * reach) continue;

        const wasShot = !!(b.lastShot && b.lastShot.team !== gk.team);
        const shotBy = wasShot ? b.lastShot.by : null;
        let catchProb = 1;
        if (wasShot) {
          catchProb = clamp(1.02 - (sp - 430) / 1250, 0.5, 0.95) * (gk.team === 1 ? clamp(gk.gkReach / 20, 0.88, 1.05) : 0.96);
          if (sp < 300) catchProb = 1;
        } else if (sp > 520) {
          catchProb = 0.82;
        }

        if (Math.random() < catchProb) {
          if (wasShot) this.stats.saves[gk.team]++;
          this.giveBall(gk, { reason: 'gk' });
          gk.keeperHold = 0;
          if (wasShot) {
            this.emit('save', { gk, catch: true, by: shotBy });
          } else if (sp > 520) {
            this.emit('save', { gk, catch: true, by: null });
          }
          return;
        }

        // Parade : le ballon est repoussé dans le jeu.
        if (wasShot) {
          this.stats.saves[gk.team]++;
          this.emit('save', { gk, catch: false, by: shotBy });
        } else {
          this.emit('save', { gk, catch: false, by: null });
        }
        let nx = dx;
        let ny = dy;
        const nl = Math.hypot(nx, ny) || 1;
        nx /= nl;
        ny /= nl;
        const inward = gk.team === 0 ? -1 : 1;
        b.vx = nx * 300 + rand(-120, 120);
        b.vy = inward * Math.max(195, Math.abs(b.vy) * 0.35) + ny * 55;
        b.vz = 110;
        b.z = Math.max(b.z, 3);
        b.lastShot = null;
        b.passFrom = null;
        b.passTo = null;
        b.passFlight = 0;
        b.trail = [];
        b.noPickupId = gk.id;
        b.noPickupT = 0.45;
        b.x = gk.x + nx * reach * 0.96;
        b.y = gk.y + ny * reach * 0.96;
        b.x = clamp(b.x, F.x + 10, F.x2 - 10);
        b.y = clamp(b.y, F.y + 12, F.y2 - 12);
        this.shake = Math.max(this.shake || 0, 0.3);
        return;
      }
    }
  };

  P.onBoardHit = function (speed) {
    const b = this.ball;
    if (b.boardCooldown > 0) return;
    if (speed > 240) {
      b.boardCooldown = 0.12;
      this.emit('board', { speed });
    }
  };

  /* ------------------------------------------------------------ */
  /* Tacles et ramassage                                           */
  /* ------------------------------------------------------------ */

  P.checkSlides = function () {
    if (this.tackleGrace > 0) return;
    const b = this.ball;
    for (const p of this.players) {
      if (p.slideT <= 0 || p.slideHit) continue;
      if (b.owner === p) continue;
      if (b.owner && b.owner.team === p.team) continue;
      if (b.z > 20) continue;
      let d = Math.hypot(b.x - p.x, b.y - p.y);
      if (b.owner && b.owner.team !== p.team) {
        d = Math.min(d, Math.hypot(b.owner.x - p.x, b.owner.y - p.y));
      }
      if (d > 27) continue;

      if (b.owner && b.owner.team !== p.team) {
        const victim = b.owner;
        const isUser = p.team === 0 && !this.autoHome;
        victim.stun = Math.max(victim.stun, isUser ? 0.42 : 0.34);
        victim.hasBall = false;
        p.slideHit = true;
        p.slideT = 0;
        p.vx *= 0.25;
        p.vy *= 0.25;
        p.stun = 0;
        this.stats.tackles[p.team]++;
        this.giveBall(p, { reason: 'tackle' });
        p.tackleCd = Math.max(p.tackleCd, isUser ? 0.7 : this.diff.tackleCd * 0.9);
        p.kickCd = Math.max(p.kickCd, 0.25);
        this.spawnTackleParticles((p.x + b.x) / 2, (p.y + b.y) / 2, p.team);
        this.emit('tackle', { player: p, victim, isUser });
        this.shake = Math.max(this.shake || 0, isUser ? 0.25 : 0.12);
        this.tackleGrace = 0.12;
      } else if (!b.owner) {
        p.slideHit = true;
        p.slideT = 0;
        p.vx *= 0.3;
        p.vy *= 0.3;
        p.stun = 0;
        this.giveBall(p, { reason: 'slidePickup' });
      }
      break;
    }
  };

  P.handlePickups = function () {
    const b = this.ball;
    if (b.owner) return;
    let best = null;
    let bestD = Infinity;

    for (const p of this.players) {
      if (b.noPickupId === p.id && b.noPickupT > 0) continue;
      if (p.stun > 0.08 || p.slideT > 0.15 || p.hasBall) continue;

      if (p.isGK) {
        if (b.z > 28) continue;
        const inBox = Math.abs(b.x - 300) < 148 && (p.team === 0 ? b.y > F.y2 - 126 : b.y < F.y + 126);
        if (!inBox) continue;
        const d = Math.hypot(b.x - p.x, b.y - p.y);
        if (d < 18 && d < bestD) {
          best = p;
          bestD = d;
        }
        continue;
      }

      if (b.z > 13) continue;
      const reach = b.passTo === p && b.passFlight > 0 ? 31 : 20;
      const d = Math.hypot(b.x - p.x, b.y - p.y);
      if (d < reach && d < bestD) {
        best = p;
        bestD = d;
      }
    }

    if (best) this.giveBall(best, { reason: 'pickup' });
  };

  /* ------------------------------------------------------------ */
  /* Buts, chrono, fin de match                                    */
  /* ------------------------------------------------------------ */

  P.scoreGoal = function (team) {
    const b = this.ball;
    this.score[team]++;
    this.stats.goals[team]++;
    const cand = team === 0 ? b.lastHome : b.lastAway;
    const scorer = cand && !cand.isGK ? cand : (team === 0 ? this.home[4] : this.away[4]);

    b.owner = null;
    b.passFrom = null;
    b.passTo = null;
    b.passFlight = 0;
    b.lastShot = null;
    b.noPickupId = -1;
    b.noPickupT = 0;
    b.vx *= 0.42;
    b.vy *= 0.42;
    b.z = Math.min(b.z, 10);
    b.vz = 25;

    this.phase = 'celebrate';
    this.phaseTime = M.celebrationTime;
    this.celebTeam = team;
    this.celebScorer = scorer;
    this.charging = false;
    this.charge = 0;
    this.pendingShoot = false;
    this.shake = 1;
    for (const p of this.players) {
      p.hasBall = false;
      p.mx = 0;
      p.my = 0;
      p.slideT = 0;
      p.slideHit = false;
      p.stun = 0;
    }

    if (team === 0) {
      b.x = clamp(b.x, G.x1 + 12, G.x2 - 12);
      b.y = clamp(b.y, G.topNet + 12, F.y + 5);
    } else {
      b.x = clamp(b.x, G.x1 + 12, G.x2 - 12);
      b.y = clamp(b.y, F.y2 - 5, G.bottomNet - 12);
    }

    this.spawnConfetti(team);
    this.emit('goal', { team, scorer, score: [...this.score], golden: this.golden });
  };

  P.updateCelebrationBall = function (dt) {
    const b = this.ball;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    const d = Math.exp(-dt * 3.2);
    b.vx *= d;
    b.vy *= d;
    b.vz -= 920 * dt;
    b.z += b.vz * dt;
    if (b.z <= 0) {
      b.z = 0;
      b.vz = b.vz < -80 ? -b.vz * 0.45 : 0;
    }
    b.rot += (Math.hypot(b.vx, b.vy) * dt) / M.ballRadius;
    if (this.celebTeam === 0) {
      b.x = clamp(b.x, G.x1 + 12, G.x2 - 12);
      b.y = clamp(b.y, G.topNet + 12, F.y + 5);
    } else {
      b.x = clamp(b.x, G.x1 + 12, G.x2 - 12);
      b.y = clamp(b.y, F.y2 - 5, G.bottomNet - 12);
    }
  };

  P.finishCelebration = function () {
    if (this.golden) {
      this.endMatch();
      return;
    }
    if (this.time <= 0) {
      if (this.score[0] === this.score[1]) {
        this.startGoldenGoal();
      } else {
        this.endMatch();
      }
      return;
    }
    this.kickoff(1 - this.celebTeam, false);
  };

  P.startGoldenGoal = function () {
    if (this.golden) return;
    this.golden = true;
    this.time = M.goldenDuration;
    this.emit('golden', { time: this.time });
  };

  P.checkTimeEnd = function () {
    if (this.phase !== 'play') return;
    if (this.time > 0) return;
    if (!this.golden && this.score[0] === this.score[1]) {
      this.startGoldenGoal();
    } else {
      this.endMatch();
    }
  };

  /* ------------------------------------------------------------ */
  /* Particules                                                    */
  /* ------------------------------------------------------------ */

  P.updateParticles = function (dt) {
    const ps = this.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.life -= dt;
      if (p.life <= 0) {
        ps.splice(i, 1);
        continue;
      }
      if (p.g) p.vy += p.g * dt;
      if (p.drag) {
        const k = Math.exp(-p.drag * dt);
        p.vx *= k;
        p.vy *= k;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.vr) p.rot += p.vr * dt;
    }
  };

  P.spawnKickParticles = function (p, fx, fy, amount) {
    const a = amount == null ? 1 : amount;
    const n = Math.max(2, Math.round(5 * a));
    for (let i = 0; i < n; i++) {
      const ox = -fy * rand(-22, 22);
      const oy = fx * rand(-22, 22);
      this.particles.push({
        type: 'spark',
        x: p.x + fx * 14 + ox * 0.4,
        y: p.y + fy * 14 + oy * 0.4,
        vx: fx * rand(50, 160) * a + ox * 2 + rand(-30, 30),
        vy: fy * rand(50, 160) * a + oy * 2 + rand(-30, 30),
        g: 40,
        drag: 2.6,
        life: rand(0.18, 0.32),
        maxLife: 0.32,
        size: rand(1.8, 3.4),
        color: p.team === 0 ? this.kit.ui : this.awayKit.ui,
      });
    }
  };

  P.spawnSlideParticles = function (p, dx, dy) {
    const greens = ['#0d7f56', '#3fcf8a', '#d8ff45', '#0a5c3f'];
    for (let i = 0; i < 8; i++) {
      this.particles.push({
        type: 'grass',
        x: p.x - dx * 10 + rand(-7, 7),
        y: p.y - dy * 10 + rand(-7, 7),
        vx: -dx * rand(40, 150) + rand(-70, 70),
        vy: -dy * rand(40, 150) + rand(-70, 70),
        g: 190,
        drag: 1.1,
        life: rand(0.25, 0.45),
        maxLife: 0.45,
        size: rand(2, 4.2),
        rot: rand(0, PI * 2),
        vr: rand(-9, 9),
        color: greens[(Math.random() * greens.length) | 0],
      });
    }
  };

  P.spawnTackleParticles = function (x, y, team) {
    const greens = ['#0d7f56', '#3fcf8a', '#d8ff45', '#0a5c3f'];
    for (let i = 0; i < 12; i++) {
      const a = rand(0, PI * 2);
      const sp = rand(40, 170);
      this.particles.push({
        type: 'grass',
        x: x + rand(-5, 5),
        y: y + rand(-5, 5),
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 30,
        g: 210,
        drag: 1.2,
        life: rand(0.28, 0.5),
        maxLife: 0.5,
        size: rand(2, 4.4),
        rot: rand(0, PI * 2),
        vr: rand(-10, 10),
        color: greens[(Math.random() * greens.length) | 0],
      });
    }
    const sparkCol = team === 0 ? this.kit.ui : this.awayKit.ui;
    for (let i = 0; i < 5; i++) {
      const a = rand(0, PI * 2);
      const sp = rand(80, 210);
      this.particles.push({
        type: 'spark',
        x,
        y,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp,
        g: 30,
        drag: 2.4,
        life: rand(0.18, 0.3),
        maxLife: 0.3,
        size: rand(2, 3.6),
        color: sparkCol,
      });
    }
  };

  P.spawnConfetti = function (team) {
    const colors = [this.kit.ui, this.awayKit.ui, '#fff4dd', '#ffd447', '#3fd4ff', team === 0 ? this.kit.secondary : this.awayKit.secondary];
    const pick = () => colors[(Math.random() * colors.length) | 0];

    const add = (x, y, vx, vy, g, drag, life) => {
      this.particles.push({
        type: 'confetti',
        x,
        y,
        vx,
        vy,
        g,
        drag,
        life,
        maxLife: life,
        w: rand(5, 11),
        h: rand(3, 6.5),
        rot: rand(0, PI * 2),
        vr: rand(-11, 11),
        color: pick(),
        sway: rand(0.5, 2.2),
        phase: rand(0, PI * 2),
      });
    };

    for (let k = 0; k < 2; k++) {
      const left = k === 0;
      const x0 = left ? 14 : 586;
      const dir = left ? 1 : -1;
      for (let i = 0; i < 62; i++) {
        add(x0 + rand(-8, 8), 842 + rand(-10, 10), dir * rand(70, 330), -rand(300, 700), 580, 0.55, rand(1.5, 2.7));
      }
    }
    for (let i = 0; i < 46; i++) {
      add(rand(10, 590), rand(-150, -10), rand(-45, 45), rand(80, 200), 110, 0.7, rand(1.9, 2.8));
    }
  };
})();
