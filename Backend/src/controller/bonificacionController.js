const Bonificacion = require('../model/bonificacion');

/**
 * ============================================================================
 * CONTROLADOR DE BONIFICACIONES (bonificacionController.js)
 * ============================================================================
 * Procesa bonificaciones aplicadas a clientes o mensualidades por caídas de servicio.
 */

const getAll = async (req, res) => {
    try {
        const bonificaciones = await Bonificacion.findAll(req.db);
        res.json(bonificaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getById = async (req, res) => {
    try {
        const bonificacion = await Bonificacion.findByPk(req.db, req.params.id);
        if (!bonificacion) return res.status(404).json({ error: 'Bonificación no encontrada' });
        res.json(bonificacion);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const getByCliente = async (req, res) => {
    try {
        const bonificaciones = await Bonificacion.findByCliente(req.db, req.params.clienteId);
        res.json(bonificaciones);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

const create = async (req, res) => {
    try {
        if (!req.body.ClienteId || !req.body.Monto || !req.body.Motivo) {
            return res.status(400).json({ error: 'ClienteId, Monto y Motivo son requeridos.' });
        }
        const payload = {
            ...req.body,
            UsuarioId: req.user?.id || req.body.UsuarioId
        };
        const bonificacion = await Bonificacion.create(req.db, payload);
        res.status(201).json(bonificacion);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { getAll, getById, getByCliente, create };
