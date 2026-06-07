import { Request, Response } from 'express';
import { OrderService } from '../services/order.service';
import { asyncHandler } from '../utils/async-handler';
import { sendSuccess, sendPaginated } from '../utils/api-response';
import { HTTP_STATUS, PAGINATION } from '../constants';
import { parsePagination } from '../utils/helpers';

const orderService = new OrderService();

export const createOrder = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const order = await orderService.createOrder(userId, req.body);
  sendSuccess(res, { order }, HTTP_STATUS.CREATED);
});

export const getUserOrders = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const { page, limit } = parsePagination(
    req.query.page as string,
    req.query.limit as string,
  );

  const result = await orderService.getUserOrders(userId, page, limit);
  sendPaginated(res, result.data, result.pagination);
});

export const getOrderById = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const isAdmin = req.user!.isAdmin;
  const order = await orderService.getOrderById(req.params.id, userId, isAdmin);
  sendSuccess(res, { order });
});

export const updateOrderToPaid = asyncHandler(async (req: Request, res: Response) => {
  const userId = req.user!._id.toString();
  const isAdmin = req.user!.isAdmin;
  const order = await orderService.updateOrderToPaid(req.params.id, userId, isAdmin, req.body);
  sendSuccess(res, { order });
});

export const getAllOrders = asyncHandler(async (req: Request, res: Response) => {
  const { page, limit } = parsePagination(
    req.query.page as string,
    req.query.limit as string,
    PAGINATION.ADMIN_DEFAULT_LIMIT,
  );

  const filter: Record<string, any> = {};
  if (req.query.isPaid !== undefined) filter.isPaid = req.query.isPaid === 'true';
  if (req.query.isDelivered !== undefined) filter.isDelivered = req.query.isDelivered === 'true';

  const result = await orderService.getAllOrders(filter, page, limit);
  sendPaginated(res, result.data, result.pagination);
});
