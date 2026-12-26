import { groupPerfumes } from "../../../lib/format";
import { useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { createSelector } from "reselect";
import { Dispatch } from "@reduxjs/toolkit";
import PerfumeStory from "../../components/story/PerfumeStory";
import Featured from "./Featured";
import Collections from "./Collections";
import NewProducts from "./NewProducts";
import GiftBanner from "./GiftBanner";
import BestSellers from "./BestSellers";
import TopUsers from "./TopUsers";
import Newsletter from "./Newsletter";
import { setStoryProducts, setBestSellers, setNewProducts, setPopularProducts, setTopUsers } from "./slice";
import { Product } from "../../../lib/types/product";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import { Member } from "../../../lib/types/member";
import { CartItem } from "../../../lib/types/search";
import { lookOf } from "../../../lib/story/perfumes";
import { retrieveStoryProducts } from "./selector";

/** REDUX SLICE & SELECTOR */
const actionDispatch = (dispatch: Dispatch) => ({
  setPopularProducts: (data: Product[]) => dispatch(setPopularProducts(data)),
  setNewProducts: (data: Product[]) => dispatch(setNewProducts(data)),
  setBestSellers: (data: Product[]) => dispatch(setBestSellers(data)),
  setTopUsers: (data: Member[]) => dispatch(setTopUsers(data)),
  setStoryProducts: (data: Product[]) => dispatch(setStoryProducts(data)),
});

const storyProductsRetriever = createSelector(retrieveStoryProducts, (storyProducts) => ({ storyProducts }));

interface HomePageProps {
  onAdd: (item: CartItem) => void;
}

export default function HomePage({ onAdd }: HomePageProps) {
  const { setPopularProducts, setNewProducts, setBestSellers, setTopUsers, setStoryProducts } = actionDispatch(useDispatch());
  const { storyProducts } = useSelector(storyProductsRetriever);
  // bir atirning hajmlari bitta hikoyada; Anor modeli faqat o'z mahsulot sahifasida
  const perfumes = useMemo(
    () => groupPerfumes(storyProducts).filter(({ product }) => lookOf(product).model !== "anor"),
    [storyProducts],
  );

  useEffect(() => {
    const product = new ProductService();

    // 3D hikoya uchun hamma atirlar (mashhurlari oldinda)
    product
      .getProducts({ page: 1, limit: 300, order: "productViews" })
      .then((data) => setStoryProducts(data))
      .catch((err) => console.log(err));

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
      {perfumes.length > 0 ? (
        <PerfumeStory perfumes={perfumes} onAdd={onAdd} />
      ) : (
        <div data-hero className="h-[100svh] bg-moss" aria-busy="true" />
      )}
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
