import React, { useEffect } from "react";
import { Box, Button, Chip, Container, Stack } from "@mui/material";
import { Swiper, SwiperSlide } from "swiper/react";
import SwiperCore, { Navigation, Pagination } from "swiper";
import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/pagination";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import ShoppingBagOutlinedIcon from "@mui/icons-material/ShoppingBagOutlined";
import WestIcon from "@mui/icons-material/West";
import { useHistory, useParams } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { setAdmin, setChosenProduct } from "./slice";
import { retrieveAdmin, retrieveChosenProduct } from "./selector";
import { Product } from "../../../lib/types/product";
import { Member } from "../../../lib/types/member";
import { CartItem } from "../../../lib/types/search";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import { collectionTone, serverApi } from "../../../lib/config";

SwiperCore.use([Navigation, Pagination]);

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setAdmin: (data: Member) => dispatch(setAdmin(data)),
  setChosenProduct: (data: Product) => dispatch(setChosenProduct(data)),
});

const chosenProductRetriever = createSelector(retrieveChosenProduct, (chosenProduct) => ({
  chosenProduct,
}));
const adminRetriever = createSelector(retrieveAdmin, (admin) => ({ admin }));

interface ChosenProductProps {
  onAdd: (item: CartItem) => void;
}

export default function ChosenProduct(props: ChosenProductProps) {
  const { onAdd } = props;
  const { productId } = useParams<{ productId: string }>();
  const { setAdmin, setChosenProduct } = actionDispatch(useDispatch());
  const { chosenProduct } = useSelector(chosenProductRetriever);
  const { admin } = useSelector(adminRetriever);
  const history = useHistory();

  useEffect(() => {
    const product = new ProductService();
    product
      .getProduct(productId)
      .then((data) => setChosenProduct(data))
      .catch((err) => console.log(err));

    const member = new MemberService();
    member
      .getAdmin()
      .then((data) => setAdmin(data))
      .catch((err) => console.log(err));
  }, [productId]);

  // boshqa mahsulotdan qolgan eski ma'lumot ko'rinmasin
  if (!chosenProduct || chosenProduct._id !== productId) return null;

  const soldOut = chosenProduct.productLeftCount === 0;

  const addHandler = () => {
    onAdd({
      _id: chosenProduct._id,
      quantity: 1,
      name: chosenProduct.productName,
      price: chosenProduct.productPrice,
      image: chosenProduct.productImages[0],
      brand: chosenProduct.productBrand,
      volume: chosenProduct.productVolume,
    });
  };

  return (
    <div className={"chosen-product"}>
      <Container>
        <button className={"text-link back-link"} onClick={() => history.push("/products")}>
          <WestIcon fontSize={"small"} /> All perfumes
        </button>
        <Stack className={"chosen-container"}>
          <Box className={`chosen-stage ${collectionTone[chosenProduct.productCollection] ?? ""}`}>
            <Swiper
              className={"chosen-swiper"}
              loop={chosenProduct.productImages.length > 1}
              navigation={chosenProduct.productImages.length > 1}
              pagination={{ clickable: true }}
            >
              {chosenProduct.productImages.map((ele: string) => (
                <SwiperSlide key={ele}>
                  <img className={"slider-image"} src={`${serverApi}/${ele}`} alt={chosenProduct.productName} />
                </SwiperSlide>
              ))}
            </Swiper>
          </Box>

          <Stack className={"chosen-info"}>
            <span className={"chosen-brand"}>{chosenProduct.productBrand}</span>
            <h1 className={"chosen-name"}>{chosenProduct.productName}</h1>
            <Stack className={"rating-box"}>
              <span className={"chosen-views"}>
                <VisibilityOutlinedIcon fontSize={"inherit"} /> {chosenProduct.productViews} views
              </span>
            </Stack>
            <Stack className={"chosen-chips"}>
              <Chip label={chosenProduct.productCollection} variant={"outlined"} />
              <Chip label={`${chosenProduct.productVolume} ml`} variant={"outlined"} />
              <Chip label={soldOut ? "Sold out" : `${chosenProduct.productLeftCount} left`} variant={"outlined"} />
            </Stack>
            <p className={"chosen-desc"}>
              {chosenProduct.productDesc || "No description yet."}
            </p>
            <Box className={"chosen-line"} />
            <Stack className={"chosen-buy"}>
              <span className={"chosen-price"}>${chosenProduct.productPrice.toFixed(2)}</span>
              <Button
                variant={"contained"}
                className={"add-button"}
                startIcon={<ShoppingBagOutlinedIcon />}
                disabled={soldOut}
                onClick={addHandler}
              >
                Add to bag
              </Button>
            </Stack>
            <span className={"chosen-seller"}>
              Sold and shipped by {admin?.memberNick ?? "Velora"}
              {admin?.memberAddress ? `, ${admin.memberAddress}` : ""}
            </span>
          </Stack>
        </Stack>
      </Container>
    </div>
  );
}
