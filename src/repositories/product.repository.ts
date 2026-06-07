import { FilterQuery } from 'mongoose';
import Product from '../models/Product.model';
import { IProduct, ProductFilter } from '../interfaces/product.interface';
import { BaseRepository, PaginatedResult } from './base.repository';

export class ProductRepository extends BaseRepository<IProduct> {
  constructor() {
    super(Product);
  }

  async findBySlug(slug: string): Promise<IProduct | null> {
    return this.findOne({ slug });
  }

  async findProductsPaginated(
    filter: ProductFilter,
    page: number,
    limit: number,
    sort: Record<string, 1 | -1>,
  ): Promise<PaginatedResult<IProduct>> {
    const queryFilter: FilterQuery<IProduct> = {};

    if (filter.category) {
      queryFilter.category = filter.category;
    }

    if (filter.search) {
      queryFilter.$or = [
        { name: { $regex: filter.search, $options: 'i' } },
        { description: { $regex: filter.search, $options: 'i' } },
      ];
    }

    if (filter.minPrice !== undefined || filter.maxPrice !== undefined) {
      queryFilter.price = {};
      if (filter.minPrice !== undefined) queryFilter.price.$gte = filter.minPrice;
      if (filter.maxPrice !== undefined) queryFilter.price.$lte = filter.maxPrice;
    }

    return this.findAllWithPagination(queryFilter, page, limit, sort, 'category name slug');
  }

  async updateStock(productId: string, quantity: number): Promise<IProduct | null> {
    return this.model.findByIdAndUpdate(
      productId,
      { $inc: { stock: -quantity } },
      { new: true, runValidators: true },
    );
  }

  async getLowStockProducts(threshold = 5): Promise<IProduct[]> {
    return this.findAll({ stock: { $lte: threshold } });
  }
}
