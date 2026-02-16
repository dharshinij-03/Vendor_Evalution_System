import Agreement from '../models/Agreement.js';
import Proposal from '../models/Proposal.js';
import VendorRequest from '../models/VendorRequest.js';

/**
 * @desc    Get all agreements
 * @route   GET /api/agreements
 * @access  Private
 */
export const getAgreements = async (req, res, next) => {
  try {
    const { status, vendorId } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (vendorId) filter.vendorId = vendorId;
    
    // Vendors can only see their own agreements
    if (req.user.role === 'vendor') {
      const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
      if (vendorRequest) {
        filter.vendorId = vendorRequest._id;
      } else {
        return res.json({ success: true, count: 0, data: [] });
      }
    }
    
    const agreements = await Agreement.find(filter)
      .populate('proposalId')
      .populate('requirementId', 'title budget category')
      .populate('vendorId', 'vendorName companyName email')
      .populate('createdBy', 'name email')
      .populate('negotiationComments.commentedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: agreements.length,
      data: agreements
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single agreement
 * @route   GET /api/agreements/:id
 * @access  Private
 */
export const getAgreement = async (req, res, next) => {
  try {
    const agreement = await Agreement.findById(req.params.id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId')
      .populate('createdBy', 'name email')
      .populate('negotiationComments.commentedBy', 'name email');

    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    // Vendors can only see their own agreements
    if (req.user.role === 'vendor') {
      const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
      if (!vendorRequest || agreement.vendorId.toString() !== vendorRequest._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json({
      success: true,
      data: agreement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create agreement (Admin only)
 * @route   POST /api/agreements
 * @access  Private (Admin only)
 */
export const createAgreement = async (req, res, next) => {
  try {
    const {
      proposalId,
      termsAndConditions,
      paymentTerms,
      deliveryTerms,
      validityPeriod
    } = req.body;

    // Check if proposal exists and is approved
    const proposal = await Proposal.findById(proposalId);
    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (proposal.status !== 'Admin Approved') {
      return res.status(400).json({ message: 'Proposal must be approved by admin first' });
    }

    // Check if agreement already exists
    const existingAgreement = await Agreement.findOne({ proposalId });
    if (existingAgreement) {
      return res.status(400).json({ message: 'Agreement already exists for this proposal' });
    }

    const agreement = await Agreement.create({
      proposalId,
      requirementId: proposal.requirementId,
      vendorId: proposal.vendorId,
      termsAndConditions,
      paymentTerms,
      deliveryTerms,
      validityPeriod,
      createdBy: req.user.id,
      status: 'Draft'
    });

    const populatedAgreement = await Agreement.findById(agreement._id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId');

    res.status(201).json({
      success: true,
      data: populatedAgreement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Send agreement to vendor
 * @route   PUT /api/agreements/:id/send
 * @access  Private (Admin only)
 */
export const sendAgreement = async (req, res, next) => {
  try {
    const agreement = await Agreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    if (agreement.status !== 'Draft') {
      return res.status(400).json({ message: 'Agreement must be in Draft status' });
    }

    agreement.status = 'Sent to Vendor';
    agreement.sentAt = new Date();
    await agreement.save();

    const populatedAgreement = await Agreement.findById(agreement._id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId');

    res.json({
      success: true,
      data: populatedAgreement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Vendor accepts agreement
 * @route   PUT /api/agreements/:id/accept
 * @access  Private (Vendor only)
 */
export const acceptAgreement = async (req, res, next) => {
  try {
    const { signatureName } = req.body;
    const agreement = await Agreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    if (agreement.status !== 'Sent to Vendor' && agreement.status !== 'Negotiation Requested') {
      return res.status(400).json({ message: 'Agreement is not available for acceptance' });
    }

    // Verify vendor ownership
    const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
    if (!vendorRequest || agreement.vendorId.toString() !== vendorRequest._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    agreement.status = 'Accepted';
    agreement.vendorSignature = {
      name: signatureName,
      date: new Date()
    };
    await agreement.save();

    const populatedAgreement = await Agreement.findById(agreement._id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId');

    res.json({
      success: true,
      data: populatedAgreement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Vendor signs agreement
 * @route   PUT /api/agreements/:id/sign
 * @access  Private (Vendor only)
 */
export const signAgreement = async (req, res, next) => {
  try {
    const agreement = await Agreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    if (agreement.status !== 'Accepted') {
      return res.status(400).json({ message: 'Agreement must be accepted before signing' });
    }

    // Verify vendor ownership
    const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
    if (!vendorRequest || agreement.vendorId.toString() !== vendorRequest._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    agreement.status = 'Signed';
    agreement.signedAt = new Date();
    await agreement.save();

    const populatedAgreement = await Agreement.findById(agreement._id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId');

    res.json({
      success: true,
      data: populatedAgreement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Request negotiation
 * @route   PUT /api/agreements/:id/negotiate
 * @access  Private (Vendor only)
 */
export const requestNegotiation = async (req, res, next) => {
  try {
    const { comment } = req.body;
    const agreement = await Agreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    if (agreement.status !== 'Sent to Vendor') {
      return res.status(400).json({ message: 'Agreement is not available for negotiation' });
    }

    // Verify vendor ownership
    const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
    if (!vendorRequest || agreement.vendorId.toString() !== vendorRequest._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    agreement.status = 'Negotiation Requested';
    agreement.negotiationComments.push({
      comment,
      commentedBy: req.user.id
    });
    await agreement.save();

    const populatedAgreement = await Agreement.findById(agreement._id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId')
      .populate('negotiationComments.commentedBy', 'name email');

    res.json({
      success: true,
      data: populatedAgreement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update agreement (Admin only)
 * @route   PUT /api/agreements/:id
 * @access  Private (Admin only)
 */
export const updateAgreement = async (req, res, next) => {
  try {
    const { termsAndConditions, paymentTerms, deliveryTerms, validityPeriod } = req.body;
    const agreement = await Agreement.findById(req.params.id);

    if (!agreement) {
      return res.status(404).json({ message: 'Agreement not found' });
    }

    if (termsAndConditions) agreement.termsAndConditions = termsAndConditions;
    if (paymentTerms) agreement.paymentTerms = paymentTerms;
    if (deliveryTerms) agreement.deliveryTerms = deliveryTerms;
    if (validityPeriod) agreement.validityPeriod = validityPeriod;

    // If updating after negotiation, reset status
    if (agreement.status === 'Negotiation Requested') {
      agreement.status = 'Sent to Vendor';
    }

    await agreement.save();

    const populatedAgreement = await Agreement.findById(agreement._id)
      .populate('proposalId')
      .populate('requirementId')
      .populate('vendorId');

    res.json({
      success: true,
      data: populatedAgreement
    });
  } catch (error) {
    next(error);
  }
};
