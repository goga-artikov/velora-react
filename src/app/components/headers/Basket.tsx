import React from "react";
import { Box, Button, Stack } from "@mui/material";
import Menu from "@mui/material/Menu";
import IconButton from "@mui/material/IconButton";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import RemoveIcon from "@mui/icons-material/Remove";
import AddIcon from "@mui/icons-material/Add";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import { useHistory } from "react-router-dom";
import { CartItem } from "../../../lib/types/search";
import { Messages, serverApi } from "../../../lib/config";
import { sweetErrorHandling } from "../../../lib/sweetAlert";
import OrderService from "../../services/OrderService";
import { useGlobals } from "../hooks/useGlobals";

interface BasketProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
}

export default function Basket(props: BasketProps) {
  const { cartItems, onAdd, onRemove, onDelete, onDeleteAll } = props;
  const { authMember, setOrderBuilder } = useGlobals();
  const history = useHistory();
  const itemsPrice: number = cartItems.reduce(
    (a: number, c: CartItem) => a + c.quantity * c.price,
    0,
  );
  const shippingCost: number = itemsPrice < 100 ? 5 : 0;
  const totalPrice = (itemsPrice + shippingCost).toFixed(2);
  const bagCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  const [anchorEl, setAnchorEl] = React.useState<null | HTMLElement>(null);
  const open = Boolean(anchorEl);

  /** HANDLERS **/
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    setAnchorEl(e.currentTarget);
  };
  const handleClose = () => {
    setAnchorEl(null);
  };

  const proccedOrderHandler = async () => {
    try {
      handleClose();
      if (!authMember) throw new Error(Messages.error2);

      const order = new OrderService();
      await order.createOrder(cartItems);

      onDeleteAll();

      // buyurtma yaratilgach ro'yxatni yangilab, orders sahifasini ochadi
      setOrderBuilder(new Date());
      history.push("/orders");
    } catch (err) {
      console.log(err);
      sweetErrorHandling(err).then();
    }
  };

  return (
    <Box>
      <Button
        className={"pill-button"}
        aria-label={`Bag, ${bagCount} items`}
        aria-controls={open ? "basket-menu" : undefined}
        aria-haspopup="true"
        aria-expanded={open ? "true" : undefined}
        onClick={handleClick}
      >
        Bag<sup className={"bag-count"}>({bagCount})</sup>
      </Button>
      <Menu
        anchorEl={anchorEl}
        id="basket-menu"
        open={open}
        onClose={handleClose}
        PaperProps={{
          elevation: 0,
          sx: {
            overflow: "visible",
            borderRadius: "20px",
            filter: "drop-shadow(0px 12px 32px rgba(0,0,0,0.16))",
            mt: 1.5,
          },
        }}
        transformOrigin={{ horizontal: "right", vertical: "top" }}
        anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
      >
        <Stack className={"basket-frame"}>
          <Box className={"all-check-box"}>
            {cartItems.length === 0 ? (
              <div>Your bag is empty</div>
            ) : (
              <Stack flexDirection={"row"} justifyContent={"space-between"} alignItems={"center"}>
                <div>Your bag</div>
                <Button
                  size={"small"}
                  color={"inherit"}
                  startIcon={<DeleteOutlineIcon />}
                  onClick={() => onDeleteAll()}
                >
                  Clear
                </Button>
              </Stack>
            )}
          </Box>

          <Box className={"orders-main-wrapper"}>
            <Box className={"orders-wrapper"}>
              {cartItems.map((item: CartItem) => {
                const imagePath = `${serverApi}/${item.image}`;
                return (
                  <Box className={"basket-info-box"} key={item._id}>
                    <Box className={"product-img-box"}>
                      <img src={imagePath} className={"product-img"} alt="" />
                    </Box>
                    <Stack className={"product-info"}>
                      <span className={"product-brand"}>{item.brand}</span>
                      <span className={"product-name"}>{item.name}</span>
                      <p className={"product-price"}>
                        ${item.price} x {item.quantity}
                      </p>
                    </Stack>
                    <Stack className={"col-2"}>
                      <IconButton size={"small"} aria-label="Decrease" onClick={() => onRemove(item)}>
                        <RemoveIcon fontSize={"small"} />
                      </IconButton>
                      <IconButton size={"small"} aria-label="Increase" onClick={() => onAdd({ ...item, quantity: 1 })}>
                        <AddIcon fontSize={"small"} />
                      </IconButton>
                    </Stack>
                    <IconButton
                      className={"cancel-btn"}
                      size={"small"}
                      aria-label={`Remove ${item.name}`}
                      onClick={() => onDelete(item)}
                    >
                      <CloseIcon fontSize={"small"} />
                    </IconButton>
                  </Box>
                );
              })}
            </Box>
          </Box>
          {cartItems.length !== 0 ? (
            <Box className={"basket-order"}>
              <Stack className={"price"}>
                <span>Total ${totalPrice}</span>
                <small>
                  ${itemsPrice.toFixed(2)} + {shippingCost === 0 ? "free delivery" : `$${shippingCost.toFixed(2)} delivery`}
                </small>
              </Stack>
              <Button
                onClick={proccedOrderHandler}
                endIcon={<NorthEastIcon />}
                variant={"contained"}
                className={"order-button"}
              >
                Order
              </Button>
            </Box>
          ) : (
            ""
          )}
        </Stack>
      </Menu>
    </Box>
  );
}
