/**
 * Controlador de Solicitudes
 * --------------------------
 * Este módulo maneja la creación, consulta, actualización y eliminación de solicitudes.
 * Roles y permisos:
 * - Usuario normal: solo puede ver, actualizar y eliminar sus propias solicitudes
 * - Admin: puede acceder y manipular cualquier solicitud
 */

const { db } = require('../config/firebase');
const collection = db.collection('solicitudes');

/**
 * GET /api/solicitudes
 * ---------------------
 * Obtener todas las solicitudes.
 * - Admin: ve todas las solicitudes
 * - Usuario normal: solo ve sus propias solicitudes
 */
exports.obtenerSolicitudes = async (req, res) => {
  try {
    let snapshot;

    if (req.user.rol === 'admin') {
      // Admin ve todas las solicitudes
      snapshot = await collection.get();
    } else {
      // Usuario normal: solo sus solicitudes
      snapshot = await collection.where('usuario', '==', req.user.email).get();
    }

    const solicitudes = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return res.json({ solicitudes });
  } catch (error) {
    console.error('Error obteniendo solicitudes:', error.message);
    return res.status(500).json({
      error: 'Error interno obteniendo solicitudes',
      detalles: error.message
    });
  }
};

/**
 * POST /api/solicitudes
 * ----------------------
 * Crear una nueva solicitud.
 * Todos los usuarios autenticados pueden crear solicitudes.
 * Campos obligatorios: descripcion, tipo
 * Campos opcionales: sucursal, categoria
 */
exports.crearSolicitud = async (req, res) => {
  try {
    const { descripcion, sucursal = '', tipo, categoria = '' } = req.body;

    // Validación: descripción y tipo son obligatorios
    if (!descripcion || !tipo) {
      return res.status(400).json({ error: 'Descripción y tipo son obligatorios' });
    }

    // Crear objeto de solicitud
    const nuevaSolicitud = {
      descripcion,
      estado: 'pendiente',          // valor por defecto
      fecha: new Date(),            // fecha de creación automática
      sucursal,
      tipo,
      categoria,
      usuario: req.user.email       // asignado automáticamente desde middleware
    };

    const newDoc = await collection.add(nuevaSolicitud);
    return res.status(201).json({ id: newDoc.id, ...nuevaSolicitud });
  } catch (error) {
    console.error('Error creando solicitud:', error.message);
    return res.status(500).json({
      error: 'Error interno creando solicitud',
      detalles: error.message
    });
  }
};

/**
 * PUT /api/solicitudes/:id
 * ------------------------
 * Actualizar una solicitud.
 * - Usuario normal: solo puede actualizar su propia solicitud
 * - Admin: puede actualizar cualquier solicitud
 * Solo se actualizan campos permitidos: descripcion, estado, sucursal, tipo, categoria
 */
exports.actualizarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = collection.doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) return res.status(404).json({ error: `Solicitud ${id} no encontrada` });

    // Validación de permisos
    if (req.user.rol !== 'admin' && docSnap.data().usuario !== req.user.email) {
      return res.status(403).json({ error: 'No tienes permisos para actualizar esta solicitud' });
    }

    // Solo actualizar campos permitidos
    const { descripcion, estado, sucursal, tipo, categoria } = req.body;
    const dataUpdate = {
      actualizadoPor: req.user.email,
      actualizadoEn: new Date()
    };

    if (descripcion !== undefined) dataUpdate.descripcion = descripcion;
    if (estado !== undefined) dataUpdate.estado = estado;
    if (sucursal !== undefined) dataUpdate.sucursal = sucursal;
    if (tipo !== undefined) dataUpdate.tipo = tipo;
    if (categoria !== undefined) dataUpdate.categoria = categoria;

    await docRef.update(dataUpdate);
    return res.json({
      mensaje: `Solicitud ${id} actualizada correctamente`,
      cambios: dataUpdate
    });
  } catch (error) {
    console.error('Error actualizando solicitud:', error.message);
    return res.status(500).json({
      error: 'Error interno actualizando solicitud',
      detalles: error.message
    });
  }
};

/**
 * DELETE /api/solicitudes/:id
 * ---------------------------
 * Eliminar una solicitud.
 * - Usuario normal: solo puede eliminar su propia solicitud
 * - Admin: puede eliminar cualquier solicitud
 */
exports.eliminarSolicitud = async (req, res) => {
  try {
    const { id } = req.params;
    const docRef = collection.doc(id);
    const docSnap = await docRef.get();

    if (!docSnap.exists) return res.status(404).json({ error: `Solicitud ${id} no encontrada` });

    // Validación de permisos
    if (req.user.rol !== 'admin' && docSnap.data().usuario !== req.user.email) {
      return res.status(403).json({ error: 'No tienes permisos para eliminar esta solicitud' });
    }

    await docRef.delete();
    return res.json({ mensaje: `Solicitud ${id} eliminada correctamente` });
  } catch (error) {
    console.error('Error eliminando solicitud:', error.message);
    return res.status(500).json({
      error: 'Error interno eliminando solicitud',
      detalles: error.message
    });
  }
};
