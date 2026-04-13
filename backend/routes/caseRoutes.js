const express = require('express');
const router = express.Router();
const caseController = require('../controllers/caseController');
const auth = require('../middleware/auth');

router.get('/stats', caseController.getCaseStats);
router.get('/track/:id', caseController.trackCase);

router.use(auth);

router.get('/all', caseController.getAllCases);
router.get('/', caseController.getCases);
router.get('/:id', caseController.getCaseById);
router.post('/', caseController.createCase);
router.put('/:id', caseController.updateCase);

router.post('/:id/request-reopen', caseController.requestReopen);
router.post('/:id/approve-reopen', caseController.approveReopen);
router.post('/:id/approve', caseController.approveCase);
router.post('/:id/schedule-hearing', caseController.scheduleHearing);

module.exports = router;
