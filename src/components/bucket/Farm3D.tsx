"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";

type Props = {
  night: boolean;
  labels: boolean;
  rotate: boolean;
  activePin: number | null;
  onPin: (pin: number) => void;
};

type Api = {
  setNight: (n: boolean) => void;
  setLabels: (on: boolean) => void;
  setRotate: (on: boolean) => void;
  setActive: (pin: number | null) => void;
};

/** Pin number → position in the scene. Numbers match FARM_GROUPS in src/lib/bucket-list.ts. */
const PINS: Record<number, [number, number, number]> = {
  1: [-3, 9.2, 3],
  2: [0, 4.6, -2.6],
  3: [2.6, 1.2, 18],
  4: [-7, 1.2, 13],
  5: [8, 2.2, 14],
  6: [3, 7.6, 3],
  7: [-2.8, 1.9, 15.5],
  8: [-12, 9.2, -1],
  9: [-7, 1.2, -3.4],
  10: [10, 1.2, -14],
  11: [-20, 4.6, -6],
  12: [-13.6, 2.2, -7.5],
  13: [-22, 3.4, 7],
  14: [-21, 1.2, 15],
  15: [24.1, 7.8, -20.6],
  16: [20, 4.6, 10],
  17: [20, 4.2, 1.6],
  18: [0, 3.6, 22],
};

export default function Farm3D({ night, labels, rotate, activePin, onPin }: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Api | null>(null);
  const onPinRef = useRef(onPin);

  useEffect(() => {
    onPinRef.current = onPin;
  }, [onPin]);

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = () => host.clientWidth;
    const height = () => host.clientHeight;

    /* ── renderer, scene, camera ── */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width(), height());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.className = "farm3d-canvas";
    host.appendChild(renderer.domElement);

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(width(), height());
    labelRenderer.domElement.className = "farm3d-labels";
    host.appendChild(labelRenderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(38, width() / height(), 0.5, 400);
    // Pull back on narrow (portrait) screens so the whole plot fits.
    const fit = Math.min(1.45, Math.max(1, 1.3 / camera.aspect));
    camera.position.set(44 * fit, 34 * fit, 50 * fit);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.5, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 22;
    controls.maxDistance = 110;
    controls.maxPolarAngle = Math.PI * 0.46;
    controls.autoRotateSpeed = 0.55;
    controls.autoRotate = !reduceMotion;

    /* ── lights ── */
    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x4d6b35, 1.1);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.2);
    sun.position.set(30, 45, 20);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    const sc = sun.shadow.camera;
    sc.left = -45;
    sc.right = 45;
    sc.top = 45;
    sc.bottom = -45;
    sc.far = 140;
    scene.add(sun);

    /* ── material + geometry helpers ── */
    const mats = new Map<string, THREE.MeshStandardMaterial>();
    const mat = (color: number, opts: Partial<THREE.MeshStandardMaterialParameters> = {}) => {
      const key = `${color}-${JSON.stringify(opts)}`;
      let m = mats.get(key);
      if (!m) {
        m = new THREE.MeshStandardMaterial({ color, roughness: 0.85, flatShading: true, ...opts });
        mats.set(key, m);
      }
      return m;
    };
    const add = (mesh: THREE.Mesh, x: number, y: number, z: number, parent: THREE.Object3D = scene) => {
      mesh.position.set(x, y, z);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      parent.add(mesh);
      return mesh;
    };
    const box = (w: number, h: number, d: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D) =>
      add(new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m), x, y, z, parent);
    const cyl = (rt: number, rb: number, h: number, m: THREE.Material, x: number, y: number, z: number, seg = 12, parent?: THREE.Object3D) =>
      add(new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), m), x, y, z, parent);
    const ball = (r: number, m: THREE.Material, x: number, y: number, z: number, parent?: THREE.Object3D) =>
      add(new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), m), x, y, z, parent);

    /* palette */
    const C = {
      grass: 0x86a95b,
      soil: 0x7a5236,
      soilDark: 0x5e3e28,
      crop: 0x4f8a35,
      cream: 0xf2e8d5,
      trim: 0xc4693f,
      roof: 0xa9583a,
      wood: 0x8a5a34,
      woodDark: 0x5c3a20,
      stone: 0xc9bca4,
      path: 0xd9c9a3,
      water: 0x3e8fc4,
      leaf: 0x3f7d32,
      leafLight: 0x6aa84a,
      panel: 0x1d3557,
      metal: 0x9aa3ad,
      black: 0x222222,
      white: 0xf7f5ef,
    };

    /* ── ground ── */
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(64, 48), mat(C.grass));
    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);
    const outer = new THREE.Mesh(new THREE.CircleGeometry(160, 48), mat(0x9bb872));
    outer.rotation.x = -Math.PI / 2;
    outer.position.y = -0.05;
    scene.add(outer);

    /* ── compound wall + gate (18) ── */
    const wallM = mat(C.stone);
    box(60, 1.4, 0.35, wallM, 0, 0.7, -22);
    box(0.35, 1.4, 44, wallM, -30, 0.7, 0);
    box(0.35, 1.4, 44, wallM, 30, 0.7, 0);
    box(27.4, 1.4, 0.35, wallM, -16.3, 0.7, 22);
    box(27.4, 1.4, 0.35, wallM, 16.3, 0.7, 22);
    box(0.8, 2.6, 0.8, mat(C.trim), -2.8, 1.3, 22);
    box(0.8, 2.6, 0.8, mat(C.trim), 2.8, 1.3, 22);
    ball(0.45, mat(C.cream), -2.8, 2.9, 22);
    ball(0.45, mat(C.cream), 2.8, 2.9, 22);
    const gateM = mat(C.woodDark);
    for (let i = 0; i < 9; i++) box(0.12, 1.7, 0.12, gateM, -2.2 + i * 0.55, 0.95, 22);
    box(4.6, 0.15, 0.15, gateM, 0, 0.4, 22);
    box(4.6, 0.15, 0.15, gateM, 0, 1.6, 22);

    /* ── winding path (3) with solar lamps (7) ── */
    const curve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0, 22),
      new THREE.Vector3(2.5, 0, 18.5),
      new THREE.Vector3(-1.5, 0, 14.5),
      new THREE.Vector3(1, 0, 11),
      new THREE.Vector3(0, 0, 7.6),
    ]);
    const stoneM = mat(C.path);
    const pts = curve.getSpacedPoints(18);
    pts.forEach((p) => {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.8, 0.08, 10), stoneM);
      s.position.set(p.x, 0.05, p.z);
      s.receiveShadow = true;
      scene.add(s);
    });
    // side path from the house to the fields
    for (let z = -2; z >= -8; z -= 1.3) {
      const s = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 0.08, 10), stoneM);
      s.position.set(7.5, 0.05, z);
      s.receiveShadow = true;
      scene.add(s);
    }

    const lampHeadOff = mat(0xfff3c4, { emissive: 0x000000 });
    const lampHeads: THREE.Mesh[] = [];
    const lampLights: THREE.PointLight[] = [];
    const lampSpots: [number, number][] = [];
    [2, 5, 8, 11, 14, 17].forEach((i, k) => {
      const p = curve.getPointAt(i / 18);
      const side = k % 2 === 0 ? 1.6 : -1.6;
      lampSpots.push([p.x + side, p.z]);
    });
    lampSpots.push([9, -3], [9, -7]);
    lampSpots.forEach(([x, z], i) => {
      cyl(0.07, 0.07, 1.4, mat(C.black), x, 0.7, z, 6);
      const head = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.22, 0.42), lampHeadOff.clone());
      head.position.set(x, 1.5, z);
      scene.add(head);
      lampHeads.push(head);
      box(0.5, 0.04, 0.5, mat(C.panel), x, 1.63, z); // tiny solar cap
      if (i % 2 === 0) {
        const l = new THREE.PointLight(0xffd27a, 0, 9, 1.6);
        l.position.set(x, 1.7, z);
        scene.add(l);
        lampLights.push(l);
      }
    });

    /* ── house (1, 2, 6) ── */
    const house = new THREE.Group();
    scene.add(house);
    const wall = mat(C.cream);
    box(12, 3.2, 8, wall, 0, 1.6, 3, house);
    box(12.4, 0.3, 8.4, mat(C.trim), 0, 3.35, 3, house);
    box(12, 3, 8, wall, 0, 4.95, 3, house);
    box(12.6, 0.35, 8.6, mat(C.roof), 0, 6.6, 3, house);
    // parapet
    box(12.6, 0.6, 0.2, mat(C.trim), 0, 7.05, -1.2, house);
    box(12.6, 0.6, 0.2, mat(C.trim), 0, 7.05, 7.2, house);
    box(0.2, 0.6, 8.6, mat(C.trim), -6.2, 7.05, 3, house);
    box(0.2, 0.6, 8.6, mat(C.trim), 6.2, 7.05, 3, house);
    // front verandah + door
    box(6, 0.3, 2.2, mat(C.stone), 0, 0.15, 8.1, house);
    cyl(0.15, 0.15, 3.1, mat(C.trim), -2.8, 1.7, 9, 8, house);
    cyl(0.15, 0.15, 3.1, mat(C.trim), 2.8, 1.7, 9, 8, house);
    box(6.4, 0.25, 2.6, mat(C.roof), 0, 3.3, 8.2, house);
    box(1.4, 2.3, 0.12, mat(C.wood), 0, 1.15, 7.06, house);
    // windows (glow at night)
    const windowM = new THREE.MeshStandardMaterial({ color: 0x9ec3d6, roughness: 0.3, emissive: 0x000000 });
    const winSpots: [number, number, number, number][] = [
      [-4, 1.8, 7.06, 0], [4, 1.8, 7.06, 0], [-4, 5, 7.06, 0], [0, 5, 7.06, 0], [4, 5, 7.06, 0],
      [-4, 1.8, -1.06, 0], [4, 1.8, -1.06, 0], [-2.2, 5, -1.06, 0], [2.2, 5, -1.06, 0],
      [-6.06, 1.8, 3, 1], [6.06, 1.8, 3, 1], [-6.06, 5, 3, 1], [6.06, 5, 3, 1],
    ];
    winSpots.forEach(([x, y, z, side]) => {
      const w = new THREE.Mesh(side ? new THREE.BoxGeometry(0.1, 1.2, 1.6) : new THREE.BoxGeometry(1.6, 1.2, 0.1), windowM);
      w.position.set(x, y, z);
      house.add(w);
    });
    // back balcony facing the fields (2)
    box(10, 0.25, 2.4, mat(C.stone), 0, 3.4, -2.3, house);
    const railM = mat(C.trim);
    box(10, 0.12, 0.12, railM, 0, 4.4, -3.45, house);
    for (let x = -5; x <= 5; x += 0.8) box(0.08, 1, 0.08, railM, x, 3.95, -3.45, house);
    box(0.12, 1.1, 2.4, railM, -5, 3.95, -2.3, house);
    box(0.12, 1.1, 2.4, railM, 5, 3.95, -2.3, house);
    // two chairs + tea table on the balcony
    box(0.7, 0.5, 0.7, mat(C.wood), -1, 3.8, -2.6, house);
    box(0.7, 0.5, 0.7, mat(C.wood), 1, 3.8, -2.6, house);
    cyl(0.35, 0.35, 0.5, mat(C.woodDark), 0, 3.8, -2.6, 10, house);
    // rooftop solar panels (6) + battery box
    const panelM = mat(C.panel, { roughness: 0.35, metalness: 0.3 });
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 4; c++) {
        const p = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.08, 1.4), panelM);
        p.position.set(-3.6 + c * 2.4, 7.25 + r * 0.05, 1 + r * 2.4);
        p.rotation.x = -0.32;
        p.castShadow = true;
        house.add(p);
      }
    }
    box(1.2, 0.9, 0.7, mat(C.metal), 5.2, 7.25, 6.2, house);
    // downpipe to the rain pit
    cyl(0.1, 0.1, 6.6, mat(C.metal), -6.15, 3.3, -0.9, 6, house);

    /* ── lily pond (4) ── */
    const pond = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.12, 28), mat(C.water, { roughness: 0.2 }));
    pond.position.set(-7, 0.06, 13);
    scene.add(pond);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(2.35, 0.18, 6, 28), mat(C.stone));
    rim.rotation.x = Math.PI / 2;
    rim.position.set(-7, 0.14, 13);
    scene.add(rim);
    const padM = mat(0x4c9a3a);
    const flowerM = mat(0xf2a7c3);
    [[-7.8, 12.4], [-6.2, 13.8], [-6.6, 12], [-7.9, 13.9], [-5.9, 12.8]].forEach(([x, z], i) => {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 10), padM);
      pad.position.set(x, 0.15, z);
      scene.add(pad);
      if (i % 2 === 0) ball(0.14, flowerM, x + 0.1, 0.25, z);
    });

    /* ── big tree with platform and rope cots (5) ── */
    const tx = 8, tz = 14;
    cyl(2.4, 2.5, 0.55, mat(C.stone), tx, 0.28, tz, 24);
    cyl(0.5, 0.7, 4.6, mat(C.woodDark), tx, 2.6, tz, 8);
    const canopy = mat(C.leaf);
    ball(3.2, canopy, tx, 6.6, tz);
    ball(2.4, canopy, tx - 2.2, 5.9, tz + 0.8);
    ball(2.4, mat(C.leafLight), tx + 2.2, 6, tz - 0.6);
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
    };
    cot(tx - 3.8, tz + 1.5, 0.6);
    cot(tx + 3.6, tz + 1.8, -0.5);
    cot(tx + 0.4, tz + 4, 0.05);

    /* ── overhead tank + borewell (8) ── */
    const legM = mat(C.metal);
    [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([dx, dz]) => cyl(0.12, 0.12, 6, legM, -12 + dx, 3, -1 + dz, 6));
    box(2.6, 0.2, 2.6, legM, -12, 6, -1);
    cyl(1.15, 1.2, 1.9, mat(C.black, { roughness: 0.5 }), -12, 7.05, -1, 18);
    box(0.7, 0.6, 0.7, mat(0x3a6ea5), -12, 0.3, 2.3); // borewell pump
    cyl(0.08, 0.08, 5.8, mat(C.metal), -11, 3, 0.2, 6); // rising main

    /* ── rainwater harvesting pit (9) ── */
    box(2, 0.06, 2, mat(0x8d8a80), -7, 0.04, -3.2);
    for (let i = 0; i < 14; i++) ball(0.12, mat(0xb5b0a3), -7.8 + (i % 5) * 0.4, 0.1, -3.9 + Math.floor(i / 5) * 0.55);
    cyl(0.08, 0.08, 1.2, mat(C.metal), -6.4, 0.08, -1.6, 6).rotation.z = Math.PI / 2;

    /* ── fields with crop rows + drip lines (10) ── */
    const fieldM = mat(C.soil);
    const cropM = mat(C.crop);
    const tomatoM = mat(0xd9412f);
    const dripM = mat(C.black);
    box(36, 0.06, 12, fieldM, 10, 0.03, -14.5);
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
        // coconut
        cyl(0.18, 0.28, 6.5, mat(0x8b6b4a), x, 3.25, z, 8);
        for (let i = 0; i < 7; i++) {
          const f = new THREE.Mesh(new THREE.ConeGeometry(0.5, 3.4, 4), mat(0x4e8b3a));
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
      ball(r, mat(kind === 0 ? 0x2f6b2a : kind === 1 ? 0x5c9a3c : 0x4f8f3a), x, trunkH + r * 0.7, z);
      if (kind === 2) for (let i = 0; i < 5; i++) ball(0.14, mat(0xf2d33a), x + Math.cos(i) * 0.9, trunkH + 0.6 + (i % 2) * 0.4, z + Math.sin(i) * 0.9);
      if (kind === 0) for (let i = 0; i < 4; i++) ball(0.18, mat(0xf2a93a), x + Math.cos(i * 1.6) * 1.6, trunkH + 0.9, z + Math.sin(i * 1.6) * 1.6);
    };
    for (let i = 0; i < 9; i++) tree(-6 + i * 4.3, -20.6, i % 4);
    for (let i = 0; i < 4; i++) tree(28.4, -16 + i * 4.2, (i + 1) % 4);

    /* ── cattle shed (11) with cows + buffalo ── */
    const shedPostM = mat(C.wood);
    [[-24, -9], [-16, -9], [-24, -3], [-16, -3]].forEach(([x, z]) => cyl(0.18, 0.18, 3.4, shedPostM, x, 1.7, z, 6));
    const shedRoof = box(9.2, 0.25, 7.2, mat(C.roof), -20, 3.6, -6);
    shedRoof.rotation.x = 0.12;
    box(8.4, 0.4, 0.5, mat(C.stone), -20, 0.2, -8.6); // feeding trough
    const cow = (x: number, z: number, body: number, spot?: number) => {
      const g = new THREE.Group();
      g.position.set(x, 0, z);
      scene.add(g);
      box(1.7, 0.85, 0.75, mat(body), 0, 1.05, 0, g);
      box(0.6, 0.55, 0.5, mat(body), 1.05, 1.35, 0, g);
      if (spot) box(0.6, 0.4, 0.77, mat(spot), -0.3, 1.15, 0, g);
      [[-0.6, -0.25], [0.6, -0.25], [-0.6, 0.25], [0.6, 0.25]].forEach(([lx, lz]) => box(0.16, 0.65, 0.16, mat(body), lx, 0.32, lz, g));
      g.rotation.y = Math.PI / 2;
    };
    cow(-22.5, -6.5, C.white, C.black);
    cow(-20, -6.3, 0xb07a4a);
    cow(-17.5, -6.6, 0x2b2b2b); // buffalo

    /* ── biogas plant + slurry pit (12) ── */
    const dome = new THREE.Mesh(new THREE.SphereGeometry(1.5, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xd8d2c4));
    dome.position.set(-14.5, 0, -7.5);
    dome.castShadow = true;
    scene.add(dome);
    cyl(0.08, 0.08, 1.2, mat(C.metal), -14.5, 1.9, -7.5, 6);
    box(1.6, 0.08, 1.1, mat(0x6b4a2a), -12.4, 0.05, -7.5);

    /* ── hen coop (13) next to the fish pond (14) ── */
    box(2.6, 1.6, 2, mat(C.wood), -22, 1.1, 7);
    const coopRoof = box(3, 0.18, 2.4, mat(C.roof), -22, 2.05, 7);
    coopRoof.rotation.z = 0.15;
    cyl(0.07, 0.07, 0.6, mat(C.woodDark), -23.1, 0.3, 6.2, 5);
    cyl(0.07, 0.07, 0.6, mat(C.woodDark), -20.9, 0.3, 6.2, 5);
    const run = new THREE.Mesh(new THREE.BoxGeometry(4, 1.2, 3), new THREE.MeshStandardMaterial({ color: 0xcfd6dc, transparent: true, opacity: 0.25, wireframe: true }));
    run.position.set(-22, 0.6, 9.6);
    scene.add(run);
    [[-23, 9.2], [-21.6, 10.2], [-22.4, 10.6], [-20.9, 9.1]].forEach(([x, z]) => {
      ball(0.24, mat(C.white), x, 0.26, z);
      ball(0.08, mat(0xd9412f), x + 0.15, 0.5, z);
    });
    const fishPond = new THREE.Mesh(new THREE.BoxGeometry(6, 0.12, 4), mat(0x2f7fb3, { roughness: 0.2 }));
    fishPond.position.set(-21, 0.06, 15);
    scene.add(fishPond);
    box(6.4, 0.2, 0.2, mat(C.stone), -21, 0.1, 12.9);
    box(6.4, 0.2, 0.2, mat(C.stone), -21, 0.1, 17.1);
    box(0.2, 0.2, 4.4, mat(C.stone), -24.1, 0.1, 15);
    box(0.2, 0.2, 4.4, mat(C.stone), -17.9, 0.1, 15);
    [[-22.5, 14.4], [-19.8, 15.6], [-21.2, 16.1]].forEach(([x, z]) => box(0.45, 0.06, 0.16, mat(0xf2a93a), x, 0.14, z));

    /* ── parking shed with tractor, car, bike (16) ── */
    [[15.5, 7], [24.5, 7], [15.5, 13], [24.5, 13]].forEach(([x, z]) => cyl(0.16, 0.16, 3.2, mat(C.metal), x, 1.6, z, 6));
    box(10, 0.2, 7, mat(0x6e7b86), 20, 3.3, 10);
    // tractor
    const wheelM = mat(C.black);
    box(1.8, 0.9, 1.1, mat(0xc8372d), 17.2, 1.1, 10);
    box(0.9, 0.9, 1, mat(0xc8372d), 16.6, 1.9, 10);
    cyl(0.8, 0.8, 0.35, wheelM, 16.6, 0.8, 9.3, 14).rotation.x = Math.PI / 2;
    cyl(0.8, 0.8, 0.35, wheelM, 16.6, 0.8, 10.7, 14).rotation.x = Math.PI / 2;
    cyl(0.45, 0.45, 0.3, wheelM, 18, 0.45, 9.4, 12).rotation.x = Math.PI / 2;
    cyl(0.45, 0.45, 0.3, wheelM, 18, 0.45, 10.6, 12).rotation.x = Math.PI / 2;
    // car
    box(3, 0.7, 1.5, mat(0x3f6fb0), 21, 0.7, 10);
    box(1.6, 0.6, 1.35, mat(0x9ec3d6), 20.8, 1.35, 10);
    [[20, 9.25], [22, 9.25], [20, 10.75], [22, 10.75]].forEach(([x, z]) => (cyl(0.32, 0.32, 0.2, wheelM, x, 0.32, z, 12).rotation.x = Math.PI / 2));
    // bike
    box(1.4, 0.25, 0.18, mat(0x222831), 23.6, 0.75, 10);
    cyl(0.32, 0.32, 0.1, wheelM, 23, 0.34, 10, 12).rotation.x = Math.PI / 2;
    cyl(0.32, 0.32, 0.1, wheelM, 24.3, 0.34, 10, 12).rotation.x = Math.PI / 2;

    /* ── store room (17) ── */
    box(4, 2.8, 3, mat(0xe6d9bf), 20, 1.4, 1.6);
    box(4.4, 0.25, 3.4, mat(C.roof), 20, 2.95, 1.6);
    box(1.1, 1.9, 0.1, mat(C.wood), 20, 0.95, 3.12);

    /* ── a few extra trees for life ── */
    [[-26, -16], [-26, 19], [26, 18], [-14, 19], [13, 19]].forEach(([x, z], i) => {
      cyl(0.25, 0.35, 2, mat(C.woodDark), x, 1, z, 7);
      ball(1.5 + (i % 2) * 0.4, mat(i % 2 ? C.leafLight : C.leaf), x, 3, z);
    });

    /* ── stars for night ── */
    const starGeo = new THREE.BufferGeometry();
    const starPos: number[] = [];
    for (let i = 0; i < 400; i++) {
      const th = Math.random() * Math.PI * 2;
      const ph = Math.random() * Math.PI * 0.42;
      const r = 180;
      starPos.push(r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph), r * Math.sin(ph) * Math.sin(th));
    }
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(starPos, 3));
    const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ color: 0xffffff, size: 0.9, sizeAttenuation: true }));
    stars.visible = false;
    scene.add(stars);

    /* ── pins ── */
    const pinEls = new Map<number, HTMLButtonElement>();
    const pinObjs: CSS2DObject[] = [];
    Object.entries(PINS).forEach(([num, [x, y, z]]) => {
      const el = document.createElement("button");
      el.type = "button";
      el.className = "farm-pin";
      el.textContent = num;
      el.setAttribute("aria-label", `Feature ${num}`);
      el.addEventListener("click", (e) => {
        e.stopPropagation();
        onPinRef.current(Number(num));
      });
      const obj = new CSS2DObject(el);
      obj.position.set(x, y, z);
      scene.add(obj);
      pinEls.set(Number(num), el);
      pinObjs.push(obj);
    });

    /* ── modes ── */
    const setNight = (n: boolean) => {
      scene.background = new THREE.Color(n ? 0x0e1630 : 0xbfe1f2);
      scene.fog = new THREE.Fog(n ? 0x0e1630 : 0xbfe1f2, 120, 260);
      hemi.intensity = n ? 0.25 : 1.1;
      hemi.color.set(n ? 0x8fa6d8 : 0xfff4e0);
      sun.intensity = n ? 0.35 : 2.2;
      sun.color.set(n ? 0xa9bfff : 0xfff1d6);
      stars.visible = n;
      lampHeads.forEach((h) => {
        const m = h.material as THREE.MeshStandardMaterial;
        m.emissive.set(n ? 0xffc65a : 0x000000);
        m.emissiveIntensity = n ? 2.2 : 0;
      });
      lampLights.forEach((l) => (l.intensity = n ? 9 : 0));
      windowM.emissive.set(n ? 0xffb85c : 0x000000);
      windowM.emissiveIntensity = n ? 1.3 : 0;
    };
    const setLabels = (on: boolean) => pinObjs.forEach((o) => (o.visible = on));
    const setRotate = (on: boolean) => {
      controls.autoRotate = on && !reduceMotion;
    };
    const setActive = (pin: number | null) => pinEls.forEach((el, n) => el.classList.toggle("is-active", n === pin));
    apiRef.current = { setNight, setLabels, setRotate, setActive };
    setNight(false);

    // stop auto-rotate once the user grabs the model
    const stopSpin = () => (controls.autoRotate = false);
    controls.addEventListener("start", stopSpin);

    /* ── loop, only while visible ── */
    let raf = 0;
    let visible = true;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (!visible) return;
      controls.update();
      renderer.render(scene, camera);
      labelRenderer.render(scene, camera);
    };
    tick();
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.01 });
    io.observe(host);
    const ro = new ResizeObserver(() => {
      camera.aspect = width() / height();
      camera.updateProjectionMatrix();
      renderer.setSize(width(), height());
      labelRenderer.setSize(width(), height());
    });
    ro.observe(host);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener("start", stopSpin);
      controls.dispose();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mm = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mm)) mm.forEach((x) => x.dispose());
        else mm?.dispose();
      });
      renderer.dispose();
      host.removeChild(renderer.domElement);
      host.removeChild(labelRenderer.domElement);
      apiRef.current = null;
    };
  }, []);

  // Block bodies so no setter's return value is mistaken for an effect cleanup.
  useEffect(() => {
    apiRef.current?.setNight(night);
  }, [night]);
  useEffect(() => {
    apiRef.current?.setLabels(labels);
  }, [labels]);
  useEffect(() => {
    apiRef.current?.setRotate(rotate);
  }, [rotate]);
  useEffect(() => {
    apiRef.current?.setActive(activePin);
  }, [activePin]);

  return <div ref={hostRef} className="farm3d" />;
}
