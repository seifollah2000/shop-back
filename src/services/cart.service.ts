import { CartRepository } from '../repositories/cart.repository';
import { ProductRepository } from '../repositories/product.repository';
import { BadRequestError } from '../errors/bad-request.error';
import { NotFoundError } from '../errors/not-found.error';
import {
  CartItemInput,
  UpdateCartItemInput,
  ICart,
} from '../interfaces/cart.interface';

export class CartService {
  private readonly cartRepository: CartRepository;
  private readonly productRepository: ProductRepository;

  constructor() {
    this.cartRepository = new CartRepository();
    this.productRepository = new ProductRepository();
  }

  async getCart(userId: string): Promise<ICart | null> {
    return this.cartRepository.findByUserWithPopulate(userId);
  }

  async addToCart(userId: string, input: CartItemInput): Promise<ICart> {
    const { productId, quantity = 1 } = input;

    const product = await this.productRepository.findById(productId);
    if (!product) {
      throw new NotFoundError('Product');
    }

    if (product.stock < 1) {
      throw new BadRequestError('Product is out of stock');
    }

    if (quantity > product.stock) {
      throw new BadRequestError(
        `Only ${product.stock} units available. Requested: ${quantity}`,
      );
    }

    const finalPrice =
      product.discountPrice !== null && product.discountPrice! < product.price
        ? product.discountPrice!
        : product.price;

    let cart = await this.cartRepository.getOrCreateCart(userId);

    const existingItemIndex = cart.items.findIndex(
      (item) => item.product.toString() === productId,
    );

    if (existingItemIndex > -1) {
      const newQuantity = cart.items[existingItemIndex].quantity + quantity;
      if (newQuantity > product.stock) {
        throw new BadRequestError(
          `Cannot add ${quantity} more. Only ${product.stock - cart.items[existingItemIndex].quantity} additional units available`,
        );
      }
      cart.items[existingItemIndex].quantity = newQuantity;
      cart.items[existingItemIndex].price = finalPrice;
    } else {
      cart.items.push({
        product: product._id,
        quantity,
        price: finalPrice,
      });
    }

    cart.calculateTotalPrice();
    await cart.save();

    const populatedCart = await this.cartRepository.findByUserWithPopulate(userId);
    return populatedCart || cart;
  }

  async updateCartItem(userId: string, itemId: string, input: UpdateCartItemInput): Promise<ICart> {
    const cart = await this.cartRepository.findByUser(userId);
    if (!cart) {
      throw new NotFoundError('Cart');
    }

    const item = (cart.items as any).id(itemId);
    if (!item) {
      throw new NotFoundError('Item');
    }

    const product = await this.productRepository.findById(item.product.toString());
    if (product && input.quantity > product.stock) {
      throw new BadRequestError(
        `Only ${product.stock} units available. Requested: ${input.quantity}`,
      );
    }

    item.quantity = input.quantity;
    cart.calculateTotalPrice();
    await cart.save();

    const populatedCart = await this.cartRepository.findByUserWithPopulate(userId);
    return populatedCart || cart;
  }

  async removeFromCart(userId: string, itemId: string): Promise<ICart> {
    const cart = await this.cartRepository.findByUser(userId);
    if (!cart) {
      throw new NotFoundError('Cart');
    }

    const item = (cart.items as any).id(itemId);
    if (!item) {
      throw new NotFoundError('Item');
    }

    item.deleteOne();
    cart.calculateTotalPrice();
    await cart.save();

    const populatedCart = await this.cartRepository.findByUserWithPopulate(userId);
    return populatedCart || cart;
  }

  async clearCart(userId: string): Promise<void> {
    const cart = await this.cartRepository.findByUser(userId);
    if (!cart) {
      throw new NotFoundError('Cart');
    }

    cart.items = [];
    cart.totalPrice = 0;
    await cart.save();
  }
}
