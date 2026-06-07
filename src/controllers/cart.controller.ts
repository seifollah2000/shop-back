import { Request, Response } from 'express';
import { CartService } from '../services/cart.service';
import { asyncHandler } from '../utils/async-handler';
import { sendSuccess } from '../utils/api-response';

const cartService = new CartService();

export const getCart = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const cart = await cartService.getCart(userId);

  if (!cart) {
    return sendSuccess(res, { cart: { items: [], totalPrice: 0 } });
  }

  sendSuccess(res, { cart });
});

export const addToCart = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const { productId, quantity } = req.body;
  const cart = await cartService.addToCart(userId, { productId, quantity });
  sendSuccess(res, { cart });
});

export const updateCartItem = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const { itemId } = req.params;
  const { quantity } = req.body;
  const cart = await cartService.updateCartItem(userId, itemId, { quantity });
  sendSuccess(res, { cart });
});

export const removeFromCart = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const { itemId } = req.params;
  const cart = await cartService.removeFromCart(userId, itemId);
  sendSuccess(res, { cart });
});

export const clearCart = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  await cartService.clearCart(userId);
  sendSuccess(res, { message: 'Cart cleared', cart: { items: [], totalPrice: 0 } });
});
