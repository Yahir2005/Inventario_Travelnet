const Instalacion = require('../model/instalacion');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;
const ALLOWED_MAPS_HOSTS = new Set([
    'maps.google.com',
    'www.google.com',
    'google.com',
    'maps.app.goo.gl',
    'goo.gl'
]);

/** Valida que una URL de mapa use HTTPS y pertenezca a un dominio oficial de Google Maps */
const isValidGoogleMapsUrl = (value) => {
    if (typeof value !== 'string' || !value.trim()) return false;
    try {
        const parsed = new URL(value.trim());
        if (parsed.protocol !== 'https:') return false;
        const host = parsed.hostname.toLowerCase();
        if (!ALLOWED_MAPS_HOSTS.has(host)) return false;
        if ((host === 'www.google.com' || host === 'google.com') && !parsed.pathname.startsWith('/maps')) {
            return false;
        }
        return true;
    } catch {
        return false;
    }
};

/** Valida rangos geográficos de latitud [-90, 90] y longitud [-180, 180] */
const validateCoordsAndMaps = (body) => {
    const { Latitud, Longitud, Url_Maps, Ubicacion_Maps } = body;

    if (Latitud !== undefined && Latitud !== null && Latitud !== '') {
        const lat = Number(Latitud);
        if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
            return 'Latitud debe estar entre -90 y 90.';
        }
    }
    if (Longitud !== undefined && Longitud !== null && Longitud !== '') {
        const lng = Number(Longitud);
        if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
            return 'Longitud debe estar entre -180 y 180.';
        }
    }
    if (Url_Maps !== undefined && Url_Maps !== null && String(Url_Maps).trim() !== '') {
        if (!isValidGoogleMapsUrl(String(Url_Maps))) {
            return 'Url_Maps debe ser un enlace HTTPS válido de Google Maps.';
        }
    }
    if (Ubicacion_Maps !== undefined && Ubicacion_Maps !== null && String(Ubicacion_Maps).trim() !== '') {
        if (!isValidGoogleMapsUrl(String(Ubicacion_Maps))) {
            return 'Ubicacion_Maps debe ser un enlace HTTPS válido de Google Maps.';
        }
    }
    return null;
};

/**
 * ============================================================================
 * CONTROLADOR DE INSTALACIONES (instalacionController.js)
 * ============================================================================
 * Procesa las solicitudes HTTP para consultar, crear, editar y desactivar
 * las instalaciones de internet de los clientes.
 */

/** Obtiene la lista básica de instalaciones */
const getAll = async (req, res, next) => {
    try {
        const instalacion = await Instalacion.findAll(req.db);
        res.json(instalacion);
    } catch (error) {
        next(error);
    }
};

/** Obtiene la lista detallada de instalaciones (incluyendo cliente, plan, localidad, OLT/Torre y última foto) */
const getAllDetallado = async (req, res, next) => {
    try {
        const instalaciones = await Instalacion.findAllDetallado(req.db);
        res.json(instalaciones);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una instalación específica por su ID */
const getById = async (req, res, next) => {
    try {
        const instalacion = await Instalacion.findByPk(req.db, req.params.id);
        if (!instalacion) return res.status(404).json({ error: 'Instalación no encontrada' });
        res.json(instalacion);
    } catch (error) {
        next(error);
    }
};

/** Registra una nueva instalación con lista blanca, validación GPS/Maps y UsuarioId desde JWT */
const create = async (req, res, next) => {
    try {
        if (!req.user?.id) {
            return res.status(401).json({ error: 'No autorizado. Usuario no identificado en el token.' });
        }

        const body = req.body || {};
        if (!isPositiveInt(body.ClienteId) || !isPositiveInt(body.LocalidadId)) {
            return res.status(400).json({ error: 'ClienteId y LocalidadId válidos son requeridos' });
        }

        const geoError = validateCoordsAndMaps(body);
        if (geoError) {
            return res.status(400).json({ error: geoError });
        }

        const payload = {
            UsuarioId: Number(req.user.id),
            ClienteId: Number(body.ClienteId),
            TarifaId: body.TarifaId,
            PlanId: body.PlanId,
            Plan: body.Plan,
            Modalidad_Servicio: body.Modalidad_Servicio,
            Modalidad: body.Modalidad,
            Nombre_Modalidad: body.Nombre_Modalidad,
            InfraestructuraId: body.InfraestructuraId,
            OLTId: body.OLTId,
            TorreId: body.TorreId,
            LocalidadId: Number(body.LocalidadId),
            Latitud: body.Latitud,
            Longitud: body.Longitud,
            Url_Maps: body.Url_Maps ? String(body.Url_Maps).trim() : null,
            Ubicacion_Maps: body.Ubicacion_Maps ? String(body.Ubicacion_Maps).trim() : null,
            Nombre_Wifi: body.Nombre_Wifi,
            Password_Wifi: body.Password_Wifi,
            Uuid_local: body.Uuid_local,
            Sincronizado: body.Sincronizado,
            Fecha_Instalacion: body.Fecha_Instalacion
        };

        const instalacion = await Instalacion.create(req.db, payload);
        res.status(201).json(instalacion);
    } catch (error) {
        if (/requerido|inválido|no existe/i.test(error.message)) {
            error.status = 400;
        }
        next(error);
    }
};

/** Actualiza los datos técnicos o el estado (`Active`) de una instalación (con control IDOR para Instalador) */
const update = async (req, res, next) => {
    try {
        const exist = await Instalacion.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Instalacion no encontrada' });

        const esInstalador = req.user?.rol === 'Instalador';
        if (esInstalador && Number(exist.UsuarioId) !== Number(req.user?.id)) {
            return res.status(403).json({ error: 'No tienes permiso para modificar instalaciones de otro técnico.' });
        }

        const body = req.body || {};
        const geoError = validateCoordsAndMaps(body);
        if (geoError) {
            return res.status(400).json({ error: geoError });
        }

        const payload = {
            TarifaId: body.TarifaId,
            PlanId: body.PlanId,
            Plan: body.Plan,
            Modalidad_Servicio: body.Modalidad_Servicio,
            Modalidad: body.Modalidad,
            Nombre_Modalidad: body.Nombre_Modalidad,
            InfraestructuraId: body.InfraestructuraId,
            OLTId: body.OLTId,
            TorreId: body.TorreId,
            LocalidadId: body.LocalidadId,
            Latitud: body.Latitud,
            Longitud: body.Longitud,
            Url_Maps: body.Url_Maps !== undefined ? (body.Url_Maps ? String(body.Url_Maps).trim() : null) : undefined,
            Ubicacion_Maps: body.Ubicacion_Maps !== undefined ? (body.Ubicacion_Maps ? String(body.Ubicacion_Maps).trim() : null) : undefined,
            Nombre_Wifi: body.Nombre_Wifi,
            Password_Wifi: body.Password_Wifi,
            Sincronizado: body.Sincronizado
        };

        if (!esInstalador) {
            payload.ClienteId = body.ClienteId;
            payload.Active = body.Active;
            payload.Fecha_Instalacion = body.Fecha_Instalacion;
        }

        const instalacionUpdated = await Instalacion.update(req.db, req.params.id, payload);
        res.json(instalacionUpdated);
    } catch (error) {
        next(error);
    }
};

/** Desactiva lógicamente una instalación por su ID */
const remove = async (req, res, next) => {
    try {
        const deleted = await Instalacion.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Instalacion no encontrada' });
        res.json({ message: 'Instalacion desactivada correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getAllDetallado, getById, create, update, remove };
