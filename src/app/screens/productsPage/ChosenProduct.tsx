import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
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
import { collectionLabel, formatPrice, imageUrl } from "../../../lib/format";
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
  const [activeImage, setActiveImage] = useState<number>(0);

  // Parfyum va do'kon ma'lumotlarini backenddan olish va Redux-ga dispatch qilish
  useEffect(() => {
    const product = new ProductService();
    product
      .getProduct(productId)
      .then((data) => setChosenProduct(data))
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
          <ArrowLeft size={14} strokeWidth={1.4} /> All perfumes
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
                aria-label={`Image ${index + 1}`}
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
            Eau de parfum
          </p>
        </div>

        <h1 className="display mt-14 text-6xl sm:text-7xl">{chosenProduct.productName}</h1>
        {chosenProduct.productDesc && (
          <p className="mt-8 max-w-lg text-[15px] leading-relaxed text-stone">{chosenProduct.productDesc}</p>
        )}

        <dl className="mt-12 max-w-lg">
          <div className="spec-row">
            <dt>House</dt>
            <dd>{chosenProduct.productBrand}</dd>
          </div>
          <div className="spec-row">
            <dt>Collection</dt>
            <dd>{collectionLabel(chosenProduct.productCollection)}</dd>
          </div>
          <div className="spec-row">
            <dt>Size</dt>
            <dd>{chosenProduct.productVolume} ml</dd>
          </div>
          <div className="spec-row">
            <dt>Availability</dt>
            <dd>{soldOut ? "Sold out" : chosenProduct.productLeftCount < 5 ? `Only ${chosenProduct.productLeftCount} left` : "In stock"}</dd>
          </div>
          <div className="spec-row">
            <dt>Price</dt>
            <dd className="font-serif text-2xl leading-none">{formatPrice(chosenProduct.productPrice)}</dd>
          </div>
        </dl>

        <button type="button" disabled={soldOut} onClick={addToBag} className="btn-ink mt-10 w-full max-w-lg py-4">
          {soldOut ? "Sold out" : `Add to bag — ${formatPrice(chosenProduct.productPrice)}`}
        </button>
        <p className="mt-4 max-w-lg text-[12px] text-stone">
          Free delivery on orders over $100. Orders under $100 are delivered for $5.
        </p>

        <div className="mt-16 flex max-w-lg items-center justify-between border-t border-line pt-6 text-[12px] text-stone">
          <p>
            Sold by {admin ? <span className="text-ink">{admin.memberNick}</span> : "Velora"}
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
