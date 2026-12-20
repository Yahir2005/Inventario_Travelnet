<?php
// =========================================================================
// SCRIPT DE MIGRACIÓN DE DATOS: importar_datos.php
// Base de datos destino: Travelnet (Travelnet.sql)
// Archivo fuente: CLIENTES 31 DE OCTUBRE 2026.xlsx.csv
// =========================================================================

// Mostrar errores detallados en el navegador en lugar de una pantalla en blanco HTTP 500
ini_set('display_errors', '1');
ini_set('display_startup_errors', '1');
error_reporting(E_ALL);

// Evitar límite de tiempo de ejecución y memoria al procesar los 1,416 clientes y sus pagos
set_time_limit(0);
ini_set('memory_limit', '512M');

// 1. Configuración de Conexión a MariaDB / MySQL local
$host = '127.0.0.1';
$db   = 'Travelnet';
$user = 'Admin';
$pass = '0110';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\Throwable $e) {
    die("<strong>Error de conexión a la base de datos:</strong> " . htmlspecialchars($e->getMessage()));
}

// Abrir archivo de respaldo para IPs de forma segura (evita Fatal TypeError en PHP 8+ si www-data no tiene permisos de escritura)
$rutaIpFile = __DIR__ . '/ips_clientes.sql';
$ipFile = @fopen($rutaIpFile, 'w');
if (!is_resource($ipFile)) {
    $rutaIpFile = sys_get_temp_dir() . '/ips_clientes.sql';
    $ipFile = @fopen($rutaIpFile, 'w');
}
if (is_resource($ipFile)) {
    fwrite($ipFile, "CREATE TABLE IF NOT EXISTS IPs_Respaldo (Nombre_Cliente VARCHAR(255), Telefono VARCHAR(50), IP VARCHAR(50));\n");
}

// 2. Obtención y aseguramiento dinámico de registros base requeridos por FKs en Travelnet.sql
try {
    // 2.1 Asegurar que exista al menos un Usuario activo (requerido por Instalacion y Pago)
    $stmtUser = $pdo->query("SELECT UsuarioId FROM Usuario WHERE Active = 1 ORDER BY UsuarioId ASC LIMIT 1");
    $defaultUsuarioId = $stmtUser->fetchColumn();
    if (!$defaultUsuarioId) {
        $stmtRol = $pdo->query("SELECT RolId FROM Rol WHERE Nombre = 'Administrador' LIMIT 1");
        $rolAdminId = $stmtRol->fetchColumn() ?: 1;
        $stmtInsUser = $pdo->prepare(
            "INSERT INTO Usuario (RolId, Nombre, Usuario, Password, Email, Telefono, Active) 
             VALUES (?, 'Luis Yahir', 'admin1', ?, 'admin@travelnet.com', '2221000000', 1)"
        );
        $stmtInsUser->execute([$rolAdminId, '$2b$10$QgCSTfl.Oy61O6sUYJSO8.mnA0cxZsyuaSAk7bBHBCWpsmfxNoBHi']);
        $defaultUsuarioId = $pdo->lastInsertId();
    }

    // 2.2 Asegurar que exista Infraestructura tipo 'OLT' ('OLT MIGRACION')
    $stmtOlt = $pdo->query("SELECT InfraestructuraId FROM Infraestructura WHERE Tipo = 'OLT' AND Nombre = 'OLT MIGRACION' AND Active = 1 LIMIT 1");
    $defaultOltId = $stmtOlt->fetchColumn();
    if (!$defaultOltId) {
        $stmtOltAny = $pdo->query("SELECT InfraestructuraId FROM Infraestructura WHERE Tipo = 'OLT' AND Active = 1 LIMIT 1");
        $defaultOltId = $stmtOltAny->fetchColumn();
        if (!$defaultOltId) {
            $pdo->exec("INSERT INTO Infraestructura (Tipo, Nombre, Ubicacion, Active) VALUES ('OLT', 'OLT MIGRACION', 'Temporal', 1)");
            $defaultOltId = $pdo->lastInsertId();
        }
    }

    // 2.3 Asegurar que exista Infraestructura tipo 'Torre' ('TORRE MIGRACION')
    $stmtTorre = $pdo->query("SELECT InfraestructuraId FROM Infraestructura WHERE Tipo = 'Torre' AND Nombre = 'TORRE MIGRACION' AND Active = 1 LIMIT 1");
    $defaultTorreId = $stmtTorre->fetchColumn();
    if (!$defaultTorreId) {
        $stmtTorreAny = $pdo->query("SELECT InfraestructuraId FROM Infraestructura WHERE Tipo = 'Torre' AND Active = 1 LIMIT 1");
        $defaultTorreId = $stmtTorreAny->fetchColumn();
        if (!$defaultTorreId) {
            $pdo->exec("INSERT INTO Infraestructura (Tipo, Nombre, Ubicacion, Active) VALUES ('Torre', 'TORRE MIGRACION', 'Temporal', 1)");
            $defaultTorreId = $pdo->lastInsertId();
        }
    }

    // 2.4 Obtener TarifaId por defecto ('20 MEGAS' en modalidad 'Mensual', validado por trg_instalacion_bi)
    $stmtTarifa = $pdo->query("
        SELECT pt.TarifaId 
        FROM Plan_Tarifa pt
        INNER JOIN Plan p ON pt.PlanId = p.PlanId
        WHERE p.Nombre = '20 MEGAS' AND pt.Duracion_Meses = 1 AND pt.Active = 1 AND p.Active = 1
        LIMIT 1
    ");
    $defaultTarifaId = $stmtTarifa->fetchColumn();
    if (!$defaultTarifaId) {
        $stmtTarifaAny = $pdo->query("
            SELECT pt.TarifaId 
            FROM Plan_Tarifa pt
            INNER JOIN Plan p ON pt.PlanId = p.PlanId
            WHERE pt.Active = 1 AND p.Active = 1
            ORDER BY pt.TarifaId ASC LIMIT 1
        ");
        $defaultTarifaId = $stmtTarifaAny->fetchColumn() ?: 1;
    }

    // 2.5 Obtener MetodoPagoId por defecto ('Efectivo' = 1)
    $stmtMetodo = $pdo->query("SELECT MetodoPagoId FROM Metodo_Pago WHERE Nombre = 'Efectivo' LIMIT 1");
    $defaultMetodoPagoId = $stmtMetodo->fetchColumn() ?: 1;

    // 2.6 Preparar sentencias SQL reutilizables
    $stmtInsertCliente = $pdo->prepare(
        "INSERT INTO Cliente (Nombre_Cliente, Telefono, Calle, TipoCliente, Active) VALUES (?, ?, ?, 'Fisica', 1)"
    );
    $stmtInsertInstalacion = $pdo->prepare(
        "INSERT INTO Instalacion (UsuarioId, ClienteId, TarifaId, InfraestructuraId, LocalidadId, Fecha_Instalacion, Active) VALUES (?, ?, ?, ?, ?, ?, 1)"
    );
    $stmtInsertMensualidad = $pdo->prepare(
        "INSERT INTO Mensualidad (InstalacionId, Mes, Anio, Concepto, Monto, Descuento, Active, Estado) VALUES (?, ?, ?, 'Mensualidad Migración', ?, 0.00, 1, 'Pagado')"
    );
    $stmtInsertPago = $pdo->prepare(
        "INSERT INTO Pago (InstalacionId, UsuarioId, MetodoPagoId, Monto_Recibido, Saldo_Aplicado, Descuento, Fecha_Pago, Estado_Pago) VALUES (?, ?, ?, ?, 0.00, 0.00, ?, 'Completado')"
    );
    $stmtInsertPagoDetalle = $pdo->prepare(
        "INSERT INTO Pago_Detalle (PagoId, MensualidadId, Monto_Abonado) VALUES (?, ?, ?)"
    );
} catch (\Throwable $e) {
    die("<strong>Error al inicializar catálogos o preparar consultas en la base de datos:</strong> " . htmlspecialchars($e->getMessage()));
}


// 3. Diccionario de Mapeo de Localidades (Palabras clave del CSV -> LocalidadId en Travelnet.sql)
function mapearLocalidad($ubicacion_csv) {
    $ubicacion_csv = strtoupper(trim($ubicacion_csv));

    // Ordenado de más específico a más general para evitar colisiones de subcadenas
    $mapa = [
        'SAN ANTONIO TLACUITLAPAN' => 10,
        'SAN LUCAS EL VIEJO'       => 8,
        'SN L. EL VIEJO'           => 8,
        'SN L EL VIEJO'            => 8,
        'B. SAN LUCAS'             => 27,
        'B. SN. LUCAS'             => 27,
        'FRACC. SAN LUCAS'         => 27,
        'SAN LUCAS'                => 27,
        'SAN JOSE VALSEQUILLO'     => 26,
        'VALSEQUILLO'              => 26,
        'SAN JOSE BUENAVISTA'      => 5,
        'B. SAN JOSE'              => 5,
        'BUENAVISTA'               => 5,
        'SAN JOSE'                 => 5,
        'MONTE DE HORNO'           => 24,
        'COL. BENITO JUAREZ'       => 14,
        'LA COLONIA'               => 14,
        'COL. JOSE HUERTA'         => 16,
        'COL JOSE HUERTA'          => 16,
        'COL. SAN PEDRO'           => 20,
        'COL. I. ZARAGOZA'         => 23,
        'ZARAGOZA'                 => 23,
        'SAN MARCOS'               => 2,
        'STA. MARIA'               => 3,
        'SANTA MARIA'              => 3,
        'STA. MA.'                 => 3,
        'STO.NOMBRE'               => 4,
        'STO. NOMBRE'              => 4,
        'STO NOMBRE'               => 4,
        'SANTO NOMBRE'             => 4,
        'LA NOPALERA'              => 4,
        'TEPAZOLCO'                => 6,
        'PERICOTEPEC'              => 7,
        'SAN MARTIN'               => 9,
        'TEPETLACOLCO'             => 11,
        'TLACUITLAPAN'             => 12,
        'GPE. VICTORIA'            => 13,
        'GPE. VICT.'               => 13,
        'GUADALUPE VICTORIA'       => 13,
        'TECOXTLE'                 => 15,
        'TECOXTILE'                => 15,
        'LA COLUMNA'               => 17,
        'TECALTZINGO'              => 18,
        'TECALZINGO'               => 18,
        'EL COMUN'                 => 19,
        'RCHO DE ROJAS'            => 21,
        'RANCHO DE ROJAS'          => 21,
        'PALMILLAS'                => 22,
        'LA ESTACION'              => 25,
        'PAZOLTEPEC'               => 28,
        'TECAMACHALCO'             => 29,
        'QUECHOLAC'                => 30
    ];

    foreach ($mapa as $clave => $id) {
        if (strpos($ubicacion_csv, $clave) !== false) {
            return $id;
        }
    }
    return 1; // 1 = Tlacotepec de Benito Juárez (Centro y colonias aledañas)
}

/**
 * Extrae únicamente montos reales de pago de las celdas de meses del CSV,
 * ignorando notas de texto como "SUSPENDIDA 11/10/2026", "COBRAR $ 300.00" o "RESTAN $ 100.00".
 */
function extraerMontoPago($celda) {
    $val = trim($celda ?? '');
    if ($val === '') {
        return 0.0;
    }
    // Caso especial donde se anotó literalmente "PAGADO" (ej. pagos anuales cubiertos)
    if (strtoupper($val) === 'PAGADO') {
        return 300.00;
    }
    // Solo aceptar celdas con formato contable de Excel (_-$* 300.00_-) o números puros
    if (strpos($val, '_-') !== false || preg_match('/^[\s\$]*[0-9,]+(\.[0-9]+)?\s*$/', $val)) {
        $limpio = preg_replace('/[^0-9.]/', '', $val);
        return $limpio !== '' ? (float) $limpio : 0.0;
    }
    return 0.0;
}

/**
 * Parsea la columna FECHA DE INST. soportando todas las variantes del CSV
 * o calcula la fecha de instalación a partir del primer mes con pago registrado.
 */
function obtenerFechaInstalacion($fecha_raw, $data) {
    $f = strtoupper(trim($fecha_raw ?? ''));

    // Ignorar textos que son notas de cobro en lugar de fechas
    if ($f !== '' && strpos($f, '1 AL 5') === false && strpos($f, 'FIN DE MES') === false && strpos($f, 'PAGA') === false) {
        $fl = preg_replace('/^(RECONEXION|REINST\.?|ISNT\.?|INST[\.,\-]?)\s*/i', '', $f);
        $fl = trim($fl);

        // Corrección de errores de captura específicos del archivo CSV
        if ($fl === '05/02/206')  $fl = '05/02/2026';
        if ($fl === '1902/2026')  $fl = '19/02/2026';

        // Formato dd/mm/yyyy
        if (preg_match('/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/', $fl, $m)) {
            $d  = str_pad($m[1], 2, '0', STR_PAD_LEFT);
            $mo = str_pad($m[2], 2, '0', STR_PAD_LEFT);
            $y  = $m[3];
            if (checkdate((int) $mo, (int) $d, (int) $y)) {
                return "$y-$mo-$d 00:00:00";
            }
        }

        // Formato dd/mm/yy (año de 2 dígitos)
        if (preg_match('/^(\d{1,2})\/(\d{1,2})\/(\d{2})$/', $fl, $m)) {
            $d  = str_pad($m[1], 2, '0', STR_PAD_LEFT);
            $mo = str_pad($m[2], 2, '0', STR_PAD_LEFT);
            $y  = '20' . $m[3];
            if (checkdate((int) $mo, (int) $d, (int) $y)) {
                return "$y-$mo-$d 00:00:00";
            }
        }

        // Formato mm/yyyy (ej. 08/2024, 10/2024)
        if (preg_match('/^(\d{1,2})\/(\d{4})$/', $fl, $m)) {
            $mo = str_pad($m[1], 2, '0', STR_PAD_LEFT);
            $y  = $m[2];
            if (checkdate((int) $mo, 1, (int) $y)) {
                return "$y-$mo-01 00:00:00";
            }
        }

        // Formato MES/YY o MES/YYYY (ej. EN FEBRERO/24, OCT/2025, ABRIL/2020)
        $mesesTexto = [
            'ENERO' => '01', 'ENE' => '01',
            'FEBRERO' => '02', 'FEB' => '02',
            'MARZO' => '03', 'MAR' => '03',
            'ABRIL' => '04', 'ABR' => '04',
            'MAYO' => '05', 'MAY' => '05',
            'JUNIO' => '06', 'JUN' => '06',
            'JULIO' => '07', 'JUL' => '07',
            'AGOSTO' => '08', 'AGO' => '08',
            'SEPTIEMBRE' => '09', 'SEP' => '09',
            'OCTUBRE' => '10', 'OCT' => '10',
            'NOVIEMBRE' => '11', 'NOV' => '11',
            'DICIEMBRE' => '12', 'DIC' => '12'
        ];
        foreach ($mesesTexto as $nombreMes => $numMes) {
            if (strpos($fl, $nombreMes) !== false && preg_match('/\/(\d{2,4})$/', $fl, $m)) {
                $y = strlen($m[1]) === 2 ? '20' . $m[1] : $m[1];
                return "$y-$numMes-01 00:00:00";
            }
        }
    }

    // Fallback: calcular fecha según la primera columna con pago válido (2025, 2026 o 2027)
    $mes_inicio  = 1;
    $anio_inicio = 2025;

    for ($col = 8; $col <= 43; $col++) {
        if (isset($data[$col])) {
            $monto_pre = extraerMontoPago($data[$col]);
            if ($monto_pre > 0) {
                if ($col <= 19) {
                    $mes_inicio  = $col - 7;
                    $anio_inicio = 2025;
                } elseif ($col <= 31) {
                    $mes_inicio  = $col - 19;
                    $anio_inicio = 2026;
                } else {
                    $mes_inicio  = $col - 31;
                    $anio_inicio = 2027;
                }
                break;
            }
        }
    }

    $mes_formateado = str_pad($mes_inicio, 2, '0', STR_PAD_LEFT);
    return $anio_inicio . '-' . $mes_formateado . '-01 00:00:00';
}


// 4. Procesamiento del Archivo CSV
$archivoCsv = __DIR__ . "/CLIENTES 31 DE OCTUBRE 2026.xlsx.csv";
if (!file_exists($archivoCsv) && file_exists(__DIR__ . "/clientes.csv")) {
    $archivoCsv = __DIR__ . "/clientes.csv";
}

if (file_exists($archivoCsv) && ($handle = fopen($archivoCsv, "r")) !== FALSE) {
    // IMPORTANTE: Pasar los 5 argumentos a fgetcsv (incluyendo $escape = "") para compatibilidad con PHP 8.4/8.5
    // y longitud 0 (sin límite) porque el CSV exportado de Excel tiene líneas > 16 KB por comas vacías.
    fgetcsv($handle, 0, ",", "\"", ""); // Saltar fila 1: cabeceras de años (2025, 2026, 2027)
    fgetcsv($handle, 0, ",", "\"", ""); // Saltar fila 2: cabeceras de columnas (TELEFONO, CLIENTE, UBICACIÓN, etc.)

    $registrosExitosos = 0;
    $errores = 0;

    echo "Iniciando migración de datos desde <strong>" . htmlspecialchars(basename($archivoCsv)) . "</strong>...\n<br>";

    while (($data = fgetcsv($handle, 0, ",", "\"", "")) !== FALSE) {

        // Normalizar espacios múltiples y recortar a 100 caracteres (VARCHAR(100) en Cliente.Nombre_Cliente)
        $nombre_cliente = preg_replace('/\s+/', ' ', trim($data[2] ?? ''));
        if (empty($nombre_cliente)) {
            continue;
        }
        $nombre_cliente = mb_substr($nombre_cliente, 0, 100, 'UTF-8');

        try {
            $pdo->beginTransaction();

            // --- 1. LIMPIEZA DE TELÉFONO Y UBICACIÓN ---
            $telefono_raw       = trim($data[1] ?? '');
            $telefono           = preg_replace('/[^0-9]/', '', $telefono_raw);
            $ubicacion_raw      = trim($data[3] ?? '');
            $ubicacion_original = $ubicacion_raw;

            // Si en la columna TELEFONO escribieron una referencia de texto (ej. "PARADA AU", "CERCA PASTELERIA")
            if (empty($telefono) && !empty($telefono_raw)) {
                if (stripos($ubicacion_original, $telefono_raw) === false) {
                    $ubicacion_original = trim($ubicacion_original . ' (' . $telefono_raw . ')');
                }
            }

            // Soporte para celdas con 2 números telefónicos concatenados (más de 13 dígitos)
            if (strlen($telefono) > 13) {
                $telefono_extra     = substr($telefono, 10);
                $telefono           = substr($telefono, 0, 10);
                $ubicacion_original = trim($ubicacion_original . ' (Tel 2: ' . $telefono_extra . ')');
            }

            if (empty($telefono)) {
                $telefono = 'Sin numero';
            } else {
                $telefono = substr($telefono, 0, 20); // Cliente.Telefono es VARCHAR(20)
            }

            // Ajustar longitud de Calle a VARCHAR(100) según Travelnet.sql
            $calle_cliente = mb_substr($ubicacion_original, 0, 100, 'UTF-8');

            // Extraer y respaldar IP en ips_clientes.sql
            $ip_raw = trim($data[6] ?? '');
            if (!empty($ip_raw) && is_resource($ipFile)) {
                $ip_esc  = $pdo->quote(mb_substr($ip_raw, 0, 50, 'UTF-8'));
                $nom_esc = $pdo->quote($nombre_cliente);
                $tel_esc = $pdo->quote($telefono);
                fwrite($ipFile, "INSERT INTO IPs_Respaldo (Nombre_Cliente, Telefono, IP) VALUES ($nom_esc, $tel_esc, $ip_esc);\n");
            }

            // --- 2. MAPEO DE LOCALIDAD ---
            $localidadId = mapearLocalidad($ubicacion_raw);

            // --- 3. LIMPIEZA Y CÁLCULO DE FECHA DE INSTALACIÓN ---
            $fecha_instalacion = obtenerFechaInstalacion($data[4] ?? '', $data);

            // --- 4. LÓGICA DE INFRAESTRUCTURA (FIBRA -> OLT, ANTENA/AP -> TORRE) ---
            $antena_ap = strtoupper(trim($data[5] ?? ''));
            $esFibra   = (strpos($antena_ap, 'FIBRA') !== false);
            $infraId   = $esFibra ? $defaultOltId : $defaultTorreId;

            // --- PASO A: CREAR CLIENTE ---
            $stmtInsertCliente->execute([$nombre_cliente, $telefono, $calle_cliente]);
            $clienteId = $pdo->lastInsertId();

            // --- PASO B: CREAR INSTALACIÓN ---
            $stmtInsertInstalacion->execute([
                $defaultUsuarioId,
                $clienteId,
                $defaultTarifaId,
                $infraId,
                $localidadId,
                $fecha_instalacion
            ]);
            $instalacionId = $pdo->lastInsertId();

            // --- PASO C: PROCESAR MESES Y PAGOS (2025, 2026 y 2027) ---
            $pagos_insertar = [];

            // Pagos 2025 (columnas 8 a 19: ENERO a DICIEMBRE)
            for ($i = 8; $i <= 19; $i++) {
                if (isset($data[$i])) {
                    $monto = extraerMontoPago($data[$i]);
                    if ($monto > 0) {
                        $pagos_insertar[] = ['mes' => $i - 7, 'anio' => 2025, 'monto' => $monto];
                    }
                }
            }

            // Pagos 2026 (columnas 20 a 31: ENERO a DICIEMBRE)
            for ($i = 20; $i <= 31; $i++) {
                if (isset($data[$i])) {
                    $monto = extraerMontoPago($data[$i]);
                    if ($monto > 0) {
                        $pagos_insertar[] = ['mes' => $i - 19, 'anio' => 2026, 'monto' => $monto];
                    }
                }
            }

            // Pagos 2027 adelantados (columnas 32 a 43: ENERO a DICIEMBRE)
            for ($i = 32; $i <= 43; $i++) {
                if (isset($data[$i])) {
                    $monto = extraerMontoPago($data[$i]);
                    if ($monto > 0) {
                        $pagos_insertar[] = ['mes' => $i - 31, 'anio' => 2027, 'monto' => $monto];
                    }
                }
            }

            foreach ($pagos_insertar as $p) {
                $stmtInsertMensualidad->execute([$instalacionId, $p['mes'], $p['anio'], $p['monto']]);
                $mensualidadId = $pdo->lastInsertId();

                $fechaPagoHist = sprintf('%04d-%02d-01 12:00:00', (int)$p['anio'], (int)$p['mes']);
                $stmtInsertPago->execute([$instalacionId, $defaultUsuarioId, $defaultMetodoPagoId, $p['monto'], $fechaPagoHist]);
                $pagoId = $pdo->lastInsertId();

                $stmtInsertPagoDetalle->execute([$pagoId, $mensualidadId, $p['monto']]);
            }

            $pdo->commit();
            $registrosExitosos++;

        } catch (\Throwable $e) {
            if ($pdo->inTransaction()) {
                $pdo->rollBack();
            }
            echo "Error en cliente {$nombre_cliente}: " . htmlspecialchars($e->getMessage()) . "<br>\n";
            $errores++;
        }
    }

    fclose($handle);
    if (is_resource($ipFile)) {
        fclose($ipFile);
    }
    echo "<hr><strong>Migración finalizada.</strong><br>\n";
    echo "Clientes importados con éxito: $registrosExitosos <br>\n";
    echo "Errores detectados: $errores <br>\n";

} else {
    echo "No se pudo abrir el archivo CSV: " . htmlspecialchars($archivoCsv);
}
?>
