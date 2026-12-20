var express = require('express');
var router = express.Router();
var bonificacionController = require('../src/controller/bonificacionController');

/**
 * ============================================================================
 * RUTAS DE BONIFICACIONES (/api/bonificacion)
 * ============================================================================
 */
router.get('/', bonificacionController.getAll);
router.get('/cliente/:clienteId', bonificacionController.getByCliente);
router.get('/:id', bonificacionController.getById);
router.post('/', bonificacionController.create);

module.exports = router;
