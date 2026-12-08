import React, { ChangeEvent, useEffect, useState } from "react";
import { Box, Button, Container, Stack } from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import Pagination from "@mui/material/Pagination";
import PaginationItem from "@mui/material/PaginationItem";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import ArrowForwardIcon from "@mui/icons-material/ArrowForward";
import { useLocation } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { setProducts } from "./slice";
import { retrieveProducts } from "./selector";
import { Product, ProductInquiry } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { ProductCollection } from "../../../lib/enums/product.enum";
import ProductService from "../../services/ProductService";
import ProductCard from "../../components/productCard";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setProducts: (data: Product[]) => dispatch(setProducts(data)),
});

const productsRetriever = createSelector(retrieveProducts, (products) => ({
  products,
}));

const collections = [
  { value: ProductCollection.MEN, label: "For him" },
  { value: ProductCollection.WOMEN, label: "For her" },
  { value: ProductCollection.UNISEX, label: "Unisex" },
  { value: ProductCollection.NICHE, label: "Niche" },
];

const orders = [
  { value: "createdAt", label: "Newest" },
  { value: "productPrice", label: "Price" },
  { value: "productViews", label: "Most viewed" },
];

interface ProductsProps {
  onAdd: (item: CartItem) => void;
}

export default function Products(props: ProductsProps) {
  const { onAdd } = props;
  const { setProducts } = actionDispatch(useDispatch());
  const { products } = useSelector(productsRetriever);
  const location = useLocation();

  // ?collection=MEN kabi havoladan kelgan kolleksiya
  const queryCollection = new URLSearchParams(location.search).get("collection") as ProductCollection | null;

  const [productSearch, setProductSearch] = useState<ProductInquiry>({
    page: 1,
    limit: 8,
    order: "createdAt",
    productCollection: queryCollection ?? undefined,
    search: "",
  });
  const [searchText, setSearchText] = useState<string>("");

  // filtr o'zgarsa backenddan qayta olamiz
  useEffect(() => {
    const product = new ProductService();
    product
      .getProducts(productSearch)
      .then((data) => setProducts(data))
      .catch((err) => console.log(err));
  }, [productSearch]);

  // havoladagi kolleksiya o'zgarsa (footer/hero tugmalari) filtrni yangilaymiz
  useEffect(() => {
    setProductSearch((prev) => ({ ...prev, page: 1, productCollection: queryCollection ?? undefined }));
  }, [queryCollection]);

  useEffect(() => {
    if (searchText === "") {
      setProductSearch((prev) => ({ ...prev, search: "" }));
    }
  }, [searchText]);

  /** HANDLERS **/

  const searchCollectionHandler = (collection?: ProductCollection) => {
    setSearchText("");
    setProductSearch({ ...productSearch, page: 1, search: "", productCollection: collection });
  };

  const searchOrderHandler = (order: string) => {
    setProductSearch({ ...productSearch, page: 1, order: order });
  };

  const searchProductHandler = () => {
    setProductSearch({ ...productSearch, page: 1, productCollection: undefined, search: searchText });
  };

  const paginationHandler = (e: ChangeEvent<any>, value: number) => {
    setProductSearch({ ...productSearch, page: value });
  };

  return (
    <div className={"products"}>
      <Container>
        <Stack className={"products-head"}>
          <Box>
            <h1>Perfumes</h1>
            <p>Search by brand or name, or pick a collection.</p>
          </Box>
          <Stack className={"single-search-big-box"}>
            <input
              type={"search"}
              className={"single-search-input"}
              name={"singleResearch"}
              placeholder={"Dior, Creed, Santal..."}
              aria-label="Search perfumes"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") searchProductHandler();
              }}
            />
            <Button
              className={"single-button-search"}
              variant={"contained"}
              endIcon={<SearchIcon />}
              onClick={searchProductHandler}
            >
              Search
            </Button>
          </Stack>
        </Stack>

        <Stack className={"filter-row"}>
          <Stack className={"chip-group"} role="group" aria-label="Collection">
            <button
              className={`chip ${!productSearch.productCollection ? "active" : ""}`}
              onClick={() => searchCollectionHandler(undefined)}
            >
              All
            </button>
            {collections.map((c) => (
              <button
                key={c.value}
                className={`chip ${productSearch.productCollection === c.value ? "active" : ""}`}
                onClick={() => searchCollectionHandler(c.value)}
              >
                {c.label}
              </button>
            ))}
          </Stack>
          <Stack className={"chip-group"} role="group" aria-label="Sort">
            <span className={"sort-label"}>Sort</span>
            {orders.map((o) => (
              <button
                key={o.value}
                className={`chip small ${productSearch.order === o.value ? "active" : ""}`}
                onClick={() => searchOrderHandler(o.value)}
              >
                {o.label}
              </button>
            ))}
          </Stack>
        </Stack>

        {products.length !== 0 ? (
          <Box className={"cards-grid"}>
            {products.map((product: Product) => (
              <ProductCard key={product._id} product={product} onAdd={onAdd} />
            ))}
          </Box>
        ) : (
          <Box className={"no-data"}>No perfumes match this search. Try another brand or collection.</Box>
        )}

        <Stack className={"pagination-section"}>
          <Pagination
            count={products.length < productSearch.limit ? productSearch.page : productSearch.page + 1}
            page={productSearch.page}
            renderItem={(item) => (
              <PaginationItem components={{ previous: ArrowBackIcon, next: ArrowForwardIcon }} {...item} />
            )}
            onChange={paginationHandler}
          />
        </Stack>
      </Container>
    </div>
  );
}
