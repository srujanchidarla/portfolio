/** Tiny walk physics: box colliders for walls and furniture, surfaces for floors, stairs and platforms. */

export type Collider = { x0: number; x1: number; z0: number; z1: number; y0: number; y1: number };
export type Surface = { x0: number; x1: number; z0: number; z1: number; bottom: number; top: (x: number, z: number) => number };

export const RADIUS = 0.25;
/** Highest ledge you can step onto. */
export const STEP = 0.6;
/** Body height that must be clear. */
export const BODY = 1.75;

export class Physics {
  colliders: Collider[] = [];
  surfaces: Surface[] = [];

  /** The floor height you'd stand on at (x, z), and whether something too tall is in the way. */
  support(x: number, z: number, feet: number) {
    let h = 0;
    let blocked = false;
    for (const s of this.surfaces) {
      if (x < s.x0 || x > s.x1 || z < s.z0 || z > s.z1) continue;
      const t = s.top(x, z);
      if (t <= feet + STEP) h = Math.max(h, t);
      else if (s.bottom < feet + BODY) blocked = true;
    }
    return { h, blocked };
  }

  hits(x: number, z: number, feet: number) {
    for (const c of this.colliders) {
      if (c.y1 <= feet + STEP || c.y0 >= feet + BODY) continue;
      if (x + RADIUS > c.x0 && x - RADIUS < c.x1 && z + RADIUS > c.z0 && z - RADIUS < c.z1) return true;
    }
    return false;
  }

  canStand(x: number, z: number, feet: number) {
    return !this.hits(x, z, feet) && !this.support(x, z, feet).blocked;
  }

  /** Slide along walls: try each axis on its own. Returns the new position and the floor under it. */
  move(x: number, z: number, feet: number, dx: number, dz: number) {
    if (dx && this.canStand(x + dx, z, feet)) x += dx;
    if (dz && this.canStand(x, z + dz, feet)) z += dz;
    return { x, z, floor: this.support(x, z, feet).h };
  }
}
