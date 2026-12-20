/**
 * ============================================================================
 * MODELO DE BASE DE DATOS: Plan y Plan_Tarifa (src/model/plan.js)
 * ============================================================================
 * Gestiona el catálogo de planes de internet (`Plan`, donde se define el nombre
 * y la velocidad en Mbps) y sus modalidades de cobro (`Plan_Tarifa`, donde se
 * define el precio según si es Mensual, Bimestral, Semestral, Anual, etc.).
 * ============================================================================
 */

const MODALIDAD_MESES = {
    'Mensual': 1,
    'Bimestral': 2,
    'Trimestral': 3,
    'Cuatrimestral': 4,
    'Quinquemestral': 5,
    'Semestral': 6,
    'Heptamestral': 7,
    'Octomestral': 8,
    'Nonamestral': 9,
    'Decamestral': 10,
    'Oncemestral': 11,
    'Anual': 12
};

const Plan = {
    /**
     * Obtiene todos los planes de internet junto con su arreglo de `Tarifas` asociadas.
     */
    findAll: async (db) => {
        const planes = await db.query('SELECT PlanId, Nombre, Velocidad_Mbps, Active FROM Plan');
        const tarifas = await db.query(
            `SELECT pt.TarifaId, pt.PlanId, pt.Nombre_Modalidad, pt.Nombre_Modalidad AS Modalidad, pt.Duracion_Meses, pt.Precio, pt.Active, p.Nombre AS Nombre_Plan, p.Velocidad_Mbps
             FROM Plan_Tarifa pt
             INNER JOIN Plan p ON pt.PlanId = p.PlanId`
        );

        // Agrupamos las tarifas por `PlanId` usando un Map para unirlas en memoria rápidamente
        const tarifasPorPlan = new Map();
        for (const t of tarifas) {
            if (!tarifasPorPlan.has(t.PlanId)) {
                tarifasPorPlan.set(t.PlanId, []);
            }
            tarifasPorPlan.get(t.PlanId).push(t);
        }

        return planes.map(p => ({
            ...p,
            Tarifas: tarifasPorPlan.get(p.PlanId) || []
        }));
    },

    /**
     * Busca un plan específico por su ID (`PlanId`) e incluye sus tarifas.
     */
    findByPk: async (db, id) => {
        const rows = await db.query(
            'SELECT PlanId, Nombre, Velocidad_Mbps, Active FROM Plan WHERE PlanId = ?',
            [id]
        );
        if (!rows[0]) return undefined;

        const tarifas = await db.query(
            'SELECT TarifaId, PlanId, Nombre_Modalidad, Nombre_Modalidad AS Modalidad, Duracion_Meses, Precio, Active FROM Plan_Tarifa WHERE PlanId = ?',
            [id]
        );

        return {
            ...rows[0],
            Tarifas: tarifas
        };
    },

    /**
     * Crea un nuevo plan en la tabla `Plan` y sus `Tarifas` dentro de una Transacción SQL.
     */
    create: async (db, data) => {
        const { Nombre, Velocidad_Mbps, Active, Tarifas } = data;
        const conn = await db.getConnection();
        try {
            await conn.beginTransaction();

            const result = await conn.query(
                'INSERT INTO Plan (Nombre, Velocidad_Mbps, Active) VALUES (?, ?, ?)',
                [Nombre, Number(Velocidad_Mbps), Active !== undefined ? (Active ? 1 : 0) : 1]
            );
            const planId = Number(result.insertId);

            if (Array.isArray(Tarifas)) {
                for (const t of Tarifas) {
                    if (t && (t.Nombre_Modalidad || t.Modalidad) && t.Precio !== undefined) {
                        const nomModalidad = t.Nombre_Modalidad || t.Modalidad || 'Mensual';
                        const duracion = Number(t.Duracion_Meses) || MODALIDAD_MESES[nomModalidad] || 1;
                        const active = t.Active !== undefined ? (t.Active ? 1 : 0) : 1;
                        await conn.query(
                            'INSERT INTO Plan_Tarifa (PlanId, Nombre_Modalidad, Duracion_Meses, Precio, Active) VALUES (?, ?, ?, ?, ?)',
                            [planId, nomModalidad, duracion, Number(t.Precio), active]
                        );
                    }
                }
            }

            await conn.commit();
            return await Plan.findByPk(db, planId);
        } catch (error) {
            await conn.rollback();
            throw error;
        } finally {
            conn.release();
        }
    },

    /**
     * Actualiza el nombre, velocidad o estado activo de un plan.
     */
    update: async (db, id, data) => {
        const { Nombre, Velocidad_Mbps, Active } = data;
        const sets = [];
        const params = [];

        if (Nombre !== undefined) {
            sets.push('Nombre = ?');
            params.push(Nombre);
        }
        if (Velocidad_Mbps !== undefined) {
            sets.push('Velocidad_Mbps = ?');
            params.push(Number(Velocidad_Mbps));
        }
        if (Active !== undefined) {
            sets.push('Active = ?');
            params.push(Active ? 1 : 0);
        }

        if (sets.length > 0) {
            params.push(id);
            await db.query(`UPDATE Plan SET ${sets.join(', ')} WHERE PlanId = ?`, params);
        }

        return await Plan.findByPk(db, id);
    },

    /**
     * Desactiva lógicamente un plan (`Active = FALSE`) solo si no tiene instalaciones activas asociadas.
     */
    remove: async (db, id) => {
        const rows = await db.query(
            `SELECT COUNT(*) AS activas
             FROM Instalacion i
             INNER JOIN Plan_Tarifa pt ON i.TarifaId = pt.TarifaId
             WHERE pt.PlanId = ? AND i.Active = TRUE`,
            [id]
        );
        if (Number(rows[0]?.activas || 0) > 0) {
            const err = new Error('No se puede desactivar el plan porque tiene instalaciones activas asociadas.');
            err.status = 409;
            throw err;
        }
        const result = await db.query('UPDATE Plan SET Active = FALSE WHERE PlanId = ?', [id]);
        return result.affectedRows > 0;
    },

    // --- Operaciones para Plan_Tarifa ---
    /**
     * Obtiene todas las tarifas disponibles unidas con los datos de su plan.
     */
    findAllTarifas: async (db) => {
        return await db.query(
            `SELECT
                pt.TarifaId,
                pt.PlanId,
                p.Nombre AS Nombre_Plan,
                p.Velocidad_Mbps,
                p.Active AS Plan_Activo,
                pt.Nombre_Modalidad,
                pt.Nombre_Modalidad AS Modalidad,
                pt.Duracion_Meses,
                pt.Precio,
                pt.Active
             FROM Plan_Tarifa pt
             INNER JOIN Plan p ON pt.PlanId = p.PlanId
             ORDER BY p.Velocidad_Mbps ASC, pt.TarifaId ASC`
        );
    },

    /**
     * Busca una tarifa específica por su llave primaria (`TarifaId`).
     */
    findTarifaByPk: async (db, tarifaId) => {
        const rows = await db.query(
            `SELECT
                pt.TarifaId,
                pt.PlanId,
                p.Nombre AS Nombre_Plan,
                p.Velocidad_Mbps,
                pt.Nombre_Modalidad,
                pt.Nombre_Modalidad AS Modalidad,
                pt.Duracion_Meses,
                pt.Precio,
                pt.Active
             FROM Plan_Tarifa pt
             INNER JOIN Plan p ON pt.PlanId = p.PlanId
             WHERE pt.TarifaId = ?`,
            [tarifaId]
        );
        return rows[0];
    },

    /**
     * Agrega una nueva modalidad/precio (`Plan_Tarifa`) a un plan existente.
     */
    createTarifa: async (db, data) => {
        const { PlanId, Modalidad, Nombre_Modalidad, Duracion_Meses, Precio, Active } = data;
        const nomModalidad = Nombre_Modalidad || Modalidad || 'Mensual';
        const duracion = Number(Duracion_Meses) || MODALIDAD_MESES[nomModalidad] || 1;
        const active = Active !== undefined ? (Active ? 1 : 0) : 1;
        const result = await db.query(
            'INSERT INTO Plan_Tarifa (PlanId, Nombre_Modalidad, Duracion_Meses, Precio, Active) VALUES (?, ?, ?, ?, ?)',
            [PlanId, nomModalidad, duracion, Precio, active]
        );
        return await Plan.findTarifaByPk(db, Number(result.insertId));
    },

    /**
     * Actualiza la modalidad o el precio de una tarifa específica.
     */
    updateTarifa: async (db, tarifaId, data) => {
        const { PlanId, Modalidad, Nombre_Modalidad, Duracion_Meses, Precio, Active } = data;
        const sets = [];
        const params = [];

        if (PlanId !== undefined) {
            sets.push('PlanId = ?');
            params.push(PlanId);
        }
        if (Nombre_Modalidad !== undefined || Modalidad !== undefined) {
            const nom = Nombre_Modalidad || Modalidad;
            sets.push('Nombre_Modalidad = ?');
            params.push(nom);
            if (Duracion_Meses === undefined) {
                sets.push('Duracion_Meses = ?');
                params.push(MODALIDAD_MESES[nom] || 1);
            }
        }
        if (Duracion_Meses !== undefined) {
            sets.push('Duracion_Meses = ?');
            params.push(Number(Duracion_Meses));
        }
        if (Precio !== undefined) {
            sets.push('Precio = ?');
            params.push(Precio);
        }
        if (Active !== undefined) {
            sets.push('Active = ?');
            params.push(Active ? 1 : 0);
        }

        if (sets.length > 0) {
            params.push(tarifaId);
            await db.query(`UPDATE Plan_Tarifa SET ${sets.join(', ')} WHERE TarifaId = ?`, params);
        }

        return await Plan.findTarifaByPk(db, tarifaId);
    },

    /**
     * Desactiva una tarifa por su ID (`TarifaId`) solo si no tiene instalaciones activas asociadas.
     */
    removeTarifa: async (db, tarifaId) => {
        const rows = await db.query(
            'SELECT COUNT(*) AS activas FROM Instalacion WHERE TarifaId = ? AND Active = TRUE',
            [tarifaId]
        );
        if (Number(rows[0]?.activas || 0) > 0) {
            const err = new Error('No se puede desactivar la tarifa porque tiene instalaciones activas asociadas.');
            err.status = 409;
            throw err;
        }
        const result = await db.query('UPDATE Plan_Tarifa SET Active = FALSE WHERE TarifaId = ?', [tarifaId]);
        return result.affectedRows > 0;
    }
};

module.exports = Plan;
