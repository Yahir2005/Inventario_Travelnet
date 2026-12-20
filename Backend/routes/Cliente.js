const express = require('express');
const router = express.Router();
const clienteController = require('../src/controller/clienteController');
const { requireRole } = require('../src/middleware/auth');
const { validateIdParam } = require('../src/middleware/validateId');

/**
 * ============================================================================
 * RUTAS DE CLIENTES (/api/cliente)
 * ============================================================================
 * Conecta las peticiones HTTP de Angular con el controlador `clienteController`:
 * - GET /api/cliente/lista-detallada -> Clientes con su conteo de instalaciones y última foto.
 * - GET /api/cliente                 -> Catálogo básico de clientes.
 * - GET /api/cliente/:id             -> Obtener un cliente por ID.
 * - POST /api/cliente                -> Crear un cliente nuevo.
 * - PUT /api/cliente/:id             -> Actualizar datos o estado de un cliente.
 * - DELETE /api/cliente/:id          -> Eliminar un cliente.
 */
router.get('/lista-detallada', requireRole('Administrador', 'Mostrador', 'Instalador'), clienteController.getClienteInstallationsList);

router.get('/', requireRole('Administrador', 'Mostrador', 'Instalador'), clienteController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam('id'), clienteController.getById);
router.post('/', requireRole('Administrador', 'Mostrador', 'Instalador'), clienteController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam('id'), clienteController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam('id'), clienteController.remove);

module.exports = router;

