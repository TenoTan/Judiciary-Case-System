const Consultation = require('../models/Consultation');
const User = require('../models/User');

exports.requestConsultation = async (req, res) => {
  try {
    const { lawyerId, message } = req.body;
    const citizenId = req.user.id;

    const consultation = new Consultation({
      citizenId,
      lawyerId,
      message
    });

    await consultation.save();
    res.status(201).json(consultation);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getConsultations = async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'Lawyer') query.lawyerId = req.user.id;
    else if (req.user.role === 'Public') query.citizenId = req.user.id;

    const consultations = await Consultation.find(query)
      .populate('citizenId lawyerId', 'name email role')
      .sort({ createdAt: -1 });
    
    res.json(consultations);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
