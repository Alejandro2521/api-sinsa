const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

/**
 * POST /api/login
 * ----------------
 * Login con correo y contraseña
 */
router.post('/login', authController.login);

/**
 * POST /api/refresh-token
 * ------------------------
 * Refresca idToken usando refreshToken
 */
router.post('/refresh-token', authController.refreshToken);

module.exports = router;
