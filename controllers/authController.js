const axios = require("axios");
const { auth, db } = require("../config/firebase"); // Admin SDK para claims y Firestore

const login = async (req, res) => {
  const { correo, password } = req.body;

  if (!correo || !password) {
    return res.status(400).json({ error: "Correo y contraseña son requeridos" });
  }

  try {
    // 🔹 Llamada a Firebase REST API
    const url = `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${process.env.FIREBASE_API_KEY}`;
    const response = await axios.post(url, {
      email: correo,
      password,
      returnSecureToken: true,
    });

    const { idToken, refreshToken, expiresIn, localId, email } = response.data;

    // 🔹 Obtener Custom Claims
    const decodedToken = await auth.verifyIdToken(idToken);

    // 🔹 Obtener rol real desde Firestore
    const userDoc = await db.collection("usuarios").doc(localId).get();
    const rol = userDoc.exists ? userDoc.data().rol : (decodedToken?.admin ? "admin" : "usuario");

    // 🔹 Respuesta al cliente
    return res.json({
      message: "✅ Login exitoso",
      user: { uid: localId, correo: email, rol },
      token: idToken,
      refreshToken,
      expiresIn,
      claims: decodedToken,
    });

  } catch (error) {
    console.error("Error en login:", error.response?.data || error.message);
    return res.status(401).json({
      error: "Correo o contraseña incorrectos",
      detalles: error.response?.data || error.message,
    });
  }
};

const refreshToken = async (req, res) => {
  const { refreshToken } = req.body;

  if (!refreshToken) return res.status(400).json({ error: "refreshToken es requerido" });

  try {
    const url = `https://securetoken.googleapis.com/v1/token?key=${process.env.FIREBASE_API_KEY}`;
    const response = await axios.post(url, new URLSearchParams({
      grant_type: "refresh_token",
      refresh_token: refreshToken,
    }));

    const { id_token, user_id, expires_in, refresh_token } = response.data;

    return res.json({
      message: "Token refrescado",
      user: { uid: user_id },
      token: id_token,
      refreshToken: refresh_token,
      expiresIn: expires_in,
    });
  } catch (error) {
    console.error("Error refrescando token:", error.response?.data || error.message);
    return res.status(401).json({
      error: "No se pudo refrescar el token",
      detalles: error.response?.data || error.message,
    });
  }
};

module.exports = { login, refreshToken };
