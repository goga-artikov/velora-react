import { useRef } from "react";
import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import Hills from "../../components/product/Hills";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

/**
 * HERO: scroll hikoyasi (GSAP + ScrollTrigger)
 * Bo'lim ekrandan ~2.6 baravar baland, ichidagi sahna "sticky" bo'lib turadi.
 * Pastga aylantirgan sari: adirlar pastga tushadi, "Velora" kattalashib eriydi,
 * o'rniga "A scent stays longer than a word." so'zma-so'z ko'tariladi.
 */
export default function Hero() {
  const { t, i18n } = useTranslation();
  const sectionRef = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      // Faqat "kamroq harakat" so'ramagan foydalanuvchilar uchun
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ikkinchi sahna yozuvini so'zlarga bo'lamiz (har bir so'z niqob ichida)
        const split = SplitText.create(".hero-quote", { type: "words", mask: "words" });

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.8, // scroll'ga 0.8 soniya "yumshoq" ergashadi
          },
        });

        tl
          // 1-sahna: kirish matni va "scroll" belgisi yo'qoladi
          .to(".hero-intro", { opacity: 0, y: -30, duration: 0.15 }, 0)
          // adirlar har xil tezlikda pastga (chuqurlik hissi)
          .to(".hill-near", { y: 520, duration: 0.6 }, 0)
          .to(".hill-mid", { y: 360, duration: 0.6 }, 0)
          .to(".hill-far", { y: 200, duration: 0.6 }, 0)
          // "Velora" kattalashib, harflari yoyilib eriydi
          .to(".hero-title", { scale: 1.35, letterSpacing: "0.12em", opacity: 0, duration: 0.45 }, 0.05)
          // fon qorong'ilashadi
          .to(".hero-veil", { opacity: 0.9, duration: 0.5 }, 0.15)
          // 2-sahna: so'zlar pastdan birin-ketin ko'tariladi
          .from(split.words, { yPercent: 110, opacity: 0, stagger: 0.04, duration: 0.25 }, 0.42)
          .from(".hero-outro", { opacity: 0, y: 20, duration: 0.2 }, 0.68)
          // oxirida biroz tinch turadi
          .to({}, { duration: 0.1 });

        return () => split.revert();
      });
    },
    { scope: sectionRef, dependencies: [i18n.language], revertOnUpdate: true },
  );

  return (
    <section ref={sectionRef} data-hero className="relative h-[100svh] motion-safe:h-[260vh] bg-moss text-paper">
      <div className="grain sticky top-0 h-[100svh] min-h-[600px] overflow-hidden">
        <Hills className="absolute inset-0 h-full w-full" />
        <div className="hero-veil absolute inset-0 bg-moss opacity-0" aria-hidden="true" />

        {/* 1-sahna */}
        <div className="absolute inset-0 flex flex-col items-center justify-center px-5">
          {/* rise-in (CSS) ichki span'da, GSAP esa h1'ni boshqaradi — bir-biriga xalal bermaydi */}
          <h1 className="hero-title display text-[22vw] will-change-transform sm:text-[17vw] lg:text-[15rem]">
            <span className="rise-in inline-block">Velora</span>
          </h1>
        </div>
        <div className="hero-intro absolute inset-x-0 bottom-10 flex flex-col items-center px-6 text-center">
          <p className="max-w-md text-[12px] leading-relaxed text-paper/75">{t("hero.text")}</p>
          <p className="mt-6 hidden text-[11px] uppercase tracking-[0.2em] text-paper/60 motion-safe:block">
            {t("hero.scroll")}
          </p>
          <span className="mt-2 hidden h-8 w-px animate-pulse bg-paper/50 motion-safe:block" aria-hidden="true" />
          {/* kamroq harakat yoqilgan bo'lsa 2-sahna yo'q — havola shu yerda */}
          <Link to="/products" className="link-quiet mt-5 hidden text-paper motion-reduce:inline-block">
            {t("hero.cta")}
          </Link>
        </div>

        {/* 2-sahna (scroll oxirida) */}
        <div className="absolute inset-0 hidden flex-col items-center justify-center px-6 text-center motion-safe:flex">
          <p key={i18n.language} className="hero-quote display max-w-5xl text-balance text-5xl leading-[1.05] sm:text-7xl lg:text-8xl">
            {t("hero.quote")}
          </p>
          <div className="hero-outro mt-10 flex flex-col items-center">
            <p className="max-w-md text-[13px] leading-relaxed text-paper/75">{t("hero.sub")}</p>
            <Link to="/products" className="link-quiet mt-6 text-paper">
              {t("hero.cta")}
            </Link>
          </div>
        </div>

      </div>
    </section>
  );
}
