const express = require('express');
const router = express.Router();
const corteCajaController = require('../src/controller/corteCajaController');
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
 * RUTAS DE CORTE DE CAJA (/api/corteCaja)
 * ============================================================================
 * Endpoints para listar, consultar por ID, registrar, actualizar y eliminar
 * los cortes de caja de los turnos de cobranza.
 */
router.get('/', requireRole('Administrador', 'Mostrador'), corteCajaController.getAll);
router.get('/:id', requireRole('Administrador', 'Mostrador'), validateIdParam, corteCajaController.getById);
router.post('/', requireRole('Administrador', 'Mostrador'), corteCajaController.create);
router.put('/:id', requireRole('Administrador'), validateIdParam, corteCajaController.update);
router.delete('/:id', requireRole('Administrador'), validateIdParam, corteCajaController.remove);

module.exports = router;
