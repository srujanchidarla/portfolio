import * as THREE from "three";
import { Physics } from "./physics";
import { tiled, type FarmTextures } from "./textures";

/**
 * Builds the farm: compound, garden, a two-storey house you can walk through,
 * water, energy, animals and fields. Returns the handles Farm3D needs
 * (night lighting, walkable meshes, physics).
 */

type Hole = [number, number, number, number, boolean?]; // along0, along1, y0, y1, glass?

const C = {
  grass: 0x86a95b,
  soil: 0x7a5236,
  soilDark: 0x5e3e28,
  crop: 0x4f8a35,
  trim: 0xc4693f,
  roof: 0xa9583a,
  wood: 0x8a5a34,
  woodDark: 0x5c3a20,
  stone: 0xc9bca4,
  path: 0xd9c9a3,
  leaf: 0x3f7d32,
  leafLight: 0x6aa84a,
  panel: 0x1d3557,
  metal: 0x9aa3ad,
  black: 0x222222,
  white: 0xf7f5ef,
};

export function buildWorld(scene: THREE.Scene, tex: FarmTextures) {
  const physics = new Physics();
  const walkables: THREE.Object3D[] = [];
  const ownTextures: THREE.Texture[] = [];

  /* ── material + geometry helpers ── */
  const mats = new Map<string, THREE.MeshStandardMaterial>();
  const mat = (color: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const key = `${color}-${JSON.stringify(opts)}`;
    let m = mats.get(key);
    if (!m) {
      m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...opts });
      mats.set(key, m);
    }
    return m;
  };
  const leafMat = (color: number) => mat(color, { flatShading: true });
  const texMat = (t: THREE.Texture, rx: number, ry: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
    const map = tiled(t, rx, ry);
    ownTextures.push(map);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.9, ...opts });
  };

  const add = (mesh: THREE.Mesh, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };
  const box = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number, parent?: THREE.Object3D) =>
    add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, parent);
  const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 12, parent?: THREE.Object3D) =>
    add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z, parent);
  const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D) =>
    add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m), x, y, z, parent);

  const collide = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number) =>
    physics.colliders.push({ x0: Math.min(x0, x1), x1: Math.max(x0, x1), z0: Math.min(z0, z1), z1: Math.max(z0, z1), y0, y1 });
  /** A box you can't walk through. */
  const solid = (w: number, h: number, d: number, m: THREE.Material | THREE.Material[], x: number, y: number, z: number) => {
    collide(x - w / 2, x + w / 2, z - d / 2, z + d / 2, y - h / 2, y + h / 2);
    return box(w, h, d, m, x, y, z);
  };
  const flatSurface = (x0: number, x1: number, z0: number, z1: number, top: number, bottom: number) =>
    physics.surfaces.push({ x0, x1, z0, z1, bottom, top: () => top });
  const walkable = <T extends THREE.Object3D>(o: T) => {
    walkables.push(o);
    return o;
  };

  /* ── materials ── */
  const plasterM = texMat(tex.plaster, 1, 1);
  const innerWallM = texMat(tex.plaster, 1, 1, { color: 0xfbf7ef });
  const trimM = mat(C.trim);
  const roofM = mat(C.roof);
  const ceilM = mat(0xfaf8f2, { roughness: 1 });
  const stoneTexM = texMat(tex.stone, 6, 1);
  const glassM = new THREE.MeshPhysicalMaterial({
    color: 0xbfd9e6,
    roughness: 0.05,
    metalness: 0,
    transparent: true,
    opacity: 0.28,
    emissive: 0x000000,
    depthWrite: false,
  });
  const fabric = (color: number) => texMat(tex.fabric, 2, 2, { color, roughness: 1 });

  /* ── ground ── */
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 48), texMat(tex.grass, 14, 10.5));
  ground.rotation.x = -Math.PI / 2;
  ground.receiveShadow = true;
  scene.add(walkable(ground));
  const outer = new THREE.Mesh(new THREE.CircleGeometry(260, 48), texMat(tex.grass, 90, 90, { color: 0xb8c98f }));
  outer.rotation.x = -Math.PI / 2;
  outer.position.y = -0.04;
  outer.receiveShadow = true;
  scene.add(outer);

  /* ── compound wall + gate (18) ── */
  const wallTex = (len: number) => texMat(tex.stone, len / 3, 0.6);
  solid(60, 1.4, 0.35, wallTex(60), 0, 0.7, -22);
  solid(0.35, 1.4, 44, wallTex(44), -30, 0.7, 0);
  solid(0.35, 1.4, 44, wallTex(44), 30, 0.7, 0);
  solid(27.4, 1.4, 0.35, wallTex(27), -16.3, 0.7, 22);
  solid(27.4, 1.4, 0.35, wallTex(27), 16.3, 0.7, 22);
  solid(0.8, 2.6, 0.8, trimM, -2.8, 1.3, 22);
  solid(0.8, 2.6, 0.8, trimM, 2.8, 1.3, 22);
  ball(0.45, mat(0xf2e8d5), -2.8, 2.9, 22);
  ball(0.45, mat(0xf2e8d5), 2.8, 2.9, 22);
  const gateM = mat(C.woodDark);
  for (let i = 0; i < 9; i++) box(0.12, 1.7, 0.12, gateM, -2.2 + i * 0.55, 0.95, 22);
  box(4.6, 0.15, 0.15, gateM, 0, 0.4, 22);
  box(4.6, 0.15, 0.15, gateM, 0, 1.6, 22);
  collide(-2.4, 2.4, 21.85, 22.15, 0, 1.8);

  /* ── winding path (3) with solar lamps (7) ── */
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0, 22),
    new THREE.Vector3(2.5, 0, 18.5),
    new THREE.Vector3(-1.5, 0, 14.5),
    new THREE.Vector3(1, 0, 11),
    new THREE.Vector3(0, 0, 7.6),
  ]);
  const pathM = texMat(tex.stone, 1, 1, { color: 0xeadcbc });
  const stoneAt = (x: number, z: number, r: number) => {
    const s = new THREE.Mesh(new THREE.CylinderGeometry(r, r + 0.05, 0.08, 12), pathM);
    s.position.set(x, 0.05, z);
    s.receiveShadow = true;
    scene.add(walkable(s));
  };
  curve.getSpacedPoints(18).forEach((p) => stoneAt(p.x, p.z, 0.75));
  for (let z = -2; z >= -8; z -= 1.3) stoneAt(7.5, z, 0.7);

  const lampHeads: THREE.Mesh[] = [];
  const lampLights: THREE.PointLight[] = [];
  const lampSpots: [number, number][] = [];
  [2, 5, 8, 11, 14, 17].forEach((i, k) => {
    const p = curve.getPointAt(i / 18);
    lampSpots.push([p.x + (k % 2 === 0 ? 1.6 : -1.6), p.z]);
  });
  lampSpots.push([9, -3], [9, -7]);
  lampSpots.forEach(([x, z], i) => {
    cyl(0.07, 0.07, 1.4, mat(C.black), x, 0.7, z, 6);
    const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), new THREE.MeshStandardMaterial({ color: 0xfff3c4, roughness: 0.6 }));
    head.position.set(x, 1.5, z);
    scene.add(head);
    lampHeads.push(head);
    box(0.5, 0.04, 0.5, mat(C.panel), x, 1.63, z);
    if (i % 2 === 0) {
      const l = new THREE.PointLight(0xffd27a, 0, 10, 1.6);
      l.position.set(x, 1.7, z);
      scene.add(l);
      lampLights.push(l);
    }
  });

  /* ── house (1, 2, 6): a real two-storey shell you can walk into ── */
  // Footprint x -6..6, z -1..7. Ground floor 0..3.2, slab 3.2..3.5, first floor 3.5..6.43, roof 6.43..6.78.
  const G0 = 0;
  const G1 = 3.2;
  const F0 = 3.5;
  const F1 = 6.43;

  const sill = (len: number, along: "x" | "z", a: number, y: number, fixed: number, t: number) => {
    if (along === "x") box(len + 0.12, 0.06, t + 0.12, trimM, a, y, fixed);
    else box(t + 0.12, 0.06, len + 0.12, trimM, fixed, y, a);
  };
  /** A wall with door/window holes. along = the axis the wall runs on; fixed = its position on the other axis. */
  const wall = (along: "x" | "z", fixed: number, a0: number, a1: number, y0: number, y1: number, holes: Hole[], m: THREE.Material, t = 0.2) => {
    const piece = (b0: number, b1: number, c0: number, c1: number) => {
      if (b1 - b0 < 0.01 || c1 - c0 < 0.01) return;
      const mid = (b0 + b1) / 2;
      const ym = (c0 + c1) / 2;
      if (along === "x") solid(b1 - b0, c1 - c0, t, m, mid, ym, fixed);
      else solid(t, c1 - c0, b1 - b0, m, fixed, ym, mid);
    };
    let cursor = a0;
    [...holes].sort((p, q) => p[0] - q[0]).forEach(([h0, h1, v0, v1, glass]) => {
      piece(cursor, h0, y0, y1);
      piece(h0, h1, y0, v0);
      piece(h0, h1, v1, y1);
      if (glass) {
        const mid = (h0 + h1) / 2;
        const pane = along === "x" ? solid(h1 - h0, v1 - v0, 0.04, glassM, mid, (v0 + v1) / 2, fixed) : solid(0.04, v1 - v0, h1 - h0, glassM, fixed, (v0 + v1) / 2, mid);
        pane.castShadow = false;
        sill(h1 - h0, along, mid, v0, fixed, t);
      }
      cursor = h1;
    });
    piece(cursor, a1, y0, y1);
  };

  // ground floor shell
  wall("x", 6.9, -6, 6, G0, G1, [[-0.7, 0.7, 0, 2.3], [-4.8, -3.2, 0.9, 2.3, true], [3.2, 4.8, 0.9, 2.3, true]], plasterM);
  wall("x", -0.9, -6, 6, G0, G1, [[-4.8, -3.2, 0.9, 2.3, true], [2.4, 4.0, 1.4, 2.6, true]], plasterM);
  wall("z", -5.9, -0.8, 6.8, G0, G1, [[-0.2, 1.4, 0.9, 2.3, true], [3.6, 5.2, 0.9, 2.3, true]], plasterM);
  wall("z", 5.9, -0.8, 6.8, G0, G1, [[3.6, 5.2, 1.2, 2.3, true]], plasterM);
  // ground floor rooms: bedroom 1 at the back-left
  wall("x", 2, -5.8, -0.6, G0, G1, [[-2.4, -1.4, 0, 2.2]], innerWallM, 0.15);
  wall("z", -0.6, -0.8, 2, G0, G1, [], innerWallM, 0.15);

  // first floor shell
  wall("x", 6.9, -6, 6, F0, F1, [[-4.8, -3.2, 4.4, 5.8, true], [-1.8, -0.2, 4.4, 5.8, true], [2.8, 4.4, 4.4, 5.8, true]], plasterM);
  wall("x", -0.9, -6, 6, F0, F1, [[-3.4, -0.6, F0, 5.9], [2.2, 3.8, 4.4, 5.8, true]], plasterM);
  wall("z", -5.9, -0.8, 6.8, F0, F1, [[0, 1.6, 4.4, 5.8, true], [3.8, 5.4, 4.4, 5.8, true]], plasterM);
  wall("z", 5.9, -0.8, 6.8, F0, F1, [[3.8, 5.4, 4.4, 5.8, true]], plasterM);
  // first floor rooms: master (front-left), bedroom 3 (front-right), lounge + stair hall at the back
  wall("x", 2.5, -5.8, 5.8, F0, F1, [[-2.0, -1.0, F0, 5.7], [2.4, 3.4, F0, 5.7]], innerWallM, 0.15);
  wall("z", 1, 2.5, 6.8, F0, F1, [], innerWallM, 0.15);

  // floors
  const groundFloor = box(11.8, 0.02, 7.8, texMat(tex.tile, 6, 4), 0, 0.01, 3);
  groundFloor.castShadow = false;
  walkable(groundFloor);
  /** A floor slab. inner = faces (0 +x, 1 -x, 4 +z, 5 -z) that face indoors, painted like a ceiling instead of trim. */
  const slab = (x0: number, x1: number, z0: number, z1: number, y0: number, y1: number, top: THREE.Material, edge: THREE.Material = trimM, inner: number[] = []) => {
    const faces = [edge, edge, top, ceilM, edge, edge].map((m, i) => (inner.includes(i) ? innerWallM : m));
    const m = box(x1 - x0, y1 - y0, z1 - z0, faces, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    flatSurface(x0, x1, z0, z1, y1, y0);
    return walkable(m);
  };
  const woodTop = (w: number, d: number) => texMat(tex.wood, w / 2, d / 2);
  // first floor slab, with a hole over the stairs (x 0.4..5, z -0.8..0.9)
  slab(-6.1, 0.4, -1.1, 7.1, G1, F0, woodTop(6.5, 8.2), trimM, [0]);
  slab(5.0, 6.1, -1.1, 7.1, G1, F0, woodTop(1.1, 8.2), trimM, [1]);
  slab(0.4, 5.0, 0.9, 7.1, G1, F0, woodTop(4.6, 6.2), trimM, [5]);
  slab(0.4, 5.0, -1.1, -0.8, G1, F0, woodTop(4.6, 0.3), trimM, [4]);
  // roof
  box(12.6, 0.35, 8.6, [roofM, roofM, roofM, ceilM, roofM, roofM], 0, 6.6, 3);
  box(12.6, 0.6, 0.2, trimM, 0, 7.05, -1.2);
  box(12.6, 0.6, 0.2, trimM, 0, 7.05, 7.2);
  box(0.2, 0.6, 8.6, trimM, -6.2, 7.05, 3);
  box(0.2, 0.6, 8.6, trimM, 6.2, 7.05, 3);

  // stairs: 14 steps along +x from x 0.4 to 5.02, against the back wall
  const stepM = texMat(tex.tile, 0.6, 1.2, { color: 0xe6dccb });
  for (let i = 0; i < 14; i++) {
    const h = (i + 1) * 0.25;
    const s = box(0.33, h, 1.6, stepM, 0.4 + i * 0.33 + 0.165, h / 2, 0);
    walkable(s);
    // the open side has a handrail: you can't step off the stairs sideways
    if (i > 0) collide(0.4 + i * 0.33, 0.4 + (i + 1) * 0.33, 0.82, 0.92, h - 0.25, h + 1);
  }
  physics.surfaces.push({
    x0: 0.4,
    x1: 5.02,
    z0: -0.8,
    z1: 0.9,
    bottom: 0,
    top: (x) => Math.min(F0, Math.max(0.05, ((x - 0.4) / 4.62) * F0)),
  });
  const railM = mat(0x2f2a26, { metalness: 0.4, roughness: 0.5 });
  const rail = box(5.8, 0.06, 0.06, railM, 2.71, 1.75 + 0.95, 0.85);
  rail.rotation.z = Math.atan2(F0, 4.62);
  for (let i = 1; i < 14; i += 2) cyl(0.025, 0.025, 0.95, railM, 0.4 + i * 0.33 + 0.165, (i + 1) * 0.25 + 0.47, 0.85, 6);
  // rails around the stair hole upstairs
  solid(4.6, 0.06, 0.06, railM, 2.7, F0 + 1, 0.95);
  for (let x = 0.5; x <= 5; x += 0.45) box(0.03, 1, 0.03, railM, x, F0 + 0.5, 0.95);
  solid(0.06, 1, 1.7, railM, 0.37, F0 + 0.5, 0.05);
  collide(0.4, 5.0, 0.9, 1.0, F0, F0 + 1);

  // front verandah + door
  walkable(box(6, 0.3, 2.2, stoneTexM, 0, 0.15, 8.1));
  flatSurface(-3, 3, 7, 9.2, 0.3, 0);
  solid(0.3, 3.1, 0.3, trimM, -2.8, 1.7, 9);
  solid(0.3, 3.1, 0.3, trimM, 2.8, 1.7, 9);
  box(6.4, 0.25, 2.6, roofM, 0, 3.3, 8.2);
  // front door, swung open
  solid(0.07, 2.25, 1.35, mat(C.wood), 0.75, 1.13, 6.1);
  box(1.6, 0.12, 0.3, trimM, 0, 2.36, 6.9);
  // balcony door: sliding glass parked to the side
  box(1.4, 2.3, 0.04, glassM, -4.15, F0 + 1.15, -0.76).castShadow = false;

  // back balcony facing the fields (2)
  slab(-5, 5, -3.5, -1.1, 3.275, 3.525, stoneTexM, mat(C.stone));
  box(10, 0.12, 0.12, trimM, 0, 4.5, -3.45);
  for (let x = -5; x <= 5; x += 0.8) box(0.08, 1, 0.08, trimM, x, 4.02, -3.45);
  box(0.12, 1.1, 2.4, trimM, -5, 4.05, -2.3);
  box(0.12, 1.1, 2.4, trimM, 5, 4.05, -2.3);
  collide(-5.1, 5.1, -3.55, -3.35, 3.5, 4.6);
  collide(-5.1, -4.9, -3.5, -1.1, 3.5, 4.6);
  collide(4.9, 5.1, -3.5, -1.1, 3.5, 4.6);
  // two chairs + tea table on the balcony
  /** A chair; (bx, bz) points from the seat to its backrest. */
  const chair = (x: number, z: number, y: number, bx: number, bz: number, color = C.wood) => {
    solid(0.55, 0.45, 0.55, mat(color), x, y + 0.225, z);
    box(bx ? 0.08 : 0.55, 0.55, bx ? 0.55 : 0.08, mat(color), x + bx * 0.24, y + 0.72, z + bz * 0.24);
  };
  chair(-1, -2.4, 3.525, 0, 1);
  chair(1, -2.4, 3.525, 0, 1);
  solid(0.7, 0.45, 0.7, mat(C.woodDark), 0, 3.75, -2.6);
  cyl(0.18, 0.12, 0.1, mat(0xf5f0e6), 0, 4.03, -2.6, 10); // chai

  // rooftop solar panels (6) + battery box
  const panelM = mat(C.panel, { roughness: 0.25, metalness: 0.5 });
  for (let r = 0; r < 2; r++)
    for (let c = 0; c < 4; c++) {
      const p = box(2.2, 0.08, 1.4, panelM, -3.6 + c * 2.4, 7.25 + r * 0.05, 1 + r * 2.4);
      p.rotation.x = -0.32;
    }
  box(1.2, 0.9, 0.7, mat(C.metal), 5.2, 7.25, 6.2);
  cyl(0.1, 0.1, 6.6, mat(C.metal), -6.15, 3.3, -0.9, 6); // downpipe to the rain pit

  /* ── interiors ── */
  const roomLights: THREE.PointLight[] = [];
  const ceilingLamps: THREE.Mesh[] = [];
  const lampShadeM = new THREE.MeshStandardMaterial({ color: 0xfff6e0, emissive: 0x000000, roughness: 0.5 });
  const room = (x: number, ceiling: number, z: number) => {
    const shade = cyl(0.32, 0.32, 0.06, lampShadeM, x, ceiling - 0.05, z, 18);
    shade.castShadow = false;
    ceilingLamps.push(shade);
    const l = new THREE.PointLight(0xffe2b8, 0, 9, 1.4);
    l.position.set(x, ceiling - 0.45, z);
    scene.add(l);
    roomLights.push(l);
  };
  room(-3, G1, 4.5); // living
  room(3.6, G1, 4.5); // kitchen
  room(-3, G1, 0.5); // bedroom 1
  room(-2.4, F1, 1); // lounge
  room(-2.4, F1, 4.7); // master
  room(3.4, F1, 4.7); // bedroom 3

  const rug = (w: number, d: number, color: number, x: number, y: number, z: number) => {
    const r = box(w, 0.02, d, texMat(tex.fabric, 3, 3, { color, roughness: 1 }), x, y + 0.02, z);
    r.castShadow = false;
    walkable(r);
  };
  const plant = (x: number, y: number, z: number) => {
    cyl(0.22, 0.17, 0.45, mat(0xb5653a), x, y + 0.22, z, 10);
    ball(0.42, leafMat(0x3f7d32), x, y + 0.75, z);
    ball(0.3, leafMat(0x5c9a3c), x + 0.15, y + 1.05, z - 0.1);
    collide(x - 0.25, x + 0.25, z - 0.25, z + 0.25, y, y + 1.2);
  };
  const bed = (x: number, y: number, z: number, lenX: number, widZ: number, blanket: number, headAt: number) => {
    solid(lenX, 0.45, widZ, mat(C.woodDark), x, y + 0.225, z);
    box(lenX - 0.05, 0.2, widZ - 0.05, fabric(0xf6f3ec), x, y + 0.55, z);
    box(lenX * 0.62, 0.06, widZ, fabric(blanket), x - headAt * lenX * 0.18, y + 0.67, z);
    const hx = x + headAt * (lenX / 2 - 0.25);
    box(0.4, 0.14, widZ * 0.38, fabric(0xffffff), hx, y + 0.72, z - widZ * 0.22);
    box(0.4, 0.14, widZ * 0.38, fabric(0xffffff), hx, y + 0.72, z + widZ * 0.22);
    box(0.1, 0.95, widZ + 0.1, mat(C.woodDark), x + headAt * (lenX / 2 + 0.05), y + 0.48, z);
  };
  const wardrobe = (x: number, y: number, z: number, w: number, d: number) => {
    solid(w, 2.1, d, mat(0xd8c3a0), x, y + 1.05, z);
  };

  // living room
  rug(3.2, 2.2, 0x9b4a3a, -4, G0, 4.1);
  solid(2.8, 0.42, 0.9, fabric(0x4f6d8a), -4, 0.21, 5.95);
  box(2.8, 0.5, 0.22, fabric(0x4f6d8a), -4, 0.67, 6.36);
  box(0.22, 0.32, 0.9, fabric(0x4f6d8a), -5.3, 0.58, 5.95);
  box(0.22, 0.32, 0.9, fabric(0x4f6d8a), -2.7, 0.58, 5.95);
  box(0.4, 0.35, 0.12, fabric(0xe2b04a), -4.6, 0.62, 6.15);
  box(0.4, 0.35, 0.12, fabric(0xc4693f), -3.4, 0.62, 6.15);
  solid(1.1, 0.4, 0.6, mat(C.wood), -4, 0.2, 4.1);
  solid(2.0, 0.5, 0.4, mat(0x3b2f27), -4, 0.25, 2.3);
  const tv = box(2.0, 1.12, 0.05, mat(0x111111, { roughness: 0.2, metalness: 0.3 }), -4, 1.5, 2.11);
  tv.castShadow = false;
  // welcome message on the TV screen (unlit, so it reads like a lit display day and night)
  const tvCanvas = document.createElement("canvas");
  tvCanvas.width = 1024;
  tvCanvas.height = 560;
  const g = tvCanvas.getContext("2d")!;
  const bg = g.createLinearGradient(0, 0, 1024, 560);
  bg.addColorStop(0, "#10243a");
  bg.addColorStop(0.55, "#163b4a");
  bg.addColorStop(1, "#2a4a2c");
  g.fillStyle = bg;
  g.fillRect(0, 0, 1024, 560);
  const glow = g.createRadialGradient(512, 250, 20, 512, 250, 520);
  glow.addColorStop(0, "rgba(246, 205, 60, 0.18)");
  glow.addColorStop(1, "rgba(246, 205, 60, 0)");
  g.fillStyle = glow;
  g.fillRect(0, 0, 1024, 560);
  // little house mark
  g.strokeStyle = "#f6cd3c";
  g.lineWidth = 9;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(462, 132); g.lineTo(512, 88); g.lineTo(562, 132);
  g.moveTo(474, 122); g.lineTo(474, 168); g.lineTo(550, 168); g.lineTo(550, 122);
  g.moveTo(502, 168); g.lineTo(502, 142); g.lineTo(522, 142); g.lineTo(522, 168);
  g.stroke();
  g.textAlign = "center";
  g.textBaseline = "middle";
  const sans = "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";
  g.fillStyle = "#f6cd3c";
  g.font = `700 64px ${sans}`;
  g.fillText("Hey! Welcome to", 512, 240);
  g.fillStyle = "#fbf6ea";
  g.font = `800 84px ${sans}`;
  g.fillText("Srujan's dream house", 512, 330);
  g.fillStyle = "rgba(251, 246, 234, 0.75)";
  g.font = `500 34px ${sans}`;
  g.fillText("Make yourself at home and look around", 512, 425);
  const tvTex = new THREE.CanvasTexture(tvCanvas);
  tvTex.colorSpace = THREE.SRGBColorSpace;
  tvTex.anisotropy = 8;
  ownTextures.push(tvTex);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(1.92, 1.05), new THREE.MeshBasicMaterial({ map: tvTex, toneMapped: false }));
  screen.position.set(-4, 1.5, 2.137);
  screen.raycast = () => {};
  scene.add(screen);
  plant(-5.4, G0, 2.5);
  // dining
  solid(1.0, 0.06, 1.4, mat(C.wood), 1.9, 0.75, 5.2);
  [[1.5, 4.6], [2.3, 4.6], [1.5, 5.8], [2.3, 5.8]].forEach(([x, z]) => cyl(0.03, 0.03, 0.72, mat(C.woodDark), x, 0.36, z, 6));
  chair(1.15, 4.85, 0, -1, 0, C.woodDark);
  chair(1.15, 5.6, 0, -1, 0, C.woodDark);
  chair(2.65, 4.85, 0, 1, 0, C.woodDark);
  chair(2.65, 5.6, 0, 1, 0, C.woodDark);
  // kitchen: counter on the right wall, island, fridge
  const cabinetM = mat(0x2f4a3f, { roughness: 0.6 });
  const quartzM = mat(0xece8df, { roughness: 0.25 });
  solid(0.6, 0.88, 4.2, cabinetM, 5.5, 0.44, 4.5);
  box(0.66, 0.05, 4.24, quartzM, 5.48, 0.905, 4.5);
  box(0.4, 0.03, 0.6, mat(0x9aa3ad, { metalness: 0.7, roughness: 0.3 }), 5.45, 0.93, 4.4); // sink
  box(0.5, 0.03, 0.6, mat(0x151515, { roughness: 0.3 }), 5.45, 0.93, 3.0); // hob
  box(0.35, 0.7, 1.1, cabinetM, 5.62, 2.1, 2.95);
  box(0.35, 0.7, 1.1, cabinetM, 5.62, 2.1, 6.05);
  solid(0.75, 1.9, 0.75, mat(0xd7dadd, { metalness: 0.5, roughness: 0.35 }), 5.4, 0.95, 1.5);
  solid(1.0, 0.88, 2.2, cabinetM, 4.0, 0.44, 4.5);
  box(1.1, 0.05, 2.3, quartzM, 4.0, 0.905, 4.5);
  [[3.25, 4.0], [3.25, 5.0]].forEach(([x, z]) => {
    cyl(0.18, 0.18, 0.05, mat(0x3b2f27), x, 0.72, z, 12);
    cyl(0.03, 0.03, 0.7, railM, x, 0.35, z, 6);
  });
  // bedroom 1 (ground)
  bed(-4.6, G0, 0.3, 2.0, 1.6, 0x6b8f71, -1);
  solid(0.4, 0.5, 0.4, mat(C.wood), -5.5, 0.25, 1.45);
  wardrobe(-1.7, G0, -0.5, 1.4, 0.6);
  // upstairs lounge: an oonjal (swing) and a reading corner
  solid(1.4, 0.08, 0.6, mat(C.wood), -4.2, F0 + 0.5, 1.0);
  [[-4.8, 0.75], [-4.8, 1.25], [-3.6, 0.75], [-3.6, 1.25]].forEach(([x, z]) => cyl(0.012, 0.012, F1 - F0 - 0.5, railM, x, F0 + 0.5 + (F1 - F0 - 0.5) / 2, z, 4));
  solid(0.35, 1.8, 1.2, mat(0x6b4a2a), -5.6, F0 + 0.9, 2.0);
  for (let i = 0; i < 3; i++) box(0.3, 0.25, 1.0, mat([0xc4693f, 0x2f6fb0, 0xe2b04a][i]), -5.55, F0 + 0.45 + i * 0.55, 2.0);
  plant(-0.3, F0, -0.4);
  rug(2.2, 1.6, 0xd9b26b, -2.2, F0, 0.6);
  // master bedroom
  rug(2.6, 2.2, 0x7b3f5c, -3.2, F0, 4.8);
  bed(-4.6, F0, 4.7, 2.1, 1.9, 0xc4693f, -1);
  solid(0.4, 0.5, 0.4, mat(C.wood), -5.5, F0 + 0.25, 3.4);
  solid(0.4, 0.5, 0.4, mat(C.wood), -5.5, F0 + 0.25, 6.0);
  wardrobe(0.55, F0, 5.8, 0.6, 1.6);
  // bedroom 3
  bed(4.6, F0, 4.8, 2.0, 1.8, 0x2f6fb0, 1);
  wardrobe(1.45, F0, 6.0, 0.6, 1.6);
  solid(1.2, 0.06, 0.6, mat(C.wood), 3.4, F0 + 0.75, 6.45);
  box(0.06, 0.72, 0.55, mat(C.woodDark), 2.85, F0 + 0.36, 6.45);
  box(0.06, 0.72, 0.55, mat(C.woodDark), 3.95, F0 + 0.36, 6.45);
  box(0.5, 0.32, 0.04, mat(0x1a1a1a, { roughness: 0.2 }), 3.4, F0 + 1.0, 6.62); // laptop screen

  /* ── lily pond (4) ── */
  const waterM = new THREE.MeshPhysicalMaterial({ color: 0x2b6f8e, roughness: 0.06, metalness: 0.1, clearcoat: 1 });
  const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.12, 32), waterM);
  pond.position.set(-7, 0.06, 13);
  scene.add(pond);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.18, 8, 32), stoneTexM);
  rim.rotation.x = Math.PI / 2;
  rim.position.set(-7, 0.14, 13);
  rim.castShadow = true;
  scene.add(rim);
  collide(-9.5, -4.5, 10.5, 15.5, 0, 0.8);
  const padM = mat(0x4c9a3a);
  const flowerM = mat(0xf2a7c3);
  [[-7.8, 12.4], [-6.2, 13.8], [-6.6, 12], [-7.9, 13.9], [-5.9, 12.8]].forEach(([x, z], i) => {
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), padM);
    pad.position.set(x, 0.15, z);
    scene.add(pad);
    if (i % 2 === 0) ball(0.14, flowerM, x + 0.1, 0.25, z);
  });

  /* ── big tree with platform and rope cots (5) ── */
  const tx = 8;
  const tz = 14;
  walkable(cyl(2.4, 2.5, 0.55, stoneTexM, tx, 0.28, tz, 28));
  physics.surfaces.push({ x0: tx - 2.4, x1: tx + 2.4, z0: tz - 2.4, z1: tz + 2.4, bottom: 0, top: (x, z) => (Math.hypot(x - tx, z - tz) <= 2.4 ? 0.55 : 0) });
  cyl(0.5, 0.75, 4.6, mat(C.woodDark), tx, 2.6, tz, 10);
  collide(tx - 0.7, tx + 0.7, tz - 0.7, tz + 0.7, 0, 5);
  const canopy = leafMat(C.leaf);
  ball(3.2, canopy, tx, 6.6, tz);
  ball(2.4, canopy, tx - 2.2, 5.9, tz + 0.8);
  ball(2.4, leafMat(C.leafLight), tx + 2.2, 6, tz - 0.6);
  ball(2.2, canopy, tx + 0.6, 7.6, tz + 1.6);
  const cot = (x: number, z: number, rot: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    g.rotation.y = rot;
    scene.add(g);
    box(2, 0.1, 0.95, mat(0xd8b67a), 0, 0.55, 0, g);
    box(2.1, 0.12, 0.1, mat(C.wood), 0, 0.55, 0.5, g);
    box(2.1, 0.12, 0.1, mat(C.wood), 0, 0.55, -0.5, g);
    [[-1, -0.45], [1, -0.45], [-1, 0.45], [1, 0.45]].forEach(([lx, lz]) => box(0.1, 0.55, 0.1, mat(C.wood), lx, 0.27, lz, g));
    collide(x - 0.9, x + 0.9, z - 0.7, z + 0.7, 0, 0.65);
  };
  cot(tx - 3.8, tz + 1.5, 0.6);
  cot(tx + 3.6, tz + 1.8, -0.5);
  cot(tx + 0.4, tz + 4, 0.05);

  /* ── overhead tank + borewell (8) ── */
  const legM = mat(C.metal, { metalness: 0.5, roughness: 0.4 });
  [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dz]) => {
    cyl(0.12, 0.12, 6, legM, -12 + dx, 3, -1 + dz, 6);
    collide(-12 + dx - 0.15, -12 + dx + 0.15, -1 + dz - 0.15, -1 + dz + 0.15, 0, 6);
  });
  box(2.6, 0.2, 2.6, legM, -12, 6, -1);
  cyl(1.15, 1.2, 1.9, mat(C.black, { roughness: 0.5 }), -12, 7.05, -1, 20);
  solid(0.7, 0.6, 0.7, mat(0x3a6ea5), -12, 0.3, 2.3);
  cyl(0.08, 0.08, 5.8, mat(C.metal), -11, 3, 0.2, 6);

  /* ── rainwater harvesting pit (9) ── */
  box(2, 0.06, 2, mat(0x8d8a80), -7, 0.04, -3.2);
  for (let i = 0; i < 14; i++) ball(0.12, mat(0xb5b0a3), -7.8 + (i % 5) * 0.4, 0.1, -3.9 + Math.floor(i / 5) * 0.55);
  cyl(0.08, 0.08, 1.2, mat(C.metal), -6.4, 0.08, -1.6, 6).rotation.z = Math.PI / 2;

  /* ── fields with crop rows + drip lines (10) ── */
  const field = box(36, 0.06, 12, texMat(tex.soil, 12, 4), 10, 0.03, -14.5);
  walkable(field);
  const cropM = leafMat(C.crop);
  const tomatoM = mat(0xd9412f, { roughness: 0.4 });
  const dripM = mat(C.black);
  for (let r = 0; r < 10; r++) {
    const z = -9.3 - r * 1.15;
    box(35, 0.3, 0.5, cropM, 10, 0.2, z);
    box(35, 0.05, 0.06, dripM, 10, 0.07, z + 0.38);
    if (r % 3 === 0) for (let x = -6; x < 27; x += 2.2) ball(0.14, tomatoM, x, 0.42, z + 0.1);
  }
  box(1.6, 0.06, 12, mat(C.soilDark), -9, 0.04, -14.5);

  /* ── fruit trees on field edges (15) ── */
  const tree = (x: number, z: number, kind: number) => {
    if (kind === 3) {
      cyl(0.18, 0.28, 6.5, mat(0x8b6b4a), x, 3.25, z, 8);
      for (let i = 0; i < 7; i++) {
        const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.4, 4), leafMat(0x4e8b3a));
        f.position.set(x, 6.4, z);
        f.rotation.z = Math.PI / 2.6;
        f.rotation.y = (i / 7) * Math.PI * 2;
        f.translateY(1.4);
        f.castShadow = true;
        scene.add(f);
      }
      ball(0.25, mat(0x6b5a2a), x + 0.3, 6.2, z);
      return;
    }
    const trunkH = kind === 0 ? 2.4 : 1.6;
    cyl(0.25, 0.32, trunkH, mat(C.woodDark), x, trunkH / 2, z, 7);
    const r = kind === 0 ? 2 : kind === 1 ? 1.5 : 1.1;
    ball(r, leafMat(kind === 0 ? 0x2f6b2a : kind === 1 ? 0x5c9a3c : 0x4f8f3a), x, trunkH + r * 0.7, z);
    if (kind === 2) for (let i = 0; i < 5; i++) ball(0.14, mat(0xf2d33a), x + Math.cos(i) * 0.9, trunkH + 0.6 + (i % 2) * 0.4, z + Math.sin(i) * 0.9);
    if (kind === 0) for (let i = 0; i < 4; i++) ball(0.18, mat(0xf2a93a), x + Math.cos(i * 1.6) * 1.6, trunkH + 0.9, z + Math.sin(i * 1.6) * 1.6);
  };
  for (let i = 0; i < 9; i++) tree(-6 + i * 4.3, -20.6, i % 4);
  for (let i = 0; i < 4; i++) tree(28.4, -16 + i * 4.2, (i + 1) % 4);

  /* ── cattle shed (11) with cows + buffalo ── */
  [[-24, -9], [-16, -9], [-24, -3], [-16, -3]].forEach(([x, z]) => {
    cyl(0.18, 0.18, 3.4, mat(C.wood), x, 1.7, z, 6);
    collide(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 3.4);
  });
  const shedRoof = box(9.2, 0.25, 7.2, roofM, -20, 3.6, -6);
  shedRoof.rotation.x = 0.12;
  solid(8.4, 0.4, 0.5, stoneTexM, -20, 0.2, -8.6);
  const cow = (x: number, z: number, body: number, spot?: number) => {
    const g = new THREE.Group();
    g.position.set(x, 0, z);
    scene.add(g);
    box(1.7, 0.85, 0.75, mat(body), 0, 1.05, 0, g);
    box(0.6, 0.55, 0.5, mat(body), 1.05, 1.35, 0, g);
    if (spot) box(0.6, 0.4, 0.77, mat(spot), -0.3, 1.15, 0, g);
    [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]].forEach(([lx, lz]) => box(0.16, 0.65, 0.16, mat(body), lx, 0.32, lz, g));
    g.rotation.y = Math.PI / 2;
    collide(x - 0.45, x + 0.45, z - 1.5, z + 1.0, 0, 1.6);
  };
  cow(-23, -6.5, C.white, C.black);
  cow(-21, -6.3, 0xb07a4a);
  cow(-19, -6.5, 0xe8dccb, 0x8a5a34);
  cow(-17, -6.6, 0x2b2b2b); // buffalo

  /* ── biogas plant + slurry pit (12) ── */
  const dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd8d2c4));
  dome.position.set(-14.5, 0, -7.5);
  dome.castShadow = true;
  scene.add(dome);
  collide(-16, -13, -9, -6, 0, 1.5);
  cyl(0.08, 0.08, 1.2, mat(C.metal), -14.5, 1.9, -7.5, 6);
  box(1.6, 0.08, 1.1, mat(0x6b4a2a), -12.4, 0.05, -7.5);

  /* ── 4-in-1 pond: fish (14) + ducks, chicken shed on stilts above it (13) ── */
  const animated: ((t: number) => void)[] = [];
  const fishPond = new THREE.Mesh(new THREE.BoxGeometry(8, 0.12, 5), waterM);
  fishPond.position.set(-21, 0.06, 15);
  scene.add(fishPond);
  box(8.4, 0.22, 0.22, stoneTexM, -21, 0.11, 12.4);
  box(8.4, 0.22, 0.22, stoneTexM, -21, 0.11, 17.6);
  box(0.22, 0.22, 5.4, stoneTexM, -25.1, 0.11, 15);
  box(0.22, 0.22, 5.4, stoneTexM, -16.9, 0.11, 15);
  collide(-25.3, -16.7, 12.2, 17.8, 0, 0.8);
  [[-22.8, 13.4], [-24, 16.6]].forEach(([x, z]) => box(0.45, 0.06, 0.16, mat(0xf2a93a), x, 0.14, z));

  // chicken shed on stilts over the east half of the pond
  const shedX = -19.4;
  const shedZ = 15;
  const FLOOR = 1.7;
  [[-1.5, -1.2], [1.5, -1.2], [-1.5, 1.2], [1.5, 1.2]].forEach(([dx, dz]) => cyl(0.09, 0.09, 3.3, mat(C.woodDark), shedX + dx, 1.65, shedZ + dz, 6));
  for (let i = 0; i < 9; i++) box(3.2, 0.06, 0.2, mat(C.wood), shedX, FLOOR, shedZ - 1.25 + i * 0.31); // slatted floor
  box(3.2, 0.45, 0.06, mat(C.wood), shedX, FLOOR + 0.25, shedZ - 1.3);
  box(3.2, 0.45, 0.06, mat(C.wood), shedX, FLOOR + 0.25, shedZ + 1.3);
  box(0.06, 0.45, 2.6, mat(C.wood), shedX - 1.6, FLOOR + 0.25, shedZ);
  const meshM = new THREE.MeshStandardMaterial({ color: 0xd9dee2, wireframe: true, transparent: true, opacity: 0.45 });
  const coopMesh = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.0, 2.6, 8, 3, 6), meshM);
  coopMesh.position.set(shedX, FLOOR + 0.95, shedZ);
  coopMesh.raycast = () => {};
  scene.add(coopMesh);
  const coopRoof = box(3.8, 0.12, 3.2, roofM, shedX, FLOOR + 1.6, shedZ);
  coopRoof.rotation.z = 0.12;
  const ramp = box(2.0, 0.06, 0.5, mat(C.wood), -16.95, 0.95, shedZ);
  ramp.rotation.z = -0.82;
  for (let i = 0; i < 5; i++) {
    ball(0.2, mat(C.white), shedX - 1 + i * 0.5, FLOOR + 0.22, shedZ + (i % 2 ? 0.5 : -0.4));
    ball(0.07, mat(0xd9412f), shedX - 0.88 + i * 0.5, FLOOR + 0.42, shedZ + (i % 2 ? 0.5 : -0.4));
  }
  // droppings falling through the slats, and ripples where they land: free fish food
  const dropM = mat(0x5b4026);
  const rippleM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false });
  for (let i = 0; i < 5; i++) {
    const dx = shedX - 1.2 + ((i * 0.61) % 2.4);
    const dz = shedZ - 0.9 + ((i * 0.83) % 1.8);
    const drop = ball(0.045, dropM, dx, FLOOR, dz);
    drop.castShadow = false;
    const ripple = new THREE.Mesh(new THREE.RingGeometry(0.1, 0.14, 24), rippleM.clone());
    ripple.rotation.x = -Math.PI / 2;
    ripple.position.set(dx, 0.13, dz);
    ripple.raycast = () => {};
    scene.add(ripple);
    const phase = i * 0.53;
    animated.push((t) => {
      const k = ((t * 0.38 + phase) % 1 + 1) % 1;
      if (k < 0.4) {
        const f = k / 0.4;
        drop.visible = true;
        drop.position.y = FLOOR - (FLOOR - 0.12) * f * f;
        ripple.visible = false;
      } else {
        drop.visible = false;
        const r = (k - 0.4) / 0.6;
        ripple.visible = true;
        ripple.scale.setScalar(1 + r * 5);
        (ripple.material as THREE.MeshBasicMaterial).opacity = 0.55 * (1 - r);
      }
    });
  }
  // ducks paddling on the west half: they stir the water and eat insects
  const duck = (color: number, cx: number, cz: number, r: number, speed: number, phase: number) => {
    const g = new THREE.Group();
    scene.add(g);
    const body = ball(0.26, mat(color), 0, 0.22, 0, g);
    body.scale.set(1.35, 0.75, 0.85);
    ball(0.13, mat(color === C.white ? C.white : 0x2f6b3a), 0.28, 0.45, 0, g);
    box(0.12, 0.04, 0.08, mat(0xf2a33a), 0.42, 0.43, 0, g);
    animated.push((t) => {
      const a = t * speed + phase;
      g.position.set(cx + Math.cos(a) * r, 0.02 + Math.sin(t * 3 + phase) * 0.02, cz + Math.sin(a) * r);
      g.rotation.y = -a - Math.PI / 2 * Math.sign(speed);
    });
  };
  duck(C.white, -23, 15, 1.2, 0.35, 0);
  duck(C.white, -23, 15, 1.2, 0.35, 1.3);
  duck(0x8a6a44, -22.6, 14.6, 0.8, -0.5, 0.4);
  duck(C.white, -23.4, 15.6, 0.6, 0.6, 2.2);

  // vegetables on the pond banks (22): watered from the pond, leftovers go to the chickens
  const vegBed = (x: number, z: number, w: number, d: number) => {
    box(w, 0.18, d, texMat(tex.soil, w / 2, d / 2), x, 0.09, z);
    const along = w > d;
    const n = Math.floor((along ? w : d) / 0.5);
    for (let i = 0; i < n; i++) {
      const px = along ? x - w / 2 + 0.25 + i * 0.5 : x;
      const pz = along ? z : z - d / 2 + 0.25 + i * 0.5;
      ball(0.2, leafMat(i % 3 ? 0x4f9a3a : 0x6aa84a), px, 0.32, pz);
      if (i % 3 === 1) ball(0.08, mat([0xd9412f, 0x6b2f6b, 0xf2c13a][Math.floor(i / 3) % 3]), px + 0.12, 0.4, pz + 0.1); // tomato, brinjal, okra
    }
  };
  vegBed(-21, 18.6, 7.6, 0.9);
  vegBed(-26.2, 15, 0.9, 4.6);

  /* ── azolla tank (21): floating fern, doubles in ~3 days, protein feed ── */
  const brickM = texMat(tex.stone, 1, 0.3, { color: 0xc98b6b });
  box(2.6, 0.38, 0.14, brickM, -14.6, 0.19, 14.6);
  box(2.6, 0.38, 0.14, brickM, -14.6, 0.19, 16.4);
  box(0.14, 0.38, 1.9, brickM, -15.85, 0.19, 15.5);
  box(0.14, 0.38, 1.9, brickM, -13.35, 0.19, 15.5);
  box(2.4, 0.04, 1.7, texMat(tex.azolla, 2, 1.4, { roughness: 0.6 }), -14.6, 0.3, 15.5).castShadow = false;
  collide(-15.95, -13.25, 14.5, 16.5, 0, 0.4);

  /* ── goats on a raised slatted manche (19) ── */
  const mx = -22.5;
  const mz = 6.8;
  const DECK = 1.2;
  [[-2, -1.5], [0, -1.5], [2, -1.5], [-2, 1.5], [0, 1.5], [2, 1.5]].forEach(([dx, dz]) => cyl(0.1, 0.1, 3.1, mat(C.woodDark), mx + dx, 1.55, mz + dz, 6));
  for (let i = 0; i < 11; i++) box(4.1, 0.06, 0.22, mat(C.wood), mx, DECK, mz - 1.45 + i * 0.29);
  [DECK + 0.35, DECK + 0.75].forEach((y) => {
    box(4.1, 0.07, 0.07, mat(C.wood), mx, y, mz - 1.5);
    box(4.1, 0.07, 0.07, mat(C.wood), mx, y, mz + 1.5);
    box(0.07, 0.07, 3.0, mat(C.wood), mx - 2.05, y, mz);
  });
  const goatRoof = box(4.8, 0.14, 3.8, roofM, mx, 3.15, mz);
  goatRoof.rotation.x = -0.1;
  const goatRamp = box(2.2, 0.06, 0.8, mat(C.wood), mx + 2.95, DECK / 2 + 0.03, mz + 0.4);
  goatRamp.rotation.z = -0.57;
  // droppings collect underneath
  box(3.6, 0.02, 2.6, mat(0x6e6a5a), mx, 0.02, mz);
  for (let i = 0; i < 22; i++) ball(0.05, dropM, mx - 1.5 + ((i * 0.73) % 3), 0.05, mz - 1 + ((i * 0.47) % 2));
  collide(mx - 2.15, mx + 2.15, mz - 1.6, mz + 1.6, 0, 3.2);
  const goat = (x: number, z: number, color: number, rot: number, phase: number) => {
    const g = new THREE.Group();
    g.position.set(x, DECK + 0.03, z);
    g.rotation.y = rot;
    scene.add(g);
    box(0.8, 0.38, 0.34, mat(color), 0, 0.55, 0, g);
    [[-0.3, -0.12], [0.3, -0.12], [-0.3, 0.12], [0.3, 0.12]].forEach(([lx, lz]) => box(0.08, 0.38, 0.08, mat(color), lx, 0.19, lz, g));
    const head = new THREE.Group();
    head.position.set(0.42, 0.72, 0);
    g.add(head);
    box(0.3, 0.22, 0.2, mat(color), 0.1, 0, 0, head);
    box(0.06, 0.16, 0.04, mat(0x3a3a3a), 0.02, 0.17, -0.06, head);
    box(0.06, 0.16, 0.04, mat(0x3a3a3a), 0.02, 0.17, 0.06, head);
    box(0.05, 0.1, 0.05, mat(0xd9d2c4), 0.2, -0.13, 0, head);
    animated.push((t) => (head.rotation.z = -0.25 + Math.max(0, Math.sin(t * 0.9 + phase)) * 0.55));
  };
  goat(mx - 1, mz - 0.6, 0x8a5a34, 0.2, 0);
  goat(mx + 0.4, mz + 0.5, C.white, -2.6, 1.7);
  goat(mx + 1.1, mz - 0.7, 0x2a2a2a, 0.9, 3.1);

  /* ── Napier grass plot (20): slurry + goat droppings in, green fodder out every ~45 days ── */
  walkable(box(17.2, 0.06, 9.4, texMat(tex.soil, 6, 3.3), -20, 0.03, -15.9));
  const bladeGeo = new THREE.ConeGeometry(0.045, 1, 3);
  bladeGeo.translate(0, 0.5, 0);
  const blades = new THREE.InstancedMesh(bladeGeo, new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.9 }), 1300);
  let b = 0;
  let bseed = 11;
  const brnd = () => ((bseed = (bseed * 16807) % 2147483647) - 1) / 2147483646;
  const bd = new THREE.Object3D();
  const bc = new THREE.Color();
  for (let x = -28.1; x < -11.8 && b < 1300; x += 0.95)
    for (let z = -20.2; z < -11.5 && b < 1300; z += 0.95) {
      const cut = x < -23; // the freshly cut strip, growing back
      for (let k = 0; k < 7 && b < 1300; k++) {
        bd.position.set(x + (brnd() - 0.5) * 0.4, 0.05, z + (brnd() - 0.5) * 0.4);
        bd.rotation.set((brnd() - 0.5) * 0.5, brnd() * Math.PI, (brnd() - 0.5) * 0.5);
        const h = cut ? 0.3 + brnd() * 0.25 : 1.5 + brnd() * 0.7;
        bd.scale.set(1, h, 1);
        bd.updateMatrix();
        blades.setMatrixAt(b, bd.matrix);
        blades.setColorAt(b, bc.setHSL(0.26 + brnd() * 0.04, 0.55, (cut ? 0.32 : 0.24) + brnd() * 0.08));
        b++;
      }
    }
  blades.count = b;
  blades.castShadow = true;
  blades.receiveShadow = true;
  blades.raycast = () => {};
  scene.add(blades);
  // slurry channel from the biogas pit into the grass
  box(0.4, 0.04, 3.6, mat(0x4a3520, { roughness: 0.5 }), -12.4, 0.03, -9.6);
  box(0.08, 0.12, 3.6, stoneTexM, -12.64, 0.06, -9.6);
  box(0.08, 0.12, 3.6, stoneTexM, -12.16, 0.06, -9.6);

  /* ── biogas pipe to the kitchen stove: free cooking gas ── */
  const pipePts = [
    [-14.5, 2.45, -7.5], [-14.5, 2.45, -5.2], [-14.5, 0.4, -5.2], [-14.5, 0.4, -4.7],
    [6.5, 0.4, -4.7], [6.5, 0.4, 3.0], [5.95, 0.4, 3.0],
  ].map(([x, y, z]) => new THREE.Vector3(x, y, z));
  const pipePath = new THREE.CurvePath<THREE.Vector3>();
  for (let i = 0; i < pipePts.length - 1; i++) pipePath.add(new THREE.LineCurve3(pipePts[i], pipePts[i + 1]));
  const pipeLen = pipePath.getLength();
  const gasTex = tiled(tex.gas, pipeLen / 0.6, 1);
  ownTextures.push(gasTex);
  const pipe = new THREE.Mesh(new THREE.TubeGeometry(pipePath, 600, 0.06, 8, false), new THREE.MeshStandardMaterial({ map: gasTex, roughness: 0.45, metalness: 0.2 }));
  pipe.castShadow = true;
  pipe.raycast = () => {};
  scene.add(pipe);
  for (let x = -13; x < 6; x += 3) box(0.08, 0.36, 0.08, mat(C.metal), x, 0.18, -4.7);
  for (let z = -3; z < 3; z += 3) box(0.08, 0.36, 0.08, mat(C.metal), 6.5, 0.18, z);
  animated.push((t) => (gasTex.offset.x = -t * 0.9));
  // blue flames on the hob, and a pot on one burner
  const flameM = new THREE.MeshBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.85 });
  [2.85, 3.15].forEach((z, i) => {
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.1, 10, 1, true), flameM);
    flame.position.set(5.45, 0.995, z);
    flame.raycast = () => {};
    scene.add(flame);
    animated.push((t) => flame.scale.set(1, 0.8 + Math.abs(Math.sin(t * 13 + i * 2)) * 0.5, 1));
  });
  cyl(0.14, 0.12, 0.16, mat(0xb8bec4, { metalness: 0.8, roughness: 0.25 }), 5.45, 1.13, 2.85, 16);

  /* ── parking shed with tractor, car, bike (16) ── */
  [[15.5, 7], [24.5, 7], [15.5, 13], [24.5, 13]].forEach(([x, z]) => {
    cyl(0.16, 0.16, 3.2, mat(C.metal), x, 1.6, z, 6);
    collide(x - 0.2, x + 0.2, z - 0.2, z + 0.2, 0, 3.2);
  });
  box(10, 0.2, 7, mat(0x6e7b86, { metalness: 0.4, roughness: 0.5 }), 20, 3.3, 10);
  const wheelM = mat(C.black);
  box(1.8, 0.9, 1.1, mat(0xc8372d, { roughness: 0.4 }), 17.2, 1.1, 10);
  box(0.9, 0.9, 1, mat(0xc8372d, { roughness: 0.4 }), 16.6, 1.9, 10);
  cyl(0.8, 0.8, 0.35, wheelM, 16.6, 0.8, 9.3, 16).rotation.x = Math.PI / 2;
  cyl(0.8, 0.8, 0.35, wheelM, 16.6, 0.8, 10.7, 16).rotation.x = Math.PI / 2;
  cyl(0.45, 0.45, 0.3, wheelM, 18, 0.45, 9.4, 12).rotation.x = Math.PI / 2;
  cyl(0.45, 0.45, 0.3, wheelM, 18, 0.45, 10.6, 12).rotation.x = Math.PI / 2;
  collide(15.7, 18.4, 9.1, 10.9, 0, 2.4);
  box(3, 0.7, 1.5, mat(0x3f6fb0, { roughness: 0.3, metalness: 0.4 }), 21, 0.7, 10);
  box(1.6, 0.6, 1.35, mat(0x9ec3d6, { roughness: 0.1 }), 20.8, 1.35, 10);
  [[20, 9.25], [22, 9.25], [20, 10.75], [22, 10.75]].forEach(([x, z]) => (cyl(0.32, 0.32, 0.2, wheelM, x, 0.32, z, 12).rotation.x = Math.PI / 2));
  collide(19.5, 22.5, 9.2, 10.8, 0, 1.7);
  box(1.4, 0.25, 0.18, mat(0x222831), 23.6, 0.75, 10);
  cyl(0.32, 0.32, 0.1, wheelM, 23, 0.34, 10, 12).rotation.x = Math.PI / 2;
  cyl(0.32, 0.32, 0.1, wheelM, 24.3, 0.34, 10, 12).rotation.x = Math.PI / 2;

  /* ── store room (17) ── */
  solid(4, 2.8, 3, texMat(tex.plaster, 1, 1, { color: 0xe6d9bf }), 20, 1.4, 1.6);
  box(4.4, 0.25, 3.4, roofM, 20, 2.95, 1.6);
  box(1.1, 1.9, 0.1, mat(C.wood), 20, 0.95, 3.12);

  /* ── extra trees ── */
  [[-27.6, -0.5], [-27.8, 20], [26, 18], [-9.5, 20.6], [13, 19]].forEach(([x, z], i) => {
    cyl(0.25, 0.35, 2, mat(C.woodDark), x, 1, z, 7);
    ball(1.5 + (i % 2) * 0.4, leafMat(i % 2 ? C.leafLight : C.leaf), x, 3, z);
    collide(x - 0.4, x + 0.4, z - 0.4, z + 0.4, 0, 3);
  });

  /* ── grass tufts (instanced; skipped where things stand) ── */
  const keepOut: [number, number, number, number][] = [
    [-6.6, 6.6, -3.8, 9.6], [-10, 28.5, -21, -8.2], [-9.6, -4.4, 10.4, 15.6], [5.4, 10.6, 11.4, 16.6],
    [-25.6, -16.4, 11.9, 19.3], [-27, -25.4, 12.4, 17.6], [-25, -17.6, 4.8, 8.8], [-16.2, -13, 14.2, 16.8],
    [-29, -11, -21, -10.8], [-12.9, -11.9, -11.4, -7], [-25, -12, -10, -2.5], [-15, 7, -5, -4.4], [6.2, 6.8, -5, 3.2], [15, 25, 6.5, 13.5],
    [17.5, 22.5, -0.2, 3.4], [-13.5, -10.5, -2.5, 3], [-8.2, -5.8, -4.4, -2], [6.5, 8.5, -8.6, -1.4],
  ];
  const onPath = (x: number, z: number) => z > 7 && z < 22.5 && Math.abs(x - curve.getPointAt(Math.min(1, Math.max(0, (22 - z) / 14.4))).x) < 1.1;
  const tuftGeo = new THREE.ConeGeometry(0.035, 0.26, 3);
  tuftGeo.translate(0, 0.13, 0);
  const tuftM = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1 });
  const TUFTS = 5200;
  const tufts = new THREE.InstancedMesh(tuftGeo, tuftM, TUFTS);
  const dummy = new THREE.Object3D();
  const col = new THREE.Color();
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  let n = 0;
  for (let tries = 0; n < TUFTS && tries < TUFTS * 4; tries++) {
    const x = -29.5 + rnd() * 59;
    const z = -21.5 + rnd() * 43;
    if (keepOut.some(([a, b, c, d]) => x > a && x < b && z > c && z < d) || onPath(x, z)) continue;
    dummy.position.set(x, 0, z);
    dummy.rotation.set((rnd() - 0.5) * 0.4, rnd() * Math.PI, (rnd() - 0.5) * 0.4);
    const s = 0.6 + rnd() * 0.6;
    dummy.scale.set(s, s * (0.8 + rnd() * 0.6), s);
    dummy.updateMatrix();
    tufts.setMatrixAt(n, dummy.matrix);
    tufts.setColorAt(n, col.setHSL(0.23 + rnd() * 0.05, 0.5, 0.22 + rnd() * 0.1));
    n++;
  }
  tufts.count = n;
  tufts.receiveShadow = true;
  tufts.raycast = () => {};
  scene.add(tufts);

  /* ── stars for night ── */
  const starGeo = new THREE.BufferGeometry();
  const starPos: number[] = [];
  for (let i = 0; i < 500; i++) {
    const th = rnd() * Math.PI * 2;
    const ph = rnd() * Math.PI * 0.42;
    const r = 300;
    starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
  }
  starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 1.2, sizeAttenuation: true, fog: false }));
  stars.visible = false;
  stars.raycast = () => {};
  scene.add(stars);

  const update = (t: number) => animated.forEach((fn) => fn(t));

  return { physics, walkables, ownTextures, lampHeads, lampLights, roomLights, ceilingLamps, glassM, stars, update };
}

export type World = ReturnType<typeof buildWorld>;
