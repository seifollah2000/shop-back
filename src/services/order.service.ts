import { OrderRepository } from '../repositories/order.repository';
import { CartRepository } from '../repositories/cart.repository';
import { ProductRepository } from '../repositories/product.repository';
import { BadRequestError } from '../errors/bad-request.error';
import { NotFoundError } from '../errors/not-found.error';
import { ForbiddenError } from '../errors/forbidden.error';
import { CreateOrderDTO, IOrder, UpdatePaymentDTO } from '../interfaces/order.interface';
import { PaginatedResult } from '../repositories/base.repository';
import { FilterQuery } from 'mongoose';
import { ORDER } from '../constants';

export class OrderService {
  private readonly orderRepository: OrderRepository;
  private readonly cartRepository: CartRepository;
  private readonly productRepository: ProductRepository;

  constructor() {
    this.orderRepository = new OrderRepository();
    this.cartRepository = new CartRepository();
    this.productRepository = new ProductRepository();
  }

  async createOrder(userId: string, dto: CreateOrderDTO): Promise<IOrder> {
    const cart = await this.cartRepository.findByUserWithPopulate(userId);
    if (!cart || cart.items.length === 0) {
      throw new BadRequestError('Cart is empty. Add items before placing an order.');
    }

    for (const item of cart.items) {
      const productItem = item.product as any;
      if (item.quantity > productItem.stock) {
        throw new BadRequestError(
          `Insufficient stock for "${productItem.name}". Available: ${productItem.stock}, requested: ${item.quantity}`,
        );
      }
    }

    const orderItems = cart.items.map((item) => {
      const productItem = item.product as any;
      return {
        product: productItem._id,
        name: productItem.name,
        quantity: item.quantity,
        price: item.price,
      };
    });

    const itemsPrice = cart.totalPrice;
    const shippingPrice = itemsPrice >= ORDER.FREE_SHIPPING_THRESHOLD ? 0 : ORDER.SHIPPING_COST;
    const taxPrice = Math.round(itemsPrice * ORDER.TAX_RATE * 100) / 100;
    const totalPrice = Math.round((itemsPrice + shippingPrice + taxPrice) * 100) / 100;

    const order = await this.orderRepository.create({
      user: userId as any,
      orderItems,
      shippingAddress: dto.shippingAddress,
      paymentMethod: dto.paymentMethod || ORDER.DEFAULT_PAYMENT,
      itemsPrice,
      shippingPrice,
      taxPrice,
      totalPrice,
    } as Partial<IOrder>);

    for (const item of cart.items) {
      await this.productRepository.updateStock(
        (item.product as any)._id.toString(),
        item.quantity,
      );
    }

    await this.cartRepository.update(userId as any, {
      $set: { items: [], totalPrice: 0 },
    });

    const populatedOrder = await this.orderRepository.findByIdWithDetails(
      order._id.toString(),
    );
    return populatedOrder || order;
  }

  async getUserOrders(
    userId: string,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<IOrder>> {
    return this.orderRepository.findByUser(userId, page, limit);
  }

  async getOrderById(orderId: string, userId: string, isAdmin: boolean): Promise<IOrder> {
    const order = await this.orderRepository.findByIdWithDetails(orderId);
    if (!order) {
      throw new NotFoundError('Order');
    }

    const populatedUser = order.user as any;
    const orderUserId = populatedUser._id ? populatedUser._id.toString() : populatedUser.toString();

    if (orderUserId !== userId && !isAdmin) {
      throw new ForbiddenError('Not authorized to view this order');
    }

    return order;
  }

  async updateOrderToPaid(
    orderId: string,
    userId: string,
    isAdmin: boolean,
    paymentData?: UpdatePaymentDTO,
  ): Promise<IOrder> {
    const order = await this.orderRepository.findById(orderId);
    if (!order) {
      throw new NotFoundError('Order');
    }

    const orderUserId = order.user.toString();
    if (orderUserId !== userId && !isAdmin) {
      throw new ForbiddenError('Not authorized to update this order');
    }

    if (order.isPaid) {
      throw new BadRequestError('Order is already paid');
    }

    const updatedOrder = await this.orderRepository.markAsPaid(orderId, paymentData?.id);
    if (!updatedOrder) {
      throw new NotFoundError('Order');
    }
    return updatedOrder;
  }

  async getAllOrders(
    filter: FilterQuery<IOrder>,
    page: number,
    limit: number,
  ): Promise<PaginatedResult<IOrder>> {
    return this.orderRepository.findAllOrdersPaginated(filter, page, limit);
  }
}
