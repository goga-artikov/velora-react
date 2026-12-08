import React, { useState } from "react";
import { Box, Button, Container, IconButton, ListItemIcon, Menu, MenuItem, Stack } from "@mui/material";
import { NavLink, useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore from "swiper";
import "swiper/css";
import NorthEastIcon from "@mui/icons-material/NorthEast";
import WestIcon from "@mui/icons-material/West";
import EastIcon from "@mui/icons-material/East";
import Logout from "@mui/icons-material/Logout";
import Basket from "./Basket";
import { CartItem } from "../../../lib/types/search";
import { Product } from "../../../lib/types/product";
import { useGlobals } from "../hooks/useGlobals";
import { retrievePopularProducts } from "../../screens/homePage/selector";
import { collectionTone, memberImage, productImage } from "../../../lib/config";

/** REDUX SELECTOR: hero slayderi uchun mashhur parfyumlar */
const popularProductsRetriever = createSelector(
  retrievePopularProducts,
  (popularProducts) => ({ popularProducts }),
);

interface HomeNavbarProps {
  cartItems: CartItem[];
  onAdd: (item: CartItem) => void;
  onRemove: (item: CartItem) => void;
  onDelete: (item: CartItem) => void;
  onDeleteAll: () => void;
  setSignupOpen: (isOpen: boolean) => void;
  setLoginOpen: (isOpen: boolean) => void;
  handleLogoutClick: (e: React.MouseEvent<HTMLElement>) => void;
  anchorEl: HTMLElement | null;
  handleCloseLogout: () => void;
  handleLogoutRequest: () => void;
}

const pad = (n: number) => String(n).padStart(2, "0");

export default function HomeNavbar(props: HomeNavbarProps) {
  const {
    cartItems,
    onAdd,
    onRemove,
    onDelete,
    onDeleteAll,
    setSignupOpen,
    setLoginOpen,
    handleLogoutClick,
    anchorEl,
    handleCloseLogout,
    handleLogoutRequest,
  } = props;
  const { authMember } = useGlobals();
  const { popularProducts } = useSelector(popularProductsRetriever);
  const history = useHistory();
  const [swiper, setSwiper] = useState<SwiperCore | null>(null);
  const [activeIndex, setActiveIndex] = useState<number>(0);

  const activeProduct: Product | undefined = popularProducts[activeIndex];
  const stageTone = activeProduct ? collectionTone[activeProduct.productCollection] : "tone-amber";
  const total = popularProducts.length;

  return (
    <div className={"home-navbar"}>
      <Container>
        <Box className={"hero-frame"}>
        {/* CHAP USTUN: logo, vertikal menyu, sarlavha */}
        <Stack className={"hero-left"}>
          <NavLink to={"/"} className={"brand-logo"}>
            <b>Vel</b>ora
          </NavLink>

          <Stack className={"side-nav"}>
            <NavLink to={"/"} exact activeClassName={"underline"}>
              Home
            </NavLink>
            <NavLink to={"/products"} activeClassName={"underline"}>
              Perfumes
            </NavLink>
            {authMember && (
              <NavLink to={"/orders"} activeClassName={"underline"}>
                Orders
              </NavLink>
            )}
            {authMember && (
              <NavLink to={"/member-page"} activeClassName={"underline"}>
                My page
              </NavLink>
            )}
            <NavLink to={"/help"} activeClassName={"underline"}>
              Help
            </NavLink>
          </Stack>

          <Box className={"hero-copy"}>
            <h1>Rare perfumes that stay with you</h1>
            <p>
              Original bottles from Dior, Chanel, Creed and Amouage. Free delivery on
              orders over $100.
            </p>
            <Stack className={"hero-buttons"}>
              <Button
                variant={"outlined"}
                className={"outline-pill"}
                endIcon={<NorthEastIcon />}
                onClick={() => history.push("/products?collection=MEN")}
              >
                Shop for him
              </Button>
              <Button
                variant={"outlined"}
                className={"outline-pill"}
                endIcon={<NorthEastIcon />}
                onClick={() => history.push("/products?collection=WOMEN")}
              >
                Shop for her
              </Button>
            </Stack>
            {!authMember && (
              <button className={"text-link"} onClick={() => setSignupOpen(true)}>
                New here? Create an account
              </button>
            )}
          </Box>
        </Stack>

        {/* O'NG: katta sahna, slayder va shisha kartochka */}
        <Box className={`hero-stage ${stageTone}`}>
          <Stack className={"stage-top"}>
            <Button className={"pill-button"} onClick={() => history.push("/products")}>
              Search
            </Button>
            <Basket
              cartItems={cartItems}
              onAdd={onAdd}
              onRemove={onRemove}
              onDelete={onDelete}
              onDeleteAll={onDeleteAll}
            />
            {!authMember ? (
              <Button className={"pill-button dark"} onClick={() => setLoginOpen(true)}>
                Login
              </Button>
            ) : (
              <IconButton className={"avatar-button"} aria-label="Account" onClick={handleLogoutClick}>
                <img src={memberImage(authMember.memberImage)} alt="" />
              </IconButton>
            )}
          </Stack>

          {total > 0 ? (
            <Swiper
              className={"hero-swiper"}
              slidesPerView={1}
              loop={false}
              onSwiper={setSwiper}
              onSlideChange={(s) => setActiveIndex(s.activeIndex)}
            >
              {popularProducts.map((product: Product) => (
                <SwiperSlide key={product._id} className={"hero-slide"}>
                  <img src={productImage(product.productImages)} alt={product.productName} />
                </SwiperSlide>
              ))}
            </Swiper>
          ) : (
            <Box className={"hero-empty"}>
              <span>Velora</span>
            </Box>
          )}

          <Stack className={"stage-bottom"}>
            <Stack className={"slider-control"}>
              <IconButton
                className={"round-button"}
                aria-label="Previous perfume"
                disabled={activeIndex === 0}
                onClick={() => swiper?.slidePrev()}
              >
                <WestIcon fontSize={"small"} />
              </IconButton>
              <IconButton
                className={"round-button"}
                aria-label="Next perfume"
                disabled={total === 0 || activeIndex === total - 1}
                onClick={() => swiper?.slideNext()}
              >
                <EastIcon fontSize={"small"} />
              </IconButton>
              <span className={"slider-count"}>{pad(total ? activeIndex + 1 : 0)}</span>
              <span className={"slider-track"}>
                <span
                  className={"slider-progress"}
                  style={{ width: total ? `${((activeIndex + 1) / total) * 100}%` : "0%" }}
                />
              </span>
              <span className={"slider-count muted"}>{pad(total)}</span>
            </Stack>

            {activeProduct && (
              <Stack className={"glass-card"} onClick={() => history.push(`/products/${activeProduct._id}`)}>
                <Box className={"glass-thumb"}>
                  <img src={productImage(activeProduct.productImages)} alt="" />
                </Box>
                <Stack className={"glass-info"}>
                  <span className={"glass-name"}>{activeProduct.productName}</span>
                  <span className={"glass-desc"}>
                    {activeProduct.productBrand} · {activeProduct.productVolume} ml
                  </span>
                  <span className={"glass-price"}>${activeProduct.productPrice.toFixed(2)}</span>
                </Stack>
                <IconButton className={"glass-arrow"} aria-label={`Open ${activeProduct.productName}`}>
                  <NorthEastIcon fontSize={"small"} />
                </IconButton>
              </Stack>
            )}
          </Stack>
        </Box>

        <Menu
          anchorEl={anchorEl}
          id="account-menu"
          open={Boolean(anchorEl)}
          onClose={handleCloseLogout}
          onClick={handleCloseLogout}
          PaperProps={{ elevation: 0, sx: { borderRadius: "16px", mt: 1.5, filter: "drop-shadow(0 12px 32px rgba(0,0,0,.16))" } }}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
        >
          <MenuItem onClick={handleLogoutRequest}>
            <ListItemIcon>
              <Logout fontSize="small" />
            </ListItemIcon>
            Logout
          </MenuItem>
        </Menu>
        </Box>
      </Container>
    </div>
  );
}
