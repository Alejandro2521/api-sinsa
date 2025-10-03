const { db, auth } = require('../config/firebase');
const usuariosCollection = db.collection('usuarios');

/**
 * GET /api/usuarios
 * -----------------
 * Obtener usuarios:
 * - Admin: obtiene todos los usuarios
 * - Usuario normal: obtiene solo su propio registro
 */
exports.getUsuarios = async (req, res) => {
  try {
    if (req.user.rol === 'admin') {
      const snapshot = await usuariosCollection.get();
      const usuarios = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      return res.json({ message: 'Usuarios obtenidos exitosamente', usuarios });
    } else {
      const doc = await usuariosCollection.doc(req.user.uid).get();
      if (!doc.exists) return res.status(404).json({ error: 'Usuario no encontrado' });
      return res.json({ message: 'Usuario obtenido', usuario: { id: doc.id, ...doc.data() } });
    }
  } catch (error) {
    console.error('Error obteniendo usuarios:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

/**
 * POST /api/usuarios
 * ------------------
 * Crear un nuevo usuario (solo admins)
 * Campos requeridos: nombre, correo, password, rol
 * Opcionales: telefono, direccion
 */
exports.createUsuario = async (req, res) => {
  if (req.user.rol !== 'admin') return res.status(403).json({ error: 'Solo admins pueden crear usuarios' });

  const { nombre, correo, password, rol, telefono, direccion } = req.body;
  if (!nombre || !correo || !password || !rol) return res.status(400).json({ error: 'Faltan datos requeridos' });

  let userRecord;
  try {
    // Crear usuario en Firebase Auth
    userRecord = await auth.createUser({ email: correo, password, displayName: nombre });

    // Asignar rol (custom claim)
    await auth.setCustomUserClaims(userRecord.uid, { rol });

    // Crear documento en Firestore incluyendo password
    const userData = { uid: userRecord.uid, nombre, correo, password, rol, telefono, direccion, creadoEn: new Date() };
    await usuariosCollection.doc(userRecord.uid).set(userData);

    return res.status(201).json({ message: 'Usuario creado exitosamente', usuario: userData });
  } catch (error) {
    console.error('Error creando usuario:', error.message);
    if (userRecord) {
      try { await auth.deleteUser(userRecord.uid); } catch (err) { console.error(err); }
    }
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

/**
 * PUT /api/usuarios/:id
 * ---------------------
 * Actualizar un usuario:
 * - Admin: puede actualizar cualquier usuario
 * - Usuario normal: solo puede actualizar su propio registro
 * Campos editables: nombre, correo, password, rol (solo admin), telefono, direccion
 */
exports.updateUsuario = async (req, res) => {
  const { id } = req.params;
  const { nombre, correo, password, rol, telefono, direccion } = req.body;

  if (req.user.rol !== 'admin' && req.user.uid !== id) {
    return res.status(403).json({ error: 'No tienes permisos para actualizar este usuario' });
  }

  try {
    const dataUpdate = {};
    if (nombre) dataUpdate.nombre = nombre;
    if (correo) dataUpdate.correo = correo;
    if (password) dataUpdate.password = password; // Guardar password en Firestore
    if (rol && req.user.rol === 'admin') dataUpdate.rol = rol;
    if (telefono) dataUpdate.telefono = telefono;
    if (direccion) dataUpdate.direccion = direccion;
    dataUpdate.actualizadoEn = new Date();

    // Actualizar documento en Firestore
    await usuariosCollection.doc(id).update(dataUpdate);

    // Actualizar usuario en Auth si cambia correo o password
    const authUpdate = {};
    if (correo) authUpdate.email = correo;
    if (password) authUpdate.password = password;
    if (Object.keys(authUpdate).length > 0) await auth.updateUser(id, authUpdate);

    // Actualizar rol en custom claims si es admin
    if (rol && req.user.rol === 'admin') await auth.setCustomUserClaims(id, { rol });

    return res.json({ message: 'Usuario actualizado exitosamente', usuario: dataUpdate });
  } catch (error) {
    console.error('Error actualizando usuario:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

/**
 * DELETE /api/usuarios/:id
 * ------------------------
 * Eliminar un usuario (solo admins)
 */
exports.deleteUsuario = async (req, res) => {
  if (req.user.rol !== 'admin') return res.status(403).json({ error: 'Solo admins pueden eliminar usuarios' });

  const { id } = req.params;
  try {
    await auth.deleteUser(id);
    await usuariosCollection.doc(id).delete();
    return res.json({ message: `Usuario ${id} eliminado exitosamente` });
  } catch (error) {
    console.error('Error eliminando usuario:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};

/**
 * PUT /api/usuarios/:id/password
 * -------------------------------
 * Cambiar contraseña de un usuario
 * Solo el propio usuario puede cambiar su contraseña
 * Password mínima: 6 caracteres
 */
exports.cambiarPassword = async (req, res) => {
  const { id } = req.params;
  const { password } = req.body;

  if (req.user.uid !== id) return res.status(403).json({ error: 'Solo puedes cambiar tu contraseña' });
  if (!password || password.length < 6) return res.status(400).json({ error: 'Contraseña inválida' });

  try {
    await auth.updateUser(id, { password });
    // Actualizar también en Firestore
    await usuariosCollection.doc(id).update({ password });
    return res.json({ message: 'Contraseña actualizada correctamente' });
  } catch (error) {
    console.error('Error cambiando contraseña:', error.message);
    return res.status(500).json({ error: 'Error interno del servidor', detalles: error.message });
  }
};
