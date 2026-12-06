export interface CartItem {
  _id: string;
  quantity: number;
  name: string;
  price: number;
  image: string;
  brand?: string; // savatda brendni ham ko'rsatish uchun
  volume?: number;
}
