import Payment from '../models/Payment.js';
import Agreement from '../models/Agreement.js';
import VendorRequest from '../models/VendorRequest.js';

/**
 * @desc    Get all payments
 * @route   GET /api/payments
 * @access  Private
 */
export const getPayments = async (req, res, next) => {
  try {
    const { status, agreementId, vendorId } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (agreementId) filter.agreementId = agreementId;
    if (vendorId) filter.vendorId = vendorId;
    
    // Vendors can only see their own payments
    if (req.user.role === 'vendor') {
      const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
      if (vendorRequest) {
        filter.vendorId = vendorRequest._id;
      } else {
        return res.json({ success: true, count: 0, data: [] });
      }
    }
    
    const payments = await Payment.find(filter)
      .populate('agreementId')
      .populate('proposalId', 'quotedAmount description')
      .populate('vendorId', 'vendorName companyName email')
      .populate('initiatedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: payments.length,
      data: payments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single payment
 * @route   GET /api/payments/:id
 * @access  Private
 */
export const getPayment = async (req, res, next) => {
  try {
    const payment = await Payment.findById(req.params.id)
      .populate('agreementId')
      .populate('proposalId')
      .populate('vendorId')
      .populate('initiatedBy', 'name email');

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Vendors can only see their own payments
    if (req.user.role === 'vendor') {
      const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
      if (!vendorRequest || payment.vendorId.toString() !== vendorRequest._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json({
      success: true,
      data: payment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create payment (Admin only)
 * @route   POST /api/payments
 * @access  Private (Admin only)
 */
export const createPayment = async (req, res, next) => {
  try {
    const {
      agreementId,
      amount,
      transactionId,
      paymentDate,
      paymentMethod,
      notes
    } = req.body;

    // Check if agreement exists and is signed
    const agreement = await Agreement.findById(agreementId);
    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    if (agreement.status !== 'Signed') {
      return res.status(400).json({ message: 'Agreement must be signed before creating payment' });
    }

    const payment = await Payment.create({
      agreementId,
      proposalId: agreement.proposalId,
      vendorId: agreement.vendorId,
      amount,
      transactionId,
      paymentDate: paymentDate || new Date(),
      paymentMethod: paymentMethod || 'Bank Transfer',
      notes,
      initiatedBy: req.user.id,
      status: 'Pending'
    });

    const populatedPayment = await Payment.findById(payment._id)
      .populate('agreementId')
      .populate('proposalId')
      .populate('vendorId');

    res.status(201).json({
      success: true,
      data: populatedPayment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update payment status
 * @route   PUT /api/payments/:id
 * @access  Private (Admin only)
 */
export const updatePayment = async (req, res, next) => {
  try {
    const { status, transactionId, notes } = req.body;
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    if (status) {
      payment.status = status;
      if (status === 'Completed') {
        payment.completedAt = new Date();
      }
    }
    if (transactionId) payment.transactionId = transactionId;
    if (notes !== undefined) payment.notes = notes;

    await payment.save();

    const populatedPayment = await Payment.findById(payment._id)
      .populate('agreementId')
      .populate('proposalId')
      .populate('vendorId');

    res.json({
      success: true,
      data: populatedPayment
    });
  } catch (error) {
    next(error);
  }
};
