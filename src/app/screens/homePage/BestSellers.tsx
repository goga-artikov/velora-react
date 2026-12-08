import React from "react";
import { Box, Container, Stack } from "@mui/material";
import { useHistory } from "react-router-dom";
import { useSelector } from "react-redux";
import { createSelector } from "reselect";
import { retrieveBestSellers } from "./selector";
import { Product } from "../../../lib/types/product";
import { collectionTone, productImage } from "../../../lib/config";

/** REDUX SELECTOR */
const bestSellersRetriever = createSelector(
  retrieveBestSellers,
  (bestSellers) => ({ bestSellers }),
);

export default function BestSellers() {
  const { bestSellers } = useSelector(bestSellersRetriever);
  const history = useHistory();

  return (
    <div className={"best-sellers-frame"}>
      <Container>
        <Stack className={"best-sellers"}>
          <Box className={"best-sellers-intro"}>
            <h2 className={"category-title"}>Best sellers</h2>
            <p className={"category-sub"}>
              Counted from paid and delivered orders, so the list changes as people buy.
            </p>
          </Box>

          {bestSellers.length !== 0 ? (
            <Stack className={"best-list"}>
              {bestSellers.map((product: Product, index: number) => (
                <Stack
                  key={product._id}
                  className={"best-row"}
                  onClick={() => history.push(`/products/${product._id}`)}
                >
                  <span className={"best-rank"}>{index + 1}</span>
                  <Box className={`best-thumb ${collectionTone[product.productCollection] ?? ""}`}>
                    <img src={productImage(product.productImages)} alt="" />
                  </Box>
                  <Stack className={"best-name"}>
                    <span>{product.productBrand}</span>
                    <b>{product.productName}</b>
                  </Stack>
                  <span className={"best-sold"}>{product.soldCount ?? 0} sold</span>
                  <span className={"best-price"}>${product.productPrice}</span>
                </Stack>
              ))}
            </Stack>
          ) : (
            <Box className={"no-data"}>No paid orders yet. The first ones will appear here.</Box>
          )}
        </Stack>
      </Container>
    </div>
  );
}
