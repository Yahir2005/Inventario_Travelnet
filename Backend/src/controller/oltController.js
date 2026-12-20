const OLT = require('../model/OLT');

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
 * CONTROLADOR DE EQUIPOS OLT (oltController.js)
 * ============================================================================
 * Procesa las peticiones HTTP para listar, consultar por ID, crear y actualizar
 * las terminales de fibra óptica (OLT).
 */

/** Obtiene todas las OLTs registradas */
const getAll = async (req, res, next) => {
    try {
        const olt = await OLT.findAll(req.db);
        res.json(olt);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una OLT específica por su ID */
const getById = async (req, res, next) => {
    try {
        const olt = await OLT.findByPk(req.db, req.params.id);
        if (!olt) return res.status(404).json({ error: 'OLT no encontrada' });
        res.json(olt);
    } catch (error) {
        next(error);
    }
};

/** Crea una nueva OLT con lista blanca y validación de coordenadas */
const create = async (req, res, next) => {
    try {
        const { Nombre, Ubicacion, Latitud, Longitud, Active } = req.body || {};

        if (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50) {
            return res.status(400).json({ error: 'Nombre es obligatorio y no debe exceder 50 caracteres.' });
        }
        const coordErr = validateCoords(Latitud, Longitud);
        if (coordErr) return res.status(400).json({ error: coordErr });

        const olt = await OLT.create(req.db, {
            Nombre: Nombre.trim(),
            Ubicacion,
            Latitud,
            Longitud,
            Active
        });
        res.status(201).json(olt);
    } catch (error) {
        next(error);
    }
};

/** Actualiza el nombre o ubicación de una OLT existente */
const update = async (req, res, next) => {
    try {
        const exist = await OLT.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'OLT no encontrada' });

        const { Nombre, Ubicacion, Latitud, Longitud, Active } = req.body || {};

        if (Nombre !== undefined && (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50)) {
            return res.status(400).json({ error: 'Nombre no puede estar vacío ni exceder 50 caracteres.' });
        }
        const coordErr = validateCoords(Latitud, Longitud);
        if (coordErr) return res.status(400).json({ error: coordErr });

        const oltUpdated = await OLT.update(req.db, req.params.id, {
            Nombre: Nombre !== undefined ? Nombre.trim() : undefined,
            Ubicacion,
            Latitud,
            Longitud,
            Active
        });
        res.json(oltUpdated);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update };
