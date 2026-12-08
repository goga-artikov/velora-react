import React, { useEffect } from "react";
import Statistics from "./Statistics";
import PopularProducts from "./PopularProducts";
import BestSellers from "./BestSellers";
import NewProducts from "./NewProducts";
import ActiveUsers from "./ActiveUsers";
import Advertisement from "./Advertisement";
import Events from "./Events";

import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { setBestSellers, setNewProducts, setPopularProducts, setTopUsers } from "./slice";
import { Product } from "../../../lib/types/product";
import { Member } from "../../../lib/types/member";
import { CartItem } from "../../../lib/types/search";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import "../../../css/home.css";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setPopularProducts: (data: Product[]) => dispatch(setPopularProducts(data)),
  setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
  setBestSellers: (data: Product[]) => dispatch(setBestSellers(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
});

interface HomePageProps {
  onAdd: (item: CartItem) => void;
}

export default function HomePage(props: HomePageProps) {
  const { onAdd } = props;
  const { setPopularProducts, setNewProducts, setBestSellers, setTopUsers } =
    actionDispatch(useDispatch());

  useEffect(() => {
    const product = new ProductService();

    // eng ko'p ko'rilganlar (hero slayderi ham shundan foydalanadi)
    product
      .getProducts({ page: 1, limit: 4, order: "productViews" })
      .then((data) => setPopularProducts(data))
      .catch((err) => console.log(err));

    // eng yangilari
    product
      .getProducts({ page: 1, limit: 4, order: "createdAt" })
      .then((data) => setNewProducts(data))
      .catch((err) => console.log(err));

    // eng ko'p sotilganlar
    product
      .getBestSellers(4)
      .then((data) => setBestSellers(data))
      .catch((err) => console.log(err));

    const member = new MemberService();
    member
      .getTopUsers()
      .then((data) => setTopUsers(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className={"homepage"}>
      <Statistics />
      <PopularProducts onAdd={onAdd} />
      <BestSellers />
      <NewProducts onAdd={onAdd} />
      <ActiveUsers />
      <Advertisement />
      <Events />
    </div>
  );
}
