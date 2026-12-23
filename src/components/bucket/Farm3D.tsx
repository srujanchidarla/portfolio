"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { CSS2DObject, CSS2DRenderer } from "three/addons/renderers/CSS2DRenderer.js";
import { Sky } from "three/addons/objects/Sky.js";
import { EYE_HEIGHT, PINS, PIN_PLACE, PIN_VIEWS, PLACES, type Place } from "./farm/places";
import { createTextures } from "./farm/textures";
import { buildWorld } from "./farm/world";

export type FarmMode = "overview" | "walk";
export type FarmRequest = { kind: "pin"; pin: number; key: number } | { kind: "place"; id: string; key: number };
export type FarmApi = { enterVR: () => Promise<void> };

type Props = {
  night: boolean;
  labels: boolean;
  rotate: boolean;
  mode: FarmMode;
  request: FarmRequest | null;
  activePin: number | null;
  onPin: (pin: number) => void;
  onPlace: (id: string | null) => void;
  onSpinStop: () => void;
  onReady?: (api: FarmApi) => void;
};

type Api = {
  setNight: (n: boolean) => void;
  setLabels: (on: boolean) => void;
  setRotate: (on: boolean) => void;
  setActive: (pin: number | null) => void;
  setMode: (m: FarmMode) => void;
  handle: (r: FarmRequest) => void;
};

const OVERVIEW_FOV = 38;
const WALK_FOV = 70;
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

export default function Farm3D(props: Props) {
  const hostRef = useRef<HTMLDivElement>(null);
  const apiRef = useRef<Api | null>(null);
  const cb = useRef(props);

  useEffect(() => {
    cb.current = props;
  });

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const width = () => host.clientWidth;
    const height = () => host.clientHeight;

    /* ── renderer ── */
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width(), height());
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFShadowMap;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.8;
    renderer.xr.enabled = true;
    renderer.xr.setReferenceSpaceType("local-floor");
    const canvas = renderer.domElement;
    canvas.className = "farm3d-canvas";
    canvas.tabIndex = 0;
    canvas.setAttribute("aria-label", "3D farmhouse. In walk mode use W A S D or the arrow keys to move.");
    host.appendChild(canvas);

    const labelRenderer = new CSS2DRenderer();
    labelRenderer.setSize(width(), height());
    labelRenderer.domElement.className = "farm3d-labels";
    host.appendChild(labelRenderer.domElement);

    /* ── scene, camera (inside a rig so VR can move the player) ── */
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(OVERVIEW_FOV, width() / height(), 0.1, 1500);
    const rig = new THREE.Group();
    rig.add(camera);
    scene.add(rig);
    const fit = Math.min(1.45, Math.max(1, 1.3 / camera.aspect));
    const HOME_POS = new THREE.Vector3(44 * fit, 34 * fit, 50 * fit);
    const HOME_TARGET = new THREE.Vector3(0, 1.5, 0);
    camera.position.copy(HOME_POS);
    camera.lookAt(HOME_TARGET);

    const controls = new OrbitControls(camera, canvas);
    controls.target.copy(HOME_TARGET);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.minDistance = 8;
    controls.maxDistance = 120;
    controls.maxPolarAngle = Math.PI * 0.47;
    controls.autoRotateSpeed = 0.5;
    controls.autoRotate = !reduceMotion;

    /* ── sky, sun, environment light ── */
    const SUN_DIR = new THREE.Vector3(30, 45, 20).normalize();
    const makeSky = () => {
      const s = new Sky();
      s.scale.setScalar(1000);
      const u = s.material.uniforms;
      u.rayleigh.value = 1.6;
      u.mieCoefficient.value = 0.008;
      u.mieDirectionalG.value = 0.8;
      u.sunPosition.value.copy(SUN_DIR);
      s.raycast = () => {};
      return s;
    };
    const sky = makeSky();
    scene.add(sky);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    const envSky = makeSky();
    envScene.add(envSky);
    const envRT = pmrem.fromScene(envScene);
    scene.environment = envRT.texture;

    const hemi = new THREE.HemisphereLight(0xfff4e0, 0x4d6b35, 0.6);
    scene.add(hemi);
    const sun = new THREE.DirectionalLight(0xfff1d6, 2.6);
    sun.position.copy(SUN_DIR).multiplyScalar(70);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.03;
    Object.assign(sun.shadow.camera, { left: -42, right: 42, top: 42, bottom: -42, near: 1, far: 160 });
    scene.add(sun);

    /* ── the farm ── */
    const textures = createTextures(renderer.capabilities.getMaxAnisotropy());
    const world = buildWorld(scene, textures);
    const walkableSet = new Set<THREE.Object3D>(world.walkables);

    /* ── overview pins ── */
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
        cb.current.onPin(Number(num));
      });
      const obj = new CSS2DObject(el);
      obj.position.set(x, y, z);
      scene.add(obj);
      pinEls.set(Number(num), el);
      pinObjs.push(obj);
    });

    /* ── walk-mode markers (like street view's arrows) and hover cursor ── */
    const markerM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
    const markerFillM = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide });
    const markers = new THREE.Group();
    markers.visible = false;
    scene.add(markers);
    PLACES.forEach((p) => {
      const ring = new THREE.Mesh(new THREE.RingGeometry(0.42, 0.55, 40), markerM);
      const fill = new THREE.Mesh(new THREE.CircleGeometry(0.42, 40), markerFillM);
      [ring, fill].forEach((m) => {
        m.rotation.x = -Math.PI / 2;
        m.position.set(p.at[0], p.at[1] + 0.04, p.at[2]);
        m.userData.placeId = p.id;
        m.renderOrder = 2;
        markers.add(m);
      });
    });
    const cursor = new THREE.Group();
    const cursorRing = new THREE.Mesh(new THREE.RingGeometry(0.24, 0.32, 36), markerM);
    const cursorFill = new THREE.Mesh(new THREE.CircleGeometry(0.24, 36), markerFillM);
    cursor.add(cursorRing, cursorFill);
    cursor.visible = false;
    cursor.traverse((o) => (o.raycast = () => {}));
    scene.add(cursor);

    /* ── state ── */
    let mode: FarmMode = "overview";
    let labelsOn = true;
    const walk = { x: 0, z: 20, feet: 0, eyeY: EYE_HEIGHT, yaw: 0, pitch: 0 };
    type Tween = { t: number; dur: number; step: (k: number) => void; done?: () => void };
    let tween: Tween | null = null;
    const keys = new Set<string>();
    let movedSinceArrive = true;

    const startTween = (dur: number, step: (k: number) => void, done?: () => void) => {
      tween = { t: 0, dur: reduceMotion ? 0.001 : dur, step, done };
    };

    const lookQuat = (from: THREE.Vector3, to: THREE.Vector3) => {
      const m = new THREE.Matrix4().lookAt(from, to, new THREE.Vector3(0, 1, 0));
      return new THREE.Quaternion().setFromRotationMatrix(m);
    };
    const walkQuat = (yaw: number, pitch: number) => new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch, yaw, 0, "YXZ"));
    const yawPitchTo = (from: THREE.Vector3, to: THREE.Vector3) => {
      const d = to.clone().sub(from);
      return { yaw: Math.atan2(-d.x, -d.z), pitch: Math.atan2(d.y, Math.hypot(d.x, d.z)) };
    };

    /** Glide the camera to a pose (position + orientation + fov), arcing up a little on long moves. */
    const glide = (toPos: THREE.Vector3, toQuat: THREE.Quaternion, toFov: number, done?: () => void, maxArc = 6) => {
      const fromPos = camera.position.clone();
      const fromQuat = camera.quaternion.clone();
      const fromFov = camera.fov;
      const dist = fromPos.distanceTo(toPos);
      const arc = dist > 6 ? Math.min(maxArc, dist * 0.22) : 0;
      startTween(
        Math.min(2.4, 0.55 + dist * 0.045),
        (k) => {
          camera.position.lerpVectors(fromPos, toPos, k);
          camera.position.y += Math.sin(Math.PI * k) * arc;
          camera.quaternion.slerpQuaternions(fromQuat, toQuat, k);
          camera.fov = fromFov + (toFov - fromFov) * k;
          camera.updateProjectionMatrix();
        },
        done,
      );
    };

    /* overview: swing around the plot to a pin's best angle */
    const flyToPin = (pin: number) => {
      const v = PIN_VIEWS[pin];
      if (!v) return;
      controls.autoRotate = false;
      cb.current.onSpinStop();
      controls.enabled = false;
      const fromTarget = controls.target.clone();
      const toTarget = new THREE.Vector3(...v.target);
      const from = new THREE.Spherical().setFromVector3(camera.position.clone().sub(fromTarget));
      const to = new THREE.Spherical(v.distance * fit, THREE.MathUtils.degToRad(v.polar), THREE.MathUtils.degToRad(v.azimuth));
      let dTheta = to.theta - from.theta;
      dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta)); // shortest way round
      const fromFov = camera.fov;
      const target = new THREE.Vector3();
      const s = new THREE.Spherical();
      startTween(
        1.1 + Math.abs(dTheta) * 0.35,
        (k) => {
          target.lerpVectors(fromTarget, toTarget, k);
          s.set(from.radius + (to.radius - from.radius) * k, from.phi + (to.phi - from.phi) * k, from.theta + dTheta * k);
          camera.position.setFromSpherical(s).add(target);
          camera.lookAt(target);
          camera.fov = fromFov + (OVERVIEW_FOV - fromFov) * k;
          camera.updateProjectionMatrix();
          controls.target.copy(target);
        },
        () => {
          controls.enabled = true;
          controls.update();
        },
      );
    };

    /* walk: go to a street-view stop */
    const goPlace = (place: Place) => {
      const eye = new THREE.Vector3(place.at[0], place.at[1] + EYE_HEIGHT, place.at[2]);
      const { yaw, pitch } = yawPitchTo(eye, new THREE.Vector3(...place.look));
      glide(eye, walkQuat(yaw, pitch), WALK_FOV, () => {
        Object.assign(walk, { x: eye.x, z: eye.z, feet: place.at[1], eyeY: eye.y, yaw, pitch });
        movedSinceArrive = false;
        cb.current.onPlace(place.id);
      });
    };
    const goPoint = (p: THREE.Vector3) => {
      const feet = world.physics.support(p.x, p.z, p.y + 0.05).h;
      const eye = new THREE.Vector3(p.x, feet + EYE_HEIGHT, p.z);
      const { yaw, pitch } = walk;
      glide(
        eye,
        walkQuat(yaw, pitch),
        camera.fov,
        () => {
          Object.assign(walk, { x: eye.x, z: eye.z, feet, eyeY: eye.y });
          if (!movedSinceArrive) cb.current.onPlace(null);
          movedSinceArrive = true;
        },
        1.5,
      );
    };

    const applyVisibility = () => {
      pinObjs.forEach((o) => (o.visible = labelsOn && mode === "overview"));
      markers.visible = mode === "walk";
      if (mode !== "walk") cursor.visible = false;
    };

    const setMode = (m: FarmMode) => {
      if (m === mode) return;
      mode = m;
      keys.clear();
      applyVisibility();
      if (m === "walk") {
        controls.enabled = false;
        controls.autoRotate = false;
        cb.current.onSpinStop();
        canvas.style.cursor = "grab";
        goPlace(PLACES[0]);
      } else {
        canvas.style.cursor = "";
        cb.current.onPlace(null);
        glide(HOME_POS.clone(), lookQuat(HOME_POS, HOME_TARGET), OVERVIEW_FOV, () => {
          controls.target.copy(HOME_TARGET);
          controls.enabled = true;
          controls.update();
        });
      }
    };

    const handle = (r: FarmRequest) => {
      if (r.kind === "pin") {
        if (mode === "overview") flyToPin(r.pin);
        else {
          const place = PLACES.find((p) => p.id === PIN_PLACE[r.pin]);
          if (place) goPlace(place);
        }
      } else {
        const place = PLACES.find((p) => p.id === r.id);
        if (place && mode === "walk") goPlace(place);
      }
    };

    /* ── day / night ── */
    const setNight = (n: boolean) => {
      sky.visible = !n;
      scene.background = n ? new THREE.Color(0x0b1328) : null;
      scene.fog = new THREE.Fog(n ? 0x0b1328 : 0xc9dce8, 160, 700);
      scene.environmentIntensity = n ? 0.02 : 0.12;
      hemi.intensity = n ? 0.15 : 0.55;
      hemi.color.set(n ? 0x8fa6d8 : 0xfff4e0);
      sun.intensity = n ? 0.25 : 2.6;
      sun.color.set(n ? 0xa9bfff : 0xfff1d6);
      world.stars.visible = n;
      world.lampHeads.forEach((h) => {
        const m = h.material as THREE.MeshStandardMaterial;
        m.emissive.set(n ? 0xffc65a : 0x000000);
        m.emissiveIntensity = n ? 2.2 : 0;
      });
      world.lampLights.forEach((l) => (l.intensity = n ? 10 : 0));
      world.roomLights.forEach((l) => (l.intensity = n ? 8 : 1.5));
      world.ceilingLamps.forEach((c) => {
        const m = c.material as THREE.MeshStandardMaterial;
        m.emissive.set(n ? 0xffe2b8 : 0x000000);
        m.emissiveIntensity = n ? 2 : 0;
      });
      world.glassM.emissive.set(n ? 0xffb85c : 0x000000);
      world.glassM.emissiveIntensity = n ? 0.5 : 0;
    };
    const setLabels = (on: boolean) => {
      labelsOn = on;
      applyVisibility();
    };
    const setRotate = (on: boolean) => {
      controls.autoRotate = on && !reduceMotion && mode === "overview";
    };
    let activePin: number | null = null;
    const setActive = (pin: number | null) => {
      activePin = pin;
      pinEls.forEach((el, n) => el.classList.toggle("is-active", n === pin));
    };
    // Close up, pins elsewhere on the plot would float over walls: show only the nearby ones.
    const pinPos = new THREE.Vector3();
    const declutterPins = () => {
      const far = camera.position.distanceTo(controls.target) > 42;
      pinObjs.forEach((o, i) => {
        const n = i + 1;
        pinPos.copy(o.position);
        o.visible = far || n === activePin || Math.hypot(pinPos.x - controls.target.x, pinPos.z - controls.target.z) < 9;
      });
    };
    apiRef.current = { setNight, setLabels, setRotate, setActive, setMode, handle };
    setNight(false);

    const stopSpin = () => {
      if (controls.autoRotate) {
        controls.autoRotate = false;
        cb.current.onSpinStop();
      }
    };
    controls.addEventListener("start", stopSpin);

    /* ── walk-mode input: drag to look, click the ground to go, keys to walk ── */
    const raycaster = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let hoverDirty = false;
    let drag: { x: number; y: number; moved: number } | null = null;
    const setNdc = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    };
    const pick = () => {
      raycaster.setFromCamera(ndc, camera);
      const hit = raycaster.intersectObjects(scene.children, true).find((h) => h.object.visible && (h.object.parent?.visible ?? true));
      if (!hit) return null;
      if (hit.object.userData.placeId) return { place: PLACES.find((p) => p.id === hit.object.userData.placeId) ?? null, point: null, normal: null };
      if (!walkableSet.has(hit.object) || !hit.face) return null;
      const normal = hit.face.normal.clone().transformDirection(hit.object.matrixWorld);
      if (normal.y < 0.6) return null;
      return { place: null, point: hit.point.clone(), normal };
    };
    const onDown = (e: PointerEvent) => {
      if (mode !== "walk") return;
      canvas.focus({ preventScroll: true });
      drag = { x: e.clientX, y: e.clientY, moved: 0 };
      canvas.setPointerCapture(e.pointerId);
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (mode !== "walk") return;
      setNdc(e);
      if (drag && !tween) {
        const dx = e.clientX - drag.x;
        const dy = e.clientY - drag.y;
        drag.moved += Math.abs(dx) + Math.abs(dy);
        drag.x = e.clientX;
        drag.y = e.clientY;
        const k = 0.0042 * (camera.fov / WALK_FOV);
        walk.yaw += dx * k;
        walk.pitch = THREE.MathUtils.clamp(walk.pitch + dy * k, -1.3, 1.3);
        cursor.visible = false;
      } else hoverDirty = true;
    };
    const onUp = (e: PointerEvent) => {
      if (mode !== "walk" || !drag) return;
      const wasClick = drag.moved < 6;
      drag = null;
      canvas.style.cursor = "grab";
      if (canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId);
      if (!wasClick || tween) return;
      setNdc(e);
      const hit = pick();
      if (hit?.place) goPlace(hit.place);
      else if (hit?.point) goPoint(hit.point);
    };
    const onLeave = () => (cursor.visible = false);
    const onWheel = (e: WheelEvent) => {
      if (mode !== "walk") return;
      e.preventDefault();
      camera.fov = THREE.MathUtils.clamp(camera.fov + e.deltaY * 0.03, 32, 85);
      camera.updateProjectionMatrix();
    };
    const MOVE_KEYS = ["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "ShiftLeft", "ShiftRight", "KeyQ", "KeyE"];
    const onKeyDown = (e: KeyboardEvent) => {
      if (mode !== "walk" || !MOVE_KEYS.includes(e.code)) return;
      e.preventDefault();
      keys.add(e.code);
    };
    const onKeyUp = (e: KeyboardEvent) => keys.delete(e.code);
    const onBlur = () => keys.clear();
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("wheel", onWheel, { passive: false });
    canvas.addEventListener("keydown", onKeyDown);
    canvas.addEventListener("keyup", onKeyUp);
    canvas.addEventListener("blur", onBlur);

    const updateWalk = (dt: number) => {
      const fwd = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
      const side = (keys.has("KeyD") ? 1 : 0) - (keys.has("KeyA") ? 1 : 0);
      const turn = (keys.has("ArrowLeft") || keys.has("KeyQ") ? 1 : 0) - (keys.has("ArrowRight") || keys.has("KeyE") ? 1 : 0);
      walk.yaw += turn * 1.9 * dt;
      if (fwd || side) {
        const speed = (keys.has("ShiftLeft") || keys.has("ShiftRight") ? 6 : 3) * dt;
        const len = Math.hypot(fwd, side);
        const sin = Math.sin(walk.yaw);
        const cos = Math.cos(walk.yaw);
        const dx = ((-sin * fwd + cos * side) / len) * speed;
        const dz = ((-cos * fwd - sin * side) / len) * speed;
        const r = world.physics.move(walk.x, walk.z, walk.feet, dx, dz);
        walk.x = r.x;
        walk.z = r.z;
        walk.feet = r.floor > walk.feet ? r.floor : Math.max(r.floor, walk.feet - 7 * dt);
        if (!movedSinceArrive) {
          movedSinceArrive = true;
          cb.current.onPlace(null);
        }
      }
      walk.eyeY += (walk.feet + EYE_HEIGHT - walk.eyeY) * Math.min(1, dt * 12);
      camera.position.set(walk.x, walk.eyeY, walk.z);
      camera.quaternion.copy(walkQuat(walk.yaw, walk.pitch));

      if (hoverDirty && !drag) {
        hoverDirty = false;
        const hit = pick();
        if (hit?.point && hit.normal) {
          cursor.visible = true;
          cursor.position.copy(hit.point).addScaledVector(hit.normal, 0.03);
          cursor.lookAt(hit.point.clone().add(hit.normal));
        } else cursor.visible = false;
        canvas.style.cursor = hit ? "pointer" : "grab";
      }
    };

    /* ── VR (WebXR): stand at the current spot, point a controller at the floor and click to teleport ── */
    const tmpMatrix = new THREE.Matrix4();
    const saved = { pos: new THREE.Vector3(), quat: new THREE.Quaternion() };
    for (let i = 0; i < 2; i++) {
      const c = renderer.xr.getController(i);
      const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -6)]), new THREE.LineBasicMaterial({ color: 0xffffff }));
      line.raycast = () => {};
      c.add(line);
      c.addEventListener("selectend", () => {
        tmpMatrix.identity().extractRotation(c.matrixWorld);
        raycaster.ray.origin.setFromMatrixPosition(c.matrixWorld);
        raycaster.ray.direction.set(0, 0, -1).applyMatrix4(tmpMatrix);
        const hit = raycaster.intersectObjects(world.walkables, false)[0];
        if (hit) rig.position.set(hit.point.x, hit.point.y, hit.point.z);
      });
      rig.add(c);
    }
    const enterVR = async () => {
      const xr = navigator.xr;
      if (!xr) return;
      const session = await xr.requestSession("immersive-vr", { optionalFeatures: ["local-floor", "bounded-floor"] });
      saved.pos.copy(camera.position);
      saved.quat.copy(camera.quaternion);
      const spot = mode === "walk" ? walk : { x: PLACES[0].at[0], z: PLACES[0].at[2], feet: PLACES[0].at[1], yaw: 0 };
      rig.position.set(spot.x, spot.feet, spot.z);
      rig.rotation.set(0, spot.yaw, 0);
      pinObjs.forEach((o) => (o.visible = false));
      session.addEventListener("end", () => {
        rig.position.set(0, 0, 0);
        rig.rotation.set(0, 0, 0);
        camera.position.copy(saved.pos);
        camera.quaternion.copy(saved.quat);
        applyVisibility();
      });
      await renderer.xr.setSession(session);
    };
    cb.current.onReady?.({ enterVR });

    /* ── loop (paused while offscreen) ── */
    const timer = new THREE.Timer();
    let visible = true;
    renderer.setAnimationLoop(() => {
      timer.update();
      const dt = Math.min(timer.getDelta(), 0.1);
      if (visible) world.update(timer.getElapsed());
      if (!visible && !renderer.xr.isPresenting) return;
      if (!renderer.xr.isPresenting) {
        if (tween) {
          const tw: Tween = tween;
          tw.t += dt;
          const k = Math.min(1, tw.t / tw.dur);
          tw.step(ease(k));
          if (k >= 1) {
            tween = null;
            tw.done?.();
          }
        } else if (mode === "overview") controls.update();
        else updateWalk(dt);
        if (mode === "overview" && labelsOn) declutterPins();
      }
      renderer.render(scene, camera);
      if (!renderer.xr.isPresenting) labelRenderer.render(scene, camera);
    });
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
      renderer.setAnimationLoop(null);
      io.disconnect();
      ro.disconnect();
      controls.removeEventListener("start", stopSpin);
      controls.dispose();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("wheel", onWheel);
      canvas.removeEventListener("keydown", onKeyDown);
      canvas.removeEventListener("keyup", onKeyUp);
      canvas.removeEventListener("blur", onBlur);
      renderer.xr.getSession()?.end();
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mm = m.material as THREE.Material | THREE.Material[] | undefined;
        if (Array.isArray(mm)) mm.forEach((x) => x.dispose());
        else mm?.dispose();
      });
      envSky.geometry.dispose();
      envSky.material.dispose();
      envRT.dispose();
      pmrem.dispose();
      world.ownTextures.forEach((t) => t.dispose());
      Object.values(textures).forEach((t) => t.dispose());
      renderer.dispose();
      host.removeChild(canvas);
      host.removeChild(labelRenderer.domElement);
      apiRef.current = null;
    };
  }, []);

  // Block bodies so no setter's return value is mistaken for an effect cleanup.
  useEffect(() => {
    apiRef.current?.setNight(props.night);
  }, [props.night]);
  useEffect(() => {
    apiRef.current?.setLabels(props.labels);
  }, [props.labels]);
  useEffect(() => {
    apiRef.current?.setRotate(props.rotate);
  }, [props.rotate]);
  useEffect(() => {
    apiRef.current?.setActive(props.activePin);
  }, [props.activePin]);
  useEffect(() => {
    apiRef.current?.setMode(props.mode);
  }, [props.mode]);
  useEffect(() => {
    if (props.request) apiRef.current?.handle(props.request);
  }, [props.request]);

  return <div ref={hostRef} className="farm3d" />;
}
