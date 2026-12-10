import { Router } from 'express';
import {
  getCategories,
  getProductById,
  getProducts,
} from '../controllers/productController.js';
import { validatePositiveIdParam } from '../middleware/validateRequest.js';

const router = Router();

router.get('/', getProducts);
router.get('/categories', getCategories);
router.get('/:id', validatePositiveIdParam('id', 'product'), getProductById);

export default router;
