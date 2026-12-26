import * as THREE from "three";
import { BottleShape } from "./perfumes";
import { Bottle, createMetal, createPump } from "./parts";
import { clamp } from "./scroll";

/**
 * RASMDAN 3D FLAKON
 *
 * Do'kondagi atirning oddiy rasmi (shaffof PNG) hajmli shaklga aylanadi:
 *   1. Rasmning har bir qatorida flakon qayerdan boshlanib qayerda tugashini topamiz
 *   2. Har qatorni "kesim" deb olamiz: dumaloq yoki yassi (perfumes.ts dagi depth, square)
 *   3. Kesimlarni ustma-ust qo'yib tana yasaymiz va ustiga o'sha rasmni yopishtiramiz
 * Qopqoq chizig'i ma'lum bo'lsa (cap), u alohida bo'lak bo'ladi va ochiladi.
 */

const ROWS = 200; // rasm nechta qatorga bo'linadi
const SIDES = 30; // yarim aylanadagi bo'laklar
const HEIGHT = 3.35; // sahnadagi balandligi
const MAX_WIDTH = 2.55;
export const FLOOR = -1.05;

interface Row {
  left: number; // rasm eniga nisbatan 0..1
  right: number;
  slope: number; // shu yerda qanchalik kengayyapti (yorug'lik to'g'ri tushishi uchun)
}

const loadImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.crossOrigin = "anonymous"; // WebGL uchun backend CORS ruxsati kerak (app.ts da cors() uploads'dan oldin)
    // decode(): rasm alohida oqimda ochiladi, sahifa qotmaydi
    image.onload = () => image.decode().then(() => resolve(image), () => resolve(image));
    image.onerror = () => reject(new Error(`Rasm yuklanmadi: ${url}`));
    // oddiy <img> yuklab qo'ygan (CORS'siz) nusxa keshdan olinmasin
    image.src = `${url}${url.includes("?") ? "&" : "?"}for=3d`;
  });

/** Rasmni canvas'ga chizib, kerak bo'lsa tiniq qopqoqni o'chirib qo'yamiz */
function toCanvas(image: HTMLImageElement, erase: BottleShape["erase"]): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  const scale = Math.min(1, 1200 / image.naturalHeight);
  canvas.width = Math.round(image.naturalWidth * scale);
  canvas.height = Math.round(image.naturalHeight * scale);
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
  erase?.forEach(([x0, y0, x1, y1]) => {
    const [w, h] = [canvas.width / 100, canvas.height / 100];
    ctx.clearRect(x0 * w, y0 * h, (x1 - x0) * w, (y1 - y0) * h);
  });
  return canvas;
}

/** 1-qadam: har qatorda flakonning chap va o'ng chegarasi */
function readRows(canvas: HTMLCanvasElement) {
  const { width: w, height: h } = canvas;
  const { data } = canvas.getContext("2d", { willReadFrequently: true })!.getImageData(0, 0, w, h);
  const corner = [data[0], data[1], data[2]];
  const opaque = [0, w - 1, (h - 1) * w, h * w - 1].every((i) => data[i * 4 + 3] > 250);
  // fon shaffof bo'lsa alpha'ga, bir xil rangli bo'lsa burchak rangidan farqiga qaraymiz
  const solid = (x: number, y: number): boolean => {
    const i = (y * w + x) * 4;
    if (!opaque) return data[i + 3] > 128;
    return Math.abs(data[i] - corner[0]) + Math.abs(data[i + 1] - corner[1]) + Math.abs(data[i + 2] - corner[2]) > 36;
  };

  const spans: ([number, number] | null)[] = [];
  for (let y = 0; y < h; y++) {
    let left = 0;
    let right = w - 1;
    while (left < w && !solid(left, y)) left++;
    while (right > left && !solid(right, y)) right--;
    spans.push(right - left > 2 ? [left, right] : null);
  }
  const top = spans.findIndex(Boolean);
  const bottom = h - 1 - [...spans].reverse().findIndex(Boolean);
  const known = spans.map((span, y) => span ?? spans[clamp(y, top, bottom)] ?? [0, w - 1]);

  const rows: Row[] = [];
  const median = (values: number[]) => values.sort((a, b) => a - b)[values.length >> 1];
  for (let j = 0; j <= ROWS; j++) {
    const y = Math.round(top + ((bottom - top) * j) / ROWS);
    const near = [-2, -1, 0, 1, 2].map((d) => known[clamp(y + d, top, bottom)]);
    const inset = 1.2; // chetdagi oqish pikseldan ichkariroq
    rows.push({ left: (median(near.map((s) => s[0])) + inset) / w, right: (median(near.map((s) => s[1])) + 1 - inset) / w, slope: 0 });
  }
  return { rows, top: top / h, bottom: (bottom + 1) / h, opaque };
}

/** Bir qatorning o'rtacha rangi: qopqoq ochilganda ko'rinadigan kesim uchun */
function rowColor(canvas: HTMLCanvasElement, v: number, row: Row): THREE.Color {
  const ctx = canvas.getContext("2d", { willReadFrequently: true })!;
  const x = Math.round(row.left * canvas.width);
  const y = clamp(Math.round(v * canvas.height), 0, canvas.height - 1);
  const { data } = ctx.getImageData(x, y, Math.max(1, Math.round((row.right - row.left) * canvas.width)), 1);
  const sum = [0, 0, 0, 0.001];
  for (let i = 0; i < data.length; i += 4)
    if (data[i + 3] > 128) [0, 1, 2, 3].forEach((c) => (sum[c] += c === 3 ? 1 : data[i + c]));
  return new THREE.Color().setRGB(sum[0] / sum[3] / 255, sum[1] / sum[3] / 255, sum[2] / sum[3] / 255, THREE.SRGBColorSpace);
}

interface Slice {
  rows: Row[]; // tepadan pastga
  from: number; // birinchi qatorning umumiy ro'yxatdagi raqami
  depth: number;
  square: number;
}

export async function createPhotoBottle(url: string, shape: BottleShape, anisotropy: number): Promise<Bottle> {
  const canvas = toCanvas(await loadImage(url), shape.erase);
  const { rows, top, bottom, opaque } = readRows(canvas);
  rows.forEach((row, j) => {
    const a = rows[Math.max(0, j - 2)];
    const b = rows[Math.min(ROWS, j + 2)];
    row.slope = (b.right - b.left - (a.right - a.left)) / 2;
  });

  /* rasm o'lchami -> sahna o'lchami */
  const pixelHeight = (bottom - top) * canvas.height;
  const pixelWidth = (Math.max(...rows.map((r) => r.right)) - Math.min(...rows.map((r) => r.left))) * canvas.width;
  const unit = Math.min(HEIGHT / pixelHeight, MAX_WIDTH / pixelWidth);
  const height = pixelHeight * unit;
  const imageWidth = canvas.width * unit;
  const base = rows[Math.round(ROWS * 0.9)];
  const axis = (base.left + base.right) / 2; // flakonning o'rta chizig'i
  const yOf = (j: number) => FLOOR + height * (1 - j / ROWS);
  const vOf = (j: number) => 1 - (top + ((bottom - top) * j) / ROWS);
  const xOf = (u: number) => (u - axis) * imageWidth;

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = anisotropy;
  // rasmning o'z yorug'ligi saqlanadi (emissive), ustiga ozgina studiya aksi tushadi
  const skin = new THREE.MeshPhysicalMaterial({
    map: texture,
    color: "#2c2c2c",
    emissive: "#ffffff",
    emissiveMap: texture,
    emissiveIntensity: 0.86,
    roughness: 0.75,
    specularIntensity: 0.3,
    clearcoat: 0.3,
    clearcoatRoughness: 0.12,
    alphaTest: opaque ? 0 : 0.5,
    toneMapped: false,
  });

  /** 2 va 3-qadam: kesimlardan yopiq tana */
  const build = ({ rows: part, from, depth, square }: Slice, originY: number): THREE.Mesh[] => {
    const position: number[] = [];
    const normal: number[] = [];
    const uv: number[] = [];
    const index: number[] = [];
    const k = 2 / square;
    const curve = (v: number, power: number) => Math.sign(v) * Math.pow(Math.abs(v), power);

    // old tomoni (0..PI) va orqa tomoni (PI..2PI) alohida: rasm orqada ham to'g'ri o'qilsin
    [0, 1].forEach((back) => {
      const start = position.length / 3;
      part.forEach((row, i) => {
        const half = (row.right - row.left) / 2;
        const middle = (row.right + row.left) / 2;
        const slope = clamp((row.slope * imageWidth * ROWS) / 4 / height, -2.5, 2.5);
        for (let s = 0; s <= SIDES; s++) {
          const angle = Math.PI * (back + s / SIDES);
          const [c, n] = [Math.cos(angle), Math.sin(angle)];
          const u = middle + half * curve(c, k);
          position.push(xOf(u), yOf(from + i) - originY, half * imageWidth * depth * curve(n, k));
          uv.push(back && !shape.oneSided ? 2 * middle - u : u, vOf(from + i));
          const v = new THREE.Vector3(curve(c, 2 - k), slope, curve(n, 2 - k) / depth).normalize();
          normal.push(v.x, v.y, v.z);
          if (i < part.length - 1 && s < SIDES) {
            const o = start + i * (SIDES + 1) + s;
            const d = o + SIDES + 1;
            index.push(o, o + 1, d, o + 1, d + 1, d);
          }
        }
      });
    });
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
    geometry.setAttribute("normal", new THREE.Float32BufferAttribute(normal, 3));
    geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geometry.setIndex(index);

    /* tepa va past qopqoqchalari: kesilgan joy ochiq qolmasin */
    const lid = (i: number, up: boolean): THREE.Mesh => {
      const row = part[i];
      const half = (row.right - row.left) / 2;
      const outline = new THREE.Shape(
        Array.from({ length: 64 }, (_, s) => {
          const a = (s / 64) * Math.PI * 2;
          return new THREE.Vector2(
            xOf((row.right + row.left) / 2 + half * curve(Math.cos(a), k)),
            half * imageWidth * depth * curve(Math.sin(a), k),
          );
        }),
      );
      const color = rowColor(canvas, 1 - vOf(from + i), row).multiplyScalar(up ? 0.85 : 0.5);
      const mesh = new THREE.Mesh(
        new THREE.ShapeGeometry(outline).rotateX(-Math.PI / 2),
        new THREE.MeshStandardMaterial({ color, roughness: 0.4, side: THREE.DoubleSide }),
      );
      mesh.position.y = yOf(from + i) - originY;
      return mesh;
    };
    return [new THREE.Mesh(geometry, skin), lid(0, true), lid(part.length - 1, false)];
  };

  const group = new THREE.Group();
  const cut = Math.round((shape.cap / 100) * ROWS);
  const body = new THREE.Group();
  body.add(...build({ rows: rows.slice(cut), from: cut, depth: shape.depth, square: shape.square }, 0));
  group.add(body);

  let cap: THREE.Group | null = null;
  let pump: THREE.Group | null = null;
  let nozzle: THREE.Object3D = new THREE.Object3D();
  const capY = yOf(cut);
  if (cut > 0) {
    cap = new THREE.Group();
    cap.add(
      ...build(
        { rows: rows.slice(0, cut + 1), from: 0, depth: shape.capDepth ?? shape.depth, square: shape.capSquare ?? shape.square },
        capY,
      ),
    );
    /* qopqoq ostida purkagich: bo'g'izga sig'adigan o'lchamda */
    const neck = rows[cut];
    const half = ((neck.right - neck.left) / 2) * imageWidth;
    const made = createPump(createMetal(shape.metal ?? "gold"), 0);
    const thin = Math.min(1, shape.depth, shape.capDepth ?? shape.depth); // yassi qopqoqdan chiqib turmasin
    const size = Math.min((half * 0.8 * thin) / 0.36, ((height - (capY - FLOOR)) * 0.86) / 0.69, 1.15);
    made.group.scale.setScalar(size);
    made.group.position.set(xOf((neck.left + neck.right) / 2), capY, 0);
    pump = made.group;
    nozzle = made.nozzle;
    group.add(cap, pump);
  } else {
    const [x, y] = shape.nozzle ?? [axis * 100, 2];
    nozzle.position.set(xOf(x / 100), FLOOR + height * (1 - (y / 100 - top) / (bottom - top)), 0.1);
    group.add(nozzle);
  }

  /* yozuv chiziqlari tegadigan to'rtta nuqta */
  const anchor = (part: THREE.Object3D, j: number, originY = 0) => ({
    part,
    y: yOf(j) - originY,
    radius: ((rows[j].right - rows[j].left) / 2) * imageWidth,
  });
  const at = (f: number) => Math.round(cut + (ROWS - cut) * f);

  return {
    group,
    height,
    cap,
    capY,
    pump,
    nozzle,
    openCap: Math.max(0.75, (height - (capY - FLOOR)) * 0.35 + 0.55),
    openPump: 0,
    turns: [-0.34, 0.52, -0.5, 0.42, -0.2, -0.3],
    anchors: [
      cap ? anchor(cap, Math.round(cut * 0.5), capY) : anchor(body, at(0.12)),
      anchor(body, at(0.24)),
      anchor(body, at(0.5)),
      anchor(body, at(0.76)),
    ],
  };
}
