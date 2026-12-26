import * as THREE from "three";
import { Bottle, createMetal, createPump, Point, Shape, turn } from "./parts";
import { step } from "./scroll";

/**
 * ANOR FLAKONI: tayyor 3D model emas, hammasi kod bilan "tokarlik" usulida yasalgan.
 * turn() profil chizig'ini (radius, balandlik) o'z o'qi atrofida aylantirib shakl hosil qiladi.
 * Do'kondagi boshqa atirlar flakoni rasmidan yasaladi: photo-bottle.ts
 */

/* ---------- Profillar (radius, balandlik) ---------- */

const GLASS: Point[] = [
  [0, -1.03], [0.4, -1.05], [0.66, -1.03], [0.8, -0.92], [0.98, -0.56], [1.07, -0.1],
  [1.01, 0.35], [0.8, 0.69], [0.5, 0.89], [0.34, 0.98], [0.3, 1.06], [0.3, 1.16],
];
const JUICE: Point[] = [
  [0, -0.74], [0.4, -0.76], [0.66, -0.68], [0.85, -0.4], [0.93, -0.08],
  [0.87, 0.3], [0.68, 0.58], [0.4, 0.78], [0.23, 0.9], [0.2, 1],
];
/** Bo'g'iz balandligi */
const NECK = 1.08;
const CROWN: Point[] = [
  [0.37, 0], [0.42, 0.02], [0.46, 0.14], [0.47, 0.3], [0.42, 0.5], [0.36, 0.66], [0.35, 0.76], [0.4, 0.92],
  [0.5, 1.12], [0.515, 1.16], [0.48, 1.12], [0.35, 0.92], [0.28, 0.8], [0.14, 0.74], [0, 0.73],
];

/** Shishadagi 24 ta tik qirra */
const flute: Shape = (r, y, angle) => {
  const strength = 0.075 * step(-1, -0.6, y) * (1 - step(0.45, 0.92, y));
  return [r * (1 - strength * (1 - Math.abs(Math.cos(angle * 12)))), y];
};

/** Qopqoqning 6 uchli anor toji */
const crown: Shape = (r, y, angle) => {
  const k = Math.max(0, (y - 0.74) / 0.42);
  const tip = Math.pow(Math.abs(Math.cos(angle * 3)), 1.4);
  return [r * (1 + k * k * (tip * 0.42 - 0.06)), y + k * (tip * 0.36 - 0.2)];
};

/* ---------- Atir suyuqligi ----------
 * level dan balandi chizilmaydi (discard), shuning uchun flakon qiyshaysa ham
 * suyuqlik yuzasi gorizontal qoladi. */
const juiceVertex = /* glsl */ `
  varying vec3 vWorld, vNormalW, vView;
  void main() {
    vec4 p = modelMatrix * vec4(position, 1.);
    vWorld = p.xyz;
    vNormalW = normalize(mat3(modelMatrix) * normal);
    vView = normalize(cameraPosition - p.xyz);
    gl_Position = projectionMatrix * viewMatrix * p;
  }`;
const juiceFragment = /* glsl */ `
  varying vec3 vWorld, vNormalW, vView;
  uniform vec3 deep, light, center, up;
  uniform float level;
  void main() {
    float h = dot(vWorld - center, up);
    if (h > level) discard;
    vec3 n = normalize(vNormalW);
    float facing = abs(dot(n, normalize(vView)));
    float glow = pow(max(0., dot(n, normalize(vec3(.55, -.5, .55)))), 2.5);
    vec3 color = mix(light, deep, smoothstep(.15, .95, facing) * .85);
    color = mix(color, light * 1.25, glow * .75);
    color += light * .25 * smoothstep(-.1, 0., h - level);
    if (!gl_FrontFacing) color = mix(light, vec3(1., .75, .7), .35); // suyuqlik yuzasi
    gl_FragColor = vec4(color, 1.);
    #include <colorspace_fragment>
  }`;

/** Flakonning olti bo'limdagi burilishi */
const TURNS = [-0.28, 1.25, 2.9, 6.15, 6.2, 6];

export function createAnorBottle(): Bottle {
  const group = new THREE.Group();
  const cap = new THREE.Group();

  const add = (parent: THREE.Group, geometry: THREE.BufferGeometry, material: THREE.Material): THREE.Mesh => {
    const mesh = new THREE.Mesh(geometry, material);
    parent.add(mesh);
    return mesh;
  };

  /* Shisha: orqasidagi hamma narsani sindirib ko'rsatadi (transmission) */
  const glass = add(
    group,
    turn(GLASS, 72, 288, flute),
    new THREE.MeshPhysicalMaterial({
      color: 0xffffff,
      roughness: 0.03,
      transmission: 1,
      thickness: 0.55,
      ior: 1.46,
      attenuationColor: new THREE.Color("#ffc9c2"),
      attenuationDistance: 3.5,
    }),
  );

  /* Atir */
  const juice = {
    deep: { value: new THREE.Color("#4a0016") },
    light: { value: new THREE.Color("#d4143f") },
    center: { value: new THREE.Vector3() },
    up: { value: new THREE.Vector3(0, 1, 0) },
    level: { value: 0.42 },
  };
  add(
    group,
    turn(JUICE, 40, 72),
    new THREE.ShaderMaterial({
      side: THREE.DoubleSide,
      uniforms: juice,
      vertexShader: juiceVertex,
      fragmentShader: juiceFragment,
    }),
  );

  /* Metall: purkagich va toj qopqoq */
  const gold = createMetal("gold");
  const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color("#3a0a18"), roughness: 0.4 });
  const { group: pump, nozzle } = createPump(gold, 1.9);
  pump.position.y = NECK;
  group.add(pump, cap);

  add(cap, turn(CROWN, 90, 144, crown), gold);
  add(cap, turn([[0.36, 0.02], [0.36, 0.6], [0, 0.62]], 10, 40), dark);

  /* Shishadagi yozuv: canvas'ga yozib, tekstura qilib yopishtiramiz */
  const canvas = document.createElement("canvas");
  canvas.width = 1024;
  canvas.height = 640;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  const paintLabel = () => {
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1024, 640);
    ctx.fillStyle = "#ffe9df";
    ctx.textAlign = "center";
    ctx.font = "300px Belleza, Optima, sans-serif";
    ctx.fillText("Anor", 512, 330);
    ctx.font = "84px Belleza, Optima, sans-serif";
    ctx.fillText("Velora", 512, 470);
    texture.needsUpdate = true;
  };
  const label = add(
    group,
    turn([[1.0, -0.5], [1.085, -0.1], [1.075, 0.14], [1.04, 0.3]], 24, 48, (r, y) => [r + 0.012, y], 1.24, -0.62),
    new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthWrite: false }),
  );
  label.renderOrder = 3;

  paintLabel();
  document.fonts.load("300px Belleza", "Anor").then(paintLabel).catch(() => undefined);

  const day = { deep: new THREE.Color("#4a0016"), light: new THREE.Color("#d4143f") };
  const night = { deep: new THREE.Color("#7a2200"), light: new THREE.Color("#ff8a1e") };

  return {
    group,
    height: 3.5,
    cap,
    capY: 1.14,
    pump,
    nozzle,
    openCap: 1.45,
    openPump: 0.72,
    turns: TURNS,
    anchors: [
      { part: cap, y: 0.42, radius: 0.48 },
      { part: pump, y: 0.54, radius: 0.2 },
      { part: glass, y: 0.38, radius: 1 },
      { part: glass, y: -0.42, radius: 0.75 },
    ],
    update: (scale, slosh, stage) => {
      // sathi gorizontal, kechqurun rangi kahrabo tusiga o'tadi
      group.getWorldPosition(juice.center.value);
      juice.level.value = 0.42 * scale;
      juice.up.value.set(slosh, 1, slosh * 0.6).normalize();
      const evening = step(2, 3, stage) * (1 - step(3.05, 3.6, stage));
      juice.deep.value.copy(day.deep).lerp(night.deep, evening);
      juice.light.value.copy(day.light).lerp(night.light, evening);
    },
  };
}
