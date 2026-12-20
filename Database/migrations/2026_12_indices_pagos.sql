-- ============================================================================
-- MIGRACIÓN INCREMENTAL: ÍNDICES DE OPTIMIZACIÓN PARA PAGOS Y MENSUALIDADES
-- ============================================================================
-- Script seguro e idempotente para MariaDB (no modifica datos ni destruye tablas).
-- Acelera:
--   1. Pago.findAllDetallado (subconsulta último pago y último mes pagado)
--   2. Pago.findPendientesCorte (filtro por rango de Fecha_Pago + Estado_Pago)
--   3. sp_ProcesarPago (cursor de mensualidades pendientes por instalación)
-- ============================================================================

USE Travelnet;

CREATE INDEX IF NOT EXISTS idx_pago_inst_estado_id
    ON Pago (InstalacionId, Estado_Pago, PagoId);

CREATE INDEX IF NOT EXISTS idx_pago_fecha_estado
    ON Pago (Fecha_Pago, Estado_Pago);

CREATE INDEX IF NOT EXISTS idx_mens_inst_estado_active_periodo
    ON Mensualidad (InstalacionId, Estado, Active, Anio, Mes);

CREATE INDEX IF NOT EXISTS idx_inst_active
    ON Instalacion (Active, InstalacionId);
