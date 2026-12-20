const express = require('express');
const router = express.Router();
const pagoDetalleController = require('../src/controller/pagoDetalleController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE DETALLE DE PAGOS (/api/pagoDetalle)
 * ============================================================================
 * Endpoints CRUD para la tabla puente `Pago_Detalle`, que relaciona un `Pago`
 * con una o varias `Mensualidades` cubiertas por ese cobro.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), pagoDetalleController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), pagoDetalleController.getById);
router.post('/', requireRole('Administrador'), pagoDetalleController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), pagoDetalleController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), pagoDetalleController.remove);

module.exports = router;
