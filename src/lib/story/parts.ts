import * as THREE from "three";
import { clamp } from "./scroll";

/** Hamma flakonlar uchun umumiy qismlar: tokarlik usuli, purkagich, soya, studiya yorug'ligi */

/** Sahna har qanday flakondan shu narsalarni kutadi (Anor modeli ham, rasmdan yasalgani ham) */
export interface Bottle {
  group: THREE.Group;
  height: number; // poldan qopqoq uchigacha
  cap: THREE.Group | null; // ajraladigan qopqoq
  capY: number; // qopqoqning joyi
  pump: THREE.Group | null;
  nozzle: THREE.Object3D; // tuman shu joydan chiqadi
  openCap: number; // "bir qarashda" bo'limida qopqoq qancha ko'tariladi
  openPump: number;
  turns: number[]; // olti bo'limda burilish burchagi
  anchors: { part: THREE.Object3D; y: number; radius: number }[]; // yozuv chiziqlari tegadigan joylar
  /** Har kadrda: suyuqlik sathi kabi narsalar uchun */
  update?: (scale: number, slosh: number, stage: number) => void;
}

export type Point = [radius: number, y: number];
export type Shape = (radius: number, y: number, angle: number) => Point;

/** Profilni aylantirib geometriya yasash. shape — har bir nuqtani surish uchun (qirralar, toj) */
export function turn(
  profile: Point[],
  rows: number,
  segments: number,
  shape?: Shape,
  arc = Math.PI * 2,
  from = 0,
): THREE.BufferGeometry {
  const curve = new THREE.CatmullRomCurve3(
    profile.map(([r, y]) => new THREE.Vector3(r, y, 0)),
    false,
    "centripetal",
  ).getPoints(rows);
  const position: number[] = [];
  const uv: number[] = [];
  const index: number[] = [];
  const width = rows + 1;

  for (let i = 0; i <= segments; i++) {
    const angle = from + (arc * i) / segments;
    for (let j = 0; j <= rows; j++) {
      const [r, y] = shape ? shape(curve[j].x, curve[j].y, angle) : [curve[j].x, curve[j].y];
      position.push(Math.sin(angle) * r, y, Math.cos(angle) * r);
      uv.push(i / segments, j / rows);
      if (i < segments && j < rows) {
        const o = i * width + j;
        index.push(o, o + width, o + 1, o + width, o + width + 1, o + 1);
      }
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(position, 3));
  geometry.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
  geometry.setIndex(index);
  geometry.computeVertexNormals();

  // To'liq aylana bo'lsa, boshi va oxiri tutashgan joyda chok ko'rinmasin
  if (arc > 6.28) {
    const normal = geometry.attributes.normal;
    const a = new THREE.Vector3();
    const b = new THREE.Vector3();
    for (let j = 0; j <= rows; j++) {
      const o = segments * width + j;
      a.fromBufferAttribute(normal, j).add(b.fromBufferAttribute(normal, o)).normalize();
      normal.setXYZ(j, a.x, a.y, a.z);
      normal.setXYZ(o, a.x, a.y, a.z);
    }
  }
  return geometry;
}


export type Metal = "gold" | "silver" | "dark";
const METALS: Record<Metal, string> = { gold: "#e6b182", silver: "#dfe2e6", dark: "#4b4b50" };

export const createMetal = (metal: Metal): THREE.MeshPhysicalMaterial =>
  new THREE.MeshPhysicalMaterial({
    color: new THREE.Color(METALS[metal]),
    metalness: 1,
    roughness: 0.2,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide,
  });

const COLLAR: Point[] = [[0.3, 0], [0.36, 0.01], [0.36, 0.04], [0.36, 0.16], [0.35, 0.19], [0.1, 0.2]];
const BUTTON: Point[] = [[0.08, 0.4], [0.19, 0.41], [0.2, 0.44], [0.2, 0.62], [0.18, 0.67], [0, 0.69]];

/** Purkagich: halqa, tugma va teshikcha. Pastki qirrasi y = 0 da */
export function createPump(metal: THREE.Material, tube: number) {
  const group = new THREE.Group();
  const add = (geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, material);
    group.add(mesh);
    return mesh;
  };
  add(turn(COLLAR, 30, 48), metal);
  add(new THREE.CylinderGeometry(0.09, 0.09, 0.3, 24), metal).position.y = 0.32;
  add(turn(BUTTON, 30, 40), metal);
  const nozzle = add(
    new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20),
    new THREE.MeshStandardMaterial({ color: new THREE.Color("#2a1016"), roughness: 0.4 }),
  );
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.set(0, 0.55, 0.2);
  // ichki naycha
  if (tube > 0)
    add(
      new THREE.CylinderGeometry(0.035, 0.035, tube, 12),
      new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#ffe6e0"), roughness: 0.15, transparent: true, opacity: 0.75 }),
    ).position.y = 0.08 - tube / 2;
  return { group, nozzle };
}

/** Soya: fon rangining to'q tusi, ichida ozgina nur. Flakon va to'kilgan donalar uchun bitta material */
export function createShadowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: 1 }, tint: { value: new THREE.Color("#3d020d") } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2. - 1.;
        vec4 p = vec4(position, 1.);
        #ifdef USE_INSTANCING
          p = instanceMatrix * p;
        #endif
        gl_Position = projectionMatrix * modelViewMatrix * p;
      }`,
    fragmentShader: /* glsl */ `
      varying vec2 vUv;
      uniform float strength;
      uniform vec3 tint;
      void main() {
        float s = smoothstep(1., .12, length(vUv));
        vec3 color = mix(tint, tint * 2.6, smoothstep(.5, 0., length(vUv - vec2(.22, -.1))));
        gl_FragColor = vec4(color, s * s * .72 * strength);
        #include <colorspace_fragment>
      }`,
  });
}

/** Studiya yorug'ligi: shisha va metallda aks etadigan yorug' panellar */
export function createStudioLight(renderer: THREE.WebGLRenderer): THREE.Texture {
  const room = new THREE.Scene();
  const panel = (w: number, h: number, [x, y, z]: number[], [r, g, b]: number[]) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(w, h),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b), side: THREE.DoubleSide }),
    );
    mesh.position.set(x, y, z);
    mesh.lookAt(0, 0, 0);
    room.add(mesh);
  };
  room.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(20, 24, 16),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.5, 0.33, 0.34), side: THREE.BackSide }),
    ),
  );
  panel(5, 12, [-9, 3, 5], [9, 8.4, 8]); // katta yumshoq chiroq (chap)
  panel(1.6, 12, [9, 2, 3], [12, 10, 9]); // ingichka chiroq (o'ng)
  panel(10, 4, [0, 11, 2], [6, 5.6, 5.4]); // tepa
  panel(7, 14, [5, 0, -11], [0.9, 0.3, 0.35]);
  panel(5, 12, [-4, -1, 12], [0.05, 0.02, 0.03]); // qora panel: qirralar aniq chiqadi
  panel(12, 5, [0, -11, 0], [0.7, 0.2, 0.22]);

  const pmrem = new THREE.PMREMGenerator(renderer);
  const texture = pmrem.fromScene(room, 0.025).texture;
  pmrem.dispose();
  room.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose();
      o.material.dispose();
    }
  });
  return texture;
}

/** Takrorlanadigan "tasodifiy" sonlar: sahifa har ochilganda manzara bir xil bo'ladi */
export function createRandom(seed: number): () => number {
  let s = seed;
  return () => clamp((s = (s * 16807) % 2147483647) / 2147483647);
}
