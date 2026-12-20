const Usuario = require('../model/usuario');
const jwt = require('jsonwebtoken');
const jwtConfig = require('../config/jwt');

const MIN_PASSWORD_LENGTH = 8;

/**
 * ============================================================================
 * CONTROLADOR DE USUARIOS Y AUTENTICACIÓN (usuarioController.js)
 * ============================================================================
 * Gestiona el CRUD de empleados del sistema y el proceso de inicio de sesión
 * (`login`), generando un token JWT firmado con vigencia de 8 horas.
 */

/** Obtiene todos los usuarios registrados (sin exponer su contraseña) */
const getAll = async (req, res, next) => {
    try {
        const usuarios = await Usuario.findAll(req.db);
        res.json(usuarios);
    } catch (error) {
        next(error);
    }
};

/** Obtiene un usuario específico por su ID (Administrador o el propio usuario) */
const getById = async (req, res, next) => {
    try {
        if (req.user?.rol !== 'Administrador' && Number(req.params.id) !== Number(req.user?.id)) {
            return res.status(403).json({ error: 'No tienes permiso para consultar este usuario.' });
        }

        const usuario = await Usuario.findByPk(req.db, req.params.id);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json(usuario);
    } catch (error) {
        next(error);
    }
};

/** Obtiene únicamente los usuarios que tienen `Active = 1` */
const getByActive = async (req, res, next) => {
    try {
        const usuario = await Usuario.findByActive(req.db);
        if (!usuario) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json(usuario);
    } catch (error) {
        next(error);
    }
};

/** Registra un nuevo usuario (el modelo se encarga de encriptar la contraseña con bcrypt) */
const create = async (req, res, next) => {
    try {
        const {
            Nombre,
            Usuario: nombreUsuario,
            Password,
            Email,
            Telefono,
            RolId,
            Rol,
            Ocupacion
        } = req.body || {};

        if (typeof Nombre !== 'string' || !Nombre.trim() || typeof nombreUsuario !== 'string' || !nombreUsuario.trim()) {
            return res.status(400).json({ error: 'Nombre y Usuario son obligatorios.' });
        }
        if (typeof Password !== 'string' || Password.length < MIN_PASSWORD_LENGTH) {
            return res.status(400).json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.` });
        }
        if (!RolId && !Rol && !Ocupacion) {
            return res.status(400).json({ error: 'El rol es obligatorio para crear un usuario.' });
        }

        const payload = {
            Nombre: Nombre.trim(),
            Usuario: nombreUsuario.trim(),
            Password,
            Email: Email ?? null,
            Telefono: Telefono ?? null,
            RolId,
            Rol,
            Ocupacion
        };

        const usuario = await Usuario.create(req.db, payload);
        res.status(201).json(usuario);
    } catch (error) {
        next(error);
    }
};

/** Actualiza los datos, rol o estado activo de un usuario existente */
const update = async (req, res, next) => {
    try {
        const exist = await Usuario.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Usuario no encontrado' });

        const {
            Nombre,
            Usuario: nombreUsuario,
            Password,
            Email,
            Telefono,
            RolId,
            Rol,
            Ocupacion,
            Active
        } = req.body || {};

        if (Password !== undefined && Password !== null && Password !== '') {
            if (typeof Password !== 'string' || Password.length < MIN_PASSWORD_LENGTH) {
                return res.status(400).json({ error: `La contraseña debe tener al menos ${MIN_PASSWORD_LENGTH} caracteres.` });
            }
        }

        const esPropioUsuario = Number(req.params.id) === Number(req.user?.id);
        if (esPropioUsuario) {
            if (Active !== undefined && !Active) {
                return res.status(400).json({ error: 'No puedes desactivar tu propia cuenta.' });
            }
            const nuevoRolNombre = Rol ?? Ocupacion;
            const cambiaRolNombre = nuevoRolNombre !== undefined && nuevoRolNombre !== 'Administrador';
            const cambiaRolId = RolId !== undefined && RolId !== null && RolId !== '' && Number(RolId) !== Number(req.user?.rolId);
            if (cambiaRolNombre || cambiaRolId) {
                return res.status(400).json({ error: 'No puedes quitarte el rol de Administrador a ti mismo.' });
            }
        }

        const payload = {
            Nombre,
            Usuario: nombreUsuario,
            Password: Password || undefined,
            Email,
            Telefono,
            RolId,
            Rol,
            Ocupacion,
            Active
        };

        const usuarioUpdated = await Usuario.update(req.db, req.params.id, payload);
        res.json(usuarioUpdated);
    } catch (error) {
        next(error);
    }
};

/** Desactiva lógicamente (`Active = 0`) a un usuario */
const remove = async (req, res, next) => {
    try {
        if (Number(req.params.id) === Number(req.user?.id)) {
            return res.status(400).json({ error: 'No puedes desactivar tu propia cuenta.' });
        }

        const deleted = await Usuario.remove(req.db, req.params.id);
        if (!deleted) return res.status(404).json({ error: 'Usuario no encontrado' });
        res.json({ message: 'Usuario desactivado correctamente' });
    } catch (error) {
        next(error);
    }
};

/**
 * Valida usuario y contraseña contra la base de datos.
 * Si son correctos, firma un token JWT con el ID y rol del empleado por 8 horas.
 */
const login = async (req, res, next) => {
    try {
        const { Usuario: nombreUsuario, Password } = req.body || {};
        if (typeof nombreUsuario !== 'string' || !nombreUsuario.trim() || typeof Password !== 'string' || !Password) {
            return res.status(400).json({ error: 'Usuario y contraseña requeridos.' });
        }

        const usuarioLoged = await Usuario.login(req.db, { Usuario: nombreUsuario.trim(), Password });

        if (!usuarioLoged) {
            return res.status(401).json({ error: 'Usuario o contraseña incorrectos' });
        }

        const token = jwt.sign(
            {
                id: usuarioLoged.UsuarioId,
                rolId: usuarioLoged.RolId,
                rol: usuarioLoged.Rol || usuarioLoged.Ocupacion
            },
            jwtConfig.getSecret(),
            {
                algorithm: 'HS256',
                expiresIn: '8h'
            }
        );

        res.json({
            message: 'Login exitoso',
            token: token,
            user: usuarioLoged
        });
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, getByActive, create, update, remove, login };
