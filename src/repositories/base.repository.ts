import { Model, Document, FilterQuery, UpdateQuery, QueryOptions } from 'mongoose';
import { PaginationInfo } from '../types';

export interface PaginatedResult<T> {
  data: T[];
  pagination: PaginationInfo;
}

export abstract class BaseRepository<T extends Document> {
  protected readonly model: Model<T>;

  constructor(model: Model<T>) {
    this.model = model;
  }

  async findById(id: string): Promise<T | null> {
    return this.model.findById(id);
  }

  async findOne(filter: FilterQuery<T>): Promise<T | null> {
    return this.model.findOne(filter);
  }

  async findAll(filter: FilterQuery<T> = {}): Promise<T[]> {
    return this.model.find(filter);
  }

  async findAllWithPagination(
    filter: FilterQuery<T> = {},
    page: number,
    limit: number,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
    populate?: string | string[],
  ): Promise<PaginatedResult<T>> {
    const skip = (page - 1) * limit;

    const query = this.model.find(filter).sort(sort).skip(skip).limit(limit);

    if (populate) {
      query.populate(populate);
    }

    const [data, total] = await Promise.all([query.exec(), this.count(filter)]);

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      pagination: {
        page,
        limit,
        total,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async create(data: Partial<T>): Promise<T> {
    return this.model.create(data);
  }

  async update(id: string, data: UpdateQuery<T>, options?: QueryOptions): Promise<T | null> {
    return this.model.findByIdAndUpdate(id, data, {
      new: true,
      runValidators: true,
      ...options,
    });
  }

  async delete(id: string): Promise<T | null> {
    return this.model.findByIdAndDelete(id);
  }

  async count(filter: FilterQuery<T> = {}): Promise<number> {
    return this.model.countDocuments(filter);
  }

  async exists(filter: FilterQuery<T>): Promise<boolean> {
    const doc = await this.model.exists(filter);
    return doc !== null;
  }
}
