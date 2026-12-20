const express = require('express');
const router = express.Router();
const planController = require('../src/controller/planController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE PLANES Y TARIFAS (/api/plan)
 * ============================================================================
 * Endpoints para administrar tanto el catálogo de tarifas por modalidad
 * (`/api/plan/tarifas`) como los paquetes de velocidad (`/api/plan`).
 */
router.get('/tarifas', requireRole('Administrador', 'Mostrador', 'Instalador'), planController.getAllTarifas);
router.get('/tarifas/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), planController.getTarifaById);
router.post('/tarifas', requireRole('Administrador'), planController.createTarifa);
router.put('/tarifas/:id', requireRole('Administrador'), validateIdParam('id'), planController.updateTarifa);
router.delete('/tarifas/:id', requireRole('Administrador'), validateIdParam('id'), planController.removeTarifa);

router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), planController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), planController.getById);
router.post('/', requireRole('Administrador'), planController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), planController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), planController.remove);

module.exports = router;

