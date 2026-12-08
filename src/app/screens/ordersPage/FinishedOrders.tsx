import React from "react";
import { Box, Stack } from "@mui/material";
import TabPanel from "@mui/lab/TabPanel";
import { createSelector } from "reselect";
import { useSelector } from "react-redux";
import { retrieveFinishedOrders } from "./selector";
import { Order } from "../../../lib/types/order";
import OrderBox from "./OrderBox";

/** REDUX SELECTOR */
const finishedOrdersRetriever = createSelector(retrieveFinishedOrders, (finishedOrders) => ({
  finishedOrders,
}));

export default function FinishedOrders() {
  const { finishedOrders } = useSelector(finishedOrdersRetriever);

  return (
    <TabPanel value={"3"}>
      <Stack>
        {finishedOrders.map((order: Order) => (
          <OrderBox key={order._id} order={order}>
            <span className={"order-date"}>Delivered {new Date(order.updatedAt).toLocaleDateString()}</span>
          </OrderBox>
        ))}
        {finishedOrders.length === 0 && <Box className={"no-data"}>No delivered orders yet.</Box>}
      </Stack>
    </TabPanel>
  );
}
