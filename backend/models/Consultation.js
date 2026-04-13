const mongoose = require('mongoose');

const ConsultationSchema = new mongoose.Schema({
  citizenId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lawyerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['Requested', 'Approved', 'Denied'],
    default: 'Requested'
  },
  message: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('Consultation', ConsultationSchema);
