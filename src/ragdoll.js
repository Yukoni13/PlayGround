// PHYSICIA — ragdolls PBD génériques partagés par tous les personnages
// (joueur, monstres, gardiens, PNJ et GOD). Chaque personnage possède un
// squelette de points liés par des contraintes de distance, simulé en Verlet.
import { clamp, lerp, groundY } from './world.js';

// Indices communs (bipèdes, wyvernes et quadrupèdes partagent les mêmes noms)
export const R = {
  PELVIS: 0, CHEST: 1, HEAD: 2,
  ELBOW_L: 3, HAND_L: 4, ELBOW_R: 5, HAND_R: 6,
  KNEE_L: 7, FOOT_L: 8, KNEE_R: 9, FOOT_R: 10,
  TAIL1: 11, TAIL2: 12, TAIL3: 13, TAIL4: 14,
  // Blob (slime)
  CORE: 0, TOP: 1, TOP_R: 2, RIGHT: 3, BOT_R: 4, BOTTOM: 5, BOT_L: 6, LEFT: 7, TOP_L: 8,
};

export function rigTypeFor(kind) {
  if (kind === 'slime') return 'blob';
  if (kind === 'wolf' || kind === 'frost_wolf' || kind === 'sand_scorpion' || kind === 'salamander') return 'quadruped';
  if (kind === 'ash_dragon') return 'wyvern';
  return 'biped';
}

// Résout l'articulation d'un membre à deux segments (épaule -> coude -> main).
export function solveJoint(ax, ay, bx, by, l1, l2, prefX = 0, prefY = 1) {
  let dx = bx - ax, dy = by - ay;
  let d = Math.hypot(dx, dy) || 0.0001;
  const dd = clamp(d, Math.abs(l1 - l2) + 0.5, l1 + l2 - 0.5);
  const along = (l1 * l1 - l2 * l2 + dd * dd) / (2 * dd);
  const hgt = Math.sqrt(Math.max(0, l1 * l1 - along * along));
  const ux = dx / d, uy = dy / d;
  const px = -uy, py = ux;
  const s = (px * prefX + py * prefY) >= 0 ? 1 : -1;
  // si la cible est presque alignée avec la préférence, on garde un coude naturel
  return { x: ax + ux * along + px * hgt * s, y: ay + uy * along + py * hgt * s };
}

export class Ragdoll {
  constructor(type, x, baseY, facing, w, h, opts = {}) {
    this.type = type;
    this.w = w; this.h = h;
    this.opts = opts;
    this.facing = facing || 1;
    this.points = [];
    this.radii = [];
    this.rest = [];
    this.constraints = [];
    this.meta = {};
    this.limp = false;
    this.time = 0;
    this._build();
    this.place(x, baseY, this.facing);
  }

  _addPoint(x, baseY, lx, ly, r = 0) {
    this.points.push({ x: x + lx, y: baseY - ly, px: x + lx, py: baseY - ly });
    this.rest.push({ lx, ly });
    this.radii.push(r);
    return this.points.length - 1;
  }

  _link(a, b, stiffness = 1, length = null) {
    const pa = this.points[a], pb = this.points[b];
    const len = length ?? Math.hypot(pb.x - pa.x, pb.y - pa.y);
    this.constraints.push({ a, b, len, stiffness });
  }

  _attachRest() {
    // Construit les contraintes à partir des longueurs de repos calculées au placement.
    this._pendingLinks.forEach(([a, b, st, rawLen]) => {
      let len = rawLen;
      if (len == null) {
        const ra = this.rest[a], rb = this.rest[b];
        len = Math.hypot(rb.lx - ra.lx, rb.ly - ra.ly);
      }
      this.constraints.push({ a, b, len, stiffness: st });
    });
    this._pendingLinks = null;
  }

  _build() {
    const f = this.facing, w = this.w, h = this.h;
    this._pendingLinks = [];
    const link = (a, b, st = 1, len = null) => this._pendingLinks.push([a, b, st, len]);
    const P = (lx, ly, r = 0) => this._addPoint(0, 0, lx, ly, r);
    // NB : on construit d'abord à l'origine (x=0, baseY=0) puis place().

    if (this.type === 'biped') {
      P(0, h * 0.44, 0);                         // PELVIS
      P(h * 0.02, h * 0.72, 0);                  // CHEST
      P(h * 0.03, h * 0.95, h * 0.075);          // HEAD
      P(-h * 0.07, h * 0.58, 0);                 // ELBOW_L
      P(-h * 0.14, h * 0.47, 0);                 // HAND_L
      P(h * 0.10, h * 0.58, 0);                  // ELBOW_R
      P(h * 0.17, h * 0.49, 0);                  // HAND_R
      P(-h * 0.045, h * 0.23, 0);                // KNEE_L
      P(-h * 0.07, h * 0.015, 0);                // FOOT_L
      P(h * 0.05, h * 0.23, 0);                  // KNEE_R
      P(h * 0.08, h * 0.015, 0);                 // FOOT_R
      link(0, 1, 1); link(1, 2, 1);
      link(1, 3, 1); link(3, 4, 1);
      link(1, 5, 1); link(5, 6, 1);
      link(0, 7, 1); link(7, 8, 1);
      link(0, 9, 1); link(9, 10, 1);
      link(0, 2, 0.22); // colonne vertébrale légèrement raidie
      this.meta = {
        armU: h * 0.19, armF: h * 0.17, legU: h * 0.23, legF: h * 0.23,
        shoulder: { x: h * 0.05, y: h * 0.03 },
        hipW: h * 0.045, footW: h * 0.08,
      };
    } else if (this.type === 'quadruped') {
      P(-w * 0.28, h * 0.60, 0);                 // PELVIS (arrière)
      P(w * 0.12, h * 0.60, 0);                  // CHEST (avant)
      P(w * 0.42, h * 0.78, h * 0.07);           // HEAD
      P(w * 0.16, h * 0.31, 0);                  // ELBOW_L (avant)
      P(w * 0.20, h * 0.02, 0);                  // HAND_L
      P(w * 0.15, h * 0.31, 0);                  // ELBOW_R (avant)
      P(w * 0.19, h * 0.02, 0);                  // HAND_R
      P(-w * 0.25, h * 0.31, 0);                 // KNEE_L (arrière)
      P(-w * 0.31, h * 0.02, 0);                 // FOOT_L
      P(-w * 0.24, h * 0.31, 0);                 // KNEE_R (arrière)
      P(-w * 0.30, h * 0.02, 0);                 // FOOT_R
      P(-w * 0.40, h * 0.68, 0);                 // TAIL1
      P(-w * 0.52, h * 0.78, 0);                 // TAIL2
      P(-w * 0.64, h * 0.86, 0);                 // TAIL3
      P(-w * 0.76, h * 0.92, 0);                 // TAIL4
      link(0, 1, 1); link(1, 2, 1);
      link(1, 3, 1); link(3, 4, 1);
      link(1, 5, 1); link(5, 6, 1);
      link(0, 7, 1); link(7, 8, 1);
      link(0, 9, 1); link(9, 10, 1);
      link(0, 11, 1); link(11, 12, 0.9); link(12, 13, 0.9); link(13, 14, 0.9);
      this.meta = {
        legU: h * 0.29, legF: h * 0.29,
        bodyLen: w * 0.4,
      };
    } else if (this.type === 'wyvern') {
      P(-w * 0.14, h * 0.48, 0);                 // PELVIS
      P(w * 0.06, h * 0.52, 0);                  // CHEST
      P(w * 0.32, h * 0.80, h * 0.075);          // HEAD
      P(-w * 0.02, h * 0.76, 0);                 // ELBOW_L (aile)
      P(-w * 0.16, h * 1.16, 0);                 // HAND_L (aile)
      P(w * 0.02, h * 0.76, 0);                  // ELBOW_R (aile)
      P(-w * 0.10, h * 1.20, 0);                 // HAND_R (aile)
      P(-w * 0.10, h * 0.29, 0);                 // KNEE_L
      P(-w * 0.12, h * 0.10, 0);                 // FOOT_L
      P(-w * 0.06, h * 0.29, 0);                 // KNEE_R
      P(-w * 0.08, h * 0.10, 0);                 // FOOT_R
      P(-w * 0.30, h * 0.44, 0);                 // TAIL1
      P(-w * 0.44, h * 0.40, 0);                 // TAIL2
      P(-w * 0.58, h * 0.34, 0);                 // TAIL3
      P(-w * 0.72, h * 0.28, 0);                 // TAIL4
      link(0, 1, 1); link(1, 2, 1);
      link(1, 3, 1); link(3, 4, 1);
      link(1, 5, 1); link(5, 6, 1);
      link(0, 7, 1); link(7, 8, 1);
      link(0, 9, 1); link(9, 10, 1);
      link(0, 11, 1); link(11, 12, 0.9); link(12, 13, 0.9); link(13, 14, 0.9);
      this.meta = {
        wingU: Math.hypot(w * 0.08, h * 0.24), wingF: Math.hypot(w * 0.14, h * 0.40),
        legU: h * 0.2, legF: h * 0.2,
      };
    } else {
      // Blob gélatineux : noyau + anneau de 8 points
      const rx = w * 0.48, ry = h * 0.46;
      P(0, h * 0.5, 0); // CORE
      for (let i = 0; i < 8; i++) {
        const a = -Math.PI / 2 + (i / 8) * Math.PI * 2;
        P(Math.cos(a) * rx, h * 0.5 + Math.sin(a) * ry, 0);
      }
      for (let i = 1; i <= 8; i++) link(0, i, 0.55);
      for (let i = 1; i <= 8; i++) link(i, i === 8 ? 1 : i + 1, 0.85);
      link(1, 5, 0.35); link(3, 7, 0.35); // maintien de la forme
      this.meta = { rx, ry };
    }
    this._attachRest();
    this.kickWeight = this.points.map((_, i) => {
      if (this.type === 'blob') return i === 0 ? 0.7 : 1;
      if (i === R.PELVIS) return 0.55;
      if (i === R.HEAD || i === R.CHEST) return 1;
      if (i === R.HAND_L || i === R.HAND_R || i === R.ELBOW_L || i === R.ELBOW_R) return 1.15;
      if (i >= R.TAIL1) return 0.8;
      return 0.35;
    });
  }

  // Replace le squelette à sa position de repos (téléportations, réapparitions).
  place(x, baseY, facing = this.facing) {
    this.facing = facing || 1;
    for (let i = 0; i < this.points.length; i++) {
      const p = this.points[i], r = this.rest[i];
      p.x = x + r.lx * this.facing;
      p.y = baseY - r.ly;
      p.px = p.x; p.py = p.y;
    }
    this.limp = false;
  }

  step(dt, targets = null, opts = {}) {
    const limp = opts.limp ?? this.limp;
    const damping = opts.damping ?? (limp ? 0.985 : 0.965);
    const grav = (opts.gravity ?? 1) * 1900;
    const sub = 2;
    const h = Math.max(0.0001, Math.min(dt, 0.05)) / sub;
    const h2 = h * h;
    const P = this.points;
    this.time += dt;

    for (let s = 0; s < sub; s++) {
      for (let i = 0; i < P.length; i++) {
        const p = P[i];
        const vx = (p.x - p.px) * damping;
        const vy = (p.y - p.py) * damping;
        p.px = p.x; p.py = p.y;
        p.x += clamp(vx, -70, 70);
        p.y += clamp(vy, -70, 70) + grav * h2;
      }
      if (targets && !limp) {
        for (let i = 0; i < P.length; i++) {
          const t = targets[i];
          if (!t) continue;
          const p = P[i];
          const f = t.f ?? 0.2;
          p.x += (t.x - p.x) * f;
          p.y += (t.y - p.y) * f;
        }
      }
      // Contraintes de distance + collisions avec le sol
      for (let it = 0; it < 3; it++) {
        for (let c = 0; c < this.constraints.length; c++) {
          const ct = this.constraints[c];
          const a = P[ct.a], b = P[ct.b];
          let dx = b.x - a.x, dy = b.y - a.y;
          const d = Math.hypot(dx, dy) || 0.0001;
          const diff = ((d - ct.len) / d) * 0.5 * ct.stiffness;
          dx *= diff; dy *= diff;
          a.x += dx; a.y += dy; b.x -= dx; b.y -= dy;
        }
        const friction = limp ? 0.7 : 0.35;
        for (let i = 0; i < P.length; i++) {
          const p = P[i];
          const gy = groundY(p.x) - this.radii[i] - 0.6;
          if (p.y > gy) {
            const pen = p.y - gy;
            p.y = gy;
            p.x -= (p.x - p.px) * friction;
            if (p.py < gy) p.py = gy + (gy - p.py) * 0.12;
            if (pen > 0.1) p.px += (p.x - p.px) * 0.05;
          }
        }
      }
    }
  }

  // Impulsion de dégât / choc : déplace les points pour créer une vitesse Verlet.
  kick(dirX, force, up = 0.35) {
    const P = this.points, f = force;
    for (let i = 0; i < P.length; i++) {
      const p = P[i], w = this.kickWeight[i] ?? 1;
      p.x += dirX * f * w;
      p.y -= f * up * w;
    }
  }

  // Souffle / onde de choc radiale (utilisée par les explosions et les gardiens).
  blast(x, y, radius, force) {
    const P = this.points;
    for (let i = 0; i < P.length; i++) {
      const p = P[i];
      const dx = p.x - x, dy = (p.y - 30) - y;
      const d = Math.hypot(dx, dy);
      if (d >= radius || d < 0.01) continue;
      const k = (1 - d / radius) * force * (this.kickWeight[i] ?? 1);
      p.x += (dx / d) * k;
      p.y += (dy / d) * k * 0.75 - k * 0.15;
    }
  }

  collapse() { this.limp = true; }
  wake() { this.limp = false; }
}

// ─────────────────────────── Hitbox corporelle (ragdoll) ───────────────────────────
// La hitbox de chaque personnage est son corps : segments entre les os du squelette.
export function segDist(ax, ay, bx, by, px, py) {
  const dx = bx - ax, dy = by - ay;
  const l2 = dx * dx + dy * dy;
  let t = l2 > 0.0001 ? ((px - ax) * dx + (py - ay) * dy) / l2 : 0;
  t = clamp(t, 0, 1);
  return Math.hypot(px - (ax + dx * t), py - (ay + dy * t));
}

// Teste si un point (avec rayon) touche le corps simulé d'un ragdoll.
export function rigBodyHit(rig, x, y, extra = 0) {
  if (!rig) return false;
  const P = rig.points, w = rig.w, h = rig.h;
  const type = rig.type;
  if (type === 'blob') {
    const c = P[0];
    const rx = w * 0.47 + extra, ry = h * 0.45 + extra;
    if (rx > 0 && ry > 0) {
      const dx = (x - c.x) / rx, dy = (y - c.y) / ry;
      if (dx * dx + dy * dy <= 1) return true;
    }
    for (let i = 1; i <= 8; i++) {
      const p = P[i];
      if (Math.hypot(x - p.x, y - p.y) <= h * 0.18 + extra) return true;
    }
    return false;
  }
  const seg = (ia, ib, r) => {
    const a = P[ia], b = P[ib];
    if (!a || !b) return false;
    return segDist(a.x, a.y, b.x, b.y, x, y) <= r + extra;
  };
  const head = P[R.HEAD];
  if (type === 'quadruped') {
    const hr = clamp(h * 0.24, 6, 24);
    if (head && Math.hypot(x - head.x, y - head.y) <= hr + extra) return true;
    return seg(R.PELVIS, R.CHEST, h * 0.30) || seg(R.CHEST, R.HEAD, h * 0.16)
      || seg(R.CHEST, R.ELBOW_L, h * 0.08) || seg(R.ELBOW_L, R.HAND_L, h * 0.07)
      || seg(R.CHEST, R.ELBOW_R, h * 0.08) || seg(R.ELBOW_R, R.HAND_R, h * 0.07)
      || seg(R.PELVIS, R.KNEE_L, h * 0.09) || seg(R.KNEE_L, R.FOOT_L, h * 0.07)
      || seg(R.PELVIS, R.KNEE_R, h * 0.09) || seg(R.KNEE_R, R.FOOT_R, h * 0.07)
      || seg(R.PELVIS, R.TAIL1, h * 0.08) || seg(R.TAIL1, R.TAIL2, h * 0.07)
      || seg(R.TAIL2, R.TAIL3, h * 0.06) || seg(R.TAIL3, R.TAIL4, h * 0.05);
  }
  if (type === 'wyvern') {
    const hr = clamp(h * 0.12, 8, 24);
    if (head && Math.hypot(x - head.x, y - head.y) <= hr + extra) return true;
    return seg(R.PELVIS, R.CHEST, w * 0.16) || seg(R.CHEST, R.HEAD, w * 0.13)
      || seg(R.CHEST, R.ELBOW_L, w * 0.08) || seg(R.ELBOW_L, R.HAND_L, w * 0.06)
      || seg(R.CHEST, R.ELBOW_R, w * 0.08) || seg(R.ELBOW_R, R.HAND_R, w * 0.06)
      || seg(R.PELVIS, R.KNEE_L, w * 0.08) || seg(R.KNEE_L, R.FOOT_L, w * 0.06)
      || seg(R.PELVIS, R.KNEE_R, w * 0.08) || seg(R.KNEE_R, R.FOOT_R, w * 0.06)
      || seg(R.PELVIS, R.TAIL1, w * 0.11) || seg(R.TAIL1, R.TAIL2, w * 0.09)
      || seg(R.TAIL2, R.TAIL3, w * 0.075) || seg(R.TAIL3, R.TAIL4, w * 0.06);
  }
  // bipède : torse, tête, bras et jambes
  const hr = clamp(h * 0.115, 5.5, 20);
  if (head && Math.hypot(x - head.x, y - head.y) <= hr + extra) return true;
  const torsoR = Math.max(6, w * 0.32);
  const limbR = Math.max(3.2, Math.min(w, h) * 0.095);
  return seg(R.PELVIS, R.CHEST, torsoR) || seg(R.CHEST, R.HEAD, hr * 0.55)
    || seg(R.CHEST, R.ELBOW_L, limbR) || seg(R.ELBOW_L, R.HAND_L, limbR * 0.9)
    || seg(R.CHEST, R.ELBOW_R, limbR) || seg(R.ELBOW_R, R.HAND_R, limbR * 0.9)
    || seg(R.PELVIS, R.KNEE_L, limbR * 1.05) || seg(R.KNEE_L, R.FOOT_L, limbR)
    || seg(R.PELVIS, R.KNEE_R, limbR * 1.05) || seg(R.KNEE_R, R.FOOT_R, limbR);
}
