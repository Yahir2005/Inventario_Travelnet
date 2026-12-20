CREATE DATABASE IF NOT EXISTS Travelnet 
  CHARACTER SET utf8mb4 
  COLLATE utf8mb4_unicode_ci;

USE Travelnet;

-- ==========================================================
-- 1. CATÁLOGOS BASE (3NF)
-- ==========================================================

CREATE TABLE Rol (
    RolId INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Rol (Nombre) VALUES 
('Administrador'), ('Instalador'), ('Mostrador'), ('Cliente');

CREATE TABLE Metodo_Pago (
    MetodoPagoId INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL UNIQUE,
    Requiere_Cuenta BOOLEAN NOT NULL DEFAULT FALSE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Metodo_Pago (Nombre, Requiere_Cuenta) VALUES 
('Efectivo', FALSE), ('Transferencia', TRUE), ('Cheque', TRUE), 
('Trueque', FALSE), ('Paypal', TRUE), ('MercadoPago', TRUE), ('Pagaré', FALSE);

CREATE TABLE Localidad (
    LocalidadId INT AUTO_INCREMENT PRIMARY KEY,
    NombreLocalidad VARCHAR(60) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Localidad (NombreLocalidad) VALUES
('Tlacotepec de Benito Juárez'), ('San Marcos Tlacoyalco'), ('Santa María la Alta'),
('Santo Nombre'), ('San José Buenavista'), ('Tepazolco'), ('Pericotepec'),
('San Lucas el Viejo'), ('San Martín Esperilla'), ('San Antonio Tlacuitlapan'),
('Tepetlacolco'), ('San José Tlacuitlapan'), ('Guadalupe Victoria'),
('La Colonia Benito Juárez'), ('Tecoxtle'), ('Colonia Jose Huerta'),
('La Columna'), ('Tecalzingo'), ('El Común'), ('Colonia San Pedro'),
('Rancho de Rojas'), ('Palmillas'), ('Colonia Ignacio Zaragoza'),
('Monte de Horno'), ('La Estación'), ('San Jose Valsequillo'),
('Barrio San Lucas'), ('Pazoltepec'), ('Tecamachalco'), ('Quecholac');

CREATE TABLE Motivo_Cancelacion (
    MotivoId INT AUTO_INCREMENT PRIMARY KEY,
    Descripcion VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Motivo_Cancelacion (Descripcion) VALUES
('Error de captura'),
('Solicitud del cliente'),
('Pago duplicado'),
('Transferencia o cheque rechazado'),
('Otro');

CREATE TABLE Estado_Herramienta (
    EstadoId INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Estado_Herramienta (Nombre) VALUES 
('Disponible'), ('En reposicion'), ('Perdido'), ('Asignado');

CREATE TABLE Unidad_Medida (
    UnidadId INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL UNIQUE,
    Abreviatura VARCHAR(10) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Unidad_Medida (Nombre, Abreviatura) VALUES 
('Metros', 'm'), ('Piezas', 'pz'), ('Kilogramos', 'kg'), ('Litros', 'L');

-- ==========================================================
-- 2. PLANES Y TARIFAS
-- ==========================================================

CREATE TABLE Plan (
    PlanId INT AUTO_INCREMENT PRIMARY KEY,
    Nombre VARCHAR(50) NOT NULL UNIQUE,
    Velocidad_Mbps INT NOT NULL CHECK (Velocidad_Mbps > 0),
    Active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Plan_Tarifa (
    TarifaId INT AUTO_INCREMENT PRIMARY KEY,
    PlanId INT NOT NULL,
    Nombre_Modalidad VARCHAR(30) NOT NULL DEFAULT 'Mensual',
    Duracion_Meses TINYINT UNSIGNED NOT NULL DEFAULT 1 CHECK (Duracion_Meses >= 1),
    Precio DECIMAL(10,2) NOT NULL CHECK (Precio > 0.00),
    Active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_tarifa_plan FOREIGN KEY (PlanId) REFERENCES Plan(PlanId),
    UNIQUE KEY uq_plan_duracion (PlanId, Duracion_Meses)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO Plan (Nombre, Velocidad_Mbps) VALUES 
('20 MEGAS', 20), ('40 MEGAS', 40), ('60 MEGAS', 60), 
('80 MEGAS', 80), ('100 MEGAS', 100);

INSERT INTO Plan_Tarifa (PlanId, Nombre_Modalidad, Duracion_Meses, Precio) VALUES 
(1, 'Mensual', 1, 300.00), (1, 'Anual', 12, 3000.00),
(2, 'Mensual', 1, 500.00), (2, 'Anual', 12, 5000.00),
(3, 'Mensual', 1, 700.00), (3, 'Anual', 12, 7000.00),
(4, 'Mensual', 1, 900.00), (4, 'Anual', 12, 9000.00),
(5, 'Mensual', 1, 1200.00), (5, 'Anual', 12, 12000.00);

-- ==========================================================
-- 3. INFRAESTRUCTURA, USUARIOS Y CLIENTES
-- ==========================================================

CREATE TABLE Infraestructura (
    InfraestructuraId INT AUTO_INCREMENT PRIMARY KEY,
    Tipo VARCHAR(30) NOT NULL COMMENT 'Ej: OLT, Torre, Caja NAP, Nodo',
    Nombre VARCHAR(50) NOT NULL,
    Ubicacion TEXT,
    Latitud DECIMAL(10,8) DEFAULT NULL,
    Longitud DECIMAL(11,8) DEFAULT NULL,
    Active BOOLEAN NOT NULL DEFAULT TRUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Usuario (
    UsuarioId INT AUTO_INCREMENT PRIMARY KEY,
    RolId INT NOT NULL,
    Nombre VARCHAR(100) NOT NULL,
    Usuario VARCHAR(50) NOT NULL UNIQUE,
    Password VARCHAR(255) NOT NULL COMMENT 'Hash Argon2id o Bcrypt',
    Email VARCHAR(100) UNIQUE,
    Telefono VARCHAR(20),
    Active BOOLEAN NOT NULL DEFAULT TRUE,
    Accesos_Count INT NOT NULL DEFAULT 0,
    Ultimo_Acceso DATETIME DEFAULT NULL,
    CONSTRAINT fk_usuario_rol FOREIGN KEY (RolId) REFERENCES Rol(RolId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Cliente (
    ClienteId INT AUTO_INCREMENT PRIMARY KEY,
    UsuarioId INT DEFAULT NULL UNIQUE COMMENT 'Enlace opcional al portal web del cliente',
    Nombre_Cliente VARCHAR(100) NOT NULL,
    Telefono VARCHAR(20),
    Calle VARCHAR(100),
    Numero VARCHAR(20),
    Colonia VARCHAR(100),
    Codigo_Postal VARCHAR(10),
    Saldo_Actual DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (Saldo_Actual >= 0.00),
    Active BOOLEAN NOT NULL DEFAULT TRUE,
    TipoCliente ENUM('Fisica', 'Moral') NOT NULL DEFAULT 'Fisica',
    CONSTRAINT fk_cliente_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- 4. INSTALACIONES, SOPORTE Y AUDITORÍA
-- ==========================================================

CREATE TABLE Instalacion (
    InstalacionId INT AUTO_INCREMENT PRIMARY KEY,
    UsuarioId INT NOT NULL,
    ClienteId INT NOT NULL,
    TarifaId INT NOT NULL,
    InfraestructuraId INT NOT NULL,
    LocalidadId INT NOT NULL,
    Latitud DECIMAL(10,8) DEFAULT NULL,
    Longitud DECIMAL(11,8) DEFAULT NULL,
    Url_Maps VARCHAR(255) DEFAULT NULL,
    Nombre_Wifi VARCHAR(50),
    Password_Wifi VARCHAR(255) COMMENT 'Almacenar cifrado con AES-256 desde backend',
    Active BOOLEAN NOT NULL DEFAULT TRUE,
    Uuid_local VARCHAR(36) DEFAULT NULL UNIQUE,
    Sincronizado TINYINT(1) NOT NULL DEFAULT 1,
    Fecha_Instalacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_inst_tarifa FOREIGN KEY (TarifaId) REFERENCES Plan_Tarifa(TarifaId),
    CONSTRAINT fk_inst_localidad FOREIGN KEY (LocalidadId) REFERENCES Localidad(LocalidadId),
    CONSTRAINT fk_inst_cliente FOREIGN KEY (ClienteId) REFERENCES Cliente(ClienteId),
    CONSTRAINT fk_inst_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    CONSTRAINT fk_inst_infra FOREIGN KEY (InfraestructuraId) REFERENCES Infraestructura(InfraestructuraId),
    INDEX idx_inst_cliente_active (ClienteId, Active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Imagen_Instalacion (
    Imagen_InstalacionId INT AUTO_INCREMENT PRIMARY KEY,
    InstalacionId INT NOT NULL,
    Ruta_Imagen VARCHAR(255) NOT NULL,
    Uuid_local VARCHAR(36) DEFAULT NULL UNIQUE, 
    Sincronizado TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_img_inst FOREIGN KEY (InstalacionId) REFERENCES Instalacion(InstalacionId) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Reporte (
    ReporteId INT AUTO_INCREMENT PRIMARY KEY,
    InstalacionId INT NOT NULL,
    UsuarioId INT NOT NULL,
    Fecha_Levantamiento DATE NOT NULL,
    Tipo_Servicio ENUM('Mantenimiento', 'Migracion', 'Soporte') NOT NULL,
    Detalles TEXT,
    Active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT fk_rep_inst FOREIGN KEY (InstalacionId) REFERENCES Instalacion(InstalacionId), 
    CONSTRAINT fk_rep_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    INDEX idx_rep_active_fecha (Active, Fecha_Levantamiento)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Servicio (
    ServicioId INT AUTO_INCREMENT PRIMARY KEY,
    UsuarioId INT NOT NULL,
    ReporteId INT NOT NULL,
    Observaciones TEXT,
    Estado ENUM('Realizado', 'Pospuesto') NOT NULL,
    Pago DECIMAL(10,2) DEFAULT NULL CHECK (Pago IS NULL OR Pago >= 0.00),
    Fecha_Finalizado DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Uuid_local VARCHAR(36) DEFAULT NULL UNIQUE,
    Sincronizado TINYINT(1) NOT NULL DEFAULT 1,
    CONSTRAINT fk_serv_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    CONSTRAINT fk_serv_reporte FOREIGN KEY (ReporteId) REFERENCES Reporte(ReporteId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Desinstalacion (
    DesinstalacionId INT AUTO_INCREMENT PRIMARY KEY,
    InstalacionId INT NOT NULL UNIQUE, 
    UsuarioId INT NOT NULL,
    Motivo TEXT NOT NULL,
    Fecha_Desinstalacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Uuid_local VARCHAR(36) DEFAULT NULL UNIQUE,
    Sincronizado TINYINT(1) NOT NULL DEFAULT 1,    
    CONSTRAINT fk_desinst_inst FOREIGN KEY (InstalacionId) REFERENCES Instalacion(InstalacionId), 
    CONSTRAINT fk_desinst_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Modificaciones (
    LogId INT AUTO_INCREMENT PRIMARY KEY,
    UsuarioId INT DEFAULT NULL,
    Tabla_Afectada VARCHAR(50) NOT NULL,
    Registro_Afectado VARCHAR(50) NOT NULL,
    Accion ENUM('Insercion', 'Modificacion', 'Eliminacion') NOT NULL,
    Fecha_Hora DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Valores_Anteriores JSON DEFAULT NULL,
    Valores_Nuevos JSON DEFAULT NULL,
    CONSTRAINT fk_mod_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId) ON DELETE SET NULL,
    INDEX idx_mod_tabla_fecha (Tabla_Afectada, Fecha_Hora)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- 5. FACTURACIÓN, BONIFICACIONES, PAGOS Y SALDOS
-- ==========================================================

CREATE TABLE Mensualidad (
    MensualidadId INT AUTO_INCREMENT PRIMARY KEY,
    InstalacionId INT NOT NULL,
    Mes TINYINT UNSIGNED NOT NULL CHECK (Mes BETWEEN 1 AND 12),
    Anio SMALLINT UNSIGNED NOT NULL CHECK (Anio >= 2020),
    Concepto VARCHAR(100) NOT NULL,
    Monto DECIMAL(10,2) NOT NULL CHECK (Monto > 0.00),
    Descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (Descuento >= 0.00),
    Active BOOLEAN NOT NULL DEFAULT TRUE,
    Estado ENUM('Pendiente', 'Pagado', 'Vencido', 'Incompleto') NOT NULL DEFAULT 'Pendiente',
    CONSTRAINT fk_mens_inst FOREIGN KEY (InstalacionId) REFERENCES Instalacion(InstalacionId),
    CONSTRAINT chk_mens_desc_valido CHECK (Descuento <= Monto),
    UNIQUE KEY uq_mensualidad_periodo (InstalacionId, Anio, Mes),
    INDEX idx_mens_estado_periodo (Estado, Anio, Mes)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Bonificacion (
    BonificacionId INT AUTO_INCREMENT PRIMARY KEY,
    ClienteId INT NOT NULL,
    MensualidadId INT DEFAULT NULL COMMENT 'NULL si la factura ya estaba pagada y abona directo al monedero',
    InfraestructuraId INT DEFAULT NULL COMMENT 'Opcional: para bonificaciones masivas por caída de Torre/OLT',
    UsuarioId INT NOT NULL,
    Dias_Afectados TINYINT UNSIGNED DEFAULT NULL,
    Monto DECIMAL(10,2) NOT NULL CHECK (Monto > 0.00),
    Motivo VARCHAR(150) NOT NULL,
    Fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_bonif_cliente FOREIGN KEY (ClienteId) REFERENCES Cliente(ClienteId),
    CONSTRAINT fk_bonif_mens FOREIGN KEY (MensualidadId) REFERENCES Mensualidad(MensualidadId),
    CONSTRAINT fk_bonif_infra FOREIGN KEY (InfraestructuraId) REFERENCES Infraestructura(InfraestructuraId),
    CONSTRAINT fk_bonif_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    INDEX idx_bonif_infra_fecha (InfraestructuraId, Fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Pago (
    PagoId INT AUTO_INCREMENT PRIMARY KEY,
    InstalacionId INT NOT NULL,
    UsuarioId INT NOT NULL,
    MetodoPagoId INT NOT NULL,
    Monto_Recibido DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (Monto_Recibido >= 0.00),
    Saldo_Aplicado DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (Saldo_Aplicado >= 0.00),
    Descuento DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (Descuento >= 0.00),
    Fecha_Pago DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Numero_Cuenta VARCHAR(50) DEFAULT NULL,
    Referencia_Externa VARCHAR(100) DEFAULT NULL,
    Direccion_IP VARCHAR(45) DEFAULT NULL,
    Estado_Pago ENUM('Completado', 'Pendiente', 'Cancelado') NOT NULL DEFAULT 'Completado',
    Uuid_local VARCHAR(36) DEFAULT NULL UNIQUE,
    Sincronizado TINYINT(1) NOT NULL DEFAULT 1, 
    Ultima_Modificacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_pago_inst FOREIGN KEY (InstalacionId) REFERENCES Instalacion(InstalacionId),
    CONSTRAINT fk_pago_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    CONSTRAINT fk_pago_metodo FOREIGN KEY (MetodoPagoId) REFERENCES Metodo_Pago(MetodoPagoId),
    INDEX idx_pago_cajero_fecha (UsuarioId, Fecha_Pago),
    INDEX idx_pago_estado (Estado_Pago)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Pago_Detalle (
    DetalleId INT AUTO_INCREMENT PRIMARY KEY,
    PagoId INT NOT NULL,
    MensualidadId INT NOT NULL,
    Monto_Abonado DECIMAL(10,2) NOT NULL CHECK (Monto_Abonado > 0.00),
    CONSTRAINT fk_pd_pago FOREIGN KEY (PagoId) REFERENCES Pago(PagoId),
    CONSTRAINT fk_pd_mens FOREIGN KEY (MensualidadId) REFERENCES Mensualidad(MensualidadId),
    UNIQUE KEY uq_pago_mensualidad (PagoId, MensualidadId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Saldo_Movimiento (
    MovimientoSaldoId INT AUTO_INCREMENT PRIMARY KEY,
    ClienteId INT NOT NULL,
    PagoId INT DEFAULT NULL,
    MensualidadId INT DEFAULT NULL,
    UsuarioId INT NOT NULL,
    Tipo_Movimiento ENUM('Abono', 'Cargo') NOT NULL,
    Monto DECIMAL(10,2) NOT NULL CHECK (Monto > 0.00),
    Concepto VARCHAR(150) NOT NULL,
    Fecha DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_sm_cliente FOREIGN KEY (ClienteId) REFERENCES Cliente(ClienteId),
    CONSTRAINT fk_sm_pago FOREIGN KEY (PagoId) REFERENCES Pago(PagoId),
    CONSTRAINT fk_sm_mens FOREIGN KEY (MensualidadId) REFERENCES Mensualidad(MensualidadId),
    CONSTRAINT fk_sm_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    INDEX idx_sm_pago_tipo (PagoId, Tipo_Movimiento),
    INDEX idx_sm_cliente_fecha (ClienteId, Fecha)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Cancelacion_Pago (
    CancelacionId INT AUTO_INCREMENT PRIMARY KEY,
    PagoId INT NOT NULL UNIQUE,
    UsuarioId INT NOT NULL,
    MotivoId INT NOT NULL,
    Observaciones TEXT,
    Fecha_Cancelacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_canc_pago FOREIGN KEY (PagoId) REFERENCES Pago(PagoId),
    CONSTRAINT fk_canc_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    CONSTRAINT fk_canc_motivo FOREIGN KEY (MotivoId) REFERENCES Motivo_Cancelacion(MotivoId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE CorteCaja (
    CorteId INT AUTO_INCREMENT PRIMARY KEY,
    UsuarioId INT NOT NULL,
    AutorizadorId INT NOT NULL,
    MontoTotal_Declarado DECIMAL(10,2) NOT NULL CHECK (MontoTotal_Declarado >= 0.00),
    MontoTotal_Calculado DECIMAL(10,2) NOT NULL CHECK (MontoTotal_Calculado >= 0.00),
    FechaCorte DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_corte_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId),
    CONSTRAINT fk_corte_autorizador FOREIGN KEY (AutorizadorId) REFERENCES Usuario(UsuarioId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Corte_Pago (
    CorteId INT NOT NULL,
    PagoId INT NOT NULL UNIQUE COMMENT 'Evita que un mismo pago entre en dos cortes de caja',
    PRIMARY KEY (CorteId, PagoId),
    CONSTRAINT fk_cp_corte FOREIGN KEY (CorteId) REFERENCES CorteCaja(CorteId),
    CONSTRAINT fk_cp_pago FOREIGN KEY (PagoId) REFERENCES Pago(PagoId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- 6. INVENTARIOS Y HERRAMIENTAS
-- ==========================================================

CREATE TABLE Herramienta (
    HerramientaId INT AUTO_INCREMENT PRIMARY KEY,
    Nombre_Herramienta VARCHAR(100) NOT NULL,
    Descripcion TEXT,
    Codigo VARCHAR(50) UNIQUE,
    EstadoId INT NOT NULL DEFAULT 1,
    Fecha_Actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_herr_estado FOREIGN KEY (EstadoId) REFERENCES Estado_Herramienta(EstadoId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Material (
    MaterialId INT AUTO_INCREMENT PRIMARY KEY,
    Categoria VARCHAR(30) NOT NULL COMMENT 'Ej: Fibra, Antena, Red, Consumible',
    Nombre_Material VARCHAR(100) NOT NULL,
    Descripcion TEXT,
    Cantidad_Stock DECIMAL(10,2) NOT NULL DEFAULT 0.00 CHECK (Cantidad_Stock >= 0.00),
    UnidadId INT NOT NULL,
    Fecha_Actualizacion TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    CONSTRAINT fk_mat_unidad FOREIGN KEY (UnidadId) REFERENCES Unidad_Medida(UnidadId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Movimiento_Material (
    MovimientoId INT AUTO_INCREMENT PRIMARY KEY,
    MaterialId INT NOT NULL,
    UsuarioId INT NOT NULL,
    Tipo_Movimiento ENUM('Entrada', 'Salida', 'Merma') NOT NULL,
    Cantidad DECIMAL(10,2) NOT NULL CHECK (Cantidad > 0.00),
    Fecha_Movimiento DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Notas TEXT,
    CONSTRAINT fk_mm_material FOREIGN KEY (MaterialId) REFERENCES Material(MaterialId),
    CONSTRAINT fk_mm_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE Asignacion_Herramienta (
    AsignacionId INT AUTO_INCREMENT PRIMARY KEY,
    HerramientaId INT NOT NULL,
    UsuarioId INT NOT NULL,
    Fecha_Asignacion DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    Fecha_Devolucion DATETIME DEFAULT NULL,
    CONSTRAINT fk_ah_herramienta FOREIGN KEY (HerramientaId) REFERENCES Herramienta(HerramientaId),
    CONSTRAINT fk_ah_usuario FOREIGN KEY (UsuarioId) REFERENCES Usuario(UsuarioId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================================
-- 7. TRIGGERS DE INTEGRIDAD Y SINCRONIZACIÓN
-- ==========================================================

DELIMITER $$

-- 7.1 Sincronizar monedero del Cliente automáticamente
CREATE TRIGGER trg_actualizar_saldo_cliente
AFTER INSERT ON Saldo_Movimiento
FOR EACH ROW
BEGIN
    IF NEW.Tipo_Movimiento = 'Abono' THEN
        UPDATE Cliente 
        SET Saldo_Actual = Saldo_Actual + NEW.Monto 
        WHERE ClienteId = NEW.ClienteId;
    ELSEIF NEW.Tipo_Movimiento = 'Cargo' THEN
        UPDATE Cliente 
        SET Saldo_Actual = Saldo_Actual - NEW.Monto 
        WHERE ClienteId = NEW.ClienteId;
    END IF;
END$$

-- 7.2 Validar que cliente y plan estén activos al registrar una instalación
CREATE TRIGGER trg_instalacion_bi
BEFORE INSERT ON Instalacion
FOR EACH ROW
BEGIN
    DECLARE v_ClienteActivo BOOLEAN DEFAULT FALSE;
    DECLARE v_PlanActivo BOOLEAN DEFAULT FALSE;

    SELECT Active INTO v_ClienteActivo FROM Cliente WHERE ClienteId = NEW.ClienteId;
    IF v_ClienteActivo = FALSE THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'No se puede crear una instalación para un cliente inactivo.';
    END IF;

    SELECT p.Active INTO v_PlanActivo 
    FROM Plan p 
    INNER JOIN Plan_Tarifa pt ON p.PlanId = pt.PlanId 
    WHERE pt.TarifaId = NEW.TarifaId AND pt.Active = TRUE;

    IF v_PlanActivo = FALSE THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'El plan o tarifa seleccionado se encuentra inactivo.';
    END IF;
END$$

-- 7.3 Desactivar instalación automáticamente al registrar desinstalación
CREATE TRIGGER trg_desinstalacion_ai
AFTER INSERT ON Desinstalacion
FOR EACH ROW
BEGIN
    UPDATE Instalacion 
    SET Active = FALSE 
    WHERE InstalacionId = NEW.InstalacionId;
END$$

-- 7.4 Aplicar bonificaciones por caídas a factura pendiente o al monedero
CREATE TRIGGER trg_bonificacion_ai
AFTER INSERT ON Bonificacion
FOR EACH ROW
BEGIN
    DECLARE v_MontoMens DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_DescActual DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_PagadoVigente DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_DeudaRestante DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_AplicarFactura DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_ExcedenteSaldo DECIMAL(10,2) DEFAULT 0.00;

    IF NEW.MensualidadId IS NOT NULL THEN
        SELECT Monto, Descuento INTO v_MontoMens, v_DescActual
        FROM Mensualidad
        WHERE MensualidadId = NEW.MensualidadId
        FOR UPDATE;

        SELECT COALESCE(SUM(pd.Monto_Abonado), 0.00) INTO v_PagadoVigente
        FROM Pago_Detalle pd
        INNER JOIN Pago p ON pd.PagoId = p.PagoId
        WHERE pd.MensualidadId = NEW.MensualidadId
          AND p.Estado_Pago <> 'Cancelado';

        SET v_DeudaRestante = (v_MontoMens - v_DescActual) - v_PagadoVigente;

        IF v_DeudaRestante > 0.00 THEN
            SET v_AplicarFactura = LEAST(NEW.Monto, v_DeudaRestante);
            SET v_ExcedenteSaldo = NEW.Monto - v_AplicarFactura;

            UPDATE Mensualidad
            SET Descuento = Descuento + v_AplicarFactura,
                Estado = IF((v_DeudaRestante - v_AplicarFactura) <= 0.00, 'Pagado', Estado)
            WHERE MensualidadId = NEW.MensualidadId;
        ELSE
            SET v_ExcedenteSaldo = NEW.Monto;
        END IF;
    ELSE
        SET v_ExcedenteSaldo = NEW.Monto;
    END IF;

    IF v_ExcedenteSaldo > 0.00 THEN
        INSERT INTO Saldo_Movimiento (
            ClienteId, PagoId, MensualidadId, UsuarioId, Tipo_Movimiento, Monto, Concepto
        ) VALUES (
            NEW.ClienteId, NULL, NEW.MensualidadId, NEW.UsuarioId, 'Abono', v_ExcedenteSaldo,
            CONCAT('Bonificación a saldo: ', NEW.Motivo)
        );
    END IF;
END$$

-- 7.5 Validar y actualizar stock de material en cada movimiento
CREATE TRIGGER trg_movimiento_material_bi
BEFORE INSERT ON Movimiento_Material
FOR EACH ROW
BEGIN
    DECLARE v_StockActual DECIMAL(10,2) DEFAULT 0.00;

    SELECT Cantidad_Stock INTO v_StockActual 
    FROM Material 
    WHERE MaterialId = NEW.MaterialId 
    FOR UPDATE;

    IF NEW.Tipo_Movimiento = 'Entrada' THEN
        UPDATE Material 
        SET Cantidad_Stock = Cantidad_Stock + NEW.Cantidad 
        WHERE MaterialId = NEW.MaterialId;
    ELSE
        IF v_StockActual < NEW.Cantidad THEN
            SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'Stock insuficiente para registrar la salida o merma del material.';
        END IF;

        UPDATE Material 
        SET Cantidad_Stock = Cantidad_Stock - NEW.Cantidad 
        WHERE MaterialId = NEW.MaterialId;
    END IF;
END$$

-- 7.6 Controlar disponibilidad y estado al asignar herramienta
CREATE TRIGGER trg_asignacion_herramienta_bi
BEFORE INSERT ON Asignacion_Herramienta
FOR EACH ROW
BEGIN
    DECLARE v_EstadoActual VARCHAR(50);

    SELECT eh.Nombre INTO v_EstadoActual
    FROM Herramienta h
    INNER JOIN Estado_Herramienta eh ON h.EstadoId = eh.EstadoId
    WHERE h.HerramientaId = NEW.HerramientaId
    FOR UPDATE;

    IF v_EstadoActual <> 'Disponible' THEN
        SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = 'La herramienta no está disponible para asignación.';
    END IF;

    UPDATE Herramienta 
    SET EstadoId = (SELECT EstadoId FROM Estado_Herramienta WHERE Nombre = 'Asignado' LIMIT 1)
    WHERE HerramientaId = NEW.HerramientaId;
END$$

-- 7.7 Liberar herramienta automáticamente al registrar devolución
CREATE TRIGGER trg_asignacion_herramienta_au
AFTER UPDATE ON Asignacion_Herramienta
FOR EACH ROW
BEGIN
    IF OLD.Fecha_Devolucion IS NULL AND NEW.Fecha_Devolucion IS NOT NULL THEN
        UPDATE Herramienta 
        SET EstadoId = (SELECT EstadoId FROM Estado_Herramienta WHERE Nombre = 'Disponible' LIMIT 1)
        WHERE HerramientaId = NEW.HerramientaId;
    END IF;
END$$

-- 7.8 Auditoría automática en cambios de precios y tarifas
CREATE TRIGGER trg_audit_plan_tarifa_au
AFTER UPDATE ON Plan_Tarifa
FOR EACH ROW
BEGIN
    IF OLD.Precio <> NEW.Precio OR OLD.Active <> NEW.Active THEN
        INSERT INTO Modificaciones (UsuarioId, Tabla_Afectada, Registro_Afectado, Accion, Valores_Anteriores, Valores_Nuevos)
        VALUES (
            NULL, 'Plan_Tarifa', CAST(NEW.TarifaId AS CHAR), 'Modificacion',
            JSON_OBJECT('Precio', OLD.Precio, 'Active', OLD.Active),
            JSON_OBJECT('Precio', NEW.Precio, 'Active', NEW.Active)
        );
    END IF;
END$$

DELIMITER ;

-- ==========================================================
-- 8. PROCEDIMIENTOS ALMACENADOS (PAGOS Y CANCELACIONES)
-- ==========================================================

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_ProcesarPago$$

CREATE PROCEDURE sp_ProcesarPago(
    IN p_InstalacionId INT,
    IN p_UsuarioId INT,
    IN p_MetodoPagoId INT,
    IN p_MensualidadId INT,          -- Mensualidad prioritaria (NULL para pagar desde la más antigua)
    IN p_MontoRecibido DECIMAL(10,2),
    IN p_NumeroCuenta VARCHAR(50),
    IN p_ReferenciaExterna VARCHAR(100),
    IN p_DireccionIP VARCHAR(45),
    IN p_UuidLocal VARCHAR(36),
    IN p_AplicarSaldoFavor BOOLEAN,
    OUT p_PagoIdGenerado INT,
    OUT p_CodigoResultado VARCHAR(30),
    OUT p_Mensaje VARCHAR(255)
)
proc_label: BEGIN
    DECLARE v_ClienteId INT DEFAULT NULL;
    DECLARE v_ClienteActivo BOOLEAN DEFAULT FALSE;
    DECLARE v_SaldoCliente DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_EfectivoDisponible DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_SaldoDisponible DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_TotalSaldoUsado DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_TotalAplicadoFacturas DECIMAL(10,2) DEFAULT 0.00;

    DECLARE v_CurrMensId INT;
    DECLARE v_CurrMonto DECIMAL(10,2);
    DECLARE v_CurrDescuento DECIMAL(10,2);
    DECLARE v_MontoNeto DECIMAL(10,2);
    DECLARE v_PagadoVigente DECIMAL(10,2);
    DECLARE v_DeudaPendiente DECIMAL(10,2);
    DECLARE v_UsoSaldo DECIMAL(10,2);
    DECLARE v_UsoEfectivo DECIMAL(10,2);
    DECLARE v_AbonoFactura DECIMAL(10,2);
    DECLARE v_Done INT DEFAULT FALSE;

    DECLARE cur_mensualidades CURSOR FOR
        SELECT MensualidadId, Monto, Descuento
        FROM Mensualidad
        WHERE InstalacionId = p_InstalacionId
          AND Active = TRUE
          AND Estado IN ('Vencido', 'Pendiente', 'Incompleto')
        ORDER BY 
            CASE WHEN MensualidadId = p_MensualidadId THEN 0 ELSE 1 END ASC,
            Anio ASC, 
            Mes ASC
        FOR UPDATE;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Done = TRUE;

    DECLARE EXIT HANDLER FOR 1062
    BEGIN
        ROLLBACK;
        SET p_PagoIdGenerado = NULL;
        SET p_CodigoResultado = 'UUID_DUPLICADO';
        SET p_Mensaje = 'Transacción duplicada: el UUID local ya fue registrado.';
    END;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_PagoIdGenerado = NULL;
        SET p_CodigoResultado = 'ERROR_SQL';
        SET p_Mensaje = 'Error interno al procesar el pago en la base de datos.';
    END;

    SET p_PagoIdGenerado = NULL;

    -- 1. Validaciones iniciales de entrada
    IF p_MontoRecibido IS NULL OR p_MontoRecibido < 0.00 THEN
        SET p_CodigoResultado = 'MONTO_INVALIDO';
        SET p_Mensaje = 'El monto recibido no puede ser nulo ni negativo.';
        LEAVE proc_label;
    END IF;

    IF p_MontoRecibido > 0.00 AND NOT EXISTS (SELECT 1 FROM Metodo_Pago WHERE MetodoPagoId = p_MetodoPagoId) THEN
        SET p_CodigoResultado = 'METODO_PAGO_INVALIDO';
        SET p_Mensaje = 'El método de pago especificado no existe.';
        LEAVE proc_label;
    END IF;

    START TRANSACTION;

    -- 2. Validación atómica de idempotencia dentro de la transacción
    IF p_UuidLocal IS NOT NULL AND EXISTS (SELECT 1 FROM Pago WHERE Uuid_local = p_UuidLocal FOR UPDATE) THEN
        ROLLBACK;
        SET p_CodigoResultado = 'UUID_DUPLICADO';
        SET p_Mensaje = 'Este pago ya fue procesado anteriormente (UUID duplicado).';
        LEAVE proc_label;
    END IF;

    -- 3. Bloquear cliente y verificar estado
    SELECT c.ClienteId, c.Saldo_Actual, c.Active
    INTO v_ClienteId, v_SaldoCliente, v_ClienteActivo
    FROM Cliente c
    INNER JOIN Instalacion i ON c.ClienteId = i.ClienteId
    WHERE i.InstalacionId = p_InstalacionId
    FOR UPDATE;

    IF v_ClienteId IS NULL THEN
        ROLLBACK;
        SET p_CodigoResultado = 'CLIENTE_NO_ENCONTRADO';
        SET p_Mensaje = 'No existe un cliente asociado a la instalación indicada.';
        LEAVE proc_label;
    END IF;

    -- 4. Validar mensualidad prioritaria si fue especificada
    IF p_MensualidadId IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM Mensualidad 
            WHERE MensualidadId = p_MensualidadId 
              AND InstalacionId = p_InstalacionId 
              AND Active = TRUE
              AND Estado <> 'Pagado'
        ) THEN
            ROLLBACK;
            SET p_CodigoResultado = 'MENSUALIDAD_INVALIDA';
            SET p_Mensaje = 'La mensualidad indicada no existe, no pertenece a la instalación o ya está pagada.';
            LEAVE proc_label;
        END IF;
    END IF;

    -- 5. Calcular fondos totales disponibles
    SET v_EfectivoDisponible = p_MontoRecibido;
    SET v_SaldoDisponible = IF(p_AplicarSaldoFavor = TRUE, v_SaldoCliente, 0.00);

    IF (v_EfectivoDisponible + v_SaldoDisponible) <= 0.00 THEN
        ROLLBACK;
        SET p_CodigoResultado = 'SIN_FONDOS';
        SET p_Mensaje = 'Debe ingresar un monto mayor a cero o contar con saldo a favor disponible.';
        LEAVE proc_label;
    END IF;

    -- 6. Crear encabezado del Pago
    INSERT INTO Pago (
        InstalacionId, UsuarioId, MetodoPagoId, Monto_Recibido, Saldo_Aplicado,
        Numero_Cuenta, Referencia_Externa, Direccion_IP, Uuid_local, Estado_Pago
    ) VALUES (
        p_InstalacionId, p_UsuarioId, p_MetodoPagoId, p_MontoRecibido, 0.00,
        p_NumeroCuenta, p_ReferenciaExterna, p_DireccionIP, p_UuidLocal, 'Completado'
    );

    SET p_PagoIdGenerado = LAST_INSERT_ID();

    -- 7. Liquidar mensualidades pendientes en cascada descontando bonificaciones
    OPEN cur_mensualidades;

    read_loop: LOOP
        FETCH cur_mensualidades INTO v_CurrMensId, v_CurrMonto, v_CurrDescuento;
        IF v_Done OR (v_EfectivoDisponible + v_SaldoDisponible) <= 0.00 THEN
            LEAVE read_loop;
        END IF;

        SELECT COALESCE(SUM(pd.Monto_Abonado), 0.00)
        INTO v_PagadoVigente
        FROM Pago_Detalle pd
        INNER JOIN Pago p ON pd.PagoId = p.PagoId
        WHERE pd.MensualidadId = v_CurrMensId
          AND p.Estado_Pago <> 'Cancelado';

        SET v_MontoNeto = v_CurrMonto - v_CurrDescuento;
        SET v_DeudaPendiente = v_MontoNeto - v_PagadoVigente;

        IF v_DeudaPendiente > 0.00 THEN
            SET v_UsoSaldo = 0.00;
            SET v_UsoEfectivo = 0.00;

            IF v_SaldoDisponible > 0.00 THEN
                SET v_UsoSaldo = LEAST(v_SaldoDisponible, v_DeudaPendiente);
                SET v_SaldoDisponible = v_SaldoDisponible - v_UsoSaldo;
                SET v_DeudaPendiente = v_DeudaPendiente - v_UsoSaldo;
                SET v_TotalSaldoUsado = v_TotalSaldoUsado + v_UsoSaldo;

                INSERT INTO Saldo_Movimiento (
                    ClienteId, PagoId, MensualidadId, UsuarioId, Tipo_Movimiento, Monto, Concepto
                ) VALUES (
                    v_ClienteId, p_PagoIdGenerado, v_CurrMensId, p_UsuarioId, 'Cargo', v_UsoSaldo,
                    CONCAT('Saldo a favor aplicado a Mensualidad #', v_CurrMensId)
                );
            END IF;

            IF v_DeudaPendiente > 0.00 AND v_EfectivoDisponible > 0.00 THEN
                SET v_UsoEfectivo = LEAST(v_EfectivoDisponible, v_DeudaPendiente);
                SET v_EfectivoDisponible = v_EfectivoDisponible - v_UsoEfectivo;
                SET v_DeudaPendiente = v_DeudaPendiente - v_UsoEfectivo;
            END IF;

            SET v_AbonoFactura = v_UsoSaldo + v_UsoEfectivo;

            IF v_AbonoFactura > 0.00 THEN
                INSERT INTO Pago_Detalle (PagoId, MensualidadId, Monto_Abonado)
                VALUES (p_PagoIdGenerado, v_CurrMensId, v_AbonoFactura);

                SET v_TotalAplicadoFacturas = v_TotalAplicadoFacturas + v_AbonoFactura;

                IF (v_PagadoVigente + v_AbonoFactura) >= v_MontoNeto THEN
                    UPDATE Mensualidad SET Estado = 'Pagado' WHERE MensualidadId = v_CurrMensId;
                ELSE
                    UPDATE Mensualidad SET Estado = 'Incompleto' WHERE MensualidadId = v_CurrMensId;
                END IF;
            END IF;
        END IF;
    END LOOP;

    CLOSE cur_mensualidades;

    -- 8. Si sobró dinero recibido tras liquidar adeudos, abonarlo al monedero
    IF v_EfectivoDisponible > 0.00 THEN
        INSERT INTO Saldo_Movimiento (
            ClienteId, PagoId, MensualidadId, UsuarioId, Tipo_Movimiento, Monto, Concepto
        ) VALUES (
            v_ClienteId, p_PagoIdGenerado, NULL, p_UsuarioId, 'Abono', v_EfectivoDisponible,
            CONCAT('Excedente a favor generado en Pago #', p_PagoIdGenerado)
        );
    END IF;

    -- 9. Actualizar total de saldo a favor consumido en el registro del Pago
    UPDATE Pago 
    SET Saldo_Aplicado = v_TotalSaldoUsado 
    WHERE PagoId = p_PagoIdGenerado;

    COMMIT;

    SET p_CodigoResultado = 'EXITO';
    SET p_Mensaje = CONCAT(
        'Pago #', p_PagoIdGenerado, ' procesado. Aplicado a mensualidades: $', v_TotalAplicadoFacturas,
        IF(v_EfectivoDisponible > 0.00, CONCAT(' | Excedente abonado a saldo: $', v_EfectivoDisponible), '')
    );
END proc_label$$

-- ==========================================================
-- 9. PROCEDIMIENTO ALMACENADO DE CANCELACIÓN DE PAGO
-- ==========================================================

DROP PROCEDURE IF EXISTS sp_CancelarPago$$

CREATE PROCEDURE sp_CancelarPago(
    IN p_PagoId INT,
    IN p_UsuarioId INT,
    IN p_MotivoId INT,
    IN p_Observaciones TEXT,
    OUT p_CodigoResultado VARCHAR(30),
    OUT p_Mensaje VARCHAR(255)
)
proc_cancel: BEGIN
    DECLARE v_EstadoPago VARCHAR(20);
    DECLARE v_ClienteId INT;
    DECLARE v_SaldoCliente DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_ExcedenteGenerado DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_SaldoConsumido DECIMAL(10,2) DEFAULT 0.00;
    DECLARE v_MensId INT;
    DECLARE v_MontoMens DECIMAL(10,2);
    DECLARE v_DescMens DECIMAL(10,2);
    DECLARE v_MontoNeto DECIMAL(10,2);
    DECLARE v_PagadoRestante DECIMAL(10,2);
    DECLARE v_Done INT DEFAULT FALSE;

    DECLARE cur_detalles CURSOR FOR
        SELECT pd.MensualidadId, m.Monto, m.Descuento
        FROM Pago_Detalle pd
        INNER JOIN Mensualidad m ON pd.MensualidadId = m.MensualidadId
        WHERE pd.PagoId = p_PagoId
        FOR UPDATE;

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_Done = TRUE;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        SET p_CodigoResultado = 'ERROR_SQL';
        SET p_Mensaje = 'Error interno al cancelar el pago.';
    END;

    START TRANSACTION;

    -- 1. Bloquear el pago y verificar estado
    SELECT p.Estado_Pago, i.ClienteId
    INTO v_EstadoPago, v_ClienteId
    FROM Pago p
    INNER JOIN Instalacion i ON p.InstalacionId = i.InstalacionId
    WHERE p.PagoId = p_PagoId
    FOR UPDATE;

    IF v_EstadoPago IS NULL THEN
        ROLLBACK;
        SET p_CodigoResultado = 'PAGO_NO_EXISTE';
        SET p_Mensaje = 'El pago especificado no existe.';
        LEAVE proc_cancel;
    END IF;

    IF v_EstadoPago = 'Cancelado' THEN
        ROLLBACK;
        SET p_CodigoResultado = 'YA_CANCELADO';
        SET p_Mensaje = 'El pago ya se encontraba cancelado.';
        LEAVE proc_cancel;
    END IF;

    -- 2. Bloquear cliente y consultar movimientos originales del monedero antes de revertir
    SELECT Saldo_Actual INTO v_SaldoCliente
    FROM Cliente
    WHERE ClienteId = v_ClienteId
    FOR UPDATE;

    SELECT COALESCE(SUM(Monto), 0.00) INTO v_ExcedenteGenerado
    FROM Saldo_Movimiento
    WHERE PagoId = p_PagoId AND Tipo_Movimiento = 'Abono';

    SELECT COALESCE(SUM(Monto), 0.00) INTO v_SaldoConsumido
    FROM Saldo_Movimiento
    WHERE PagoId = p_PagoId AND Tipo_Movimiento = 'Cargo';

    IF v_ExcedenteGenerado > v_SaldoCliente THEN
        ROLLBACK;
        SET p_CodigoResultado = 'SALDO_YA_UTILIZADO';
        SET p_Mensaje = 'No se puede cancelar: el saldo a favor generado por este pago ya fue utilizado.';
        LEAVE proc_cancel;
    END IF;

    -- 3. Registrar cancelación y marcar pago como Cancelado
    INSERT INTO Cancelacion_Pago (PagoId, UsuarioId, MotivoId, Observaciones)
    VALUES (p_PagoId, p_UsuarioId, p_MotivoId, p_Observaciones);

    UPDATE Pago SET Estado_Pago = 'Cancelado' WHERE PagoId = p_PagoId;

    -- 4. Revertir movimientos de monedero asociados al pago
    IF v_ExcedenteGenerado > 0.00 THEN
        INSERT INTO Saldo_Movimiento (ClienteId, PagoId, UsuarioId, Tipo_Movimiento, Monto, Concepto)
        VALUES (v_ClienteId, p_PagoId, p_UsuarioId, 'Cargo', v_ExcedenteGenerado,
                CONCAT('Reversión de excedente por cancelación de Pago #', p_PagoId));
    END IF;

    IF v_SaldoConsumido > 0.00 THEN
        INSERT INTO Saldo_Movimiento (ClienteId, PagoId, UsuarioId, Tipo_Movimiento, Monto, Concepto)
        VALUES (v_ClienteId, p_PagoId, p_UsuarioId, 'Abono', v_SaldoConsumido,
                CONCAT('Devolución de saldo a favor por cancelación de Pago #', p_PagoId));
    END IF;

    -- 5. Recalcular el estado de las mensualidades afectadas respetando descuentos
    OPEN cur_detalles;

    det_loop: LOOP
        FETCH cur_detalles INTO v_MensId, v_MontoMens, v_DescMens;
        IF v_Done THEN
            LEAVE det_loop;
        END IF;

        SELECT COALESCE(SUM(pd.Monto_Abonado), 0.00)
        INTO v_PagadoRestante
        FROM Pago_Detalle pd
        INNER JOIN Pago p ON pd.PagoId = p.PagoId
        WHERE pd.MensualidadId = v_MensId
          AND p.Estado_Pago <> 'Cancelado';

        SET v_MontoNeto = v_MontoMens - v_DescMens;

        IF v_MontoNeto <= 0.00 THEN
            UPDATE Mensualidad SET Estado = 'Pagado' WHERE MensualidadId = v_MensId;
        ELSEIF v_PagadoRestante <= 0.00 THEN
            UPDATE Mensualidad SET Estado = 'Pendiente' WHERE MensualidadId = v_MensId;
        ELSEIF v_PagadoRestante < v_MontoNeto THEN
            UPDATE Mensualidad SET Estado = 'Incompleto' WHERE MensualidadId = v_MensId;
        ELSE
            UPDATE Mensualidad SET Estado = 'Pagado' WHERE MensualidadId = v_MensId;
        END IF;
    END LOOP;

    CLOSE cur_detalles;

    COMMIT;

    SET p_CodigoResultado = 'EXITO';
    SET p_Mensaje = CONCAT('Pago #', p_PagoId, ' cancelado y saldos recalculados correctamente.');
END proc_cancel$$

DELIMITER ;