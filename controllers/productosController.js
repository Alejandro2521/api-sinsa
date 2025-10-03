/**
 * Controlador de Productos
 * -----------------------
 * Este módulo maneja todas las operaciones relacionadas con productos.
 * Middlewares recomendados en rutas:
 * - authMiddleware: Verifica que el usuario esté autenticado
 * - adminOnly: Solo admins pueden crear o eliminar
 */

const { db } = require('../config/firebase');
const collection = db.collection('productos');

/**
 * GET /api/productos
 * ------------------
 * Obtener todos los productos.
 * Cualquier usuario autenticado puede acceder.
 */
exports.getProductos = async (req, res) => {
    try {
        // Obtenemos todos los documentos de la colección
        const snapshot = await collection.get();
        const productos = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        return res.json({
            message: 'Productos obtenidos exitosamente',
            data: productos
        });
    } catch (error) {
        console.error('Error obteniendo productos:', error.message);
        return res.status(500).json({
            error: 'Error interno del servidor',
            detalles: error.message
        });
    }
};

/**
 * POST /api/productos
 * -------------------
 * Crear un nuevo producto.
 * Solo accesible por usuarios admin.
 * Soporta imagen opcional enviada en 'form-data' como 'imagen'.
 */
exports.createProducto = async (req, res) => {
    try {
        const { nombre, precio, stock } = req.body;
        let imagen = null;

        // Validación: campos obligatorios
        if (!nombre || precio == null || stock == null) {
            return res.status(400).json({ error: 'Faltan datos requeridos: nombre, precio o stock' });
        }

        // Si hay archivo de imagen, guardamos la ruta
        if (req.file) imagen = req.file.path;

        // Agregamos el producto a Firestore
        const newDoc = await collection.add({
            nombre,
            precio,
            stock,
            imagen,
            creadoPor: req.user.uid, // Usuario que crea el producto
            creadoEn: new Date()     // Fecha de creación
        });

        return res.status(201).json({
            message: 'Producto creado exitosamente',
            producto: { id: newDoc.id, nombre, precio, stock, imagen }
        });
    } catch (error) {
        console.error('Error creando producto:', error.message);
        return res.status(500).json({
            error: 'Error interno del servidor',
            detalles: error.message
        });
    }
};

/**
 * PUT /api/productos/:id
 * ----------------------
 * Actualizar un producto completamente.
 * Cualquier usuario autenticado puede actualizar.
 * Soporta reemplazo de imagen.
 */
exports.updateProducto = async (req, res) => {
    try {
        const { id } = req.params;
        const { nombre, precio, stock } = req.body;

        // Validación: campos obligatorios para PUT (reemplazo completo)
        if (!nombre || precio == null || stock == null) {
            return res.status(400).json({
                error: 'Se deben enviar todos los campos: nombre, precio, stock'
            });
        }

        const docRef = collection.doc(id);
        const docSnap = await docRef.get();

        // Verificamos que el producto exista
        if (!docSnap.exists) {
            return res.status(404).json({ error: 'Producto no encontrado' });
        }

        // Reemplazo de imagen si se envía nueva
        let imagen = docSnap.data().imagen || null;
        if (req.file) {
            imagen = req.file.path;
        }

        // Guardamos el reemplazo completo del producto
        await docRef.set({
            nombre,
            precio,
            stock,
            imagen,
            creadoPor: docSnap.data().creadoPor, // Mantener creador original
            creadoEn: docSnap.data().creadoEn,   // Mantener fecha de creación
            actualizadoPor: req.user.uid,        // Usuario que actualiza
            actualizadoEn: new Date()            // Fecha de actualización
        });

        return res.json({
            message: `Producto ${id} actualizado correctamente`,
            producto: { id, nombre, precio, stock, imagen }
        });
    } catch (error) {
        console.error(`Error actualizando producto ${req.params.id}:`, error.message);
        return res.status(500).json({
            error: 'Error interno del servidor',
            detalles: error.message
        });
    }
};

/**
 * DELETE /api/productos/:id
 * -------------------------
 * Eliminar un producto por ID.
 * Solo accesible por usuarios admin.
 */
exports.deleteProducto = async (req, res) => {
    try {
        const { id } = req.params;

        // Eliminamos el documento de Firestore
        await collection.doc(id).delete();

        return res.json({
            message: `Producto ${id} eliminado exitosamente`
        });
    } catch (error) {
        console.error(`Error eliminando producto ${req.params.id}:`, error.message);
        return res.status(500).json({
            error: 'Error interno del servidor',
            detalles: error.message
        });
    }
};
