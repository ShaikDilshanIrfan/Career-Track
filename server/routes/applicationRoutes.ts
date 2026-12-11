import { Router } from 'express';
import {
  createApplication,
  deleteApplication,
  getApplicationById,
  getApplications,
  getApplicationStats,
  updateApplication,
} from '../controllers/applicationController';

const router = Router();

router.get('/stats', getApplicationStats);
router.route('/').get(getApplications).post(createApplication);
router
  .route('/:id')
  .get(getApplicationById)
  .put(updateApplication)
  .delete(deleteApplication);

export default router;
