/**
 * ============================================================================
 * MODELO DE BASE DE DATOS: Infraestructura (src/model/infraestructura.js)
 * ============================================================================
 * Gestiona la tabla unificada `Infraestructura` (3NF), la cual almacena tanto
 * los equipos de Fibra Óptica (`Tipo = 'OLT'`) como las Torres de Antena
 * (`Tipo = 'Torre'`).
 * ============================================================================
 */

const Infraestructura = {
    /**
     * Obtiene todos los registros de infraestructura.
     * Si se pasa el parámetro `tipo` ('OLT' o 'Torre'), filtra solo los de ese tipo.
     */
    findAll: async (db, tipo = null) => {
        if (tipo) {
            return await db.query(
                'SELECT InfraestructuraId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active FROM Infraestructura WHERE Tipo = ?',
                [tipo]
            );
        }
        return await db.query('SELECT InfraestructuraId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active FROM Infraestructura');
    },

    /**
     * Busca un equipo de infraestructura por su ID (`InfraestructuraId`).
     */
    findByPk: async (db, id) => {
        const rows = await db.query(
            'SELECT InfraestructuraId, Tipo, Nombre, Ubicacion, Latitud, Longitud, Active FROM Infraestructura WHERE InfraestructuraId = ?',
            [id]
        );
        return rows[0];
    },

    /**
     * Registra una nueva OLT o Torre en la tabla `Infraestructura`.
     */
    create: async (db, data) => {
        const { Tipo, Nombre, Ubicacion, Latitud, Longitud, Active } = data;
        const result = await db.query(
            'INSERT INTO Infraestructura (Tipo, Nombre, Ubicacion, Latitud, Longitud, Active) VALUES (?, ?, ?, ?, ?, ?)',
            [
                Tipo,
                Nombre,
                Ubicacion || null,
                Latitud !== undefined && Latitud !== '' ? Latitud : null,
                Longitud !== undefined && Longitud !== '' ? Longitud : null,
                Active !== undefined ? (Active ? 1 : 0) : 1
            ]
        );
        return await Infraestructura.findByPk(db, Number(result.insertId));
    },

    /**
     * Actualiza el tipo, nombre o ubicación de un elemento de infraestructura.
     */
    update: async (db, id, data) => {
        const { Tipo, Nombre, Ubicacion, Latitud, Longitud, Active } = data;
        const sets = [];
        const params = [];

        if (Tipo !== undefined) {
            sets.push('Tipo = ?');
            params.push(Tipo);
        }
        if (Nombre !== undefined) {
            sets.push('Nombre = ?');
            params.push(Nombre);
        }
        if (Ubicacion !== undefined) {
            sets.push('Ubicacion = ?');
            params.push(Ubicacion);
        }
        if (Latitud !== undefined) {
            sets.push('Latitud = ?');
            params.push(Latitud !== '' ? Latitud : null);
        }
        if (Longitud !== undefined) {
            sets.push('Longitud = ?');
            params.push(Longitud !== '' ? Longitud : null);
        }
        if (Active !== undefined) {
            sets.push('Active = ?');
            params.push(Active ? 1 : 0);
        }

        if (sets.length > 0) {
            params.push(id);
            await db.query(`UPDATE Infraestructura SET ${sets.join(', ')} WHERE InfraestructuraId = ?`, params);
        }

        return await Infraestructura.findByPk(db, id);
    },

    /**
     * Desactiva lógicamente un registro de infraestructura solo si no tiene instalaciones activas asociadas.
     */
    remove: async (db, id) => {
        const rows = await db.query(
            'SELECT COUNT(*) AS activas FROM Instalacion WHERE InfraestructuraId = ? AND Active = TRUE',
            [id]
        );
        if (Number(rows[0]?.activas || 0) > 0) {
            const err = new Error('No se puede desactivar la infraestructura porque tiene instalaciones activas asociadas.');
            err.status = 409;
            throw err;
        }
        const result = await db.query('UPDATE Infraestructura SET Active = FALSE WHERE InfraestructuraId = ?', [id]);
        return result.affectedRows > 0;
    }
};

module.exports = Infraestructura;
