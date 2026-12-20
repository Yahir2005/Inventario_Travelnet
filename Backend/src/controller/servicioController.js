const Servicio = require('../model/servicio');

/**
 * ============================================================================
 * CONTROLADOR DE SERVICIOS TÉCNICOS (servicioController.js)
 * ============================================================================
 * Gestiona el catálogo de servicios técnicos completados o pospuestos sobre reportes.
 */

const getAll = async (req, res) => {
    try {
        const servicios = await Servicio.findAll(req.db);
        res.json(servicios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getById = async (req, res) => {
    try {
        const servicio = await Servicio.findByPk(req.db, req.params.id);
        if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado' });
        res.json(servicio);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getByReporte = async (req, res) => {
    try {
        const servicios = await Servicio.findByReporte(req.db, req.params.reporteId);
        res.json(servicios);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const create = async (req, res) => {
    try {
        const payload = {
            ...req.body,
            UsuarioId: req.user?.id || req.body.UsuarioId
        };
        const servicio = await Servicio.create(req.db, payload);
        res.status(201).json(servicio);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const update = async (req, res) => {
    try {
        const exist = await Servicio.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Servicio no encontrado' });

        const servicioUpdated = await Servicio.update(req.db, req.params.id, req.body);
        res.json(servicioUpdated);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const remove = async (req, res) => {
    try {
        const deleted = await Servicio.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Servicio no encontrado' });
        res.json({ message: 'Servicio eliminado correctamente' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAll, getById, getByReporte, create, update, remove };
