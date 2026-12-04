
const VerificationRequest = require('../models/VerificationRequest');

// Create a new verification request
const createVerificationRequest = async (requestData) => {
  return VerificationRequest.create(requestData);
};

// Find a verification request by ID
const findVerificationById = async (requestId) => {
  return VerificationRequest.findById(requestId);
};

// Find all verification requests belonging to a user
const findVerificationsByUserId = async (userId) => {
  return VerificationRequest.find({ userId })
    .sort({ createdAt: -1 });
};

// Find active verification requests for a user
const findActiveVerificationByUserId = async (userId) => {
  return VerificationRequest.findOne({
    userId,
    status: {
      $in: ['PENDING', 'UNDER_REVIEW', 'NEEDS_MORE_INFO'],
    },
  });
};

// Check whether another applicant has already used this identifier
const findDuplicateIdentifier = async ({
  userId,
  verificationType,
  registrationId,
  collegeId,
  registrationAuthority,
}) => {
  const normalizedId = registrationId.trim();

  const query = {
    userId: { $ne: userId },
    verificationType,
    'professionalDetails.registrationId': {
      $regex: `^${normalizedId.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      $options: 'i',
    },
  };

  // Medical student IDs are checked within the same institution
  if (verificationType === 'MEDICAL_STUDENT') {
    query['academicDetails.collegeId'] = collegeId;
  }

  // Doctor registration IDs are checked against the same authority
  if (verificationType === 'DOCTOR' && registrationAuthority) {
    query['professionalDetails.registrationAuthority'] = {
      $regex: `^${registrationAuthority.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
      $options: 'i',
    };
  }

  return VerificationRequest.findOne(query).select('_id');
};

// Update a verification request
const updateVerificationById = async (requestId, updateData) => {
  return VerificationRequest.findByIdAndUpdate(
    requestId,
    updateData,
    {
      new: true,
      runValidators: true,
    }
  );
};

// Find verification requests for the admin/reviewer queue
const findVerificationRequests = async (filters = {}, skip = 0, limit = 10) => {
  return VerificationRequest.find(filters)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .populate('userId', 'fullName email');
};

// Count verification requests matching the filters
const countVerificationRequests = async (filters = {}) => {
  return VerificationRequest.countDocuments(filters);
};

// Get verification counts grouped by status
const getVerificationStatusCounts = async () => {
  return VerificationRequest.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
  ]);
};

module.exports = {
  createVerificationRequest,
  findVerificationById,
  findVerificationsByUserId,
  findActiveVerificationByUserId,
  findDuplicateIdentifier,
  updateVerificationById,
  findVerificationRequests,
  countVerificationRequests,
  getVerificationStatusCounts,
};
