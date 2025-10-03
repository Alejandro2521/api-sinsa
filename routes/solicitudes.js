const express = require('express');
const router = express.Router();
const solicitudesController = require('../controllers/solicitudesController');
const { authMiddleware } = require('../middleware/auth');

/**
 * GET /api/solicitudes
 * ----------------------
 * Admin: puede ver todas las solicitudes
 * Usuario normal: solo puede ver sus propias solicitudes
 */
router.get('/', authMiddleware, solicitudesController.obtenerSolicitudes);

/**
 * POST /api/solicitudes
 * ----------------------
 * Crear nueva solicitud
 * Todos los usuarios autenticados pueden crear
 */
router.post('/', authMiddleware, solicitudesController.crearSolicitud);

/**
 * PUT /api/solicitudes/:id
 * ------------------------
 * Usuario normal: solo puede actualizar su propia solicitud
 * Admin: puede actualizar cualquier solicitud
 */
router.put('/:id', authMiddleware, solicitudesController.actualizarSolicitud);

/**
 * DELETE /api/solicitudes/:id
 * ---------------------------
 * Usuario normal: solo puede eliminar su propia solicitud
 * Admin: puede eliminar cualquier solicitud
 */
router.delete('/:id', authMiddleware, solicitudesController.eliminarSolicitud);

module.exports = router;
