import mongoose from 'mongoose';

const requirementSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please provide requirement title'],
    trim: true
  },
  description: {
    type: String,
    required: [true, 'Please provide requirement description'],
    trim: true
  },
  budget: {
    type: Number,
    required: [true, 'Please provide budget'],
    min: 0
  },
  category: {
    type: String,
    required: [true, 'Please provide category'],
    trim: true
  },
  deadline: {
    type: Date,
    required: [true, 'Please provide deadline']
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Draft', 'Submitted', 'Admin Approved', 'Rejected'],
    default: 'Draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  approvedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  adminComments: {
    type: String,
    trim: true
  },
  submittedAt: {
    type: Date
  },
  approvedAt: {
    type: Date
  }
}, {
  timestamps: true
});

const Requirement = mongoose.model('Requirement', requirementSchema);

export default Requirement;
