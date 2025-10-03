const express = require('express');
const router = express.Router();
const productosController = require('../controllers/productosController');
const { authMiddleware, adminOnly } = require('../middleware/auth');

/**
 * GET /api/productos
 * ------------------
 * Usuarios autenticados pueden ver productos
 */
router.get('/', authMiddleware, productosController.getProductos);

/**
 * POST /api/productos
 * ------------------
 * Solo admins pueden crear productos
 */
router.post('/', authMiddleware, adminOnly, productosController.createProducto);

/**
 * PUT /api/productos/:id
 * ------------------------
 * Usuarios pueden actualizar productos
 * Solo admins pueden eliminar o crear
 */
router.put('/:id', authMiddleware, productosController.updateProducto);

/**
 * DELETE /api/productos/:id
 * --------------------------
 * Solo admins pueden eliminar productos
 */
router.delete('/:id', authMiddleware, adminOnly, productosController.deleteProducto);

module.exports = router;
