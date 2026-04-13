const express = require('express');
const router = express.Router();
const documentController = require('../controllers/documentController');
const auth = require('../middleware/auth');

router.use(auth);

router.post('/', documentController.uploadDocument);
router.get('/case/:caseId', documentController.getDocumentsByCase);
router.post('/:id/verify', documentController.verifyDocument);

module.exports = router;
