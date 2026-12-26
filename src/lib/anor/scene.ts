import * as THREE from "three";
import { createBottle, createRandom, createShadowMaterial, createStudioLight } from "./bottle";
import { createClouds, createMist, createSpill } from "./particles";
import { clamp, FIELDS, LAST, mix, step, Story } from "./story";

/**
 * ANOR SAHNASI: Three.js qismi. React faqat uchta narsani aytadi:
 *   update(story)    — scroll o'zgardi
 *   setVolume(ml)    — 30 / 50 / 100 ml tanlandi
 *   dispose()        — sahifadan chiqildi, xotirani tozala
 */

interface AnorSceneOptions {
  host: HTMLElement; // canvas shu element ichiga qo'yiladi
  dragArea: HTMLElement; // shu yerda surib flakonni aylantirish mumkin
  parts: HTMLElement[]; // "To'rt qism" bo'limidagi yozuvlar
  story: Story;
  still: boolean; // "kamroq harakat" yoqilgan
}

export interface AnorScene {
  update: (story: Story) => void;
  setVolume: (volume: number) => void;
  dispose: () => void;
}

/** Har bir bo'limda flakonning holati. x: yarim ekran ulushi (matn qarama-qarshi tomonda) */
const POSES = [
  { x: 0.44, scale: 1.02, turn: -0.28, lean: 0, tip: 0, cap: 0, open: 0, ground: 1 }, // hero
  { x: -0.44, scale: 1, turn: 1.25, lean: 0.06, tip: 0.04, cap: 1, open: 0, ground: 0 }, // anor donasi
  { x: 0.42, scale: 1.12, turn: 2.9, lean: -0.42, tip: 0.12, cap: 0, open: 0, ground: 0 }, // atirgul
  { x: -0.42, scale: 1.16, turn: 6.15, lean: 0.32, tip: 0.22, cap: 0, open: 0, ground: 0 }, // kahrabo
  { x: 0, scale: 0.78, turn: 6.2, lean: 0, tip: 0.02, cap: 0, open: 1, ground: 0 }, // to'rt qism
  { x: 0.44, scale: 1, turn: 6, lean: 0, tip: 0, cap: 0, open: 0, ground: 1 }, // xarid
];
type Pose = (typeof POSES)[number];

/** Hajmga qarab flakon kattaligi */
const SIZES: Record<number, number> = { 30: 0.84, 50: 1, 100: 1.17 };

const FOV = 28;
const DISTANCE = 11;
const MAX_X = 4.9;

/** Orqa fon: bo'lim ranglari orasidagi chegara scroll bilan yuradi va shisha ichidan ham ko'rinadi */
function createBackdrop() {
  const uniforms = {
    above: { value: new THREE.Color(FIELDS[0]) },
    below: { value: new THREE.Color(FIELDS[1]) },
    edge: { value: 2 },
    glow: { value: new THREE.Vector2(0.5, 0.5) },
    aspect: { value: 1 },
  };
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2, 2),
    new THREE.ShaderMaterial({
      depthTest: false,
      depthWrite: false,
      uniforms,
      vertexShader: "varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1., 1.); }",
      fragmentShader: /* glsl */ `
        varying vec2 vUv;
        uniform vec3 above, below;
        uniform float edge, aspect;
        uniform vec2 glow;
        void main() {
          vec3 color = 1. - vUv.y < edge ? above : below;
          float g = smoothstep(.75, 0., length((vUv - glow) * vec2(aspect, 1.)));
          gl_FragColor = vec4(color + color * g * .22, 1.);
          #include <colorspace_fragment>
        }`,
    }),
  );
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms };
}

/** WebGL yo'q bo'lsa null qaytaradi: sahifa oddiy ranglar va rasm bilan qoladi */
export function createAnorScene({ host, dragArea, parts, story: firstStory, still }: AnorSceneOptions): AnorScene | null {
  const canvas = document.createElement("canvas");
  canvas.className = "block h-full w-full";
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  } catch {
    return null;
  }
  host.appendChild(canvas);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.15;

  /* ---------- Sahna ---------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  scene.environment = createStudioLight(renderer);
  const key = new THREE.DirectionalLight(0xfff1ea, 2);
  key.position.set(-4, 6, 6);
  scene.add(key);

  const random = createRandom(20261);
  const backdrop = createBackdrop();
  const bottle = createBottle();
  const mist = createMist(random);
  const { clouds, seeds, seedMaterial } = createClouds(random);

  const rig = new THREE.Group(); // flakon + soya + poldagi donalar
  const floor = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const shadowMaterial = createShadowMaterial();
  const shadow = new THREE.Mesh(floor, shadowMaterial);
  shadow.scale.set(1.75, 1, 1.15);
  shadow.position.set(0.18, -1.06, 0.05);
  const spill = createSpill(seeds, seedMaterial, floor, shadowMaterial, random);
  rig.add(bottle.group, shadow, spill.mesh, spill.shadow);
  scene.add(backdrop.mesh, rig, mist.points, ...clouds.map((c) => c.mesh));

  /* ---------- Holat ---------- */
  let story = firstStory;
  let volume = 50;
  // "now" qiymatlari scroll'ga yumshoq ergashadi
  const now = { stage: story.stage, q1: story.q[1], q4: story.q[4], size: 1, drag: 0, spin: 0 };
  const view = { width: 0, height: 0, tall: false, unit: 1 }; // unit: ekran balandligi 3D birlikda
  const v = new THREE.Vector3();
  const o = new THREE.Object3D();
  const day = { deep: new THREE.Color("#4a0016"), light: new THREE.Color("#d4143f") };
  const night = { deep: new THREE.Color("#7a2200"), light: new THREE.Color("#ff8a1e") };

  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (!width || !height || (width === view.width && height === view.height)) return;
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    Object.assign(view, { width, height, tall: width / height < 1.1, unit: 2 * (DISTANCE + 0.02) * half });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75)); // telefon qizib ketmasin
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0.75, DISTANCE);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    backdrop.uniforms.aspect.value = width / height;
    mist.uniforms.pixel.value = (height * renderer.getPixelRatio()) / (2 * half);
  };

  /* ---------- Bitta kadr ---------- */
  const draw = (time: number, dt: number) => {
    fit();
    const { tall, unit, height, width } = view;
    if (!height) return;

    // 1) yumshoq ergashish
    const k = still ? 1 : 1 - Math.exp(-dt * 7);
    now.stage += (story.stage - now.stage) * k;
    now.q1 += (story.q[1] - now.q1) * k;
    now.q4 += (story.q[4] - now.q4) * k;
    now.size += ((SIZES[volume] ?? 1) - now.size) * k;
    if (!held) {
      now.spin *= Math.exp(-dt * 2.5);
      now.drag = (now.drag + now.spin * dt) * Math.exp(-dt * 0.5); // asta joyiga qaytadi
    }

    // 2) ikki qo'shni holat orasidagi o'rtacha
    const i = Math.min(LAST - 1, Math.floor(now.stage));
    const f = clamp(now.stage - i);
    const pose = (name: keyof Pose) => mix(POSES[i][name], POSES[i + 1][name], f);
    const half = Math.min((unit * camera.aspect) / 2, MAX_X);
    const vh = story.vh / height;
    const ground = pose("ground");
    const buy = step(4.2, 5, now.stage);
    const open = pose("open") * step(0, 0.55, now.stage > 4 ? 1 : now.q4);
    const lift = pose("cap") * (now.stage > 1 ? 1 : step(0.02, 0.3, now.q1));

    // 3) flakon
    const scale = pose("scale") * (tall ? mix(0.67, 0.74, open) * (1 - 0.09 * buy) : 1) * mix(1, now.size, buy);
    const float = still ? 0 : Math.sin(time * 1.1) * 0.045 * (1 - ground);
    const y = tall
      ? mix(0.5, 0.42, open) - open * 0.5 - (1 - ground) * 0.05
      : -0.55 - open * 0.38 - (1 - ground) * 0.08 + (1 - ground) * (1 - open) * 0.12;
    rig.scale.setScalar(scale);
    rig.position.set(tall ? 0 : pose("x") * half, y + float - buy * (1 - now.size) * 1.05, 0);
    bottle.group.rotation.set(
      pose("tip"),
      pose("turn") + now.drag + (still ? 0 : Math.sin(time * 0.45) * 0.12),
      pose("lean"),
    );
    bottle.cap.position.set(0, 1.14 + lift * 0.62 + open * 1.45, -lift * 1.15);
    bottle.cap.rotation.set(-lift * 0.6, lift * 0.5, 0);
    bottle.pump.position.y = open * 0.72;

    // 4) atir: sathi gorizontal, kechqurun rangi kahrabo tusiga o'tadi
    rig.updateMatrixWorld(true);
    bottle.juice.center.value.copy(bottle.group.localToWorld(v.set(0, 0, 0)));
    bottle.juice.level.value = 0.42 * scale;
    const slosh = still ? 0 : Math.sin(time * 2.1) * 0.03 + clamp(now.spin * 0.05, -0.12, 0.12);
    bottle.juice.up.value.set(slosh, 1, slosh * 0.6).normalize();
    const evening = step(2, 3, now.stage) * (1 - step(3.05, 3.6, now.stage));
    bottle.juice.deep.value.copy(day.deep).lerp(night.deep, evening);
    bottle.juice.light.value.copy(day.light).lerp(night.light, evening);

    // 5) soya va poldagi donalar (faqat hero va xarid bo'limida)
    shadowMaterial.uniforms.strength.value = ground ** 3;
    shadow.visible = spill.mesh.visible = ground > 0.3;
    spill.shadow.visible = ground > 0.97;
    const away = story.stage < 2.5 ? clamp(1 - story.top[1]) : -clamp(story.top[LAST]);
    spill.mesh.position.y = (away * 1.2 * unit) / scale;

    // 6) fon ranglari
    let current = 0;
    for (let j = 1; j <= LAST; j++) if (story.top[j] <= 0) current = j;
    backdrop.uniforms.above.value.set(FIELDS[current]);
    backdrop.uniforms.below.value.set(FIELDS[Math.min(current + 1, LAST)]);
    backdrop.uniforms.edge.value = current < LAST ? story.top[current + 1] * vh : 2;
    v.set(rig.position.x, 0.1, 0).project(camera);
    backdrop.uniforms.glow.value.set(v.x * 0.5 + 0.5, tall ? 0.66 : 0.52);

    // 7) donalar, barglar, kahrabo: har biri o'z bo'limi bilan kirib chiqadi
    clouds.forEach(({ mesh, section, pieces }) => {
      const coming = clamp(story.top[section], 0, 1.4);
      const leaving = clamp(1 - story.top[section + 1], 0, 1.4);
      mesh.visible = coming < 1.3 && leaving < 1.3;
      if (!mesh.visible) return;
      const shift = (leaving - coming) * 1.12 * unit;
      const cx = tall ? 0 : POSES[section].x * half;
      const spread = tall ? 0.62 : 1;
      pieces.forEach((p, j) => {
        const angle = p.angle + (still ? 0 : time * 0.07 * p.speed);
        const z = Math.cos(angle) * p.radius;
        const bob = still ? 0 : Math.sin(time * p.speed + p.phase) * 0.07;
        const tumble = still ? 0 : time * 0.35 * p.speed;
        o.position.set(
          cx + Math.sin(angle) * p.radius * spread,
          (tall ? 0.95 : 0.05) + p.y * spread + shift * (1 + z * 0.12) + bob, // yaqini tezroq: chuqurlik hissi
          z * spread,
        );
        o.rotation.set(p.rx + tumble + now.stage * 2, p.ry + tumble * 0.7, p.phase);
        o.scale.setScalar(p.size * (tall ? 0.72 : 1));
        o.updateMatrix();
        mesh.setMatrixAt(j, o.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
    });

    // 8) birinchi purkash
    const spray = clamp((now.q1 - 0.22) / 0.6);
    mist.uniforms.progress.value = spray;
    mist.points.visible = spray > 0 && spray < 1 && now.stage < 1.9;
    if (mist.points.visible) {
      bottle.nozzle.getWorldPosition(mist.points.position);
      mist.points.position.y += clamp(1 - story.top[2]) * unit;
      mist.points.scale.setScalar(scale);
    }

    // 9) "To'rt qism" yozuvlari o'z qismiga ergashadi (telefonda oddiy ro'yxat)
    if (!tall && now.stage > 3.2 && now.stage < 4.9) {
      const pinTop = story.top[4] > 0 ? story.top[4] : Math.min(0, story.top[LAST] - 1);
      const anchors: [number, THREE.Object3D, number][] = [
        [0.48, bottle.cap, 0.42],
        [0.2, bottle.pump, 1.62],
        [1.0, bottle.glass, 0.38],
        [0.75, bottle.glass, -0.42],
      ];
      anchors.forEach(([radius, part, partY], j) => {
        const label = parts[j];
        if (!label) return;
        part.localToWorld(v.set(0, partY, 0));
        const edge = v.clone();
        edge.x += radius * scale;
        const center = v.project(camera);
        const start = ((edge.project(camera).x - center.x) / 2) * width;
        const labelY = ((1 - center.y) / 2) * height - pinTop * story.vh - 15;
        label.style.setProperty("--from", `${start.toFixed(1)}px`);
        label.style.setProperty("--to", `${Math.max(width * 0.17, start + 60).toFixed(1)}px`);
        label.style.opacity = String(step(0, 1, 1 - story.top[4] * 4) * open);
        label.style.transform = `translateY(${labelY.toFixed(1)}px)`;
      });
    }

    renderer.render(scene, camera);
  };

  /* ---------- Kadrlar aylanasi: faqat ko'rinib turganda ishlaydi ---------- */
  let frame = 0;
  let last = 0;
  let visible = true;
  const loop = (ms: number) => {
    const dt = Math.min(0.05, (ms - last) / 1000);
    last = ms;
    draw(ms / 1000, still ? 1 : dt);
    frame = still || !visible ? 0 : requestAnimationFrame(loop);
  };
  const kick = () => {
    if (!frame && visible) {
      last = performance.now();
      frame = requestAnimationFrame(loop);
    }
  };
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    kick();
  });
  observer.observe(dragArea);

  /* ---------- Surib aylantirish ---------- */
  let held = false;
  let lastX = 0;
  let lastTime = 0;
  const onDown = (e: PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button, label, input")) return;
    held = true;
    lastX = e.clientX;
    lastTime = e.timeStamp;
    now.spin = 0;
  };
  const onMove = (e: PointerEvent) => {
    if (!held) return;
    const dx = (e.clientX - lastX) * 0.008;
    now.drag += dx;
    now.spin = clamp(dx / Math.max(0.008, (e.timeStamp - lastTime) / 1000), -9, 9);
    lastX = e.clientX;
    lastTime = e.timeStamp;
    kick();
  };
  const onUp = () => {
    held = false;
  };
  dragArea.addEventListener("pointerdown", onDown);
  window.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  window.addEventListener("pointercancel", onUp);
  window.addEventListener("resize", kick);

  bottle.paintLabel();
  document.fonts
    .load("300px Belleza", "Anor")
    .then(() => {
      bottle.paintLabel();
      kick();
    })
    .catch(() => undefined);
  kick();

  return {
    update: (next) => {
      story = next;
      kick();
    },
    setVolume: (next) => {
      volume = next;
      kick();
    },
    dispose: () => {
      visible = false;
      cancelAnimationFrame(frame);
      observer.disconnect();
      dragArea.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", kick);
      scene.traverse((item) => {
        const mesh = item as THREE.Mesh;
        if (!mesh.geometry) return;
        mesh.geometry.dispose();
        const material = mesh.material as THREE.MeshBasicMaterial;
        material.map?.dispose();
        material.dispose();
      });
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
