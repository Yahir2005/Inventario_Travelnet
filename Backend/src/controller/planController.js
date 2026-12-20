const Plan = require('../model/plan');

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;

/**
 * ============================================================================
 * CONTROLADOR DE PLANES Y TARIFAS (planController.js)
 * ============================================================================
 * Gestiona tanto los planes de velocidad (`Plan`: ej. 20 Mbps, 50 Mbps)
 * como sus precios por modalidad de pago (`PlanTarifa`: Mensual, Anual, etc.).
 */

/** Obtiene todos los planes con su arreglo de tarifas incluidas */
const getAll = async (req, res, next) => {
    try {
        const planes = await Plan.findAll(req.db);
        res.json(planes);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un plan específico por su ID junto con sus tarifas */
const getById = async (req, res, next) => {
    try {
        const plan = await Plan.findByPk(req.db, req.params.id);
        if (!plan) return res.status(404).json({ error: 'Plan no encontrado' });
        res.json(plan);
    } catch (error) {
        next(error);
    }
};

/** Crea un nuevo plan y sus tarifas iniciales dentro de una transacción */
const create = async (req, res, next) => {
    try {
        const { Nombre, Velocidad_Mbps, Active, Tarifas } = req.body || {};

        if (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50) {
            return res.status(400).json({ error: 'Nombre es obligatorio y no debe exceder 50 caracteres.' });
        }
        const velocidadNum = Number(Velocidad_Mbps);
        if (!Number.isInteger(velocidadNum) || velocidadNum <= 0) {
            return res.status(400).json({ error: 'Velocidad_Mbps debe ser un entero positivo.' });
        }

        let tarifasLimpias;
        if (Tarifas !== undefined) {
            if (!Array.isArray(Tarifas)) {
                return res.status(400).json({ error: 'Tarifas debe ser un arreglo.' });
            }
            tarifasLimpias = [];
            for (const t of Tarifas) {
                const nomMod = t?.Nombre_Modalidad || t?.Modalidad;
                const precioNum = Number(t?.Precio);
                if (!nomMod || typeof nomMod !== 'string' || !nomMod.trim()) {
                    return res.status(400).json({ error: 'Cada tarifa debe indicar su modalidad.' });
                }
                if (!Number.isFinite(precioNum) || precioNum <= 0) {
                    return res.status(400).json({ error: 'El precio de cada tarifa debe ser mayor a 0.' });
                }
                if (t.Duracion_Meses !== undefined && t.Duracion_Meses !== null && t.Duracion_Meses !== '') {
                    const dur = Number(t.Duracion_Meses);
                    if (!Number.isInteger(dur) || dur < 1 || dur > 12) {
                        return res.status(400).json({ error: 'Duracion_Meses debe ser un entero entre 1 y 12.' });
                    }
                }
                tarifasLimpias.push({
                    Nombre_Modalidad: nomMod.trim(),
                    Duracion_Meses: t.Duracion_Meses,
                    Precio: precioNum,
                    Active: t.Active
                });
            }
        }

        const plan = await Plan.create(req.db, {
            Nombre: Nombre.trim(),
            Velocidad_Mbps: velocidadNum,
            Active,
            Tarifas: tarifasLimpias
        });
        res.status(201).json(plan);
    } catch (error) {
        next(error);
    }
};

/** Actualiza el nombre, velocidad o estado activo de un plan */
const update = async (req, res, next) => {
    try {
        const exist = await Plan.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Plan no encontrado' });

        const { Nombre, Velocidad_Mbps, Active } = req.body || {};

        if (Nombre !== undefined && (typeof Nombre !== 'string' || !Nombre.trim() || Nombre.trim().length > 50)) {
            return res.status(400).json({ error: 'Nombre no puede estar vacío ni exceder 50 caracteres.' });
        }
        if (Velocidad_Mbps !== undefined) {
            const vel = Number(Velocidad_Mbps);
            if (!Number.isInteger(vel) || vel <= 0) {
                return res.status(400).json({ error: 'Velocidad_Mbps debe ser un entero positivo.' });
            }
        }

        const planUpdated = await Plan.update(req.db, req.params.id, {
            Nombre: Nombre !== undefined ? Nombre.trim() : undefined,
            Velocidad_Mbps: Velocidad_Mbps !== undefined ? Number(Velocidad_Mbps) : undefined,
            Active
        });
        res.json(planUpdated);
    } catch (error) {
        next(error);
    }
};

/** Desactiva lógicamente (`Active = 0`) un plan si no tiene instalaciones activas */
const remove = async (req, res, next) => {
    try {
        const deleted = await Plan.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Plan no encontrado' });
        res.json({ message: 'Plan desactivado correctamente' });
    } catch (error) {
        next(error);
    }
};

/** Obtiene el listado plano de todas las tarifas de todos los planes */
const getAllTarifas = async (req, res, next) => {
    try {
        const tarifas = await Plan.findAllTarifas(req.db);
        res.json(tarifas);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una tarifa específica por su `TarifaId` */
const getTarifaById = async (req, res, next) => {
    try {
        const tarifa = await Plan.findTarifaByPk(req.db, req.params.id);
        if (!tarifa) return res.status(404).json({ error: 'Tarifa no encontrada' });
        res.json(tarifa);
    } catch (error) {
        next(error);
    }
};

/** Crea una nueva tarifa asociada a un `PlanId` */
const createTarifa = async (req, res, next) => {
    try {
        const { PlanId, Modalidad, Nombre_Modalidad, Duracion_Meses, Precio, Active } = req.body || {};

        if (!isPositiveInt(PlanId)) {
            return res.status(400).json({ error: 'PlanId válido es requerido.' });
        }
        const precioNum = Number(Precio);
        if (!Number.isFinite(precioNum) || precioNum <= 0) {
            return res.status(400).json({ error: 'Precio debe ser mayor a 0.' });
        }
        if (Duracion_Meses !== undefined && Duracion_Meses !== null && Duracion_Meses !== '') {
            const dur = Number(Duracion_Meses);
            if (!Number.isInteger(dur) || dur < 1 || dur > 12) {
                return res.status(400).json({ error: 'Duracion_Meses debe ser un entero entre 1 y 12.' });
            }
        }

        const tarifa = await Plan.createTarifa(req.db, {
            PlanId: Number(PlanId),
            Modalidad,
            Nombre_Modalidad,
            Duracion_Meses,
            Precio: precioNum,
            Active
        });
        res.status(201).json(tarifa);
    } catch (error) {
        next(error);
    }
};

/** Actualiza la modalidad o el precio de una tarifa existente */
const updateTarifa = async (req, res, next) => {
    try {
        const exist = await Plan.findTarifaByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Tarifa no encontrada' });

        const { PlanId, Modalidad, Nombre_Modalidad, Duracion_Meses, Precio, Active } = req.body || {};

        if (PlanId !== undefined && !isPositiveInt(PlanId)) {
            return res.status(400).json({ error: 'PlanId debe ser un entero positivo.' });
        }
        if (Precio !== undefined) {
            const precioNum = Number(Precio);
            if (!Number.isFinite(precioNum) || precioNum <= 0) {
                return res.status(400).json({ error: 'Precio debe ser mayor a 0.' });
            }
        }
        if (Duracion_Meses !== undefined && Duracion_Meses !== null && Duracion_Meses !== '') {
            const dur = Number(Duracion_Meses);
            if (!Number.isInteger(dur) || dur < 1 || dur > 12) {
                return res.status(400).json({ error: 'Duracion_Meses debe ser un entero entre 1 y 12.' });
            }
        }

        const tarifaUpdated = await Plan.updateTarifa(req.db, req.params.id, {
            PlanId: PlanId !== undefined ? Number(PlanId) : undefined,
            Modalidad,
            Nombre_Modalidad,
            Duracion_Meses,
            Precio: Precio !== undefined ? Number(Precio) : undefined,
            Active
        });
        res.json(tarifaUpdated);
    } catch (error) {
        next(error);
    }
};

/** Desactiva una tarifa por su `TarifaId` si no tiene instalaciones activas */
const removeTarifa = async (req, res, next) => {
    try {
        const deleted = await Plan.removeTarifa(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Tarifa no encontrada' });
        res.json({ message: 'Tarifa eliminada correctamente' });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getAll,
    getById,
    create,
    update,
    remove,
    getAllTarifas,
    getTarifaById,
    createTarifa,
    updateTarifa,
    removeTarifa
};

