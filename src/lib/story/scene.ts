import * as THREE from "three";
import { createAnorBottle } from "./anor-bottle";
import { fieldsOf, Look } from "./perfumes";
import { createPhotoBottle } from "./photo-bottle";
import { Cloud, createClouds, createMist, createSpill } from "./particles";
import { Bottle, createRandom, createShadowMaterial, createStudioLight } from "./parts";
import { clamp, isLight, LAST, mix, step, Story } from "./scroll";
import { createPantry } from "./shapes";

/**
 * HIKOYA SAHNASI: Three.js qismi. React faqat to'rtta narsani aytadi:
 *   show(perfume)    — shu atirni ko'rsat (eskisi chetga chiqib, yangisi kirib keladi)
 *   update(story)    — scroll o'zgardi
 *   setVolume(ml)    — 30 / 50 / 100 ml tanlandi
 *   dispose()        — sahifadan chiqildi, xotirani tozala
 */

interface StorySceneOptions {
  host: HTMLElement; // canvas shu element ichiga qo'yiladi
  dragArea: HTMLElement; // shu yerda surib flakonni aylantirish mumkin
  parts: HTMLElement[]; // "Bir qarashda" bo'limidagi yozuvlar
  story: Story;
  still: boolean; // "kamroq harakat" yoqilgan
}

export interface ScenePerfume {
  look: Look;
  image: string; // flakon rasmi (URL)
  direction: 1 | -1; // 1 = keyingi atir (o'ngdan kiradi), -1 = oldingi
}

export interface StoryScene {
  show: (perfume: ScenePerfume) => Promise<boolean>; // false = rasm 3D ga aylanmadi
  update: (story: Story) => void;
  setVolume: (volume: number) => void;
  dispose: () => void;
}

/** Bitta atirga tegishli hamma narsa: atir almashganda butunlay almashadi */
interface Content {
  bottle: Bottle;
  clouds: Cloud[];
  spill: ReturnType<typeof createSpill> | null;
}

/** Har bir bo'limda flakonning holati. x: yarim ekran ulushi (matn qarama-qarshi tomonda) */
const POSES = [
  { x: 0.44, scale: 1.02, lean: 0, tip: 0, cap: 0, open: 0, ground: 1 }, // hero
  { x: -0.44, scale: 1, lean: 0.06, tip: 0.04, cap: 1, open: 0, ground: 0 }, // birinchi notalar
  { x: 0.42, scale: 1.1, lean: -0.36, tip: 0.12, cap: 0, open: 0, ground: 0 }, // yurak
  { x: -0.42, scale: 1.12, lean: 0.28, tip: 0.2, cap: 0, open: 0, ground: 0 }, // asos
  { x: 0, scale: 0.78, lean: 0, tip: 0.02, cap: 0, open: 1, ground: 0 }, // bir qarashda
  { x: 0.44, scale: 1, lean: 0, tip: 0, cap: 0, open: 0, ground: 1 }, // xarid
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
    above: { value: new THREE.Color() },
    below: { value: new THREE.Color() },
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

/** Geometriya, material va teksturalarni videokarta xotirasidan bo'shatish.
 *  keep(material) true qaytarsa material qoladi (shader'i keyingi atirga kerak bo'ladi) */
function release(root: THREE.Object3D, keep: (material: THREE.Material) => boolean = () => false) {
  root.traverse((item) => {
    const mesh = item as THREE.Mesh;
    if (!mesh.geometry) return;
    mesh.geometry.dispose();
    [mesh.material].flat().forEach((m) => {
      const material = m as THREE.MeshPhysicalMaterial;
      material.map?.dispose();
      material.emissiveMap?.dispose();
      if (!keep(material)) material.dispose();
    });
    if (item instanceof THREE.InstancedMesh) item.dispose();
  });
}

/** WebGL yo'q bo'lsa null qaytaradi: sahifa oddiy ranglar va rasm bilan qoladi */
export function createStoryScene({ host, dragArea, parts, story: firstStory, still }: StorySceneOptions): StoryScene | null {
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

  /* ---------- Hamma atirlar uchun umumiy sahna ---------- */
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 60);
  scene.environment = createStudioLight(renderer);
  const key = new THREE.DirectionalLight(0xfff1ea, 2);
  key.position.set(-4, 6, 6);
  scene.add(key);

  const pantry = createPantry();
  const backdrop = createBackdrop();
  const mist = createMist(createRandom(7));
  const rig = new THREE.Group(); // flakon + soya + poldagi donalar
  const floor = new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2);
  const shadowMaterial = createShadowMaterial();
  const shadow = new THREE.Mesh(floor, shadowMaterial);
  shadow.scale.set(1.75, 1, 1.15);
  shadow.position.set(0.18, -1.06, 0.05);
  rig.add(shadow);
  scene.add(backdrop.mesh, rig, mist.points);

  /* ---------- Holat ---------- */
  let story = firstStory;
  let volume = 50;
  let content: Content | null = null;
  let waiting: Content | null = null; // yuklangan, lekin hali sahnaga chiqmagan
  let request = 0; // tez-tez bosilsa faqat oxirgi so'rov hisobga olinadi
  let loading = false;
  let warm = false;
  let quality = 1; // 1 = to'liq aniqlik, sekin qurilmada kamayadi
  let side = 1;
  let direction = 1;
  const colors = Array.from({ length: LAST + 1 }, () => new THREE.Color());
  const targets = colors.map(() => new THREE.Color());
  // "now" qiymatlari scroll'ga yumshoq ergashadi. shown: 0 = chetda, 1 = sahnada
  const now = { stage: story.stage, q1: story.q[1], q4: story.q[4], size: 1, drag: 0, spin: 0, shown: 0 };
  const view = { width: 0, height: 0, tall: false, unit: 1, ratio: 0 }; // unit: ekran balandligi 3D birlikda
  const v = new THREE.Vector3();
  const o = new THREE.Object3D();

  const fit = () => {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = Math.min(window.devicePixelRatio || 1, 1.5) * quality; // aniqlik: qurilma kuchiga qarab
    if (!width || !height || (width === view.width && height === view.height && ratio === view.ratio)) return;
    const half = Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    Object.assign(view, { width, height, ratio, tall: width / height < 1.1, unit: 2 * (DISTANCE + 0.02) * half });
    renderer.setPixelRatio(ratio);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0.75, DISTANCE);
    camera.lookAt(0, 0, 0);
    camera.updateProjectionMatrix();
    backdrop.uniforms.aspect.value = width / height;
    mist.uniforms.pixel.value = (height * renderer.getPixelRatio()) / (2 * half);
  };

  /* ---------- Atirni almashtirish ---------- */
  // Shader (videokarta dasturi) yasash eng sekin ish. Har bir turdagi materialdan bittasini saqlab
  // qolamiz: Three.js tayyor shader'ni keyingi flakonga qayta ishlatadi.
  const kept = new Map<string, THREE.Material>();
  const keep = (material: THREE.Material): boolean => {
    const m = material as THREE.MeshPhysicalMaterial;
    const kind = [m.type, !!m.map, m.side, m.transparent, m.alphaTest > 0, m.clearcoat > 0, m.transmission > 0].join();
    if (!kept.has(kind)) kept.set(kind, material);
    return kept.get(kind) === material;
  };
  const remove = (old: Content) => {
    rig.remove(old.bottle.group);
    release(old.bottle.group, keep);
    // notalarning shakli va materiali omborda (pantry) qoladi, faqat nusxalarini o'chiramiz
    old.clouds.forEach(({ mesh }) => {
      scene.remove(mesh);
      mesh.dispose();
    });
    if (old.spill) {
      rig.remove(old.spill.mesh, old.spill.shade);
      old.spill.mesh.dispose();
      old.spill.shade.dispose();
    }
  };

  /** Sahnaga chiqishidan oldin shader'larini fonda tayyorlash: ekranda qotish bo'lmasin */
  const prepare = async (next: Content) => {
    const group = new THREE.Group();
    const shown = [next.bottle.group, ...next.clouds.map((c) => c.mesh), ...(next.spill ? [next.spill.mesh, next.spill.shade] : [])];
    group.add(...shown);
    await renderer.compileAsync(group, camera, scene);
    group.remove(...shown);
  };
  /** Qolgan nota shakllari ham bo'sh vaqtda bittadan tayyorlab qo'yiladi */
  const warmUp = async () => {
    await renderer.compileAsync(scene, camera);
    for (const key of pantry.samples()) {
      await new Promise((done) => setTimeout(done, 60));
      if (disposed) return;
      const { geometry, material } = pantry.get(key);
      await renderer.compileAsync(new THREE.InstancedMesh(geometry, material, 1), camera, scene);
    }
  };
  const install = (next: Content) => {
    if (content) remove(content);
    content = next;
    rig.add(next.bottle.group);
    if (next.spill) rig.add(next.spill.mesh, next.spill.shade);
    next.clouds.forEach(({ mesh }) => scene.add(mesh));
    now.drag = now.spin = 0;
    side = direction; // yangisi boshqa tomondan kiradi
  };

  const show = ({ look, image, direction: way }: ScenePerfume): Promise<boolean> => {
    const id = ++request;
    loading = true;
    direction = way;
    side = -way;

    const fields = fieldsOf(look);
    fields.forEach((hex, i) => targets[i].set(hex));
    if (!content && !waiting) colors.forEach((color, i) => color.copy(targets[i]));
    shadowMaterial.uniforms.tint.value.set(fields[0]).multiplyScalar(isLight(fields[0]) ? 0.2 : 0.12);
    mist.uniforms.color.value.set(fields[1]);
    if (isLight(fields[1])) mist.uniforms.color.value.multiplyScalar(0.45);
    else mist.uniforms.color.value.set("#ffffff");
    kick();

    const random = createRandom(20261);
    const bottle =
      look.model === "anor"
        ? Promise.resolve(createAnorBottle())
        : createPhotoBottle(image, look.shape, renderer.capabilities.getMaxAnisotropy());
    return bottle
      .then(async (made) => {
        const next: Content = {
          bottle: made,
          clouds: (look.notes ?? []).flatMap((notes, i) => createClouds(pantry, notes, i + 1, random)),
          spill: look.notes ? createSpill(pantry, look.notes[0][0], floor, shadowMaterial, random) : null,
        };
        await prepare(next);
        if (!warm) {
          warm = true;
          warmUp().catch(() => undefined);
        }
        if (id !== request || disposed) {
          remove(next); // bu orada boshqa atir tanlangan
          return true;
        }
        if (waiting) remove(waiting);
        waiting = next;
        return true;
      })
      .catch((err) => {
        console.log("Error, story scene:", err);
        if (id === request && content) {
          remove(content);
          content = null;
        }
        return false;
      })
      .finally(() => {
        if (id !== request) return;
        loading = false;
        kick();
      });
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
    colors.forEach((color, i) => color.lerp(targets[i], still ? 1 : 1 - Math.exp(-dt * 5)));

    // 2) atir almashishi: eskisi chiqib ketgach yangisi o'rnatiladi
    const goal = loading || waiting ? 0 : 1;
    now.shown += (goal - now.shown) * (still ? 1 : 1 - Math.exp(-dt * (goal ? 6 : 11)));
    if (waiting && (now.shown < 0.03 || !content)) {
      install(waiting);
      waiting = null;
      now.shown = still ? 1 : 0;
    }

    // 3) ikki qo'shni holat orasidagi o'rtacha
    const i = Math.min(LAST - 1, Math.floor(now.stage));
    const f = clamp(now.stage - i);
    const pose = (name: keyof Pose) => mix(POSES[i][name], POSES[i + 1][name], f);
    const half = Math.min((unit * camera.aspect) / 2, MAX_X);
    const vh = story.vh / height;
    const ground = pose("ground");
    const buy = step(4.2, 5, now.stage);
    const open = pose("open") * step(0, 0.55, now.stage > 4 ? 1 : now.q4);
    const lift = pose("cap") * (now.stage > 1 ? 1 : step(0.02, 0.3, now.q1));

    // 4) fon ranglari
    let current = 0;
    for (let j = 1; j <= LAST; j++) if (story.top[j] <= 0) current = j;
    backdrop.uniforms.above.value.copy(colors[current]);
    backdrop.uniforms.below.value.copy(colors[Math.min(current + 1, LAST)]);
    backdrop.uniforms.edge.value = current < LAST ? story.top[current + 1] * vh : 2;

    // 5) flakon
    let scale = pose("scale") * (tall ? mix(0.67, 0.74, open) : 1);
    const float = still ? 0 : Math.sin(time * 1.1) * 0.045 * (1 - ground);
    const away = (1 - now.shown) * side * (tall ? unit * camera.aspect : half * 1.5);
    let y = tall
      ? mix(0.5, 0.42, open) - open * 0.5 - (1 - ground) * 0.05
      : -0.55 - open * 0.38 - (1 - ground) * 0.08 + (1 - ground) * (1 - open) * 0.12;
    if (tall && ground > 0 && content) {
      // telefonda flakon menyu bilan matn orasidagi joyga aniq sig'sin
      const bottom = Math.min(0.57, story.room[now.stage < 2.5 ? 0 : LAST] - 0.035) * vh;
      const space = (bottom - 0.1 * vh) * unit;
      const fitted = Math.min(0.68, space / content.bottle.height / mix(1, SIZES[100], buy));
      scale = mix(scale, fitted, ground);
      y = mix(y, (0.5 - bottom) * unit + 1.05 * fitted, ground);
    }
    scale *= mix(1, now.size, buy);
    rig.scale.setScalar(scale);
    rig.position.set((tall ? 0 : pose("x") * half) + away, y + float - buy * (1 - now.size) * 1.05 * (tall ? 0.6 : 1), 0);
    rig.visible = !!content;

    v.set((tall ? 0 : pose("x") * half), 0.1, 0).project(camera);
    backdrop.uniforms.glow.value.set(v.x * 0.5 + 0.5, tall ? 0.66 : 0.52);

    if (content) {
      const { bottle, clouds, spill } = content;
      bottle.group.rotation.set(
        pose("tip"),
        mix(bottle.turns[i], bottle.turns[i + 1], f) + now.drag + (1 - now.shown) * side * 1.4 + (still ? 0 : Math.sin(time * 0.45) * 0.12),
        pose("lean"),
      );
      bottle.cap?.position.set(0, bottle.capY + lift * 0.62 + open * bottle.openCap, -lift * 1.15);
      bottle.cap?.rotation.set(-lift * 0.6, lift * 0.5, 0);
      if (bottle.pump && bottle.openPump) bottle.pump.position.y = 1.08 + open * bottle.openPump;
      rig.updateMatrixWorld(true);
      const slosh = still ? 0 : Math.sin(time * 2.1) * 0.03 + clamp(now.spin * 0.05, -0.12, 0.12);
      bottle.update?.(scale, slosh, now.stage);

      // 6) soya va poldagi donalar (faqat hero va xarid bo'limida)
      shadowMaterial.uniforms.strength.value = ground ** 3;
      shadow.visible = ground > 0.3;
      if (spill) {
        spill.mesh.visible = ground > 0.3;
        spill.shade.visible = ground > 0.97;
        const gone = story.stage < 2.5 ? clamp(1 - story.top[1]) : -clamp(story.top[LAST]);
        spill.mesh.position.y = (gone * 1.2 * unit) / scale;
      }

      // 7) notalar: har biri o'z bo'limi bilan kirib chiqadi
      clouds.forEach(({ mesh, section, pieces }) => {
        const coming = clamp(story.top[section], 0, 1.4);
        const leaving = clamp(1 - story.top[section + 1], 0, 1.4);
        mesh.visible = coming < 1.3 && leaving < 1.3;
        if (!mesh.visible) return;
        const shift = (leaving - coming) * 1.12 * unit;
        const cx = (tall ? 0 : POSES[section].x * half) + away * 0.4;
        const spread = tall ? 0.62 : 1;
        // matn turgan tomonga kamroq tarqaladi, yozuv ustiga chiqmasin
        const textSide = tall ? 0 : -Math.sign(POSES[section].x);
        const narrow = Math.min(1, (half * 0.5 - 0.4) / 2.6);
        pieces.forEach((p, j) => {
          const angle = p.angle + (still ? 0 : time * 0.07 * p.speed);
          const x = Math.sin(angle) * p.radius;
          const z = Math.cos(angle) * p.radius;
          const bob = still ? 0 : Math.sin(time * p.speed + p.phase) * 0.07;
          const tumble = still ? 0 : time * 0.35 * p.speed;
          o.position.set(
            cx + x * (Math.sign(x) === textSide ? narrow : spread),
            (tall ? 0.95 : 0.05) + p.y * spread + shift * (1 + z * 0.12) + bob, // yaqini tezroq: chuqurlik hissi
            z * spread,
          );
          o.rotation.set(p.rx + tumble + now.stage * 2, p.ry + tumble * 0.7, p.phase);
          o.scale.setScalar(p.size * (tall ? 0.72 : 1) * now.shown);
          o.updateMatrix();
          mesh.setMatrixAt(j, o.matrix);
        });
        mesh.instanceMatrix.needsUpdate = true;
      });

      // 8) birinchi purkash
      const spray = clamp((now.q1 - 0.22) / 0.6);
      mist.uniforms.progress.value = spray;
      mist.points.visible = spray > 0 && spray < 1 && now.stage < 1.9 && now.shown > 0.9;
      if (mist.points.visible) {
        bottle.nozzle.getWorldPosition(mist.points.position);
        mist.points.position.y += clamp(1 - story.top[2]) * unit;
        mist.points.scale.setScalar(scale);
      }

      // 9) "Bir qarashda" yozuvlari o'z joyiga ergashadi (telefonda oddiy ro'yxat)
      if (!tall && now.stage > 3.2 && now.stage < 4.9) {
        const pinTop = story.top[4] > 0 ? story.top[4] : Math.min(0, story.top[LAST] - 1);
        bottle.anchors.forEach(({ part, y: partY, radius }, j) => {
          const label = parts[j];
          if (!label) return;
          part.localToWorld(v.set(0, partY, 0));
          v.x = rig.position.x;
          const edge = v.clone();
          edge.x += radius * scale;
          const center = v.project(camera);
          const start = ((edge.project(camera).x - center.x) / 2) * width;
          const labelY = ((1 - center.y) / 2) * height - pinTop * story.vh - 15;
          label.style.setProperty("--from", `${start.toFixed(1)}px`);
          label.style.setProperty("--to", `${Math.max(width * 0.17, start + 60).toFixed(1)}px`);
          label.style.opacity = String(step(0, 1, 1 - story.top[4] * 4) * open * now.shown);
          label.style.transform = `translateY(${labelY.toFixed(1)}px)`;
        });
      }
    }

    renderer.render(scene, camera);
  };

  /* ---------- Kadrlar aylanasi: faqat ko'rinib turganda ishlaydi ---------- */
  let frame = 0;
  let last = 0;
  let previous = 0;
  let active = 0; // oxirgi harakat vaqti (scroll, surish, atir almashishi)
  let visible = true;
  let disposed = false;

  // Kadrlar sekin chiqsa aniqlikni biroz pasaytiramiz. Foyda bermasa (masalan telefon tejash
  // rejimida 30 kadrga cheklangan bo'lsa) eski holiga qaytarib, boshqa tegmaymiz.
  const pace = { frames: 0, time: 0, before: 0, done: false };
  const watchPace = (gap: number) => {
    if (pace.done || loading || waiting || gap > 250) return;
    pace.frames++;
    pace.time += gap;
    if (pace.frames < 45) return;
    const average = pace.time / pace.frames;
    pace.frames = pace.time = 0;
    if (pace.before && average > pace.before * 0.92) {
      quality /= 0.8;
      pace.done = true;
    } else if (average > 21 && quality > 0.6) {
      pace.before = average;
      quality *= 0.8;
    } else pace.before = 0;
  };

  const loop = (ms: number) => {
    if (previous) watchPace(ms - previous);
    previous = ms;
    // hech narsa bo'lmayotganda sekin suzish uchun 30 kadr yetadi: noutbuk qizimaydi
    const calm = !still && !held && !loading && !waiting && now.shown > 0.99 && ms - active > 1200;
    if (!calm || ms - last > 30) {
      const dt = Math.min(0.05, (ms - last) / 1000);
      last = ms;
      draw(ms / 1000, still ? 1 : dt);
    }
    // "kamroq harakat"da kadr faqat kerak bo'lganda: scroll, hajm yoki atir almashganda
    frame = (still && !waiting) || !visible ? 0 : requestAnimationFrame(loop);
  };
  const kick = () => {
    active = performance.now();
    if (!frame && visible && !disposed) {
      last = active;
      previous = 0;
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
    if ((e.target as HTMLElement).closest("a, button, label, input, [data-scroller]")) return;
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

  return {
    show,
    update: (next) => {
      story = next;
      kick();
    },
    setVolume: (next) => {
      volume = next;
      kick();
    },
    dispose: () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      dragArea.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      window.removeEventListener("resize", kick);
      if (waiting) remove(waiting);
      if (content) remove(content);
      release(scene);
      pantry.dispose();
      kept.forEach((material) => material.dispose());
      scene.environment?.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
