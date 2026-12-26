import * as THREE from "three";
import { IngredientKey, INGREDIENTS } from "./ingredients";
import { createIngredient, isFlat } from "./shapes";
import { mix } from "./scroll";

/**
 * Flakon atrofida uchadigan notalar, poldagi donalar va birinchi purkash tumani.
 * Bir xil shakldan ko'p nusxa chizish uchun InstancedMesh ishlatiladi.
 */

const TURN = Math.PI * 2;

interface Piece {
  angle: number;
  radius: number;
  y: number;
  size: number;
  phase: number;
  speed: number;
  rx: number;
  ry: number;
}

export interface Cloud {
  mesh: THREE.InstancedMesh;
  section: number; // qaysi bo'limda uchadi (1, 2 yoki 3)
  pieces: Piece[];
}

/** Bitta bo'limning notalari: ikkita bo'lsa aralash uchadi */
export function createClouds(notes: IngredientKey[], section: number, random: () => number): Cloud[] {
  const total = 42;
  return notes.map((key, n) => {
    const { geometry, material, size } = createIngredient(INGREDIENTS[key]);
    const count = Math.ceil(total / notes.length);
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    const pieces = Array.from({ length: count }, (_, i) => {
      const order = i * notes.length + n;
      return {
        angle: order * 2.399 + random() * 0.5, // "oltin burchak": teng tarqaladi
        radius: mix(1.5, 2.6, Math.sqrt(random())),
        y: mix(-2.7, 2.7, (order + random()) / total),
        size: mix(0.1, 0.27, random() * random()) * size,
        phase: random() * TURN,
        speed: 0.6 + random() * 0.8,
        rx: random() * 6,
        ry: random() * 6,
      };
    });
    return { mesh, section, pieces };
  });
}

/** Flakon yonida polga to'kilgan nota va uning soyasi */
export function createSpill(key: IngredientKey, floor: THREE.BufferGeometry, shadow: THREE.Material, random: () => number) {
  const { shape } = INGREDIENTS[key];
  const { geometry, material, size } = createIngredient(INGREDIENTS[key]);
  // flakon atrofida: old tomonda siyrak, o'ngda ko'proq [x, z]
  const places = [
    [-1.55, 0.9], [-1.1, 1.35], [0.25, 1.6], [1.1, 1.55], [1.45, 1.05], [1.8, 0.4],
    [2.25, 0.95], [2.15, -0.15], [1.65, -0.6], [-1.95, 0.15], [2.65, 0.4],
  ];
  const mesh = new THREE.InstancedMesh(geometry, material, places.length);
  const shade = new THREE.InstancedMesh(floor, shadow, places.length);
  mesh.frustumCulled = shade.frustumCulled = false;
  const lying = isFlat(shape);
  const upright = shape === "apple" || shape === "pear";

  const o = new THREE.Object3D();
  places.forEach(([x, z], i) => {
    const s = (0.09 + random() * 0.07) * size;
    const lift = shape === "slice" ? 0.12 : lying ? 0.28 : 0.85;
    o.position.set(x + (random() - 0.5) * 0.25, -1.05 + s * lift, z + (random() - 0.5) * 0.25);
    if (shape === "slice") o.rotation.set(random() * 0.12, random() * 6, 0);
    else if (upright) o.rotation.set((random() - 0.5) * 0.5, random() * 6, (random() - 0.5) * 0.5);
    else if (lying) o.rotation.set(-Math.PI / 2 + (random() - 0.5) * 0.4, 0, random() * 6);
    else o.rotation.set(1.3 + random() * 0.5, random() * 6, random() * 6);
    o.scale.setScalar(s);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);

    o.rotation.set(0, 0, 0);
    o.position.y = -1.055;
    o.position.x += s * 0.3;
    o.scale.set(s * 1.7, 1, s * 1.3);
    o.updateMatrix();
    shade.setMatrixAt(i, o.matrix);
  });
  return { mesh, shade };
}

/** Birinchi purkash: 900 ta zarra. progress (0..1) ni scroll boshqaradi */
export function createMist(random: () => number) {
  const count = 900;
  const direction = new Float32Array(count * 3);
  const extra = new Float32Array(count * 3); // tezlik, kechikish, o'lcham
  for (let i = 0; i < count; i++) {
    const a = random() * TURN;
    const spread = Math.sqrt(random()) * 0.34;
    direction.set([1, Math.sin(a) * spread + 0.05, Math.cos(a) * spread + 0.15], i * 3);
    extra.set([1.2 + random() * 2.6, random() * 0.55, random()], i * 3);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.BufferAttribute(direction, 3));
  geometry.setAttribute("extra", new THREE.BufferAttribute(extra, 3));

  const uniforms = { progress: { value: 0 }, pixel: { value: 1 }, color: { value: new THREE.Color() } };
  const points = new THREE.Points(
    geometry,
    new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms,
      vertexShader: /* glsl */ `
        attribute vec3 extra;
        uniform float progress, pixel;
        varying float vAlpha;
        void main() {
          float t = clamp(progress * 1.55 - extra.y, 0., 1.);
          vec3 p = position * extra.x * (1. - exp(-3.2 * t));
          p.y -= t * t * .5 * extra.z;
          vAlpha = smoothstep(0., .04, t) * (1. - smoothstep(.45, 1., t));
          vec4 view = modelViewMatrix * vec4(p, 1.);
          gl_Position = projectionMatrix * view;
          gl_PointSize = pixel * (.032 + .075 * extra.z * t) / -view.z;
        }`,
      fragmentShader: /* glsl */ `
        uniform vec3 color;
        varying float vAlpha;
        void main() {
          float r = length(gl_PointCoord - .5);
          gl_FragColor = vec4(color, vAlpha * .42 * smoothstep(.5, .1, r));
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, uniforms };
}
