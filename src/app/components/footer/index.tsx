import { useTranslation } from "react-i18next";
import { Link } from "react-router-dom";

export default function Footer() {
  const { t } = useTranslation();
  const columns = [
    {
      title: t("footer.shop"),
      links: [
        { label: t("footer.allPerfumes"), to: "/products" },
        { label: t("collection.MEN"), to: "/products?collection=MEN" },
        { label: t("collection.WOMEN"), to: "/products?collection=WOMEN" },
        { label: t("collection.NICHE"), to: "/products?collection=NICHE" },
      ],
    },
    {
      title: t("footer.account"),
      links: [
        { label: t("footer.myOrders"), to: "/orders" },
        { label: t("nav.myPage"), to: "/member-page" },
      ],
    },
    {
      title: t("footer.care"),
      links: [
        { label: t("footer.freeOver"), to: "/products" },
        { label: t("footer.under"), to: "/products" },
      ],
    },
  ];

  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-serif text-4xl tracking-[0.28em]">VELORA</p>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-paper/55">
              {t("footer.about")}
            </p>
          </div>
          {columns.map((col) => (
            <div key={col.title}>
              <p className="text-[11px] uppercase tracking-[0.14em] text-paper/45">{col.title}</p>
              <ul className="mt-4 space-y-2.5 text-[13px]">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-paper/80 transition-colors hover:text-paper">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-16 flex flex-col justify-between gap-2 border-t border-paper/10 pt-6 text-[11px] text-paper/40 sm:flex-row">
          <p>© {new Date().getFullYear()} Velora Parfums</p>
          <p>Seoul</p>
        </div>
      </div>
    </footer>
  );
}
