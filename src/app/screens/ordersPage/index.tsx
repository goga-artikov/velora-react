import React, { SyntheticEvent, useEffect, useState } from "react";
import { Box, Container, Stack } from "@mui/material";
import Tabs from "@mui/material/Tabs";
import Tab from "@mui/material/Tab";
import TabContext from "@mui/lab/TabContext";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import { useHistory } from "react-router-dom";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import PausedOrders from "./PausedOrders";
import ProcessOrders from "./ProcessOrders";
import FinishedOrders from "./FinishedOrders";
import { setFinishedOrders, setPausedOrders, setProcessOrders } from "./slice";
import { Order, OrderInquiry } from "../../../lib/types/order";
import { OrderStatus } from "../../../lib/enums/order.enum";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../../components/hooks/useGlobals";
import { memberImage } from "../../../lib/config";
import "../../../css/order.css";

/** REDUX SLICE */
const actionDispatch = (dispatch: Dispatch) => ({
  setPausedOrders: (data: Order[]) => dispatch(setPausedOrders(data)),
  setProcessOrders: (data: Order[]) => dispatch(setProcessOrders(data)),
  setFinishedOrders: (data: Order[]) => dispatch(setFinishedOrders(data)),
});

export default function OrdersPage() {
  const { setPausedOrders, setProcessOrders, setFinishedOrders } = actionDispatch(useDispatch());
  const { orderBuilder, authMember } = useGlobals();
  const history = useHistory();
  const [value, setValue] = useState("1");
  const [orderInquiry] = useState<OrderInquiry>({
    page: 1,
    limit: 5,
    orderStatus: OrderStatus.PAUSE,
  });

  useEffect(() => {
    if (!authMember) return;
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
  }, [orderInquiry, orderBuilder, authMember]);

  // login qilmagan bo'lsa bosh sahifaga
  useEffect(() => {
    if (!authMember) history.push("/");
  }, [authMember]);

  /** HANDLERS **/
  const handleChange = (e: SyntheticEvent, newValue: string) => {
    setValue(newValue);
  };

  if (!authMember) return null;

  return (
    <div className={"order-page"}>
      <Container className={"order-container"}>
        <Stack className={"order-left"}>
          <h1 className={"page-title"}>Orders</h1>
          <TabContext value={value}>
            <Box className={"order-nav-frame"}>
              <Tabs value={value} onChange={handleChange} aria-label="Order status" className={"table_list"}>
                <Tab label="Unpaid" value={"1"} />
                <Tab label="On the way" value={"2"} />
                <Tab label="Delivered" value={"3"} />
              </Tabs>
            </Box>
            <Stack className={"order-main-content"}>
              <PausedOrders setValue={setValue} />
              <ProcessOrders setValue={setValue} />
              <FinishedOrders />
            </Stack>
          </TabContext>
        </Stack>

        <Stack className={"order-right"}>
          <Box className={"order-info-box"}>
            <Box className={"member-box"}>
              <img src={memberImage(authMember.memberImage)} className={"order-user-avatar"} alt="" />
              <span className={"order-user-name"}>{authMember.memberNick}</span>
              <span className={"order-user-prof"}>{authMember.memberPoints} points</span>
            </Box>
            <Box className={"liner"} />
            <Stack className={"order-user-address"}>
              <LocationOnOutlinedIcon fontSize={"small"} />
              <span>{authMember.memberAddress || "No address yet. Add one on My page."}</span>
            </Stack>
          </Box>

          <Box className={"order-info-box note-box"}>
            <b>How orders work</b>
            <p>Pay for an order to send it on its way. Each paid order adds 1 point to your account.</p>
            <p>Delivery is free over $100, otherwise $5.</p>
          </Box>
        </Stack>
      </Container>
    </div>
  );
}
