import { useEffect, useRef } from "react";
import { useTranslation } from "react-i18next";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { imageUrl, PerfumeGroup } from "../../../lib/format";

interface PerfumePickerProps {
  perfumes: PerfumeGroup[];
  index: number;
  onChoose: (index: number) => void;
}

/** Atir tanlash qatori: hamma flakonlar, yonga suriladi. Bosilsa butun hikoya shu atirga o'tadi */
export default function PerfumePicker({ perfumes, index, onChoose }: PerfumePickerProps) {
  const { t } = useTranslation();
  const listRef = useRef<HTMLUListElement>(null);

  // Tanlangan flakon qatorning o'rtasida ko'rinib tursin
  useEffect(() => {
    const list = listRef.current;
    const item = list?.children[index] as HTMLElement | undefined;
    if (list && item) list.scrollTo({ left: item.offsetLeft - (list.clientWidth - item.clientWidth) / 2, behavior: "smooth" });
  }, [index]);

  const arrow = "grid h-11 w-9 shrink-0 place-items-center opacity-75 transition-opacity hover:opacity-100";

  return (
    <nav aria-label={t("story.all")} className="flex min-w-0 items-center gap-1 pt-1">
      <button type="button" aria-label={t("products.prev")} onClick={() => onChoose(index - 1)} className={`${arrow} -ml-2.5`}>
        <ChevronLeft size={22} strokeWidth={1.5} />
      </button>
      <ul
        ref={listRef}
        data-scroller
        className="relative flex min-w-0 touch-auto gap-1.5 overflow-x-auto overscroll-x-contain p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {perfumes.map(({ product }, i) => (
          <li key={product._id} className="shrink-0">
            <button
              type="button"
              aria-current={i === index}
              aria-label={`${product.productBrand} ${product.productName}`}
              title={`${product.productBrand} ${product.productName}`}
              onClick={() => onChoose(i)}
              className={`block h-16 w-[52px] rounded-lg p-1.5 transition-[background-color,box-shadow] ${
                i === index ? "bg-white/35 ring-2 ring-current" : "bg-white/12 hover:bg-white/30"
              }`}
            >
              <img src={imageUrl(product.productImages[0])} alt="" loading="lazy" decoding="async" draggable={false} className="h-full w-full object-contain" />
            </button>
          </li>
        ))}
      </ul>
      <button type="button" aria-label={t("products.next")} onClick={() => onChoose(index + 1)} className={arrow}>
        <ChevronRight size={22} strokeWidth={1.5} />
      </button>
    </nav>
  );
}
