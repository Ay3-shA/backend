import express from 'express';
import {
  createProperty,
  getProperties,
  getProperty,
  updateProperty,
  deleteProperty
} from '../controllers/propertyController';
import { protect, authorize } from '../middleware/auth';
import { upload } from '../utils/cloudinary';

const router = express.Router();

router.route('/')
  .get(getProperties)
  .post(protect, authorize('owner'), upload.array('images', 10), createProperty);

router.route('/:id')
  .get(getProperty)
  .put(protect, authorize('owner'), upload.array('images', 10), updateProperty)
  .delete(protect, authorize('owner'), deleteProperty);

export default router;