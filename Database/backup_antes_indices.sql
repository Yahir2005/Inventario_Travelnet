/*M!999999\- enable the sandbox mode */ 
-- MariaDB dump 10.19-11.8.6-MariaDB, for debian-linux-gnu (x86_64)
--
-- Host: localhost    Database: Travelnet
-- ------------------------------------------------------
-- Server version	11.8.6-MariaDB-5ubuntu0.1 from Ubuntu

/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;
/*!40103 SET @OLD_TIME_ZONE=@@TIME_ZONE */;
/*!40103 SET TIME_ZONE='+00:00' */;
/*!40014 SET @OLD_UNIQUE_CHECKS=@@UNIQUE_CHECKS, UNIQUE_CHECKS=0 */;
/*!40014 SET @OLD_FOREIGN_KEY_CHECKS=@@FOREIGN_KEY_CHECKS, FOREIGN_KEY_CHECKS=0 */;
/*!40101 SET @OLD_SQL_MODE=@@SQL_MODE, SQL_MODE='NO_AUTO_VALUE_ON_ZERO' */;
/*M!100616 SET @OLD_NOTE_VERBOSITY=@@NOTE_VERBOSITY, NOTE_VERBOSITY=0 */;

--
-- Table structure for table `Asignacion_Herramienta`
--

DROP TABLE IF EXISTS `Asignacion_Herramienta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Asignacion_Herramienta` (
  `AsignacionId` int(11) NOT NULL AUTO_INCREMENT,
  `HerramientaId` int(11) NOT NULL,
  `UsuarioId` int(11) NOT NULL,
  `Fecha_Asignacion` datetime NOT NULL DEFAULT current_timestamp(),
  `Fecha_Devolucion` datetime DEFAULT NULL,
  PRIMARY KEY (`AsignacionId`),
  KEY `fk_ah_herramienta` (`HerramientaId`),
  KEY `fk_ah_usuario` (`UsuarioId`),
  CONSTRAINT `fk_ah_herramienta` FOREIGN KEY (`HerramientaId`) REFERENCES `Herramienta` (`HerramientaId`),
  CONSTRAINT `fk_ah_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Asignacion_Herramienta`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Asignacion_Herramienta` WRITE;
/*!40000 ALTER TABLE `Asignacion_Herramienta` DISABLE KEYS */;
/*!40000 ALTER TABLE `Asignacion_Herramienta` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_asignacion_herramienta_bi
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
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_asignacion_herramienta_au
AFTER UPDATE ON Asignacion_Herramienta
FOR EACH ROW
BEGIN
    IF OLD.Fecha_Devolucion IS NULL AND NEW.Fecha_Devolucion IS NOT NULL THEN
        UPDATE Herramienta 
        SET EstadoId = (SELECT EstadoId FROM Estado_Herramienta WHERE Nombre = 'Disponible' LIMIT 1)
        WHERE HerramientaId = NEW.HerramientaId;
    END IF;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Bonificacion`
--

DROP TABLE IF EXISTS `Bonificacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Bonificacion` (
  `BonificacionId` int(11) NOT NULL AUTO_INCREMENT,
  `ClienteId` int(11) NOT NULL,
  `MensualidadId` int(11) DEFAULT NULL COMMENT 'NULL si la factura ya estaba pagada y abona directo al monedero',
  `InfraestructuraId` int(11) DEFAULT NULL COMMENT 'Opcional: para bonificaciones masivas por caída de Torre/OLT',
  `UsuarioId` int(11) NOT NULL,
  `Dias_Afectados` tinyint(3) unsigned DEFAULT NULL,
  `Monto` decimal(10,2) NOT NULL CHECK (`Monto` > 0.00),
  `Motivo` varchar(150) NOT NULL,
  `Fecha` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`BonificacionId`),
  KEY `fk_bonif_cliente` (`ClienteId`),
  KEY `fk_bonif_mens` (`MensualidadId`),
  KEY `fk_bonif_usuario` (`UsuarioId`),
  KEY `idx_bonif_infra_fecha` (`InfraestructuraId`,`Fecha`),
  CONSTRAINT `fk_bonif_cliente` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`ClienteId`),
  CONSTRAINT `fk_bonif_infra` FOREIGN KEY (`InfraestructuraId`) REFERENCES `Infraestructura` (`InfraestructuraId`),
  CONSTRAINT `fk_bonif_mens` FOREIGN KEY (`MensualidadId`) REFERENCES `Mensualidad` (`MensualidadId`),
  CONSTRAINT `fk_bonif_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Bonificacion`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Bonificacion` WRITE;
/*!40000 ALTER TABLE `Bonificacion` DISABLE KEYS */;
/*!40000 ALTER TABLE `Bonificacion` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_bonificacion_ai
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
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Cancelacion_Pago`
--

DROP TABLE IF EXISTS `Cancelacion_Pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Cancelacion_Pago` (
  `CancelacionId` int(11) NOT NULL AUTO_INCREMENT,
  `PagoId` int(11) NOT NULL,
  `UsuarioId` int(11) NOT NULL,
  `MotivoId` int(11) NOT NULL,
  `Observaciones` text DEFAULT NULL,
  `Fecha_Cancelacion` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`CancelacionId`),
  UNIQUE KEY `PagoId` (`PagoId`),
  KEY `fk_canc_usuario` (`UsuarioId`),
  KEY `fk_canc_motivo` (`MotivoId`),
  CONSTRAINT `fk_canc_motivo` FOREIGN KEY (`MotivoId`) REFERENCES `Motivo_Cancelacion` (`MotivoId`),
  CONSTRAINT `fk_canc_pago` FOREIGN KEY (`PagoId`) REFERENCES `Pago` (`PagoId`),
  CONSTRAINT `fk_canc_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Cancelacion_Pago`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Cancelacion_Pago` WRITE;
/*!40000 ALTER TABLE `Cancelacion_Pago` DISABLE KEYS */;
/*!40000 ALTER TABLE `Cancelacion_Pago` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Cliente`
--

DROP TABLE IF EXISTS `Cliente`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Cliente` (
  `ClienteId` int(11) NOT NULL AUTO_INCREMENT,
  `UsuarioId` int(11) DEFAULT NULL COMMENT 'Enlace opcional al portal web del cliente',
  `Nombre_Cliente` varchar(100) NOT NULL,
  `Telefono` varchar(20) DEFAULT NULL,
  `Calle` varchar(100) DEFAULT NULL,
  `Numero` varchar(20) DEFAULT NULL,
  `Colonia` varchar(100) DEFAULT NULL,
  `Codigo_Postal` varchar(10) DEFAULT NULL,
  `Saldo_Actual` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`Saldo_Actual` >= 0.00),
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  `TipoCliente` enum('Fisica','Moral') NOT NULL DEFAULT 'Fisica',
  PRIMARY KEY (`ClienteId`),
  UNIQUE KEY `UsuarioId` (`UsuarioId`),
  CONSTRAINT `fk_cliente_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Cliente`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Cliente` WRITE;
/*!40000 ALTER TABLE `Cliente` DISABLE KEYS */;
/*!40000 ALTER TABLE `Cliente` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `CorteCaja`
--

DROP TABLE IF EXISTS `CorteCaja`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `CorteCaja` (
  `CorteId` int(11) NOT NULL AUTO_INCREMENT,
  `UsuarioId` int(11) NOT NULL,
  `AutorizadorId` int(11) NOT NULL,
  `MontoTotal_Declarado` decimal(10,2) NOT NULL CHECK (`MontoTotal_Declarado` >= 0.00),
  `MontoTotal_Calculado` decimal(10,2) NOT NULL CHECK (`MontoTotal_Calculado` >= 0.00),
  `FechaCorte` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`CorteId`),
  KEY `fk_corte_usuario` (`UsuarioId`),
  KEY `fk_corte_autorizador` (`AutorizadorId`),
  CONSTRAINT `fk_corte_autorizador` FOREIGN KEY (`AutorizadorId`) REFERENCES `Usuario` (`UsuarioId`),
  CONSTRAINT `fk_corte_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `CorteCaja`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `CorteCaja` WRITE;
/*!40000 ALTER TABLE `CorteCaja` DISABLE KEYS */;
/*!40000 ALTER TABLE `CorteCaja` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Corte_Pago`
--

DROP TABLE IF EXISTS `Corte_Pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Corte_Pago` (
  `CorteId` int(11) NOT NULL,
  `PagoId` int(11) NOT NULL COMMENT 'Evita que un mismo pago entre en dos cortes de caja',
  PRIMARY KEY (`CorteId`,`PagoId`),
  UNIQUE KEY `PagoId` (`PagoId`),
  CONSTRAINT `fk_cp_corte` FOREIGN KEY (`CorteId`) REFERENCES `CorteCaja` (`CorteId`),
  CONSTRAINT `fk_cp_pago` FOREIGN KEY (`PagoId`) REFERENCES `Pago` (`PagoId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Corte_Pago`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Corte_Pago` WRITE;
/*!40000 ALTER TABLE `Corte_Pago` DISABLE KEYS */;
/*!40000 ALTER TABLE `Corte_Pago` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Desinstalacion`
--

DROP TABLE IF EXISTS `Desinstalacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Desinstalacion` (
  `DesinstalacionId` int(11) NOT NULL AUTO_INCREMENT,
  `InstalacionId` int(11) NOT NULL,
  `UsuarioId` int(11) NOT NULL,
  `Motivo` text NOT NULL,
  `Fecha_Desinstalacion` datetime NOT NULL DEFAULT current_timestamp(),
  `Uuid_local` varchar(36) DEFAULT NULL,
  `Sincronizado` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`DesinstalacionId`),
  UNIQUE KEY `InstalacionId` (`InstalacionId`),
  UNIQUE KEY `Uuid_local` (`Uuid_local`),
  KEY `fk_desinst_usuario` (`UsuarioId`),
  CONSTRAINT `fk_desinst_inst` FOREIGN KEY (`InstalacionId`) REFERENCES `Instalacion` (`InstalacionId`),
  CONSTRAINT `fk_desinst_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Desinstalacion`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Desinstalacion` WRITE;
/*!40000 ALTER TABLE `Desinstalacion` DISABLE KEYS */;
/*!40000 ALTER TABLE `Desinstalacion` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_desinstalacion_ai
AFTER INSERT ON Desinstalacion
FOR EACH ROW
BEGIN
    UPDATE Instalacion 
    SET Active = FALSE 
    WHERE InstalacionId = NEW.InstalacionId;
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Estado_Herramienta`
--

DROP TABLE IF EXISTS `Estado_Herramienta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Estado_Herramienta` (
  `EstadoId` int(11) NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(50) NOT NULL,
  PRIMARY KEY (`EstadoId`),
  UNIQUE KEY `Nombre` (`Nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Estado_Herramienta`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Estado_Herramienta` WRITE;
/*!40000 ALTER TABLE `Estado_Herramienta` DISABLE KEYS */;
INSERT INTO `Estado_Herramienta` VALUES
(4,'Asignado'),
(1,'Disponible'),
(2,'En reposicion'),
(3,'Perdido');
/*!40000 ALTER TABLE `Estado_Herramienta` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Herramienta`
--

DROP TABLE IF EXISTS `Herramienta`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Herramienta` (
  `HerramientaId` int(11) NOT NULL AUTO_INCREMENT,
  `Nombre_Herramienta` varchar(100) NOT NULL,
  `Descripcion` text DEFAULT NULL,
  `Codigo` varchar(50) DEFAULT NULL,
  `EstadoId` int(11) NOT NULL DEFAULT 1,
  `Fecha_Actualizacion` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`HerramientaId`),
  UNIQUE KEY `Codigo` (`Codigo`),
  KEY `fk_herr_estado` (`EstadoId`),
  CONSTRAINT `fk_herr_estado` FOREIGN KEY (`EstadoId`) REFERENCES `Estado_Herramienta` (`EstadoId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Herramienta`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Herramienta` WRITE;
/*!40000 ALTER TABLE `Herramienta` DISABLE KEYS */;
/*!40000 ALTER TABLE `Herramienta` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Imagen_Instalacion`
--

DROP TABLE IF EXISTS `Imagen_Instalacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Imagen_Instalacion` (
  `Imagen_InstalacionId` int(11) NOT NULL AUTO_INCREMENT,
  `InstalacionId` int(11) NOT NULL,
  `Ruta_Imagen` varchar(255) NOT NULL,
  `Uuid_local` varchar(36) DEFAULT NULL,
  `Sincronizado` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`Imagen_InstalacionId`),
  UNIQUE KEY `Uuid_local` (`Uuid_local`),
  KEY `fk_img_inst` (`InstalacionId`),
  CONSTRAINT `fk_img_inst` FOREIGN KEY (`InstalacionId`) REFERENCES `Instalacion` (`InstalacionId`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Imagen_Instalacion`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Imagen_Instalacion` WRITE;
/*!40000 ALTER TABLE `Imagen_Instalacion` DISABLE KEYS */;
/*!40000 ALTER TABLE `Imagen_Instalacion` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Infraestructura`
--

DROP TABLE IF EXISTS `Infraestructura`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Infraestructura` (
  `InfraestructuraId` int(11) NOT NULL AUTO_INCREMENT,
  `Tipo` varchar(30) NOT NULL COMMENT 'Ej: OLT, Torre, Caja NAP, Nodo',
  `Nombre` varchar(50) NOT NULL,
  `Ubicacion` text DEFAULT NULL,
  `Latitud` decimal(10,8) DEFAULT NULL,
  `Longitud` decimal(11,8) DEFAULT NULL,
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`InfraestructuraId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Infraestructura`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Infraestructura` WRITE;
/*!40000 ALTER TABLE `Infraestructura` DISABLE KEYS */;
/*!40000 ALTER TABLE `Infraestructura` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Instalacion`
--

DROP TABLE IF EXISTS `Instalacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Instalacion` (
  `InstalacionId` int(11) NOT NULL AUTO_INCREMENT,
  `UsuarioId` int(11) NOT NULL,
  `ClienteId` int(11) NOT NULL,
  `TarifaId` int(11) NOT NULL,
  `InfraestructuraId` int(11) NOT NULL,
  `LocalidadId` int(11) NOT NULL,
  `Latitud` decimal(10,8) DEFAULT NULL,
  `Longitud` decimal(11,8) DEFAULT NULL,
  `Url_Maps` varchar(255) DEFAULT NULL,
  `Nombre_Wifi` varchar(50) DEFAULT NULL,
  `Password_Wifi` varchar(255) DEFAULT NULL COMMENT 'Almacenar cifrado con AES-256 desde backend',
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  `Uuid_local` varchar(36) DEFAULT NULL,
  `Sincronizado` tinyint(1) NOT NULL DEFAULT 1,
  `Fecha_Instalacion` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`InstalacionId`),
  UNIQUE KEY `Uuid_local` (`Uuid_local`),
  KEY `fk_inst_tarifa` (`TarifaId`),
  KEY `fk_inst_localidad` (`LocalidadId`),
  KEY `fk_inst_usuario` (`UsuarioId`),
  KEY `fk_inst_infra` (`InfraestructuraId`),
  KEY `idx_inst_cliente_active` (`ClienteId`,`Active`),
  CONSTRAINT `fk_inst_cliente` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`ClienteId`),
  CONSTRAINT `fk_inst_infra` FOREIGN KEY (`InfraestructuraId`) REFERENCES `Infraestructura` (`InfraestructuraId`),
  CONSTRAINT `fk_inst_localidad` FOREIGN KEY (`LocalidadId`) REFERENCES `Localidad` (`LocalidadId`),
  CONSTRAINT `fk_inst_tarifa` FOREIGN KEY (`TarifaId`) REFERENCES `Plan_Tarifa` (`TarifaId`),
  CONSTRAINT `fk_inst_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Instalacion`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Instalacion` WRITE;
/*!40000 ALTER TABLE `Instalacion` DISABLE KEYS */;
/*!40000 ALTER TABLE `Instalacion` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_instalacion_bi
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
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Localidad`
--

DROP TABLE IF EXISTS `Localidad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Localidad` (
  `LocalidadId` int(11) NOT NULL AUTO_INCREMENT,
  `NombreLocalidad` varchar(60) NOT NULL,
  PRIMARY KEY (`LocalidadId`),
  UNIQUE KEY `NombreLocalidad` (`NombreLocalidad`)
) ENGINE=InnoDB AUTO_INCREMENT=31 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Localidad`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Localidad` WRITE;
/*!40000 ALTER TABLE `Localidad` DISABLE KEYS */;
INSERT INTO `Localidad` VALUES
(27,'Barrio San Lucas'),
(23,'Colonia Ignacio Zaragoza'),
(16,'Colonia Jose Huerta'),
(20,'Colonia San Pedro'),
(19,'El Común'),
(13,'Guadalupe Victoria'),
(14,'La Colonia Benito Juárez'),
(17,'La Columna'),
(25,'La Estación'),
(24,'Monte de Horno'),
(22,'Palmillas'),
(28,'Pazoltepec'),
(7,'Pericotepec'),
(30,'Quecholac'),
(21,'Rancho de Rojas'),
(10,'San Antonio Tlacuitlapan'),
(5,'San José Buenavista'),
(12,'San José Tlacuitlapan'),
(26,'San Jose Valsequillo'),
(8,'San Lucas el Viejo'),
(2,'San Marcos Tlacoyalco'),
(9,'San Martín Esperilla'),
(3,'Santa María la Alta'),
(4,'Santo Nombre'),
(18,'Tecalzingo'),
(29,'Tecamachalco'),
(15,'Tecoxtle'),
(6,'Tepazolco'),
(11,'Tepetlacolco'),
(1,'Tlacotepec de Benito Juárez');
/*!40000 ALTER TABLE `Localidad` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Material`
--

DROP TABLE IF EXISTS `Material`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Material` (
  `MaterialId` int(11) NOT NULL AUTO_INCREMENT,
  `Categoria` varchar(30) NOT NULL COMMENT 'Ej: Fibra, Antena, Red, Consumible',
  `Nombre_Material` varchar(100) NOT NULL,
  `Descripcion` text DEFAULT NULL,
  `Cantidad_Stock` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`Cantidad_Stock` >= 0.00),
  `UnidadId` int(11) NOT NULL,
  `Fecha_Actualizacion` timestamp NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`MaterialId`),
  KEY `fk_mat_unidad` (`UnidadId`),
  CONSTRAINT `fk_mat_unidad` FOREIGN KEY (`UnidadId`) REFERENCES `Unidad_Medida` (`UnidadId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Material`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Material` WRITE;
/*!40000 ALTER TABLE `Material` DISABLE KEYS */;
/*!40000 ALTER TABLE `Material` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Mensualidad`
--

DROP TABLE IF EXISTS `Mensualidad`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Mensualidad` (
  `MensualidadId` int(11) NOT NULL AUTO_INCREMENT,
  `InstalacionId` int(11) NOT NULL,
  `Mes` tinyint(3) unsigned NOT NULL CHECK (`Mes` between 1 and 12),
  `Anio` smallint(5) unsigned NOT NULL CHECK (`Anio` >= 2020),
  `Concepto` varchar(100) NOT NULL,
  `Monto` decimal(10,2) NOT NULL CHECK (`Monto` > 0.00),
  `Descuento` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`Descuento` >= 0.00),
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  `Estado` enum('Pendiente','Pagado','Vencido','Incompleto') NOT NULL DEFAULT 'Pendiente',
  PRIMARY KEY (`MensualidadId`),
  UNIQUE KEY `uq_mensualidad_periodo` (`InstalacionId`,`Anio`,`Mes`),
  KEY `idx_mens_estado_periodo` (`Estado`,`Anio`,`Mes`),
  CONSTRAINT `fk_mens_inst` FOREIGN KEY (`InstalacionId`) REFERENCES `Instalacion` (`InstalacionId`),
  CONSTRAINT `chk_mens_desc_valido` CHECK (`Descuento` <= `Monto`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Mensualidad`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Mensualidad` WRITE;
/*!40000 ALTER TABLE `Mensualidad` DISABLE KEYS */;
/*!40000 ALTER TABLE `Mensualidad` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Metodo_Pago`
--

DROP TABLE IF EXISTS `Metodo_Pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Metodo_Pago` (
  `MetodoPagoId` int(11) NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(50) NOT NULL,
  `Requiere_Cuenta` tinyint(1) NOT NULL DEFAULT 0,
  PRIMARY KEY (`MetodoPagoId`),
  UNIQUE KEY `Nombre` (`Nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Metodo_Pago`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Metodo_Pago` WRITE;
/*!40000 ALTER TABLE `Metodo_Pago` DISABLE KEYS */;
INSERT INTO `Metodo_Pago` VALUES
(1,'Efectivo',0),
(2,'Transferencia',1),
(3,'Cheque',1),
(4,'Trueque',0),
(5,'Paypal',1),
(6,'MercadoPago',1),
(7,'Pagaré',0);
/*!40000 ALTER TABLE `Metodo_Pago` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Modificaciones`
--

DROP TABLE IF EXISTS `Modificaciones`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Modificaciones` (
  `LogId` int(11) NOT NULL AUTO_INCREMENT,
  `UsuarioId` int(11) DEFAULT NULL,
  `Tabla_Afectada` varchar(50) NOT NULL,
  `Registro_Afectado` varchar(50) NOT NULL,
  `Accion` enum('Insercion','Modificacion','Eliminacion') NOT NULL,
  `Fecha_Hora` datetime NOT NULL DEFAULT current_timestamp(),
  `Valores_Anteriores` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`Valores_Anteriores`)),
  `Valores_Nuevos` longtext CHARACTER SET utf8mb4 COLLATE utf8mb4_bin DEFAULT NULL CHECK (json_valid(`Valores_Nuevos`)),
  PRIMARY KEY (`LogId`),
  KEY `fk_mod_usuario` (`UsuarioId`),
  KEY `idx_mod_tabla_fecha` (`Tabla_Afectada`,`Fecha_Hora`),
  CONSTRAINT `fk_mod_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Modificaciones`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Modificaciones` WRITE;
/*!40000 ALTER TABLE `Modificaciones` DISABLE KEYS */;
/*!40000 ALTER TABLE `Modificaciones` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Motivo_Cancelacion`
--

DROP TABLE IF EXISTS `Motivo_Cancelacion`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Motivo_Cancelacion` (
  `MotivoId` int(11) NOT NULL AUTO_INCREMENT,
  `Descripcion` varchar(100) NOT NULL,
  PRIMARY KEY (`MotivoId`),
  UNIQUE KEY `Descripcion` (`Descripcion`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Motivo_Cancelacion`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Motivo_Cancelacion` WRITE;
/*!40000 ALTER TABLE `Motivo_Cancelacion` DISABLE KEYS */;
INSERT INTO `Motivo_Cancelacion` VALUES
(1,'Error de captura'),
(5,'Otro'),
(3,'Pago duplicado'),
(2,'Solicitud del cliente'),
(4,'Transferencia o cheque rechazado');
/*!40000 ALTER TABLE `Motivo_Cancelacion` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Movimiento_Material`
--

DROP TABLE IF EXISTS `Movimiento_Material`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Movimiento_Material` (
  `MovimientoId` int(11) NOT NULL AUTO_INCREMENT,
  `MaterialId` int(11) NOT NULL,
  `UsuarioId` int(11) NOT NULL,
  `Tipo_Movimiento` enum('Entrada','Salida','Merma') NOT NULL,
  `Cantidad` decimal(10,2) NOT NULL CHECK (`Cantidad` > 0.00),
  `Fecha_Movimiento` datetime NOT NULL DEFAULT current_timestamp(),
  `Notas` text DEFAULT NULL,
  PRIMARY KEY (`MovimientoId`),
  KEY `fk_mm_material` (`MaterialId`),
  KEY `fk_mm_usuario` (`UsuarioId`),
  CONSTRAINT `fk_mm_material` FOREIGN KEY (`MaterialId`) REFERENCES `Material` (`MaterialId`),
  CONSTRAINT `fk_mm_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Movimiento_Material`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Movimiento_Material` WRITE;
/*!40000 ALTER TABLE `Movimiento_Material` DISABLE KEYS */;
/*!40000 ALTER TABLE `Movimiento_Material` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_movimiento_material_bi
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
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Pago`
--

DROP TABLE IF EXISTS `Pago`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pago` (
  `PagoId` int(11) NOT NULL AUTO_INCREMENT,
  `InstalacionId` int(11) NOT NULL,
  `UsuarioId` int(11) NOT NULL,
  `MetodoPagoId` int(11) NOT NULL,
  `Monto_Recibido` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`Monto_Recibido` >= 0.00),
  `Saldo_Aplicado` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`Saldo_Aplicado` >= 0.00),
  `Descuento` decimal(10,2) NOT NULL DEFAULT 0.00 CHECK (`Descuento` >= 0.00),
  `Fecha_Pago` datetime NOT NULL DEFAULT current_timestamp(),
  `Numero_Cuenta` varchar(50) DEFAULT NULL,
  `Referencia_Externa` varchar(100) DEFAULT NULL,
  `Direccion_IP` varchar(45) DEFAULT NULL,
  `Estado_Pago` enum('Completado','Pendiente','Cancelado') NOT NULL DEFAULT 'Completado',
  `Uuid_local` varchar(36) DEFAULT NULL,
  `Sincronizado` tinyint(1) NOT NULL DEFAULT 1,
  `Ultima_Modificacion` datetime NOT NULL DEFAULT current_timestamp() ON UPDATE current_timestamp(),
  PRIMARY KEY (`PagoId`),
  UNIQUE KEY `Uuid_local` (`Uuid_local`),
  KEY `fk_pago_inst` (`InstalacionId`),
  KEY `fk_pago_metodo` (`MetodoPagoId`),
  KEY `idx_pago_cajero_fecha` (`UsuarioId`,`Fecha_Pago`),
  KEY `idx_pago_estado` (`Estado_Pago`),
  CONSTRAINT `fk_pago_inst` FOREIGN KEY (`InstalacionId`) REFERENCES `Instalacion` (`InstalacionId`),
  CONSTRAINT `fk_pago_metodo` FOREIGN KEY (`MetodoPagoId`) REFERENCES `Metodo_Pago` (`MetodoPagoId`),
  CONSTRAINT `fk_pago_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Pago`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Pago` WRITE;
/*!40000 ALTER TABLE `Pago` DISABLE KEYS */;
/*!40000 ALTER TABLE `Pago` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Pago_Detalle`
--

DROP TABLE IF EXISTS `Pago_Detalle`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Pago_Detalle` (
  `DetalleId` int(11) NOT NULL AUTO_INCREMENT,
  `PagoId` int(11) NOT NULL,
  `MensualidadId` int(11) NOT NULL,
  `Monto_Abonado` decimal(10,2) NOT NULL CHECK (`Monto_Abonado` > 0.00),
  PRIMARY KEY (`DetalleId`),
  UNIQUE KEY `uq_pago_mensualidad` (`PagoId`,`MensualidadId`),
  KEY `fk_pd_mens` (`MensualidadId`),
  CONSTRAINT `fk_pd_mens` FOREIGN KEY (`MensualidadId`) REFERENCES `Mensualidad` (`MensualidadId`),
  CONSTRAINT `fk_pd_pago` FOREIGN KEY (`PagoId`) REFERENCES `Pago` (`PagoId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Pago_Detalle`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Pago_Detalle` WRITE;
/*!40000 ALTER TABLE `Pago_Detalle` DISABLE KEYS */;
/*!40000 ALTER TABLE `Pago_Detalle` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Plan`
--

DROP TABLE IF EXISTS `Plan`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Plan` (
  `PlanId` int(11) NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(50) NOT NULL,
  `Velocidad_Mbps` int(11) NOT NULL CHECK (`Velocidad_Mbps` > 0),
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`PlanId`),
  UNIQUE KEY `Nombre` (`Nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Plan`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Plan` WRITE;
/*!40000 ALTER TABLE `Plan` DISABLE KEYS */;
INSERT INTO `Plan` VALUES
(1,'20 MEGAS',20,1),
(2,'40 MEGAS',40,1),
(3,'60 MEGAS',60,1),
(4,'80 MEGAS',80,1),
(5,'100 MEGAS',100,1);
/*!40000 ALTER TABLE `Plan` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Plan_Tarifa`
--

DROP TABLE IF EXISTS `Plan_Tarifa`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Plan_Tarifa` (
  `TarifaId` int(11) NOT NULL AUTO_INCREMENT,
  `PlanId` int(11) NOT NULL,
  `Nombre_Modalidad` varchar(30) NOT NULL DEFAULT 'Mensual',
  `Duracion_Meses` tinyint(3) unsigned NOT NULL DEFAULT 1 CHECK (`Duracion_Meses` >= 1),
  `Precio` decimal(10,2) NOT NULL CHECK (`Precio` > 0.00),
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`TarifaId`),
  UNIQUE KEY `uq_plan_duracion` (`PlanId`,`Duracion_Meses`),
  CONSTRAINT `fk_tarifa_plan` FOREIGN KEY (`PlanId`) REFERENCES `Plan` (`PlanId`)
) ENGINE=InnoDB AUTO_INCREMENT=11 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Plan_Tarifa`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Plan_Tarifa` WRITE;
/*!40000 ALTER TABLE `Plan_Tarifa` DISABLE KEYS */;
INSERT INTO `Plan_Tarifa` VALUES
(1,1,'Mensual',1,300.00,1),
(2,1,'Anual',12,3000.00,1),
(3,2,'Mensual',1,500.00,1),
(4,2,'Anual',12,5000.00,1),
(5,3,'Mensual',1,700.00,1),
(6,3,'Anual',12,7000.00,1),
(7,4,'Mensual',1,900.00,1),
(8,4,'Anual',12,9000.00,1),
(9,5,'Mensual',1,1200.00,1),
(10,5,'Anual',12,12000.00,1);
/*!40000 ALTER TABLE `Plan_Tarifa` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_audit_plan_tarifa_au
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
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Reporte`
--

DROP TABLE IF EXISTS `Reporte`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Reporte` (
  `ReporteId` int(11) NOT NULL AUTO_INCREMENT,
  `InstalacionId` int(11) NOT NULL,
  `UsuarioId` int(11) NOT NULL,
  `Fecha_Levantamiento` date NOT NULL,
  `Tipo_Servicio` enum('Mantenimiento','Migracion','Soporte') NOT NULL,
  `Detalles` text DEFAULT NULL,
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`ReporteId`),
  KEY `fk_rep_inst` (`InstalacionId`),
  KEY `fk_rep_usuario` (`UsuarioId`),
  KEY `idx_rep_active_fecha` (`Active`,`Fecha_Levantamiento`),
  CONSTRAINT `fk_rep_inst` FOREIGN KEY (`InstalacionId`) REFERENCES `Instalacion` (`InstalacionId`),
  CONSTRAINT `fk_rep_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Reporte`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Reporte` WRITE;
/*!40000 ALTER TABLE `Reporte` DISABLE KEYS */;
/*!40000 ALTER TABLE `Reporte` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Rol`
--

DROP TABLE IF EXISTS `Rol`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Rol` (
  `RolId` int(11) NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(50) NOT NULL,
  PRIMARY KEY (`RolId`),
  UNIQUE KEY `Nombre` (`Nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Rol`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Rol` WRITE;
/*!40000 ALTER TABLE `Rol` DISABLE KEYS */;
INSERT INTO `Rol` VALUES
(1,'Administrador'),
(4,'Cliente'),
(2,'Instalador'),
(3,'Mostrador');
/*!40000 ALTER TABLE `Rol` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Saldo_Movimiento`
--

DROP TABLE IF EXISTS `Saldo_Movimiento`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Saldo_Movimiento` (
  `MovimientoSaldoId` int(11) NOT NULL AUTO_INCREMENT,
  `ClienteId` int(11) NOT NULL,
  `PagoId` int(11) DEFAULT NULL,
  `MensualidadId` int(11) DEFAULT NULL,
  `UsuarioId` int(11) NOT NULL,
  `Tipo_Movimiento` enum('Abono','Cargo') NOT NULL,
  `Monto` decimal(10,2) NOT NULL CHECK (`Monto` > 0.00),
  `Concepto` varchar(150) NOT NULL,
  `Fecha` datetime NOT NULL DEFAULT current_timestamp(),
  PRIMARY KEY (`MovimientoSaldoId`),
  KEY `fk_sm_mens` (`MensualidadId`),
  KEY `fk_sm_usuario` (`UsuarioId`),
  KEY `idx_sm_pago_tipo` (`PagoId`,`Tipo_Movimiento`),
  KEY `idx_sm_cliente_fecha` (`ClienteId`,`Fecha`),
  CONSTRAINT `fk_sm_cliente` FOREIGN KEY (`ClienteId`) REFERENCES `Cliente` (`ClienteId`),
  CONSTRAINT `fk_sm_mens` FOREIGN KEY (`MensualidadId`) REFERENCES `Mensualidad` (`MensualidadId`),
  CONSTRAINT `fk_sm_pago` FOREIGN KEY (`PagoId`) REFERENCES `Pago` (`PagoId`),
  CONSTRAINT `fk_sm_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Saldo_Movimiento`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Saldo_Movimiento` WRITE;
/*!40000 ALTER TABLE `Saldo_Movimiento` DISABLE KEYS */;
/*!40000 ALTER TABLE `Saldo_Movimiento` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!50003 SET @saved_cs_client      = @@character_set_client */ ;
/*!50003 SET @saved_cs_results     = @@character_set_results */ ;
/*!50003 SET @saved_col_connection = @@collation_connection */ ;
/*!50003 SET character_set_client  = utf8mb4 */ ;
/*!50003 SET character_set_results = utf8mb4 */ ;
/*!50003 SET collation_connection  = utf8mb4_unicode_ci */ ;
/*!50003 SET @saved_sql_mode       = @@sql_mode */ ;
/*!50003 SET sql_mode              = 'STRICT_TRANS_TABLES,ERROR_FOR_DIVISION_BY_ZERO,NO_AUTO_CREATE_USER,NO_ENGINE_SUBSTITUTION' */ ;
DELIMITER ;;
/*!50003 CREATE*/ /*!50017 DEFINER=`Admin`@`%`*/ /*!50003 TRIGGER trg_actualizar_saldo_cliente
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
END */;;
DELIMITER ;
/*!50003 SET sql_mode              = @saved_sql_mode */ ;
/*!50003 SET character_set_client  = @saved_cs_client */ ;
/*!50003 SET character_set_results = @saved_cs_results */ ;
/*!50003 SET collation_connection  = @saved_col_connection */ ;

--
-- Table structure for table `Servicio`
--

DROP TABLE IF EXISTS `Servicio`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Servicio` (
  `ServicioId` int(11) NOT NULL AUTO_INCREMENT,
  `UsuarioId` int(11) NOT NULL,
  `ReporteId` int(11) NOT NULL,
  `Observaciones` text DEFAULT NULL,
  `Estado` enum('Realizado','Pospuesto') NOT NULL,
  `Pago` decimal(10,2) DEFAULT NULL CHECK (`Pago` is null or `Pago` >= 0.00),
  `Fecha_Finalizado` datetime NOT NULL DEFAULT current_timestamp(),
  `Uuid_local` varchar(36) DEFAULT NULL,
  `Sincronizado` tinyint(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (`ServicioId`),
  UNIQUE KEY `Uuid_local` (`Uuid_local`),
  KEY `fk_serv_usuario` (`UsuarioId`),
  KEY `fk_serv_reporte` (`ReporteId`),
  CONSTRAINT `fk_serv_reporte` FOREIGN KEY (`ReporteId`) REFERENCES `Reporte` (`ReporteId`),
  CONSTRAINT `fk_serv_usuario` FOREIGN KEY (`UsuarioId`) REFERENCES `Usuario` (`UsuarioId`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Servicio`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Servicio` WRITE;
/*!40000 ALTER TABLE `Servicio` DISABLE KEYS */;
/*!40000 ALTER TABLE `Servicio` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Unidad_Medida`
--

DROP TABLE IF EXISTS `Unidad_Medida`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Unidad_Medida` (
  `UnidadId` int(11) NOT NULL AUTO_INCREMENT,
  `Nombre` varchar(50) NOT NULL,
  `Abreviatura` varchar(10) NOT NULL,
  PRIMARY KEY (`UnidadId`),
  UNIQUE KEY `Nombre` (`Nombre`)
) ENGINE=InnoDB AUTO_INCREMENT=5 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Unidad_Medida`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Unidad_Medida` WRITE;
/*!40000 ALTER TABLE `Unidad_Medida` DISABLE KEYS */;
INSERT INTO `Unidad_Medida` VALUES
(1,'Metros','m'),
(2,'Piezas','pz'),
(3,'Kilogramos','kg'),
(4,'Litros','L');
/*!40000 ALTER TABLE `Unidad_Medida` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;

--
-- Table structure for table `Usuario`
--

DROP TABLE IF EXISTS `Usuario`;
/*!40101 SET @saved_cs_client     = @@character_set_client */;
/*!40101 SET character_set_client = utf8mb4 */;
CREATE TABLE `Usuario` (
  `UsuarioId` int(11) NOT NULL AUTO_INCREMENT,
  `RolId` int(11) NOT NULL,
  `Nombre` varchar(100) NOT NULL,
  `Usuario` varchar(50) NOT NULL,
  `Password` varchar(255) NOT NULL COMMENT 'Hash Argon2id o Bcrypt',
  `Email` varchar(100) DEFAULT NULL,
  `Telefono` varchar(20) DEFAULT NULL,
  `Active` tinyint(1) NOT NULL DEFAULT 1,
  `Accesos_Count` int(11) NOT NULL DEFAULT 0,
  `Ultimo_Acceso` datetime DEFAULT NULL,
  PRIMARY KEY (`UsuarioId`),
  UNIQUE KEY `Usuario` (`Usuario`),
  UNIQUE KEY `Email` (`Email`),
  KEY `fk_usuario_rol` (`RolId`),
  CONSTRAINT `fk_usuario_rol` FOREIGN KEY (`RolId`) REFERENCES `Rol` (`RolId`)
) ENGINE=InnoDB AUTO_INCREMENT=7 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
/*!40101 SET character_set_client = @saved_cs_client */;

--
-- Dumping data for table `Usuario`
--

SET @OLD_AUTOCOMMIT=@@AUTOCOMMIT, @@AUTOCOMMIT=0;
LOCK TABLES `Usuario` WRITE;
/*!40000 ALTER TABLE `Usuario` DISABLE KEYS */;
INSERT INTO `Usuario` VALUES
(6,1,'Admin','Administrador','$2b$10$uOZk12qgzxkHThXJFw.3WO3kkaRrmVQ6WsP/4ZLAA//eC8BIO4hdC',NULL,NULL,1,5,'2026-12-20 00:33:17');
/*!40000 ALTER TABLE `Usuario` ENABLE KEYS */;
UNLOCK TABLES;
COMMIT;
SET AUTOCOMMIT=@OLD_AUTOCOMMIT;
/*!40103 SET TIME_ZONE=@OLD_TIME_ZONE */;

/*!40101 SET SQL_MODE=@OLD_SQL_MODE */;
/*!40014 SET FOREIGN_KEY_CHECKS=@OLD_FOREIGN_KEY_CHECKS */;
/*!40014 SET UNIQUE_CHECKS=@OLD_UNIQUE_CHECKS */;
/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;
/*M!100616 SET NOTE_VERBOSITY=@OLD_NOTE_VERBOSITY */;

-- Dump completed on 2026-12-20  1:01:24
