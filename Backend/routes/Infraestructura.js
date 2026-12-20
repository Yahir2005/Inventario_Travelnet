const express = require('express');
const router = express.Router();
const infraestructuraController = require('../src/controller/infraestructuraController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE INFRAESTRUCTURA (/api/infraestructura)
 * ============================================================================
 * Endpoints CRUD para la tabla `Infraestructura`, que vincula el tipo de enlace
 * (`Fibra` o `Antena`) con la OLT o la Torre correspondiente.
 */
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), infraestructuraController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), infraestructuraController.getById);
router.post('/', requireRole('Administrador'), infraestructuraController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), infraestructuraController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), infraestructuraController.remove);

module.exports = router;

