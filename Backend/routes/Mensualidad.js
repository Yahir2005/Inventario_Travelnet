const express = require('express');
const router = express.Router();
const mensualidadController = require('../src/controller/mensualidadController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE MENSUALIDADES (/api/mensualidad)
 * ============================================================================
 * Endpoints para consultar todas las mensualidades, filtrar por `instalacionId`,
 * cancelar un mes pagado guardando el motivo en bitácora, o editarlo.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), mensualidadController.getAll);
router.get('/instalacion/:instalacionId', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('instalacionId'), mensualidadController.getByInstalacion);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), mensualidadController.getById);
router.post('/cancelar', requireRole('Administrador'), mensualidadController.cancelar);
router.post('/', requireRole('Administrador'), mensualidadController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), mensualidadController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), mensualidadController.remove);

module.exports = router;
