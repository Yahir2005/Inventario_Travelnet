const PagoDetalle = require('../model/pagoDetalle');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;

/**
 * ============================================================================
 * CONTROLADOR DE DETALLE DE PAGOS (pagoDetalleController.js)
 * ============================================================================
 * Administra los registros de la tabla `Pago_Detalle`, que vinculan un cobro
 * (`PagoId`) con cada mes cubierto (`MensualidadId`) y su `Monto_Abonado`.
 */

/** Obtiene todos los detalles de pago */
const getAll = async (req, res, next) => {
    try {
        const detalles = await PagoDetalle.findAll(req.db);
        res.json(detalles);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un detalle de pago por su ID */
const getById = async (req, res, next) => {
    try {
        const detalle = await PagoDetalle.findByPk(req.db, req.params.id);
        if (!detalle) return res.status(404).json({ error: 'Detalle de pago no encontrado' });
        res.json(detalle);
    } catch (error) {
        next(error);
    }
};

/** Crea un nuevo registro en `Pago_Detalle` */
const create = async (req, res, next) => {
    try {
        const { PagoId, MensualidadId, Monto_Abonado } = req.body || {};
        const montoNum = Number(Monto_Abonado);

        if (!isPositiveInt(PagoId) || !isPositiveInt(MensualidadId)) {
            return res.status(400).json({ error: 'PagoId y MensualidadId deben ser enteros positivos.' });
        }
        if (!Number.isFinite(montoNum) || montoNum <= 0) {
            return res.status(400).json({ error: 'Monto_Abonado debe ser mayor a 0.' });
        }

        const detalle = await PagoDetalle.create(req.db, {
            PagoId: Number(PagoId),
            MensualidadId: Number(MensualidadId),
            Monto_Abonado: montoNum
        });
        res.status(201).json(detalle);
    } catch (error) {
        next(error);
    }
};

/** Actualiza un registro existente de `Pago_Detalle` */
const update = async (req, res, next) => {
    try {
        const exist = await PagoDetalle.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Detalle de pago no encontrado' });

        const { PagoId, MensualidadId, Monto_Abonado } = req.body || {};
        const montoNum = Number(Monto_Abonado);

        if (!isPositiveInt(PagoId) || !isPositiveInt(MensualidadId)) {
            return res.status(400).json({ error: 'PagoId y MensualidadId deben ser enteros positivos.' });
        }
        if (!Number.isFinite(montoNum) || montoNum <= 0) {
            return res.status(400).json({ error: 'Monto_Abonado debe ser mayor a 0.' });
        }

        const detalleUpdated = await PagoDetalle.update(req.db, req.params.id, {
            PagoId: Number(PagoId),
            MensualidadId: Number(MensualidadId),
            Monto_Abonado: montoNum
        });
        res.json(detalleUpdated);
    } catch (error) {
        next(error);
    }
};

/** Elimina un registro de `Pago_Detalle` por su ID */
const remove = async (req, res, next) => {
    try {
        const removed = await PagoDetalle.remove(req.db, req.params.id);
        if (!removed) return res.status(404).json({ error: 'Detalle de pago no encontrado' });
        res.json({ message: 'Detalle de pago eliminado correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove };
