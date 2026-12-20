USE Travelnet;

-- ==========================================================
-- DATOS DE PRUEBA ADAPTADOS AL ESQUEMA Travelnet.sql
-- ==========================================================

-- =========================
-- USUARIOS
-- =========================
-- RolId: 1 = Administrador, 2 = Instalador, 3 = Mostrador, 4 = Cliente
INSERT INTO Usuario (RolId, Nombre, Usuario, Password, Email, Telefono, Active) VALUES
(1, 'Daniel Olivera', 'admin', '$2b$10$w9f4u65e7Kz3QyGZc4JvTu6Bv7h1C6iN5v7k3g1v4a7o3p2k1l9m', 'luis@travelnet.com', '2221000001', TRUE),
(2, 'Ana Martinez', 'amartinez', '$2b$10$w9f4u65e7Kz3QyGZc4JvTu6Bv7h1C6iN5v7k3g1v4a7o3p2k1l9m', 'ana@travelnet.com', '2221000002', TRUE),
(2, 'Carlos Perez', 'cperez', '$2b$10$w9f4u65e7Kz3QyGZc4JvTu6Bv7h1C6iN5v7k3g1v4a7o3p2k1l9m', 'carlos@travelnet.com', '2221000003', TRUE),
(3, 'Mariana Lopez', 'mlopez', '$2b$10$w9f4u65e7Kz3QyGZc4JvTu6Bv7h1C6iN5v7k3g1v4a7o3p2k1l9m', 'mariana@travelnet.com', '2221000004', TRUE),
(2, 'Jorge Ramirez', 'jramirez', '$2b$10$w9f4u65e7Kz3QyGZc4JvTu6Bv7h1C6iN5v7k3g1v4a7o3p2k1l9m', 'jorge@travelnet.com', '2221000005', TRUE);

-- =========================
-- INFRAESTRUCTURA (OLTs y Torres)
-- =========================
INSERT INTO Infraestructura (Tipo, Nombre, Ubicacion, Latitud, Longitud, Active) VALUES
('OLT', 'OLT Centro', 'Centro, Puebla', 18.85000000, -97.72000000, TRUE),
('OLT', 'OLT Norte', 'Zona Norte, Puebla', 18.86000000, -97.71000000, TRUE),
('OLT', 'OLT Sur', 'Zona Sur, Puebla', 18.84000000, -97.73000000, TRUE),
('Torre', 'Torre San Marcos', 'San Marcos Tlacoyalco', 18.85200000, -97.72250000, TRUE),
('Torre', 'Torre Tecamachalco', 'Tecamachalco', 18.87000000, -97.70000000, TRUE),
('Torre', 'Torre Quecholac', 'Quecholac', 18.88000000, -97.69000000, TRUE);

-- =========================
-- CLIENTES
-- =========================
INSERT INTO Cliente (UsuarioId, Nombre_Cliente, Telefono, Calle, Numero, Colonia, Codigo_Postal, Saldo_Actual, Active, TipoCliente) VALUES
(NULL, 'Juan Gomez', '2223000001', 'Calle Hidalgo', '12', 'Centro', '75600', 0.00, TRUE, 'Fisica'),
(NULL, 'Maria Torres', '2223000002', 'Av. Reforma', '45', 'Centro', '75600', 0.00, TRUE, 'Fisica'),
(NULL, 'Constructora Delta SA', '2223000003', 'Parque Industrial', '5', 'Industrial', '75610', 0.00, TRUE, 'Moral'),
(NULL, 'Pedro Morales', '2223000004', 'Calle Juarez', '89', 'San Marcos', '75620', 0.00, TRUE, 'Fisica'),
(NULL, 'Escuela Benito Juarez', '2223000005', 'Centro Escolar', 'S/N', 'Centro', '75600', 0.00, TRUE, 'Moral');

-- =========================
-- INSTALACIONES
-- =========================
-- TarifaId: 1=20M Mensual, 3=40M Mensual, 5=60M Mensual, 7=80M Mensual, 9=100M Mensual
-- InfraestructuraId: 1..3=OLT, 4..6=Torre
-- LocalidadId: 2=San Marcos, 29=Tecamachalco, 30=Quecholac
INSERT INTO Instalacion
(UsuarioId, ClienteId, TarifaId, InfraestructuraId, LocalidadId, Latitud, Longitud, Url_Maps, Nombre_Wifi, Password_Wifi, Active, Uuid_local)
VALUES
(2, 1, 3, 1, 2, 18.85010000, -97.72010000, 'https://maps.google.com?q=18.8501,-97.7201', 'CasaJuan', 'wifi12345', TRUE, '11111111-1111-1111-1111-111111111111'),
(3, 2, 5, 4, 2, 18.85200000, -97.72250000, 'https://maps.google.com?q=18.8520,-97.7225', 'MariaNet', 'maria2026', TRUE, '22222222-2222-2222-2222-222222222222'),
(2, 3, 9, 2, 29, 18.86000000, -97.71000000, 'https://maps.google.com?q=18.8600,-97.7100', 'DeltaCorp', 'deltawifi', TRUE, '33333333-3333-3333-3333-333333333333'),
(5, 4, 1, 5, 29, 18.87000000, -97.70000000, 'https://maps.google.com?q=18.8700,-97.7000', 'PedroHome', 'pedrowifi', TRUE, '44444444-4444-4444-4444-444444444444'),
(3, 5, 7, 3, 30, 18.88000000, -97.69000000, 'https://maps.google.com?q=18.8800,-97.6900', 'EscuelaBJ', 'escuela2026', TRUE, '55555555-5555-5555-5555-555555555555');

-- =========================
-- IMAGENES DE INSTALACION
-- =========================
INSERT INTO Imagen_Instalacion (InstalacionId, Ruta_Imagen, Uuid_local) VALUES
(1, '/imagenes/inst1_1.jpg', 'aaaa1111-1111-1111-1111-111111111111'),
(1, '/imagenes/inst1_2.jpg', 'aaaa2222-2222-2222-2222-222222222222'),
(2, '/imagenes/inst2_1.jpg', 'bbbb1111-1111-1111-1111-111111111111'),
(3, '/imagenes/inst3_1.jpg', 'cccc1111-1111-1111-1111-111111111111'),
(5, '/imagenes/inst5_1.jpg', 'dddd1111-1111-1111-1111-111111111111');

-- =========================
-- REPORTES
-- =========================
INSERT INTO Reporte
(InstalacionId, UsuarioId, Fecha_Levantamiento, Tipo_Servicio, Detalles, Active)
VALUES
(1, 2, '2026-07-10', 'Mantenimiento', 'Cambio de conector y limpieza de caja', TRUE),
(2, 3, '2026-07-12', 'Migracion', 'Migracion a nueva torre', TRUE),
(4, 5, '2026-07-15', 'Soporte', 'Reorientacion de antena', TRUE);

-- =========================
-- SERVICIOS (Tabla Servicio)
-- =========================
INSERT INTO Servicio
(UsuarioId, ReporteId, Observaciones, Estado, Pago, Uuid_local)
VALUES
(2, 1, 'Servicio realizado sin inconvenientes', 'Realizado', 350.00, 'srv-1111-1111-1111-1111-111111111111'),
(3, 2, 'Cliente solicito cambio de equipo', 'Realizado', 500.00, 'srv-2222-2222-2222-2222-222222222222'),
(5, 3, 'Pendiente por lluvia', 'Pospuesto', NULL, 'srv-3333-3333-3333-3333-333333333333');

-- =========================
-- MENSUALIDADES Y PAGOS
-- =========================
INSERT INTO Mensualidad (InstalacionId, Mes, Anio, Concepto, Monto, Descuento, Active, Estado) VALUES
(1, 7, 2026, 'Mensualidad Julio 2026', 500.00, 0.00, TRUE, 'Pagado'),
(2, 7, 2026, 'Mensualidad Julio 2026', 700.00, 0.00, TRUE, 'Pagado'),
(3, 7, 2026, 'Mensualidad Julio 2026', 1100.00, 0.00, TRUE, 'Pendiente'),
(4, 7, 2026, 'Mensualidad Julio 2026', 300.00, 0.00, TRUE, 'Incompleto'),
(5, 7, 2026, 'Mensualidad Julio 2026', 900.00, 0.00, TRUE, 'Pagado');

-- MetodoPagoId: 1 = Efectivo, 2 = Transferencia
INSERT INTO Pago
(InstalacionId, UsuarioId, MetodoPagoId, Monto_Recibido, Saldo_Aplicado, Descuento, Fecha_Pago, Numero_Cuenta, Referencia_Externa, Estado_Pago, Uuid_local)
VALUES
(1, 4, 1, 500.00, 0.00, 0.00, '2026-07-01 10:30:00', NULL, NULL, 'Completado', 'pay-1111-1111-1111-1111-111111111111'),
(2, 4, 2, 700.00, 0.00, 0.00, '2026-07-05 12:10:00', '1234567890', 'REF-001', 'Completado', 'pay-2222-2222-2222-2222-222222222222'),
(4, 4, 1, 150.00, 0.00, 0.00, '2026-07-15 16:40:00', NULL, NULL, 'Completado', 'pay-4444-4444-4444-4444-444444444444'),
(5, 4, 2, 900.00, 0.00, 0.00, '2026-07-20 11:00:00', '0987654321', 'REF-002', 'Completado', 'pay-5555-5555-5555-5555-555555555555');

INSERT INTO Pago_Detalle (PagoId, MensualidadId, Monto_Abonado) VALUES
(1, 1, 500.00),
(2, 2, 700.00),
(3, 4, 150.00),
(4, 5, 900.00);

-- =========================
-- DESINSTALACIONES
-- =========================
-- Al insertar, el trigger trg_desinstalacion_ai desactiva la instalación 4 automáticamente
INSERT INTO Desinstalacion
(InstalacionId, UsuarioId, Motivo, Fecha_Desinstalacion, Uuid_local)
VALUES
(4, 5, 'Cambio de proveedor', '2026-07-25 14:00:00', 'des-1111-1111-1111-1111-111111111111');

-- =========================
-- MODIFICACIONES
-- =========================
INSERT INTO Modificaciones
(UsuarioId, Tabla_Afectada, Registro_Afectado, Accion, Fecha_Hora, Valores_Anteriores, Valores_Nuevos)
VALUES
(2, 'Instalacion', '2', 'Modificacion', CURRENT_TIMESTAMP,
 JSON_OBJECT('Nombre_Wifi','MariaNet'),
 JSON_OBJECT('Nombre_Wifi','MariaNet_5G')),
(1, 'Pago', '1', 'Modificacion', CURRENT_TIMESTAMP,
 JSON_OBJECT('Estado_Pago','Pendiente'),
 JSON_OBJECT('Estado_Pago','Completado'));

-- =========================
-- HERRAMIENTAS
-- =========================
-- EstadoId: 1 = Disponible, 2 = En reposicion, 3 = Perdido, 4 = Asignado
INSERT INTO Herramienta
(Nombre_Herramienta, Descripcion, Codigo, EstadoId)
VALUES
('Fusionadora', 'Fusionadora de fibra optica', 'H001', 1),
('Escalera', 'Escalera telescopica 6m', 'H002', 1),
('Taladro', 'Taladro percutor industrial', 'H003', 2),
('Medidor OTDR', 'Equipo de medicion OTDR', 'H004', 1),
('Pinza Ponchadora', 'Pinza para conectores RJ45', 'H005', 3);

-- =========================
-- MATERIALES
-- =========================
-- UnidadId: 1 = Metros, 2 = Piezas, 3 = Kilogramos, 4 = Litros
INSERT INTO Material
(Categoria, Nombre_Material, Descripcion, Cantidad_Stock, UnidadId)
VALUES
('Fibra', 'Cable de fibra monomodo', 'Bobina exterior drop', 1200.00, 1),
('Fibra', 'Conectores SC/APC', 'Conectores mecánicos verdes', 250.00, 2),
('Red', 'Cable UTP exterior', 'Categoría 6 con gel anti-humedad', 800.00, 1),
('Antena', 'Antena CPE 5 GHz', 'Antena cliente inalámbrica', 40.00, 2),
('Consumible', 'Cinchos de nylon', 'Bolsa de cinchos negros', 1000.00, 2);
