import axios from "axios";
import { serverApi } from "../../lib/config";
import { Product, ProductInquiry } from "../../lib/types/product";

class ProductService {
  private readonly path: string;

  constructor() {
    this.path = serverApi;
  }

  public async getProducts(input: ProductInquiry): Promise<Product[]> {
    try {
      let url = `${this.path}/product/all?order=${input.order}&page=${input.page}&limit=${input.limit}`;
      if (input.productCollection)
        url += `&productCollection=${input.productCollection}`;
      if (input.search) {
        // regex belgilarini oddiy harfga aylantiramiz va URL uchun kodlaymiz ("&" nomni buzmasin)
        const safe = input.search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        url += `&search=${encodeURIComponent(safe)}`;
      }

      const result = await axios.get(url);
      console.log("getProducts:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getProducts:", err);
      throw err;
    }
  }

  /**
   * Roli: Eng ko'p sotilgan parfyumlarni olish (to'langan va yetkazilgan buyurtmalar bo'yicha).
   */
  public async getBestSellers(limit: number = 4): Promise<Product[]> {
    try {
      const url = `${this.path}/product/best-sellers?limit=${limit}`;
      const result = await axios.get(url);
      console.log("getBestSellers:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getBestSellers:", err);
      throw err;
    }
  }

  /**
   * Roli: Bitta mahsulot tafsilotlarini uning 'productId' si orqali serverdan olish.
   * withCredentials: true — ko'rishlar soni (views) va auth cookies hisoblanishi uchun kerak.
   */
  public async getProduct(productId: string): Promise<Product> {
    try {
      const url = `${this.path}/product/${productId}`;
      const result = await axios.get(url, { withCredentials: true });
      console.log("getProduct:", result);

      return result.data;
    } catch (err) {
      console.log("Error, getProduct:", err);
      throw err;
    }
  }
}

export default ProductService;
