const Servicio = require('../model/servicio');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;
const ESTADOS_SERVICIO = ['Realizado', 'Pospuesto'];

/**
 * ============================================================================
 * CONTROLADOR DE SERVICIOS TÉCNICOS (servicioController.js)
 * ============================================================================
 * Gestiona el catálogo de servicios técnicos completados o pospuestos sobre reportes.
 */

const getAll = async (req, res, next) => {
    try {
        const servicios = await Servicio.findAll(req.db);
        res.json(servicios);
    } catch (error) {
        next(error);
    }
};

const getById = async (req, res, next) => {
    try {
        const servicio = await Servicio.findByPk(req.db, req.params.id);
        if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
        res.json(servicio);
    } catch (error) {
        next(error);
    }
};

const getByReporte = async (req, res, next) => {
    try {
        const servicios = await Servicio.findByReporte(req.db, req.params.reporteId);
        res.json(servicios);
    } catch (error) {
        next(error);
    }
};

const create = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ error: 'No autorizado. Usuario no identificado en el token.' });
        }

        const { ReporteId, Observaciones, Estado, Pago, Fecha_Finalizado, Uuid_local, Sincronizado } = req.body || {};

        if (!isPositiveInt(ReporteId)) {
            return res.status(400).json({ error: 'ReporteId válido es requerido.' });
        }
        if (Estado !== undefined && !ESTADOS_SERVICIO.includes(Estado)) {
            return res.status(400).json({ error: 'Estado inválido. Solo se permite Realizado o Pospuesto.' });
        }
        if (Pago !== undefined && Pago !== null && Pago !== '') {
            const pagoNum = Number(Pago);
            if (!Number.isFinite(pagoNum) || pagoNum < 0) {
                return res.status(400).json({ error: 'Pago debe ser mayor o igual a 0.' });
            }
        }

        const payload = {
            UsuarioId: Number(req.user.id),
            ReporteId: Number(ReporteId),
            Observaciones,
            Estado: Estado || 'Realizado',
            Pago: Pago !== undefined && Pago !== null && Pago !== '' ? Number(Pago) : null,
            Fecha_Finalizado,
            Uuid_local,
            Sincronizado
        };
        const servicio = await Servicio.create(req.db, payload);
        res.status(201).json(servicio);
    } catch (error) {
        next(error);
    }
};

const update = async (req, res, next) => {
    try {
        const exist = await Servicio.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Servicio no encontrado' });

        const { Observaciones, Estado, Pago, Fecha_Finalizado, Sincronizado } = req.body || {};

        if (Estado !== undefined && !ESTADOS_SERVICIO.includes(Estado)) {
            return res.status(400).json({ error: 'Estado inválido. Solo se permite Realizado o Pospuesto.' });
        }
        if (Pago !== undefined && Pago !== null && Pago !== '') {
            const pagoNum = Number(Pago);
            if (!Number.isFinite(pagoNum) || pagoNum < 0) {
                return res.status(400).json({ error: 'Pago debe ser mayor o igual a 0.' });
            }
        }

        const servicioUpdated = await Servicio.update(req.db, req.params.id, {
            Observaciones,
            Estado,
            Pago: Pago !== undefined ? (Pago !== null && Pago !== '' ? Number(Pago) : null) : undefined,
            Fecha_Finalizado,
            Sincronizado
        });
        res.json(servicioUpdated);
    } catch (error) {
        next(error);
    }
};

const remove = async (req, res, next) => {
    try {
        const deleted = await Servicio.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Servicio no encontrado' });
        res.json({ message: 'Servicio eliminado correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, getByReporte, create, update, remove };

