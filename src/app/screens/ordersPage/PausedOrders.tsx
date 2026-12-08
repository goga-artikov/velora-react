import { formatPrice } from "../../../lib/format";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePausedOrders } from "./selector";
import { Order, OrderUpdateInput } from "../../../lib/types/order";
import { Messages } from "../../../lib/config";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../components/hooks/useGlobals";
import OrderService from "../../services/OrderService";
import MemberService from "../../services/MemberService";
import { sweetConfirm, sweetErrorHandling } from "../../../lib/sweetAlert";
import { T } from "../../../lib/types/common";
import OrderCard from "./OrderCard";
import EmptyOrders from "./EmptyOrders";

const pausedOrdersRetriever = createSelector(retrievePausedOrders, (pausedOrders) => pausedOrders);

interface PausedOrderProps {
  setValue: (input: string) => void;
}

export default function PausedOrders(props: PausedOrderProps) {
  const { setValue } = props;
  const { authMember, setAuthMember, setOrderBuilder } = useGlobals();
  const pausedOrders = useSelector(pausedOrdersRetriever);
  const { t } = useTranslation();

  // Bekor qilish: statusni DELETE ga o'tkazadi
  const deleteOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const orderId = e.currentTarget.value;
      const input: OrderUpdateInput = { orderId: orderId, orderStatus: OrderStatus.DELETE };

      const confirmation = await sweetConfirm({
        title: t("orders.confirmCancel"),
        text: t("orders.confirmCancelText"),
        confirmText: t("orders.cancelYes"),
        cancelText: t("orders.keep"),
        danger: true,
      });
      if (confirmation) {
        const order = new OrderService();
        await order.updateOrder(input);
        setOrderBuilder(new Date());
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  // To'lov: statusni PROCESS ga o'tkazadi
  const processOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const orderId = e.currentTarget.value;
      const input: OrderUpdateInput = { orderId: orderId, orderStatus: OrderStatus.PROCESS };

      const total = pausedOrders.find((order: Order) => order._id === orderId)?.orderTotal ?? 0;
      const confirmation = await sweetConfirm({
        title: t("orders.confirmPay"),
        text: t("orders.confirmPayText"),
        confirmText: t("orders.payAmount", { amount: formatPrice(total) }),
        cancelText: t("orders.notNow"),
      });
      if (confirmation) {
        const order = new OrderService();
        await order.updateOrder(input);
        setValue("2");
        setOrderBuilder(new Date());

        // to'lovdan keyin backend 1 ball qo'shdi — yangi ballni olib, sahifadagi ma'lumotni yangilaymiz
        const member = new MemberService();
        member
          .getMemberDetail()
          .then((data) => setAuthMember(data))
          .catch((err) => console.log(err));
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  if (!pausedOrders.length) return <EmptyOrders text={t("orders.emptyPaused")} />;

  return (
    <div className="space-y-6">
      {pausedOrders.map((order: Order) => (
        <OrderCard
          key={order._id}
          order={order}
          actions={
            <>
              <button type="button" value={order._id} onClick={deleteOrderHandler} className="btn-line px-5 py-2.5">
                {t("orders.cancel")}
              </button>
              <button type="button" value={order._id} onClick={processOrderHandler} className="btn-ink px-5 py-2.5">
                {t("orders.payNow")}
              </button>
            </>
          }
        />
      ))}
    </div>
  );
}
