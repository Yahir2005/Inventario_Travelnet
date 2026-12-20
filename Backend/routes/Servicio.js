const express = require('express');
const router = express.Router();
const servicioController = require('../src/controller/servicioController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE SERVICIOS (/api/servicio y /api/servicios)
 * ============================================================================
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), servicioController.getAll);
router.get('/reporte/:reporteId', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('reporteId'), servicioController.getByReporte);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), servicioController.getById);
router.post('/', requireRole('Administrador', 'Instalador'), servicioController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), servicioController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), servicioController.remove);

module.exports = router;

