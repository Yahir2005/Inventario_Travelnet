const Imagen_Instalacion = require('../model/Imagen_Instalacion');
const path = require('path');
const crypto = require('crypto');
const fsPromises = require('fs/promises');

/**
 * ============================================================================
 * CONTROLADOR DE IMÁGENES DE INSTALACIÓN (imagen_InstalacionController.js)
 * ============================================================================
 * Gestiona el almacenamiento de fotografías de evidencia técnica.
 * Cuando recibe una imagen en formato Base64 (`data:image/jpeg;base64,...`),
 * valida tamaño (<= 5 MB) y magic bytes reales (JPEG, PNG, WEBP), verifica
 * idempotencia por `Uuid_local` antes de escribir en disco, guarda en
 * `public/uploads/` y limpia el archivo si falla el registro en MariaDB.
 */
const BASE64_IMAGE_REGEX = /^data:image\/(jpeg|jpg|png|webp);base64,/i;
const INTERNAL_UPLOAD_REGEX = /^\/uploads\/[a-zA-Z0-9._-]+$/;
const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

const isPositiveInt = (val) => Number.isInteger(Number(val)) && Number(val) > 0;

/** Detecta el formato real de imagen a partir de los magic bytes del buffer */
const detectImageFormat = (buffer) => {
    if (!Buffer.isBuffer(buffer) || buffer.length < 12) return null;

    // JPEG: FF D8 FF
    if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
        return 'jpg';
    }
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (
        buffer[0] === 0x89 && buffer[1] === 0x50 && buffer[2] === 0x4e && buffer[3] === 0x47 &&
        buffer[4] === 0x0d && buffer[5] === 0x0a && buffer[6] === 0x1a && buffer[7] === 0x0a
    ) {
        return 'png';
    }
    // WEBP: RIFF....WEBP
    if (
        buffer.subarray(0, 4).toString('ascii') === 'RIFF' &&
        buffer.subarray(8, 12).toString('ascii') === 'WEBP'
    ) {
        return 'webp';
    }

    return null;
};

const isValidInternalUploadPath = (ruta) =>
    typeof ruta === 'string' && INTERNAL_UPLOAD_REGEX.test(ruta) && !ruta.includes('..');

/** Obtiene todas las imágenes de instalación registradas */
const getAll = async (req, res, next) => {
    try {
        const imagen_Instalacion = await Imagen_Instalacion.findAll(req.db);
        res.json(imagen_Instalacion);
    } catch (error) {
        next(error);
    }
};

/** Obtiene una imagen de instalación específica por su ID */
const getById = async (req, res, next) => {
    try {
        const imagen_Instalacion = await Imagen_Instalacion.findByPk(req.db, req.params.id);
        if (!imagen_Instalacion) return res.status(404).json({ error: 'Imagen instalación no encontrada' });
        res.json(imagen_Instalacion);
    } catch (error) {
        next(error);
    }
};

/** Valida y guarda una fotografía de evidencia en disco y registra su referencia en BD */
const create = async (req, res, next) => {
    let rutaFisicaCreada = null;
    try {
        const { InstalacionId, Ruta_Imagen, Uuid_local, Sincronizado } = req.body || {};

        if (!isPositiveInt(InstalacionId)) {
            return res.status(400).json({ error: 'InstalacionId válido es requerido.' });
        }
        if (typeof Ruta_Imagen !== 'string' || !Ruta_Imagen.trim()) {
            return res.status(400).json({ error: 'Ruta_Imagen es requerida.' });
        }

        // Verificar idempotencia antes de escribir archivos en disco
        if (Uuid_local) {
            const existing = await Imagen_Instalacion.findByUuid(req.db, Uuid_local);
            if (existing) {
                return res.status(200).json(existing);
            }
        }

        let rutaFinal = Ruta_Imagen.trim();

        if (rutaFinal.startsWith('data:')) {
            if (!BASE64_IMAGE_REGEX.test(rutaFinal)) {
                return res.status(400).json({ error: 'Formato de imagen no válido. Solo se permiten JPEG, PNG o WEBP.' });
            }
            const base64Data = rutaFinal.replace(BASE64_IMAGE_REGEX, '');
            const buffer = Buffer.from(base64Data, 'base64');

            if (buffer.length === 0) {
                return res.status(400).json({ error: 'La imagen está vacía.' });
            }
            if (buffer.length > MAX_IMAGE_BYTES) {
                return res.status(413).json({ error: 'La imagen excede el tamaño máximo permitido de 5 MB.' });
            }

            const ext = detectImageFormat(buffer);
            if (!ext) {
                return res.status(400).json({ error: 'El contenido del archivo no corresponde a una imagen válida (JPEG, PNG o WEBP).' });
            }

            const nombreArchivo = `evidencia_${crypto.randomUUID()}.${ext}`;
            const dirUploads = path.join(__dirname, '../../public/uploads');
            await fsPromises.mkdir(dirUploads, { recursive: true });
            const rutaFisica = path.join(dirUploads, nombreArchivo);
            await fsPromises.writeFile(rutaFisica, buffer);
            rutaFisicaCreada = rutaFisica;
            rutaFinal = `/uploads/${nombreArchivo}`;
        } else if (!isValidInternalUploadPath(rutaFinal)) {
            return res.status(400).json({ error: 'Ruta_Imagen debe ser una imagen Base64 válida o una ruta interna en /uploads/.' });
        }

        const imagen_Instalacion = await Imagen_Instalacion.create(req.db, {
            InstalacionId: Number(InstalacionId),
            Ruta_Imagen: rutaFinal,
            Uuid_local: Uuid_local || null,
            Sincronizado
        });

        res.status(201).json(imagen_Instalacion);
    } catch (error) {
        if (rutaFisicaCreada) {
            await fsPromises.unlink(rutaFisicaCreada).catch(() => {});
        }
        if (req.body?.Uuid_local && (error.errno === 1062 || error.code === 'ER_DUP_ENTRY')) {
            try {
                const existing = await Imagen_Instalacion.findByUuid(req.db, req.body.Uuid_local);
                if (existing) return res.status(200).json(existing);
            } catch (_) {}
        }
        next(error);
    }
};

/** Actualiza los metadatos permitidos de una imagen de instalación existente */
const update = async (req, res, next) => {
    try {
        const exist = await Imagen_Instalacion.findByPk(req.db, req.params.id);
        if (!exist) return res.status(404).json({ error: 'Imagen instalación no encontrada' });

        const { InstalacionId, Ruta_Imagen, Sincronizado } = req.body || {};

        if (InstalacionId !== undefined && !isPositiveInt(InstalacionId)) {
            return res.status(400).json({ error: 'InstalacionId debe ser un entero positivo.' });
        }
        if (Ruta_Imagen !== undefined && !isValidInternalUploadPath(Ruta_Imagen)) {
            return res.status(400).json({ error: 'Ruta_Imagen debe ser una ruta interna válida bajo /uploads/.' });
        }

        const instalacion_ImagenUpdated = await Imagen_Instalacion.update(req.db, req.params.id, {
            InstalacionId: InstalacionId !== undefined ? Number(InstalacionId) : undefined,
            Ruta_Imagen,
            Sincronizado
        });
        res.json(instalacion_ImagenUpdated);
    } catch (error) {
        next(error);
    }
};

module.exports = { getAll, getById, create, update };
