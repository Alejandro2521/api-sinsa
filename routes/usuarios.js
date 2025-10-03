const express = require('express');
const router = express.Router();
const usuariosController = require('../controllers/usuariosController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

/**
 * GET /api/usuarios
 * -----------------
 * Admin: ve todos los usuarios
 * Usuario normal: solo ve su propio registro
 */
router.get('/', authMiddleware, usuariosController.getUsuarios);

/**
 * POST /api/usuarios
 * ------------------
 * Solo admins pueden crear usuarios
 */
router.post('/', authMiddleware, adminOnly, usuariosController.createUsuario);

/**
 * PUT /api/usuarios/:id
 * ---------------------
 * Admin: actualiza cualquier usuario
 * Usuario normal: opcional, puede actualizar su propio registro
 */
router.put('/:id', authMiddleware, usuariosController.updateUsuario);

/**
 * DELETE /api/usuarios/:id
 * ------------------------
 * Solo admins pueden eliminar usuarios
 */
router.delete('/:id', authMiddleware, adminOnly, usuariosController.deleteUsuario);

module.exports = router;
