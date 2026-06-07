import { body } from 'express-validator';

export const addToCartValidator = [
  body('productId')
    .notEmpty()
    .withMessage('Product ID is required')
    .isMongoId()
    .withMessage('Invalid product ID'),

  body('quantity')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1')
    .toInt(),
];

export const updateCartItemValidator = [
  body('quantity')
    .isInt({ min: 1 })
    .withMessage('Quantity must be at least 1')
    .toInt(),
];
