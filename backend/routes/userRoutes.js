const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Public route to fetch lists of specific roles
router.get('/role/:role', userController.getUsersByRole);

module.exports = router;
