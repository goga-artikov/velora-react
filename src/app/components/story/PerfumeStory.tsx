import { CSSProperties, FormEvent, ReactNode, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import PerfumePicker from "./PerfumePicker";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { collectionLabel, formatPrice, imageUrl, PerfumeGroup } from "../../../lib/format";
import { fieldsOf, lookOf } from "../../../lib/story/perfumes";
import { IngredientKey } from "../../../lib/story/ingredients";
import { clamp, formatClock, isLight, LAST, measureStory, mix, readStory, smooth } from "../../../lib/story/scroll";
import type { StoryScene } from "../../../lib/story/scene";

// Hid bosqichlari: atir sepilgandan beri o'tgan daqiqalar (boshi, oxiri)
const STAGES = [
  { key: "top", from: 0, to: 30, height: "h-[240vh]", right: true },
  { key: "heart", from: 30, to: 240, height: "h-[200vh]", right: false },
  { key: "base", from: 240, to: 480, height: "h-[200vh]", right: true },
];

interface SceneProps {
  field: string; // fon rangi; matn rangi shundan kelib chiqadi
  height: string;
  pin?: string;
  children: ReactNode;
}

/** Bitta bo'lim: baland section ichida ekranga yopishib turadigan (sticky) matn */
function Scene({ field, height, pin = "items-center tall:items-end", children }: SceneProps) {
  const light = isLight(field);
  return (
    <section
      data-story
      data-text={light ? "ink" : "paper"} // Navbar ham shundan rang oladi
      style={
        {
          "--field": field,
          color: light ? `color-mix(in oklab, ${field} 22%, black)` : `color-mix(in oklab, ${field} 8%, white)`,
        } as CSSProperties
      }
      className={`relative z-[1] bg-(--field) transition-colors duration-500 gl:bg-transparent ${height}`}
    >
      <div className={`sticky top-0 flex h-[100svh] px-5 pb-10 pt-20 sm:px-8 lg:px-[5vw] ${pin}`}>{children}</div>
    </section>
  );
}

/** Uzun nomlar kichikroq yoziladi: "Libre" ulkan, "Wood Sage & Sea Salt" ixcham */
const titleSize = (name: string): string => {
  if (name.length <= 6) return "text-[clamp(84px,25vw,180px)] land:text-[clamp(96px,15vw,220px)] leading-[0.85]";
  if (name.length <= 10) return "text-[clamp(56px,16.5vw,130px)] land:text-[clamp(64px,8.8vw,150px)] leading-[0.9]";
  if (name.length <= 18) return "text-[clamp(42px,12vw,96px)] land:text-[clamp(50px,6.2vw,104px)] leading-[0.95]";
  return "text-[clamp(36px,10vw,80px)] land:text-[clamp(44px,5vw,84px)] leading-[0.98]";
};

/** Tanlangan hajm bo'lmasa: do'konda bor birinchi hajm */
const pickSize = (sizes: Product[], volume?: number): Product =>
  sizes.find((item) => item.productVolume === volume) ?? sizes.find((item) => item.productLeftCount > 0) ?? sizes[0];

interface PerfumeStoryProps {
  perfumes: PerfumeGroup[]; // bittadan ko'p bo'lsa atir tanlash qatori chiqadi
  startVolume?: number;
  onAdd: (item: CartItem) => void;
}

/**
 * ATIR HIKOYASI (Three.js): bosh sahifada hamma atirlar, mahsulot sahifasida bittasi.
 * Tartib hammasida bir xil: flakon, birinchi notalar, yurak, asos, bir qarashda, xarid.
 * 3D qismi lib/story/ ichida va alohida yuklanadi, shuning uchun matn darrov ko'rinadi.
 */
export default function PerfumeStory({ perfumes, startVolume, onAdd }: PerfumeStoryProps) {
  const { t, i18n } = useTranslation();
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<StoryScene | null>(null);
  const clockRefs = useRef<(HTMLOutputElement | null)[]>([]);
  const directionRef = useRef<1 | -1>(1);
  const measureRef = useRef<() => void>(() => undefined);
  const [is3D, setIs3D] = useState<boolean>(false); // 3D tayyor bo'ldimi
  const [index, setIndex] = useState<number>(0);
  const [volume, setVolume] = useState<number>(startVolume ?? 50);
  const [flat, setFlat] = useState<boolean>(false); // rasm 3D ga aylanmasa oddiy rasm ko'rinadi
  const [added, setAdded] = useState<string>(""); // "savatga qo'shildi" xabari

  const perfume = perfumes[Math.min(index, perfumes.length - 1)];
  const { product, sizes } = perfume;
  const next = perfumes[(index + 1) % perfumes.length];
  const chosen = pickSize(sizes, volume);
  const soldOut = chosen.productLeftCount <= 0;
  const look = useMemo(() => lookOf(product), [product]);
  const fields = useMemo(() => fieldsOf(look), [look]);

  /* ---------- 3D sahna va scroll (bir marta) ---------- */
  useEffect(() => {
    const root = rootRef.current!;
    const sections = [...root.querySelectorAll<HTMLElement>("[data-story]")];
    const parts = [...root.querySelectorAll<HTMLElement>("[data-part]")];
    let closed = false;

    let layout = measureStory(root, sections);
    let frame = 0;
    const faded: number[] = [];

    const update = () => {
      frame = 0;
      const story = readStory(layout);
      STAGES.forEach(({ from, to }, i) => {
        const clock = clockRefs.current[i];
        const time = formatClock(mix(from, to, story.q[i + 1]));
        if (clock && clock.textContent !== time) clock.textContent = time;
      });
      // matn menyuga yetmasdan eriydi
      if (sceneRef.current)
        sections.forEach((section, i) => {
          const below = i < LAST ? story.top[i + 1] : (layout.bottom - window.scrollY) / story.vh;
          const opacity = smooth(clamp((below - 0.45) / 0.4));
          if (faded[i] === opacity) return; // o'zgarmagan bo'lsa brauzerni bezovta qilmaymiz
          faded[i] = opacity;
          (section.firstElementChild as HTMLElement).style.opacity = String(opacity);
        });
      sceneRef.current?.update(story);
    };
    // bir kadrda ko'pi bilan bir marta hisoblaymiz
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const measure = () => {
      layout = measureStory(root, sections);
      onScroll();
    };
    measureRef.current = measure;

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    const observer = new ResizeObserver(measure);
    observer.observe(root);
    document.fonts.ready.then(() => !closed && measure());

    import("../../../lib/story/scene")
      .then(({ createStoryScene }) => {
        if (closed) return;
        sceneRef.current = createStoryScene({
          host: stageRef.current!,
          dragArea: root,
          parts,
          story: readStory(layout),
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        setIs3D(!!sceneRef.current);
        onScroll();
      })
      .catch((err) => console.log("Error, PerfumeStory:", err));

    return () => {
      closed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  /* ---------- Atir almashsa sahnaga aytamiz ---------- */
  useEffect(() => {
    let current = true;
    setFlat(false);
    sceneRef.current
      ?.show({ look, image: imageUrl(product.productImages[0]), direction: directionRef.current })
      .then((done) => current && setFlat(!done));
    measureRef.current(); // yangi nom uzunroq bo'lsa matn joyi o'zgaradi
    window.dispatchEvent(new Event("scroll")); // menyu yozuvi yangi fon rangiga moslashsin
    return () => {
      current = false;
    };
  }, [look, product, is3D]);

  useEffect(() => {
    sceneRef.current?.setVolume(chosen.productVolume);
  }, [chosen.productVolume, is3D]);

  /** HANDLERS **/

  const chooseHandler = (target: number) => {
    const count = perfumes.length;
    const to = (target + count) % count;
    if (to === index) return;
    directionRef.current = target > index ? 1 : -1;
    setIndex(to);
    setAdded("");
  };

  const nextHandler = () => {
    chooseHandler(index + 1);
    const top = rootRef.current!.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top, behavior: "instant" });
  };

  const showSizesHandler = () => document.getElementById("story-sizes")?.scrollIntoView({ block: "start" });

  const addHandler = (e: FormEvent) => {
    e.preventDefault();
    if (soldOut) return;
    onAdd({
      _id: chosen._id,
      quantity: 1,
      name: chosen.productName,
      price: chosen.productPrice,
      image: chosen.productImages[0],
      brand: chosen.productBrand,
      volume: chosen.productVolume,
    });
    setAdded(t("story.added", { name: chosen.productName, ml: chosen.productVolume }));
  };

  /** MATNLAR **/

  const names = (keys: IngredientKey[]): string => keys.map((key) => t(`notes.${key}`)).join(t("story.and"));
  const capital = (value: string): string => value.charAt(0).toLocaleUpperCase(i18n.language) + value.slice(1);
  const intro = look.notes
    ? capital(t("story.intro", { top: names(look.notes[0]), base: names(look.notes[2]) }))
    : product.productDesc;
  const glance = [
    { label: t("detail.house"), value: product.productBrand },
    { label: t("detail.collection"), value: collectionLabel(product.productCollection) },
    { label: t("detail.size"), value: `${sizes.map((item) => item.productVolume).join(" / ")} ml` },
    {
      label: t("detail.price"),
      value:
        sizes.length > 1
          ? t("story.from", { price: formatPrice(Math.min(...sizes.map((item) => item.productPrice))) })
          : formatPrice(product.productPrice),
    },
  ];

  const button =
    "inline-flex min-h-[52px] items-center justify-center rounded-full bg-current px-7 text-[15px] font-medium transition-opacity hover:opacity-85 disabled:opacity-45";
  const onButton = "text-(--field)"; // tugma ichidagi yozuv fon rangida
  const copy = "relative grid w-full gap-4 tall:max-w-xl land:w-[min(41vw,480px)] land:gap-5";
  const title = "font-story text-[clamp(34px,4.4vw,56px)] leading-[1.05] text-balance break-keep";
  const text = "max-w-[42ch] text-[16px] leading-relaxed text-pretty lg:text-[18px]";

  return (
    <div ref={rootRef} data-hero data-gl={is3D} className="relative touch-pan-y select-none">
      {/* 3D sahna: butun hikoya davomida ekranda turadi */}
      <div className="absolute inset-0 hidden gl:block" aria-hidden="true">
        <div ref={stageRef} className="sticky top-0 h-[100lvh]" />
      </div>

      {/* 0. Flakon */}
      <Scene field={fields[0]} height="h-[135vh]">
        {/* 3D yuklanguncha (yoki WebGL yo'q bo'lsa) oddiy rasm */}
        <img
          src={imageUrl(product.productImages[0])}
          alt=""
          className={`absolute object-contain ${flat ? "" : "gl:hidden"} tall:inset-x-0 tall:top-[10%] tall:mx-auto tall:h-[40%] land:right-[12vw] land:top-[18%] land:h-[66%]`}
        />
        <div data-copy className={`${copy} land:!w-[min(47vw,680px)]`}>
          <div>
            <p className="mb-2 text-[15px] lg:text-[17px]">{product.productBrand}</p>
            <h1 className={`-ml-[0.03em] font-story text-balance break-keep ${titleSize(product.productName)}`}>
              {product.productName}
            </h1>
          </div>
          {intro && <p className={`${text} !max-w-[38ch] tall:line-clamp-3`}>{intro}</p>}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={showSizesHandler} className={button}>
              <span className={onButton}>{t("story.choose")}</span>
            </button>
            <Link to="/products" className="py-3 text-[15px] underline underline-offset-[6px]">
              {t("hero.cta")}
            </Link>
          </div>
          {perfumes.length > 1 && <PerfumePicker perfumes={perfumes} index={index} onChoose={chooseHandler} />}
        </div>
      </Scene>

      {/* 1-3. Hid vaqt o'tishi bilan qanday o'zgaradi */}
      {STAGES.map((stage, i) => (
        <Scene key={stage.key} field={fields[i + 1]} height={stage.height}>
          <div className={`${copy} ${stage.right ? "land:ml-auto" : ""}`}>
            <p className="flex items-baseline gap-3.5">
              <output
                ref={(el) => {
                  clockRefs.current[i] = el;
                }}
                className="min-w-[1.72em] font-story text-[clamp(64px,9vw,128px)] leading-[0.9]"
              >
                {formatClock(stage.from)}
              </output>
              <span className="max-w-[12ch] text-[14px] leading-tight">{t("story.since")}</span>
            </p>
            <h2 className={title}>{look.notes ? capital(names(look.notes[i])) : t(`story.${stage.key}Title`)}</h2>
            <p className={text}>{t(`story.${stage.key}Text`)}</p>
          </div>
        </Scene>
      ))}

      {/* 4. Bir qarashda: brend, kolleksiya, hajmlar, narx */}
      <Scene
        field={fields[4]}
        height="h-[230vh]"
        pin="flex-col items-start gap-5 land:pt-24 short:pt-16 tall:justify-end tall:pb-8"
      >
        <h2 className={`${title} land:max-w-[9em] short:max-w-none short:!text-[22px]`}>{t("story.glance")}</h2>
        <dl className="grid w-full gap-x-5 gap-y-3 tall:grid-cols-2 land:max-w-sm land:gl:contents">
          {glance.map(({ label, value }, i) => (
            <div key={label} data-part className={`story-part ${i % 2 ? "story-part-left" : ""}`}>
              <dt className="text-[14px] leading-snug lg:text-[15px]">{label}</dt>
              <dd className="font-story text-[clamp(21px,2vw,27px)] leading-tight">{value}</dd>
            </div>
          ))}
        </dl>
      </Scene>

      {/* 5. Xarid: har bir hajm bazada alohida mahsulot */}
      <div id="story-sizes">
        <Scene field={fields[LAST]} height="h-[100lvh]">
          <form data-copy onSubmit={addHandler} className={copy}>
            <h2 className={title}>{t("story.buyTitle")}</h2>
            <fieldset className="grid grid-cols-3 gap-2.5">
              <legend className="sr-only">{t("story.choose")}</legend>
              {sizes.map((item) => {
                const active = item._id === chosen._id;
                return (
                  <label
                    key={item._id}
                    className={`relative rounded-t rounded-b-[22px] border-2 border-current p-3.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 ${active ? "bg-current" : ""}`}
                  >
                    <input
                      type="radio"
                      name="story-volume"
                      value={item.productVolume}
                      checked={active}
                      onChange={() => setVolume(item.productVolume)}
                      className="absolute inset-0 opacity-0"
                    />
                    <span className={`grid gap-0.5 ${active ? onButton : ""}`}>
                      <span className="font-story text-[clamp(24px,2.8vw,36px)] leading-none">{item.productVolume} ml</span>
                      <span className="text-[14px]">
                        {item.productLeftCount > 0 ? formatPrice(item.productPrice) : t("detail.soldOut")}
                      </span>
                    </span>
                  </label>
                );
              })}
            </fieldset>
            <button type="submit" disabled={soldOut} className={`${button} w-full`}>
              <span className={onButton}>
                {soldOut ? t("detail.soldOut") : t("detail.addToBag", { price: formatPrice(chosen.productPrice) })}
              </span>
            </button>
            <p role="status" className="min-h-6 text-[14px]">
              {added}
            </p>
            {perfumes.length > 1 && (
              <button
                type="button"
                onClick={nextHandler}
                className="flex items-center gap-4 justify-self-start text-left"
              >
                <img
                  src={imageUrl(next.product.productImages[0])}
                  alt=""
                  loading="lazy"
                  className="h-16 w-12 shrink-0 object-contain"
                />
                <span>
                  <span className="block text-[14px]">{t("story.next")}</span>
                  <span className="block font-story text-[22px] leading-tight underline decoration-1 underline-offset-4">
                    {next.product.productName}
                  </span>
                </span>
              </button>
            )}
          </form>
        </Scene>
      </div>
    </div>
  );
}
