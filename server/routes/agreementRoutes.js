import express from 'express';
import {
  getAgreements,
  getAgreement,
  createAgreement,
  sendAgreement,
  acceptAgreement,
  signAgreement,
  requestNegotiation,
  updateAgreement
} from '../controllers/agreementController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getAgreements)
  .post(authorize('admin'), createAgreement);

router.get('/:id', getAgreement);
router.put('/:id', authorize('admin'), updateAgreement);
router.put('/:id/send', authorize('admin'), sendAgreement);
router.put('/:id/accept', authorize('vendor'), acceptAgreement);
router.put('/:id/sign', authorize('vendor'), signAgreement);
router.put('/:id/negotiate', authorize('vendor'), requestNegotiation);

export default router;
