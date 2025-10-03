const express = require('express');
const router = express.Router();
const sucursalesController = require('../controllers/sucursalesController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

/**
 * GET /api/sucursales
 * ------------------
 * Todos los usuarios autenticados pueden ver sucursales
 */
router.get('/', authMiddleware, sucursalesController.getSucursales);

/**
 * POST /api/sucursales
 * --------------------
 * Solo admins pueden crear sucursales
 */
router.post('/', authMiddleware, adminOnly, sucursalesController.createSucursal);

/**
 * PATCH /api/sucursales/:id
 * -------------------------
 * Solo admins pueden actualizar sucursales
 */
router.patch('/:id', authMiddleware, adminOnly, sucursalesController.updateSucursal);

/**
 * DELETE /api/sucursales/:id
 * --------------------------
 * Solo admins pueden eliminar sucursales
 */
router.delete('/:id', authMiddleware, adminOnly, sucursalesController.deleteSucursal);

module.exports = router;
