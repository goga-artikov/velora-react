import React from "react";
import { Box, Button, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import { createSelector } from "reselect";
import { useSelector } from "react-redux";
import { retrievePausedOrders } from "./selector";
import { Order, OrderUpdateInput } from "../../../lib/types/order";
import { Messages } from "../../../lib/config";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../components/hooks/useGlobals";
import OrderService from "../../services/OrderService";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { T } from "../../../lib/types/common";
import OrderBox from "./OrderBox";

/** REDUX SELECTOR */
const pausedOrdersRetriever = createSelector(retrievePausedOrders, (pausedOrders) => ({
  pausedOrders,
}));

interface PausedOrdersProps {
  setValue: (input: string) => void;
}

export default function PausedOrders(props: PausedOrdersProps) {
  const { setValue } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const { pausedOrders } = useSelector(pausedOrdersRetriever);

  /** HANDLERS **/

  const deleteOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const input: OrderUpdateInput = {
        orderId: e.currentTarget.value,
        orderStatus: OrderStatus.DELETE,
      };

      const confirmation = window.confirm("Cancel this order?");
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

  const processOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const input: OrderUpdateInput = {
        orderId: e.currentTarget.value,
        orderStatus: OrderStatus.PROCESS,
      };

      const confirmation = window.confirm("Pay for this order? Paid orders can't be cancelled.");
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

  return (
    <TabPanel value={"1"}>
      <Stack>
        {pausedOrders.map((order: Order) => (
          <OrderBox key={order._id} order={order}>
            <Button value={order._id} variant={"outlined"} className={"cancel-button"} onClick={deleteOrderHandler}>
              Cancel
            </Button>
            <Button value={order._id} variant={"contained"} className={"pay-button"} onClick={processOrderHandler}>
              Pay
            </Button>
          </OrderBox>
        ))}
        {pausedOrders.length === 0 && (
          <Box className={"no-data"}>No unpaid orders. Add perfumes to your bag and press Order.</Box>
        )}
      </Stack>
    </TabPanel>
  );
}
