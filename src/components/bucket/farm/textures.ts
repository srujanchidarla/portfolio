import * as THREE from "three";

/** Small procedural textures drawn on a canvas, so the scene needs no image downloads. */

type Draw = (ctx: CanvasRenderingContext2D, size: number, rand: () => number) => void;

// Seeded so the textures look the same on every visit.
function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function make(size: number, seed: number, draw: Draw) {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  draw(ctx, size, mulberry32(seed));
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

function speckle(ctx: CanvasRenderingContext2D, size: number, rand: () => number, colors: string[], count: number, max = 3) {
  for (let i = 0; i < count; i++) {
    ctx.fillStyle = colors[Math.floor(rand() * colors.length)];
    const s = 1 + rand() * max;
    ctx.fillRect(rand() * size, rand() * size, s, s);
  }
}

export function createTextures(maxAnisotropy: number) {
  const grass = make(512, 1, (ctx, s, r) => {
    ctx.fillStyle = "#7c9f52";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 40; i++) {
      ctx.fillStyle = r() > 0.5 ? "rgba(70,105,40,0.18)" : "rgba(150,170,90,0.16)";
      ctx.beginPath();
      ctx.arc(r() * s, r() * s, 20 + r() * 60, 0, Math.PI * 2);
      ctx.fill();
    }
    speckle(ctx, s, r, ["#6b8f45", "#8fb062", "#5d7f3a", "#9cba6c", "#73984a"], 14000, 2.5);
  });

  const soil = make(256, 2, (ctx, s, r) => {
    ctx.fillStyle = "#7a5236";
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, r, ["#6a4630", "#8a6043", "#5e3e28", "#94694a"], 6000, 2);
  });

  const tile = make(512, 3, (ctx, s, r) => {
    const n = 4;
    const t = s / n;
    for (let y = 0; y < n; y++)
      for (let x = 0; x < n; x++) {
        const v = 228 + Math.floor(r() * 10);
        ctx.fillStyle = `rgb(${v},${v - 4},${v - 12})`;
        ctx.fillRect(x * t, y * t, t, t);
        speckle(ctx, t, r, ["rgba(180,170,150,0.25)", "rgba(255,255,255,0.35)"], 120, 2);
      }
    ctx.strokeStyle = "#bdb3a2";
    ctx.lineWidth = 3;
    for (let i = 0; i <= n; i++) {
      ctx.beginPath();
      ctx.moveTo(i * t, 0);
      ctx.lineTo(i * t, s);
      ctx.moveTo(0, i * t);
      ctx.lineTo(s, i * t);
      ctx.stroke();
    }
  });

  const wood = make(512, 4, (ctx, s, r) => {
    const planks = 8;
    const h = s / planks;
    for (let i = 0; i < planks; i++) {
      const base = 120 + Math.floor(r() * 30);
      ctx.fillStyle = `rgb(${base + 40},${base},${base - 50})`;
      ctx.fillRect(0, i * h, s, h);
      for (let g = 0; g < 18; g++) {
        ctx.strokeStyle = `rgba(70,40,20,${0.05 + r() * 0.12})`;
        ctx.lineWidth = 1 + r() * 2;
        const y = i * h + r() * h;
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.bezierCurveTo(s * 0.3, y + (r() - 0.5) * 6, s * 0.6, y + (r() - 0.5) * 6, s, y);
        ctx.stroke();
      }
      ctx.fillStyle = "rgba(50,28,12,0.55)";
      ctx.fillRect(0, i * h, s, 2);
      ctx.fillRect(Math.floor(r() * s), i * h, 2, h);
    }
  });

  const plaster = make(256, 5, (ctx, s, r) => {
    ctx.fillStyle = "#f1e7d3";
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, r, ["rgba(200,185,160,0.1)", "rgba(255,255,255,0.25)", "rgba(180,165,140,0.08)"], 4000, 1.5);
  });

  const stone = make(256, 6, (ctx, s, r) => {
    ctx.fillStyle = "#c9bca4";
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, r, ["#b8aa90", "#d6cab3", "#a99b82", "#e0d6c2"], 5000, 3);
    ctx.strokeStyle = "rgba(110,95,75,0.45)";
    ctx.lineWidth = 2;
    for (let row = 0; row < 4; row++) {
      const y = (row * s) / 4;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(s, y);
      ctx.stroke();
      for (let c = 0; c < 3; c++) {
        const x = ((c + (row % 2) * 0.5) * s) / 3;
        ctx.beginPath();
        ctx.moveTo(x, y);
        ctx.lineTo(x, y + s / 4);
        ctx.stroke();
      }
    }
  });

  const fabric = make(128, 7, (ctx, s, r) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, s, s);
    speckle(ctx, s, r, ["rgba(0,0,0,0.06)", "rgba(0,0,0,0.1)"], 1800, 1.5);
  });

  const azolla = make(256, 8, (ctx, s, r) => {
    ctx.fillStyle = "#3f8f2f";
    ctx.fillRect(0, 0, s, s);
    for (let i = 0; i < 900; i++) {
      ctx.fillStyle = ["#5fb546", "#7cc95a", "#4c9e36", "#8fd06a"][Math.floor(r() * 4)];
      ctx.beginPath();
      ctx.arc(r() * s, r() * s, 2 + r() * 4, 0, Math.PI * 2);
      ctx.fill();
    }
  });

  // gas pipe: yellow with darker dashes that scroll to show the flow
  const gas = make(64, 9, (ctx, s) => {
    ctx.fillStyle = "#f2c230";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#c98a10";
    ctx.fillRect(0, 0, s * 0.3, s);
  });

  const all = { grass, soil, tile, wood, plaster, stone, fabric, azolla, gas };
  Object.values(all).forEach((t) => (t.anisotropy = Math.min(8, maxAnisotropy)));
  return all;
}

export type FarmTextures = ReturnType<typeof createTextures>;

/** A copy of a texture with its own repeat (shares the same image). */
export function tiled(tex: THREE.Texture, rx: number, ry: number) {
  const t = tex.clone();
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}
