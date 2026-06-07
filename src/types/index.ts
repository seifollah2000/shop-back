import { Request, Response, NextFunction } from 'express';

export type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<void>;

export type SortOrder = 1 | -1;

export interface PaginationQuery {
  page?: string;
  limit?: string;
  sort?: string;
}

export interface PaginationParams {
  page: number;
  limit: number;
  sort: Record<string, SortOrder>;
}

export interface PaginationInfo {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface JwtPayload {
  id: string;
  iat: number;
  exp: number;
}

export interface ShippingAddressInput {
  address: string;
  city: string;
  postalCode: string;
  country: string;
}
