import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { Link } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveNewProducts } from "./selector";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import ProductCard from "../../components/productCard";

/** REDUX SELECTOR */
const newProductsRetriever = createSelector(
  retrieveNewProducts,
  (newProducts) => ({ newProducts }),
);

interface NewProductsProps {
  onAdd: (item: CartItem) => void;
}

export default function NewProducts(props: NewProductsProps) {
  const { onAdd } = props;
  const { newProducts } = useSelector(newProductsRetriever);

  return (
    <div className={"new-products-frame"}>
      <Container>
        <Stack className={"section-head"}>
          <Box>
            <h2 className={"category-title"}>Fresh arrivals</h2>
            <p className={"category-sub"}>The latest bottles added to the shop.</p>
          </Box>
          <Link to={"/products"} className={"see-all"}>
            See all perfumes
          </Link>
        </Stack>
        {newProducts.length !== 0 ? (
          <Box className={"cards-grid"}>
            {newProducts.map((product: Product) => (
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
