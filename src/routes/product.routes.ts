import { Router } from 'express';
import {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../controllers/product.controller';
import { protect, admin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createProductValidator, updateProductValidator } from '../validators/product.validator';

const router = Router();

router
  .route('/')
  .get(getProducts)
  .post(protect, admin, validate(createProductValidator), createProduct);

router
  .route('/:id')
  .get(getProductById)
  .put(protect, admin, validate(updateProductValidator), updateProduct)
  .delete(protect, admin, deleteProduct);

export default router;
