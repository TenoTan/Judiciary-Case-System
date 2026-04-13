const express = require('express');
const router = express.Router();
const activityController = require('../controllers/activityController');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/recent', activityController.getRecentActivities);
router.get('/case/:caseId', activityController.getActivitiesByCase);

module.exports = router;
