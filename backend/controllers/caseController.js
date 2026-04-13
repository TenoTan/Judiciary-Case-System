const Case = require('../models/Case');
const Activity = require('../models/Activity');

exports.getCases = async (req, res) => {
  try {
    const { role, id } = req.user;
    let query = {};
    if (role === 'Lawyer') query = { assignedLawyer: id };
    if (role === 'Public') query = { filedBy: id };
    if (role === 'Judge') query = { assignedJudge: id };

    const cases = await Case.find(query).populate('filedBy assignedLawyer assignedJudge', 'name email role').sort({ createdAt: -1 });
    res.json(cases);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getAllCases = async (req, res) => {
  try {
    if (req.user.role === 'Public') return res.status(403).json({ message: 'Unauthorized' });
    const cases = await Case.find({}).populate('filedBy assignedLawyer assignedJudge', 'name email role').sort({ createdAt: -1 });
    res.json(cases);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.getCaseStats = async (req, res) => {
  try {
    const total = await Case.countDocuments();
    const pending = await Case.countDocuments({ status: { $in: ['Filed', 'In Progress', 'Evidence', 'Document Needed', 'Hearing'] } });
    const closed = await Case.countDocuments({ status: 'Closed' });
    
    // Fetch recent 4 cases to display dynamically on the public portal instead of hardcoded
    const recent = await Case.find().sort({ createdAt: -1 }).limit(4).select('_id caseType status');
    
    res.json({ total, pending, closed, recent });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
}

exports.trackCase = async (req, res) => {
  try {
    // Public tracking only exposes status and limited info
    const caseItem = await Case.findById(req.params.id)
      .select('_id title caseType status upcomingHearingDate lastActivityDate documentStatus');
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });
    res.json(caseItem);
  } catch (err) {
    return res.status(404).json({ message: 'Invalid Format or Case Not Found' });
  }
};

exports.getCaseById = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id)
       .populate('filedBy assignedLawyer assignedJudge', 'name email role')
       .populate('remarks.addedBy', 'name role');
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });
    res.json(caseItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.createCase = async (req, res) => {
  try {
    const { title, description, caseType, assignedLawyer } = req.body;
    
    // Assign to explicitly picked lawyer, but find an unseeded judge
    const User = require('../models/User');
    const availableJudge = await User.findOne({ role: 'Judge', isSeeded: false }).sort({ createdAt: -1 });

    const newCase = new Case({
      title,
      description,
      caseType,
      assignedLawyer: assignedLawyer || null,
      assignedJudge: availableJudge ? availableJudge._id : null,
      filedBy: req.user.id
    });
    const savedCase = await newCase.save();

    const activity = new Activity({
      caseId: savedCase._id,
      userId: req.user.id,
      actionType: 'Case Filed',
      description: `Case "${title}" was filed.`
    });
    await activity.save();

    res.json(savedCase);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.updateCase = async (req, res) => {
  try {
    const { status, assignedLawyer, assignedJudge, newRemark } = req.body;
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });

    // Restrict Logic: Judge can only change Status if documents not pending verification
    if (status && status !== caseItem.status) {
       if (req.user.role === 'Lawyer') {
          return res.status(403).json({ message: 'Lawyers cannot manually change case status.' });
       }
       if (caseItem.documentStatus === 'Pending Verification' && status === 'Closed') {
         return res.status(400).json({ message: 'Cannot close case with unverified documents.' });
       }
       
       // Only judge handles reopen
       if (caseItem.status === 'Closed' && status !== 'Closed' && req.user.role !== 'Judge') {
          return res.status(403).json({ message: 'Only a Judge can reopen a closed case directly.' });
       }

       if (caseItem.reopenRequest?.status === 'Approved') {
          caseItem.reopenRequest.status = 'None';
       }

       caseItem.status = status;
       
       // Activity Log
       const statusAct = new Activity({
         caseId: caseItem._id, userId: req.user.id, actionType: 'Status Changed', description: `Case status changed to ${status}.`
       });
       await statusAct.save();
    }

    if (assignedLawyer) caseItem.assignedLawyer = assignedLawyer;
    if (assignedJudge) caseItem.assignedJudge = assignedJudge;
    
    if (newRemark) {
      caseItem.remarks.push({ text: newRemark, addedBy: req.user.id });
      const remAct = new Activity({
         caseId: caseItem._id, userId: req.user.id, actionType: 'Remark Added', description: newRemark
       });
       await remAct.save();
    }

    await caseItem.save();
    res.json(caseItem);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
};

exports.requestReopen = async (req, res) => {
  try {
     const caseItem = await Case.findById(req.params.id);
     
     if (req.user.role === 'Public') {
        caseItem.reopenRequest = { status: 'Requested By User', requestedBy: req.user.id };
     } else if (req.user.role === 'Lawyer') {
        // If lawyer clicks, it escalates to the judge directly
        caseItem.reopenRequest = { status: 'Requested by Lawyer', requestedBy: req.user.id };
     }

     const reqAct = new Activity({
         caseId: caseItem._id, userId: req.user.id, actionType: 'Reopen Requested', description: `User requested case to be reopened.`
     });
     await reqAct.save();
     await caseItem.save();
     res.json(caseItem);

  } catch (err) {
     console.error(err.message);
     res.status(500).send('Server Error');
  }
};

exports.approveReopen = async (req, res) => {
   try {
      const caseItem = await Case.findById(req.params.id);
      
      if (req.user.role === 'Lawyer') {
         // Lawyer approves the User's request -> Escalate to Judge
         if (caseItem.reopenRequest.status !== 'Requested By User') return res.status(400).json({msg: 'Invalid state'});
         caseItem.reopenRequest.status = 'Requested by Lawyer';
         
         const aAct = new Activity({ caseId: caseItem._id, userId: req.user.id, actionType: 'Lawyer Escalate', description: 'Lawyer forwarded reopen request to Judge.' });
         await aAct.save();
      } else if (req.user.role === 'Judge') {
         caseItem.status = 'Filed'; // Reopened
         caseItem.reopenRequest.status = 'Approved';
         
         const aAct = new Activity({ caseId: caseItem._id, userId: req.user.id, actionType: 'Judge Approved', description: 'Judge reopened the case.' });
         await aAct.save();
      }

      await caseItem.save();
      res.json(caseItem);
   } catch(err) {
     console.error(err.message);
     res.status(500).send('Server Error');
  }
}

exports.approveCase = async (req, res) => {
  try {
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });
    
    if (req.user.role !== 'Lawyer') return res.status(403).json({ message: 'Unauthorized' });
    
    caseItem.status = 'Filed';
    
    const oneWeekFromNow = new Date();
    oneWeekFromNow.setDate(oneWeekFromNow.getDate() + 7);
    
    caseItem.deadlines.push({
      title: 'Evidence & Document Upload',
      dueDate: oneWeekFromNow
    });
    
    await caseItem.save();
    
    const activity = new Activity({
      caseId: caseItem._id, userId: req.user.id, actionType: 'Case Approved', description: 'Lawyer approved case. Added 1-week deadline for documents.'
    });
    await activity.save();
    res.json(caseItem);
  } catch(err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
}

exports.scheduleHearing = async (req, res) => {
  try {
    const { hearingDate } = req.body;
    const caseItem = await Case.findById(req.params.id);
    if (!caseItem) return res.status(404).json({ message: 'Case not found' });
    
    if (req.user.role !== 'Judge') return res.status(403).json({ message: 'Unauthorized' });
    
    caseItem.status = 'Hearing Scheduled';
    caseItem.upcomingHearingDate = hearingDate;
    
    // clear previous hearing deadlines if they exist, or just append
    caseItem.deadlines = caseItem.deadlines.map(d => d.title === 'Court Hearing' ? { ...d.toObject(), completed: true } : d);
    caseItem.deadlines.push({
      title: 'Court Hearing',
      dueDate: hearingDate
    });
    
    await caseItem.save();
    
    const activity = new Activity({
      caseId: caseItem._id, userId: req.user.id, actionType: 'Hearing Scheduled', description: `Judge scheduled hearing for ${new Date(hearingDate).toLocaleDateString()}.`
    });
    await activity.save();
    res.json(caseItem);
  } catch(err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
}

