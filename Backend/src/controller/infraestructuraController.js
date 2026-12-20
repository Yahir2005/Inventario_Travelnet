const Infraestructura = require('../model/infraestructura');

const validateCoords = (Latitud, Longitud) => {
    if (Latitud !== undefined && Latitud !== null && Latitud !== '') {
        const lat = Number(Latitud);
        if (!Number.isFinite(lat) || lat < -90 || lat > 90) return 'Latitud debe estar entre -90 y 90.';
    }
    if (Longitud !== undefined && Longitud !== null && Longitud !== '') {
        const lng = Number(Longitud);
        if (!Number.isFinite(lng) || lng < -180 || lng > 180) return 'Longitud debe estar entre -180 y 180.';
    }
    return null;
};

/**
 * ============================================================================
 * CONTROLADOR DE INFRAESTRUCTURA (infraestructuraController.js)
 * ============================================================================
 * Administra los registros de la tabla `Infraestructura`, que relacionan
 * el tipo de tecnología (`OLT`, `Torre`, etc.) con sus datos y coordenadas.
 */

/** Lista todos los registros de infraestructura (opcionalmente filtrados por `?tipo=OLT|Torre`) */
const getAll = async (req, res, next) => {
    try {
        const items = await Infraestructura.findAll(req.db, req.query.tipo || null);
        res.json(items);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un registro de infraestructura por su ID */
const getById = async (req, res, next) => {
    try {
        const item = await Infraestructura.findByPk(req.db, req.params.id);
        if (!item) return res.status(404).json({ error: 'Infraestructura no encontrada' });
        res.json(item);
    } catch (error) {
        next(error);
    }
};

/** Crea un registro de infraestructura con lista blanca y validación */
const create = async (req, res, next) => {
    try {
        const { Tipo, Nombre, Ubicacion, Latitud, Longitud, Active } = req.body || {};

        if (typeof Tipo !== 'string' || !Tipo.trim() || Tipo.trim().length > 30) {
            return res.status(400).json({ error: 'Tipo es obligatorio y no debe exceder 30 caracteres.' });
        }
        if (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50) {
            return res.status(400).json({ error: 'Nombre es obligatorio y no debe exceder 50 caracteres.' });
        }
        const coordErr = validateCoords(Latitud, Longitud);
        if (coordErr) return res.status(400).json({ error: coordErr });

        const item = await Infraestructura.create(req.db, {
            Tipo: Tipo.trim(),
            Nombre: Nombre.trim(),
            Ubicacion,
            Latitud,
            Longitud,
            Active
        });
        res.status(201).json(item);
    } catch (error) {
        next(error);
    }
};

/** Actualiza un registro de infraestructura existente */
const update = async (req, res, next) => {
    try {
        const exist = await Infraestructura.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Infraestructura no encontrada' });

        const { Tipo, Nombre, Ubicacion, Latitud, Longitud, Active } = req.body || {};

        if (Tipo !== undefined && (typeof Tipo !== 'string' || !Tipo.trim() || Tipo.trim().length > 30)) {
            return res.status(400).json({ error: 'Tipo no puede estar vacío ni exceder 30 caracteres.' });
        }
        if (Nombre !== undefined && (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50)) {
            return res.status(400).json({ error: 'Nombre no puede estar vacío ni exceder 50 caracteres.' });
        }
        const coordErr = validateCoords(Latitud, Longitud);
        if (coordErr) return res.status(400).json({ error: coordErr });

        const updated = await Infraestructura.update(req.db, req.params.id, {
            Tipo: Tipo !== undefined ? Tipo.trim() : undefined,
            Nombre: Nombre !== undefined ? Nombre.trim() : undefined,
            Ubicacion,
            Latitud,
            Longitud,
            Active
        });
        res.json(updated);
    } catch (error) {
        next(error);
    }
};

/** Desactiva un registro de infraestructura si no tiene instalaciones activas */
const remove = async (req, res, next) => {
    try {
        const deleted = await Infraestructura.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Infraestructura no encontrada' });
        res.json({ message: 'Infraestructura eliminada correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove };

