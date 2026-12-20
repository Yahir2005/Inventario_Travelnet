const Torre = require('../model/Torre');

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
 * CONTROLADOR DE TORRES (torreController.js)
 * ============================================================================
 * Procesa las peticiones HTTP para listar, consultar por ID, registrar y
 * actualizar las torres de telecomunicaciones (enlaces por Antena).
 */

/** Obtiene todas las torres registradas */
const getAll = async (req, res, next) => {
    try {
        const torre = await Torre.findAll(req.db);
        res.json(torre);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una torre específica por su ID */
const getById = async (req, res, next) => {
    try {
        const torre = await Torre.findByPk(req.db, req.params.id);
        if (!torre) return res.status(404).json({ error: 'Torre no encontrada' });
        res.json(torre);
    } catch (error) {
        next(error);
    }
};

/** Crea una nueva torre en la base de datos */
const create = async (req, res, next) => {
    try {
        const { Nombre, Ubicacion, Latitud, Longitud, Active } = req.body || {};

        if (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50) {
            return res.status(400).json({ error: 'Nombre es obligatorio y no debe exceder 50 caracteres.' });
        }
        const coordErr = validateCoords(Latitud, Longitud);
        if (coordErr) return res.status(400).json({ error: coordErr });

        const torre = await Torre.create(req.db, {
            Nombre: Nombre.trim(),
            Ubicacion,
            Latitud,
            Longitud,
            Active
        });
        res.status(201).json(torre);
    } catch (error) {
        next(error);
    }
};

/** Actualiza el nombre o la ubicación de una torre existente */
const update = async (req, res, next) => {
    try {
        const exist = await Torre.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Torre no encontrada' });

        const { Nombre, Ubicacion, Latitud, Longitud, Active } = req.body || {};

        if (Nombre !== undefined && (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50)) {
            return res.status(400).json({ error: 'Nombre no puede estar vacío ni exceder 50 caracteres.' });
        }
        const coordErr = validateCoords(Latitud, Longitud);
        if (coordErr) return res.status(400).json({ error: coordErr });

        const torreUpdated = await Torre.update(req.db, req.params.id, {
            Nombre: Nombre !== undefined ? Nombre.trim() : undefined,
            Ubicacion,
            Latitud,
            Longitud,
            Active
        });
        res.json(torreUpdated);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update };
