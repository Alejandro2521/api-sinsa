// index.js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middlewares globales
app.use(cors());
app.use(express.json());

// Importar rutas
const authRoutes = require('./routes/auth');
const usuariosRoutes = require('./routes/usuarios');
const sucursalesRoutes = require('./routes/sucursales');
const productosRoutes = require('./routes/productos');
const solicitudesRoutes = require('./routes/solicitudes');

// Rutas públicas
app.use('/api', authRoutes); // login y refresh token

// Rutas protegidas (los middlewares ya se aplican dentro de cada router)
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/sucursales', sucursalesRoutes);
app.use('/api/productos', productosRoutes);
app.use('/api/solicitudes', solicitudesRoutes);

// Ruta principal
app.get('/', (req, res) => {
    res.send('API Sinsa funcionando ✅');
});

// Arrancar servidor
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`🚀 Servidor corriendo en puerto ${PORT}`);
});
