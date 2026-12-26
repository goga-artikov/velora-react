import { useTranslation } from "react-i18next";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useHistory, useLocation } from "react-router-dom";
import { Menu, Search, ShoppingBag, User, X } from "lucide-react";
import Basket from "./Basket";
import LanguageSwitcher from "./LanguageSwitcher";
import { CartItem } from "../../../lib/types/search";
import { useGlobals } from "../hooks/useGlobals";
import { serverApi } from "../../../lib/config";

interface NavbarProps {
  transparent: boolean; // bosh sahifada hero ustida shaffof
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
  handleLogoutRequest: () => void;
}

export default function Navbar(props: NavbarProps) {
  const {
    transparent,
    cartItems,
    onAdd,
    onRemove,
    onDelete,
    onDeleteAll,
    setSignupOpen,
    setLoginOpen,
    handleLogoutRequest,
  } = props;
  const { authMember } = useGlobals();
  const { t } = useTranslation();
  const history = useHistory();
  const location = useLocation();
  const [scrolled, setScrolled] = useState<boolean>(false);
  const [heroText, setHeroText] = useState<string>("paper"); // hero bo'limining matn rangi
  const [basketOpen, setBasketOpen] = useState<boolean>(false);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [accountOpen, setAccountOpen] = useState<boolean>(false);
  const accountRef = useRef<HTMLDivElement>(null);

  // Hero'dan pastga tushganda menyu qog'oz rangiga o'tadi
  useEffect(() => {
    // Hero (scroll hikoyasi) tugaguncha menyu shaffof qoladi
    let frame = 0;
    const update = () => {
      frame = 0;
      const hero = document.querySelector("[data-hero]");
      setScrolled(hero ? hero.getBoundingClientRect().bottom <= 64 : window.scrollY > 40);
      // menyu ostida turgan bo'lim: och fonda to'q, to'q fonda och yozuv
      const under = [...(hero?.querySelectorAll<HTMLElement>("[data-text]") ?? [])]
        .filter((section) => section.getBoundingClientRect().top <= 32)
        .pop();
      setHeroText(under?.dataset.text ?? "paper");
    };
    // scroll tez-tez keladi: bir kadrda bir marta tekshirish yetarli
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
    };
  }, [transparent, location.pathname]);

  // Akkaunt menyusidan tashqariga bosilsa yopiladi
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (accountRef.current && !accountRef.current.contains(e.target as Node))
        setAccountOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  const overHero = transparent && !scrolled && !menuOpen;
  const bagCount = cartItems.reduce((count, item) => count + item.quantity, 0);
  const tone = overHero && heroText === "paper" ? "text-paper" : "text-ink";

  const links = [
    { to: "/", label: t("nav.home"), exact: true, show: true },
    { to: "/products", label: t("nav.perfumes"), exact: false, show: true },
    { to: "/orders", label: t("nav.orders"), exact: false, show: !!authMember },
    { to: "/member-page", label: t("nav.myPage"), exact: false, show: !!authMember },
  ].filter((link) => link.show);

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-colors duration-500 ${
          overHero ? "bg-transparent" : "border-b border-line bg-paper/90 backdrop-blur-md"
        }`}
      >
        <nav className={`mx-auto grid h-16 max-w-[1440px] grid-cols-[1fr_auto_1fr] items-center px-5 sm:px-8 ${tone}`}>
          {/* chap: sahifalar */}
          <div className="flex items-center gap-7">
            <button
              type="button"
              className="md:hidden"
              aria-label={menuOpen ? t("nav.closeMenu") : t("nav.openMenu")}
              onClick={() => setMenuOpen(!menuOpen)}
            >
              {menuOpen ? <X size={20} strokeWidth={1.4} /> : <Menu size={20} strokeWidth={1.4} />}
            </button>
            <div className="hidden items-center gap-7 text-[12px] md:flex">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  exact={link.exact}
                  className="opacity-70 transition-opacity hover:opacity-100"
                  activeClassName="!opacity-100"
                >
                  {link.label}
                </NavLink>
              ))}
            </div>
          </div>

          {/* o'rta: brend */}
          <Link to="/" className="font-serif text-[22px] tracking-[0.32em] pl-[0.32em]" aria-label={t("nav.homeAria")}>
            VELORA
          </Link>

          {/* o'ng: qidiruv, akkaunt, savat */}
          <div className="flex items-center justify-end gap-5">
            <div className="hidden sm:block">
              <LanguageSwitcher />
            </div>
            <button type="button" aria-label={t("nav.search")} onClick={() => history.push("/products")}>
              <Search size={18} strokeWidth={1.4} />
            </button>

            {!authMember ? (
              <button type="button" aria-label={t("nav.login")} onClick={() => setLoginOpen(true)}>
                <User size={18} strokeWidth={1.4} />
              </button>
            ) : (
              <div className="relative" ref={accountRef}>
                <button
                  type="button"
                  aria-label={t("nav.accountMenu")}
                  aria-expanded={accountOpen}
                  onClick={() => setAccountOpen(!accountOpen)}
                  className="block h-7 w-7 overflow-hidden rounded-full ring-1 ring-current/30"
                >
                  {authMember.memberImage ? (
                    <img src={`${serverApi}/${authMember.memberImage}`} alt="" className="h-full w-full object-cover" />
                  ) : (
                    <span className="grid h-full w-full place-items-center font-serif text-sm">
                      {authMember.memberNick.charAt(0).toUpperCase()}
                    </span>
                  )}
                </button>
                {accountOpen && (
                  <div className="fade-in absolute right-0 top-10 w-52 border border-line bg-card py-2 text-[13px] text-ink shadow-[0_20px_40px_-20px_rgba(0,0,0,0.25)]">
                    <p className="px-4 pb-2 text-stone">{t("nav.signedInAs", { name: authMember.memberNick })}</p>
                    <Link to="/member-page" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-paper">
                      {t("nav.myPage")}
                    </Link>
                    <Link to="/orders" onClick={() => setAccountOpen(false)} className="block px-4 py-2 hover:bg-paper">
                      {t("nav.orders")}
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setAccountOpen(false);
                        handleLogoutRequest();
                      }}
                      className="block w-full px-4 py-2 text-left hover:bg-paper"
                    >
                      {t("nav.logout")}
                    </button>
                  </div>
                )}
              </div>
            )}

            <button
              type="button"
              aria-label={t("nav.openBag", { count: bagCount })}
              onClick={() => setBasketOpen(true)}
              className="relative"
            >
              <ShoppingBag size={18} strokeWidth={1.4} />
              {bagCount > 0 && (
                <span className="absolute -right-2 -top-1.5 grid h-4 min-w-4 place-items-center rounded-full bg-ink px-1 text-[9px] text-paper">
                  {bagCount}
                </span>
              )}
            </button>
          </div>
        </nav>

        {/* mobil menyu */}
        {menuOpen && (
          <div className="fade-in border-t border-line bg-paper px-5 pb-6 pt-2 md:hidden">
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                exact={link.exact}
                onClick={() => setMenuOpen(false)}
                className="block border-b border-line py-4 font-serif text-2xl"
              >
                {link.label}
              </NavLink>
            ))}
            {!authMember && (
              <div className="mt-6 flex gap-3">
                <button type="button" className="btn-ink flex-1" onClick={() => { setMenuOpen(false); setLoginOpen(true); }}>
                  {t("nav.login")}
                </button>
                <button type="button" className="btn-line flex-1" onClick={() => { setMenuOpen(false); setSignupOpen(true); }}>
                  {t("nav.signup")}
                </button>
              </div>
            )}
            <div className="mt-6">
              <LanguageSwitcher inline />
            </div>
          </div>
        )}
      </header>

      <Basket
        open={basketOpen}
        onClose={() => setBasketOpen(false)}
        cartItems={cartItems}
        onAdd={onAdd}
        onRemove={onRemove}
        onDelete={onDelete}
        onDeleteAll={onDeleteAll}
        setLoginOpen={setLoginOpen}
      />
    </>
  );
}
