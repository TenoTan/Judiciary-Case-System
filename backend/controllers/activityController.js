const Activity = require('../models/Activity');

// Get all activities for a case
exports.getActivitiesByCase = async (req, res) => {
  try {
    const activities = await Activity.find({ caseId: req.params.caseId })
      .populate('userId', 'name role')
      .sort({ createdAt: -1 });
    res.json(activities);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Get recent activities for dashboard
exports.getRecentActivities = async (req, res) => {
  try {
    const activities = await Activity.find()
      .populate('userId', 'name role')
      .populate('caseId', 'title')
      .sort({ createdAt: -1 })
      .limit(10);
    res.json(activities);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
