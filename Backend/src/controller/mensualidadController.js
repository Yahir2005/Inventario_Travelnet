const Mensualidad = require('../model/mensualidad');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;
const ESTADOS_VALIDOS = ['Pendiente', 'Pagado', 'Vencido', 'Incompleto'];

/**
 * ============================================================================
 * CONTROLADOR DE MENSUALIDADES (mensualidadController.js)
 * ============================================================================
 * Administra los meses facturados/pagados por cada instalación, permitiendo
 * listar el historial por instalación, editar un mes o darlo de baja con motivo.
 */

/** Obtiene todas las mensualidades activas */
const getAll = async (req, res, next) => {
    try {
        const mensualidades = await Mensualidad.findAll(req.db);
        res.json(mensualidades);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una mensualidad específica por su ID */
const getById = async (req, res, next) => {
    try {
        const mensualidad = await Mensualidad.findByPk(req.db, req.params.id);
        if (!mensualidad) return res.status(404).json({ error: 'Mensualidad no encontrada' });
        res.json(mensualidad);
    } catch (error) {
        next(error);
    }
};

/** Obtiene todas las mensualidades asociadas a un `instalacionId` específico */
const getByInstalacion = async (req, res, next) => {
    try {
        const mensualidades = await Mensualidad.findByInstalacion(req.db, req.params.instalacionId);
        res.json(mensualidades);
    } catch (error) {
        next(error);
    }
};

/** Crea manualmente un registro de mensualidad validando `InstalacionId`, `Mes`, `Anio` y `Monto` */
const create = async (req, res, next) => {
    try {
        const { InstalacionId, Mes, Anio, Concepto, Monto, Descuento, Estado } = req.body || {};

        if (!isPositiveInt(InstalacionId) || !Mes || !Anio) {
            return res.status(400).json({ error: 'InstalacionId, Mes y Anio son requeridos' });
        }

        const mesNum = Number(Mes);
        const anioNum = Number(Anio);
        const montoNum = Number(Monto);
        const descNum = Descuento !== undefined && Descuento !== null ? Number(Descuento) : 0;

        if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
            return res.status(400).json({ error: 'Mes debe ser un entero entre 1 y 12.' });
        }
        if (!Number.isInteger(anioNum) || anioNum < 2020) {
            return res.status(400).json({ error: 'Anio debe ser un entero mayor o igual a 2020.' });
        }
        if (!Number.isFinite(montoNum) || montoNum <= 0) {
            return res.status(400).json({ error: 'Monto debe ser mayor a 0.' });
        }
        if (!Number.isFinite(descNum) || descNum < 0 || descNum > montoNum) {
            return res.status(400).json({ error: 'Descuento debe estar entre 0 y el Monto.' });
        }
        if (Estado !== undefined && !ESTADOS_VALIDOS.includes(Estado)) {
            return res.status(400).json({ error: 'Estado de mensualidad inválido.' });
        }

        const mensualidad = await Mensualidad.create(req.db, {
            InstalacionId: Number(InstalacionId),
            Mes: mesNum,
            Anio: anioNum,
            Concepto: typeof Concepto === 'string' ? Concepto.trim() : `Mensualidad ${mesNum}/${anioNum}`,
            Monto: montoNum,
            Descuento: descNum,
            Estado: Estado || 'Pendiente'
        });
        res.status(201).json(mensualidad);
    } catch (error) {
        next(error);
    }
};

/** Actualiza los datos permitidos de una mensualidad existente */
const update = async (req, res, next) => {
    try {
        const exist = await Mensualidad.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Mensualidad no encontrada' });

        const { InstalacionId, Mes, Anio, Concepto, Monto, Descuento, Active, Estado } = req.body || {};

        if (Mes !== undefined) {
            const mesNum = Number(Mes);
            if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
                return res.status(400).json({ error: 'Mes debe ser un entero entre 1 y 12.' });
            }
        }
        if (Anio !== undefined) {
            const anioNum = Number(Anio);
            if (!Number.isInteger(anioNum) || anioNum < 2020) {
                return res.status(400).json({ error: 'Anio debe ser un entero mayor o igual a 2020.' });
            }
        }
        if (Monto !== undefined) {
            const montoNum = Number(Monto);
            if (!Number.isFinite(montoNum) || montoNum <= 0) {
                return res.status(400).json({ error: 'Monto debe ser mayor a 0.' });
            }
        }
        if (Descuento !== undefined && Descuento !== null) {
            const descNum = Number(Descuento);
            const montoRef = Monto !== undefined ? Number(Monto) : Number(exist.Monto);
            if (!Number.isFinite(descNum) || descNum < 0 || descNum > montoRef) {
                return res.status(400).json({ error: 'Descuento debe estar entre 0 y el Monto.' });
            }
        }
        if (Estado !== undefined && !ESTADOS_VALIDOS.includes(Estado)) {
            return res.status(400).json({ error: 'Estado de mensualidad inválido.' });
        }

        const payload = {
            InstalacionId,
            Mes,
            Anio,
            Concepto,
            Monto,
            Descuento,
            Active,
            Estado
        };

        const mensualidadUpdated = await Mensualidad.update(req.db, req.params.id, payload);
        res.json(mensualidadUpdated);
    } catch (error) {
        next(error);
    }
};

/** Da de baja una mensualidad pagada y guarda quién y por qué la canceló en `Cancelacion_Pago` */
const cancelar = async (req, res, next) => {
    try {
        const { MensualidadId, Motivo, PagoId, MotivoId, Observaciones } = req.body || {};
        const motivoTexto = Motivo || Observaciones;
        if (!isPositiveInt(MensualidadId) || (!motivoTexto && !MotivoId)) {
            return res.status(400).json({ error: 'MensualidadId válido y Motivo (o MotivoId) son requeridos' });
        }
        const exist = await Mensualidad.findByPk(req.db, Number(MensualidadId));
        if (!exist) return res.status(404).json({ error: 'Mensualidad no encontrada' });

        const cancelacion = await Mensualidad.cancelar(req.db, Number(MensualidadId), motivoTexto, {
            PagoId: isPositiveInt(PagoId) ? Number(PagoId) : null,
            UsuarioId: Number(req.user.id),
            MotivoId,
            Observaciones
        });
        res.json({ message: 'Pago de mensualidad dado de baja correctamente', data: cancelacion });
    } catch (error) {
        next(error);
    }
};

/** Desactiva lógicamente (`Active = 0`) una mensualidad */
const remove = async (req, res, next) => {
    try {
        const removed = await Mensualidad.remove(req.db, req.params.id);
        if (!removed) return res.status(404).json({ error: 'Mensualidad no encontrada' });
        res.json({ message: 'Mensualidad desactivada correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, getByInstalacion, create, update, cancelar, remove };
