import {
  ProductCollection,
  ProductStatus,
  ProductVolume,
} from "../enums/product.enum";

export interface Product {
  _id: string;
  productStatus?: ProductStatus;
  productCollection: ProductCollection;
  productBrand: string;
  productName: string;
  productPrice: number;
  productLeftCount: number;
  productVolume: ProductVolume;
  productDesc?: string;
  productImages: string[];
  productViews: number;
  soldCount?: number; // faqat best-sellers javobida
  createdAt: Date;
  updatedAt: Date;
}

export interface ProductInquiry {
  order: string;
  page: number;
  limit: number;
  productCollection?: ProductCollection;
  search?: string;
}
