import { FilterQuery } from 'mongoose';
import Order from '../models/Order.model';
import { IOrder } from '../interfaces/order.interface';
import { BaseRepository, PaginatedResult } from './base.repository';

export class OrderRepository extends BaseRepository<IOrder> {
  constructor() {
    super(Order);
  }

  async findByUser(
    userId: string,
    page: number,
    limit: number,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
  ): Promise<PaginatedResult<IOrder>> {
    return this.findAllWithPagination(
      { user: userId },
      page,
      limit,
      sort,
      'orderItems.product name slug images',
    );
  }

  async findAllOrdersPaginated(
    filter: FilterQuery<IOrder>,
    page: number,
    limit: number,
    sort: Record<string, 1 | -1> = { createdAt: -1 },
  ): Promise<PaginatedResult<IOrder>> {
    return this.findAllWithPagination(
      filter,
      page,
      limit,
      sort,
      ['user name email', 'orderItems.product name slug'],
    );
  }

  async findByIdWithDetails(id: string): Promise<IOrder | null> {
    return Order.findById(id)
      .populate('user', 'name email')
      .populate('orderItems.product', 'name slug images');
  }

  async markAsPaid(id: string, paymentId?: string): Promise<IOrder | null> {
    return this.update(id, {
      $set: {
        isPaid: true,
        paidAt: new Date(),
        'paymentResult.id': paymentId || `PAID_${Date.now()}`,
        'paymentResult.status': 'completed',
      },
    });
  }

  async markAsDelivered(id: string): Promise<IOrder | null> {
    return this.update(id, {
      $set: {
        isDelivered: true,
        deliveredAt: new Date(),
      },
    });
  }
}
