const Bonificacion = require('../model/bonificacion');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;

/**
 * ============================================================================
 * CONTROLADOR DE BONIFICACIONES (bonificacionController.js)
 * ============================================================================
 * Procesa bonificaciones aplicadas a clientes o mensualidades por caídas de servicio.
 */

const getAll = async (req, res, next) => {
    try {
        const bonificaciones = await Bonificacion.findAll(req.db);
        res.json(bonificaciones);
    } catch (error) {
        next(error);
    }
};

const getById = async (req, res, next) => {
    try {
        const bonificacion = await Bonificacion.findByPk(req.db, req.params.id);
        if (!bonificacion) return res.status(404).json({ error: 'Bonificación no encontrada' });
        res.json(bonificacion);
    } catch (error) {
        next(error);
    }
};

const getByCliente = async (req, res, next) => {
    try {
        const bonificaciones = await Bonificacion.findByCliente(req.db, req.params.clienteId);
        res.json(bonificaciones);
    } catch (error) {
        next(error);
    }
};

const create = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ error: 'No autorizado. Usuario no identificado en el token.' });
        }

        const { ClienteId, MensualidadId, InfraestructuraId, Dias_Afectados, Monto, Motivo } = req.body || {};

        if (!isPositiveInt(ClienteId)) {
            return res.status(400).json({ error: 'ClienteId válido es requerido.' });
        }
        const montoNum = Number(Monto);
        if (!Number.isFinite(montoNum) || montoNum <= 0) {
            return res.status(400).json({ error: 'Monto debe ser un número mayor a 0.' });
        }
        if (typeof Motivo !== 'string' || !Motivo.trim() || Motivo.trim().length > 150) {
            return res.status(400).json({ error: 'Motivo es obligatorio y no debe exceder 150 caracteres.' });
        }
        if (MensualidadId !== undefined && MensualidadId !== null && MensualidadId !== '' && !isPositiveInt(MensualidadId)) {
            return res.status(400).json({ error: 'MensualidadId debe ser un entero positivo.' });
        }
        if (InfraestructuraId !== undefined && InfraestructuraId !== null && InfraestructuraId !== '' && !isPositiveInt(InfraestructuraId)) {
            return res.status(400).json({ error: 'InfraestructuraId debe ser un entero positivo.' });
        }
        if (Dias_Afectados !== undefined && Dias_Afectados !== null && Dias_Afectados !== '') {
            const dias = Number(Dias_Afectados);
            if (!Number.isInteger(dias) || dias < 0 || dias > 31) {
                return res.status(400).json({ error: 'Dias_Afectados debe ser un entero entre 0 y 31.' });
            }
        }

        const payload = {
            ClienteId: Number(ClienteId),
            MensualidadId: MensualidadId !== undefined && MensualidadId !== null && MensualidadId !== '' ? Number(MensualidadId) : null,
            InfraestructuraId: InfraestructuraId !== undefined && InfraestructuraId !== null && InfraestructuraId !== '' ? Number(InfraestructuraId) : null,
            UsuarioId: Number(req.user.id),
            Dias_Afectados: Dias_Afectados !== undefined && Dias_Afectados !== null && Dias_Afectados !== '' ? Number(Dias_Afectados) : null,
            Monto: montoNum,
            Motivo: Motivo.trim()
        };

        const bonificacion = await Bonificacion.create(req.db, payload);
        res.status(201).json(bonificacion);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, getByCliente, create };

