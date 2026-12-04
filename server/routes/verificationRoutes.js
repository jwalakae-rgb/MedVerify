
const express = require('express');

const {
  createVerification,
  getMyVerificationRequests,
  getVerificationDetails,
  getVerificationHistoryDetails,
  updateVerification,
  uploadVerificationDocuments,
  getVerificationDocument,
} = require('../controllers/verificationController');

const authMiddleware = require('../middleware/authMiddleware');
const upload = require('../middleware/uploadMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Applicant Verifications
 *   description: Applicant verification requests and document management
 */

/**
 * @swagger
 * /api/verifications:
 *   post:
 *     summary: Submit a new verification request
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     description: Submit a verification request with supporting documents. Maximum 5 files.
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               requestData:
 *                 type: string
 *                 description: Verification request details in JSON string format
 *               documentTypes:
 *                 type: string
 *                 description: JSON array of document types corresponding to uploaded files
 *                 example: '["IDENTITY","MEDICAL_DEGREE"]'
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Supporting documents (maximum 5)
 *     responses:
 *       201:
 *         description: Verification request submitted successfully
 *       400:
 *         description: Invalid request data or document upload
 *       401:
 *         description: Authentication required
 */
router.post(
  '/',
  authMiddleware,
  upload.array('documents', 5),
  createVerification
);

/**
 * @swagger
 * /api/verifications/me:
 *   get:
 *     summary: Get logged-in user's verification requests
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Applicant verification requests retrieved successfully
 *       401:
 *         description: Authentication required
 */
router.get('/me', authMiddleware, getMyVerificationRequests);

/**
 * @swagger
 * /api/verifications/{id}/documents:
 *   post:
 *     summary: Upload additional verification documents
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification request ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               documentType:
 *                 type: string
 *                 enum: [IDENTITY, MEDICAL_DEGREE, REGISTRATION_CERTIFICATE, STUDENT_ID, OTHER]
 *               documents:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *                 description: Additional documents (maximum 5)
 *     responses:
 *       201:
 *         description: Additional documents uploaded successfully
 *       400:
 *         description: Invalid upload or request status
 *       403:
 *         description: Access denied
 *       404:
 *         description: Verification request not found
 */
router.post(
  '/:id/documents',
  authMiddleware,
  upload.array('documents', 5),
  uploadVerificationDocuments
);

/**
 * @swagger
 * /api/verifications/{id}/documents/{documentId}:
 *   get:
 *     summary: Download a verification document
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification request ID
 *       - in: path
 *         name: documentId
 *         required: true
 *         schema:
 *           type: string
 *         description: Document ID
 *     responses:
 *       200:
 *         description: Document downloaded successfully
 *       403:
 *         description: Access denied
 *       404:
 *         description: Request or document not found
 */
router.get(
  '/:id/documents/:documentId',
  authMiddleware,
  getVerificationDocument
);

/**
 * @swagger
 * /api/verifications/{id}/history:
 *   get:
 *     summary: Get verification history
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification request ID
 *     responses:
 *       200:
 *         description: Verification history retrieved successfully
 *       404:
 *         description: Verification history not found
 */
router.get('/:id/history', authMiddleware, getVerificationHistoryDetails);

/**
 * @swagger
 * /api/verifications/{id}:
 *   get:
 *     summary: Get a specific verification request
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification request ID
 *     responses:
 *       200:
 *         description: Verification details retrieved successfully
 *       404:
 *         description: Verification request not found
 *   patch:
 *     summary: Update a verification request
 *     tags: [Applicant Verifications]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Verification request ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Updated verification request fields
 *     responses:
 *       200:
 *         description: Verification request updated successfully
 *       400:
 *         description: Invalid update request
 *       404:
 *         description: Verification request not found
 */
router.get('/:id', authMiddleware, getVerificationDetails);

router.patch('/:id', authMiddleware, updateVerification);

module.exports = router;
