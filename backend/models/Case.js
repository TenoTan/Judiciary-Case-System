const mongoose = require('mongoose');

const RemarkSchema = new mongoose.Schema({
  text: String,
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  addedAt: { type: Date, default: Date.now }
});

const ReopenRequestSchema = new mongoose.Schema({
  status: { type: String, enum: ['None', 'Requested By User', 'Requested by Lawyer', 'Approved', 'Rejected'], default: 'None' },
  requestedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
});

const CaseSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  caseType: {
    type: String,
    required: true
  },
  status: {
    type: String,
    enum: ['Pending', 'Filed', 'In Progress', 'Evidence', 'Document Needed', 'Hearing Scheduled', 'Hearing', 'Closed'],
    default: 'Pending'
  },
  deadlines: [{
    title: { type: String, required: true },
    dueDate: { type: Date, required: true },
    completed: { type: Boolean, default: false }
  }],
  documentStatus: {
    type: String,
    enum: ['All Good', 'Pending Verification', 'Document Needed'],
    default: 'Document Needed'
  },
  reopenRequest: {
    type: ReopenRequestSchema,
    default: () => ({ status: 'None' })
  },
  remarks: [RemarkSchema],
  filedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignedLawyer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  assignedJudge: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  upcomingHearingDate: {
    type: Date
  },
  lastActivityDate: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Pre-save hook to update lastActivityDate when the case is modified
CaseSchema.pre('save', function(next) {
  this.lastActivityDate = Date.now();
  next();
});

module.exports = mongoose.model('Case', CaseSchema);
