import { groupPerfumes } from "../../../lib/format";
import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import Hero from "./Hero";
import Featured from "./Featured";
import Collections from "./Collections";
import NewProducts from "./NewProducts";
import GiftBanner from "./GiftBanner";
import BestSellers from "./BestSellers";
import TopUsers from "./TopUsers";
import Newsletter from "./Newsletter";
import { setBestSellers, setNewProducts, setPopularProducts, setTopUsers } from "./slice";
import { Product } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import { Member } from "../../../lib/types/member";
import { CartItem } from "../../../lib/types/search";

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

export default function HomePage({ onAdd }: HomePageProps) {
  const { setPopularProducts, setNewProducts, setBestSellers, setTopUsers } = actionDispatch(useDispatch());

  useEffect(() => {
    const product = new ProductService();

    // Eng ko'p ko'rilgan parfyumlar
    product
      .getProducts({ page: 1, limit: 12, order: "productViews" })
      // bir atirning har xil hajmlari takrorlanmasin: har atirdan bittasi, jami 4 ta
      .then((data) => setPopularProducts(groupPerfumes(data).map((g) => g.product).slice(0, 4)))
      .catch((err) => console.log(err));

    // Eng yangi parfyumlar
    product
      .getProducts({ page: 1, limit: 16, order: "createdAt" })
      .then((data) => setNewProducts(data))
      .catch((err) => console.log(err));

    // Eng ko'p sotilgan parfyumlar
    product
      .getBestSellers(4)
      .then((data) => setBestSellers(data))
      .catch((err) => console.log(err));

    // Eng faol foydalanuvchilar
    const member = new MemberService();
    member
      .getTopUsers()
      .then((data) => setTopUsers(data))
      .catch((err) => console.log(err));
  }, []);

  return (
    <div className="homepage">
      <Hero />
      <Featured onAdd={onAdd} />
      <Collections />
      <NewProducts onAdd={onAdd} />
      <BestSellers onAdd={onAdd} />
      <TopUsers />
      <GiftBanner />
      <Newsletter />
    </div>
  );
}
