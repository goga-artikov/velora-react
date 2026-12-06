import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePausedOrders } from "./selector";
import { Order, OrderUpdateInput } from "../../../lib/types/order";
import { Messages } from "../../../lib/config";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../components/hooks/useGlobals";
import OrderService from "../../services/OrderService";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { T } from "../../../lib/types/common";
import OrderCard from "./OrderCard";
import EmptyOrders from "./EmptyOrders";

const pausedOrdersRetriever = createSelector(retrievePausedOrders, (pausedOrders) => pausedOrders);

interface PausedOrderProps {
  setValue: (input: string) => void;
}

export default function PausedOrders(props: PausedOrderProps) {
  const { setValue } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const pausedOrders = useSelector(pausedOrdersRetriever);

  // Bekor qilish: statusni DELETE ga o'tkazadi
  const deleteOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const orderId = e.currentTarget.value;
      const input: OrderUpdateInput = { orderId: orderId, orderStatus: OrderStatus.DELETE };

      const confirmation = window.confirm("Do you want to cancel this order?");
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

      const confirmation = window.confirm("Do you want to proceed with payment?");
      if (confirmation) {
        const order = new OrderService();
        await order.updateOrder(input);
        setValue("2");
        setOrderBuilder(new Date());
      }
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  if (!pausedOrders.length) return <EmptyOrders text="Orders you place appear here until you pay for them." />;

  return (
    <div className="space-y-6">
      {pausedOrders.map((order: Order) => (
        <OrderCard
          key={order._id}
          order={order}
          actions={
            <>
              <button type="button" value={order._id} onClick={deleteOrderHandler} className="btn-line px-5 py-2.5">
                Cancel
              </button>
              <button type="button" value={order._id} onClick={processOrderHandler} className="btn-ink px-5 py-2.5">
                Pay now
              </button>
            </>
          }
        />
      ))}
    </div>
  );
}
