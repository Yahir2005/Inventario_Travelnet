const CorteCaja = require('../model/corteCaja');

/**
 * ============================================================================
 * CONTROLADOR DE CORTE DE CAJA (corteCajaController.js)
 * ============================================================================
 * Gestiona las peticiones HTTP para listar, consultar, crear, editar y eliminar
 * los cierres de caja realizados por los cajeros/cobradores.
 */

/** Obtiene todos los cortes de caja con su lista de pagos incluidos */
const getAll = async (req, res, next) => {
    try {
        const corteCaja = await CorteCaja.findAll(req.db);
        res.json(corteCaja);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un corte de caja específico por su ID */
const getById = async (req, res, next) => {
    try {
        const corteCaja = await CorteCaja.findByPk(req.db, req.params.id);
        if (!corteCaja) return res.status(404).json({ error: 'Corte Caja no encontrada' });

        if (req.user?.rol === 'Mostrador' && Number(corteCaja.UsuarioId) !== Number(req.user.id)) {
            return res.status(403).json({ error: 'No tienes permiso para consultar este corte de caja' });
        }

        res.json(corteCaja);
    } catch (error) {
        next(error);
    }
};

/** Registra un nuevo corte de caja tomando `UsuarioId` del JWT y campos permitidos */
const create = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ error: 'No autorizado. Usuario no identificado en el token.' });
        }

        const {
            AutorizadorId,
            Autorizador,
            MontoTotal_Declarado,
            PagoIds,
            Pagos,
            Pagos_Incluidos
        } = req.body || {};

        if (MontoTotal_Declarado !== undefined && MontoTotal_Declarado !== null) {
            const monto = Number(MontoTotal_Declarado);
            if (!Number.isFinite(monto) || monto < 0) {
                return res.status(400).json({ error: 'MontoTotal_Declarado debe ser un número válido mayor o igual a 0.' });
            }
        }

        const payload = {
            UsuarioId: Number(req.user.id),
            AutorizadorId,
            Autorizador,
            MontoTotal_Declarado,
            PagoIds,
            Pagos,
            Pagos_Incluidos
        };
        const corteCaja = await CorteCaja.create(req.db, payload);
        res.status(201).json(corteCaja);
    } catch (error) {
        next(error);
    }
};

/** Actualiza un corte de caja existente y su relación de pagos incluidos */
const update = async (req, res, next) => {
    try {
        const exist = await CorteCaja.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Corte Caja no encontrado' });

        const {
            AutorizadorId,
            Autorizador,
            MontoTotal_Declarado,
            PagoIds,
            Pagos,
            Pagos_Incluidos
        } = req.body || {};

        if (MontoTotal_Declarado !== undefined && MontoTotal_Declarado !== null) {
            const monto = Number(MontoTotal_Declarado);
            if (!Number.isFinite(monto) || monto < 0) {
                return res.status(400).json({ error: 'MontoTotal_Declarado debe ser un número válido mayor o igual a 0.' });
            }
        }

        const payload = {
            AutorizadorId,
            Autorizador,
            MontoTotal_Declarado,
            PagoIds,
            Pagos,
            Pagos_Incluidos
        };

        const corteCajaUpdated = await CorteCaja.update(req.db, req.params.id, payload);
        res.json(corteCajaUpdated);
    } catch (error) {
        next(error);
    }
};

/** Elimina un corte de caja por su ID */
const remove = async (req, res, next) => {
    try {
        const result = await CorteCaja.remove(req.db, req.params.id);
        if (result.status === 'not_found') {
            return res.status(404).json({ error: 'Corte caja no encontrado' });
        }
        if (result.status === 'retention_locked') {
            return res.status(409).json({
                error: 'No se puede eliminar un corte de caja con menos de 60 días de antigüedad'
            });
        }
        res.json({ message: 'Corte de caja borrado correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove };
