// PNJ : corps ragdoll PBD animé (anciens et forgerons des villages)
import { Ragdoll, R, solveJoint } from './ragdoll.js';
import { groundY } from './world.js';

export class NpcActor {
  constructor(def) {
    this.id = def.id;
    this.kind = def.kind;
    this.x = def.x;
    this.name = def.name;
    this.dialog = def.dialog;
    this.region = def.region;
    this.facing = def.kind === 'smith' ? 1 : -1;
    this.t = Math.random() * 10;
    this.phase = Math.random() * 10;
    this.startle = 0;
    this.startleDir = 1;
    this.rig = new Ragdoll('biped', def.x, groundY(def.x), this.facing, 34, 78, { npc: true });
  }

  update(dt, game) {
    const rig = this.rig;
    if (!rig) return;
    const P = rig.points;
    const p = game.player;
    this.t += dt;
    if (this.startle > 0) this.startle = Math.max(0, this.startle - dt);

    const dx = p.x - this.x;
    const near = Math.abs(dx) < 340;
    this.facing = near ? (dx >= 0 ? 1 : -1) : (this.kind === 'smith' ? 1 : -1);
    const f = this.facing;
    const gy = groundY(this.x);

    // Surprise physique : le PNJ sursaute et son ragdoll encaisse l'onde de choc
    // quand le joueur frappe juste à côté de lui.
    if (p.attackT >= 0 && Math.abs(dx) < 195 && Math.abs(p.y - gy) < 170 && this.startle <= 0) {
      this.startle = 0.78;
      this.startleDir = -Math.sign(dx) || 1;
      rig.kick(this.startleDir, 7.5, 0.55);
    }

    const startleK = this.startle > 0 ? Math.min(1, this.startle * 2.6) : 0;
    const hop = this.startle > 0 ? Math.abs(Math.sin(this.startle * Math.PI * 2.2)) * 5 : 0;
    const bob = Math.sin(this.t * 1.8 + this.phase) * 1.3;
    const lean = near ? Math.sin(this.t * 1.25) * 1.2 : 0;
    const away = -this.startleDir * f * startleK * 9;

    const pelvis = { x: this.x + away, y: gy - 34 + bob + hop };
    const chest = { x: this.x + away * 0.55 + f * 2 + lean, y: gy - 57 + bob * 0.7 + hop };
    const head = { x: chest.x + f * 2, y: gy - 74 + bob * 0.8 + hop };

    // Jambes plantées au sol
    const footL = { x: this.x - f * 5, y: gy - 1.5 };
    const footR = { x: this.x + f * 6, y: gy - 1.5 };
    const kneeL = solveJoint(pelvis.x, pelvis.y, footL.x, footL.y, rig.meta.legU, rig.meta.legF, f, 1);
    const kneeR = solveJoint(pelvis.x, pelvis.y, footR.x, footR.y, rig.meta.legU, rig.meta.legF, f, 1);

    // Bras : ancien appuyé sur son bâton, forgeron au repos ; les deux se lèvent en cas de surprise.
    let handR, handL;
    if (this.startle > 0) {
      handR = { x: chest.x + f * 18, y: chest.y - 14 - startleK * 7 };
      handL = { x: chest.x - f * 16, y: chest.y - 12 - startleK * 6 };
    } else if (this.kind === 'elder') {
      handR = { x: chest.x + f * 19, y: chest.y + 5 + bob * 0.3 };
      handL = { x: chest.x - f * 8 + Math.sin(this.t * 1.5) * 1.5, y: chest.y + 20 };
    } else {
      const tap = Math.sin(this.t * 2.1 + this.phase) * 1.4;
      handR = { x: chest.x + f * 15 + tap, y: chest.y + 20 };
      handL = { x: chest.x - f * 11, y: chest.y + 19 };
    }
    const shL = { x: chest.x - f * 4, y: chest.y + 3 };
    const shR = { x: chest.x + f * 4, y: chest.y + 3 };
    const armU = rig.meta.armU, armF = rig.meta.armF;
    const elbR = solveJoint(shR.x, shR.y, handR.x, handR.y, armU, armF, f, 1);
    const elbL = solveJoint(shL.x, shL.y, handL.x, handL.y, armU, armF, -f, 1);

    const T = new Array(P.length);
    T[R.PELVIS] = { x: pelvis.x, y: pelvis.y, f: 0.52 };
    T[R.CHEST] = { x: chest.x, y: chest.y, f: 0.52 };
    T[R.HEAD] = { x: head.x, y: head.y, f: 0.5 };
    T[R.ELBOW_L] = { x: elbL.x, y: elbL.y, f: 0.42 };
    T[R.HAND_L] = { x: handL.x, y: handL.y, f: 0.46 };
    T[R.ELBOW_R] = { x: elbR.x, y: elbR.y, f: 0.42 };
    T[R.HAND_R] = { x: handR.x, y: handR.y, f: 0.46 };
    T[R.KNEE_L] = { x: kneeL.x, y: kneeL.y, f: 0.42 };
    T[R.FOOT_L] = { x: footL.x, y: footL.y, f: 0.5 };
    T[R.KNEE_R] = { x: kneeR.x, y: kneeR.y, f: 0.42 };
    T[R.FOOT_R] = { x: footR.x, y: footR.y, f: 0.5 };
    rig.step(dt, T, { damping: 0.955 });
    this.headY = P[R.HEAD].y;
    this.chestY = P[R.CHEST].y;
  }
}
