const express = require('express');
const router = express.Router();
const localidadController = require('../src/controller/localidadController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE LOCALIDADES (/api/localidad)
 * ============================================================================
 * Endpoints para listar, consultar, crear y editar el catálogo de localidades
 * o comunidades donde TravelNet brinda cobertura.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), localidadController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), localidadController.getById);
router.post('/', requireRole('Administrador'), localidadController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), localidadController.update);

module.exports = router;
