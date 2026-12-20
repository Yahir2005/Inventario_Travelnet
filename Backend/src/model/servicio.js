/**
 * ============================================================================
 * MODELO DE BASE DE DATOS: Servicio (src/model/servicio.js)
 * ============================================================================
 * Gestiona la tabla `Servicio` de MariaDB (técnicos realizando reportes de soporte,
 * migraciones o mantenimientos con su costo de pago y estado de realización).
 * ============================================================================
 */

const SELECT_SERVICIO = `
    SELECT
        s.ServicioId,
        s.UsuarioId,
        u.Nombre AS Nombre_Tecnico,
        s.ReporteId,
        r.Tipo_Servicio,
        r.Detalles AS Reporte_Detalles,
        r.InstalacionId,
        s.Observaciones,
        s.Estado,
        s.Pago,
        s.Fecha_Finalizado,
        s.Uuid_local,
        s.Sincronizado
    FROM Servicio s
    LEFT JOIN Usuario u ON s.UsuarioId = u.UsuarioId
    LEFT JOIN Reporte r ON s.ReporteId = r.ReporteId
`;

const Servicio = {
    /**
     * Obtiene todos los servicios registrados.
     */
    findAll: async (db) => {
        return await db.query(`${SELECT_SERVICIO} ORDER BY s.Fecha_Finalizado DESC`);
    },

    /**
     * Busca un servicio específico por su ID (`ServicioId`).
     */
    findByPk: async (db, id) => {
        const rows = await db.query(`${SELECT_SERVICIO} WHERE s.ServicioId = ?`, [id]);
        return rows[0];
    },

    /**
     * Obtiene los servicios asociados a un reporte técnico (`ReporteId`).
     */
    findByReporte: async (db, reporteId) => {
        return await db.query(
            `${SELECT_SERVICIO} WHERE s.ReporteId = ? ORDER BY s.Fecha_Finalizado DESC`,
            [reporteId]
        );
    },

    /**
     * Inserta un nuevo servicio realizado por un técnico.
     */
    create: async (db, data) => {
        const {
            UsuarioId,
            ReporteId,
            Observaciones,
            Estado,
            Pago,
            Fecha_Finalizado,
            Uuid_local,
            Sincronizado
        } = data;

        if (Uuid_local) {
            const dup = await db.query(
                'SELECT ServicioId FROM Servicio WHERE Uuid_local = ? LIMIT 1',
                [Uuid_local]
            );
            if (dup.length > 0) {
                return await Servicio.findByPk(db, dup[0].ServicioId);
            }
        }

        const campos = ['UsuarioId', 'ReporteId', 'Observaciones', 'Estado', 'Pago', 'Uuid_local', 'Sincronizado'];
        const params = [
            UsuarioId,
            ReporteId,
            Observaciones || null,
            Estado || 'Realizado',
            Pago !== undefined && Pago !== null ? Number(Pago) : null,
            Uuid_local || null,
            Sincronizado !== undefined ? (Sincronizado ? 1 : 0) : 1
        ];

        if (Fecha_Finalizado) {
            campos.push('Fecha_Finalizado');
            params.push(Fecha_Finalizado);
        }

        const placeholders = campos.map(() => '?').join(', ');
        try {
            const result = await db.query(
                `INSERT INTO Servicio (${campos.join(', ')}) VALUES (${placeholders})`,
                params
            );
            return await Servicio.findByPk(db, Number(result.insertId));
        } catch (error) {
            if (Uuid_local && (error.errno === 1062 || error.code === 'ER_DUP_ENTRY')) {
                const dup = await db.query(
                    'SELECT ServicioId FROM Servicio WHERE Uuid_local = ? LIMIT 1',
                    [Uuid_local]
                );
                if (dup.length > 0) {
                    return await Servicio.findByPk(db, dup[0].ServicioId);
                }
            }
            throw error;
        }
    },

    /**
     * Actualiza los datos de un servicio existente.
     */
    update: async (db, id, data) => {
        const sets = [];
        const params = [];

        if (data.Observaciones !== undefined) {
            sets.push('Observaciones = ?');
            params.push(data.Observaciones);
        }
        if (data.Estado !== undefined) {
            sets.push('Estado = ?');
            params.push(data.Estado);
        }
        if (data.Pago !== undefined) {
            sets.push('Pago = ?');
            params.push(data.Pago !== null ? Number(data.Pago) : null);
        }
        if (data.Fecha_Finalizado !== undefined) {
            sets.push('Fecha_Finalizado = ?');
            params.push(data.Fecha_Finalizado);
        }
        if (data.Sincronizado !== undefined) {
            sets.push('Sincronizado = ?');
            params.push(data.Sincronizado ? 1 : 0);
        }

        if (sets.length > 0) {
            params.push(id);
            await db.query(`UPDATE Servicio SET ${sets.join(', ')} WHERE ServicioId = ?`, params);
        }

        return await Servicio.findByPk(db, id);
    },

    /**
     * Elimina un registro de servicio por su ID.
     */
    remove: async (db, id) => {
        const result = await db.query('DELETE FROM Servicio WHERE ServicioId = ?', [id]);
        return result.affectedRows > 0;
    }
};

module.exports = Servicio;
