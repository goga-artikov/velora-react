import { Link } from "react-router-dom";

const columns = [
  {
    title: "Shop",
    links: [
      { label: "All perfumes", to: "/products" },
      { label: "Men's", to: "/products?collection=MEN" },
      { label: "Women's", to: "/products?collection=WOMEN" },
      { label: "Niche", to: "/products?collection=NICHE" },
    ],
  },
  {
    title: "Account",
    links: [
      { label: "My orders", to: "/orders" },
      { label: "My page", to: "/member-page" },
    ],
  },
  {
    title: "Client care",
    links: [
      { label: "Free delivery over $100", to: "/products" },
      { label: "$5 delivery under $100", to: "/products" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="bg-ink text-paper">
      <div className="mx-auto max-w-[1440px] px-5 pb-10 pt-16 sm:px-8">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <p className="font-serif text-4xl tracking-[0.28em]">VELORA</p>
            <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-paper/55">
              Premium perfumes from the world's great houses, chosen one by one and delivered to your door.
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
