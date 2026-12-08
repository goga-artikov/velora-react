import { useTranslation } from "react-i18next";
import { dateLocale } from "../../../lib/i18n";
import { ReactNode } from "react";
import { Order, OrderItem } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";
import { formatPrice, imageUrl } from "../../../lib/format";

interface OrderCardProps {
  order: Order;
  actions?: ReactNode;
}

/** Bitta buyurtma: parfyumlar ro'yxati, hisob va tugmalar */
export default function OrderCard({ order, actions }: OrderCardProps) {
  const { t } = useTranslation();
  const productPrice = order.orderItems.reduce(
    (sum: number, item: OrderItem) => sum + item.itemPrice * item.itemQuantity,
    0,
  );

  return (
    <article className="border border-line bg-card">
      <header className="flex items-center justify-between border-b border-line px-5 py-3 text-[12px] text-stone">
        <p>{t("orders.order", { id: order._id.slice(-6).toUpperCase() })}</p>
        <p>{new Date(order.createdAt).toLocaleDateString(dateLocale(), { day: "numeric", month: "short", year: "numeric" })}</p>
      </header>

      <ul className="divide-y divide-line px-5">
        {order.orderItems.map((item: OrderItem) => {
          const product: Product | undefined = order.productData.find(
            (ele: Product) => item.productId === ele._id,
          );
          return (
            <li key={item._id} className="flex items-center gap-4 py-4">
              <div className="grid h-16 w-14 shrink-0 place-items-center bg-paper">
                <img src={imageUrl(product?.productImages[0])} alt="" className="h-14 object-contain" />
              </div>
              <div className="flex-1">
                <p className="text-[11px] text-stone">{product?.productBrand}</p>
                <p className="font-serif text-lg leading-tight">{product?.productName}</p>
              </div>
              <p className="text-[13px] text-stone">
                {item.itemQuantity} × {formatPrice(item.itemPrice)}
              </p>
              <p className="w-20 text-right text-[13px]">{formatPrice(item.itemQuantity * item.itemPrice)}</p>
            </li>
          );
        })}
      </ul>

      <footer className="flex flex-col gap-4 border-t border-line px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-[13px] text-stone">
          {formatPrice(productPrice)} + {order.orderDelivery === 0 ? t("orders.freeDelivery") : t("orders.delivery", { amount: formatPrice(order.orderDelivery) })} ={" "}
          <span className="font-serif text-xl text-ink">{formatPrice(order.orderTotal)}</span>
        </p>
        {actions && <div className="flex gap-3">{actions}</div>}
      </footer>
    </article>
  );
}
