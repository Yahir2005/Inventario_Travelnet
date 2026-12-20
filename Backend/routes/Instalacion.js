const express = require('express');
const router = express.Router();
const instalacionController = require('../src/controller/instalacionController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE INSTALACIONES (/api/instalacion)
 * ============================================================================
 * Endpoints para consultar instalaciones (con versión detallada que une cliente,
 * plan, localidad, OLT/Torre y fotos), crear, actualizar y dar de baja.
 */
router.get('/lista-detallada', requireRole('Administrador', 'Mostrador', 'Instalador'), instalacionController.getAllDetallado);
router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), instalacionController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), instalacionController.getById);
router.post('/', requireRole('Administrador', 'Mostrador', 'Instalador'), instalacionController.create);
router.put('/:id', requireRole('Administrador', 'Instalador'), validateIdParam('id'), instalacionController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), instalacionController.remove);

module.exports = router;


