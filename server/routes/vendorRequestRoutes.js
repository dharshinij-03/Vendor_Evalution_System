import express from 'express';
import {
  getVendorRequests,
  getVendorRequest,
  createVendorRequest,
  reviewVendorRequest,
  linkVendorRequestToUser
} from '../controllers/vendorRequestController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.route('/')
  .get(protect, getVendorRequests)
  .post(createVendorRequest); // Public for vendor registration

router.get('/:id', protect, getVendorRequest);
router.put('/:id/review', protect, authorize('procurement', 'admin'), reviewVendorRequest);
router.put('/:id/link-user', protect, linkVendorRequestToUser);

export default router;
