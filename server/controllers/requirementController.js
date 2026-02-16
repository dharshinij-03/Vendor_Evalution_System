import Requirement from '../models/Requirement.js';

/**
 * @desc    Get all requirements
 * @route   GET /api/requirements
 * @access  Private
 */
export const getRequirements = async (req, res, next) => {
  try {
    const { status, createdBy } = req.query;
    const filter = {};
    
    if (status) filter.status = status;
    if (createdBy) filter.createdBy = createdBy;
    
    // Vendors can only see Admin Approved requirements
    if (req.user.role === 'vendor') {
      filter.status = 'Admin Approved';
    }
    
    const requirements = await Requirement.find(filter)
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: requirements.length,
      data: requirements
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single requirement
 * @route   GET /api/requirements/:id
 * @access  Private
 */
export const getRequirement = async (req, res, next) => {
  try {
    const requirement = await Requirement.findById(req.params.id)
      .populate('createdBy', 'name email')
      .populate('approvedBy', 'name email');

    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    // Vendors can only see Admin Approved requirements
    if (req.user.role === 'vendor' && requirement.status !== 'Admin Approved') {
      return res.status(403).json({ message: 'Access denied' });
    }

    res.json({
      success: true,
      data: requirement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Create new requirement
 * @route   POST /api/requirements
 * @access  Private (Procurement only)
 */
export const createRequirement = async (req, res, next) => {
  try {
    const { title, description, budget, category, deadline, priority } = req.body;

    const requirement = await Requirement.create({
      title,
      description,
      budget,
      category,
      deadline,
      priority,
      createdBy: req.user.id,
      status: 'Draft'
    });

    res.status(201).json({
      success: true,
      data: requirement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update requirement
 * @route   PUT /api/requirements/:id
 * @access  Private
 */
export const updateRequirement = async (req, res, next) => {
  try {
    const { title, description, budget, category, deadline, priority, status } = req.body;

    const requirement = await Requirement.findById(req.params.id);

    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    // Only creator can update Draft/Submitted, Admin can approve/reject
    if (requirement.status !== 'Draft' && requirement.status !== 'Submitted' && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Cannot update requirement in current status' });
    }

    if (title) requirement.title = title;
    if (description) requirement.description = description;
    if (budget) requirement.budget = budget;
    if (category) requirement.category = category;
    if (deadline) requirement.deadline = deadline;
    if (priority) requirement.priority = priority;

    // Status transitions
    if (status === 'Submitted' && requirement.status === 'Draft') {
      requirement.status = 'Submitted';
      requirement.submittedAt = new Date();
    } else if (status === 'Admin Approved' && req.user.role === 'admin') {
      requirement.status = 'Admin Approved';
      requirement.approvedBy = req.user.id;
      requirement.approvedAt = new Date();
    } else if (status === 'Rejected' && req.user.role === 'admin') {
      requirement.status = 'Rejected';
    }

    if (req.body.adminComments) {
      requirement.adminComments = req.body.adminComments;
    }

    await requirement.save();

    res.json({
      success: true,
      data: requirement
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete requirement
 * @route   DELETE /api/requirements/:id
 * @access  Private
 */
export const deleteRequirement = async (req, res, next) => {
  try {
    const requirement = await Requirement.findById(req.params.id);

    if (!requirement) {
      return res.status(404).json({ message: 'Requirement not found' });
    }

    // Only creator can delete Draft requirements
    if (requirement.status !== 'Draft' || requirement.createdBy.toString() !== req.user.id.toString()) {
      return res.status(403).json({ message: 'Cannot delete this requirement' });
    }

    await requirement.deleteOne();

    res.json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};
