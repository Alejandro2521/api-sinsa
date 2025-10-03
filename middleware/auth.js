// middleware/auth.js

/**
 * Middleware de autenticación y autorización
 * ------------------------------------------
 * 1. authMiddleware: valida el token JWT de Firebase y asigna `req.user`.
 * 2. adminOnly: restringe acceso solo a administradores.
 * 3. ownerOrAdmin: permite que un usuario acceda a su propio recurso o que un admin acceda a cualquiera.
 */

const { auth } = require('../config/firebase'); // Firebase Admin SDK

/**
 * authMiddleware
 * ----------------------
 * Valida el token enviado en la cabecera Authorization (Bearer TOKEN)
 * Asigna req.user con { uid, email, rol }.
 * Si el token no es válido o falta, retorna 401.
 */
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ error: 'Token requerido en formato Bearer' });
    }

    const token = authHeader.split(' ')[1];

    // Verificar token con Firebase Admin SDK
    const decodedToken = await auth.verifyIdToken(token);

    // Tomar rol desde custom claims
    const rol = decodedToken?.rol || decodedToken?.customClaims?.rol || 'usuario';

    req.user = {
      uid: decodedToken.uid,
      email: decodedToken.email,
      rol,
    };

    next();
  } catch (error) {
    console.error('Error en authMiddleware:', error);
    return res.status(401).json({ error: 'Token inválido o expirado' });
  }
};

/**
 * adminOnly
 * ----------------------
 * Middleware que permite el acceso solo a administradores.
 * Si el usuario no es admin, retorna 403.
 */
const adminOnly = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Usuario no autenticado' });
  }
  if (req.user.rol !== 'admin') {
    return res.status(403).json({ error: 'Acceso solo para administradores' });
  }
  next();
};

/**
 * ownerOrAdmin
 * ----------------------
 * Middleware que permite que un usuario acceda solo a su propio recurso,
 * o que un admin acceda a cualquiera.
 * Se espera que el parámetro de ruta sea `:id`.
 */
const ownerOrAdmin = (req, res, next) => {
  const { id } = req.params;

  if (!req.user) {
    return res.status(401).json({ error: 'Usuario no autenticado' });
  }

  // Si es admin o dueño del recurso, permitir
  if (req.user.rol === 'admin' || req.user.uid === id) {
    return next();
  }

  return res.status(403).json({ error: 'No tienes permisos para realizar esta acción' });
};

module.exports = {
  authMiddleware,
  adminOnly,
  ownerOrAdmin,
};
