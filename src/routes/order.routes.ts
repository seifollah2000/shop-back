import { Router } from 'express';
import {
  createOrder,
  getUserOrders,
  getOrderById,
  updateOrderToPaid,
  getAllOrders,
} from '../controllers/order.controller';
import { protect, admin } from '../middleware/auth.middleware';
import { validate } from '../middleware/validate.middleware';
import { createOrderValidator } from '../validators/order.validator';

const router = Router();

router.use(protect);

router
  .route('/')
  .post(validate(createOrderValidator), createOrder)
  .get(getUserOrders);

router.get('/admin/all', admin, getAllOrders);

router.get('/:id', getOrderById);
router.put('/:id/pay', updateOrderToPaid);

export default router;
