import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from '../controllers/cart.controller';
import { protect } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { addToCartValidator, updateCartItemValidator } from '../validators/cart.validator';

const router = Router();

router.use(protect);

router
  .route('/')
  .get(getCart)
  .post(validate(addToCartValidator), addToCart)
  .delete(clearCart);

router
  .route('/:itemId')
  .put(validate(updateCartItemValidator), updateCartItem)
  .delete(removeFromCart);

export default router;
