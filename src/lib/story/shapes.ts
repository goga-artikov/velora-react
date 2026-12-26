import * as THREE from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { Ingredient, IngredientKey, INGREDIENTS, ShapeName } from "./ingredients";
import { turn } from "./parts";
import { step } from "./scroll";

/**
 * NOTALARNING 3D SHAKLLARI: anor donasi, gulbarg, limon bo'lagi, dolchin va hokazo.
 * Hammasi oddiy geometriyadan (shar, tekislik, silindr) nuqtalarini surib yasalgan.
 */

type V = THREE.BufferGeometry;

/** Geometriyaning har bir nuqtasini funksiya bilan surish */
function bend(geometry: V, move: (x: number, y: number, z: number) => [number, number, number]): V {
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) p.setXYZ(i, ...move(p.getX(i), p.getY(i), p.getZ(i)));
  geometry.computeVertexNormals();
  return geometry;
}

/** Bir nechta bo'lakni bitta geometriyaga yig'ish, har biriga o'z rangi (oq = notaning o'z rangi) */
function join(parts: [V, string][]): V {
  const ready = parts.map(([geometry, color]) => {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const c = new THREE.Color(color);
    const colors = new Float32Array(g.attributes.position.count * 3);
    for (let i = 0; i < colors.length; i += 3) colors.set([c.r, c.g, c.b], i);
    g.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return g;
  });
  return mergeGeometries(ready);
}

const noise = (a: number, b: number, c: number): number => {
  const s = Math.sin(a * 12.9 + b * 78.2 + c * 37.7) * 43758.5;
  return s - Math.floor(s);
};
const tube = (points: number[][], radius: number): V =>
  new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p))), 28, radius, 10);

const petal = (): V =>
  bend(new THREE.PlaneGeometry(2, 2, 14, 14), (px, y) => {
    const x = px * Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.18) / 1.2, 2))) * (0.72 + 0.28 * step(-1, 0.4, y));
    const notch = y > 0.7 ? (-0.16 * Math.max(0, 1 - Math.abs(x) * 4) * (y - 0.7)) / 0.3 : 0;
    return [x, y + notch, 0.42 * x * x + 0.34 * y * y - 0.12 * Math.sin(x * 4) * Math.max(0, y)];
  });

const flower = (): V => {
  const parts: [V, string][] = [];
  for (let i = 0; i < 5; i++) {
    const g = bend(new THREE.PlaneGeometry(2, 2, 10, 14), (x, y) => {
      const t = (y + 1) / 2;
      // tor asos, keng o'rta, dumaloq uch
      const w = 0.46 * Math.pow(Math.max(0, Math.sin(Math.PI * Math.pow(t, 0.72) * 0.985 + 0.045)), 0.6);
      return [x * w, 0.08 + t * 0.95, 0.42 * t * t + 0.3 * x * x * w - 0.04];
    });
    parts.push([g.rotateZ((i * Math.PI * 2) / 5), "#ffffff"]);
  }
  parts.push([new THREE.SphereGeometry(0.15, 12, 8).translate(0, 0, 0.06), "#ffd24a"]);
  return join(parts);
};

const leaf = (): V =>
  bend(new THREE.PlaneGeometry(2, 2, 12, 16), (px, y) => {
    const x = px * 0.46 * Math.pow(Math.max(0, 1 - y * y), 0.62) * (1 - 0.18 * y);
    return [x, y * 1.1, 0.5 * Math.abs(x) + 0.22 * y * y + 0.03 * Math.sin(y * 16 + Math.abs(x) * 10)];
  });

const cluster = (): V => {
  const parts: V[] = [];
  for (let row = 0; row < 5; row++) {
    const count = [5, 8, 8, 6, 2][row];
    for (let i = 0; i < count; i++) {
      const a = ((i + row * 0.5) / count) * Math.PI * 2;
      const r = [0.45, 0.68, 0.66, 0.44, 0.14][row];
      parts.push(new THREE.SphereGeometry(0.29, 10, 8).translate(Math.cos(a) * r, 0.72 - row * 0.38, Math.sin(a) * r));
    }
  }
  return mergeGeometries(parts);
};

/** Yog'och parchasi: qirralari notekis taxtacha */
const chip = (): V =>
  bend(new THREE.BoxGeometry(2, 0.3, 1, 3, 1, 1), (x, y, z) => {
    const j = (k: number) => noise(Math.round(x * 3), Math.round(z * 2), k) - 0.5;
    const end = Math.abs(x) > 0.9 ? 0.5 : 0.12; // uchlari qiyshiq singan
    return [x + j(1) * end, y * (1 - 0.35 * Math.abs(x)) + 0.12 * x * x, z * (1 - 0.18 * x) + j(3) * 0.14];
  });

/** Dolchin: ichi bo'sh o'ralgan po'stloq */
const stick = (): V => {
  const roll = (x: number) =>
    bend(new THREE.CylinderGeometry(0.2, 0.2, 2.3, 18, 1, true, 0, 5.4), (px, y, pz) => [px, y + (noise(px, y, pz) - 0.5) * 0.06, pz])
      .rotateY(x < 0 ? 0.4 : 2.6)
      .translate(x, 0, 0);
  return mergeGeometries([roll(-0.17), roll(0.17)]);
};

const SHAPES: Record<ShapeName, () => V> = {
  seed: () =>
    bend(new THREE.IcosahedronGeometry(1, 3), (x, y, z) => {
      const k = (y > 0 ? 1 - 0.62 * y * y : 1) * (1 + 0.07 * Math.cos(Math.atan2(z, x) * 5));
      return [x * k, y * 1.25, z * k];
    }),
  berry: () =>
    bend(new THREE.SphereGeometry(0.8, 28, 20), (x, y, z) => {
      const d = Math.hypot(x, z);
      return [x, y - (y > 0 ? 0.2 * Math.exp(-d * d * 26) : 0), z];
    }),
  cluster,
  pod: () =>
    bend(new THREE.SphereGeometry(1, 30, 20), (x, y, z) => {
      const k = 0.5 * (1 + 0.1 * Math.cos(Math.atan2(z, x) * 3)) * (1 + 0.03 * Math.cos(Math.atan2(z, x) * 21));
      return [x * k, y * 1.12, z * k];
    }),
  bean: () =>
    bend(new THREE.SphereGeometry(1, 30, 22), (x, y, z) => {
      const k = 0.48 + 0.02 * Math.sin(y * 17 + x * 5);
      return [x * k + 0.12 * y * y, y * 1.1, z * k * 0.8];
    }),
  wrinkled: () =>
    bend(new THREE.IcosahedronGeometry(0.9, 6), (x, y, z) => {
      const a = Math.atan2(z, x);
      const k = 0.66 + 0.055 * Math.cos(a * 9 + Math.sin(y * 4) * 1.6) + 0.03 * Math.sin(y * 11 + a * 2); // uzunasiga ajin
      return [x * k, y * 1.05, z * k];
    }),
  slice: () => new THREE.CylinderGeometry(1, 1, 0.2, 48),
  apple: () =>
    join([
      [turn([[0, -0.72], [0.25, -0.84], [0.6, -0.72], [0.92, -0.1], [0.86, 0.45], [0.5, 0.78], [0.18, 0.72], [0, 0.55]], 40, 32), "#ffffff"],
      [tube([[0, 0.5, 0], [0.04, 0.85, 0], [0.16, 1.12, 0]], 0.045), "#4a2a14"],
    ]),
  pear: () =>
    join([
      [turn([[0, -0.95], [0.3, -1.02], [0.72, -0.8], [0.86, -0.35], [0.66, 0.15], [0.42, 0.55], [0.3, 0.88], [0, 1]], 40, 32), "#ffffff"],
      [tube([[0, 0.95, 0], [0.03, 1.2, 0], [0.14, 1.42, 0]], 0.045), "#4a2a14"],
    ]),
  petal,
  flower,
  leaf,
  stick,
  vanilla: () => tube([[-0.25, -1.4, 0], [0.12, -0.7, 0.1], [0.02, 0, -0.05], [-0.14, 0.8, 0.08], [0.28, 1.45, 0]], 0.075),
  thread: () =>
    mergeGeometries([
      tube([[0, -1.3, 0], [0.2, -0.5, 0.1], [0, 0.3, 0]], 0.05),
      tube([[0, 0.3, 0], [0.25, 0.8, 0.12], [0.62, 1.2, 0.1]], 0.06),
      tube([[0, 0.3, 0], [-0.2, 0.9, 0.1], [-0.52, 1.25, 0.2]], 0.06),
      tube([[0, 0.3, 0], [0.02, 0.9, -0.2], [0.05, 1.35, -0.3]], 0.06),
    ]),
  chip,
  stone: () =>
    bend(new THREE.IcosahedronGeometry(1, 1), (x, y, z) => {
      const k = 0.72 + 0.5 * noise(+x.toFixed(3), +y.toFixed(3), +z.toFixed(3));
      return [x * k, y * k * 0.8, z * k];
    }),
  crystal: () => {
    const cube = (s: number, x: number, y: number, z: number, r: number) =>
      new THREE.BoxGeometry(s, s, s).rotateY(r).rotateX(r * 0.6).translate(x, y, z);
    return mergeGeometries([cube(1.05, 0, 0, 0, 0.3), cube(0.62, 0.62, 0.42, 0.2, 0.9), cube(0.5, -0.5, -0.45, 0.35, 0.1)]);
  },
  drop: () =>
    bend(new THREE.SphereGeometry(0.85, 30, 24), (x, y, z) => {
      const k = y > 0 ? 1 - 0.55 * Math.pow(y / 0.85, 1.6) : 1;
      return [x * k, y > 0 ? y * 1.55 : y, z * k];
    }),
  pearl: () => new THREE.SphereGeometry(0.8, 32, 24),
};

/** Yuzasi qanday: yaltiroqlik, shaffoflik hissi, ikki tomonlama */
interface Surface {
  size?: number; // shaklning umumiy o'lchamiga ko'paytma
  rough?: number;
  coat?: number;
  glow?: number; // o'z rangidan ozgina nur: soyada ham jonli ko'rinadi
  double?: boolean;
  facets?: boolean;
  soft?: boolean; // gulbarg baxmali
  painted?: boolean; // qismlarining o'z rangi bor
}
const SURFACES: Record<ShapeName, Surface> = {
  seed: { rough: 0.12, coat: 1, glow: 0.3 },
  berry: { size: 0.95, rough: 0.35, coat: 0.7, glow: 0.18 },
  cluster: { size: 1.1, rough: 0.35, coat: 0.6, glow: 0.25 },
  pod: { size: 1.05, rough: 0.75, glow: 0.15 },
  bean: { size: 1.1, rough: 0.4, coat: 0.5, glow: 0.12 },
  wrinkled: { size: 1.2, rough: 0.5, coat: 0.4, glow: 0.2 },
  slice: { size: 1.35, rough: 0.45, coat: 0.5, glow: 0.3 },
  apple: { size: 1.5, rough: 0.3, coat: 0.8, glow: 0.2, painted: true },
  pear: { size: 1.45, rough: 0.4, coat: 0.5, glow: 0.2, painted: true },
  petal: { size: 1.6, rough: 0.55, glow: 0.3, double: true, soft: true },
  flower: { size: 1.55, rough: 0.6, glow: 0.35, double: true, soft: true, painted: true },
  leaf: { size: 1.6, rough: 0.55, coat: 0.25, glow: 0.2, double: true },
  stick: { size: 1.3, rough: 0.75, glow: 0.18, double: true },
  vanilla: { size: 1.5, rough: 0.35, coat: 0.6, glow: 0.1 },
  thread: { size: 1.25, rough: 0.5, glow: 0.35 },
  chip: { size: 1.25, rough: 0.8, glow: 0.18, facets: true },
  stone: { size: 1.35, rough: 0.1, coat: 1, glow: 0.42, facets: true },
  crystal: { size: 1.1, rough: 0.12, coat: 1, glow: 0.35, facets: true },
  drop: { size: 1, rough: 0.05, coat: 1, glow: 0.35 },
  pearl: { size: 0.95, rough: 0.18, coat: 1, glow: 0.3 },
};

/** Sitrus bo'lagining ichi: canvas'ga chizilgan tilimlar */
function sliceTexture(color: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const flesh = new THREE.Color(color);
  ctx.fillStyle = `#${flesh.getHexString()}`;
  ctx.fillRect(0, 0, 256, 256);
  ctx.translate(128, 128);
  ctx.fillStyle = "#fff6e0";
  ctx.beginPath();
  ctx.arc(0, 0, 118, 0, 7);
  ctx.fill();
  for (let i = 0; i < 10; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI) / 5);
    const g = ctx.createRadialGradient(0, 0, 10, 0, 0, 108);
    g.addColorStop(0, `#${flesh.clone().lerp(new THREE.Color("#ffffff"), 0.35).getHexString()}`);
    g.addColorStop(1, `#${flesh.getHexString()}`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.moveTo(0, 14);
    ctx.arc(0, 0, 106, Math.PI / 2 - 0.27, Math.PI / 2 + 0.27);
    ctx.closePath();
    ctx.lineJoin = "round";
    ctx.fill();
    ctx.restore();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

/** Nota -> tayyor geometriya + material */
function createIngredient({ shape, color }: Ingredient) {
  const { size = 1, rough = 0.5, coat = 0, glow = 0.2, double, facets, soft, painted } = SURFACES[shape];
  const tint = new THREE.Color(color);
  const make = (map?: THREE.Texture) =>
    new THREE.MeshPhysicalMaterial({
      color: map ? "#ffffff" : tint,
      map: map ?? null,
      roughness: rough,
      clearcoat: coat,
      clearcoatRoughness: 0.08,
      flatShading: !!facets,
      vertexColors: !!painted,
      side: double ? THREE.DoubleSide : THREE.FrontSide,
      sheen: soft ? 1 : 0,
      sheenColor: tint.clone().lerp(new THREE.Color("#ffffff"), 0.5),
      sheenRoughness: 0.4,
      emissive: map ? "#ffffff" : tint,
      emissiveMap: map ?? null,
      emissiveIntensity: glow,
    });
  // silindrning yon tomoni, usti va osti alohida material oladi
  const material: THREE.Material | THREE.Material[] =
    shape === "slice" ? [make(), ...Array(2).fill(make(sliceTexture(color)))] : make();
  return { geometry: SHAPES[shape](), material, size };
}

export type IngredientMesh = ReturnType<typeof createIngredient>;

/**
 * Notalar ombori: har bir nota bir marta yasaladi va atirlar orasida umumiy ishlatiladi.
 * Atir almashganda qaytadan yasalmaydi, shuning uchun sahifa qotmaydi.
 */
export function createPantry() {
  const ready = new Map<IngredientKey, IngredientMesh>();
  return {
    get: (key: IngredientKey): IngredientMesh => {
      let item = ready.get(key);
      if (!item) ready.set(key, (item = createIngredient(INGREDIENTS[key])));
      return item;
    },
    /** Har bir shakldan bittadan: ularning shader'larini oldindan tayyorlash uchun */
    samples: (): IngredientKey[] => {
      const seen = new Set<ShapeName>();
      return (Object.keys(INGREDIENTS) as IngredientKey[]).filter((key) => {
        const { shape } = INGREDIENTS[key];
        return !seen.has(shape) && !!seen.add(shape);
      });
    },
    dispose: () =>
      ready.forEach(({ geometry, material }) => {
        geometry.dispose();
        [material].flat().forEach((m) => {
          (m as THREE.MeshPhysicalMaterial).map?.dispose();
          m.dispose();
        });
      }),
  };
}
export type Pantry = ReturnType<typeof createPantry>;

/** Polda qanday yotadi: yassi narsalar yotqiziladi */
export const isFlat = (shape: ShapeName): boolean =>
  ["petal", "flower", "leaf", "stick", "vanilla", "thread", "pod", "bean"].includes(shape);
