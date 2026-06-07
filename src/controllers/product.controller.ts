import { Request, Response } from 'express';
import { ProductService } from '../services/product.service';
import { asyncHandler } from '../utils/async-handler';
import { sendSuccess, sendPaginated, sendMessage } from '../utils/api-response';
import { HTTP_STATUS, PAGINATION } from '../constants';
import { parseSortParam, parsePagination } from '../utils/helpers';
import { ProductFilter } from '../interfaces/product.interface';

const productService = new ProductService();

export const getProducts = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(
    req.query.page as string,
    req.query.limit as string,
    PAGINATION.MAX_LIMIT,
  );
  const sort = parseSortParam(req.query.sort as string);

  const filter: ProductFilter = {};
  if (req.query.category) filter.category = req.query.category as string;
  if (req.query.search) filter.search = req.query.search as string;
  if (req.query.minPrice) filter.minPrice = Number(req.query.minPrice);
  if (req.query.maxPrice) filter.maxPrice = Number(req.query.maxPrice);

  const result = await productService.getProducts({ page, limit, sort, filter });
  sendPaginated(res, result.data, result.pagination);
});

export const getProductById = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.getProductById(req.params.id);
  sendSuccess(res, { product });
});

export const createProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.createProduct(req.body);
  sendSuccess(res, { product }, HTTP_STATUS.CREATED);
});

export const updateProduct = asyncHandler(async (req: Request, res: Response) => {
  const product = await productService.updateProduct(req.params.id, req.body);
  sendSuccess(res, { product });
});

export const deleteProduct = asyncHandler(async (req: Request, res: Response) => {
  await productService.deleteProduct(req.params.id);
  sendMessage(res, 'Product removed');
});
