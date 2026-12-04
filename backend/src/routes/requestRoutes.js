import { Router } from 'express';
import { executeRequest, rerunRequest } from '../controllers/requestController.js';
import { protect } from '../middleware/authMiddleware.js';
const router = Router();
router.post('/execute', protect, executeRequest);
export default router;
