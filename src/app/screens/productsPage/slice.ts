import { createSlice } from "@reduxjs/toolkit";
import { ProductsPageState } from "../../../lib/types/screen";

// Boshlang'ich holat
const initialState: ProductsPageState = {
  admin: null,
  chosenProduct: null,
  products: [],
};

const productsPageSlice = createSlice({
  name: "productsPage",
  initialState,
  reducers: {
    // Do'kon (admin) ma'lumotlari
    setAdmin: (state, action) => {
      state.admin = action.payload;
    },
    // Tanlangan bitta parfyum
    setChosenProduct: (state, action) => {
      state.chosenProduct = action.payload;
    },
    // Parfyumlar ro'yxati
    setProducts: (state, action) => {
      state.products = action.payload;
    },
  },
});

export const { setAdmin, setChosenProduct, setProducts } =
  productsPageSlice.actions;

const ProductsPageReducer = productsPageSlice.reducer;
export default ProductsPageReducer;
