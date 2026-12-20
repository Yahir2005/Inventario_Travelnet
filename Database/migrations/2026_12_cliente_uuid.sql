-- ============================================================================
-- MIGRACIÓN INCREMENTAL: IDEMPOTENCIA OFFLINE PARA CLIENTES (Uuid_local)
-- ============================================================================
-- Script seguro e idempotente para MariaDB.
-- Agrega la columna `Uuid_local` con índice único a `Cliente` para evitar
-- duplicados cuando se reintenta `SyncService.sincronizarTodo()` tras un corte.
-- ============================================================================

USE Travelnet;

ALTER TABLE Cliente
    ADD COLUMN IF NOT EXISTS Uuid_local VARCHAR(36) DEFAULT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS uq_cliente_uuid_local
    ON Cliente (Uuid_local);
