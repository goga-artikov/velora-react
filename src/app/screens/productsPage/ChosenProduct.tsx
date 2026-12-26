import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Eye } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Dispatch } from "@reduxjs/toolkit";
import { createSelector } from "reselect";
import { setAdmin, setChosenProduct } from "./slice";
import { retrieveAdmin, retrieveChosenProduct } from "./selector";
import { Product } from "../../../lib/types/product";
import { Member } from "../../../lib/types/member";
import ProductService from "../../services/ProductService";
import MemberService from "../../services/MemberService";
import { CartItem } from "../../../lib/types/search";
import { collectionLabel, formatPrice, groupPerfumes, isSamePerfume } from "../../../lib/format";
import PerfumeStory from "../../components/story/PerfumeStory";

/** DISPATCHER: chosenProduct va admin ni Redux Store-ga yuborish */
const actionDispatch = (dispatch: Dispatch) => ({
  setAdmin: (data: Member) => dispatch(setAdmin(data)),
  setChosenProduct: (data: Product) => dispatch(setChosenProduct(data)),
});

/** SELECTORLAR */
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
  const { t } = useTranslation();
  const [sizes, setSizes] = useState<Product[]>([]); // shu atirning hamma hajmlari

  // Parfyum va do'kon ma'lumotlarini backenddan olish va Redux-ga dispatch qilish
  useEffect(() => {
    const product = new ProductService();
    setSizes([]);
    product
      .getProduct(productId)
      .then(async (data) => {
        setChosenProduct(data);
        // bir xil brend + nomdagi mahsulotlar = shu atirning boshqa hajmlari
        const list = await product
          .getProducts({ order: "productPrice", page: 1, limit: 12, search: data.productName })
          .catch(() => []);
        const same = list.filter((item) => isSamePerfume(item, data));
        setSizes(same.some((item) => item._id === data._id) ? same : [...same, data]);
      })
      .catch((err) => console.log(err));

    const member = new MemberService();
    member
      .getAdmin()
      .then((data) => setAdmin(data))
      .catch((err) => console.log(err));
  }, [productId]);

  // Ma'lumot yuklanguncha (yoki boshqa parfyum ochilganda) bo'sh joy
  if (!chosenProduct || chosenProduct._id !== productId || !sizes.length)
    return <div className="min-h-[100svh]" aria-busy="true" />;

  const [perfume] = groupPerfumes(sizes);
  const total = sizes.reduce((sum, item) => sum + Math.max(0, item.productLeftCount), 0);

  return (
    <>
      {/* bosh sahifadagi bilan bir xil tartibdagi hikoya, shu atir uchun */}
      <PerfumeStory
        key={`${chosenProduct.productBrand}|${chosenProduct.productName}`}
        perfumes={[perfume]}
        startVolume={chosenProduct.productVolume}
        onAdd={onAdd}
      />

      {/* ma'lumot varag'i */}
      <section className="bg-card">
        <div className="mx-auto grid max-w-[1440px] gap-x-16 gap-y-10 px-5 py-16 sm:px-8 md:grid-cols-[1.2fr_1fr] lg:py-24">
          <div>
            {chosenProduct.productDesc && (
              <p className="display max-w-2xl text-balance text-3xl !leading-[1.2] sm:text-4xl">{chosenProduct.productDesc}</p>
            )}
            <Link to="/products" className="link-quiet mt-10 inline-block">
              {t("detail.back")}
            </Link>
          </div>
          <div>
            <dl>
              <div className="spec-row">
                <dt>{t("detail.house")}</dt>
                <dd>{chosenProduct.productBrand}</dd>
              </div>
              <div className="spec-row">
                <dt>{t("detail.collection")}</dt>
                <dd>{collectionLabel(chosenProduct.productCollection)}</dd>
              </div>
              <div className="spec-row">
                <dt>{t("detail.availability")}</dt>
                <dd>{total === 0 ? t("detail.soldOut") : total < 5 ? t("detail.onlyLeft", { count: total }) : t("detail.inStock")}</dd>
              </div>
              {perfume.sizes.map((item) => (
                <div key={item._id} className="spec-row">
                  <dt>{item.productVolume} ml</dt>
                  <dd>{item.productLeftCount > 0 ? formatPrice(item.productPrice) : t("detail.soldOut")}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-6 text-[12px] text-stone">{t("detail.deliveryNote")}</p>
            <div className="mt-8 flex items-center justify-between border-t border-line pt-6 text-[12px] text-stone">
              <p>
                {t("detail.soldBy")} {admin ? <span className="text-ink">{admin.memberNick}</span> : "Velora"}
                {admin?.memberPhone && <> · {admin.memberPhone}</>}
              </p>
              <p className="flex items-center gap-1.5">
                <Eye size={14} strokeWidth={1.4} /> {chosenProduct.productViews}
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
