import Vendor from '../models/Vendor.js';

/**
 * @desc    Get all vendors
 * @route   GET /api/vendors
 * @access  Private
 */
export const getVendors = async (req, res, next) => {
  try {
    const vendors = await Vendor.find().sort({ finalScore: -1, createdAt: -1 });
    
    res.json({
      success: true,
      count: vendors.length,
      data: vendors
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single vendor
 * @route   GET /api/vendors/:id
 * @access  Private
 */
export const getVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findById(req.params.id);

    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json({
      success: true,
      data: vendor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new vendor
 * @route   POST /api/vendors
 * @access  Private
 */
export const createVendor = async (req, res, next) => {
  try {
    const { name, category, contactEmail, performanceScore, deliveryScore, qualityScore } = req.body;

    const vendor = await Vendor.create({
      name,
      category,
      contactEmail,
      performanceScore,
      deliveryScore,
      qualityScore
    });

    res.status(201).json({
      success: true,
      data: vendor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update vendor
 * @route   PUT /api/vendors/:id
 * @access  Private
 */
export const updateVendor = async (req, res, next) => {
  try {
    const { name, category, contactEmail, performanceScore, deliveryScore, qualityScore } = req.body;

    const vendor = await Vendor.findByIdAndUpdate(
      req.params.id,
      {
        name,
        category,
        contactEmail,
        performanceScore,
        deliveryScore,
        qualityScore
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json({
      success: true,
      data: vendor
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete vendor
 * @route   DELETE /api/vendors/:id
 * @access  Private
 */
export const deleteVendor = async (req, res, next) => {
  try {
    const vendor = await Vendor.findByIdAndDelete(req.params.id);

    if (!vendor) {
      return res.status(404).json({ message: 'Vendor not found' });
    }

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get vendor statistics
 * @route   GET /api/vendors/stats/summary
 * @access  Private
 */
export const getVendorStats = async (req, res, next) => {
  try {
    const vendors = await Vendor.find();
    
    const totalVendors = vendors.length;
    const averageScore = vendors.length > 0
      ? Math.round(vendors.reduce((sum, v) => sum + v.finalScore, 0) / vendors.length)
      : 0;
    const highRiskVendors = vendors.filter(v => v.riskLevel === 'High Risk').length;
    
    // Get recent evaluations (last 5)
    const recentEvaluations = await Vendor.find()
      .sort({ createdAt: -1 })
      .limit(5)
      .select('name finalScore riskLevel createdAt');

    res.json({
      success: true,
      data: {
        totalVendors,
        averageScore,
        highRiskVendors,
        recentEvaluations
      }
    });
  } catch (error) {
    next(error);
  }
};
