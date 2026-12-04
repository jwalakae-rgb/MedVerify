
const mongoose = require('mongoose');

const verificationRepository = require('../repositories/verificationRepository');
const verificationHistoryRepository = require('../repositories/verificationHistoryRepository');
const institutionRepository = require('../repositories/institutionRepository');

const {
  VERIFICATION_STATUS,
  canTransition,
} = require('../utils/verificationStatus');

// ---------------- COMMON HELPERS ----------------

const isValidObjectId = (id) =>
  mongoose.Types.ObjectId.isValid(id);

const checkActiveRequest = async (userId) =>
  verificationRepository.findActiveVerificationByUserId(userId);

const validateUserAndRequestIds = (userId, requestId) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID.');
  }

  if (requestId && !isValidObjectId(requestId)) {
    throw new Error('Invalid verification request ID.');
  }
};

const validateRegistrationId = (value) => {
  if (
    typeof value !== 'string' ||
    !/^[A-Za-z0-9][A-Za-z0-9./_-]*$/.test(value.trim())
  ) {
    throw new Error('Enter a valid registration or student ID.');
  }

  return value.trim();
};

const validateGraduationYear = (year) => {
  const value = Number(year);

  if (
    !Number.isInteger(value) ||
    value < 1900 ||
    value > 2100
  ) {
    throw new Error('A valid expected graduation year is required.');
  }

  return value;
};


// ---------------- SUBMIT VERIFICATION ----------------

const submitVerification = async (userId, requestData) => {
  if (!isValidObjectId(userId)) {
    throw new Error('Invalid user ID.');
  }

  if (!requestData || typeof requestData !== 'object') {
    throw new Error('Verification details are required.');
  }

  const {
    verificationType,
    personalDetails,
    academicDetails,
    professionalDetails,
    contactDetails,
    submittedDocuments,
  } = requestData;

  if (!['DOCTOR', 'MEDICAL_STUDENT'].includes(verificationType)) {
    throw new Error('Invalid verification type.');
  }

  if (
    typeof personalDetails?.fullName !== 'string' ||
    !personalDetails.fullName.trim()
  ) {
    throw new Error('Full name is required.');
  }

  if (
    !academicDetails?.collegeId ||
    !isValidObjectId(academicDetails.collegeId)
  ) {
    throw new Error('A valid college or university is required.');
  }

  if (
    typeof academicDetails?.course !== 'string' ||
    !academicDetails.course.trim()
  ) {
    throw new Error('Course or degree is required.');
  }

  const registrationId = validateRegistrationId(
    professionalDetails?.registrationId
  );

  let graduationYear;

  if (verificationType === 'MEDICAL_STUDENT') {
    graduationYear = validateGraduationYear(
      academicDetails.graduationYear
    );
  }

  if (
    contactDetails?.phone &&
    !/^[6-9]\d{9}$/.test(contactDetails.phone)
  ) {
    throw new Error('Enter a valid 10-digit Indian mobile number.');
  }

  const college =
    await institutionRepository.findActiveInstitutionById(
      academicDetails.collegeId
    );

  if (!college) {
    throw new Error('Selected college or university was not found.');
  }

const existingRequest = await checkActiveRequest(userId);

if (existingRequest) {
  throw new Error('You already have an active verification request.');
}

  // Check whether another applicant has already used this identifier
const duplicateIdentifier =
  await verificationRepository.findDuplicateIdentifier({
    userId,
    verificationType,
    registrationId,
    collegeId: academicDetails.collegeId,
    registrationAuthority:
      professionalDetails?.registrationAuthority,
  });

if (duplicateIdentifier) {
  throw new Error(
    'This registration or student ID is already associated with another applicant.'
  );
}

  const request = await verificationRepository.createVerificationRequest({
    userId,
    verificationType,
    status: VERIFICATION_STATUS.PENDING,

    personalDetails: {
      fullName: personalDetails.fullName.trim(),
    },

    academicDetails: {
      collegeId: academicDetails.collegeId,
      collegeNameSnapshot: college.name,
      course: academicDetails.course.trim(),
      ...(graduationYear ? { graduationYear } : {}),
    },

    professionalDetails: {
      ...professionalDetails,
      registrationId,
    },

    contactDetails: {
      email: contactDetails?.email?.trim().toLowerCase(),
      phone: contactDetails?.phone?.trim(),
    },

    submittedDocuments: submittedDocuments || [],
  });

  await verificationHistoryRepository.createHistoryRecord({
    verificationRequestId: request._id,
    actorUserId: userId,
    action: 'SUBMITTED',
    newStatus: VERIFICATION_STATUS.PENDING,
    reason: 'Verification request submitted.',
  });

  return request;
};

// ---------------- APPLICANT REQUESTS ----------------

const getMyVerifications = async (userId) => {
  validateUserAndRequestIds(userId);

  return verificationRepository.findVerificationsByUserId(userId);
};

const getVerificationById = async (userId, requestId) => {
  validateUserAndRequestIds(userId, requestId);

  const request =
    await verificationRepository.findVerificationById(requestId);

  if (!request || request.userId.toString() !== userId.toString()) {
    throw new Error('Verification request not found.');
  }

  return request;
};

const getVerificationHistory = async (userId, requestId) => {
  validateUserAndRequestIds(userId, requestId);

  const request =
    await verificationRepository.findVerificationById(requestId);

  if (!request || request.userId.toString() !== userId.toString()) {
    throw new Error('Verification request not found.');
  }

  return verificationHistoryRepository.findHistoryByVerificationId(
    requestId
  );
};

// ---------------- APPLICANT RESUBMISSION ----------------

const updateVerificationRequest = async (
  userId,
  requestId,
  requestData
) => {
  validateUserAndRequestIds(userId, requestId);

  if (!requestData || typeof requestData !== 'object') {
    throw new Error('Updated verification details are required.');
  }

  const request =
    await verificationRepository.findVerificationById(requestId);

  if (!request || request.userId.toString() !== userId.toString()) {
    throw new Error('Verification request not found.');
  }

  if (request.status !== VERIFICATION_STATUS.NEEDS_MORE_INFO) {
    throw new Error('This request cannot be edited at its current status.');
  }

  if (!canTransition(request.status, VERIFICATION_STATUS.PENDING)) {
    throw new Error('Invalid verification status transition.');
  }

  const existingData = request.toObject();

  const personalDetails = {
    ...existingData.personalDetails,
    ...requestData.personalDetails,
  };

  const academicDetails = {
    ...existingData.academicDetails,
    ...requestData.academicDetails,
  };

  const professionalDetails = {
    ...existingData.professionalDetails,
    ...requestData.professionalDetails,
  };

  const contactDetails = {
    ...existingData.contactDetails,
    ...requestData.contactDetails,
  };

  const submittedDocuments =
    requestData.submittedDocuments ??
    existingData.submittedDocuments;

  if (
    typeof personalDetails.fullName !== 'string' ||
    !personalDetails.fullName.trim()
  ) {
    throw new Error('Full name is required.');
  }

  if (
    !academicDetails.collegeId ||
    !isValidObjectId(academicDetails.collegeId)
  ) {
    throw new Error('A valid college or university is required.');
  }

  if (
    typeof academicDetails.course !== 'string' ||
    !academicDetails.course.trim()
  ) {
    throw new Error('Course or degree is required.');
  }

  const registrationId = validateRegistrationId(
    professionalDetails.registrationId
  );

  let graduationYear;

  if (request.verificationType === 'MEDICAL_STUDENT') {
    graduationYear = validateGraduationYear(
      academicDetails.graduationYear
    );
  }

  const college =
    await institutionRepository.findActiveInstitutionById(
      academicDetails.collegeId
    );

  if (!college) {
    throw new Error('Selected college or university was not found.');
  }

  const updatedRequest =
    await verificationRepository.updateVerificationById(
      requestId,
      {
        personalDetails: {
          fullName: personalDetails.fullName.trim(),
        },

        academicDetails: {
          collegeId: academicDetails.collegeId,
          collegeNameSnapshot: college.name,
          course: academicDetails.course.trim(),
          ...(graduationYear ? { graduationYear } : {}),
        },

        professionalDetails: {
          ...professionalDetails,
          registrationId,
        },

        contactDetails,
        submittedDocuments,
        status: VERIFICATION_STATUS.PENDING,
      }
    );

  if (!updatedRequest) {
    throw new Error('Unable to update verification request.');
  }

  await verificationHistoryRepository.createHistoryRecord({
    verificationRequestId: requestId,
    actorUserId: userId,
    action: 'RESUBMITTED',
    previousStatus: VERIFICATION_STATUS.NEEDS_MORE_INFO,
    newStatus: VERIFICATION_STATUS.PENDING,
    reason: 'User submitted the requested additional information.',
  });

  return updatedRequest;
};

// ---------------- ADMIN / REVIEWER QUEUE ----------------

const getReviewerVerificationRequests = async (
  filters = {},
  page = 1,
  limit = 10
) => {
  const pageNumber = Math.max(
    1,
    Math.floor(Number(page) || 1)
  );

  const pageSize = Math.min(
    100,
    Math.max(1, Math.floor(Number(limit) || 10))
  );

  const query = {};

  // Status filter
  if (filters.status) {
    if (!Object.values(VERIFICATION_STATUS).includes(filters.status)) {
      throw new Error('Invalid verification status filter.');
    }

    query.status = filters.status;
  }

  // Verification type filter
  if (filters.verificationType) {
    if (!['DOCTOR', 'MEDICAL_STUDENT'].includes(filters.verificationType)) {
      throw new Error('Invalid verification type filter.');
    }

    query.verificationType = filters.verificationType;
  }

  // Institution filter
  if (filters.collegeId) {
    if (!isValidObjectId(filters.collegeId)) {
      throw new Error('Invalid college ID.');
    }

    query['academicDetails.collegeId'] = filters.collegeId;
  }

  // Search filter
  const searchTerm =
    typeof filters.search === 'string'
      ? filters.search.trim()
      : '';

  if (searchTerm) {
    if (searchTerm.length > 100) {
      throw new Error('Search text cannot exceed 100 characters.');
    }

    const escapedSearch = searchTerm.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const searchRegex = new RegExp(escapedSearch, 'i');

    query.$or = [
      { 'personalDetails.fullName': searchRegex },
      { 'contactDetails.email': searchRegex },
      { 'professionalDetails.registrationId': searchRegex },
      { 'academicDetails.collegeNameSnapshot': searchRegex },
    ];
  }

  // Submission date filters
  if (filters.fromDate || filters.toDate) {
    const parseDate = (value, endOfDay = false) => {
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return null;
      }

      const date = new Date(
        `${value}T${endOfDay ? '23:59:59.999' : '00:00:00.000'}Z`
      );

      if (
        Number.isNaN(date.getTime()) ||
        date.toISOString().slice(0, 10) !== value
      ) {
        return null;
      }

      return date;
    };

    const dateFilter = {};

    if (filters.fromDate) {
      const from = parseDate(filters.fromDate);

      if (!from) {
        throw new Error('Invalid start date. Use YYYY-MM-DD.');
      }

      dateFilter.$gte = from;
    }

    if (filters.toDate) {
      const to = parseDate(filters.toDate, true);

      if (!to) {
        throw new Error('Invalid end date. Use YYYY-MM-DD.');
      }

      dateFilter.$lte = to;
    }

    if (
      dateFilter.$gte &&
      dateFilter.$lte &&
      dateFilter.$gte > dateFilter.$lte
    ) {
      throw new Error('Start date cannot be later than end date.');
    }

    query.createdAt = dateFilter;
  }

  const [
    requests,
    total,
    statusResults,
    overallTotal,
  ] = await Promise.all([
    verificationRepository.findVerificationRequests(
      query,
      (pageNumber - 1) * pageSize,
      pageSize
    ),

    verificationRepository.countVerificationRequests(query),

    verificationRepository.getVerificationStatusCounts(),

    verificationRepository.countVerificationRequests({}),
  ]);

  const counts = {
    total: overallTotal,
  };

  Object.values(VERIFICATION_STATUS).forEach((status) => {
    counts[status] = 0;
  });

  statusResults.forEach((item) => {
    counts[item._id] = item.count;
  });

  return {
    requests,
    counts,

    pagination: {
      page: pageNumber,
      limit: pageSize,
      total,
      totalPages: Math.ceil(total / pageSize),
    },
  };
};

// ---------------- REVIEW DETAILS ----------------

const getReviewerVerificationById = async (requestId) => {
  if (!isValidObjectId(requestId)) {
    throw new Error('Invalid verification request ID.');
  }

  const request =
    await verificationRepository.findVerificationById(requestId);

  if (!request) {
    throw new Error('Verification request not found.');
  }

  const history =
    await verificationHistoryRepository.findHistoryByVerificationId(
      requestId
    );

  return {
    request,
    history,
  };
};

// ---------------- START REVIEW ----------------

const startVerificationReview = async (reviewerId, requestId) => {
  validateUserAndRequestIds(reviewerId, requestId);

  const request =
    await verificationRepository.findVerificationById(requestId);

  if (!request) {
    throw new Error('Verification request not found.');
  }

  if (
    !canTransition(
      request.status,
      VERIFICATION_STATUS.UNDER_REVIEW
    )
  ) {
    throw new Error('This request cannot be moved to under review.');
  }

  const previousStatus = request.status;

  const updatedRequest =
    await verificationRepository.updateVerificationById(
      requestId,
      {
        status: VERIFICATION_STATUS.UNDER_REVIEW,

        reviewer: {
          userId: reviewerId,
          reviewedAt: new Date(),
        },
      }
    );

  if (!updatedRequest) {
    throw new Error('Unable to start verification review.');
  }

  await verificationHistoryRepository.createHistoryRecord({
    verificationRequestId: requestId,
    actorUserId: reviewerId,
    action: 'STARTED_REVIEW',
    previousStatus,
    newStatus: VERIFICATION_STATUS.UNDER_REVIEW,
    reason: 'Reviewer started reviewing the verification request.',
  });

  return updatedRequest;
};

// ---------------- REVIEW DECISIONS ----------------

const reviewVerification = async (
  reviewerId,
  requestId,
  decision,
  reason = ''
) => {
  validateUserAndRequestIds(reviewerId, requestId);

  const decisions = {
    APPROVE: {
      status: VERIFICATION_STATUS.VERIFIED,
      action: 'APPROVED',
    },

    REJECT: {
      status: VERIFICATION_STATUS.REJECTED,
      action: 'REJECTED',
    },

    REQUEST_INFO: {
      status: VERIFICATION_STATUS.NEEDS_MORE_INFO,
      action: 'REQUESTED_MORE_INFO',
    },
  };

  const selectedDecision = decisions[decision];

  if (!selectedDecision) {
    throw new Error('Invalid review decision.');
  }

  if (
    decision !== 'APPROVE' &&
    (typeof reason !== 'string' || !reason.trim())
  ) {
    throw new Error('A reason is required for this decision.');
  }

  if (typeof reason !== 'string' || reason.length > 1000) {
    throw new Error('Reason cannot exceed 1000 characters.');
  }

  const request =
    await verificationRepository.findVerificationById(requestId);

  if (!request) {
    throw new Error('Verification request not found.');
  }

  if (
    !canTransition(
      request.status,
      selectedDecision.status
    )
  ) {
    throw new Error('This request cannot be moved to the selected status.');
  }

  const previousStatus = request.status;

  const updatedRequest =
    await verificationRepository.updateVerificationById(
      requestId,
      {
        status: selectedDecision.status,

        reviewer: {
          userId: reviewerId,
          reviewedAt: new Date(),
        },

        reviewerComment: reason.trim(),
      }
    );

  if (!updatedRequest) {
    throw new Error('Unable to update verification request.');
  }

  await verificationHistoryRepository.createHistoryRecord({
    verificationRequestId: requestId,
    actorUserId: reviewerId,
    action: selectedDecision.action,
    previousStatus,
    newStatus: selectedDecision.status,
    reason: reason.trim(),
  });

  return updatedRequest;
};

// ---------------- REVIEW ACTION EXPORTS ----------------

const approveVerification = (reviewerId, requestId) =>
  reviewVerification(reviewerId, requestId, 'APPROVE');

const rejectVerification = (reviewerId, requestId, reason) =>
  reviewVerification(reviewerId, requestId, 'REJECT', reason);

const requestMoreInformation = (reviewerId, requestId, reason) =>
  reviewVerification(reviewerId, requestId, 'REQUEST_INFO', reason);

// ---------------- EXPORTS ----------------

module.exports = {
  isValidObjectId,
  checkActiveRequest,
  submitVerification,
  getMyVerifications,
  getVerificationById,
  getVerificationHistory,
  updateVerificationRequest,
  getReviewerVerificationRequests,
  getReviewerVerificationById,
  startVerificationReview,
  approveVerification,
  rejectVerification,
  requestMoreInformation,
};
