# Frontend — TravelNet (Angular 21 PWA)

Aplicación web progresiva (PWA) desarrollada con **Angular 21**, **Bootstrap 5**, **Dexie (IndexedDB)** y **MapLibre GL + PMTiles** para la gestión de clientes, instalaciones, cobranza, cortes de caja y mapas vectoriales offline.

## Comandos principales

```bash
# Instalar dependencias
npm install

# Servidor de desarrollo (http://localhost:4200)
npm start

# Verificación de tipos y plantillas Angular sin emitir archivos
npx ngc -p tsconfig.app.json --noEmit

# Compilación de producción (incluye Service Worker PWA)
npm run build
```

## Arquitectura local relevante

- **Base de datos offline (`src/app/db/app.db.ts`):** Dexie v7 con tablas de caché (`cacheClientes`, `cacheInstalaciones`, `cachePagos`, catálogos), colas de sincronización pendientes (`clientesPendientes`, `instalacionesPendientes`, `imagenesPendientes`, `pagosPendientes`) y almacenamiento binario del mapa (`mapaOffline`).
- **Mapa vectorial offline (`src/app/shared/services/offline-map.service.ts` y `src/app/shared/components/mapa-offline/`):**
  - Descarga `/maps/cobertura_travelnet.pmtiles` y lo persiste como `Blob` en IndexedDB.
  - Registra el protocolo `pmtiles://` con `FileSource` y configura el Web Worker local de MapLibre GL v6 en `/assets/maplibre/maplibre-gl-worker.mjs` (declarado en `angular.json` y precargado en `ngsw-config.json`).
  - Extrae coordenadas automáticamente desde `Latitud`/`Longitud` o desde enlaces de Google Maps (`Ubicacion_Maps`) y muestra la ubicación GPS en vivo del técnico.
- **Seguridad HTTP (`src/app/shared/interceptors/auth.interceptor.ts`):** Adjunta el token `Authorization: Bearer ...` únicamente a peticiones dirigidas a `environment.apiUrl` (excluyendo `/usuarios/login`).

> **Nota:** Si modificas `angular.json` (por ejemplo, la sección `assets` del worker de MapLibre), reinicia `npm start` (`ng serve`) para que los cambios surtan efecto.
