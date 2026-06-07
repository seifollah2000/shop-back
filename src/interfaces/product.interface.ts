import { Document, Types } from 'mongoose';

export interface IProduct extends Document {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  category: Types.ObjectId;
  stock: number;
  images: string[];
  rating: number;
  numReviews: number;
  createdAt: Date;
  updatedAt: Date;
  finalPrice: number;
}

export interface ProductResponse {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  description?: string;
  price: number;
  discountPrice?: number | null;
  finalPrice: number;
  category: { _id: Types.ObjectId; name: string; slug: string };
  stock: number;
  images: string[];
  rating: number;
  numReviews: number;
  createdAt: Date;
}

export interface CreateProductDTO {
  name: string;
  slug: string;
  description?: string;
  price: number;
  discountPrice?: number;
  category: string;
  stock?: number;
  images?: string[];
}

export interface UpdateProductDTO {
  name?: string;
  slug?: string;
  description?: string;
  price?: number;
  discountPrice?: number | null;
  category?: string;
  stock?: number;
  images?: string[];
}

export interface ProductFilter {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
}

export interface ProductQueryOptions {
  page: number;
  limit: number;
  sort: Record<string, 1 | -1>;
  filter: ProductFilter;
}
