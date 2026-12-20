/**
 * ============================================================================
 * MODELO DE BASE DE DATOS: OLT (src/model/OLT.js)
 * ============================================================================
 * Modelo especializado para las Terminales de Línea Óptica (Fibra Óptica).
 * En la base de datos normalizada (3NF), tanto las OLTs como las Torres viven
 * dentro de la tabla `Infraestructura`, diferenciadas por la columna `Tipo = 'OLT'`.
 * Este modelo expone además el alias `OLTId` para mantener compatibilidad total
 * con el Frontend.
 * ============================================================================
 */

const OLT = {
    /**
     * Obtiene todas las OLTs registradas en la tabla `Infraestructura`.
     */
    findAll: async (db) => {
        const rows = await db.query(
            `SELECT InfraestructuraId, InfraestructuraId AS OLTId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active
             FROM Infraestructura
             WHERE Tipo = 'OLT'`
        );
        return rows;
    },

    /**
     * Busca una OLT específica por su ID.
     */
    findByPk: async (db, id) => {
        const rows = await db.query(
            `SELECT InfraestructuraId, InfraestructuraId AS OLTId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active
             FROM Infraestructura
             WHERE InfraestructuraId = ? AND Tipo = 'OLT'`,
            [id]
        );
        return rows[0];
    },

    /**
     * Inserta una nueva OLT en la tabla `Infraestructura` fijando `Tipo = 'OLT'`.
     */
    create: async (db, data) => {
        const { Nombre, Ubicacion, Latitud, Longitud, Active } = data;
        const result = await db.query(
            `INSERT INTO Infraestructura (Tipo, Nombre, Ubicacion, Latitud, Longitud, Active) VALUES ('OLT', ?, ?, ?, ?, ?)`,
            [
                Nombre,
                Ubicacion || null,
                Latitud !== undefined && Latitud !== '' ? Latitud : null,
                Longitud !== undefined && Longitud !== '' ? Longitud : null,
                Active !== undefined ? (Active ? 1 : 0) : 1
            ]
        );
        const insertId = Number(result.insertId);
        return await OLT.findByPk(db, insertId);
    },

    /**
     * Actualiza el nombre o la ubicación de una OLT existente.
     */
    update: async (db, id, data) => {
        const { Nombre, Ubicacion, Latitud, Longitud, Active } = data;
        const sets = [];
        const params = [];

        if (Nombre !== undefined) { sets.push('Nombre = ?'); params.push(Nombre); }
        if (Ubicacion !== undefined) { sets.push('Ubicacion = ?'); params.push(Ubicacion); }
        if (Latitud !== undefined) { sets.push('Latitud = ?'); params.push(Latitud !== '' ? Latitud : null); }
        if (Longitud !== undefined) { sets.push('Longitud = ?'); params.push(Longitud !== '' ? Longitud : null); }
        if (Active !== undefined) { sets.push('Active = ?'); params.push(Active ? 1 : 0); }

        if (sets.length > 0) {
            params.push(id);
            await db.query(
                `UPDATE Infraestructura SET ${sets.join(', ')} WHERE InfraestructuraId = ? AND Tipo = 'OLT'`,
                params
            );
        }
        return await OLT.findByPk(db, id);
    },

    /**
     * Desactiva una OLT de la tabla `Infraestructura` solo si no tiene instalaciones activas asociadas.
     */
    remove: async (db, id) => {
        const rows = await db.query(
            'SELECT COUNT(*) AS activas FROM Instalacion WHERE InfraestructuraId = ? AND Active = TRUE',
            [id]
        );
        if (Number(rows[0]?.activas || 0) > 0) {
            const err = new Error('No se puede desactivar la OLT porque tiene instalaciones activas asociadas.');
            err.status = 409;
            throw err;
        }
        const result = await db.query(
            `UPDATE Infraestructura SET Active = FALSE WHERE InfraestructuraId = ? AND Tipo = 'OLT'`,
            [id]
        );
        return result.affectedRows > 0;
    }
};

module.exports = OLT;