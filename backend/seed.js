const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config();

const User = require('./models/User');
const Case = require('./models/Case');
const Activity = require('./models/Activity');
const Document = require('./models/Document');

mongoose.connect(process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/smart-justice-portal')
  .then(() => console.log('MongoDB Connected for Seeding'))
  .catch(err => console.error(err));

const seedDatabase = async () => {
  try {
    await User.deleteMany();
    await Case.deleteMany();
    await Activity.deleteMany();
    await Document.deleteMany();

    const salt = await bcrypt.genSalt(10);
    const password = await bcrypt.hash('123456', salt);

    const publicUser = await User.create({ name: 'John Doe', email: 'public@test.com', password, role: 'Public' });
    const lawyerUser = await User.create({ name: 'Harvey Specter', email: 'lawyer@test.com', password, role: 'Lawyer' });
    const judgeUser = await User.create({ name: 'Judge Judy', email: 'judge@test.com', password, role: 'Judge' });

    // Active Case (Activity within 2 days)
    const activeCase = await Case.create({
      title: 'Property Dispute - 101 Blvd',
      description: 'Dispute over land boundaries between neighbours.',
      caseType: 'Civil',
      status: 'In Progress',
      filedBy: publicUser._id,
      assignedLawyer: lawyerUser._id,
      assignedJudge: judgeUser._id,
      lastActivityDate: new Date()
    });

    await Activity.create({
      caseId: activeCase._id,
      userId: lawyerUser._id,
      actionType: 'Status Changed',
      description: 'Case status changed to In Progress.'
    });

    // Moderate Case (Activity 4 days ago)
    const moderateDate = new Date();
    moderateDate.setDate(moderateDate.getDate() - 4);
    
    const moderateCase = await Case.create({
      title: 'Corporate Fraud',
      description: 'Embezzlement in local tech startup.',
      caseType: 'Criminal',
      status: 'Evidence',
      filedBy: publicUser._id,
      assignedLawyer: lawyerUser._id,
      lastActivityDate: moderateDate
    });

    // Stalled Case (Activity 10 days ago)
    const stalledDate = new Date();
    stalledDate.setDate(stalledDate.getDate() - 10);
    
    const stalledCase = await Case.create({
      title: 'Minor Theft',
      description: 'Stolen bicycle.',
      caseType: 'Criminal',
      status: 'Filed',
      filedBy: publicUser._id,
      lastActivityDate: stalledDate
    });

    console.log('Database seeded! Password for all dummy users is: 123456');
    process.exit();
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedDatabase();
