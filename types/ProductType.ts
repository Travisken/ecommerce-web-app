export type ProductImageVariants = {
  [color: string]: string[];
};

export interface Review {
  id: string;
  userId: string;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  discount: number;
  sales: number;
  rating: number;
  category: string;
  sizes: string[];
  itemImages: ProductImageVariants[];
  review: Review[];
  selectedColor?: string;
  selectedSize?: string;
  stock?: number;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface Address {
  fullName: string;
  phone: string;
  line1: string;
  city: string;
  state: string;
  country: string;
}

export type PaymentProvider = "paystack" | "flutterwave";

export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  total: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "shipped" | "delivered";
  paymentProvider: PaymentProvider;
  paymentReference: string;
  shippingAddress: Address;
  createdAt: string;
}

export interface AppUser {
  uid: string;
  email: string;
  displayName?: string;
}
