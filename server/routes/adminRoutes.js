
const express = require('express');

const {
  getReviewerQueue,
  getReviewerVerificationDetails,
  startReview,
  approveVerification,
  rejectVerification,
  requestMoreInformation,
} = require('../controllers/verificationController');

const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Reviewer
 *   description: Admin and reviewer verification management
 */

// All reviewer routes require authentication and ADMIN or REVIEWER role.
router.use(authMiddleware);
router.use(roleMiddleware('ADMIN', 'REVIEWER'));

/**
 * @swagger
 * /api/admin/verifications:
 *   get:
 *     summary: Get reviewer verification queue
 *     tags: [Reviewer]
 *     security:
 *       - bearerAuth: []
 *     description: Retrieve verification applications for administrative review, with pagination and available filters.
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *         description: Page number
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *         description: Number of records per page
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *         description: Filter by verification status
 *       - in: query
 *         name: verificationType
 *         schema:
 *           type: string
 *         description: Filter by applicant verification type
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Search applications
 *     responses:
 *       200:
 *         description: Reviewer queue retrieved successfully
 *       401:
 *         description: Authentication required
 *       403:
 *         description: Admin or reviewer access required
 */
router.get('/verifications', getReviewerQueue);

/**
 * @swagger
 * /api/admin/verifications/{id}:
 *   get:
 *     summary: Get verification details for review
 *     tags: [Reviewer]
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
 *       403:
 *         description: Access denied
 */
router.get('/verifications/:id', getReviewerVerificationDetails);

/**
 * @swagger
 * /api/admin/verifications/{id}/start-review:
 *   post:
 *     summary: Start reviewing a verification request
 *     tags: [Reviewer]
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
 *         description: Review started successfully
 *       400:
 *         description: Review could not be started
 *       403:
 *         description: Access denied
 */
router.post('/verifications/:id/start-review', startReview);

/**
 * @swagger
 * /api/admin/verifications/{id}/approve:
 *   post:
 *     summary: Approve a verification request
 *     tags: [Reviewer]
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
 *         description: Verification approved successfully
 *       400:
 *         description: Approval failed
 *       403:
 *         description: Access denied
 */
router.post('/verifications/:id/approve', approveVerification);

/**
 * @swagger
 * /api/admin/verifications/{id}/reject:
 *   post:
 *     summary: Reject a verification request
 *     tags: [Reviewer]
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
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: Invalid registration certificate
 *     responses:
 *       200:
 *         description: Verification rejected successfully
 *       400:
 *         description: Rejection failed
 *       403:
 *         description: Access denied
 */
router.post('/verifications/:id/reject', rejectVerification);

/**
 * @swagger
 * /api/admin/verifications/{id}/request-info:
 *   post:
 *     summary: Request additional information from applicant
 *     tags: [Reviewer]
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
 *             required:
 *               - reason
 *             properties:
 *               reason:
 *                 type: string
 *                 example: Please upload a clearer copy of your degree certificate.
 *     responses:
 *       200:
 *         description: Additional information requested successfully
 *       400:
 *         description: Request could not be processed
 *       403:
 *         description: Access denied
 */
router.post('/verifications/:id/request-info', requestMoreInformation);

module.exports = router;
