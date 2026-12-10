import { Router } from 'express';
import { createOrder, getOrderById } from '../controllers/orderController.js';
import {
  validateOrderPayload,
  validatePositiveIdParam,
} from '../middleware/validateRequest.js';

const router = Router();

router.post('/', validateOrderPayload, createOrder);
router.get('/:id', validatePositiveIdParam('id', 'order'), getOrderById);

export default router;
