const express = require('express');
const router = express.Router();
const bonificacionController = require('../src/controller/bonificacionController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE BONIFICACIONES (/api/bonificacion y /api/bonificaciones)
 * ============================================================================
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), bonificacionController.getAll);
router.get('/cliente/:clienteId', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('clienteId'), bonificacionController.getByCliente);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), bonificacionController.getById);
router.post('/', requireRole('Administrador'), bonificacionController.create);

module.exports = router;

