import { Member } from "./member";
import { Order } from "./order";
import { Product } from "./product";

export interface AppRootState {
  homePage: HomePageState;
  productsPage: ProductsPageState;
  ordersPage: OrdersPageState;
}

/** HOME PAGE **/
export interface HomePageState {
  popularProducts: Product[];
  newProducts: Product[];
  bestSellers: Product[];
  topUsers: Member[];
  anorSizes: Product[]; // bosh sahifadagi 3D atirning hajmlari (30/50/100 ml)
}

/** PRODUCTS PAGE **/
export interface ProductsPageState {
  admin: Member | null;
  chosenProduct: Product | null;
  products: Product[];
}

/** ORDERS PAGE **/
export interface OrdersPageState {
  pausedOrders: Order[];
  processOrders: Order[];
  finishedOrders: Order[];
}
