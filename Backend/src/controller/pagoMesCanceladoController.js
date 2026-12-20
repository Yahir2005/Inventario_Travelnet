const PagoMesCancelado = require('../model/PagoMesCancelado');

/**
 * ============================================================================
 * CONTROLADOR DE MENSUALIDADES CANCELADAS (pagoMesCanceladoController.js)
 * ============================================================================
 * Permite consultar y administrar la bitácora de auditoría de mensualidades
 * que han sido canceladas o dadas de baja, incluyendo el motivo y el usuario.
 */

/** Obtiene todos los registros de mensualidades canceladas */
const getAll = async (req, res, next) => {
    try {
        const pagoMesCancelado = await PagoMesCancelado.findAll(req.db);
        res.json(pagoMesCancelado);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un registro de cancelación específico por su ID */
const getById = async (req, res, next) => {
    try {
        const pagoMesCancelado = await PagoMesCancelado.findByPk(req.db, req.params.id);
        if (!pagoMesCancelado) return res.status(404).json({ error: 'Pago mes cancelado no encontrado' });
        res.json(pagoMesCancelado);
    } catch (error) {
        next(error);
    }
};

/** Crea un nuevo registro en la bitácora de cancelaciones */
const create = async (req, res, next) => {
    try {
        const { PagoId, MensualidadId, MotivoId, Motivo, Observaciones } = req.body || {};
        const pagoMesCancelado = await PagoMesCancelado.create(req.db, {
            PagoId,
            MensualidadId,
            UsuarioId: Number(req.user.id),
            MotivoId,
            Motivo,
            Observaciones
        });
        res.status(201).json(pagoMesCancelado);
    } catch (error) {
        next(error);
    }
};

/** Actualiza el motivo u observaciones de un registro de cancelación (sin alterar PagoId ni UsuarioId) */
const update = async (req, res, next) => {
    try {
        const exist = await PagoMesCancelado.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Pago mes cancelado no encontrado' });

        const { MotivoId, Motivo, Observaciones } = req.body || {};
        const pagoMesCanceladoUpdated = await PagoMesCancelado.update(req.db, req.params.id, {
            MotivoId,
            Motivo,
            Observaciones
        });
        res.json(pagoMesCanceladoUpdated);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update };
