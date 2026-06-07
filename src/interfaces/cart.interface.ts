import { Document, Types } from 'mongoose';

export interface ICartItem {
  _id?: Types.ObjectId;
  product: Types.ObjectId;
  quantity: number;
  price: number;
}

export interface ICart extends Document {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  items: ICartItem[];
  totalPrice: number;
  createdAt: Date;
  updatedAt: Date;
  calculateTotalPrice(): number;
}

export interface CartItemInput {
  productId: string;
  quantity?: number;
}

export interface UpdateCartItemInput {
  quantity: number;
}

export interface CartResponse {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  items: Array<{
    _id: Types.ObjectId;
    product: {
      _id: Types.ObjectId;
      name: string;
      price: number;
      images: string[];
      stock: number;
      slug: string;
    };
    quantity: number;
    price: number;
  }>;
  totalPrice: number;
}
