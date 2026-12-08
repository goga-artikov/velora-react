import React, { ReactNode } from "react";
import { Box, Stack } from "@mui/material";
import { Order, OrderItem } from "../../../lib/types/order";
import { Product } from "../../../lib/types/product";
import { productImage } from "../../../lib/config";

interface OrderBoxProps {
  order: Order;
  children?: ReactNode; // tugmalar (Cancel / Pay / Received)
}

/**
 * Bitta buyurtma: ichidagi parfyumlar va jami hisob.
 * Paused, Process va Finished panellari shu komponentdan foydalanadi.
 */
export default function OrderBox(props: OrderBoxProps) {
  const { order, children } = props;
  const productPrice = order.orderItems.reduce(
    (sum, item) => sum + item.itemPrice * item.itemQuantity,
    0,
  );

  return (
    <Box className={"order-main-box"}>
      <Box className={"order-box-scroll"}>
        {order.orderItems.map((item: OrderItem) => {
          const product: Product | undefined = order.productData.find(
            (entry) => entry._id === item.productId,
          );
          return (
            <Stack key={item._id} className={"orders-name-price"}>
              <img src={productImage(product?.productImages)} className={"order-product-img"} alt="" />
              <Stack className={"order-product-name"}>
                <span>{product?.productBrand}</span>
                <b>{product?.productName ?? "Product unavailable"}</b>
              </Stack>
              <span className={"order-item-math"}>
                ${item.itemPrice} × {item.itemQuantity}
              </span>
              <b className={"order-item-total"}>${item.itemPrice * item.itemQuantity}</b>
            </Stack>
          );
        })}
      </Box>

      <Stack className={"total-price-box"}>
        <Stack className={"box-total"}>
          <span>Perfumes ${productPrice}</span>
          <span>Delivery {order.orderDelivery === 0 ? "free" : `$${order.orderDelivery}`}</span>
          <b>Total ${order.orderTotal}</b>
        </Stack>
        <Stack className={"order-actions"}>{children}</Stack>
      </Stack>
    </Box>
  );
}
