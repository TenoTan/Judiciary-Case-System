const Document = require('../models/Document');
const Activity = require('../models/Activity');
const Case = require('../models/Case');

// Upload a document with Base64 payload
exports.uploadDocument = async (req, res) => {
  try {
    const { caseId, fileName, fileType, base64Data } = req.body;
    
    // Size check handled by express body limit usually, but good practice.
    const document = new Document({
      caseId,
      fileName,
      fileType,
      base64Data,
      uploadedBy: req.user.id,
      verificationStatus: 'Pending'
    });
    
    await document.save();

    // Trigger case metadata
    const caseItem = await Case.findById(caseId);
    if(caseItem) {
        caseItem.lastActivityDate = Date.now();
        caseItem.documentStatus = 'Pending Verification';
        caseItem.status = 'Document Needed'; // Force case to pause until verified
        caseItem.remarks.push({
          text: `Document '${fileName}' uploaded and awaits verification.`,
          addedBy: req.user.id
        });
        await caseItem.save();
    }

    // Log Activity
    const activity = new Activity({
      caseId,
      userId: req.user.id,
      actionType: 'Document Uploaded (Pending)',
      description: `Document "${fileName}" was uploaded. Pending Lawyer Verification.`
    });
    await activity.save();

    res.json(document);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

// Verify Document
exports.verifyDocument = async (req, res) => {
  try {
    if (req.user.role !== 'Lawyer') return res.status(403).json({ message: 'Unauthorized' });

    const docItem = await Document.findById(req.params.id);
    if (!docItem) return res.status(404).json({ message: 'Not found' });

    docItem.verificationStatus = 'Verified';
    docItem.verifiedBy = req.user.id;
    await docItem.save();

    const caseItem = await Case.findById(docItem.caseId);
    if(caseItem) {
      caseItem.lastActivityDate = Date.now();
      
      // Check if all documents are verified
      const pendingDocs = await Document.countDocuments({ caseId: caseItem._id, verificationStatus: 'Pending' });
      if (pendingDocs === 0) {
        caseItem.documentStatus = 'All Good';
        caseItem.status = 'Evidence'; // Unblock the case, set to Evidence
        // Mark deadline as completed
        caseItem.deadlines = caseItem.deadlines.map(d => 
          d.title === 'Evidence & Document Upload' ? { ...d.toObject(), completed: true } : d
        );
      }
      
      caseItem.remarks.push({
          text: `Document '${docItem.fileName}' was verified.`,
          addedBy: req.user.id
      });
      await caseItem.save();

      const activity = new Activity({
        caseId: caseItem._id,
        userId: req.user.id,
        actionType: 'Document Verified',
        description: `Lawyer verified document "${docItem.fileName}".`
      });
      await activity.save();
    }

    res.json(docItem);
  } catch(err) {
     console.error(err.message);
     res.status(500).send('Server Error');
  }
};

// Get documents by case
exports.getDocumentsByCase = async (req, res) => {
  try {
    const documents = await Document.find({ caseId: req.params.caseId })
      .populate('uploadedBy verifiedBy', 'name role');
    res.json(documents);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};
