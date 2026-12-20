const express = require('express');
const router = express.Router();
const UsuarioController = require('../src/controller/usuarioController');
const { requireRole } = require('../src/middleware/auth');

const validateIdParam = (req, res, next) => {
    if (!/^[1-9]\d*$/.test(req.params.id)) {
        return res.status(400).json({ error: 'El parámetro id debe ser un entero positivo.' });
    }
    req.params.id = Number(req.params.id);
    return next();
};

/**
 * ============================================================================
 * RUTAS DE USUARIOS Y AUTENTICACIÓN (/api/usuarios)
 * ============================================================================
 * Endpoints para iniciar sesión (`POST /api/usuarios/login`), consultar
 * usuarios activos y realizar el CRUD de empleados del sistema.
 */
router.post('/login', UsuarioController.login);
router.get('/activos', requireRole('Administrador', 'Mostrador', 'Instalador'), UsuarioController.getByActive);

router.get('/', requireRole('Administrador'), UsuarioController.getAll);
router.post('/', requireRole('Administrador'), UsuarioController.create);

router.get('/:id', requireRole('Administrador', 'Mostrador', 'Instalador'), validateIdParam, UsuarioController.getById);
router.put('/:id', requireRole('Administrador'), validateIdParam, UsuarioController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam, UsuarioController.remove);

module.exports = router;
