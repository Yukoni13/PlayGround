/* FOOT FIVE — noyau du moteur de match (simulation indépendante du rendu) */
(function () {
  'use strict';

  const C = window.F5Config;
  const { FIELD: F, GOAL: G, MATCH: M, DIFFICULTIES, KITS, AWAY_KIT, HOME_GK_KIT, AWAY_GK_KIT, TEAMS } = C;

  const PI = Math.PI;
  const TAU = PI * 2;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  function lerpAngle(a, b, t) {
    const d = (((b - a + PI) % TAU) + TAU) % TAU - PI;
    return a + d * t;
  }

  function kickoffSpots(team) {
    const spots = [];
    for (const p of TEAMS.home.players) spots.push({ x: p.base.x, y: p.base.y, dir: -PI / 2 });
    for (const p of TEAMS.away.players) spots.push({ x: p.base.x, y: p.base.y, dir: PI / 2 });
    // Lignes de défense légèrement resserrées à l'engagement
    spots[1] = { x: 192, y: 636, dir: -PI / 2 };
    spots[2] = { x: 408, y: 636, dir: -PI / 2 };
    spots[6] = { x: 192, y: 264, dir: PI / 2 };
    spots[7] = { x: 408, y: 264, dir: PI / 2 };
    if (team === 0) {
      spots[3] = { x: 300, y: 474, dir: -PI / 2 };
      spots[4] = { x: 378, y: 520, dir: -PI / 2 };
      spots[8] = { x: 230, y: 398, dir: PI / 2 };
      spots[9] = { x: 300, y: 390, dir: PI / 2 };
    } else {
      spots[8] = { x: 300, y: 426, dir: PI / 2 };
      spots[9] = { x: 378, y: 380, dir: PI / 2 };
      spots[3] = { x: 222, y: 480, dir: -PI / 2 };
      spots[4] = { x: 300, y: 510, dir: -PI / 2 };
    }
    return spots;
  }

  class MatchEngine {
    constructor(opts = {}) {
      this.kitId = opts.kit || 'neon';
      this.diffId = opts.difficulty || 'pro';
      this.kit = KITS[this.kitId] || KITS.neon;
      this.diff = DIFFICULTIES[this.diffId] || DIFFICULTIES.pro;
      this.awayKit = AWAY_KIT;
      this.autoHome = !!opts.autoHome;
      this.input = { x: 0, y: 0, mag: 0 };
      this.onEvent = null;
      this.players = [];
      this.buildTeams();
      this.reset();
    }

    /* ------------------------------------------------------------ */
    /* Construction                                                  */
    /* ------------------------------------------------------------ */

    buildTeams() {
      this.home = [];
      this.away = [];
      this.players = [];
      TEAMS.home.players.forEach((def, i) => this.home.push(this.makePlayer(0, def, i)));
      TEAMS.away.players.forEach((def, i) => this.away.push(this.makePlayer(1, def, i)));
      this.players = [...this.home, ...this.away];
    }

    makePlayer(team, def, idx) {
      const isGK = def.role === 'gk';
      let kit;
      if (team === 0) kit = isGK ? HOME_GK_KIT : this.kit;
      else kit = isGK ? AWAY_GK_KIT : this.awayKit;
      const base = { x: def.base.x, y: def.base.y };
      return {
        id: team * 5 + idx,
        team,
        role: def.role,
        isGK,
        number: def.number,
        name: def.name,
        skin: def.skin,
        hair: def.hair,
        kit,
        base,
        x: base.x,
        y: base.y,
        vx: 0,
        vy: 0,
        dir: team === 0 ? -PI / 2 : PI / 2,
        mx: 0,
        my: 0,
        speedMul: 1,
        maxSpeed: M.aiBaseSpeed * this.diff.aiSpeed,
        gkSpeed: team === 0 ? 425 : this.diff.keeperSpeed,
        gkReact: team === 0 ? 0.125 : this.diff.keeperReact,
        gkReach: team === 0 ? 30 : this.diff.keeperReach,
        runPhase: Math.random() * TAU,
        hasBall: false,
        stun: 0,
        slideT: 0,
        slideTotal: 0.28,
        slideDirX: 0,
        slideDirY: 0,
        slideHit: false,
        tackleCd: 0,
        kickCd: 0,
        controlCd: 0,
        receiveAssist: 0,
        aiDecision: rand(0.15, 0.4),
        tackleThink: 0,
        keeperHold: 0,
        reactT: 0,
        seenSerial: -1,
      };
    }

    makeBall() {
      return {
        x: F.cx,
        y: F.cy,
        z: 0,
        vx: 0,
        vy: 0,
        vz: 0,
        owner: null,
        rot: 0,
        trail: [],
        noPickupId: -1,
        noPickupT: 0,
        passFrom: null,
        passTo: null,
        passFlight: 0,
        lastShot: null,
        lastHome: null,
        lastAway: null,
        kickSerial: 0,
        boardCooldown: 0,
      };
    }

    reset() {
      this.score = [0, 0];
      this.time = M.duration;
      this.golden = false;
      this.phase = 'idle';
      this.phaseTime = 0;
      this.celebTeam = null;
      this.celebScorer = null;
      this.elapsed = 0;
      this.frame = 0;
      this.shake = 0;
      this.stats = {
        shots: [0, 0],
        passes: [0, 0],
        passAttempts: [0, 0],
        poss: [0, 0],
        saves: [0, 0],
        tackles: [0, 0],
        goals: [0, 0],
      };
      this.particles = [];
      this.charging = false;
      this.charge = 0;
      this.pendingShoot = false;
      this.selected = this.home[3];
      this.switchLock = 0;
      this.saidTen = false;
      this.saidFive = false;
      this.saidGolden = false;
      this.aiChaser = [null, null];
      this.ball = this.makeBall();
      this.players.forEach((p) => {
        p.kit = p.team === 0 ? (p.isGK ? HOME_GK_KIT : this.kit) : (p.isGK ? AWAY_GK_KIT : this.awayKit);
        p.maxSpeed = M.aiBaseSpeed * this.diff.aiSpeed;
        p.gkSpeed = p.team === 0 ? 425 : this.diff.keeperSpeed;
        p.gkReact = p.team === 0 ? 0.125 : this.diff.keeperReact;
        p.gkReach = p.team === 0 ? 30 : this.diff.keeperReach;
      });
      this.kickoff(0, true);
    }

    emit(name, data) {
      if (this.onEvent) this.onEvent(name, data || {});
    }

    /* ------------------------------------------------------------ */
    /* Entre-deux / engagement                                       */
    /* ------------------------------------------------------------ */

    kickoff(team, opening) {
      const spots = kickoffSpots(team);
      this.players.forEach((p, i) => {
        const s = spots[i];
        p.x = s.x;
        p.y = s.y;
        p.vx = 0;
        p.vy = 0;
        p.dir = s.dir;
        p.mx = 0;
        p.my = 0;
        p.speedMul = 1;
        p.hasBall = false;
        p.stun = 0;
        p.slideT = 0;
        p.slideHit = false;
        p.tackleCd = 0;
        p.kickCd = 0;
        p.controlCd = 0;
        p.receiveAssist = 0;
        p.aiDecision = rand(0.15, 0.35);
        p.tackleThink = 0;
        p.keeperHold = 0;
        p.reactT = 0;
        p.seenSerial = -1;
      });
      const b = this.ball;
      b.x = F.cx;
      b.y = F.cy;
      b.z = 0;
      b.vx = 0;
      b.vy = 0;
      b.vz = 0;
      b.owner = null;
      b.rot = 0;
      b.trail = [];
      b.noPickupId = -1;
      b.noPickupT = 0;
      b.passFrom = null;
      b.passTo = null;
      b.passFlight = 0;
      b.lastShot = null;
      b.lastHome = null;
      b.lastAway = null;
      b.boardCooldown = 0;
      b.kickSerial = 0;
      this.charging = false;
      this.charge = 0;
      this.pendingShoot = false;
      this.tackleGrace = 0;
      this.kickoffGrace = 0;
      this.switchLock = 0;
      this.kickoffTeam = team;
      this.kickoffMid = team === 0 ? this.home[3] : this.away[3];
      this.selected = team === 0 ? this.home[3] : this.home[4];
      if (this.autoHome) this.selected = this.home[3];
      this.phase = 'countdown';
      this.phaseTime = this.countdownTotal = opening ? M.countdownOpening : M.countdownRestart;
      this.countdownNumbers = !!opening;
      this.celebTeam = null;
      this.celebScorer = null;
      if (opening) this.particles.length = 0;
      this.emit('kickoff', { team, opening, countdown: this.phaseTime });
    }

    startPlay() {
      this.phase = 'play';
      this.kickoffGrace = 1.35;
      this.giveBall(this.kickoffMid, { reason: 'kickoff' });
      this.emit('go', { opening: !!this.countdownNumbers });
    }

    /* ------------------------------------------------------------ */
    /* Boucle principale                                             */
    /* ------------------------------------------------------------ */

    update(dt) {
      dt = Math.min(dt, 0.05);
      if (!(dt > 0)) return;
      this.elapsed += dt;
      this.frame++;
      this.shake = Math.max(0, (this.shake || 0) * Math.exp(-dt * 5.2) - dt * 0.25);

      if (this.phase === 'countdown') {
        this.phaseTime -= dt;
        this.updateIdlePlayers(dt);
        this.updateParticles(dt);
        if (this.phaseTime <= 0) {
          this.phaseTime = 0;
          this.startPlay();
        }
        return;
      }

      if (this.phase === 'celebrate') {
        this.phaseTime -= dt;
        this.updateCelebrationBall(dt);
        if (this.celebScorer) this.celebScorer.runPhase += dt * 12;
        for (const p of this.players) {
          if (p !== this.celebScorer) p.runPhase += dt * 0.7;
        }
        this.updateParticles(dt);
        if (this.phaseTime <= 0) {
          this.phaseTime = 0;
          this.finishCelebration();
        }
        return;
      }

      if (this.phase !== 'play') {
        this.updateParticles(dt);
        return;
      }

      // Chrono
      const prevTime = this.time;
      this.time = Math.max(0, this.time - dt);
      if (prevTime > 10 && this.time <= 10 && !this.saidTen) {
        this.saidTen = true;
        this.emit('commentary', { text: 'Dernières secondes, donnez tout !', tone: 'urgent' });
      }
      if (prevTime > 5 && this.time <= 5 && !this.saidFive) {
        this.saidFive = true;
        this.emit('commentary', { text: 'Le chrono tourne ! Plus que quelques secondes.', tone: 'urgent' });
      }

      // Statistiques de possession
      if (this.ball.owner) this.stats.poss[this.ball.owner.team] += dt;

      this.updateTimers(dt);
      this.updateBallTimers(dt);

      if (this.charging && this.ball.owner !== this.selected) {
        this.charging = false;
        this.charge = 0;
      }

      this.updateSelection();
      this.updateUser(dt);
      this.updateAI(dt);
      this.integratePlayers(dt);
      this.separatePlayers();

      this.updateBall(dt);
      if (this.phase !== 'play') {
        this.updateParticles(dt);
        return;
      }

      this.checkSlides();
      if (this.phase !== 'play') {
        this.updateParticles(dt);
        return;
      }
      this.handlePickups();
      this.checkTimeEnd();
      this.updateParticles(dt);
    }

    updateIdlePlayers(dt) {
      for (const p of this.players) {
        p.vx = 0;
        p.vy = 0;
        p.mx = 0;
        p.my = 0;
      }
    }

    updateTimers(dt) {
      for (const p of this.players) {
        if (p.stun > 0) p.stun = Math.max(0, p.stun - dt);
        if (p.slideT > 0) {
          p.slideT -= dt;
          if (p.slideT <= 0) {
            p.slideT = 0;
            p.stun = Math.max(p.stun, 0.17);
            p.vx *= 0.3;
            p.vy *= 0.3;
            p.slideDirX = 0;
            p.slideDirY = 0;
          }
        }
        if (p.tackleCd > 0) p.tackleCd = Math.max(0, p.tackleCd - dt);
        if (p.kickCd > 0) p.kickCd = Math.max(0, p.kickCd - dt);
        if (p.controlCd > 0) p.controlCd = Math.max(0, p.controlCd - dt);
        if (p.receiveAssist > 0) p.receiveAssist = Math.max(0, p.receiveAssist - dt);
        if (p.keeperHold > 0 && this.ball.owner !== p) p.keeperHold = 0;
      }
      if (this.switchLock > 0) this.switchLock = Math.max(0, this.switchLock - dt);
      if (this.tackleGrace > 0) this.tackleGrace = Math.max(0, this.tackleGrace - dt);
      if (this.kickoffGrace > 0) this.kickoffGrace = Math.max(0, this.kickoffGrace - dt);
    }

    updateBallTimers(dt) {
      const b = this.ball;
      if (b.noPickupT > 0) {
        b.noPickupT -= dt;
        if (b.noPickupT <= 0) {
          b.noPickupT = 0;
          b.noPickupId = -1;
        }
      }
      if (b.passFlight > 0) {
        b.passFlight -= dt;
        if (b.passFlight <= 0) {
          b.passFlight = 0;
          b.passFrom = null;
          b.passTo = null;
        }
      }
      if (b.boardCooldown > 0) b.boardCooldown = Math.max(0, b.boardCooldown - dt);
    }

    /* ------------------------------------------------------------ */
    /* Sélection du joueur contrôlé                                  */
    /* ------------------------------------------------------------ */

    updateSelection() {
      const b = this.ball;
      const o = b.owner;
      if (this.autoHome) {
        this.selected = o && o.team === 0 ? o : this.nearestOutfield(0);
        return;
      }
      if (o && o.team === 0) {
        if (!o.isGK) {
          this.selected = o;
          this.switchLock = 0;
        } else if (!this.selected || this.selected.isGK) {
          this.selected = this.nearestOutfield(0);
        }
        return;
      }
      if (this.switchLock > 0) return;
      if (!o) {
        if (b.passTo && b.passTo.team === 0 && b.passFlight > 0) {
          this.selected = b.passTo;
          return;
        }
        this.selected = this.nearestOutfield(0);
        return;
      }
      const near = this.nearestOutfield(0);
      const cur = this.selected;
      if (!cur || cur.isGK || cur.stun > 0 || cur.slideT > 0 || dist(cur, b) > dist(near, b) + 26) {
        this.selected = near;
      }
    }

    nearestOutfield(team, exclude = null) {
      const b = this.ball;
      let tx = b.x + b.vx * 0.12;
      let ty = b.y + b.vy * 0.12;
      if (b.owner) {
        tx = b.owner.x;
        ty = b.owner.y;
      }
      const list = team === 0 ? this.home : this.away;
      let best = null;
      let bd = Infinity;
      for (const p of list) {
        if (p.isGK || p === exclude) continue;
        const d = Math.hypot(p.x - tx, p.y - ty) + (p.stun > 0 ? 70 : 0);
        if (d < bd) {
          bd = d;
          best = p;
        }
      }
      return best || list[1];
    }

    manualSwitch() {
      const sorted = this.home
        .filter((p) => !p.isGK)
        .slice()
        .sort((a, b) => dist(a, this.ball) - dist(b, this.ball));
      const i = sorted.indexOf(this.selected);
      const next = sorted[(i + 1 + sorted.length) % sorted.length] || sorted[0];
      this.selected = next;
      this.switchLock = 1.7;
      next.receiveAssist = 0;
      this.emit('switch', { player: next });
    }

    /* ------------------------------------------------------------ */
    /* Entrées du joueur                                             */
    /* ------------------------------------------------------------ */

    setInput(x, y) {
      let mag = Math.hypot(x, y);
      if (mag > 1) {
        x /= mag;
        y /= mag;
        mag = 1;
      }
      this.input.x = x;
      this.input.y = y;
      this.input.mag = mag;
    }

    getMode() {
      const b = this.ball;
      const o = b.owner;
      if (o && o.team === 0) return o.isGK && !this.autoHome ? 'flight' : 'attack';
      if (!o && b.passFrom && b.passTo && b.passFrom.team === 0 && b.passTo.team === 0 && b.passFlight > 0) {
        return 'flight';
      }
      return 'defense';
    }

    pressPass() {
      if (this.phase !== 'play' || this.autoHome) return false;
      const mode = this.getMode();
      if (mode === 'attack') {
        const o = this.ball.owner;
        if (!o || o !== this.selected) return false;
        this.charging = false;
        this.charge = 0;
        this.userPass(o);
        return true;
      }
      if (mode === 'flight') return false;
      this.manualSwitch();
      return true;
    }

    setShootHeld(held) {
      if (this.phase !== 'play' || this.autoHome) {
        this.charging = false;
        this.charge = 0;
        this.pendingShoot = false;
        return;
      }
      if (held) {
        const mode = this.getMode();
        if (mode === 'attack') {
          const o = this.ball.owner;
          if (o && o === this.selected && !this.charging) {
            this.charging = true;
            this.charge = Math.max(this.charge, 0.16);
            this.emit('chargeStart', {});
          }
        } else if (mode === 'flight') {
          this.pendingShoot = true;
        } else {
          const p = this.selected;
          if (!p || p.isGK || p.stun > 0 || p.slideT > 0 || p.tackleCd > 0) return;
          let dx;
          let dy;
          if (this.input.mag > 0.25) {
            dx = this.input.x;
            dy = this.input.y;
          } else {
            dx = this.ball.x - p.x;
            dy = this.ball.y - p.y;
            if (Math.hypot(dx, dy) < 6) {
              dx = Math.cos(p.dir);
              dy = Math.sin(p.dir);
            }
          }
          this.startTackle(p, dx, dy, true);
        }
      } else {
        this.pendingShoot = false;
        if (this.charging) {
          const c = this.charge;
          this.charging = false;
          this.charge = 0;
          if (this.selected && this.ball.owner === this.selected) this.userShoot(c);
        }
      }
    }

    cancelActions() {
      this.charging = false;
      this.charge = 0;
      this.pendingShoot = false;
      this.setInput(0, 0);
    }

    updateUser(dt) {
      const p = this.selected;
      if (!p || this.autoHome) return;
      p.speedMul = 1;
      const b = this.ball;

      if (p.stun > 0.001 || p.slideT > 0) {
        p.mx = 0;
        p.my = 0;
        return;
      }

      // Réception assistée : le joueur ciblé par la passe court vers le ballon.
      if (!b.owner && p.receiveAssist > 0 && b.passTo === p && b.passFlight > 0) {
        const t = clamp(dist(p, b) / 520, 0.06, 0.5);
        const tx = b.x + b.vx * t;
        const ty = b.y + b.vy * t;
        let dx = tx - p.x;
        let dy = ty - p.y;
        const d = Math.hypot(dx, dy);
        if (d > 6) {
          dx /= d;
          dy /= d;
          p.mx = dx;
          p.my = dy;
          p.dir = Math.atan2(dy, dx);
        } else {
          p.mx = 0;
          p.my = 0;
        }
        p.speedMul = 1.05;
        return;
      }

      const ix = this.input.x;
      const iy = this.input.y;
      const mag = this.input.mag;
      const owner = b.owner;

      // Tir en charge : on ralentit et on vise le but.
      if (owner === p) {
        if (this.pendingShoot && !this.charging) {
          this.charging = true;
          this.charge = Math.max(this.charge, 0.16);
          this.emit('chargeStart', {});
        }
        if (this.charging) {
          this.charge = Math.min(1, this.charge + dt / M.chargeTime);
          const plan = this.getShotPlan(p, true);
          p.dir = Math.atan2(plan.goalY - p.y, plan.aimX - p.x);
          p.mx = ix;
          p.my = iy;
          return;
        }
      } else if (this.pendingShoot) {
        this.pendingShoot = false;
      }

      p.mx = ix;
      p.my = iy;
      if (mag > 0.12) p.dir = Math.atan2(iy, ix);
    }

    /* ------------------------------------------------------------ */
    /* Physique des joueurs                                          */
    /* ------------------------------------------------------------ */

    integratePlayers(dt) {
      for (const p of this.players) {
        const isUser = p.team === 0 && p === this.selected && !this.autoHome;

        if (p.slideT > 0) {
          const f = 0.62 + 0.38 * clamp(p.slideT / p.slideTotal, 0, 1);
          p.vx = p.slideDirX * 348 * f;
          p.vy = p.slideDirY * 348 * f;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.runPhase += dt * 22;
        } else if (p.stun > 0.001) {
          const k = Math.exp(-dt * 10);
          p.vx *= k;
          p.vy *= k;
          p.x += p.vx * dt;
          p.y += p.vy * dt;
        } else {
          let max;
          let accel;
          if (p.isGK) {
            max = p.gkSpeed * (p.hasBall ? 0.55 : 1) * (p.speedMul || 1);
            accel = p.gkSpeed * 10;
          } else if (isUser) {
            max = M.userSpeed;
            accel = M.userAccel;
            if (p.hasBall) max *= this.charging ? M.userChargeSlow : M.userDribble;
            if (p.receiveAssist > 0 && !p.hasBall) max *= 1.04;
          } else {
            max = p.maxSpeed * (p.hasBall ? 0.94 : 1) * (p.speedMul || 1);
            accel = M.aiAccel;
          }
          const tvx = (p.mx || 0) * max;
          const tvy = (p.my || 0) * max;
          const dvx = tvx - p.vx;
          const dvy = tvy - p.vy;
          const dl = Math.hypot(dvx, dvy);
          const step = accel * dt;
          if (dl > step && dl > 0.0001) {
            p.vx += (dvx / dl) * step;
            p.vy += (dvy / dl) * step;
          } else {
            p.vx = tvx;
            p.vy = tvy;
          }
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          const sp = Math.hypot(p.vx, p.vy);
          p.runPhase += sp * dt * 0.06 + (sp > 15 ? dt * 2.0 : 0);
          if (p.isGK) {
            p.dir = p.team === 0 ? -PI / 2 : PI / 2;
          } else if (sp > 22 && !(isUser && this.charging)) {
            p.dir = lerpAngle(p.dir, Math.atan2(p.vy, p.vx), 1 - Math.exp(-dt * 15));
          }
        }

        if (p.isGK) {
          p.x = clamp(p.x, M.gkClampX[0], M.gkClampX[1]);
          p.y = p.team === 0 ? clamp(p.y, 782, 820) : clamp(p.y, 80, 118);
        } else {
          p.x = clamp(p.x, F.x + 14, F.x2 - 14);
          p.y = clamp(p.y, F.y + 14, F.y2 - 14);
        }
      }
    }

    separatePlayers() {
      const ps = this.players;
      const minDist = 26;
      for (let i = 0; i < ps.length; i++) {
        for (let j = i + 1; j < ps.length; j++) {
          const a = ps[i];
          const b = ps[j];
          let dx = b.x - a.x;
          let dy = b.y - a.y;
          let d = Math.hypot(dx, dy);
          if (d >= minDist) continue;
          if (d < 0.001) {
            dx = 1;
            dy = 0;
            d = 1;
          }
          const overlap = minDist - d;
          let wa = 0.5;
          let wb = 0.5;
          if (a.isGK && !b.isGK) {
            wa = 0;
            wb = 1;
          } else if (b.isGK && !a.isGK) {
            wa = 1;
            wb = 0;
          } else if (a.slideT > 0 && b.slideT <= 0) {
            wa = 0.15;
            wb = 0.85;
          } else if (b.slideT > 0 && a.slideT <= 0) {
            wa = 0.85;
            wb = 0.15;
          }
          const nx = dx / d;
          const ny = dy / d;
          a.x -= nx * overlap * wa;
          a.y -= ny * overlap * wa;
          b.x += nx * overlap * wb;
          b.y += ny * overlap * wb;
        }
      }
      for (const p of ps) {
        if (p.isGK) {
          p.x = clamp(p.x, M.gkClampX[0], M.gkClampX[1]);
          p.y = p.team === 0 ? clamp(p.y, 782, 820) : clamp(p.y, 80, 118);
        } else {
          p.x = clamp(p.x, F.x + 14, F.x2 - 14);
          p.y = clamp(p.y, F.y + 14, F.y2 - 14);
        }
      }
    }

    /* ------------------------------------------------------------ */
    /* Possession                                                    */
    /* ------------------------------------------------------------ */

    giveBall(p, opts = {}) {
      const b = this.ball;
      const prev = b.owner;
      const pf = b.passFrom;
      const pt = b.passTo;
      const pflight = b.passFlight;
      const wasPass = !!(pf && pt === p && pf.team === p.team && pflight > 0);
      const intercepted = !!(pf && pflight > 0 && pf.team !== p.team && !p.isGK);

      if (prev && prev !== p) prev.hasBall = false;
      if (pf && pflight > 0) {
        if (wasPass && opts.reason !== 'kickoff') {
          this.stats.passes[p.team]++;
          this.emit('passComplete', { team: p.team, by: pf, to: p });
        }
      }
      if (intercepted) this.emit('intercept', { by: p, from: pf.team });

      b.owner = p;
      p.hasBall = true;
      if (prev && prev !== p) {
        prev.vx *= 0.4;
        prev.vy *= 0.4;
      }
      p.stun = 0;
      p.slideT = 0;
      p.slideHit = false;
      p.vx *= 0.55;
      p.vy *= 0.55;
      p.receiveAssist = 0;
      p.controlCd = 0.15;
      p.aiDecision = rand(0.16, 0.34);
      p.keeperHold = 0;

      b.z = 0;
      b.vz = 0;
      b.trail = [];
      b.passFrom = null;
      b.passTo = null;
      b.passFlight = 0;
      b.lastShot = null;
      b.noPickupId = -1;
      b.noPickupT = 0;

      if (!p.isGK) {
        if (p.team === 0) b.lastHome = p;
        else b.lastAway = p;
      } else {
        p.dir = p.team === 0 ? -PI / 2 : PI / 2;
      }

      if (!this.autoHome) {
        if (p.team === 0) {
          if (p.isGK) {
            this.switchLock = 0;
            if (!this.selected || this.selected.isGK) this.selected = this.nearestOutfield(0);
          } else {
            this.selected = p;
            this.switchLock = 0;
          }
        } else {
          this.switchLock = 0;
        }
      }
    }

    endMatch() {
      if (this.phase === 'fulltime') return;
      this.phase = 'fulltime';
      this.charging = false;
      this.charge = 0;
      this.pendingShoot = false;
      this.emit('fulltime', {
        score: [...this.score],
        stats: this.stats,
        golden: this.golden,
        elapsed: this.elapsed,
      });
    }
  }

  // Exposé pour les autres modules et les tests
  window.F5Engine = MatchEngine;
  window.F5EngineUtils = { clamp, rand, dist, lerpAngle };
})();
