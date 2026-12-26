import { FormEvent, ReactNode, useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveAnorSizes } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { ProductVolume } from "../../../lib/enums/product.enum";
import { formatPrice } from "../../../lib/format";
import { clamp, FIELDS, formatClock, LAST, mix, readStory, smooth } from "../../../lib/anor/story";
import type { AnorScene } from "../../../lib/anor/scene";

/** REDUX SELECTOR */
const anorSizesRetriever = createSelector(retrieveAnorSizes, (anorSizes) => ({ anorSizes }));

const VOLUMES: number[] = [ProductVolume.ML_30, ProductVolume.ML_50, ProductVolume.ML_100];

// Hid bosqichlari: atir sepilgandan beri o'tgan daqiqalar (boshi, oxiri)
const NOTES = [
  { key: "top", from: 0, to: 30, height: "h-[240vh]", right: true },
  { key: "heart", from: 30, to: 240, height: "h-[200vh]", right: false },
  { key: "base", from: 240, to: 600, height: "h-[200vh]", right: true },
];
const PARTS = ["cap", "pump", "glass", "juice"];

interface SceneProps {
  index: number; // nechanchi bo'lim (rangi FIELDS dan olinadi)
  text: "ink" | "paper"; // matn rangi; Navbar ham shundan rang oladi
  height: string;
  pin?: string;
  children: ReactNode;
}

/** Bitta bo'lim: baland section ichida ekranga yopishib turadigan (sticky) matn */
function Scene({ index, text, height, pin = "items-center tall:items-end", children }: SceneProps) {
  return (
    <section
      data-anor
      data-text={text}
      style={{ "--field": FIELDS[index] } as React.CSSProperties}
      className={`relative z-[1] bg-(--field) gl:bg-transparent ${height} ${text === "ink" ? "text-anor-ink" : "text-anor-pale"}`}
    >
      <div className={`sticky top-0 flex h-[100svh] px-5 pb-10 pt-20 sm:px-8 lg:px-[5vw] ${pin}`}>
        {children}
      </div>
    </section>
  );
}

interface AnorStoryProps {
  onAdd: (item: CartItem) => void;
}

/**
 * ANOR: bosh sahifadagi 3D hikoya (Three.js)
 * Scroll qilgan sari flakon ochiladi, purkaydi, qismlarga ajraladi va oxirida savatga qo'shiladi.
 * 3D qismi lib/anor/ ichida va alohida yuklanadi, shuning uchun matn darrov ko'rinadi.
 */
export default function AnorStory({ onAdd }: AnorStoryProps) {
  const { t } = useTranslation();
  const { anorSizes } = useSelector(anorSizesRetriever);
  const rootRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<AnorScene | null>(null);
  const clockRefs = useRef<(HTMLOutputElement | null)[]>([]);
  const [is3D, setIs3D] = useState<boolean>(false); // 3D tayyor bo'ldimi
  const [volume, setVolume] = useState<number>(ProductVolume.ML_50);
  const [added, setAdded] = useState<number>(0); // savatga oxirgi qo'shilgan hajm

  // Scroll -> matn, soat va 3D sahna
  useEffect(() => {
    const root = rootRef.current!;
    const sections = [...root.querySelectorAll<HTMLElement>("[data-anor]")];
    const parts = [...root.querySelectorAll<HTMLElement>("[data-part]")];
    let closed = false;

    const onScroll = () => {
      const story = readStory(sections);
      NOTES.forEach(({ from, to }, i) => {
        const clock = clockRefs.current[i];
        if (clock) clock.textContent = formatClock(mix(from, to, story.q[i + 1]));
      });
      // matn menyuga yetmasdan eriydi
      if (sceneRef.current)
        sections.forEach((section, i) => {
          const next = i < LAST ? story.top[i + 1] : root.getBoundingClientRect().bottom / story.vh;
          const pin = section.firstElementChild as HTMLElement;
          pin.style.opacity = String(smooth(clamp((next - 0.45) / 0.4)));
        });
      sceneRef.current?.update(story);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);

    import("../../../lib/anor/scene")
      .then(({ createAnorScene }) => {
        if (closed) return;
        sceneRef.current = createAnorScene({
          host: stageRef.current!,
          dragArea: root,
          parts,
          story: readStory(sections),
          still: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
        });
        setIs3D(!!sceneRef.current);
        onScroll();
      })
      .catch((err) => console.log("Error, AnorStory:", err));

    return () => {
      closed = true;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, []);

  // Hajm tanlansa flakon kattalashadi yoki kichrayadi
  useEffect(() => {
    sceneRef.current?.setVolume(volume);
  }, [volume, is3D]);

  /** HANDLERS **/

  const productOf = (ml: number): Product | undefined => anorSizes.find((item) => item.productVolume === ml);
  const chosen = productOf(volume);
  const soldOut = !chosen || chosen.productLeftCount <= 0;

  const showSizesHandler = () => document.getElementById("anor-sizes")?.scrollIntoView({ block: "start" });

  const addHandler = (e: FormEvent) => {
    e.preventDefault();
    if (!chosen || soldOut) return;
    onAdd({
      _id: chosen._id,
      quantity: 1,
      name: chosen.productName,
      price: chosen.productPrice,
      image: chosen.productImages[0],
      brand: chosen.productBrand,
      volume: chosen.productVolume,
    });
    setAdded(volume);
  };

  const button =
    "inline-flex min-h-[52px] items-center justify-center rounded-full bg-anor-ink px-7 text-[15px] font-medium text-anor-pale transition-colors hover:bg-anor-garnet disabled:opacity-45 disabled:hover:bg-anor-ink";
  const copy = "relative grid w-full gap-4 tall:max-w-xl land:w-[min(41vw,480px)] land:gap-5";
  const title = "font-anor text-[clamp(34px,4.4vw,56px)] leading-[1.05] text-balance break-keep";
  const text = "max-w-[42ch] text-[16px] leading-relaxed text-pretty lg:text-[18px]";

  return (
    <div ref={rootRef} data-hero data-gl={is3D} className="relative touch-pan-y select-none">
      {/* 3D sahna: butun hikoya davomida ekranda turadi */}
      <div className="absolute inset-0 hidden gl:block" aria-hidden="true">
        <div ref={stageRef} className="sticky top-0 h-[100lvh]" />
      </div>

      {/* 0. Hero */}
      <Scene index={0} text="ink" height="h-[135vh]">
        <AnorStill className="absolute gl:hidden tall:inset-x-0 tall:top-[11%] tall:mx-auto tall:h-[42%] land:right-[9vw] land:top-[16%] land:h-[68%]" />
        <div className={copy}>
          <h1 className="-ml-[0.04em] font-anor text-[clamp(88px,27vw,190px)] leading-[0.82] land:text-[clamp(96px,17vw,232px)]">
            Anor
          </h1>
          <p className={`${text} !max-w-[34ch]`}>{t("anor.hero")}</p>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <button type="button" onClick={showSizesHandler} className={button}>
              {t("anor.choose")}
            </button>
            <Link to="/products" className="py-3 text-[15px] underline underline-offset-[6px]">
              {t("hero.cta")}
            </Link>
          </div>
        </div>
      </Scene>

      {/* 1-3. Hid vaqt o'tishi bilan qanday o'zgaradi */}
      {NOTES.map((note, i) => (
        <Scene key={note.key} index={i + 1} text={i === 0 ? "ink" : "paper"} height={note.height}>
          <div className={`${copy} ${note.right ? "land:ml-auto" : ""}`}>
            <p className="flex items-baseline gap-3.5">
              <output
                ref={(el) => {
                  clockRefs.current[i] = el;
                }}
                className="min-w-[1.72em] font-anor text-[clamp(64px,9vw,128px)] leading-[0.9]"
              >
                {formatClock(note.from)}
              </output>
              <span className="max-w-[12ch] text-[14px] leading-tight">{t("anor.since")}</span>
            </p>
            <h2 className={title}>{t(`anor.${note.key}Title`)}</h2>
            <p className={text}>{t(`anor.${note.key}Text`)}</p>
          </div>
        </Scene>
      ))}

      {/* 4. Flakon to'rt qismga ajraladi */}
      <Scene index={4} text="ink" height="h-[230vh]" pin="flex-col items-start gap-5 land:pt-24 short:pt-16 tall:justify-end tall:pb-8">
        <h2 className={`${title} land:max-w-[9em] short:max-w-none short:!text-[22px]`}>{t("anor.partsTitle")}</h2>
        <dl className="grid w-full gap-x-5 gap-y-3 tall:grid-cols-2 land:max-w-sm land:gl:contents">
          {PARTS.map((part, i) => (
            <div key={part} data-part className={`anor-part ${i % 2 ? "anor-part-left" : ""}`}>
              <dt className="font-anor text-[clamp(21px,2vw,27px)] leading-tight">{t(`anor.${part}`)}</dt>
              <dd className="mt-0.5 text-[14px] leading-snug lg:text-[15px]">{t(`anor.${part}Text`)}</dd>
            </div>
          ))}
        </dl>
      </Scene>

      {/* 5. Xarid: har bir hajm bazada alohida mahsulot */}
      <div id="anor-sizes">
        <Scene index={LAST} text="ink" height="h-[100lvh]">
          <form onSubmit={addHandler} className={copy}>
            <h2 className={title}>{t("anor.buyTitle")}</h2>
            <fieldset className="grid grid-cols-3 gap-2.5">
              <legend className="sr-only">{t("anor.choose")}</legend>
              {VOLUMES.map((ml) => {
                const product = productOf(ml);
                const empty = !!product && product.productLeftCount <= 0;
                return (
                  <label
                    key={ml}
                    className="relative grid content-start gap-0.5 rounded-t rounded-b-[22px] border-2 border-anor-ink p-3.5 has-checked:bg-anor-ink has-checked:text-anor-pale has-focus-visible:outline-2 has-focus-visible:outline-offset-3"
                  >
                    <input
                      type="radio"
                      name="anor-volume"
                      value={ml}
                      checked={volume === ml}
                      onChange={() => setVolume(ml)}
                      className="absolute inset-0 opacity-0"
                    />
                    <span className="font-anor text-[clamp(24px,2.8vw,36px)] leading-none">{ml} ml</span>
                    {product && (
                      <span className="text-[14px]">{empty ? t("detail.soldOut") : formatPrice(product.productPrice)}</span>
                    )}
                  </label>
                );
              })}
            </fieldset>
            {anorSizes.length > 0 ? (
              <button type="submit" disabled={soldOut} className={`${button} w-full`}>
                {soldOut || !chosen
                  ? t("detail.soldOut")
                  : t("detail.addToBag", { price: formatPrice(chosen.productPrice) })}
              </button>
            ) : (
              <Link to="/products" className={`${button} w-full`}>
                {t("hero.cta")}
              </Link>
            )}
            <p role="status" className="min-h-6 text-[14px]">
              {added > 0 && t("anor.added", { ml: added })}
            </p>
          </form>
        </Scene>
      </div>
    </div>
  );
}

/** 3D yuklanguncha (yoki WebGL yo'q bo'lsa) ko'rinadigan oddiy rasm */
function AnorStill({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 220 360" aria-hidden="true">
      <path d="M78 118 68 40l22 24 20-34 20 34 22-24-10 78z" fill="#d79a63" />
      <path d="M84 118h52v22c50 14 76 54 76 104 0 46-26 84-58 96H66c-32-12-58-50-58-96 0-50 26-90 76-104z" fill="#ffd9d3" />
      <path d="M34 214h152c12 50-6 96-40 108H74c-34-12-52-58-40-108z" fill="#b8123c" />
    </svg>
  );
}
