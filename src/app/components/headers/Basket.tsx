import { useTranslation } from "react-i18next";
import { useEffect } from "react";
import { useHistory } from "react-router-dom";
import { Minus, Plus, X } from "lucide-react";
import { CartItem } from "../../../lib/types/search";
import { Messages } from "../../../lib/config";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../hooks/useGlobals";
import { formatPrice, imageUrl } from "../../../lib/format";

interface BasketProps {
  open: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  setLoginOpen: (isOpen: boolean) => void;
}

export default function Basket(props: BasketProps) {
  const { open, onClose, cartItems, onAdd, onRemove, onDelete, onDeleteAll, setLoginOpen } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const { t } = useTranslation();
  const history = useHistory();

  // Hisob-kitob (backend bilan bir xil: $100 dan kam bo'lsa yetkazish $5)
  const itemsPrice: number = cartItems.reduce(
    (a: number, c: CartItem) => a + c.quantity * c.price,
    0,
  );
  const shippingCost: number = itemsPrice < 100 ? 5 : 0;
  const totalPrice = itemsPrice + shippingCost;

  // Esc bosilganda yopiladi
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  /** HANDLERS **/
  const proceedOrderHandler = async () => {
    try {
      if (!authMember) {
        onClose();
        setLoginOpen(true);
        throw new Error(Messages.error2);
      }
      const order = new OrderService();
      await order.createOrder(cartItems);
      onDeleteAll();
      onClose();
      // buyurtma yaratilgach ro'yxatni yangilab, orders sahifasini ochadi
      setOrderBuilder(new Date());
      history.push("/orders");
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={t("bag.title")}>
      <div data-clickable className="fade-in absolute inset-0 bg-ink/40" onClick={onClose} />
      <aside className="drawer-in absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-paper">
        <div className="flex items-center justify-between border-b border-line px-6 py-5">
          <h2 className="font-serif text-2xl">{t("bag.title")}</h2>
          <button type="button" aria-label={t("bag.close")} onClick={onClose}>
            <X size={20} strokeWidth={1.4} />
          </button>
        </div>

        {cartItems.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
            <p className="font-serif text-3xl">{t("bag.empty")}</p>
            <p className="mt-3 text-sm text-stone">{t("bag.emptyText")}</p>
            <button
              type="button"
              className="btn-ink mt-8"
              onClick={() => {
                onClose();
                history.push("/products");
              }}
            >
              {t("bag.explore")}
            </button>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-6">
              {cartItems.map((item: CartItem) => (
                <li key={item._id} className="flex gap-4 py-5">
                  <div className="grid h-24 w-20 shrink-0 place-items-center bg-card">
                    <img src={imageUrl(item.image)} alt="" className="h-20 object-contain" />
                  </div>
                  <div className="flex flex-1 flex-col">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        {item.brand && <p className="text-[11px] text-stone">{item.brand}</p>}
                        <p className="font-serif text-lg leading-tight">{item.name}</p>
                        {item.volume && <p className="mt-0.5 text-[12px] text-stone">{item.volume} ml</p>}
                      </div>
                      <button type="button" aria-label={t("bag.remove", { name: item.name })} onClick={() => onDelete(item)} className="text-stone hover:text-ink">
                        <X size={16} strokeWidth={1.4} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between">
                      <div className="flex items-center border border-line">
                        <button type="button" aria-label={t("bag.decrease")} className="px-2.5 py-1.5" onClick={() => onRemove(item)}>
                          <Minus size={12} />
                        </button>
                        <span className="w-6 text-center text-sm">{item.quantity}</span>
                        <button type="button" aria-label={t("bag.increase")} className="px-2.5 py-1.5" onClick={() => onAdd(item)}>
                          <Plus size={12} />
                        </button>
                      </div>
                      <p className="text-sm">{formatPrice(item.quantity * item.price)}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            <div className="border-t border-line px-6 py-6">
              <dl className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <dt className="text-stone">{t("bag.subtotal")}</dt>
                  <dd>{formatPrice(itemsPrice)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-stone">{t("bag.delivery")}</dt>
                  <dd>{shippingCost === 0 ? t("bag.free") : formatPrice(shippingCost)}</dd>
                </div>
                <div className="flex justify-between border-t border-line pt-3 text-base">
                  <dt>{t("bag.total")}</dt>
                  <dd>{formatPrice(totalPrice)}</dd>
                </div>
              </dl>
              {shippingCost > 0 && (
                <p className="mt-3 text-[12px] text-stone">
                  {t("bag.addMore", { amount: formatPrice(100 - itemsPrice) })}
                </p>
              )}
              <button type="button" className="btn-ink mt-6 w-full" onClick={proceedOrderHandler}>
                {t("bag.placeOrder")}
              </button>
              <button type="button" className="mt-3 w-full text-[12px] text-stone underline underline-offset-4" onClick={onDeleteAll}>
                {t("bag.clear")}
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
