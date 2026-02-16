import mongoose from 'mongoose';

const agreementSchema = new mongoose.Schema({
  proposalId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Proposal',
    required: true,
    unique: true
  },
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
  termsAndConditions: {
    type: String,
    required: [true, 'Please provide terms and conditions'],
    trim: true
  },
  paymentTerms: {
    type: String,
    required: [true, 'Please provide payment terms'],
    trim: true
  },
  deliveryTerms: {
    type: String,
    required: [true, 'Please provide delivery terms'],
    trim: true
  },
  validityPeriod: {
    type: Number,
    required: [true, 'Please provide validity period in days'],
    min: 1
  },
  status: {
    type: String,
    enum: ['Draft', 'Sent to Vendor', 'Negotiation Requested', 'Accepted', 'Signed', 'Rejected'],
    default: 'Draft'
  },
  vendorSignature: {
    name: String,
    date: Date
  },
  negotiationComments: [{
    comment: String,
    commentedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    commentedAt: { type: Date, default: Date.now }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  sentAt: {
    type: Date
  },
  signedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const Agreement = mongoose.model('Agreement', agreementSchema);

export default Agreement;
