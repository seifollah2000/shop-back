import Cart from '../models/Cart.model';
import { ICart } from '../interfaces/cart.interface';
import { BaseRepository } from './base.repository';

export class CartRepository extends BaseRepository<ICart> {
  constructor() {
    super(Cart);
  }

  async findByUser(userId: string): Promise<ICart | null> {
    return this.findOne({ user: userId });
  }

  async findByUserWithPopulate(userId: string): Promise<ICart | null> {
    return Cart.findOne({ user: userId }).populate(
      'items.product',
      'name price images stock slug',
    );
  }

  async clearCart(userId: string): Promise<ICart | null> {
    return this.update(userId, {
      $set: { items: [], totalPrice: 0 },
    });
  }

  async createCart(userId: string): Promise<ICart> {
    return this.create({
      user: userId as any,
      items: [],
      totalPrice: 0,
    } as Partial<ICart>);
  }

  async getOrCreateCart(userId: string): Promise<ICart> {
    let cart = await this.findByUser(userId);
    if (!cart) {
      cart = await this.createCart(userId);
    }
    return cart;
  }
}
