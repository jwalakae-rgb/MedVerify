
const express = require('express');
const { getInstitutions } = require('../controllers/institutionController');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Institutions
 *   description: Institution lookup and filtering
 */

/**
 * @swagger
 * /api/institutions:
 *   get:
 *     summary: Get all active institutions
 *     tags: [Institutions]
 *     description: Retrieve active institutions, optionally filtered by institution type.
 *     parameters:
 *       - in: query
 *         name: type
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter institutions by type.
 *     responses:
 *       200:
 *         description: Active institutions retrieved successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       500:
 *         description: Failed to retrieve institutions.
 */

// Get active institutions
router.get('/', getInstitutions);

module.exports = router;
