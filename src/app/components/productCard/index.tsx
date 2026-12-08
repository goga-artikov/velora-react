import React from "react";
import { Box, IconButton, Stack } from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import VisibilityOutlinedIcon from "@mui/icons-material/VisibilityOutlined";
import { useHistory } from "react-router-dom";
import { Product } from "../../../lib/types/product";
import { CartItem } from "../../../lib/types/search";
import { collectionTone, productImage } from "../../../lib/config";

interface ProductCardProps {
  product: Product;
  onAdd?: (item: CartItem) => void;
  note?: string; // masalan: "128 sold"
}

/**
 * Bitta parfyum kartochkasi (Home va Products sahifalarida qayta ishlatiladi).
 * Kartochka bosilsa -> /products/:id, "+" bosilsa -> savatga qo'shadi.
 */
export default function ProductCard(props: ProductCardProps) {
  const { product, onAdd, note } = props;
  const history = useHistory();
  const soldOut = product.productLeftCount === 0;

  const chooseProductHandler = () => {
    history.push(`/products/${product._id}`);
  };

  const addHandler = (e: React.MouseEvent) => {
    e.stopPropagation(); // kartochka ochilib ketmasin
    if (!onAdd || soldOut) return;
    onAdd({
      _id: product._id,
      quantity: 1,
      name: product.productName,
      price: product.productPrice,
      image: product.productImages[0],
      brand: product.productBrand,
      volume: product.productVolume,
    });
  };

  return (
    <Stack className={"product-card"} onClick={chooseProductHandler}>
      <Box className={`product-card-stage ${collectionTone[product.productCollection] ?? ""}`}>
        <img src={productImage(product.productImages)} alt={product.productName} />
        <span className={"product-card-views"}>
          <VisibilityOutlinedIcon fontSize={"inherit"} /> {product.productViews}
        </span>
        {onAdd && (
          <IconButton
            className={"product-card-add"}
            aria-label={`Add ${product.productName} to bag`}
            disabled={soldOut}
            onClick={addHandler}
          >
            <AddIcon />
          </IconButton>
        )}
      </Box>
      <Stack className={"product-card-info"}>
        <span className={"product-card-brand"}>{product.productBrand}</span>
        <span className={"product-card-name"}>{product.productName}</span>
        <Stack flexDirection={"row"} justifyContent={"space-between"} alignItems={"baseline"}>
          <span className={"product-card-price"}>${product.productPrice}</span>
          <span className={"product-card-meta"}>
            {soldOut ? "Sold out" : note ?? `${product.productVolume} ml`}
          </span>
        </Stack>
      </Stack>
    </Stack>
  );
}
