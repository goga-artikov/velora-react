import * as THREE from "three";
import { mix, step } from "./story";

/**
 * Flakon atrofida uchadigan narsalar: anor donalari, atirgul barglari, kahrabo
 * va birinchi purkash tumani. Bir xil shakldan ko'p nusxa chizish uchun InstancedMesh ishlatiladi.
 */

const TURN = Math.PI * 2;

/* ---------- Shakllar ---------- */

function seedGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(1, 3);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const k = y > 0 ? 1 - 0.62 * y * y : 1; // tepasi ingichkalashadi (tomchi shakli)
    const facet = 1 + 0.07 * Math.cos(Math.atan2(p.getZ(i), p.getX(i)) * 5);
    p.setXYZ(i, p.getX(i) * k * facet, y * 1.25, p.getZ(i) * k * facet);
  }
  geometry.computeVertexNormals();
  return geometry;
}

function petalGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.PlaneGeometry(2, 2, 14, 14);
  const p = geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const y = p.getY(i);
    const width = Math.sqrt(Math.max(0, 1 - Math.pow((y - 0.18) / 1.2, 2))) * (0.72 + 0.28 * step(-1, 0.4, y));
    const x = p.getX(i) * width;
    const notch = y > 0.7 ? (-0.16 * Math.max(0, 1 - Math.abs(x) * 4) * (y - 0.7)) / 0.3 : 0;
    // oxirgi son — bargning egilishi
    p.setXYZ(i, x, y + notch, 0.42 * x * x + 0.34 * y * y - 0.12 * Math.sin(x * 4) * Math.max(0, y));
  }
  geometry.computeVertexNormals();
  return geometry;
}

function amberGeometry(): THREE.BufferGeometry {
  const geometry = new THREE.IcosahedronGeometry(1, 1);
  const p = geometry.attributes.position;
  const noise = (a: number, b: number, c: number) => {
    const s = Math.sin(a * 12.9 + b * 78.2 + c * 37.7) * 43758.5;
    return s - Math.floor(s);
  };
  for (let i = 0; i < p.count; i++) {
    const [a, b, c] = [p.getX(i), p.getY(i), p.getZ(i)].map((v) => +v.toFixed(3));
    const k = 0.72 + 0.5 * noise(a, b, c); // notekis tosh
    p.setXYZ(i, a * k, b * k * 0.8, c * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

/* ---------- Bulutlar ---------- */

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
  section: number; // qaysi bo'limda uchadi
  pieces: Piece[];
}

export function createClouds(random: () => number) {
  const seedMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#a80428"),
    roughness: 0.12,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    emissive: new THREE.Color("#6a0014"),
    emissiveIntensity: 0.35,
  });
  const petalMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#f2768b"),
    roughness: 0.55,
    side: THREE.DoubleSide,
    sheen: 1,
    sheenColor: new THREE.Color("#ffc6c6"),
    sheenRoughness: 0.4,
    emissive: new THREE.Color("#7a1030"),
    emissiveIntensity: 0.35,
  });
  const amberMaterial = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#e07a12"),
    roughness: 0.1,
    clearcoat: 1,
    flatShading: true,
    emissive: new THREE.Color("#a83c00"),
    emissiveIntensity: 0.55,
  });

  const cloud = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    count: number,
    section: number,
    size: [number, number],
    radius: [number, number],
  ): Cloud => {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.frustumCulled = false;
    const pieces = Array.from({ length: count }, (_, i) => ({
      angle: i * 2.399 + random() * 0.5, // "oltin burchak": teng tarqaladi
      radius: mix(radius[0], radius[1], Math.sqrt(random())),
      y: mix(-2.7, 2.7, (i + random()) / count),
      size: mix(size[0], size[1], random() * random()),
      phase: random() * TURN,
      speed: 0.6 + random() * 0.8,
      rx: random() * 6,
      ry: random() * 6,
    }));
    return { mesh, section, pieces };
  };

  const seeds = seedGeometry();
  return {
    seeds,
    seedMaterial,
    clouds: [
      cloud(seeds, seedMaterial, 58, 1, [0.09, 0.24], [1.35, 2.5]),
      cloud(petalGeometry(), petalMaterial, 34, 2, [0.15, 0.42], [1.5, 2.6]),
      cloud(amberGeometry(), amberMaterial, 30, 3, [0.09, 0.36], [1.45, 2.5]),
    ],
  };
}

/** Flakon yonida polga to'kilgan donalar va ularning soyasi */
export function createSpill(
  seeds: THREE.BufferGeometry,
  seedMaterial: THREE.Material,
  floor: THREE.BufferGeometry,
  shadowMaterial: THREE.Material,
  random: () => number,
) {
  const angles = [-0.5, -0.2, 0.05, 0.5, 0.75, 1, 1.3, 1.75, 2.1, 2.5, 3.5, 5.3, 5.7];
  const mesh = new THREE.InstancedMesh(seeds, seedMaterial, angles.length);
  const shadow = new THREE.InstancedMesh(floor, shadowMaterial, angles.length);
  mesh.frustumCulled = shadow.frustumCulled = false;

  const o = new THREE.Object3D();
  angles.forEach((a, i) => {
    const r = 1.28 + random() * 0.95;
    const s = 0.085 + random() * 0.075;
    o.position.set(Math.sin(a) * r * 1.15, -1.05 + s * 0.85, Math.cos(a) * r * 0.8);
    o.rotation.set(1.3 + random() * 0.5, random() * 6, random() * 6);
    o.scale.setScalar(s);
    o.updateMatrix();
    mesh.setMatrixAt(i, o.matrix);

    o.rotation.set(0, 0, 0);
    o.position.y = -1.055;
    o.position.x += s * 0.4;
    o.scale.set(s * 1.9, 1, s * 1.4);
    o.updateMatrix();
    shadow.setMatrixAt(i, o.matrix);
  });
  return { mesh, shadow };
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

  const uniforms = { progress: { value: 0 }, pixel: { value: 1 } };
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
        varying float vAlpha;
        void main() {
          float r = length(gl_PointCoord - .5);
          gl_FragColor = vec4(.80, .10, .27, vAlpha * .42 * smoothstep(.5, .1, r));
          #include <colorspace_fragment>
        }`,
    }),
  );
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, uniforms };
}
