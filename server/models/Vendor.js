import mongoose from 'mongoose';

const vendorSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide vendor name'],
    trim: true
  },
  category: {
    type: String,
    required: [true, 'Please provide category'],
    trim: true
  },
  contactEmail: {
    type: String,
    required: [true, 'Please provide contact email'],
    trim: true,
    lowercase: true
  },
  performanceScore: {
    type: Number,
    required: [true, 'Please provide performance score'],
    min: 0,
    max: 100
  },
  deliveryScore: {
    type: Number,
    required: [true, 'Please provide delivery score'],
    min: 0,
    max: 100
  },
  qualityScore: {
    type: Number,
    required: [true, 'Please provide quality score'],
    min: 0,
    max: 100
  },
  finalScore: {
    type: Number,
    default: 0
  },
  riskLevel: {
    type: String,
    enum: ['Low Risk', 'Medium Risk', 'High Risk'],
    default: 'Medium Risk'
  }
}, {
  timestamps: true
});

// Calculate final score and risk level before saving
vendorSchema.pre('save', function(next) {
  // Calculate final score: average of performance, delivery, and quality scores
  this.finalScore = Math.round(
    (this.performanceScore + this.deliveryScore + this.qualityScore) / 3
  );
  
  // Determine risk level based on final score
  if (this.finalScore < 50) {
    this.riskLevel = 'High Risk';
  } else if (this.finalScore >= 50 && this.finalScore <= 75) {
    this.riskLevel = 'Medium Risk';
  } else {
    this.riskLevel = 'Low Risk';
  }
  
  next();
});

const Vendor = mongoose.model('Vendor', vendorSchema);

export default Vendor;
