import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Link, useHistory } from "react-router-dom";
import { MapPin } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";
import { setPausedOrders, setProcessOrders, setFinishedOrders } from "./slice";
import { retrieveFinishedOrders, retrievePausedOrders, retrieveProcessOrders } from "./selector";
import { Order, OrderInquiry } from "../../../lib/types/order";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../components/hooks/useGlobals";
import { serverApi } from "../../../lib/config";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

const countsRetriever = createSelector(
  [retrievePausedOrders, retrieveProcessOrders, retrieveFinishedOrders],
  (paused, process, finished) => ({ paused: paused.length, process: process.length, finished: finished.length }),
);

export default function OrdersPage() {
  const { setPausedOrders, setProcessOrders, setFinishedOrders } = actionDispatch(useDispatch());
  const counts = useSelector(countsRetriever);
  const { orderBuilder, authMember } = useGlobals();
  const history = useHistory();
  const { t } = useTranslation();
  const [value, setValue] = useState("1");
  const [orderInquiry] = useState<OrderInquiry>({
    page: 1,
    limit: 5,
    orderStatus: OrderStatus.PAUSE,
  });

  useEffect(() => {
    if (!authMember) return;
    // signal o'zgarganda uch holat ro'yxatini API'dan yangilaydi
    const order = new OrderService();

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PAUSE })
      .then((data) => setPausedOrders(data))
      .catch((err) => console.log(err));

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.PROCESS })
      .then((data) => setProcessOrders(data))
      .catch((err) => console.log(err));

    order
      .getMyOrders({ ...orderInquiry, orderStatus: OrderStatus.FINISH })
      .then((data) => setFinishedOrders(data))
      .catch((err) => console.log(err));
  }, [orderInquiry, orderBuilder]);

  useEffect(() => {
    if (!authMember) history.push("/");
  }, [authMember]);

  if (!authMember) return null;

  const tabs = [
    { value: "1", label: t("orders.toPay"), count: counts.paused },
    { value: "2", label: t("orders.onWay"), count: counts.process },
    { value: "3", label: t("orders.delivered"), count: counts.finished },
  ];

  return (
    <div className="mx-auto grid max-w-[1440px] gap-12 px-5 pb-24 pt-28 sm:px-8 lg:grid-cols-[1fr_320px]">
      <section>
        <h1 className="display text-7xl sm:text-8xl">{t("orders.title")}</h1>

        <div className="mt-10 flex gap-8 border-b border-line text-[13px]" role="tablist" aria-label={t("orders.statusAria")}>
          {tabs.map((tab) => (
            <button
              key={tab.value}
              type="button"
              role="tab"
              aria-selected={value === tab.value}
              onClick={() => setValue(tab.value)}
              className={`-mb-px border-b pb-3 transition-colors ${
                value === tab.value ? "border-ink text-ink" : "border-transparent text-stone hover:text-ink"
              }`}
            >
              {tab.label} <span className="text-stone">({tab.count})</span>
            </button>
          ))}
        </div>

        <div className="mt-8" role="tabpanel">
          {value === "1" && <PausedOrders setValue={setValue} />}
          {value === "2" && <ProcessOrders setValue={setValue} />}
          {value === "3" && <FinishedOrders />}
        </div>
      </section>

      {/* o'ng: foydalanuvchi */}
      <aside className="h-fit border border-line bg-card p-6 lg:sticky lg:top-24">
        <div className="flex items-center gap-4">
          <div className="h-14 w-14 overflow-hidden rounded-full bg-paper ring-1 ring-line">
            {authMember.memberImage ? (
              <img src={`${serverApi}/${authMember.memberImage}`} alt="" className="h-full w-full object-cover" />
            ) : (
              <span className="grid h-full w-full place-items-center font-serif text-2xl">
                {authMember.memberNick.charAt(0).toUpperCase()}
              </span>
            )}
          </div>
          <div>
            <p className="font-serif text-2xl leading-tight">{authMember.memberNick}</p>
            <p className="text-[12px] text-stone">{authMember.memberPhone}</p>
          </div>
        </div>
        <div className="mt-6 flex gap-3 border-t border-line pt-5 text-[13px]">
          <MapPin size={16} strokeWidth={1.4} className="mt-0.5 shrink-0 text-stone" />
          <p className={authMember.memberAddress ? "" : "text-stone"}>
            {authMember.memberAddress || t("orders.noAddress")}
          </p>
        </div>
        <Link to="/member-page" className="link-quiet mt-6 inline-block">
          {authMember.memberAddress ? t("orders.edit") : t("orders.addAddress")}
        </Link>
      </aside>
    </div>
  );
}
