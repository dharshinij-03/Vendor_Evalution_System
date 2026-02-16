import VendorRequest from '../models/VendorRequest.js';
import User from '../models/User.js';

/**
 * @desc    Get all vendor requests
 * @route   GET /api/vendor-requests
 * @access  Private
 */
export const getVendorRequests = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    
    // Vendors can only see their own request
    if (req.user.role === 'vendor') {
      filter.userId = req.user.id;
    }
    
    const requests = await VendorRequest.find(filter)
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .populate('adminApprovedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: requests.length,
      data: requests
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single vendor request
 * @route   GET /api/vendor-requests/:id
 * @access  Private
 */
export const getVendorRequest = async (req, res, next) => {
  try {
    const request = await VendorRequest.findById(req.params.id)
      .populate('userId', 'name email')
      .populate('reviewedBy', 'name email')
      .populate('adminApprovedBy', 'name email');

    if (!request) {
      return res.status(404).json({ message: 'Vendor request not found' });
    }

    // Vendors can only see their own request
    if (req.user.role === 'vendor' && request.userId?.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create vendor registration request
 * @route   POST /api/vendor-requests
 * @access  Public (for vendor registration)
 */
export const createVendorRequest = async (req, res, next) => {
  try {
    const {
      vendorName,
      companyName,
      email,
      password,
      phone,
      address,
      businessType,
      gstTaxId,
      documents
    } = req.body;

    // Validate password
    if (!password || password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    // Check if user/email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const existingRequest = await VendorRequest.findOne({ email });
    if (existingRequest) {
      return res.status(400).json({ message: 'Vendor request with this email already exists' });
    }

    // Create User account so vendor can log in immediately with their chosen password
    const vendorUser = await User.create({
      name: vendorName,
      email,
      password,
      role: 'vendor'
    });

    // Create VendorRequest linked to the new user
    const vendorRequest = await VendorRequest.create({
      vendorName,
      companyName,
      email,
      phone,
      address,
      businessType,
      gstTaxId,
      documents: documents || [],
      status: 'Pending Approval',
      userId: vendorUser._id
    });

    res.status(201).json({
      success: true,
      data: vendorRequest,
      message: 'Registration successful. You can now sign in with your email and password.'
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update vendor request (for procurement review)
 * @route   PUT /api/vendor-requests/:id/review
 * @access  Private (Procurement/Admin)
 */
export const reviewVendorRequest = async (req, res, next) => {
  try {
    const { action, rejectionReason } = req.body;
    const request = await VendorRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Vendor request not found' });
    }

    if (action === 'approve' && req.user.role === 'procurement') {
      request.status = 'Waiting Admin Approval';
      request.reviewedBy = req.user.id;
      request.reviewedAt = new Date();
    } else if (action === 'reject' && req.user.role === 'procurement') {
      request.status = 'Rejected';
      request.reviewedBy = req.user.id;
      request.reviewedAt = new Date();
      if (rejectionReason) request.rejectionReason = rejectionReason;
    } else if (action === 'approve' && req.user.role === 'admin') {
      if (request.status !== 'Waiting Admin Approval') {
        return res.status(400).json({ message: 'Request must be reviewed by procurement first' });
      }
      
      // User already exists from registration (created with vendor's password)
      let vendorUser = await User.findOne({ email: request.email });
      if (!vendorUser) {
        // Fallback: create user if not exists (e.g. legacy data)
        vendorUser = await User.create({
          name: request.vendorName,
          email: request.email,
          password: 'vendor123',
          role: 'vendor'
        });
      }
      
      request.status = 'Approved';
      request.userId = vendorUser._id;
      request.adminApprovedBy = req.user.id;
      request.approvedAt = new Date();
    } else if (action === 'reject' && req.user.role === 'admin') {
      request.status = 'Rejected';
      request.adminApprovedBy = req.user.id;
      request.approvedAt = new Date();
      if (rejectionReason) request.rejectionReason = rejectionReason;
    } else {
      return res.status(403).json({ message: 'Invalid action or insufficient permissions' });
    }

    await request.save();

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Link vendor request to user account
 * @route   PUT /api/vendor-requests/:id/link-user
 * @access  Private
 */
export const linkVendorRequestToUser = async (req, res, next) => {
  try {
    const request = await VendorRequest.findById(req.params.id);

    if (!request) {
      return res.status(404).json({ message: 'Vendor request not found' });
    }

    if (request.userId && request.userId.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Request already linked to another user' });
    }

    request.userId = req.user.id;
    await request.save();

    res.json({
      success: true,
      data: request
    });
  } catch (error) {
    next(error);
  }
};
