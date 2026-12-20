import { Injectable, inject, signal } from '@angular/core';
import * as maplibregl from 'maplibre-gl';
import { FileSource, PMTiles, Protocol } from 'pmtiles';
import { AppDB } from '../../db/app.db';
import { environment } from '../../../environments/environment';

const MAPA_RECORD_ID = 'cobertura_travelnet';
const MAPA_FILE_NAME = 'cobertura_travelnet.pmtiles';
const DEFAULT_BOUNDS: [number, number, number, number] = [-97.85, 18.48, -97.45, 19.02];

export interface FuenteMapaOffline {
  url: string;
  modo: 'offline' | 'online';
  minZoom: number;
  maxZoom: number;
  bounds: [number, number, number, number];
  vectorLayers: string[];
}

/**
 * ============================================================================
 * SERVICIO DE MAPA VECTORIAL OFFLINE (offline-map.service.ts)
 * ============================================================================
 * Administra la descarga y caché local de `cobertura_travelnet.pmtiles` en
 * IndexedDB (`AppDB.mapaOffline`) y registra el protocolo `pmtiles://` en
 * MapLibre GL para servir teselas vectoriales offline o en línea.
 */
@Injectable({
  providedIn: 'root',
})
export class OfflineMapService {
  private readonly db = inject(AppDB);
  private readonly protocol = new Protocol();
  private protocoloRegistrado = false;

  readonly mapRemoteUrl = `${environment.serverUrl}/maps/cobertura_travelnet.pmtiles`;

  readonly descargado = signal<boolean>(false);
  readonly descargando = signal<boolean>(false);
  readonly progreso = signal<number | null>(null);
  readonly fechaDescarga = signal<string | null>(null);
  readonly tamanoMb = signal<number | null>(null);
  readonly error = signal<string | null>(null);

  constructor() {
    this.asegurarProtocolo();
    void this.verificarEstadoLocal();
  }

  /** Registra el worker de MapLibre GL v6 y el protocolo `pmtiles://` una única vez */
  asegurarProtocolo(): void {
    if (this.protocoloRegistrado) return;
    maplibregl.setWorkerUrl('/assets/maplibre/maplibre-gl-worker.mjs');
    maplibregl.addProtocol('pmtiles', this.protocol.tile.bind(this.protocol));
    this.protocoloRegistrado = true;
  }

  /** Verifica si el archivo PMTiles ya está guardado en IndexedDB */
  async verificarEstadoLocal(): Promise<boolean> {
    try {
      const registro = await this.db.mapaOffline.get(MAPA_RECORD_ID);
      if (registro?.blob) {
        this.registrarBlobEnProtocolo(registro.blob);
        this.descargado.set(true);
        this.fechaDescarga.set(registro.updatedAt);
        this.tamanoMb.set(Number((registro.sizeBytes / (1024 * 1024)).toFixed(2)));
        return true;
      }
      this.descargado.set(false);
      this.fechaDescarga.set(null);
      this.tamanoMb.set(null);
      return false;
    } catch (err) {
      console.warn('No se pudo consultar el mapa offline en IndexedDB:', err);
      return false;
    }
  }

  private registrarBlobEnProtocolo(blob: Blob): PMTiles {
    this.asegurarProtocolo();
    const archivo =
      blob instanceof File
        ? blob
        : new File([blob], MAPA_FILE_NAME, { type: 'application/octet-stream' });
    const pmtiles = new PMTiles(new FileSource(archivo));
    this.protocol.add(pmtiles);
    return pmtiles;
  }

  private async inspeccionarArchivo(pmtiles: PMTiles): Promise<{
    minZoom: number;
    maxZoom: number;
    bounds: [number, number, number, number];
    vectorLayers: string[];
  }> {
    try {
      const [header, metadata] = await Promise.all([
        pmtiles.getHeader(),
        pmtiles.getMetadata() as Promise<{ vector_layers?: Array<{ id?: string }> } | null>,
      ]);

      const vectorLayers = Array.isArray(metadata?.vector_layers)
        ? metadata.vector_layers
            .map((layer) => layer?.id)
            .filter((id): id is string => typeof id === 'string' && id.length > 0)
        : [];

      const bounds: [number, number, number, number] =
        header.minLon < header.maxLon && header.minLat < header.maxLat
          ? [header.minLon, header.minLat, header.maxLon, header.maxLat]
          : DEFAULT_BOUNDS;

      console.info('[OfflineMap] PMTiles verificado:', {
        key: pmtiles.source.getKey(),
        minZoom: header.minZoom,
        maxZoom: header.maxZoom,
        bounds,
        vectorLayers,
      });

      return {
        minZoom: header.minZoom,
        maxZoom: header.maxZoom,
        bounds,
        vectorLayers,
      };
    } catch (err) {
      console.error('[OfflineMap] Error leyendo header/metadata de PMTiles:', err);
      return {
        minZoom: 0,
        maxZoom: 15,
        bounds: DEFAULT_BOUNDS,
        vectorLayers: [],
      };
    }
  }

  /**
   * Devuelve la fuente `pmtiles://...` y sus metadatos reales (`vector_layers`,
   * `minZoom`, `maxZoom`, `bounds`) para construir las capas de MapLibre GL:
   * - Si el mapa ya está en IndexedDB, usa la fuente local (100% offline).
   * - Si no está descargado y hay red, usa la URL remota del servidor Express.
   * - Si no está descargado y no hay red, devuelve `null`.
   */
  async obtenerUrlFuenteMapa(): Promise<FuenteMapaOffline | null> {
    this.asegurarProtocolo();
    const registro = await this.db.mapaOffline.get(MAPA_RECORD_ID).catch(() => undefined);

    if (registro?.blob) {
      const pmtiles = this.registrarBlobEnProtocolo(registro.blob);
      const info = await this.inspeccionarArchivo(pmtiles);
      this.descargado.set(true);
      this.fechaDescarga.set(registro.updatedAt);
      this.tamanoMb.set(Number((registro.sizeBytes / (1024 * 1024)).toFixed(2)));
      return {
        url: `pmtiles://${pmtiles.source.getKey()}`,
        modo: 'offline',
        ...info,
      };
    }

    const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (!online) {
      return null;
    }

    const pmtilesRemoto = new PMTiles(this.mapRemoteUrl);
    this.protocol.add(pmtilesRemoto);
    const info = await this.inspeccionarArchivo(pmtilesRemoto);
    return {
      url: `pmtiles://${pmtilesRemoto.source.getKey()}`,
      modo: 'online',
      ...info,
    };
  }

  /**
   * Descarga `/maps/cobertura_travelnet.pmtiles` del servidor y lo almacena
   * como `Blob` en IndexedDB para uso sin internet en campo.
   */
  async descargarMapaOffline(): Promise<boolean> {
    if (this.descargando()) return false;

    const online = typeof navigator !== 'undefined' ? navigator.onLine : true;
    if (!online) {
      this.error.set('Se requiere conexión a internet para descargar el mapa offline.');
      return false;
    }

    this.descargando.set(true);
    this.progreso.set(0);
    this.error.set(null);

    try {
      const response = await fetch(this.mapRemoteUrl);
      if (!response.ok) {
        throw new Error(`El servidor respondió con estado ${response.status}.`);
      }

      const contentLength = Number(response.headers.get('content-length') || 0);
      let blob: Blob;

      if (response.body && contentLength > 0) {
        const reader = response.body.getReader();
        const chunks: BlobPart[] = [];
        let received = 0;

        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value) {
            chunks.push(value);
            received += value.byteLength;
            this.progreso.set(Math.min(100, Math.round((received / contentLength) * 100)));
          }
        }
        blob = new Blob(chunks, { type: 'application/octet-stream' });
      } else {
        blob = await response.blob();
        this.progreso.set(100);
      }

      const updatedAt = new Date().toISOString();
      await this.db.mapaOffline.put({
        id: MAPA_RECORD_ID,
        blob,
        sizeBytes: blob.size,
        updatedAt,
      });

      this.registrarBlobEnProtocolo(blob);
      this.descargado.set(true);
      this.fechaDescarga.set(updatedAt);
      this.tamanoMb.set(Number((blob.size / (1024 * 1024)).toFixed(2)));
      return true;
    } catch (err: any) {
      console.error('Error al descargar el mapa offline:', err);
      this.error.set(err?.message || 'No se pudo descargar el mapa offline.');
      return false;
    } finally {
      this.descargando.set(false);
    }
  }
}
