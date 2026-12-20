const Pago = require('../model/pago');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;

/**
 * ============================================================================
 * CONTROLADOR DE PAGOS Y COBRANZA (pagoController.js)
 * ============================================================================
 * Atiende las peticiones de `/api/pago` para listar el estado de cobranza de
 * todas las instalaciones, registrar nuevos cobros (creando sus mensualidades
 * automáticamente), consultar pagos pendientes de corte de caja y exportar a Excel.
 */

/** Obtiene la lista detallada de instalaciones junto con su último pago y días de atraso */
const getAll = async (req, res, next) => {
    try {
        const pago = await Pago.findAllDetallado(req.db);
        res.json(pago);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un pago específico por su ID */
const getById = async (req, res, next) => {
    try {
        const pago = await Pago.findByPk(req.db, req.params.id);
        if (!pago) return res.status(404).json({ error: 'Pago no encontrado' });
        res.json(pago);
    } catch (error) {
        next(error);
    }
};

/** Registra un nuevo pago (y sus mensualidades) inyectando el `UsuarioId` del JWT y la IP del servidor */
const create = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ error: 'No autorizado. Usuario no identificado en el token.' });
        }

        const {
            InstalacionId,
            MetodoPagoId,
            Metodo_Pago,
            Tipo_Pago,
            Numero_cuenta,
            Numero_Cuenta,
            Referencia_Externa,
            Descuento,
            Estado_Pago,
            Monto,
            Monto_Recibido,
            Uuid_local,
            Sincronizado,
            Mes,
            Anio,
            Cantidad_Meses,
            Concepto
        } = req.body || {};

        if (!isPositiveInt(InstalacionId)) {
            return res.status(400).json({ error: 'InstalacionId válido es requerido para registrar el pago' });
        }

        const montoNum = Number(Monto !== undefined && Monto !== null ? Monto : Monto_Recibido);
        if (!Number.isFinite(montoNum) || montoNum <= 0) {
            return res.status(400).json({ error: 'El monto debe ser un número mayor a 0.' });
        }

        if (Cantidad_Meses !== undefined && Cantidad_Meses !== null && Cantidad_Meses !== '') {
            const cant = Number(Cantidad_Meses);
            if (!Number.isInteger(cant) || cant < 1 || cant > 24) {
                return res.status(400).json({ error: 'Cantidad_Meses debe ser un entero entre 1 y 24.' });
            }
        }

        if (Mes !== undefined && Mes !== null && Mes !== '') {
            const mesNum = Number(Mes);
            if (!Number.isInteger(mesNum) || mesNum < 1 || mesNum > 12) {
                return res.status(400).json({ error: 'Mes debe ser un entero entre 1 y 12.' });
            }
        }

        if (Anio !== undefined && Anio !== null && Anio !== '') {
            const anioNum = Number(Anio);
            if (!Number.isInteger(anioNum) || anioNum < 2020) {
                return res.status(400).json({ error: 'Anio debe ser un entero mayor o igual a 2020.' });
            }
        }

        if (Descuento !== undefined && Descuento !== null && Descuento !== '') {
            const descNum = Number(Descuento);
            if (!Number.isFinite(descNum) || descNum < 0) {
                return res.status(400).json({ error: 'Descuento debe ser mayor o igual a 0.' });
            }
        }

        const payload = {
            InstalacionId: Number(InstalacionId),
            UsuarioId: Number(req.user.id),
            Direccion_IP: req.ip,
            Saldo_Aplicado: 0.00,
            MetodoPagoId,
            Metodo_Pago,
            Tipo_Pago,
            Numero_cuenta,
            Numero_Cuenta,
            Referencia_Externa,
            Descuento: Descuento !== undefined && Descuento !== null && Descuento !== '' ? Number(Descuento) : 0.00,
            Estado_Pago,
            Monto: montoNum,
            Monto_Recibido: montoNum,
            Uuid_local,
            Sincronizado,
            Mes,
            Anio,
            Cantidad_Meses,
            Concepto
        };

        const pago = await Pago.create(req.db, payload);
        res.status(201).json(pago);
    } catch (error) {
        next(error);
    }
};

/** Obtiene los pagos en efectivo que aún no han sido incluidos en ningún Corte de Caja */
const getPendientesCorte = async (req, res, next) => {
    try {
        const esAdmin = req.user?.rol === 'Administrador';
        let usuarioId = req.user?.id ? Number(req.user.id) : null;

        if (esAdmin) {
            const rawUsuarioId = req.query.usuarioId;
            if (rawUsuarioId && rawUsuarioId !== 'null' && rawUsuarioId !== 'undefined') {
                if (!isPositiveInt(rawUsuarioId)) {
                    return res.status(400).json({ error: 'usuarioId debe ser un entero positivo.' });
                }
                usuarioId = Number(rawUsuarioId);
            }
        }

        const pagos = await Pago.findPendientesCorte(req.db, usuarioId, { esAdmin });
        res.json(pagos);
    } catch (error) {
        next(error);
    }
};

/** Actualiza los datos permitidos de un pago existente */
const update = async (req, res, next) => {
    try {
        const exist = await Pago.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Pago no encontrado' });

        const {
            MetodoPagoId,
            Metodo_Pago,
            Tipo_Pago,
            Numero_cuenta,
            Numero_Cuenta,
            Referencia_Externa,
            Descuento,
            Estado_Pago,
            Monto,
            Monto_Recibido,
            Sincronizado
        } = req.body || {};

        if (Estado_Pago === 'Cancelado') {
            return res.status(400).json({ error: 'Para cancelar un pago utiliza el endpoint de cancelación auditada.' });
        }

        if (Monto !== undefined && Monto !== null) {
            const montoNum = Number(Monto);
            if (!Number.isFinite(montoNum) || montoNum <= 0) {
                return res.status(400).json({ error: 'El monto debe ser un número mayor a 0.' });
            }
        }

        if (Monto_Recibido !== undefined && Monto_Recibido !== null) {
            const montoRecNum = Number(Monto_Recibido);
            if (!Number.isFinite(montoRecNum) || montoRecNum <= 0) {
                return res.status(400).json({ error: 'Monto_Recibido debe ser un número mayor a 0.' });
            }
        }

        if (Descuento !== undefined && Descuento !== null && Descuento !== '') {
            const descNum = Number(Descuento);
            if (!Number.isFinite(descNum) || descNum < 0) {
                return res.status(400).json({ error: 'Descuento debe ser mayor o igual a 0.' });
            }
        }

        const payload = {
            MetodoPagoId,
            Metodo_Pago,
            Tipo_Pago,
            Numero_cuenta,
            Numero_Cuenta,
            Referencia_Externa,
            Descuento,
            Estado_Pago,
            Monto,
            Monto_Recibido,
            Sincronizado
        };

        const pagoUpdated = await Pago.update(req.db, req.params.id, payload);
        res.json(pagoUpdated);
    } catch (error) {
        next(error);
    }
};

/** Devuelve el desglose detallado de una lista de IDs de pago (usado en el modal de Corte de Caja) */
const getDesglose = async (req, res, next) => {
    try {
        const rawIds = req.body?.pagoIds;
        if (!Array.isArray(rawIds)) {
            return res.status(400).json({ error: 'pagoIds debe ser un arreglo.' });
        }
        const pagoIds = [...new Set(rawIds.map(Number).filter(id => Number.isInteger(id) && id > 0))];
        const rows = await Pago.findDesgloseByPagoIds(req.db, pagoIds);
        res.json(rows);
    } catch (error) {
        next(error);
    }
};

/** Ejecuta el procedimiento almacenado `sp_ProcesarPago` en MariaDB */
const procesarPago = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ error: 'No autorizado. Usuario no identificado en el token.' });
        }

        const {
            InstalacionId,
            MetodoPagoId,
            Metodo_Pago,
            Tipo_Pago,
            MensualidadId,
            MontoRecibido,
            Monto,
            Numero_cuenta,
            Numero_Cuenta,
            Referencia_Externa,
            Uuid_local,
            AplicarSaldoFavor
        } = req.body || {};

        if (!isPositiveInt(InstalacionId)) {
            return res.status(400).json({ error: 'InstalacionId válido es requerido.' });
        }

        const resultado = await Pago.procesarPagoSP(req.db, {
            InstalacionId: Number(InstalacionId),
            UsuarioId: Number(req.user.id),
            Direccion_IP: req.ip,
            MetodoPagoId,
            Metodo_Pago,
            Tipo_Pago,
            MensualidadId,
            MontoRecibido,
            Monto,
            Numero_cuenta,
            Numero_Cuenta,
            Referencia_Externa,
            Uuid_local,
            AplicarSaldoFavor
        });
        if (resultado && resultado.CodigoResultado !== 'EXITO') {
            return res.status(400).json(resultado);
        }
        res.status(201).json(resultado);
    } catch (error) {
        next(error);
    }
};

/** Ejecuta el procedimiento almacenado `sp_CancelarPago` en MariaDB */
const cancelarPago = async (req, res, next) => {
    try {
        const pagoId = req.params.id || req.body?.PagoId;
        if (!isPositiveInt(pagoId)) {
            return res.status(400).json({ error: 'PagoId válido es requerido para cancelar el pago.' });
        }

        const { MotivoId, Observaciones } = req.body || {};
        const resultado = await Pago.cancelarPagoSP(req.db, {
            PagoId: Number(pagoId),
            UsuarioId: Number(req.user.id),
            MotivoId,
            Observaciones
        });
        if (resultado && resultado.CodigoResultado !== 'EXITO') {
            return res.status(400).json(resultado);
        }
        res.json(resultado);
    } catch (error) {
        next(error);
    }
};

/** Obtiene todas las instalaciones y sus mensualidades pagadas para construir el archivo Excel */
const getExportar = async (req, res, next) => {
    try {
        const pagos = await Pago.findAllParaExportar(req.db);
        res.json(pagos);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, getDesglose, procesarPago, cancelarPago, getExportar, getPendientesCorte };
