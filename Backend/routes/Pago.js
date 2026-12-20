const express = require('express');
const router = express.Router();
const pagoController = require('../src/controller/pagoController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE PAGOS Y COBRANZA (/api/pago)
 * ============================================================================
 * Endpoints principales de cobranza:
 * - GET  /api/pago                  -> Lista de instalaciones con su último estado de pago y atraso.
 * - GET  /api/pago/exportar         -> Datos completos para generar el reporte en Excel.
 * - GET  /api/pago/pendientes-corte -> Pagos en efectivo pendientes de incluir en un Corte de Caja.
 * - POST /api/pago/desglose         -> Desglose de una lista de IDs de pago para ver detalles de un corte.
 * - POST /api/pago/procesar         -> Procesa un pago mediante procedimiento almacenado.
 * - GET / POST / PUT                -> Operaciones CRUD de un pago individual.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), pagoController.getAll);
router.get('/exportar', requireRole('Administrador'), pagoController.getExportar);
router.get('/pendientes-corte', requireRole('Administrador', 'Mostrador'), pagoController.getPendientesCorte);
router.post('/desglose', requireRole('Administrador', 'Mostrador'), pagoController.getDesglose);
router.post('/procesar', requireRole('Administrador', 'Mostrador'), pagoController.procesarPago);
router.post('/cancelar', requireRole('Administrador'), pagoController.cancelarPago);
router.post('/:id/cancelar', requireRole('Administrador'), validateIdParam('id'), pagoController.cancelarPago);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), pagoController.getById);
router.post('/', requireRole('Administrador', 'Mostrador'), pagoController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), pagoController.update);

module.exports = router;
