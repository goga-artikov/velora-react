import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveFinishedOrders } from "./selector";
import { Order } from "../../../lib/types/order";
import OrderCard from "./OrderCard";
import EmptyOrders from "./EmptyOrders";

const finishedOrdersRetriever = createSelector(retrieveFinishedOrders, (finishedOrders) => finishedOrders);

export default function FinishedOrders() {
  const finishedOrders = useSelector(finishedOrdersRetriever);
  const { t } = useTranslation();

  if (!finishedOrders.length) return <EmptyOrders text={t("orders.emptyFinished")} />;

  return (
    <div className="space-y-6">
      {finishedOrders.map((order: Order) => (
        <OrderCard key={order._id} order={order} actions={<span className="text-[12px] text-stone">{t("orders.delivered")}</span>} />
      ))}
    </div>
  );
}
