// PHYSICIA — moteur physique 2D compact (cercles + rectangles orientés, impulsions, repos).
// Repère : x vers la droite, y vers le bas. Le sol est en y = 0, les objets sont au-dessus (y < 0).

export const V = {
  add: (a, b) => ({ x: a.x + b.x, y: a.y + b.y }),
  sub: (a, b) => ({ x: a.x - b.x, y: a.y - b.y }),
  mul: (a, s) => ({ x: a.x * s, y: a.y * s }),
  dot: (a, b) => a.x * b.x + a.y * b.y,
  cross: (a, b) => a.x * b.y - a.y * b.x,
  len: (a) => Math.hypot(a.x, a.y),
  len2: (a) => a.x * a.x + a.y * a.y,
  dist: (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  norm: (a) => { const l = Math.hypot(a.x, a.y); return l > 1e-9 ? { x: a.x / l, y: a.y / l } : { x: 0, y: 0 }; },
  perp: (a) => ({ x: -a.y, y: a.x }),
  rot: (v, a) => { const c = Math.cos(a), s = Math.sin(a); return { x: v.x * c - v.y * s, y: v.x * s + v.y * c }; },
  clamp: (v, lo, hi) => Math.max(lo, Math.min(hi, v)),
  lerp: (a, b, t) => a + (b - a) * t,
  angleOf: (v) => Math.atan2(v.y, v.x),
  fromAngle: (a, l = 1) => ({ x: Math.cos(a) * l, y: Math.sin(a) * l }),
};
export const clamp = V.clamp;
export const TAU = Math.PI * 2;
export function wrapAngle(a) { while (a > Math.PI) a -= TAU; while (a < -Math.PI) a += TAU; return a; }
export function angleDelta(target, current) { return wrapAngle(target - current); }
export function approachAngle(current, target, maxStep) {
  const d = angleDelta(target, current);
  if (Math.abs(d) <= maxStep) return target;
  return current + Math.sign(d) * maxStep;
}
export function mulberry32(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

let NEXT_BODY_ID = 1;
export class Body {
  constructor(opts = {}) {
    this.id = NEXT_BODY_ID++;
    this.kind = opts.kind || 'prop'; // prop | weapon | character | static
    this.shape = opts.shape || 'circle'; // circle | box
    this.pos = { x: opts.x || 0, y: opts.y || 0 };
    this.vel = { x: opts.vx || 0, y: opts.vy || 0 };
    this.angle = opts.angle || 0;
    this.angVel = opts.angVel || 0;
    this.mass = opts.mass ?? 1;
    this.isStatic = !!opts.isStatic;
    this.invMass = this.isStatic ? 0 : 1 / this.mass;
    this.r = opts.r || 0;
    this.hw = opts.hw || 0;
    this.hh = opts.hh || 0;
    this.groundExtent = opts.groundExtent ?? (this.shape === 'circle' ? this.r : 0);
    this.fixedRotation = opts.fixedRotation ?? (this.kind === 'character');
    let inertia = 0;
    if (this.shape === 'circle') inertia = 0.5 * this.mass * this.r * this.r;
    else inertia = this.mass * ((2 * this.hw) ** 2 + (2 * this.hh) ** 2) / 12;
    this.inertia = Math.max(inertia, 1e-6);
    this.invInertia = (this.isStatic || this.fixedRotation) ? 0 : 1 / this.inertia;
    this.restitution = opts.restitution ?? 0.12;
    this.friction = opts.friction ?? 0.55;
    this.rollDamp = opts.rollDamp ?? (this.shape === 'circle' ? 1.4 : 3.2);
    this.gravityFactor = opts.gravityFactor ?? 1;
    this.actor = opts.actor || null;       // personnage propriétaire (corps de personnage)
    this.weapon = opts.weapon || null;     // définition d'arme (si kind === 'weapon')
    this.propDef = opts.propDef || null;
    this.heldBy = null;
    this.ignoreActor = null;
    this.ignoreTimer = 0;
    this.sleeping = false;
    this.sleepTimer = 0;
    this.onGround = false;
    this.inWater = false;
    this.rollAngle = 0; // pour l'affichage des cercles
    this.floatOffset = 0;
    this.home = opts.home || null; // pour le retour magnétique / boomerang
    this.userData = {};
  }
  wake() { this.sleeping = false; this.sleepTimer = 0; }
  localToWorld(x, y) {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    return { x: this.pos.x + x * c - y * s, y: this.pos.y + x * s + y * c };
  }
  worldToLocal(x, y) {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    const dx = x - this.pos.x, dy = y - this.pos.y;
    return { x: dx * c + dy * s, y: -dx * s + dy * c };
  }
  toWorldVec(x, y) {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    return { x: x * c - y * s, y: x * s + y * c };
  }
  velocityAt(x, y) {
    const rx = x - this.pos.x, ry = y - this.pos.y;
    return { x: this.vel.x - this.angVel * ry, y: this.vel.y + this.angVel * rx };
  }
  applyImpulse(jx, jy, px = this.pos.x, py = this.pos.y) {
    if (this.isStatic) return;
    this.vel.x += jx * this.invMass;
    this.vel.y += jy * this.invMass;
    if (this.invInertia > 0) {
      const rx = px - this.pos.x, ry = py - this.pos.y;
      this.angVel += (rx * jy - ry * jx) * this.invInertia;
    }
  }
  applyForce(fx, fy, dt) { if (!this.isStatic) { this.vel.x += fx * this.invMass * dt; this.vel.y += fy * this.invMass * dt; } }
  corners() {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    const { x, y } = this.pos, hw = this.hw, hh = this.hh;
    return [
      { x: x - hw * c + hh * s, y: y - hw * s - hh * c },
      { x: x + hw * c + hh * s, y: y + hw * s - hh * c },
      { x: x + hw * c - hh * s, y: y + hw * s + hh * c },
      { x: x - hw * c - hh * s, y: y - hw * s + hh * c },
    ];
  }
  axes() {
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    return [{ x: c, y: s }, { x: -s, y: c }];
  }
  support(dir) {
    if (this.shape === 'circle') return { x: this.pos.x + dir.x * this.r, y: this.pos.y + dir.y * this.r };
    const c = Math.cos(this.angle), s = Math.sin(this.angle);
    const sx = Math.sign(dir.x * c + dir.y * s) || 1;
    const sy = Math.sign(-dir.x * s + dir.y * c) || 1;
    return { x: this.pos.x + c * this.hw * sx - s * this.hh * sy, y: this.pos.y + s * this.hw * sx + c * this.hh * sy };
  }
  boundsRadius() { return this.shape === 'circle' ? this.r : Math.hypot(this.hw, this.hh); }
}

function circleCircle(a, b) {
  const dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y;
  const rr = a.r + b.r;
  const d2 = dx * dx + dy * dy;
  if (d2 >= rr * rr) return null;
  const d = Math.sqrt(d2);
  const n = d > 1e-6 ? { x: dx / d, y: dy / d } : { x: 0, y: -1 };
  const pen = rr - d;
  const p = { x: a.pos.x + n.x * (a.r - pen * 0.5), y: a.pos.y + n.y * (a.r - pen * 0.5) };
  return { normal: n, pen, contacts: [p] };
}

// N circulaire, B boîte. Normale de A (cercle) vers B (boîte).
function circleBox(a, b) {
  const l = b.worldToLocal(a.pos.x, a.pos.y);
  const qx = clamp(l.x, -b.hw, b.hw), qy = clamp(l.y, -b.hh, b.hh);
  const inside = Math.abs(l.x) <= b.hw && Math.abs(l.y) <= b.hh;
  if (!inside) {
    const dx = l.x - qx, dy = l.y - qy;
    const d2 = dx * dx + dy * dy;
    if (d2 >= a.r * a.r) return null;
    const d = Math.sqrt(d2) || 1e-6;
    const outLocal = { x: dx / d, y: dy / d }; // de la boîte vers le cercle
    const n = V.rot({ x: -outLocal.x, y: -outLocal.y }, b.angle);
    const pen = a.r - d;
    const p = b.localToWorld(qx, qy);
    return { normal: n, pen, contacts: [p] };
  }
  // Centre du cercle à l'intérieur de la boîte : on ressort par la face la plus proche.
  const dx = b.hw - Math.abs(l.x), dy = b.hh - Math.abs(l.y);
  let outLocal;
  let pen;
  if (dx < dy) { outLocal = { x: Math.sign(l.x) || 1, y: 0 }; pen = a.r + dx; }
  else { outLocal = { x: 0, y: Math.sign(l.y) || 1 }; pen = a.r + dy; }
  const n = V.rot({ x: -outLocal.x, y: -outLocal.y }, b.angle);
  const p = b.localToWorld(clamp(l.x, -b.hw, b.hw), clamp(l.y, -b.hh, b.hh));
  return { normal: n, pen, contacts: [p] };
}

function boxBox(a, b) {
  const axes = [...a.axes(), ...b.axes()];
  const d = { x: b.pos.x - a.pos.x, y: b.pos.y - a.pos.y };
  let best = null;
  for (const ax of axes) {
    const ra = a.hw * Math.abs(V.dot(ax, a.axes()[0])) + a.hh * Math.abs(V.dot(ax, a.axes()[1]));
    const rb = b.hw * Math.abs(V.dot(ax, b.axes()[0])) + b.hh * Math.abs(V.dot(ax, b.axes()[1]));
    const dist = Math.abs(V.dot(d, ax));
    const overlap = ra + rb - dist;
    if (overlap <= 0) return null;
    if (!best || overlap < best.overlap) {
      const n = V.dot(d, ax) >= 0 ? ax : { x: -ax.x, y: -ax.y };
      best = { overlap, normal: n };
    }
  }
  const n = best.normal;
  // Points de contact : sommets de A dans B et de B dans A.
  const pts = [];
  const add = (p) => { if (!pts.some((q) => Math.abs(q.x - p.x) + Math.abs(q.y - p.y) < 1.5)) pts.push(p); };
  const eps = 1.2;
  for (const p of a.corners()) {
    const l = b.worldToLocal(p.x, p.y);
    if (Math.abs(l.x) <= b.hw + eps && Math.abs(l.y) <= b.hh + eps) add(p);
  }
  for (const p of b.corners()) {
    const l = a.worldToLocal(p.x, p.y);
    if (Math.abs(l.x) <= a.hw + eps && Math.abs(l.y) <= a.hh + eps) add(p);
  }
  if (!pts.length) {
    const pa = a.support(n), pb = b.support({ x: -n.x, y: -n.y });
    add({ x: (pa.x + pb.x) / 2, y: (pa.y + pb.y) / 2 });
  }
  if (pts.length > 2) {
    // garder les deux points les plus extrêmes le long de la tangente
    const t = { x: -n.y, y: n.x };
    pts.sort((p, q) => V.dot(p, t) - V.dot(q, t));
    return { normal: n, pen: best.overlap, contacts: [pts[0], pts[pts.length - 1]] };
  }
  return { normal: n, pen: best.overlap, contacts: pts };
}

export function collide(a, b) {
  if (a.shape === 'circle' && b.shape === 'circle') return circleCircle(a, b);
  if (a.shape === 'circle' && b.shape === 'box') return circleBox(a, b);
  if (a.shape === 'box' && b.shape === 'circle') {
    const hit = circleBox(b, a);
    if (!hit) return null;
    return { normal: { x: -hit.normal.x, y: -hit.normal.y }, pen: hit.pen, contacts: hit.contacts };
  }
  return boxBox(a, b);
}

export class World {
  constructor(opts = {}) {
    this.gravity = opts.gravity ?? 1800;
    this.halfWidth = opts.halfWidth ?? 1200;
    this.bodies = [];
    this.impacts = [];
    this.frame = 0;
  }
  add(body) { this.bodies.push(body); return body; }
  remove(body) {
    const i = this.bodies.indexOf(body);
    if (i >= 0) this.bodies.splice(i, 1);
    if (body.heldBy && body.heldBy.heldBody === body) body.heldBy.heldBody = null;
  }
  clear() { this.bodies.length = 0; }

  shouldSkip(a, b) {
    if (a === b) return true;
    if (a.isStatic && b.isStatic) return true;
    if (a.sleeping && b.sleeping) return true;
    // Une arme tenue ne collisionne ni son porteur, ni l'arme tenue par un autre.
    if (a.heldBy && (b === a.heldBy.body || b.actor === a.heldBy)) return true;
    if (b.heldBy && (a === b.heldBy.body || a.actor === b.heldBy)) return true;
    if (a.heldBy && b.heldBy) return true;
    if (a.ignoreTimer > 0 && a.ignoreActor && b.actor === a.ignoreActor) return true;
    if (b.ignoreTimer > 0 && b.ignoreActor && a.actor === b.ignoreActor) return true;
    return false;
  }

  step(dt) {
    this.frame++;
    const impacts = [];
    this.impacts = impacts;
    const g = this.gravity;

    for (const b of this.bodies) {
      if (b.ignoreTimer > 0) b.ignoreTimer = Math.max(0, b.ignoreTimer - dt);
      if (b.isStatic || b.sleepTimer < 0) continue;
      if (b.kind === 'character' && b.actor && b.actor.heldBody) b.wake();
      if (b.heldBy) b.wake();
      if (b.sleeping) continue;
      b.vel.y += g * (b.gravityFactor ?? 1) * dt;
      b.pos.x += b.vel.x * dt;
      b.pos.y += b.vel.y * dt;
      if (!b.fixedRotation) b.angle += b.angVel * dt;
      if (b.shape === 'circle') b.rollAngle = b.angle;
    }

    this.solveBounds(impacts);
    this.solvePairs(impacts);
    this.solveBounds(impacts, true);

    for (const b of this.bodies) {
      if (b.isStatic || b.heldBy) { b.sleepTimer = 0; continue; }
      const grounded = b.onGround && Math.abs(b.vel.x) < 9 && Math.abs(b.vel.y) < 9 && Math.abs(b.angVel) < 0.22;
      if (grounded) {
        b.sleepTimer += dt;
        if (b.sleepTimer > 0.55 && b.kind !== 'character') {
          b.sleeping = true; b.vel.x = 0; b.vel.y = 0; b.angVel = 0;
        }
      } else b.sleepTimer = 0;
    }
  }

  solveBounds(impacts, secondPass = false) {
    const W = this.halfWidth;
    for (const b of this.bodies) {
      if (b.isStatic || b.heldBy || b.sleeping) continue;
      // Le drapeau de contact sol est calculé au premier passage ; la seconde passe
      // ne doit pas l'effacer alors que la pénétration vient d'être résorbée.
      if (!secondPass) b.onGround = false;
      if (b.shape === 'circle') {
        // Sol
        const bottom = b.pos.y + b.groundExtent;
        if (bottom > 0) {
          const pen = bottom;
          b.pos.y -= pen;
          const vAt = b.velocityAt(b.pos.x, b.pos.y + b.groundExtent);
          const vn = vAt.y; // normale sol -> corps : (0,-1) ; vitesse entrante = vn > 0
          if (vn > 0) {
            const rx = 0, ry = b.groundExtent;
            const rn = rx * 0 - ry * -1; // cross(r, n) avec n=(0,-1) = rx*ny - ry*nx = 0 - ry*0? calcul direct ci-dessous
            const crossN = (b.pos.x - b.pos.x) * -1 - (b.pos.y + b.groundExtent - b.pos.y) * 0; // 0 pour un cercle au point bas
            const invDenomN = b.invMass + (b.invInertia > 0 ? (crossN * crossN) * b.invInertia : 0);
            const e = vn > 90 ? b.restitution : 0;
            const jn = -(1 + e) * vn / invDenomN; // négatif = vers le haut
            b.applyImpulse(0, jn, b.pos.x, b.pos.y + b.groundExtent);
            // friction
            const v2 = b.velocityAt(b.pos.x, b.pos.y + b.groundExtent);
            const vt = v2.x;
            const denomT = b.invMass + (b.invInertia > 0 ? (ry * ry) * b.invInertia : 0);
            let jt = -vt / denomT;
            const maxF = b.friction * Math.abs(jn);
            jt = clamp(jt, -maxF, maxF);
            b.applyImpulse(jt, 0, b.pos.x, b.pos.y + b.groundExtent);
            if (b.kind === 'character') { b.vel.x = v2.x; }
            b.angVel *= Math.max(0, 1 - b.rollDamp * 0.016);
            if (!secondPass) impacts.push({ type: 'floor', a: b, b: null, normal: { x: 0, y: -1 }, speed: vn, point: { x: b.pos.x, y: 0 } });
          }
          b.onGround = true;
        }
        // Murs
        if (b.pos.x - b.r < -W) {
          const pen = -W - (b.pos.x - b.r);
          b.pos.x += pen;
          if (b.vel.x < 0) { const e = b.vel.x < -120 ? b.restitution : 0; b.vel.x = -b.vel.x * e; impacts.push({ type: 'wall', a: b, b: null, normal: { x: 1, y: 0 }, speed: -b.vel.x, point: { x: -W, y: b.pos.y } }); }
        } else if (b.pos.x + b.r > W) {
          const pen = (b.pos.x + b.r) - W;
          b.pos.x -= pen;
          if (b.vel.x > 0) { const e = b.vel.x > 120 ? b.restitution : 0; b.vel.x = -b.vel.x * e; impacts.push({ type: 'wall', a: b, b: null, normal: { x: -1, y: 0 }, speed: b.vel.x, point: { x: W, y: b.pos.y } }); }
        }
      } else {
        // Boîte : coins contre le sol.
        let corners = b.corners();
        let maxPen = 0;
        for (const p of corners) if (p.y > maxPen) maxPen = p.y;
        if (maxPen > 0) {
          b.pos.y -= maxPen * (secondPass ? 1 : 0.85);
          corners = b.corners();
          let floorImpulseSum = 0;
          let strongest = 0, strongestPoint = null;
          const n = { x: 0, y: -1 };
          for (let iter = 0; iter < 2; iter++) {
            for (const p of corners) {
              if (p.y < -0.5) continue;
              const vAt = b.velocityAt(p.x, p.y);
              const vn = vAt.y;
              if (vn <= 0) continue;
              const rx = p.x - b.pos.x, ry = p.y - b.pos.y;
              const crossN = rx * n.y - ry * n.x;
              const invDenom = b.invMass + crossN * crossN * b.invInertia;
              const e = (iter === 0 && vn > 110) ? b.restitution : 0;
              let jn = -(1 + e) * vn / invDenom;
              // Limiter pour ne pas dépasser la vitesse d'approche (stabilité multi-contacts)
              jn = Math.max(jn, -b.mass * Math.max(vn, 0) * 1.4);
              b.applyImpulse(0, jn, p.x, p.y);
              floorImpulseSum += -jn;
              // friction tangentielle
              const v2 = b.velocityAt(p.x, p.y);
              const t = { x: 1, y: 0 };
              const crossT = rx * t.y - ry * t.x;
              const invDenomT = b.invMass + crossT * crossT * b.invInertia;
              let jt = -v2.x / invDenomT;
              const maxF = b.friction * Math.abs(jn);
              jt = clamp(jt, -maxF, maxF);
              b.applyImpulse(jt, 0, p.x, p.y);
              if (vn > strongest) { strongest = vn; strongestPoint = { x: p.x, y: 0 }; }
            }
          }
          b.angVel *= Math.max(0, 1 - b.rollDamp * (secondPass ? 0.008 : 0.018));
          b.onGround = true;
          if (!secondPass && strongest > 0) impacts.push({ type: 'floor', a: b, b: null, normal: n, speed: strongest, point: strongestPoint, impulse: floorImpulseSum });
        }
        // Murs (coins)
        corners = b.corners();
        let minX = Infinity, maxX = -Infinity;
        for (const p of corners) { if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x; }
        if (minX < -W) {
          const pen = -W - minX;
          const vx = b.vel.x;
          b.pos.x += pen;
          for (const p of corners) {
            const vAt = b.velocityAt(p.x, p.y);
            if (vAt.x < 0) {
              const rx = p.x - b.pos.x, ry = p.y - b.pos.y;
              const crossN = rx * 0 - ry * 1;
              const invDenom = b.invMass + crossN * crossN * b.invInertia;
              const jn = -(1 + (vAt.x < -130 ? b.restitution : 0)) * vAt.x / invDenom;
              b.applyImpulse(jn, 0, p.x, p.y);
            }
          }
          if (!secondPass && vx < -80) impacts.push({ type: 'wall', a: b, b: null, normal: { x: 1, y: 0 }, speed: -vx, point: { x: -W, y: b.pos.y } });
        } else if (maxX > W) {
          const pen = maxX - W;
          const vx = b.vel.x;
          b.pos.x -= pen;
          for (const p of corners) {
            const vAt = b.velocityAt(p.x, p.y);
            if (vAt.x > 0) {
              const rx = p.x - b.pos.x, ry = p.y - b.pos.y;
              const crossN = rx * 0 - ry * -1;
              const invDenom = b.invMass + crossN * crossN * b.invInertia;
              const jn = -(1 + (vAt.x > 130 ? b.restitution : 0)) * vAt.x / invDenom;
              b.applyImpulse(jn, 0, p.x, p.y);
            }
          }
          if (!secondPass && vx > 80) impacts.push({ type: 'wall', a: b, b: null, normal: { x: -1, y: 0 }, speed: vx, point: { x: W, y: b.pos.y } });
        }
      }
    }
  }

  solvePairs(impacts) {
    const bodies = this.bodies;
    const n = bodies.length;
    for (let i = 0; i < n; i++) {
      const a = bodies[i];
      if (a.isStatic) continue;
      for (let j = i + 1; j < n; j++) {
        const b = bodies[j];
        if (b.isStatic) continue;
        if (this.shouldSkip(a, b)) continue;
        if (a.sleeping && b.sleeping) continue;
        // Large phase grossière
        const br = a.boundsRadius() + b.boundsRadius() + 2;
        const dx = b.pos.x - a.pos.x, dy = b.pos.y - a.pos.y;
        if (dx * dx + dy * dy > br * br) continue;
        const hit = collide(a, b);
        if (!hit) continue;
        // Réveil
        if (a.sleeping && !b.sleeping) a.wake();
        if (b.sleeping && !a.sleeping) b.wake();
        if (a.sleeping || b.sleeping) continue;
        const nrm = hit.normal;
        // Correction de position
        const totalInv = a.invMass + b.invMass;
        if (totalInv > 0) {
          const corr = Math.max(hit.pen - 0.15, 0) * 0.72 / totalInv;
          a.pos.x -= nrm.x * corr * a.invMass; a.pos.y -= nrm.y * corr * a.invMass;
          b.pos.x += nrm.x * corr * b.invMass; b.pos.y += nrm.y * corr * b.invMass;
        }
        let bestSpeed = 0;
        let bestPoint = hit.contacts[0];
        let first = true;
        for (const p of hit.contacts) {
          for (let iter = 0; iter < 2; iter++) {
            const va = a.velocityAt(p.x, p.y), vb = b.velocityAt(p.x, p.y);
            const rvx = vb.x - va.x, rvy = vb.y - va.y;
            const vn = rvx * nrm.x + rvy * nrm.y;
            if (first && iter === 0) {
              first = false;
              bestSpeed = -vn;
              bestPoint = p;
            }
            if (vn > 0) continue; // séparation
            const ra = { x: p.x - a.pos.x, y: p.y - a.pos.y };
            const rb = { x: p.x - b.pos.x, y: p.y - b.pos.y };
            const raN = ra.x * nrm.y - ra.y * nrm.x;
            const rbN = rb.x * nrm.y - rb.y * nrm.x;
            const invDenom = a.invMass + b.invMass + raN * raN * a.invInertia + rbN * rbN * b.invInertia;
            if (invDenom <= 0) continue;
            const e = (-vn > 130) ? Math.min(a.restitution, b.restitution) : 0;
            const jn = -(1 + e) * vn / invDenom;
            a.applyImpulse(-jn * nrm.x, -jn * nrm.y, p.x, p.y);
            b.applyImpulse(jn * nrm.x, jn * nrm.y, p.x, p.y);
            // friction
            const va2 = a.velocityAt(p.x, p.y), vb2 = b.velocityAt(p.x, p.y);
            let tx = (vb2.x - va2.x) - nrm.x * ((vb2.x - va2.x) * nrm.x + (vb2.y - va2.y) * nrm.y);
            let ty = (vb2.y - va2.y) - nrm.y * ((vb2.x - va2.x) * nrm.x + (vb2.y - va2.y) * nrm.y);
            const tl = Math.hypot(tx, ty);
            if (tl > 1e-5) {
              tx /= tl; ty /= tl;
              const raT = ra.x * ty - ra.y * tx;
              const rbT = rb.x * ty - rb.y * tx;
              const invDenomT = a.invMass + b.invMass + raT * raT * a.invInertia + rbT * rbT * b.invInertia;
              let jt = -tl / invDenomT;
              const mu = Math.sqrt(a.friction * b.friction);
              const maxF = mu * Math.abs(jn);
              jt = clamp(jt, -maxF, maxF);
              a.applyImpulse(-jt * tx, -jt * ty, p.x, p.y);
              b.applyImpulse(jt * tx, jt * ty, p.x, p.y);
            }
          }
        }
        if (bestSpeed > 1) {
          impacts.push({ type: 'body', a, b, normal: nrm, speed: bestSpeed, point: bestPoint });
        }
      }
    }
  }
}
