import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { Link, useHistory, useParams } from "react-router-dom";
import { ArrowLeft, Eye } from "lucide-react";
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
import { collectionLabel, formatPrice, imageUrl, isSamePerfume } from "../../../lib/format";
import { ProductCollection } from "../../../lib/enums/product.enum";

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

// Kolleksiyaga mos fon (ÉTHER'dagi rangli mahsulot fonlari kabi)
const stageByCollection: Record<ProductCollection, string> = {
  [ProductCollection.MEN]: "bg-[radial-gradient(100%_80%_at_50%_20%,#5d6a7a_0%,#2c3440_60%,#151a20_100%)]",
  [ProductCollection.WOMEN]: "bg-[radial-gradient(100%_80%_at_50%_20%,#f3e4e0_0%,#d9c2bf_60%,#b69c99_100%)]",
  [ProductCollection.UNISEX]: "bg-[radial-gradient(100%_80%_at_50%_20%,#dfe7ee_0%,#9fb7d1_60%,#6f87a1_100%)]",
  [ProductCollection.NICHE]: "bg-[radial-gradient(100%_80%_at_50%_20%,#e08a3c_0%,#b8642a_35%,#5a3420_75%,#2b170d_100%)]",
};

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
  const [activeImage, setActiveImage] = useState<number>(0);
  const [sizes, setSizes] = useState<Product[]>([]); // shu atirning boshqa hajmlari
  const history = useHistory();

  // Parfyum va do'kon ma'lumotlarini backenddan olish va Redux-ga dispatch qilish
  useEffect(() => {
    const product = new ProductService();
    product
      .getProduct(productId)
      .then((data) => {
        setChosenProduct(data);
        // bir xil brend + nomdagi mahsulotlar = shu atirning boshqa hajmlari
        return product.getProducts({ order: "productPrice", page: 1, limit: 12, search: data.productName });
      })
      .then((list) => {
        setSizes(list);
      })
      .catch((err) => console.log(err));

    const member = new MemberService();
    member
      .getAdmin()
      .then((data) => setAdmin(data))
      .catch((err) => console.log(err));

    setActiveImage(0);
  }, [productId]);

  // Ma'lumot yuklanguncha (yoki boshqa parfyum ochilganda) bo'sh joy
  if (!chosenProduct || chosenProduct._id !== productId)
    return <div className="min-h-[80vh]" aria-busy="true" />;

  const soldOut = chosenProduct.productLeftCount <= 0;
  // tanlangan atirning hajmlari (30 / 50 / 100 ml), kichigidan kattasiga
  const sizeOptions = sizes
    .filter((item) => isSamePerfume(item, chosenProduct))
    .sort((a, b) => a.productVolume - b.productVolume);
  if (!sizeOptions.some((item) => item._id === chosenProduct._id)) sizeOptions.push(chosenProduct);
  const addToBag = () =>
    onAdd({
      _id: chosenProduct._id,
      quantity: 1,
      name: chosenProduct.productName,
      price: chosenProduct.productPrice,
      image: chosenProduct.productImages[0],
      brand: chosenProduct.productBrand,
      volume: chosenProduct.productVolume,
    });

  return (
    <div className="grid lg:grid-cols-2">
      {/* chap: flakon sahnasi */}
      <div className={`grain relative flex min-h-[70vh] flex-col items-center justify-center overflow-hidden lg:sticky lg:top-16 lg:h-[calc(100vh-4rem)] ${stageByCollection[chosenProduct.productCollection]}`}>
        <Link to="/products" className="absolute left-5 top-5 flex items-center gap-2 rounded-full bg-card/80 px-3 py-1.5 text-[12px] text-ink backdrop-blur sm:left-8">
          <ArrowLeft size={14} strokeWidth={1.4} /> {t("detail.back")}
        </Link>
        <img
          src={imageUrl(chosenProduct.productImages[activeImage])}
          alt={`${chosenProduct.productBrand} ${chosenProduct.productName}`}
          className="relative h-[68%] max-h-[620px] w-auto object-contain drop-shadow-[0_40px_40px_rgba(0,0,0,0.4)]"
        />
        {chosenProduct.productImages.length > 1 && (
          <div className="absolute bottom-6 flex gap-2">
            {chosenProduct.productImages.map((image: string, index: number) => (
              <button
                key={image}
                type="button"
                aria-label={t("detail.image", { n: index + 1 })}
                onClick={() => setActiveImage(index)}
                className={`h-14 w-12 bg-card/70 p-1 ring-1 ${index === activeImage ? "ring-ink" : "ring-transparent"}`}
              >
                <img src={imageUrl(image)} alt="" className="h-full w-full object-contain" />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* o'ng: ma'lumot varag'i */}
      <section className="bg-card px-6 py-12 sm:px-10 lg:px-16 lg:py-20">
        <div className="flex items-start justify-between gap-6 text-[12px]">
          <div className="uppercase tracking-[0.08em]">
            <p>{chosenProduct.productBrand}®</p>
            <p className="mt-0.5 text-stone">{chosenProduct.productName}</p>
          </div>
          <p className="text-right text-stone">
            {chosenProduct.productVolume} ml /
            <br />
            {t("detail.edp")}
          </p>
        </div>

        <h1 className="display mt-14 text-6xl sm:text-7xl">{chosenProduct.productName}</h1>
        {chosenProduct.productDesc && (
          <p className="mt-8 max-w-lg text-[15px] leading-relaxed text-stone">{chosenProduct.productDesc}</p>
        )}

        {/* hajm tanlash: har bir hajm — alohida mahsulot, bosilganda o'sha sahifaga o'tadi */}
        <fieldset className="mt-12 max-w-lg">
          <legend className="text-[12px] text-stone">{t("detail.size")}</legend>
          <div className="mt-3 flex flex-wrap gap-2">
            {sizeOptions.map((item) => {
              const active = item._id === chosenProduct._id;
              const empty = item.productLeftCount <= 0;
              return (
                <button
                  key={item._id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => !active && history.replace(`/products/${item._id}`)}
                  className={`min-w-[96px] border px-4 py-3 text-left transition-colors ${
                    active ? "border-ink bg-ink text-paper" : "border-line hover:border-ink"
                  }`}
                >
                  <span className={`block text-[14px] ${empty ? "line-through opacity-60" : ""}`}>{item.productVolume} ml</span>
                  <span className={`block text-[12px] ${active ? "text-paper/70" : "text-stone"}`}>
                    {empty ? t("detail.soldOut") : formatPrice(item.productPrice)}
                  </span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <dl className="mt-10 max-w-lg">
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
            <dd>{soldOut ? t("detail.soldOut") : chosenProduct.productLeftCount < 5 ? t("detail.onlyLeft", { count: chosenProduct.productLeftCount }) : t("detail.inStock")}</dd>
          </div>
          <div className="spec-row">
            <dt>{t("detail.price")}</dt>
            <dd className="font-serif text-2xl leading-none">{formatPrice(chosenProduct.productPrice)}</dd>
          </div>
        </dl>

        <button type="button" disabled={soldOut} onClick={addToBag} className="btn-ink mt-10 w-full max-w-lg py-4">
          {soldOut ? t("detail.soldOut") : t("detail.addToBag", { price: formatPrice(chosenProduct.productPrice) })}
        </button>
        <p className="mt-4 max-w-lg text-[12px] text-stone">
          {t("detail.deliveryNote")}
        </p>

        <div className="mt-16 flex max-w-lg items-center justify-between border-t border-line pt-6 text-[12px] text-stone">
          <p>
            {t("detail.soldBy")} {admin ? <span className="text-ink">{admin.memberNick}</span> : "Velora"}
            {admin?.memberPhone && <> · {admin.memberPhone}</>}
          </p>
          <p className="flex items-center gap-1.5">
            <Eye size={14} strokeWidth={1.4} /> {chosenProduct.productViews}
          </p>
        </div>
      </section>
    </div>
  );
}
