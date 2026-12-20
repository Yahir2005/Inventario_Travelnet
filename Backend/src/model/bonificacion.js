/**
 * ============================================================================
 * MODELO DE BASE DE DATOS: Bonificacion (src/model/bonificacion.js)
 * ============================================================================
 * Gestiona la tabla `Bonificacion` de MariaDB (bonificaciones por caídas de red,
 * afectaciones de servicio o compensaciones a clientes). Al insertarse,
 * el trigger `trg_bonificacion_ai` aplica automáticamente el descuento a la mensualidad
 * o abona el saldo a favor en `Saldo_Movimiento`.
 * ============================================================================
 */

const SELECT_BONIFICACION = `
    SELECT
        b.BonificacionId,
        b.ClienteId,
        c.Nombre_Cliente,
        b.MensualidadId,
        m.Concepto AS Mensualidad_Concepto,
        b.InfraestructuraId,
        inf.Nombre AS Nombre_Infraestructura,
        b.UsuarioId,
        u.Nombre AS Nombre_Usuario,
        b.Dias_Afectados,
        b.Monto,
        b.Motivo,
        b.Fecha
    FROM Bonificacion b
    INNER JOIN Cliente c ON b.ClienteId = c.ClienteId
    LEFT JOIN Mensualidad m ON b.MensualidadId = m.MensualidadId
    LEFT JOIN Infraestructura inf ON b.InfraestructuraId = inf.InfraestructuraId
    LEFT JOIN Usuario u ON b.UsuarioId = u.UsuarioId
`;

const Bonificacion = {
    /**
     * Obtiene todas las bonificaciones registradas.
     */
    findAll: async (db) => {
        return await db.query(`${SELECT_BONIFICACION} ORDER BY b.Fecha DESC`);
    },

    /**
     * Busca una bonificación por su ID (`BonificacionId`).
     */
    findByPk: async (db, id) => {
        const rows = await db.query(`${SELECT_BONIFICACION} WHERE b.BonificacionId = ?`, [id]);
        return rows[0];
    },

    /**
     * Obtiene el historial de bonificaciones de un cliente específico (`ClienteId`).
     */
    findByCliente: async (db, clienteId) => {
        return await db.query(
            `${SELECT_BONIFICACION} WHERE b.ClienteId = ? ORDER BY b.Fecha DESC`,
            [clienteId]
        );
    },

    /**
     * Registra una nueva bonificación.
     */
    create: async (db, data) => {
        const {
            ClienteId,
            MensualidadId,
            InfraestructuraId,
            UsuarioId,
            Dias_Afectados,
            Monto,
            Motivo,
            Fecha
        } = data;

        const campos = ['ClienteId', 'UsuarioId', 'Monto', 'Motivo'];
        const params = [
            ClienteId,
            UsuarioId,
            Number(Monto),
            Motivo
        ];

        if (MensualidadId !== undefined && MensualidadId !== null && MensualidadId !== '') {
            campos.push('MensualidadId');
            params.push(Number(MensualidadId));
        }
        if (InfraestructuraId !== undefined && InfraestructuraId !== null && InfraestructuraId !== '') {
            campos.push('InfraestructuraId');
            params.push(Number(InfraestructuraId));
        }
        if (Dias_Afectados !== undefined && Dias_Afectados !== null && Dias_Afectados !== '') {
            campos.push('Dias_Afectados');
            params.push(Number(Dias_Afectados));
        }
        if (Fecha) {
            campos.push('Fecha');
            params.push(Fecha);
        }

        const placeholders = campos.map(() => '?').join(', ');
        const result = await db.query(
            `INSERT INTO Bonificacion (${campos.join(', ')}) VALUES (${placeholders})`,
            params
        );

        return await Bonificacion.findByPk(db, Number(result.insertId));
    }
};

module.exports = Bonificacion;
