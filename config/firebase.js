// Cargar variables de entorno (.env)
require("dotenv").config();

// Importar Firebase Admin SDK
const admin = require("firebase-admin");

/**
 * Inicializamos Firebase Admin usando credenciales de service account
 * 👉 Las credenciales se pasan desde el archivo .env
 *    Importante: la clave privada debe reemplazar los \n por saltos de línea reales
 */
if (!admin.apps.length) { // Evita reinicialización en hot reload
  admin.initializeApp({
    credential: admin.credential.cert({
      type: process.env.FIREBASE_TYPE,
      project_id: process.env.FIREBASE_PROJECT_ID,
      private_key: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, "\n"),
      client_email: process.env.FIREBASE_CLIENT_EMAIL,
    }),
  });
}

// Inicializar servicios de Firebase que vas a usar
const db = admin.firestore();   // Base de datos Firestore
const auth = admin.auth();      // Servicio de autenticación

// Exportar los servicios para usarlos en tus controladores
module.exports = { db, auth, admin };
