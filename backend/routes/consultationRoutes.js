const express = require('express');
const router = express.Router();
const consultationController = require('../controllers/consultationController');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', consultationController.requestConsultation);
router.get('/', consultationController.getConsultations);

module.exports = router;
