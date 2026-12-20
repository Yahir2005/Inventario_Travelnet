const express = require('express');
const router = express.Router();
const pagoMesCanceladoController = require('../src/controller/pagoMesCanceladoController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE HISTORIAL DE MENSUALIDADES CANCELADAS (/api/pagoMesCancelado)
 * ============================================================================
 * Endpoints para consultar y registrar la bitácora de auditoría cuando se da
 * de baja o cancela una mensualidad pagada.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), pagoMesCanceladoController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), pagoMesCanceladoController.getById);
router.post('/', requireRole('Administrador'), pagoMesCanceladoController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), pagoMesCanceladoController.update);

module.exports = router;
