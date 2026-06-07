import { ProductRepository } from '../repositories/product.repository';
import { BadRequestError } from '../errors/bad-request.error';
import { NotFoundError } from '../errors/not-found.error';
import {
  CreateProductDTO,
  UpdateProductDTO,
  ProductResponse,
} from '../interfaces/product.interface';
import { IProduct } from '../interfaces/product.interface';
import { PaginatedResult } from '../repositories/base.repository';
import { ProductQueryOptions } from '../interfaces/product.interface';

export class ProductService {
  private readonly productRepository: ProductRepository;

  constructor() {
    this.productRepository = new ProductRepository();
  }

  async getProducts(options: ProductQueryOptions): Promise<PaginatedResult<IProduct>> {
    const { page, limit, sort, filter } = options;
    return this.productRepository.findProductsPaginated(filter, page, limit, sort);
  }

  async getProductById(id: string): Promise<ProductResponse> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product');
    }
    return this.formatProductResponse(product);
  }

  async createProduct(data: CreateProductDTO): Promise<ProductResponse> {
    const existingProduct = await this.productRepository.findBySlug(data.slug);
    if (existingProduct) {
      throw new BadRequestError('A product with this slug already exists');
    }

    const product = await this.productRepository.create(data as unknown as Partial<IProduct>);
    return this.formatProductResponse(product);
  }

  async updateProduct(id: string, data: UpdateProductDTO): Promise<ProductResponse> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product');
    }

    if (data.slug && data.slug !== product.slug) {
      const slugExists = await this.productRepository.findBySlug(data.slug);
      if (slugExists) {
        throw new BadRequestError('A product with this slug already exists');
      }
    }

    const updatedProduct = await this.productRepository.update(id, data as any);
    if (!updatedProduct) {
      throw new NotFoundError('Product');
    }
    return this.formatProductResponse(updatedProduct);
  }

  async deleteProduct(id: string): Promise<void> {
    const product = await this.productRepository.findById(id);
    if (!product) {
      throw new NotFoundError('Product');
    }
    await this.productRepository.delete(id);
  }

  private formatProductResponse(product: IProduct): ProductResponse {
    return {
      _id: product._id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      discountPrice: product.discountPrice,
      finalPrice: product.finalPrice,
      category: product.category as any,
      stock: product.stock,
      images: product.images,
      rating: product.rating,
      numReviews: product.numReviews,
      createdAt: product.createdAt,
    };
  }
}
