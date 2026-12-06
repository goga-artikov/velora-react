import { Link } from "react-router-dom";
import { seedImage } from "../../../lib/format";

export default function GiftBanner() {
  return (
    <section className="grid bg-ink text-paper md:grid-cols-2">
      <div className="flex flex-col justify-between px-6 py-14 sm:px-10 lg:px-14 lg:py-20">
        <div className="flex justify-between text-[11px] uppercase tracking-[0.12em] text-paper/60">
          <p>Velora<br />Parfums</p>
          <p className="text-right">Every order<br />over $100</p>
        </div>
        <div className="mt-16">
          <h2 className="display text-6xl sm:text-7xl lg:text-8xl">The gift<br />of scent.</h2>
          <p className="mt-6 max-w-sm text-[13px] leading-relaxed text-paper/65">
            Delivery is free on every order over $100. Orders under $100 are delivered for $5.
            Choose a perfume for someone you love, or for yourself.
          </p>
          <Link to="/products" className="btn-line mt-8 border-paper text-paper hover:bg-paper hover:text-ink">
            Shop gifts
          </Link>
        </div>
      </div>
      <div className="grain relative min-h-[420px] overflow-hidden bg-[radial-gradient(80%_70%_at_50%_60%,#3a3a3a_0%,#161616_70%)]">
        <img
          src={seedImage("oud-wood")}
          alt=""
          loading="lazy"
          className="absolute bottom-[10%] left-[16%] h-[64%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]"
        />
        <img
          src={seedImage("baccarat-rouge-540")}
          alt=""
          loading="lazy"
          className="absolute bottom-[10%] right-[14%] h-[50%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.6)]"
        />
      </div>
    </section>
  );
}
