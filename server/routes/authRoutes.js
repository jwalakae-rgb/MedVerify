
const express = require('express');

const {
  register,
  login,
} = require('../controllers/authController');

const {
  validateRegistration,
  validateLogin,
} = require('../validators/authValidator');

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Authentication
 *   description: User registration and login
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Registration details required by the application.
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Invalid registration details
 *       409:
 *         description: User already exists
 */
router.post('/register', validateRegistration, register);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login to the application
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             description: Login credentials required by the application.
 *     responses:
 *       200:
 *         description: Login successful
 *       400:
 *         description: Invalid login credentials
 *       401:
 *         description: Authentication failed
 */
router.post('/login', validateLogin, login);

module.exports = router;
