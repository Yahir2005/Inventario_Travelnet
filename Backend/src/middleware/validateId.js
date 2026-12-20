/**
 * ============================================================================
 * MIDDLEWARE DE VALIDACIÓN DE PARÁMETROS ID (validateId.js)
 * ============================================================================
 * Verifica que un parámetro de ruta (`:id`, `:instalacionId`, etc.) sea un
 * entero positivo válido antes de llegar al controlador.
 */
const validateIdParam = (paramName = 'id') => (req, res, next) => {
    const raw = req.params[paramName];
    if (!/^[1-9]\d*$/.test(String(raw ?? ''))) {
        return res.status(400).json({ error: `El parámetro ${paramName} debe ser un entero positivo.` });
    }
    req.params[paramName] = Number(raw);
    return next();
};

module.exports = { validateIdParam };
