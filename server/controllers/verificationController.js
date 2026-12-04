
const path = require('path');
const fs = require('fs');

const verificationService = require('../services/verificationService');
const VerificationRequest = require('../models/VerificationRequest');



// Submit a new verification request with optional documents
const createVerification = async (req, res) => {
  try {
    const requestData = JSON.parse(req.body.requestData || "{}");
    const documentTypes = JSON.parse(req.body.documentTypes || "[]");
    const files = req.files || [];

    if (!Array.isArray(documentTypes)) {
      throw new Error("Invalid document types.");
    }

    if (documentTypes.length !== files.length) {
      throw new Error("Document types do not match uploaded files.");
    }

    const submittedDocuments = files.map((file, index) => ({
      documentType: documentTypes[index],
      originalName: file.originalname,
      storedName: file.filename,
      mimeType: file.mimetype,
      size: file.size,
      uploadedAt: new Date(),
    }));

    const request = await verificationService.submitVerification(
      req.user.id,
      {
        ...requestData,
        submittedDocuments,
      }
    );

    return res.status(201).json({
      success: true,
      message: "Verification request submitted successfully.",
      data: request,
    });
  } catch (error) {
    if (req.files) {
      req.files.forEach((file) => {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};


// Get logged-in user's verification requests
const getMyVerificationRequests = async (req, res) => {
  try {
    const requests = await verificationService.getMyVerifications(req.user.id);

    return res.status(200).json({
      success: true,
      data: requests,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get one verification request belonging to the logged-in user
const getVerificationDetails = async (req, res) => {
  try {
    const request = await verificationService.getVerificationById(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: request,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Get verification history for the logged-in user
const getVerificationHistoryDetails = async (req, res) => {
  try {
    const history = await verificationService.getVerificationHistory(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: history,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Update a verification request after more information is requested
const updateVerification = async (req, res) => {
  try {
    const request = await verificationService.updateVerificationRequest(
      req.user.id,
      req.params.id,
      req.body
    );

    return res.status(200).json({
      success: true,
      message: 'Verification details updated and resubmitted.',
      data: request,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------------- DOCUMENT UPLOAD CONTROLLERS ----------------

// Upload documents to an existing verification request
const uploadVerificationDocuments = async (req, res) => {
  try {
    const { id } = req.params;

    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please select at least one document to upload.',
      });
    }

    const request = await VerificationRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    // Applicants can upload only to their own requests.
    const isOwner = request.userId.toString() === req.user.id.toString();

    if (!isOwner) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to upload documents to this request.',
      });
    }

    // Documents can be added while the request is pending
    // or when additional information has been requested.
    if (!['PENDING', 'NEEDS_MORE_INFO'].includes(request.status)) {
      return res.status(400).json({
        success: false,
        message: 'Documents cannot be uploaded at the current verification status.',
      });
    }

    const allowedDocumentTypes = [
      'IDENTITY',
      'MEDICAL_DEGREE',
      'REGISTRATION_CERTIFICATE',
      'STUDENT_ID',
      'OTHER',
    ];

    const documentType = req.body.documentType || 'OTHER';

    if (!allowedDocumentTypes.includes(documentType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document type.',
      });
    }

    const uploadedDocuments = req.files.map((file) => ({
      documentType,
      originalName: file.originalname,
      storedName: file.filename,
      mimeType: file.mimetype,
      size: file.size,
      uploadedAt: new Date(),
    }));

    request.submittedDocuments.push(...uploadedDocuments);

    await request.save();

    return res.status(201).json({
      success: true,
      message: 'Documents uploaded successfully.',
      data: request.submittedDocuments,
    });
  } catch (error) {
    // Remove newly uploaded files if saving the request fails.
    if (req.files) {
      req.files.forEach((file) => {
        if (file.path && fs.existsSync(file.path)) {
          fs.unlinkSync(file.path);
        }
      });
    }

    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// View/download a document belonging to a verification request
const getVerificationDocument = async (req, res) => {
  try {
    const { id, documentId } = req.params;

    const request = await VerificationRequest.findById(id);

    if (!request) {
      return res.status(404).json({
        success: false,
        message: 'Verification request not found.',
      });
    }

    const isOwner =
      request.userId.toString() === req.user.id.toString();

    const role = String(req.user.role || '').toUpperCase();
    const isStaff = ['ADMIN', 'REVIEWER'].includes(role);

    if (!isOwner && !isStaff) {
      return res.status(403).json({
        success: false,
        message: 'You are not allowed to access this document.',
      });
    }

    const document = request.submittedDocuments.id(documentId);

    if (!document) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.',
      });
    }

// Use only the server-generated filename, never a client-supplied path.
const safeFilename = path.basename(document.storedName);
const uploadDirectory = path.resolve(__dirname, '..', 'uploads');
const filePath = path.join(uploadDirectory, safeFilename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        message: 'The stored document file could not be found.',
      });
    }

    return res.download(filePath, document.originalName);
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// ---------------- REVIEWER / ADMIN CONTROLLERS ----------------

// Get Verification queue
const getReviewerQueue = async (req, res) => {
  try {
    const result = await verificationService.getReviewerVerificationRequests(
      req.query,
      req.query.page,
      req.query.limit
    );

    return res.status(200).json({
      success: true,
      message: 'Verification queue retrieved successfully.',
      data: result,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Get verification details and audit history for reviewer
const getReviewerVerificationDetails = async (req, res) => {
  try {
    const result = await verificationService.getReviewerVerificationById(
      req.params.id
    );

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (error) {
    return res.status(404).json({
      success: false,
      message: error.message,
    });
  }
};

// Start reviewing a verification request
const startReview = async (req, res) => {
  try {
    const request = await verificationService.startVerificationReview(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Verification review started.',
      data: request,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Approve a verification request
const approveVerification = async (req, res) => {
  try {
    const request = await verificationService.approveVerification(
      req.user.id,
      req.params.id
    );

    return res.status(200).json({
      success: true,
      message: 'Verification approved successfully.',
      data: request,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Reject a verification request
const rejectVerification = async (req, res) => {
  try {
    const request = await verificationService.rejectVerification(
      req.user.id,
      req.params.id,
      req.body.reason
    );

    return res.status(200).json({
      success: true,
      message: 'Verification rejected.',
      data: request,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

// Request more information
const requestMoreInformation = async (req, res) => {
  try {
    const request = await verificationService.requestMoreInformation(
      req.user.id,
      req.params.id,
      req.body.reason
    );

    return res.status(200).json({
      success: true,
      message: 'Additional information requested.',
      data: request,
    });
  } catch (error) {
    return res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

module.exports = {
  createVerification,
  getMyVerificationRequests,
  getVerificationDetails,
  getVerificationHistoryDetails,
  updateVerification,

  uploadVerificationDocuments,
  getVerificationDocument,

  getReviewerQueue,
  getReviewerVerificationDetails,
  startReview,
  approveVerification,
  rejectVerification,
  requestMoreInformation,
};
