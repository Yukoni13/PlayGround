/* FOOT FIVE — intelligence artificielle, passes et tirs */
(function () {
  'use strict';

  const C = window.F5Config;
  const { FIELD: F, GOAL: G, MATCH: M } = C;
  const PI = Math.PI;
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const rand = (a, b) => a + Math.random() * (b - a);
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

  const P = window.F5Engine.prototype;

  /* ------------------------------------------------------------ */
  /* Dispatching IA                                                */
  /* ------------------------------------------------------------ */

  P.rankedOutfield = function (team) {
    const b = this.ball;
    const list = team === 0 ? this.home : this.away;
    const tx = b.owner ? b.owner.x : b.x + b.vx * 0.14;
    const ty = b.owner ? b.owner.y : b.y + b.vy * 0.14;
    return list
      .filter((p) => !p.isGK)
      .slice()
      .sort((p, q) => Math.hypot(p.x - tx, p.y - ty) - Math.hypot(q.x - tx, q.y - ty));
  };

  P.updateAI = function (dt) {
    const b = this.ball;
    const o = b.owner;
    const chaser = [null, null];
    const cover = [null, null];
    const grace = this.kickoffGrace > 0;

    if (o) {
      chaser[o.team] = o;
      const def = 1 - o.team;
      if (def === 0 && !this.autoHome) {
        const ranked = this.rankedOutfield(0).filter((p) => p !== this.selected);
        cover[0] = ranked[0] || null;
      } else {
        const ranked = this.rankedOutfield(def);
        chaser[def] = ranked[0] || null;
        cover[def] = ranked[1] || null;
      }
    } else {
      const pto = b.passTo && b.passFlight > 0 ? b.passTo : null;
      for (let team = 0; team < 2; team++) {
        if (team === 0 && !this.autoHome) {
          chaser[0] = null;
          cover[0] = this.rankedOutfield(0).filter((p) => p !== this.selected)[0] || null;
        } else if (pto && pto.team === team) {
          chaser[team] = pto;
        } else {
          const ranked = this.rankedOutfield(team);
          chaser[team] = ranked[0] || null;
          cover[team] = ranked[1] || null;
        }
      }
    }
    void grace;
    this.aiChaser = chaser;
    this.aiCover = cover;

    for (const p of this.players) {
      if (p.team === 0 && p === this.selected && !this.autoHome) continue;
      p.mx = 0;
      p.my = 0;
      p.speedMul = 1;
      if (p.stun > 0 || p.slideT > 0) continue;
      if (p.isGK) {
        this.aiKeeper(p, dt);
      } else if (o === p) {
        this.aiCarrier(p, dt);
      } else {
        this.aiOffBall(p, dt, chaser[p.team] === p, o, cover[p.team] === p);
      }
    }
  };

  P.nearestOpponentDist = function (p) {
    const foes = p.team === 0 ? this.away : this.home;
    let best = Infinity;
    for (const q of foes) {
      if (q.isGK) continue;
      const d = Math.hypot(q.x - p.x, q.y - p.y);
      if (d < best) best = d;
    }
    return best;
  };

  /* ------------------------------------------------------------ */
  /* Porteur du ballon (IA)                                        */
  /* ------------------------------------------------------------ */

  P.aiCarrier = function (p, dt) {
    const d = this.diff;
    const team = p.team;
    const attackDir = team === 0 ? -1 : 1;
    const goalY = team === 0 ? F.y : F.y2;
    const distGoal = Math.abs(goalY - p.y);
    const foes = team === 0 ? this.away : this.home;

    p.aiDecision -= dt;
    const pressed = this.nearestOpponentDist(p) < 44;

    if (distGoal < 100 && p.kickCd <= 0) {
      this.aiShoot(p);
      return;
    }

    if (p.aiDecision <= 0) {
      p.aiDecision = d.decisionWait + Math.random() * 0.12;

      // Tir ?
      const dxGoal = 300 - p.x;
      const angleOk = Math.abs(dxGoal) < 55 + distGoal * 0.62;
      let shootProb = 0;
      if (distGoal < d.shotRange) {
        shootProb = (distGoal < d.shotRange * 0.5 ? 0.62 : 0.28) * (0.55 + d.decision * 0.55);
        if (pressed) shootProb *= 1.25;
        if (!angleOk) shootProb *= 0.25;
      }
      if (Math.random() < shootProb && p.kickCd <= 0) {
        this.aiShoot(p);
        return;
      }

      // Passe ?
      const opt = this.choosePassTarget(p, 0, 0, false);
      let passProb = d.passRate * (pressed ? 0.96 : 0.42);
      if (distGoal < 160 && !pressed) passProb *= 0.5;
      const minScore = pressed ? -8 : 8;
      if (opt && opt.score > minScore && Math.random() < passProb) {
        this.passBall(p, opt.target, d.passAcc, false);
        return;
      }
    }

    // Conduite de balle : on remonte vers le but en évitant les défenseurs.
    const keeper = team === 0 ? this.away[0] : this.home[0];
    let tx = 300 + clamp((p.x - 300) * 0.22, -44, 44);
    let ty = goalY - attackDir * 58;
    if (distGoal < 190) {
      // On vise le côté opposé au gardien pour ouvrir l'angle.
      const side = p.x <= keeper.x ? -1 : 1;
      tx = 300 + clamp((p.x - 300) * 0.2, -30, 30) + side * 26;
    }
    let vx = tx - p.x;
    let vy = ty - p.y;
    let l = Math.hypot(vx, vy) || 1;
    vx /= l;
    vy /= l;

    for (const q of foes) {
      const dx = p.x - q.x;
      const dy = p.y - q.y;
      const dd = Math.hypot(dx, dy);
      const R = q.isGK ? 62 : 86;
      if (dd < R && dd > 0.01) {
        const w = (R - dd) / R;
        const push = (q.isGK ? 1.7 : 1.35) * w * w;
        vx += (dx / dd) * push;
        vy += (dy / dd) * push * 0.8;
      }
    }
    const margin = 66;
    if (p.x < F.x + margin) vx += (F.x + margin - p.x) * 0.024;
    if (p.x > F.x2 - margin) vx -= (p.x - (F.x2 - margin)) * 0.024;

    l = Math.hypot(vx, vy) || 1;
    vx /= l;
    vy /= l;
    // Ne jamais repartir franchement vers son propre but.
    if (team === 0 && vy > 0.2) {
      vy = 0.2;
    } else if (team === 1 && vy < -0.2) {
      vy = -0.2;
    }
    l = Math.hypot(vx, vy) || 1;
    p.mx = vx / l;
    p.my = vy / l;
    p.speedMul = d.aiCarrierDribble;
  };

  P.aiShoot = function (p) {
    const team = p.team;
    const goalY = team === 0 ? F.y : F.y2;
    const keeper = team === 0 ? this.away[0] : this.home[0];
    let aimX = keeper.x <= 300 ? G.x2 - 14 : G.x1 + 14;
    if (Math.abs(aimX - p.x) < 22) aimX = p.x < 300 ? G.x2 - 16 : G.x1 + 16;
    const base = Math.atan2(goalY - p.y, aimX - p.x);
    const err = 1 - this.diff.shotAcc;
    const ang = base + (Math.random() * 2 - 1) * err * 0.36;
    const power = this.diff.shotPower * (0.8 + Math.random() * 0.2);
    this.shootBall(p, ang, power, false, aimX);
  };

  /* ------------------------------------------------------------ */
  /* Gardiens                                                      */
  /* ------------------------------------------------------------ */

  P.aiKeeper = function (gk, dt) {
    const b = this.ball;
    const team = gk.team;
    const line = team === 0 ? F.y2 : F.y;
    const inward = team === 0 ? -1 : 1; // vers le terrain
    gk.dir = team === 0 ? -PI / 2 : PI / 2;

    // Le gardien garde le ballon puis relance.
    if (b.owner === gk) {
      gk.keeperHold += dt;
      gk.mx = 0;
      gk.my = 0;
      if (gk.keeperHold > 0.78) {
        const opt = this.choosePassTarget(gk, 0, 0, false);
        const target = opt && opt.target ? opt.target : (team === 0 ? this.home[4] : this.away[4]);
        this.passBall(gk, target, Math.min(0.97, this.diff.passAcc + 0.12), false);
      }
      return;
    }

    // Réaction à un nouveau tir / une nouvelle passe.
    if (b.kickSerial !== gk.seenSerial) {
      gk.seenSerial = b.kickSerial;
      const towardOwn = team === 0 ? b.vy > 20 : b.vy < -20;
      const shotByFoe = b.lastShot && b.lastShot.team !== team;
      const passByFoe = b.passFrom && b.passFrom.team !== team;
      if (towardOwn && (shotByFoe || passByFoe)) {
        let r = shotByFoe ? gk.gkReact : 0.07;
        if (shotByFoe) {
          const ownLine = team === 0 ? F.y2 : F.y;
          const shotDist = Math.abs(ownLine - b.y);
          r *= clamp(shotDist / 230, 0.32, 1.15);
        }
        gk.reactT = r;
      }
    }
    if (gk.reactT > 0) {
      gk.reactT = Math.max(0, gk.reactT - dt);
      gk.mx = 0;
      gk.my = 0;
      return;
    }

    const approaching = (team === 0 && b.vy > 10) || (team === 1 && b.vy < -10);
    const tLine = approaching ? (line - b.y) / b.vy : Infinity;
    let targetX = 300 + clamp((b.x - 300) * 0.5, -44, 44);
    let targetY = line + inward * 14;

    if (!b.owner && approaching && tLine > 0 && tLine < 1.0) {
      const pred = b.x + b.vx * tLine;
      const hardShot = b.lastShot && b.lastShot.team !== team;
      targetX = 300 + clamp(pred - 300, hardShot ? -68 : -54, hardShot ? 68 : 54);
      gk.speedMul = 1.22;
    } else if (!b.owner) {
      const boxDepth = 128;
      const inBox = Math.abs(b.x - 300) < 150 && (team === 0 ? b.y > line - boxDepth : b.y < line + boxDepth);
      if (inBox) {
        targetX = clamp(b.x, G.x1 + 14, G.x2 - 14);
        targetY = line + inward * clamp(Math.abs(b.y - line) * 0.7, 12, 36);
      }
    }

    const dx = targetX - gk.x;
    const dy = targetY - gk.y;
    const dd = Math.hypot(dx, dy);
    if (dd > 1.5) {
      const s = Math.min(1, dd / 9);
      gk.mx = (dx / dd) * s;
      gk.my = (dy / dd) * s;
      if (gk.speedMul <= 0) gk.speedMul = 1;
    } else {
      gk.speedMul = 1;
    }
  };

  /* ------------------------------------------------------------ */
  /* Joueurs sans ballon                                           */
  /* ------------------------------------------------------------ */

  P.aiOffBall = function (p, dt, isChaser, owner, isCover) {
    const b = this.ball;
    const team = p.team;
    const foes = team === 0 ? this.away : this.home;
    const allies = team === 0 ? this.home : this.away;
    const attackDir = team === 0 ? -1 : 1;
    const oppOwns = owner && owner.team !== team;

    // 1) Poursuite / pressing / couverture
    if (isChaser || isCover) {
      let tx = b.x + b.vx * 0.16;
      let ty = b.y + b.vy * 0.16;
      if (oppOwns) {
        if (isChaser) {
          tx = owner.x + owner.vx * 0.1 + Math.cos(owner.dir) * 10;
          ty = owner.y + owner.vy * 0.1 + Math.sin(owner.dir) * 10;
        } else {
          // Le couvreur se place entre le porteur et son propre but.
          const ownGoalX = 300;
          const ownGoalY = team === 0 ? F.y2 : F.y;
          let gx = owner.x - ownGoalX;
          let gy = owner.y - ownGoalY;
          const gl = Math.hypot(gx, gy) || 1;
          gx /= gl;
          gy /= gl;
          const depth = Math.min(32, gl * 0.5);
          tx = owner.x - gx * depth;
          ty = owner.y - gy * depth;
        }
      }
      tx = clamp(tx, F.x + 30, F.x2 - 30);
      ty = clamp(ty, F.y + 30, F.y2 - 30);
      this.moveToward(p, tx, ty, 1.02);

      if (oppOwns && (team === 1 || this.autoHome) && this.kickoffGrace <= 0) {
        const d = this.diff;
        p.tackleThink -= dt;
        const dOwner = Math.hypot(owner.x - p.x, owner.y - p.y);
        const range = d.pressRange + (dOwner < 26 ? 8 : 0);
        if (p.tackleCd <= 0 && p.tackleThink <= 0 && dOwner < range) {
          p.tackleThink = d.tackleThink * (0.8 + Math.random() * 0.4);
          const chance = (team === 1 ? d.aggression : 0.62) * (0.6 + 0.4 * d.decision);
          if (Math.random() < chance) {
            const lead = 0.07;
            let ax = owner.x + owner.vx * lead - p.x;
            let ay = owner.y + owner.vy * lead - p.y;
            const l = Math.hypot(ax, ay) || 1;
            ax /= l;
            ay /= l;
            const noise = (1 - d.pressAcc) * 0.4 * (Math.random() * 2 - 1);
            const ca = Math.cos(noise);
            const sa = Math.sin(noise);
            this.startTackle(p, ax * ca - ay * sa, ax * sa + ay * ca, false);
          }
        }
      }
      return;
    }

    // 2) Placement tactique
    const base = p.base;
    const bsX = b.x - 300;
    const bsY = b.y - 450;
    const teamHasBall = !!(owner && owner.team === team);
    let tx = base.x;
    let ty = base.y;

    if (p.role === 'fwd') {
      if (teamHasBall) {
        tx = 300 + clamp(bsX * 0.5, -85, 85) + Math.sin(this.elapsed * 1.1 + p.id * 2.1) * 24;
        ty = base.y + attackDir * 150;
        ty += bsY * 0.08;
        ty = team === 0 ? clamp(ty, 205, 340) : clamp(ty, 560, 695);
      } else {
        tx = base.x + bsX * 0.35 + Math.sin(this.elapsed * 0.9 + p.id * 1.3) * 20;
        ty = base.y - attackDir * 22 + bsY * 0.16;
        ty = team === 0 ? clamp(ty, 360, 500) : clamp(ty, 400, 540);
      }
    } else if (p.role === 'mid') {
      if (teamHasBall) {
        tx = 300 - clamp(bsX * 0.22, -60, 60);
        if (team === 0) {
          ty = clamp(495 + bsY * 0.1, 455, 540);
          if (b.y < 225) ty = Math.min(ty, 430);
        } else {
          ty = clamp(405 + bsY * 0.1, 360, 445);
          if (b.y > 675) ty = Math.max(ty, 470);
        }
      } else {
        tx = 300 + bsX * 0.3;
        ty = base.y + bsY * 0.28;
        ty = team === 0 ? clamp(ty, 500, 690) : clamp(ty, 210, 400);
      }
    } else {
      // défenseurs : ligne compacte, prête à coulisser vers le ballon
      tx = base.x + bsX * (teamHasBall ? 0.22 : 0.32);
      ty = base.y + bsY * (teamHasBall ? 0.24 : 0.3);
      if (teamHasBall) {
        ty += attackDir * 40;
        tx += base.x < 300 ? -18 : 18;
      } else {
        ty -= attackDir * 8;
      }
      ty = team === 0 ? clamp(ty, 548, 772) : clamp(ty, 128, 352);
    }

    // 3) Marquage individuel quand l'adversaire a le ballon (milieu uniquement)
    if (!teamHasBall && owner && owner.team !== team && p.role === 'mid') {
      const ownGoalY = team === 0 ? F.y2 : F.y;
      let mark = null;
      let md = 125;
      for (const q of foes) {
        if (q.isGK || q === owner) continue;
        if (team === 0 ? q.y < 300 : q.y > 600) continue;
        const d = Math.hypot(q.x - p.x, q.y - p.y);
        if (d < md) {
          md = d;
          mark = q;
        }
      }
      if (mark) {
        const mx = mark.x + (300 - mark.x) * 0.16;
        const my = mark.y + (ownGoalY - mark.y) * 0.14;
        tx = tx * 0.42 + mx * 0.58;
        ty = ty * 0.42 + my * 0.58;
        ty = team === 0 ? clamp(ty, 548, 780) : clamp(ty, 120, 352);
      }
    }

    // 4) Éviter d'être collé à un coéquipier
    for (const q of allies) {
      if (q === p || q.isGK) continue;
      const dx = tx - q.x;
      const dy = ty - q.y;
      const dd = Math.hypot(dx, dy);
      if (dd < 58 && dd > 0.01) {
        const push = ((58 - dd) / 58) * 30;
        tx += (dx / dd) * push;
        ty += (dy / dd) * push;
      }
    }

    tx = clamp(tx, F.x + 32, F.x2 - 32);
    ty = clamp(ty, F.y + 32, F.y2 - 32);
    this.moveToward(p, tx, ty, 0.94);
  };

  P.moveToward = function (p, tx, ty, speedMul) {
    const dx = tx - p.x;
    const dy = ty - p.y;
    const d = Math.hypot(dx, dy);
    if (d < 2.5) {
      p.mx = 0;
      p.my = 0;
      return;
    }
    const ease = Math.min(1, d / 26);
    p.mx = (dx / d) * ease;
    p.my = (dy / d) * ease;
    p.speedMul = speedMul || 1;
  };

  /* ------------------------------------------------------------ */
  /* Passes                                                        */
  /* ------------------------------------------------------------ */

  P.laneMin = function (from, to, foes) {
    const dx = to.x - from.x;
    const dy = to.y - from.y;
    const l2 = dx * dx + dy * dy || 1;
    let min = Infinity;
    for (const q of foes) {
      if (q.isGK) continue;
      const t = clamp(((q.x - from.x) * dx + (q.y - from.y) * dy) / l2, 0.06, 0.95);
      const qx = from.x + dx * t;
      const qy = from.y + dy * t;
      const d = Math.hypot(q.x - qx, q.y - qy);
      if (d < min) min = d;
    }
    return min === Infinity ? 999 : min;
  };

  P.choosePassTarget = function (p, aimX, aimY, hasAim) {
    const team = p.team;
    const allies = team === 0 ? this.home : this.away;
    const foes = team === 0 ? this.away : this.home;
    const attackDir = team === 0 ? -1 : 1;
    const base = p.isGK ? 0 : 22;
    let best = null;
    let bestScore = -Infinity;

    for (const q of allies) {
      if (q === p || q.isGK) continue;
      const tx = q.x + q.vx * 0.12;
      const ty = q.y + q.vy * 0.12;
      const dx = tx - p.x;
      const dy = ty - p.y;
      const d = Math.hypot(dx, dy);
      if (d < 42 || d > 540) continue;

      let score = base - d * 0.06;
      const nx = dx / (d || 1);
      const ny = dy / (d || 1);
      const dot = hasAim ? nx * aimX + ny * aimY : 0;
      if (hasAim) {
        score += dot * 155;
        if (dot < -0.25) score -= 95;
      }
      score += (q.y - p.y) * attackDir * 0.16;
      if (q.role === 'fwd') score += 12;
      else if (q.role === 'mid') score += 6;
      else score -= 6;

      const lane = this.laneMin(p, q, foes);
      if (lane < 16) score -= 150;
      else if (lane < 26) score -= 72;
      else if (lane < 38) score -= 22;

      let oppNear = Infinity;
      for (const o of foes) {
        if (o.isGK) continue;
        const od = Math.hypot(o.x - q.x, o.y - q.y);
        if (od < oppNear) oppNear = od;
      }
      if (oppNear < 26) score -= 34;
      else if (oppNear < 42) score -= 11;

      if (p.isGK) {
        score = -d * 0.04;
        if (q.role === 'mid') score += 28;
        else if (q.role === 'fwd') score += 18;
        else score += 10;
        score -= Math.abs(q.x - 300) * 0.06;
        if (lane < 30) score -= 80;
      }

      if (score > bestScore) {
        bestScore = score;
        best = q;
      }
    }
    return best ? { target: best, score: bestScore } : null;
  };

  P.userPass = function (p) {
    let target = null;
    if (this.input.mag > 0.25) {
      const m = this.input.mag;
      const opt = this.choosePassTarget(p, this.input.x / m, this.input.y / m, true);
      if (opt) target = opt.target;
    }
    if (!target) {
      const opt = this.choosePassTarget(p, 0, 0, false);
      if (opt) target = opt.target;
    }
    if (!target) target = p === this.home[4] ? this.home[3] : this.home[4];
    this.passBall(p, target, 0.97, true);
  };

  P.passBall = function (p, target, accuracy, isUser) {
    const b = this.ball;
    if (b.owner !== p || !target) return;
    const isGK = p.isGK;
    const lead = isGK ? 0.12 : 0.16;
    let tx = target.x + target.vx * lead;
    let ty = target.y + target.vy * lead;
    tx = clamp(tx, F.x + 24, F.x2 - 24);
    ty = clamp(ty, F.y + 24, F.y2 - 24);
    const dx = tx - p.x;
    const dy = ty - p.y;
    const d = Math.hypot(dx, dy) || 1;
    const noise = (1 - accuracy) * 0.42;
    const ang = Math.atan2(dy, dx) + (Math.random() * 2 - 1) * noise;
    const speed = clamp(d * 2.05 + 165, M.passMinSpeed, M.passMaxSpeed) * (isUser ? 1.03 : 1) * (isGK ? 1.04 : 1);
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);

    b.owner = null;
    p.hasBall = false;
    b.x = p.x + fx * 16;
    b.y = p.y + fy * 16;
    b.z = 0;
    b.vz = 0;
    b.vx = fx * speed + p.vx * 0.25;
    b.vy = fy * speed + p.vy * 0.25;
    b.passFrom = p;
    b.passTo = target;
    b.passFlight = 1.75;
    b.lastShot = null;
    b.noPickupId = p.id;
    b.noPickupT = 0.36;
    b.kickSerial++;
    b.trail = [];
    p.kickCd = 0.3;
    p.dir = Math.atan2(dy, dx);
    target.receiveAssist = 0.95;
    if (p.team === 0) b.lastHome = p;
    else b.lastAway = p;
    this.stats.passAttempts[p.team]++;

    if (p.team === 0 && !this.autoHome) {
      this.selected = target;
      this.switchLock = 1.9;
      this.charging = false;
      this.charge = 0;
    }
    this.spawnKickParticles(p, fx, fy, 0.55);
    this.emit('pass', { team: p.team, by: p, to: target, isUser: !!isUser, angle: ang, speed });
  };

  /* ------------------------------------------------------------ */
  /* Tirs                                                          */
  /* ------------------------------------------------------------ */

  P.getShotPlan = function (p, isUser) {
    const team = p.team;
    const goalY = team === 0 ? F.y : F.y2;
    let aimX;
    if (isUser) {
      const ix = this.input.mag > 0.05 ? this.input.x / this.input.mag : 0;
      if (Math.abs(ix) > 0.18) {
        aimX = 300 + clamp(ix, -1, 1) * (G.w / 2 - 12);
      } else {
        const gk = this.away[0];
        aimX = gk.x <= 300 ? G.x2 - 16 : G.x1 + 16;
      }
    } else {
      const gk = team === 0 ? this.away[0] : this.home[0];
      aimX = gk.x <= 300 ? G.x2 - 13 : G.x1 + 13;
      if (Math.abs(aimX - p.x) < 26) aimX = p.x < 300 ? G.x2 - 16 : G.x1 + 16;
    }
    aimX = clamp(aimX, G.x1 + 12, G.x2 - 12);
    return { aimX, goalY, attackDir: team === 0 ? -1 : 1 };
  };

  P.userShoot = function (charge) {
    const p = this.selected;
    if (!p || this.ball.owner !== p) return;
    const plan = this.getShotPlan(p, true);
    const power = 0.34 + 0.66 * clamp(charge, 0, 1);
    const noise = (1 - charge * 0.55) * 0.028;
    const ang = Math.atan2(plan.goalY - p.y, plan.aimX - p.x) + (Math.random() * 2 - 1) * noise;
    this.shootBall(p, ang, power, true, plan.aimX);
  };

  P.shootBall = function (p, ang, power, isUser, aimX) {
    const b = this.ball;
    if (b.owner !== p) return;
    const speed = M.shotMinSpeed + M.shotSpeedRange * power;
    const fx = Math.cos(ang);
    const fy = Math.sin(ang);
    b.owner = null;
    p.hasBall = false;
    b.x = p.x + fx * 17;
    b.y = p.y + fy * 17;
    b.z = 0.5;
    b.vz = 52 + 105 * power;
    b.vx = fx * speed + p.vx * 0.28;
    b.vy = fy * speed + p.vy * 0.28;
    b.passFrom = null;
    b.passTo = null;
    b.passFlight = 0;
    b.lastShot = { team: p.team, by: p, saved: false };
    b.noPickupId = p.id;
    b.noPickupT = 0.3;
    b.kickSerial++;
    b.trail = [];
    p.kickCd = 0.4;
    p.dir = ang;
    if (p.team === 0) b.lastHome = p;
    else b.lastAway = p;
    this.stats.shots[p.team]++;
    this.shake = Math.max(this.shake || 0, isUser ? 0.45 : 0.32);
    this.spawnKickParticles(p, fx, fy, 1);
    this.emit('shot', { team: p.team, by: p, isUser: !!isUser, power, speed, aimX });
  };

  /* ------------------------------------------------------------ */
  /* Tacles                                                        */
  /* ------------------------------------------------------------ */

  P.startTackle = function (p, dx, dy, isUser) {
    if (!p || p.isGK || p.hasBall || p.stun > 0 || p.slideT > 0 || p.tackleCd > 0) return false;
    let l = Math.hypot(dx, dy);
    if (l < 0.01) {
      dx = Math.cos(p.dir);
      dy = Math.sin(p.dir);
      l = 1;
    }
    dx /= l;
    dy /= l;
    p.slideT = 0.28;
    p.slideTotal = 0.28;
    p.slideDirX = dx;
    p.slideDirY = dy;
    p.slideHit = false;
    p.tackleCd = isUser ? 0.64 : this.diff.tackleCd;
    p.vx = dx * 348;
    p.vy = dy * 348;
    p.dir = Math.atan2(dy, dx);
    p.receiveAssist = 0;
    p.kickCd = Math.max(p.kickCd, 0.2);
    this.spawnSlideParticles(p, dx, dy);
    this.emit('slide', { player: p, isUser: !!isUser });
    return true;
  };
})();
