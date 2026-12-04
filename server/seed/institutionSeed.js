
require('dotenv').config();

const mongoose = require('mongoose');
const Institution = require('../models/Institution');

// Institution seed data
// Existing records are preserved using $setOnInsert.
// This is a starter dataset, not an exhaustive national directory.

const institutions = [

  // ==========================================
  // TELANGANA
  // ==========================================

  {
    name: 'Osmania University',
    type: 'UNIVERSITY',
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    aliases: ['OU', 'Osmania University Hyderabad'],
  },
  {
    name: 'Jawaharlal Nehru Technological University Hyderabad',
    type: 'UNIVERSITY',
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    aliases: ['JNTUH', 'JNTU Hyderabad'],
  },
  {
    name: 'University of Hyderabad',
    type: 'UNIVERSITY',
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    aliases: ['UOH', 'Hyderabad Central University', 'HCU'],
  },
  {
    name: 'Kaloji Narayana Rao University of Health Sciences',
    type: 'UNIVERSITY',
    location: { city: 'Warangal', state: 'Telangana', country: 'India' },
    aliases: ['KNRUHS'],
  },
  {
    name: 'Nizam Institute of Medical Sciences',
    type: 'HOSPITAL',
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    aliases: ['NIMS Hyderabad'],
  },
  {
    name: 'Osmania Medical College',
    type: 'COLLEGE',
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    aliases: ['OMC'],
  },
  {
    name: 'Gandhi Medical College',
    type: 'COLLEGE',
    location: { city: 'Secunderabad', state: 'Telangana', country: 'India' },
    aliases: ['GMC Secunderabad'],
  },
  {
    name: 'Kakatiya Medical College',
    type: 'COLLEGE',
    location: { city: 'Warangal', state: 'Telangana', country: 'India' },
    aliases: ['KMC Warangal'],
  },
  {
    name: 'All India Institute of Medical Sciences Bibinagar',
    type: 'COLLEGE',
    location: { city: 'Bibinagar', state: 'Telangana', country: 'India' },
    aliases: ['AIIMS Bibinagar'],
  },
  {
    name: 'Telangana State Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Hyderabad', state: 'Telangana', country: 'India' },
    aliases: ['TSMC'],
  },

  // ==========================================
  // ANDHRA PRADESH
  // ==========================================

  {
    name: 'Andhra University',
    type: 'UNIVERSITY',
    location: { city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['AU Visakhapatnam'],
  },
  {
    name: 'Sri Venkateswara University',
    type: 'UNIVERSITY',
    location: { city: 'Tirupati', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['SVU'],
  },
  {
    name: 'Dr YSR University of Health Sciences',
    type: 'UNIVERSITY',
    location: { city: 'Vijayawada', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['YSRUHS', 'Dr NTR University of Health Sciences'],
  },
  {
    name: 'Andhra Medical College',
    type: 'COLLEGE',
    location: { city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['AMC Visakhapatnam'],
  },
  {
    name: 'Guntur Medical College',
    type: 'COLLEGE',
    location: { city: 'Guntur', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['GMC Guntur'],
  },
  {
    name: 'Kurnool Medical College',
    type: 'COLLEGE',
    location: { city: 'Kurnool', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['KMC Kurnool'],
  },
  {
    name: 'Sri Venkateswara Medical College',
    type: 'COLLEGE',
    location: { city: 'Tirupati', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['SVMC Tirupati'],
  },
  {
    name: 'All India Institute of Medical Sciences Mangalagiri',
    type: 'COLLEGE',
    location: { city: 'Mangalagiri', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['AIIMS Mangalagiri'],
  },
  {
    name: 'Andhra Pradesh Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Vijayawada', state: 'Andhra Pradesh', country: 'India' },
    aliases: ['APMC'],
  },

  // ==========================================
  // TAMIL NADU
  // ==========================================

  {
    name: 'Amrita Vishwa Vidyapeetham',
    type: 'UNIVERSITY',
    location: { city: 'Coimbatore', state: 'Tamil Nadu', country: 'India' },
    aliases: ['Amrita University', 'Amrita Coimbatore'],
  },
  {
    name: 'Anna University',
    type: 'UNIVERSITY',
    location: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['AU Chennai'],
  },
  {
    name: 'University of Madras',
    type: 'UNIVERSITY',
    location: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['Madras University'],
  },
  {
    name: 'Bharathiar University',
    type: 'UNIVERSITY',
    location: { city: 'Coimbatore', state: 'Tamil Nadu', country: 'India' },
    aliases: ['BU Coimbatore'],
  },
  {
    name: 'The Tamil Nadu Dr MGR Medical University',
    type: 'UNIVERSITY',
    location: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['TNMGRMU', 'Tamil Nadu Dr MGR Medical University'],
  },
  {
    name: 'Madras Medical College',
    type: 'COLLEGE',
    location: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['MMC Chennai'],
  },
  {
    name: 'Stanley Medical College',
    type: 'COLLEGE',
    location: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['SMC Chennai'],
  },
  {
    name: 'Coimbatore Medical College',
    type: 'COLLEGE',
    location: { city: 'Coimbatore', state: 'Tamil Nadu', country: 'India' },
    aliases: ['CMC Coimbatore'],
  },
  {
    name: 'Madurai Medical College',
    type: 'COLLEGE',
    location: { city: 'Madurai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['MMC Madurai'],
  },
  {
    name: 'Tamil Nadu Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
    aliases: ['TNMC'],
  },
  {
    name: 'Jawaharlal Institute of Postgraduate Medical Education and Research',
    type: 'HOSPITAL',
    location: { city: 'Puducherry', state: 'Puducherry', country: 'India' },
    aliases: ['JIPMER'],
  },

  // ==========================================
  // KARNATAKA
  // ==========================================

  {
    name: 'Bangalore University',
    type: 'UNIVERSITY',
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    aliases: ['BU Bangalore'],
  },
  {
    name: 'Rajiv Gandhi University of Health Sciences',
    type: 'UNIVERSITY',
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    aliases: ['RGUHS'],
  },
  {
    name: 'Mysore University',
    type: 'UNIVERSITY',
    location: { city: 'Mysuru', state: 'Karnataka', country: 'India' },
    aliases: ['University of Mysore'],
  },
  {
    name: 'Manipal Academy of Higher Education',
    type: 'UNIVERSITY',
    location: { city: 'Manipal', state: 'Karnataka', country: 'India' },
    aliases: ['MAHE', 'Manipal University'],
  },
  {
    name: 'Bangalore Medical College and Research Institute',
    type: 'COLLEGE',
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    aliases: ['BMCRI'],
  },
  {
    name: 'Mysore Medical College and Research Institute',
    type: 'COLLEGE',
    location: { city: 'Mysuru', state: 'Karnataka', country: 'India' },
    aliases: ['MMCRI'],
  },
  {
    name: 'Kasturba Medical College Manipal',
    type: 'COLLEGE',
    location: { city: 'Manipal', state: 'Karnataka', country: 'India' },
    aliases: ['KMC Manipal'],
  },
  {
    name: 'Kasturba Medical College Mangalore',
    type: 'COLLEGE',
    location: { city: 'Mangaluru', state: 'Karnataka', country: 'India' },
    aliases: ['KMC Mangalore'],
  },
  {
    name: 'Karnataka Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Bengaluru', state: 'Karnataka', country: 'India' },
    aliases: ['KMC Karnataka'],
  },

  // ==========================================
  // KERALA
  // ==========================================

  {
    name: 'Kerala University of Health Sciences',
    type: 'UNIVERSITY',
    location: { city: 'Thrissur', state: 'Kerala', country: 'India' },
    aliases: ['KUHS'],
  },
  {
    name: 'University of Kerala',
    type: 'UNIVERSITY',
    location: { city: 'Thiruvananthapuram', state: 'Kerala', country: 'India' },
    aliases: ['Kerala University'],
  },
  {
    name: 'Government Medical College Thiruvananthapuram',
    type: 'COLLEGE',
    location: { city: 'Thiruvananthapuram', state: 'Kerala', country: 'India' },
    aliases: ['TVM Medical College'],
  },
  {
    name: 'Government Medical College Thrissur',
    type: 'COLLEGE',
    location: { city: 'Thrissur', state: 'Kerala', country: 'India' },
    aliases: ['GMC Thrissur'],
  },
  {
    name: 'Government Medical College Kozhikode',
    type: 'COLLEGE',
    location: { city: 'Kozhikode', state: 'Kerala', country: 'India' },
    aliases: ['Calicut Medical College'],
  },
  {
    name: 'Kerala State Medical Councils',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Thiruvananthapuram', state: 'Kerala', country: 'India' },
    aliases: ['KSMC'],
  },

  // ==========================================
  // MAHARASHTRA
  // ==========================================

  {
    name: 'Savitribai Phule Pune University',
    type: 'UNIVERSITY',
    location: { city: 'Pune', state: 'Maharashtra', country: 'India' },
    aliases: ['SPPU', 'Pune University'],
  },
  {
    name: 'University of Mumbai',
    type: 'UNIVERSITY',
    location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    aliases: ['Mumbai University'],
  },
  {
    name: 'Maharashtra University of Health Sciences',
    type: 'UNIVERSITY',
    location: { city: 'Nashik', state: 'Maharashtra', country: 'India' },
    aliases: ['MUHS'],
  },
  {
    name: 'Grant Medical College',
    type: 'COLLEGE',
    location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    aliases: ['GMC Mumbai'],
  },
  {
    name: 'Seth GS Medical College',
    type: 'COLLEGE',
    location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    aliases: ['SGSMC'],
  },
  {
    name: 'B J Government Medical College Pune',
    type: 'COLLEGE',
    location: { city: 'Pune', state: 'Maharashtra', country: 'India' },
    aliases: ['BJGMC Pune'],
  },
  {
    name: 'Government Medical College Nagpur',
    type: 'COLLEGE',
    location: { city: 'Nagpur', state: 'Maharashtra', country: 'India' },
    aliases: ['GMC Nagpur'],
  },
  {
    name: 'Maharashtra Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
    aliases: ['MMC Maharashtra'],
  },
  {
    name: 'All India Institute of Medical Sciences Nagpur',
    type: 'COLLEGE',
    location: { city: 'Nagpur', state: 'Maharashtra', country: 'India' },
    aliases: ['AIIMS Nagpur'],
  },

  // ==========================================
  // DELHI
  // ==========================================

  {
    name: 'University of Delhi',
    type: 'UNIVERSITY',
    location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
    aliases: ['Delhi University', 'DU'],
  },
  {
    name: 'Jamia Hamdard',
    type: 'UNIVERSITY',
    location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
    aliases: ['Jamia Hamdard University'],
  },
  {
    name: 'All India Institute of Medical Sciences New Delhi',
    type: 'HOSPITAL',
    location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
    aliases: ['AIIMS Delhi', 'AIIMS New Delhi'],
  },
  {
    name: 'Maulana Azad Medical College',
    type: 'COLLEGE',
    location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
    aliases: ['MAMC'],
  },
  {
    name: 'Lady Hardinge Medical College',
    type: 'COLLEGE',
    location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
    aliases: ['LHMC'],
  },
  {
    name: 'University College of Medical Sciences',
    type: 'COLLEGE',
    location: { city: 'New Delhi', state: 'Delhi', country: 'India' },
    aliases: ['UCMS'],
  },

  // ==========================================
  // OTHER INDIAN STATES
  // ==========================================

  {
    name: 'Banaras Hindu University',
    type: 'UNIVERSITY',
    location: { city: 'Varanasi', state: 'Uttar Pradesh', country: 'India' },
    aliases: ['BHU'],
  },
  {
    name: 'King Georges Medical University',
    type: 'UNIVERSITY',
    location: { city: 'Lucknow', state: 'Uttar Pradesh', country: 'India' },
    aliases: ['KGMU'],
  },
  {
    name: 'Aligarh Muslim University',
    type: 'UNIVERSITY',
    location: { city: 'Aligarh', state: 'Uttar Pradesh', country: 'India' },
    aliases: ['AMU'],
  },
  {
    name: 'Institute of Medical Sciences Banaras Hindu University',
    type: 'COLLEGE',
    location: { city: 'Varanasi', state: 'Uttar Pradesh', country: 'India' },
    aliases: ['IMS BHU'],
  },
  {
    name: 'Postgraduate Institute of Medical Education and Research',
    type: 'HOSPITAL',
    location: { city: 'Chandigarh', state: 'Chandigarh', country: 'India' },
    aliases: ['PGIMER'],
  },
  {
    name: 'All India Institute of Medical Sciences Bhopal',
    type: 'COLLEGE',
    location: { city: 'Bhopal', state: 'Madhya Pradesh', country: 'India' },
    aliases: ['AIIMS Bhopal'],
  },
  {
    name: 'All India Institute of Medical Sciences Bhubaneswar',
    type: 'COLLEGE',
    location: { city: 'Bhubaneswar', state: 'Odisha', country: 'India' },
    aliases: ['AIIMS Bhubaneswar'],
  },
  {
    name: 'Gauhati University',
    type: 'UNIVERSITY',
    location: { city: 'Guwahati', state: 'Assam', country: 'India' },
    aliases: ['GU Assam'],
  },
  {
    name: 'Gauhati Medical College',
    type: 'COLLEGE',
    location: { city: 'Guwahati', state: 'Assam', country: 'India' },
    aliases: ['GMC Guwahati'],
  },

  {
    name: 'Madhya Pradesh Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Bhopal', state: 'Madhya Pradesh', country: 'India' },
    aliases: ['MPMC'],
  },
  {
    name: 'Goa Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Panaji', state: 'Goa', country: 'India' },
    aliases: ['GMC Goa'],
  },
  {
    name: 'Chhattisgarh Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Raipur', state: 'Chhattisgarh', country: 'India' },
    aliases: ['CGMC'],
  },
  {
    name: 'Gujarat Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Ahmedabad', state: 'Gujarat', country: 'India' },
    aliases: ['GMC Gujarat'],
  },
  {
    name: 'Rajasthan Medical Council',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Jaipur', state: 'Rajasthan', country: 'India' },
    aliases: ['RMC'],
  },
  {
    name: 'Odisha Council of Medical Registration',
    type: 'MEDICAL_COUNCIL',
    location: { city: 'Bhubaneswar', state: 'Odisha', country: 'India' },
    aliases: ['OCMR'],
  },

];

// ==========================================
// SAFE SEED FUNCTION
// ==========================================

const seedInstitutions = async () => {
  try {
    if (!process.env.MONGO_URI) {
      throw new Error('MONGO_URI is missing from environment variables.');
    }

    await mongoose.connect(process.env.MONGO_URI);

    console.log('MongoDB connected successfully.');

    let insertedCount = 0;
    let existingCount = 0;

    for (const institution of institutions) {
      const result = await Institution.updateOne(
        {
          name: institution.name,
          type: institution.type,
        },
        {
          $setOnInsert: institution,
        },
        {
          upsert: true,
        }
      );

      if (result.upsertedCount === 1) {
        insertedCount++;
        console.log(`ADDED: ${institution.name}`);
      } else {
        existingCount++;
        console.log(`EXISTS: ${institution.name}`);
      }
    }

    console.log('\n========== SEED SUMMARY ==========');
    console.log(`Total seed records: ${institutions.length}`);
    console.log(`New institutions added: ${insertedCount}`);
    console.log(`Existing institutions preserved: ${existingCount}`);
    console.log('Institution seeding completed successfully.');
    console.log('==================================');

  } catch (error) {
    console.error('Institution seeding failed:', error.message);
    process.exitCode = 1;
  } finally {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  }
};

seedInstitutions();
