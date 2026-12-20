const express = require('express');
const router = express.Router();
const torreController = require('../src/controller/torreController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE TORRES DE TELECOMUNICACIONES (/api/torre y /api/Torre)
 * ============================================================================
 * Endpoints para listar, consultar por ID, registrar y actualizar las torres
 * utilizadas para enlaces inalámbricos por antena.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), torreController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), torreController.getById);
router.post('/', requireRole('Administrador'), torreController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), torreController.update);

module.exports = router;
