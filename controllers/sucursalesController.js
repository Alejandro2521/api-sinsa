const { db } = require('../config/firebase');
const collection = db.collection('sucursales');
const usuariosCollection = db.collection('usuarios');

// =================== GET SUCURSALES ===================
/**
 * GET /api/sucursales
 * -------------------
 * Obtener todas las sucursales.
 * Cualquier usuario autenticado puede acceder.
 */
exports.getSucursales = async (req, res) => {
  try {
    const snapshot = await collection.get();
    const sucursales = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    return res.json({ message: 'Sucursales obtenidas exitosamente', sucursales });
  } catch (error) {
    console.error('Error obteniendo sucursales:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

// =================== CREATE SUCURSAL ===================
/**
 * POST /api/sucursales
 * --------------------
 * Crear una nueva sucursal.
 * Solo accesible por usuarios admin.
 * Campos obligatorios: nombre, direccion
 * Campo opcional: encargadoUid (debe ser admin si se asigna)
 */
exports.createSucursal = async (req, res) => {
  try {
    if (req.user.rol !== 'admin') {
      return res.status(403).json({ error: 'Acceso solo para administradores' });
    }

    const { nombre, direccion, encargadoUid } = req.body;
    if (!nombre || !direccion) {
      return res.status(400).json({ error: 'Nombre y dirección son obligatorios' });
    }

    const data = { nombre, direccion, creadoEn: new Date() };

    // Validar encargado si se asigna
    if (encargadoUid) {
      const encargadoSnap = await usuariosCollection.doc(encargadoUid).get();
      if (!encargadoSnap.exists || encargadoSnap.data().rol !== 'admin') {
        return res.status(400).json({ error: 'El encargado debe existir y ser admin' });
      }

      // Guardar uid, nombre y teléfono del encargado
      data.encargadoUid = encargadoUid;
      data.encargado = encargadoSnap.data().nombre || '';
      data.telefono = encargadoSnap.data().telefono || '';
    }

    const newDoc = await collection.add(data);
    return res.status(201).json({ message: 'Sucursal creada exitosamente', id: newDoc.id, ...data });
  } catch (error) {
    console.error('Error creando sucursal:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

// =================== UPDATE SUCURSAL ===================
/**
 * PUT /api/sucursales/:id
 * -----------------------
 * Actualizar una sucursal completamente.
 * Solo accesible por usuarios admin.
 * Permite actualizar nombre, direccion y encargado.
 */
exports.updateSucursal = async (req, res) => {
  try {
    if (req.user.rol !== 'admin') {
      return res.status(403).json({ error: 'Acceso solo para administradores' });
    }

    const { id } = req.params;
    const { nombre, direccion, encargadoUid } = req.body;

    const docRef = collection.doc(id);
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
      return res.status(404).json({ error: `Sucursal ${id} no encontrada` });
    }

    const dataUpdate = { actualizadoEn: new Date() };
    if (nombre) dataUpdate.nombre = nombre;
    if (direccion) dataUpdate.direccion = direccion;

    // Validar encargado si se asigna
    if (encargadoUid) {
      const encargadoSnap = await usuariosCollection.doc(encargadoUid).get();
      if (!encargadoSnap.exists || encargadoSnap.data().rol !== 'admin') {
        return res.status(400).json({ error: 'El encargado debe existir y ser admin' });
      }
      dataUpdate.encargadoUid = encargadoUid;
      dataUpdate.encargado = encargadoSnap.data().nombre || '';
      dataUpdate.telefono = encargadoSnap.data().telefono || '';
    }

    await docRef.update(dataUpdate);
    return res.json({ message: `Sucursal ${id} actualizada correctamente`, cambios: dataUpdate });
  } catch (error) {
    console.error('Error actualizando sucursal:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

// =================== DELETE SUCURSAL ===================
/**
 * DELETE /api/sucursales/:id
 * --------------------------
 * Eliminar una sucursal.
 * Solo accesible por usuarios admin.
 */
exports.deleteSucursal = async (req, res) => {
  try {
    if (req.user.rol !== 'admin') {
      return res.status(403).json({ error: 'Acceso solo para administradores' });
    }

    const { id } = req.params;
    const docRef = collection.doc(id);
    const docSnap = await docRef.get();
    if (!docSnap.exists) {
      return res.status(404).json({ error: `Sucursal ${id} no encontrada` });
    }

    await docRef.delete();
    return res.json({ message: `Sucursal ${id} eliminada correctamente` });
  } catch (error) {
    console.error('Error eliminando sucursal:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};
