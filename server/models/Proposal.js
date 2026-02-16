import mongoose from 'mongoose';

const proposalSchema = new mongoose.Schema({
  requirementId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Requirement',
    required: true
  },
  vendorId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'VendorRequest',
    required: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  quotedAmount: {
    type: Number,
    required: [true, 'Please provide quoted amount'],
    min: 0
  },
  deliveryTimeline: {
    type: String,
    required: [true, 'Please provide delivery timeline'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide proposal description'],
    trim: true
  },
  documents: [{
    name: String,
    url: String,
    uploadedAt: { type: Date, default: Date.now }
  }],
  status: {
    type: String,
    enum: ['Submitted', 'Shortlisted', 'Rejected', 'Recommended', 'Admin Approved'],
    default: 'Submitted'
  },
  procurementComments: {
    type: String,
    trim: true
  },
  reviewedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adminApprovedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  reviewedAt: {
    type: Date
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const Proposal = mongoose.model('Proposal', proposalSchema);

export default Proposal;
