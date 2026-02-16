import Proposal from '../models/Proposal.js';
import Requirement from '../models/Requirement.js';
import VendorRequest from '../models/VendorRequest.js';

/**
 * @desc    Get all proposals
 * @route   GET /api/proposals
 * @access  Private
 */
export const getProposals = async (req, res, next) => {
  try {
    const { requirementId, status, vendorId } = req.query;
    const filter = {};
    
    if (requirementId) filter.requirementId = requirementId;
    if (status) filter.status = status;
    if (vendorId) filter.vendorId = vendorId;
    
    // Vendors can only see their own proposals
    if (req.user.role === 'vendor') {
      const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
      if (vendorRequest) {
        filter.vendorId = vendorRequest._id;
      } else {
        return res.json({ success: true, count: 0, data: [] });
      }
    }
    
    const proposals = await Proposal.find(filter)
      .populate('requirementId', 'title budget category deadline')
      .populate('vendorId', 'vendorName companyName email')
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .populate('adminApprovedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: proposals.length,
      data: proposals
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single proposal
 * @route   GET /api/proposals/:id
 * @access  Private
 */
export const getProposal = async (req, res, next) => {
  try {
    const proposal = await Proposal.findById(req.params.id)
      .populate('requirementId')
      .populate('vendorId')
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .populate('adminApprovedBy', 'name email');

    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    // Vendors can only see their own proposals
    if (req.user.role === 'vendor') {
      const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
      if (!vendorRequest || proposal.vendorId.toString() !== vendorRequest._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }

    res.json({
      success: true,
      data: proposal
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new proposal
 * @route   POST /api/proposals
 * @access  Private (Vendor only)
 */
export const createProposal = async (req, res, next) => {
  try {
    const { requirementId, quotedAmount, deliveryTimeline, description, documents } = req.body;

    // Check if requirement exists and is approved
    const requirement = await Requirement.findById(requirementId);
    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    if (requirement.status !== 'Admin Approved') {
      return res.status(400).json({ message: 'Requirement must be approved by admin first' });
    }

    // Get vendor request for this user
    const vendorRequest = await VendorRequest.findOne({ userId: req.user.id });
    if (!vendorRequest || vendorRequest.status !== 'Approved') {
      return res.status(403).json({ message: 'Vendor must be approved to submit proposals' });
    }

    // Check if proposal already exists
    const existingProposal = await Proposal.findOne({
      requirementId,
      vendorId: vendorRequest._id
    });

    if (existingProposal) {
      return res.status(400).json({ message: 'Proposal already submitted for this requirement' });
    }

    const proposal = await Proposal.create({
      requirementId,
      vendorId: vendorRequest._id,
      userId: req.user.id,
      quotedAmount,
      deliveryTimeline,
      description,
      documents: documents || [],
      status: 'Submitted'
    });

    const populatedProposal = await Proposal.findById(proposal._id)
      .populate('requirementId')
      .populate('vendorId');

    res.status(201).json({
      success: true,
      data: populatedProposal
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update proposal (for procurement review)
 * @route   PUT /api/proposals/:id/review
 * @access  Private (Procurement/Admin)
 */
export const reviewProposal = async (req, res, next) => {
  try {
    const { action, comments } = req.body;
    const proposal = await Proposal.findById(req.params.id);

    if (!proposal) {
      return res.status(404).json({ message: 'Proposal not found' });
    }

    if (action === 'shortlist' && req.user.role === 'procurement') {
      proposal.status = 'Shortlisted';
      proposal.reviewedBy = req.user.id;
      proposal.reviewedAt = new Date();
      if (comments) proposal.procurementComments = comments;
    } else if (action === 'reject' && req.user.role === 'procurement') {
      proposal.status = 'Rejected';
      proposal.reviewedBy = req.user.id;
      proposal.reviewedAt = new Date();
      if (comments) proposal.procurementComments = comments;
    } else if (action === 'recommend' && req.user.role === 'procurement') {
      proposal.status = 'Recommended';
      proposal.reviewedBy = req.user.id;
      proposal.reviewedAt = new Date();
      if (comments) proposal.procurementComments = comments;
    } else if (action === 'approve' && req.user.role === 'admin') {
      proposal.status = 'Admin Approved';
      proposal.adminApprovedBy = req.user.id;
      proposal.approvedAt = new Date();
    } else {
      return res.status(403).json({ message: 'Invalid action or insufficient permissions' });
    }

    await proposal.save();

    const populatedProposal = await Proposal.findById(proposal._id)
      .populate('requirementId')
      .populate('vendorId');

    res.json({
      success: true,
      data: populatedProposal
    });
  } catch (error) {
    next(error);
  }
};
