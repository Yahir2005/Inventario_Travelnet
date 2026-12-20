/**
 * ============================================================================
 * MODELO DE BASE DE DATOS: Torre (src/model/Torre.js)
 * ============================================================================
 * Modelo especializado para las Torres de Antena Inalámbrica.
 * En la base de datos normalizada (3NF), tanto las Torres como las OLTs viven
 * dentro de la tabla `Infraestructura`, diferenciadas por `Tipo = 'Torre'`.
 * Este modelo expone además el alias `TorreId` para mantener compatibilidad
 * con el Frontend.
 * ============================================================================
 */

const Torre = {
    /**
     * Obtiene todas las Torres registradas en la tabla `Infraestructura`.
     */
    findAll: async (db) => {
        const rows = await db.query(
            `SELECT InfraestructuraId, InfraestructuraId AS TorreId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active
             FROM Infraestructura
             WHERE Tipo = 'Torre'`
        );
        return rows;
    },

    /**
     * Busca una Torre específica por su ID.
     */
    findByPk: async (db, id) => {
        const rows = await db.query(
            `SELECT InfraestructuraId, InfraestructuraId AS TorreId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active
             FROM Infraestructura
             WHERE InfraestructuraId = ? AND Tipo = 'Torre'`,
            [id]
        );
        return rows[0];
    },

    /**
     * Inserta una nueva Torre en la tabla `Infraestructura` fijando `Tipo = 'Torre'`.
     */
    create: async (db, data) => {
        const { Nombre, Ubicacion, Latitud, Longitud, Active } = data;
        const result = await db.query(
            `INSERT INTO Infraestructura (Tipo, Nombre, Ubicacion, Latitud, Longitud, Active) VALUES ('Torre', ?, ?, ?, ?, ?)`,
            [
                Nombre,
                Ubicacion || null,
                Latitud !== undefined && Latitud !== '' ? Latitud : null,
                Longitud !== undefined && Longitud !== '' ? Longitud : null,
                Active !== undefined ? (Active ? 1 : 0) : 1
            ]
        );
        const insertId = Number(result.insertId);
        return await Torre.findByPk(db, insertId);
    },

    /**
     * Actualiza el nombre o ubicación de una Torre existente.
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
                `UPDATE Infraestructura SET ${sets.join(', ')} WHERE InfraestructuraId = ? AND Tipo = 'Torre'`,
                params
            );
        }
        return await Torre.findByPk(db, id);
    },

    /**
     * Desactiva o elimina una Torre de la tabla `Infraestructura`.
     */
    remove: async (db, id) => {
        const result = await db.query(
            `UPDATE Infraestructura SET Active = FALSE WHERE InfraestructuraId = ? AND Tipo = 'Torre'`,
            [id]
        );
        return result.affectedRows > 0;
    }
};

module.exports = Torre;