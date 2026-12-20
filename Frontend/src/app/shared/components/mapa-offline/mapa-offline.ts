import {
  AfterViewInit,
  Component,
  DestroyRef,
  ElementRef,
  ViewChild,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import * as maplibregl from 'maplibre-gl';
import type {
  LayerSpecification,
  Map as MapLibreMap,
  Marker,
  StyleSpecification,
} from 'maplibre-gl';
import { FuenteMapaOffline, OfflineMapService } from '../../services/offline-map.service';

// Coordenadas por defecto: Tlacotepec de Benito Juárez, Puebla ([longitud, latitud])
const DEFAULT_CENTER: [number, number] = [-97.65, 18.685];
const DEFAULT_ZOOM = 12;
const FOCUSED_ZOOM = 15;
// BBox de cobertura de cobertura_travelnet.pmtiles: [minLng, minLat, maxLng, maxLat]
const COVERAGE_BBOX = {
  minLng: -97.85,
  minLat: 18.48,
  maxLng: -97.45,
  maxLat: 19.02,
} as const;

export interface CoordenadasGps {
  lat: number;
  lng: number;
}

/**
 * Extrae coordenadas GPS válidas desde lat/lng numéricos o desde una URL de Google Maps.
 * Rechaza valores nulos, vacíos, NaN o 0,0.
 */
export function extraerCoordenadas(
  lat?: number | string | null,
  lng?: number | string | null,
  urlMaps?: string | null
): CoordenadasGps | null {
  const latNum =
    lat !== null && lat !== undefined && String(lat).trim() !== '' ? Number(lat) : NaN;
  const lngNum =
    lng !== null && lng !== undefined && String(lng).trim() !== '' ? Number(lng) : NaN;

  if (
    Number.isFinite(latNum) &&
    Number.isFinite(lngNum) &&
    latNum !== 0 &&
    lngNum !== 0 &&
    latNum >= -90 &&
    latNum <= 90 &&
    lngNum >= -180 &&
    lngNum <= 180
  ) {
    return { lat: latNum, lng: lngNum };
  }

  if (!urlMaps) return null;
  const texto = String(urlMaps).trim();
  if (!texto) return null;

  const patrones: RegExp[] = [
    /[?&](?:q|query|ll)=(-?\d+\.\d+),\s*(-?\d+\.\d+)/i,
    /\/@(-?\d+\.\d+),(-?\d+\.\d+)/,
    /!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/,
    /(?:^|[^\d.-])(-?\d{1,2}\.\d+)\s*,\s*(-?\d{1,3}\.\d+)/,
  ];

  for (const regex of patrones) {
    const match = texto.match(regex);
    if (match) {
      const parsedLat = Number(match[1]);
      const parsedLng = Number(match[2]);
      if (
        Number.isFinite(parsedLat) &&
        Number.isFinite(parsedLng) &&
        parsedLat !== 0 &&
        parsedLng !== 0 &&
        parsedLat >= -90 &&
        parsedLat <= 90 &&
        parsedLng >= -180 &&
        parsedLng <= 180
      ) {
        return { lat: parsedLat, lng: parsedLng };
      }
    }
  }

  return null;
}

export function esEnlaceCortoMaps(urlMaps?: string | null): boolean {
  if (!urlMaps) return false;
  return /https?:\/\/(?:maps\.app\.goo\.gl|goo\.gl\/maps)/i.test(String(urlMaps).trim());
}

/**
 * ============================================================================
 * COMPONENTE REUTILIZABLE: MAPA VECTORIAL OFFLINE (<app-mapa-offline>)
 * ============================================================================
 * Renderiza el archivo PMTiles de cobertura TravelNet mediante MapLibre GL
 * (desde IndexedDB en modo offline o desde el servidor cuando hay conexión).
 * Muestra un marcador para la instalación y, opcionalmente, el punto GPS en
 * tiempo real del técnico (`navigator.geolocation.watchPosition`).
 */
@Component({
  selector: 'app-mapa-offline',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mapa-offline.html',
  styleUrl: './mapa-offline.scss',
})
export class MapaOfflineComponent implements AfterViewInit {
  private readonly offlineMapService = inject(OfflineMapService);
  private readonly destroyRef = inject(DestroyRef);

  @ViewChild('mapContainer') mapContainer!: ElementRef<HTMLDivElement>;

  latitud = input<number | string | null | undefined>(null);
  longitud = input<number | string | null | undefined>(null);
  urlMaps = input<string | null | undefined>(null);
  titulo = input<string>('Ubicación de la instalación');
  mostrarUbicacionTecnico = input<boolean>(false);
  altura = input<string>('320px');

  readonly descargado = this.offlineMapService.descargado;
  readonly descargando = this.offlineMapService.descargando;
  readonly progreso = this.offlineMapService.progreso;
  readonly fechaDescarga = this.offlineMapService.fechaDescarga;
  readonly tamanoMb = this.offlineMapService.tamanoMb;
  readonly errorServicio = this.offlineMapService.error;

  readonly cargandoMapa = signal<boolean>(true);
  readonly sinMapaOffline = signal<boolean>(false);
  readonly modoFuente = signal<'offline' | 'online' | null>(null);
  readonly errorGps = signal<string | null>(null);
  readonly avisoEnlaceCorto = signal<string | null>(null);
  private readonly mapaListo = signal<boolean>(false);

  private map: MapLibreMap | null = null;
  private clienteMarker: Marker | null = null;
  private tecnicoMarker: Marker | null = null;
  private geoWatchId: number | null = null;
  private destruido = false;

  constructor() {
    effect(() => {
      const listo = this.mapaListo();
      const lat = this.latitud();
      const lng = this.longitud();
      const url = this.urlMaps();
      const titulo = this.titulo();
      const coords = this.resolverCoordenadas(lat, lng, url);
      if (listo && this.map) {
        this.actualizarMarcadorCliente(coords, titulo, true);
      }
    });

    this.destroyRef.onDestroy(() => {
      this.destruido = true;
      this.mapaListo.set(false);
      this.detenerSeguimientoTecnico();
      this.clienteMarker?.remove();
      this.tecnicoMarker?.remove();
      this.map?.remove();
      this.map = null;
    });
  }

  ngAfterViewInit(): void {
    void this.inicializarMapa();
  }

  private resolverCoordenadas(
    lat?: number | string | null,
    lng?: number | string | null,
    urlMaps?: string | null
  ): CoordenadasGps | null {
    const coords = extraerCoordenadas(lat, lng, urlMaps);
    if (!coords && esEnlaceCortoMaps(urlMaps)) {
      this.avisoEnlaceCorto.set(
        'Enlace corto sin coordenadas GPS; mostrando vista general de cobertura'
      );
    } else {
      this.avisoEnlaceCorto.set(null);
    }
    return coords;
  }

  private estaEnCobertura(coords: CoordenadasGps | null): coords is CoordenadasGps {
    if (!coords) return false;
    return (
      coords.lat >= COVERAGE_BBOX.minLat &&
      coords.lat <= COVERAGE_BBOX.maxLat &&
      coords.lng >= COVERAGE_BBOX.minLng &&
      coords.lng <= COVERAGE_BBOX.maxLng
    );
  }

  private construirEstiloVectorial(fuente: FuenteMapaOffline): StyleSpecification {
    const capasDisponibles =
      fuente.vectorLayers.length > 0
        ? fuente.vectorLayers
        : ['earth', 'landcover', 'landuse', 'water', 'buildings', 'boundaries', 'roads'];

    const setCapas = new Set(capasDisponibles);
    const layers: LayerSpecification[] = [
      {
        id: 'background',
        type: 'background',
        paint: { 'background-color': '#e5e7eb' },
      },
    ];

    // 1. Capas de relleno (polígonos) sin filtros restrictivos
    const estilosRelleno: Record<string, { color: string; opacity?: number; outline?: string }> = {
      earth: { color: '#f8fafc' },
      landcover: { color: '#d9ead3', opacity: 0.7 },
      landuse: { color: '#e2e8f0', opacity: 0.6 },
      water: { color: '#60a5fa', opacity: 0.85 },
      buildings: { color: '#cbd5e1', outline: '#64748b' },
    };

    for (const [layerId, estilo] of Object.entries(estilosRelleno)) {
      if (setCapas.has(layerId)) {
        layers.push({
          id: `fill-${layerId}`,
          type: 'fill',
          source: 'travelnet',
          'source-layer': layerId,
          paint: {
            'fill-color': estilo.color,
            ...(estilo.opacity !== undefined ? { 'fill-opacity': estilo.opacity } : {}),
            ...(estilo.outline ? { 'fill-outline-color': estilo.outline } : {}),
          },
        });
      }
    }

    // 2. Límites administrativos (sin filtros)
    if (setCapas.has('boundaries')) {
      layers.push({
        id: 'line-boundaries',
        type: 'line',
        source: 'travelnet',
        'source-layer': 'boundaries',
        paint: {
          'line-color': '#475569',
          'line-width': 1.5,
          'line-dasharray': [4, 2],
        },
      });
    }

    // 3. Red vial (roads o transportation) sin filtros restrictivos en la capa base
    const capaVial = setCapas.has('roads')
      ? 'roads'
      : setCapas.has('transportation')
        ? 'transportation'
        : null;

    if (capaVial) {
      layers.push({
        id: `line-${capaVial}-all`,
        type: 'line',
        source: 'travelnet',
        'source-layer': capaVial,
        paint: {
          'line-color': '#475569',
          'line-width': ['interpolate', ['linear'], ['zoom'], 9, 1, 13, 2, 15, 3.5],
        },
      });
    }

    // 4. Cualquier otra capa vectorial de líneas/polígonos presente en el PMTiles
    const capasYaCubiertas = new Set([
      ...Object.keys(estilosRelleno),
      'boundaries',
      'roads',
      'transportation',
      'places',
      'pois',
    ]);

    for (const layerId of capasDisponibles) {
      if (!capasYaCubiertas.has(layerId)) {
        layers.push({
          id: `line-${layerId}`,
          type: 'line',
          source: 'travelnet',
          'source-layer': layerId,
          paint: {
            'line-color': '#64748b',
            'line-width': 1.2,
          },
        });
      }
    }

    return {
      version: 8,
      sources: {
        travelnet: {
          type: 'vector',
          url: fuente.url,
          minzoom: fuente.minZoom,
          maxzoom: fuente.maxZoom,
          attribution: '© OpenStreetMap contributors',
        },
      },
      layers,
    };
  }

  private async inicializarMapa(): Promise<void> {
    this.cargandoMapa.set(true);
    this.sinMapaOffline.set(false);

    const fuente = await this.offlineMapService.obtenerUrlFuenteMapa();
    if (this.destruido || !this.mapContainer?.nativeElement) return;

    if (!fuente) {
      this.cargandoMapa.set(false);
      this.sinMapaOffline.set(true);
      return;
    }

    this.modoFuente.set(fuente.modo);
    const coords = this.resolverCoordenadas(this.latitud(), this.longitud(), this.urlMaps());
    const enCobertura = this.estaEnCobertura(coords);
    const center: [number, number] = enCobertura
      ? [coords.lng, coords.lat]
      : DEFAULT_CENTER;

    this.mapaListo.set(false);
    this.clienteMarker?.remove();
    this.clienteMarker = null;
    this.tecnicoMarker?.remove();
    this.tecnicoMarker = null;
    this.map?.remove();

    const map = new maplibregl.Map({
      container: this.mapContainer.nativeElement,
      style: this.construirEstiloVectorial(fuente),
      center,
      zoom: enCobertura ? FOCUSED_ZOOM : DEFAULT_ZOOM,
      maxBounds: [
        [-97.88, 18.45],
        [-97.42, 19.05],
      ],
    });
    this.map = map;
    this.mapaListo.set(true);

    map.addControl(new maplibregl.NavigationControl({ showCompass: true }), 'top-right');

    // Coloca el marcador inicial y activa GPS técnico inmediatamente tras instanciar el mapa
    this.actualizarMarcadorCliente(coords, this.titulo(), false);
    if (this.mostrarUbicacionTecnico()) {
      this.iniciarSeguimientoTecnico();
    }

    map.on('load', () => {
      if (this.destruido) return;
      this.cargandoMapa.set(false);
      map.resize();
      const coordsActuales = this.resolverCoordenadas(
        this.latitud(),
        this.longitud(),
        this.urlMaps()
      );
      this.actualizarMarcadorCliente(coordsActuales, this.titulo(), false);
      setTimeout(() => {
        if (!this.destruido && this.map) {
          this.map.resize();
        }
      }, 120);
    });

    map.on('error', (e) => {
      console.error('MapLibre:', e.error);
      this.cargandoMapa.set(false);
    });

    setTimeout(() => {
      if (!this.destruido && this.map) {
        this.map.resize();
      }
    }, 120);
  }

  private actualizarMarcadorCliente(
    coords: CoordenadasGps | null,
    titulo?: string,
    animarVuelo = true
  ): void {
    if (!this.map) return;

    if (!coords) {
      this.clienteMarker?.remove();
      this.clienteMarker = null;
      return;
    }

    const pos: [number, number] = [coords.lng, coords.lat];
    if (!this.clienteMarker) {
      this.clienteMarker = new maplibregl.Marker({ color: '#dc2626' })
        .setLngLat(pos)
        .setPopup(new maplibregl.Popup({ offset: 25 }).setText(titulo || 'Instalación'))
        .addTo(this.map);
    } else {
      this.clienteMarker.setLngLat(pos);
      this.clienteMarker.setPopup(
        new maplibregl.Popup({ offset: 25 }).setText(titulo || 'Instalación')
      );
    }

    if (animarVuelo && this.estaEnCobertura(coords)) {
      this.map.flyTo({ center: pos, zoom: FOCUSED_ZOOM, duration: 500 });
    }
  }

  private iniciarSeguimientoTecnico(): void {
    if (typeof navigator === 'undefined' || !navigator.geolocation || this.geoWatchId !== null) return;

    this.geoWatchId = navigator.geolocation.watchPosition(
      (pos) => {
        if (this.destruido || !this.map) return;
        this.errorGps.set(null);
        const coords: [number, number] = [pos.coords.longitude, pos.coords.latitude];

        if (!this.tecnicoMarker) {
          const el = document.createElement('div');
          el.className = 'tecnico-gps-dot';
          el.title = 'Tu ubicación actual';
          this.tecnicoMarker = new maplibregl.Marker({ element: el })
            .setLngLat(coords)
            .addTo(this.map);
        } else {
          this.tecnicoMarker.setLngLat(coords);
        }
      },
      (err) => {
        this.errorGps.set(
          err.code === err.PERMISSION_DENIED
            ? 'Permiso GPS denegado para mostrar tu ubicación.'
            : 'No se pudo obtener tu posición GPS actual.'
        );
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 15000 }
    );
  }

  private detenerSeguimientoTecnico(): void {
    if (this.geoWatchId !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(this.geoWatchId);
      this.geoWatchId = null;
    }
  }

  async descargarOActualizarMapa(): Promise<void> {
    const ok = await this.offlineMapService.descargarMapaOffline();
    if (ok && !this.destruido) {
      await this.inicializarMapa();
    }
  }

  centrarEnInstalacion(): void {
    if (!this.map) return;
    const coords = this.resolverCoordenadas(this.latitud(), this.longitud(), this.urlMaps());
    if (this.estaEnCobertura(coords)) {
      this.map.flyTo({
        center: [coords.lng, coords.lat],
        zoom: FOCUSED_ZOOM,
        duration: 400,
      });
    } else {
      this.map.flyTo({ center: DEFAULT_CENTER, zoom: DEFAULT_ZOOM, duration: 400 });
    }
  }
}
