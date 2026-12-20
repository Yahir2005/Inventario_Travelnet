const express = require('express');
const router = express.Router();
const imagen_InstalacionController = require('../src/controller/imagen_InstalacionController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE IMÁGENES DE INSTALACIÓN (/api/imagenInstalacion)
 * ============================================================================
 * Endpoints para consultar y subir fotografías de evidencia técnica (en Base64)
 * asociadas a una instalación.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), imagen_InstalacionController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), imagen_InstalacionController.getById);
router.post('/', requireRole('Administrador', 'Mostrador', 'Instalador'), imagen_InstalacionController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), imagen_InstalacionController.update);

module.exports = router;
