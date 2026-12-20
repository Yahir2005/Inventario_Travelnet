const express = require('express');
const router = express.Router();
const oltController = require('../src/controller/oltController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE EQUIPOS OLT (/api/olt y /api/OLT)
 * ============================================================================
 * Endpoints para listar, consultar por ID, registrar y actualizar las terminales
 * de línea óptica (OLT) de la red de fibra.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), oltController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), oltController.getById);
router.post('/', requireRole('Administrador'), oltController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), oltController.update);

module.exports = router;
