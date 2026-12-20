const Localidad = require('../model/localidad');

/**
 * ============================================================================
 * CONTROLADOR DE LOCALIDADES (localidadController.js)
 * ============================================================================
 * Gestiona el catálogo de localidades, municipios y códigos postales donde
 * se instalan los servicios de TravelNet.
 */

/** Obtiene todas las localidades registradas */
const getAll = async (req, res, next) => {
    try {
        const localidades = await Localidad.findAll(req.db);
        res.json(localidades);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una localidad específica por su ID */
const getById = async (req, res, next) => {
    try {
        const localidad = await Localidad.findByPk(req.db, req.params.id);
        if (!localidad) return res.status(404).json({ error: 'Localidad no encontrada' });
        res.json(localidad);
    } catch (error) {
        next(error);
    }
};

/** Crea una nueva localidad en la base de datos */
const create = async (req, res, next) => {
    try {
        const { NombreLocalidad } = req.body || {};
        if (typeof NombreLocalidad !== 'string' || !NombreLocalidad.trim() || NombreLocalidad.trim().length > 60) {
            return res.status(400).json({ error: 'NombreLocalidad es obligatorio y no debe exceder 60 caracteres.' });
        }

        const localidad = await Localidad.create(req.db, { NombreLocalidad: NombreLocalidad.trim() });
        res.status(201).json(localidad);
    } catch (error) {
        next(error);
    }
};

/** Actualiza los datos de una localidad existente */
const update = async (req, res, next) => {
    try {
        const exist = await Localidad.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Localidad no encontrada' });

        const { NombreLocalidad } = req.body || {};
        if (typeof NombreLocalidad !== 'string' || !NombreLocalidad.trim() || NombreLocalidad.trim().length > 60) {
            return res.status(400).json({ error: 'NombreLocalidad es obligatorio y no debe exceder 60 caracteres.' });
        }

        const localidadUpdated = await Localidad.update(req.db, req.params.id, { NombreLocalidad: NombreLocalidad.trim() });
        res.json(localidadUpdated);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update };
