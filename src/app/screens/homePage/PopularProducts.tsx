import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrievePopularProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/productCard";

/** REDUX SELECTOR */
const popularProductsRetriever = createSelector(
  retrievePopularProducts,
  (popularProducts) => ({ popularProducts }),
);

interface PopularProductsProps {
  onAdd: (item: CartItem) => void;
}

export default function PopularProducts(props: PopularProductsProps) {
  const { onAdd } = props;
  const { popularProducts } = useSelector(popularProductsRetriever);

  return (
    <div className={"popular-products-frame"}>
      <Container>
        <Stack className={"section-head"}>
          <Box>
            <h2 className={"category-title"}>Most viewed</h2>
            <p className={"category-sub"}>The perfumes our visitors open most often.</p>
          </Box>
          <Link to={"/products"} className={"see-all"}>
            See all perfumes
          </Link>
        </Stack>
        {popularProducts.length !== 0 ? (
          <Box className={"cards-grid"}>
            {popularProducts.map((product: Product) => (
              <ProductCard key={product._id} product={product} onAdd={onAdd} />
            ))}
          </Box>
        ) : (
          <Box className={"no-data"}>No perfumes yet. Add them from the admin panel.</Box>
        )}
      </Container>
    </div>
  );
}
