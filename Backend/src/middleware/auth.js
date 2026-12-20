/**
 * ============================================================================
 * MIDDLEWARE DE AUTORIZACIÓN POR ROL (auth.js)
 * ============================================================================
 * Verifica que `req.user.rol` (inyectado por el middleware JWT en app.js)
 * pertenezca a la lista de roles permitidos para el endpoint.
 */
const requireRole = (...allowedRoles) => (req, res, next) => {
    if (!req.user || !req.user.rol) {
        return res.status(401).json({ error: 'No autorizado. Sesión inválida.' });
    }

    if (!allowedRoles.includes(req.user.rol)) {
        return res.status(403).json({ error: 'Acceso denegado. No tienes permisos para esta operación.' });
    }

    return next();
};

module.exports = { requireRole };
