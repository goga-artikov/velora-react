import * as THREE from "three";
import { clamp, step } from "./story";

/**
 * ANOR FLAKONI: tayyor 3D model emas, hammasi kod bilan "tokarlik" usulida yasalgan.
 * turn() profil chizig'ini (radius, balandlik) o'z o'qi atrofida aylantirib shakl hosil qiladi.
 */

type Point = [radius: number, y: number];
type Shape = (radius: number, y: number, angle: number) => Point;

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

/* ---------- Profillar (radius, balandlik) ---------- */

const GLASS: Point[] = [
  [0, -1.03], [0.4, -1.05], [0.66, -1.03], [0.8, -0.92], [0.98, -0.56], [1.07, -0.1],
  [1.01, 0.35], [0.8, 0.69], [0.5, 0.89], [0.34, 0.98], [0.3, 1.06], [0.3, 1.16],
];
const JUICE: Point[] = [
  [0, -0.74], [0.4, -0.76], [0.66, -0.68], [0.85, -0.4], [0.93, -0.08],
  [0.87, 0.3], [0.68, 0.58], [0.4, 0.78], [0.23, 0.9], [0.2, 1],
];
const COLLAR: Point[] = [[0.3, 1.08], [0.36, 1.09], [0.36, 1.12], [0.36, 1.24], [0.35, 1.27], [0.1, 1.28]];
const BUTTON: Point[] = [[0.08, 1.48], [0.19, 1.49], [0.2, 1.52], [0.2, 1.7], [0.18, 1.75], [0, 1.77]];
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

export interface Bottle {
  group: THREE.Group;
  glass: THREE.Mesh;
  cap: THREE.Group;
  pump: THREE.Group;
  nozzle: THREE.Mesh; // tuman shu joydan chiqadi
  juice: Record<"deep" | "light" | "center" | "up" | "level", THREE.IUniform>;
  paintLabel: () => void;
}

export function createBottle(): Bottle {
  const group = new THREE.Group();
  const pump = new THREE.Group();
  const cap = new THREE.Group();
  group.add(pump, cap);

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

  /* Metall: bo'g'iz, purkagich va toj qopqoq */
  const gold = new THREE.MeshPhysicalMaterial({
    color: new THREE.Color("#e6b182"),
    metalness: 1,
    roughness: 0.2,
    clearcoat: 0.5,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide,
  });
  const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color("#3a0a18"), roughness: 0.4 });

  add(pump, turn(COLLAR, 30, 48), gold);
  add(pump, new THREE.CylinderGeometry(0.09, 0.09, 0.3, 24), gold).position.y = 1.4;
  add(pump, turn(BUTTON, 30, 40), gold);
  const nozzle = add(pump, new THREE.CylinderGeometry(0.045, 0.045, 0.03, 20), dark);
  nozzle.rotation.x = Math.PI / 2;
  nozzle.position.set(0, 1.63, 0.2);
  // ichki naycha
  add(
    pump,
    new THREE.CylinderGeometry(0.035, 0.035, 1.9, 12),
    new THREE.MeshPhysicalMaterial({ color: new THREE.Color("#ffe6e0"), roughness: 0.15, transparent: true, opacity: 0.75 }),
  ).position.y = 0.2;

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

  return { group, glass, cap, pump, nozzle, juice, paintLabel };
}

/** Soya: ichida ozgina qizil nur bilan. Flakon va to'kilgan donalar uchun bitta material */
export function createShadowMaterial(): THREE.ShaderMaterial {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    uniforms: { strength: { value: 1 } },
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
      void main() {
        float s = smoothstep(1., .12, length(vUv));
        vec3 color = mix(vec3(.24, .01, .05), vec3(.75, .03, .13), smoothstep(.5, 0., length(vUv - vec2(.22, -.1))));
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
