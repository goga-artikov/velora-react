import React from "react";
import { Box, Button, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import { createSelector } from "reselect";
import { useSelector } from "react-redux";
import { retrieveProcessOrders } from "./selector";
import { Order, OrderUpdateInput } from "../../../lib/types/order";
import { Messages } from "../../../lib/config";
import { OrderStatus } from "../../../lib/enums/order.enum";
import { useGlobals } from "../../components/hooks/useGlobals";
import OrderService from "../../services/OrderService";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import { T } from "../../../lib/types/common";
import OrderBox from "./OrderBox";

/** REDUX SELECTOR */
const processOrdersRetriever = createSelector(retrieveProcessOrders, (processOrders) => ({
  processOrders,
}));

interface ProcessOrdersProps {
  setValue: (input: string) => void;
}

export default function ProcessOrders(props: ProcessOrdersProps) {
  const { setValue } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const { processOrders } = useSelector(processOrdersRetriever);

  /** HANDLERS **/

  const finishOrderHandler = async (e: T) => {
    try {
      if (!authMember) throw new Error(Messages.error2);
      const input: OrderUpdateInput = {
        orderId: e.currentTarget.value,
        orderStatus: OrderStatus.FINISH,
      };

      const confirmation = window.confirm("Did you receive this order?");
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

  return (
    <TabPanel value={"2"}>
      <Stack>
        {processOrders.map((order: Order) => (
          <OrderBox key={order._id} order={order}>
            <span className={"order-date"}>Paid {new Date(order.updatedAt).toLocaleDateString()}</span>
            <Button value={order._id} variant={"contained"} className={"pay-button"} onClick={finishOrderHandler}>
              I received it
            </Button>
          </OrderBox>
        ))}
        {processOrders.length === 0 && <Box className={"no-data"}>No orders on the way.</Box>}
      </Stack>
    </TabPanel>
  );
}
