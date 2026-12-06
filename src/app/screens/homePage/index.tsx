import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import Hero from "./Hero";
import Featured from "./Featured";
import Collections from "./Collections";
import NewProducts from "./NewProducts";
import GiftBanner from "./GiftBanner";
import PopularProducts from "./PopularProducts";
import Newsletter from "./Newsletter";
import { setNewProducts, setPopularProducts } from "./slice";
import { Product } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";
import { CartItem } from "../../../lib/types/search";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setPopularProducts: (data: Product[]) => dispatch(setPopularProducts(data)),
  setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
});

interface HomePageProps {
  onAdd: (item: CartItem) => void;
}

export default function HomePage({ onAdd }: HomePageProps) {
  const { setPopularProducts, setNewProducts } = actionDispatch(useDispatch());

  useEffect(() => {
    const product = new ProductService();

    // Eng ko'p ko'rilgan parfyumlar
    product
      .getProducts({ page: 1, limit: 4, order: "productViews" })
      .then((data) => setPopularProducts(data))
      .catch((err) => console.log(err));

    // Eng yangi parfyumlar
    product
      .getProducts({ page: 1, limit: 8, order: "createdAt" })
      .then((data) => setNewProducts(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="homepage">
      <Hero />
      <Featured onAdd={onAdd} />
      <Collections />
      <NewProducts onAdd={onAdd} />
      <GiftBanner />
      <PopularProducts onAdd={onAdd} />
      <Newsletter />
    </div>
  );
}
