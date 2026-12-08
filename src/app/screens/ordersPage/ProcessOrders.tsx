import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveProcessOrders } from "./selector";
import { Order, OrderUpdateInput } from "../../../lib/types/order";
import { Messages } from "../../../lib/config";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../components/hooks/useGlobals";
import OrderService from "../../services/OrderService";
import { sweetConfirm, sweetErrorHandling } from "../../../lib/sweetAlert";
import { T } from "../../../lib/types/common";
import OrderCard from "./OrderCard";
import EmptyOrders from "./EmptyOrders";

const processOrdersRetriever = createSelector(retrieveProcessOrders, (processOrders) => processOrders);

interface ProcessOrdersProps {
  setValue: (input: string) => void;
}

export default function ProcessOrders(props: ProcessOrdersProps) {
  const { setValue } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const processOrders = useSelector(processOrdersRetriever);
  const { t } = useTranslation();

  // Buyurtmani FINISH holatiga o'tkazib, ro'yxatlarni yangilaydi
  const finishOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const orderId = e.currentTarget.value;
      const input: OrderUpdateInput = { orderId, orderStatus: OrderStatus.FINISH };

      const confirmation = await sweetConfirm({
        title: t("orders.confirmReceived"),
        text: t("orders.confirmReceivedText"),
        confirmText: t("orders.receivedYes"),
        cancelText: t("orders.notYet"),
      });
      if (confirmation) {
        const order = new OrderService();
        await order.updateOrder(input);
        setValue("3");
        setOrderBuilder(new Date());
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  if (!processOrders.length) return <EmptyOrders text={t("orders.emptyProcess")} />;

  return (
    <div className="space-y-6">
      {processOrders.map((order: Order) => (
        <OrderCard
          key={order._id}
          order={order}
          actions={
            <>
              <span className="self-center text-[12px] text-stone">{t("orders.onItsWay")}</span>
              <button type="button" value={order._id} onClick={finishOrderHandler} className="btn-ink px-5 py-2.5">
                {t("orders.received")}
              </button>
            </>
          }
        />
      ))}
    </div>
  );
}
