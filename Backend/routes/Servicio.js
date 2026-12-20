var express = require('express');
var router = express.Router();
var servicioController = require('../src/controller/servicioController');

/**
 * ============================================================================
 * RUTAS DE SERVICIOS (/api/servicio)
 * ============================================================================
 */
router.get('/', servicioController.getAll);
router.get('/reporte/:reporteId', servicioController.getByReporte);
router.get('/:id', servicioController.getById);
router.post('/', servicioController.create);
router.put('/:id', servicioController.update);
router.delete('/:id', servicioController.remove);

module.exports = router;
