const Cliente = require('../model/cliente');

const TIPOS_CLIENTE_VALIDOS = ['Fisica', 'Moral'];

/**
 * ============================================================================
 * CONTROLADOR DE CLIENTES (clienteController.js)
 * ============================================================================
 * Recibe las peticiones HTTP de `/api/cliente`, valida los datos básicos,
 * llama a los métodos del modelo `Cliente` pasando la conexión `req.db`
 * y devuelve la respuesta en formato JSON.
 */

/** Obtiene todos los clientes (catálogo general) */
const getAll = async (req, res, next) => {
    try {
        const cliente = await Cliente.findAll(req.db);
        res.json(cliente);
    } catch (error) {
        next(error);
    }
};

/** Busca un cliente específico por su ID (`req.params.id`) */
const getById = async (req, res, next) => {
    try {
        const cliente = await Cliente.findByPk(req.db, req.params.id);
        if (!cliente) return res.status(404).json({ error: 'Cliente no encontrado' });
        res.json(cliente);
    } catch (error) {
        next(error);
    }
};

/** Crea un nuevo cliente con lista blanca de campos (bloqueando Saldo_Actual y UsuarioId) */
const create = async (req, res, next) => {
    try {
        const {
            Nombre_Cliente,
            Telefono,
            Calle,
            Numero,
            Colonia,
            Codigo_Postal,
            Direccion,
            TipoCliente,
            Uuid_local
        } = req.body || {};

        if (!Nombre_Cliente || !String(Nombre_Cliente).trim()) {
            return res.status(400).json({ error: 'Nombre_Cliente es requerido' });
        }
        if (TipoCliente !== undefined && TipoCliente !== null && !TIPOS_CLIENTE_VALIDOS.includes(TipoCliente)) {
            return res.status(400).json({ error: 'TipoCliente inválido. Solo se permite Fisica o Moral.' });
        }

        const payload = {
            Nombre_Cliente: String(Nombre_Cliente).trim(),
            Telefono,
            Calle,
            Numero,
            Colonia,
            Codigo_Postal,
            Direccion,
            TipoCliente: TipoCliente || 'Fisica',
            Uuid_local: typeof Uuid_local === 'string' && Uuid_local.trim() ? Uuid_local.trim().slice(0, 36) : null
        };

        const cliente = await Cliente.create(req.db, payload);
        res.status(201).json(cliente);
    } catch (error) {
        next(error);
    }
};

/** Actualiza los datos permitidos o el estado (`Active`) de un cliente (sin alterar Saldo_Actual) */
const update = async (req, res, next) => {
    try {
        const exist = await Cliente.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Cliente no encontrado' });

        const {
            Nombre_Cliente,
            Telefono,
            Calle,
            Numero,
            Colonia,
            Codigo_Postal,
            Direccion,
            TipoCliente,
            Active
        } = req.body || {};

        if (Nombre_Cliente !== undefined && !String(Nombre_Cliente).trim()) {
            return res.status(400).json({ error: 'Nombre_Cliente no puede estar vacío' });
        }
        if (TipoCliente !== undefined && TipoCliente !== null && !TIPOS_CLIENTE_VALIDOS.includes(TipoCliente)) {
            return res.status(400).json({ error: 'TipoCliente inválido. Solo se permite Fisica o Moral.' });
        }

        const payload = {
            Nombre_Cliente: Nombre_Cliente !== undefined ? String(Nombre_Cliente).trim() : undefined,
            Telefono,
            Calle,
            Numero,
            Colonia,
            Codigo_Postal,
            Direccion,
            TipoCliente,
            Active
        };

        const clienteUpdated = await Cliente.update(req.db, req.params.id, payload);
        res.json(clienteUpdated);
    } catch (error) {
        next(error);
    }
};

/** Desactiva lógicamente (`Active = FALSE`) un cliente por su ID */
const remove = async (req, res, next) => {
    try {
        const deleted = await Cliente.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Cliente no encontrado' });
        res.json({ message: 'Cliente desactivado correctamente' });
    } catch (error) {
        next(error);
    }
};

/** Obtiene la lista detallada de clientes junto con el total de sus instalaciones y su última foto */
const getClienteInstallationsList = async (req, res, next) => {
    try {
        const clientesDetallados = await Cliente.clientInstallationList(req.db);
        res.json(clientesDetallados);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update, remove, getClienteInstallationsList };
