import express from 'express';
import {
  getProposals,
  getProposal,
  createProposal,
  reviewProposal
} from '../controllers/proposalController.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getProposals)
  .post(authorize('vendor'), createProposal);

router.get('/:id', getProposal);
router.put('/:id/review', authorize('procurement', 'admin'), reviewProposal);

export default router;
