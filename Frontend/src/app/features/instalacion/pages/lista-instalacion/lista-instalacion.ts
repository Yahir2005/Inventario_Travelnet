import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { InstalacionService } from '../../services/instalacion';
import { InstalacionDetallada } from '../../models/instalacion-list-view.model';
import { FormsModule } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { environment } from '../../../../../environments/environment';
import {
  MapaOfflineComponent,
  extraerCoordenadas,
} from '../../../../shared/components/mapa-offline/mapa-offline';

/**
 * COMPONENTE: LISTA DE INSTALACIONES (ListaInstalacion)
 * -----------------------------------------------------
 * Muestra todas las instalaciones activas con su cliente, localidad, tipo (Fibra/Antena),
 * plan contratado, enlace a Google Maps y vista previa de la última foto de evidencia.
 * Además permite capturar/actualizar las coordenadas GPS desde la misma tabla.
 */
@Component({
  selector: 'app-lista-instalacion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule, MapaOfflineComponent],
  templateUrl: './lista-instalacion.html',
  styleUrl: './lista-instalacion.scss',
})
export class ListaInstalacion implements OnInit {
  private instalacionService = inject(InstalacionService);
  private router = inject(Router);

  // Señales reactivas para la lista de instalaciones y el estado de carga
  instalaciones = signal<InstalacionDetallada[]>([]);
  instalacionesFiltradas: InstalacionDetallada[] = [];
  loading = signal(true);
  error = signal<string | null>(null);
  terminoBusqueda = '';
  cargandoUbicacion: boolean = false;
  ubicacionObtenida: boolean = false;
  esAdmin = false;
  instalacionMapa = signal<InstalacionDetallada | null>(null);

  /**
   * Al abrir la pantalla verifica si el usuario es Administrador y descarga la lista de instalaciones.
   */
  ngOnInit(): void {
    const usuarioString = localStorage.getItem('usuario');
    if (usuarioString) {
      try {
        const usuario = JSON.parse(usuarioString);
        this.esAdmin = (usuario.Rol || usuario.Ocupacion) === 'Administrador';
      } catch {
        this.esAdmin = false;
      }
    }
    this.cargarInstalaciones();
  }

  /**
   * Consulta las instalaciones detalladas desde el servicio (o desde IndexedDB si no hay red).
   */
  cargarInstalaciones() {
    this.loading.set(true);
    this.instalacionService.getInstalacionesDetalladas().subscribe({
      next: (data) => {
        const normalizadas = data.map(inst => ({ ...inst, Cantidad_Imagenes: Number(inst.Cantidad_Imagenes) || 0 }));
        this.instalaciones.set(normalizadas);
        this.aplicarFiltro();
        this.loading.set(false);
      },
      error: (err) => {
        this.error.set('Error al cargar las instalaciones.');
        console.error('Error al cargar las instalaciones', err);
        this.loading.set(false);
      }
    });
  }

  aplicarFiltro() {
    const termino = this.terminoBusqueda.toLowerCase().trim();
    if (!termino) {
      this.instalacionesFiltradas = this.instalaciones();
      return;
    }
    this.instalacionesFiltradas = this.instalaciones().filter(inst =>
      (inst.Nombre_Cliente || '').toLowerCase().includes(termino) ||
      (inst.Localidad_Nombre || '').toLowerCase().includes(termino) ||
      (inst.Tipo || '').toLowerCase().includes(termino) ||
      (inst.Plan || '').toLowerCase().includes(termino)
    );
  }

  buscarInstalaciones() {
    this.aplicarFiltro();
  }

  limpiarBusqueda() {
    this.terminoBusqueda = '';
    this.aplicarFiltro();
  }

  agregarImagen(instalacion: InstalacionDetallada) {
    this.router.navigate(['/imagen-instalacion/insertar-imagen-instalacion'], {
      queryParams: { instalacionId: instalacion.InstalacionId }
    });
  }

  modificarInstalacion(instalacion: InstalacionDetallada) {
    this.router.navigate(['/instalacion/actualizar-instalacion', instalacion.InstalacionId]);
  }

  agregarUbicacion(instalacionTarget: InstalacionDetallada) {
    if (Number(instalacionTarget.InstalacionId) < 0) {
      alert('Esta instalación está pendiente de sincronizarse. Conéctate a internet para sincronizarla antes de actualizar su ubicación.');
      return;
    }

    let mensaje = 'Estas seguro que deseas capturar y guardar tu ubicación actual para esta instalación?'

    if (instalacionTarget.Ubicacion_Maps) {
      mensaje = 'Esta instalación "YA TIENE" una ubicación guardada. ¿Estás seguro de que deseas "SOBREESCRIBIRLA" con tu ubicación actual?';
    }

    const usuarioConfirma = confirm(mensaje);

    if (!usuarioConfirma) {
      return; 
    }

    this.cargandoUbicacion = true;
    if(navigator.geolocation){
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          const nuevoLinkMaps = `https://maps.google.com?q=${lat},${lng}`;
          
          this.instalacionService.putInstalaciones(instalacionTarget.InstalacionId, { Ubicacion_Maps: nuevoLinkMaps }).subscribe({
            next: () => {
              this.instalaciones.update(lista =>
                lista.map(item =>
                  item.InstalacionId === instalacionTarget.InstalacionId
                    ? { ...item, Ubicacion_Maps: nuevoLinkMaps, Url_Maps: nuevoLinkMaps }
                    : item
                )
              );
              this.aplicarFiltro();
              this.ubicacionObtenida = true;
              this.cargandoUbicacion = false;
              alert('Ubicación actualizada y guardada correctamente.');
            },
            error: (err) =>{
              console.error("Error al guardar en BD: ", err);
              alert('Se obtuvo la ubicación, pero hubo un error al guardarla en la base de datos.');
              this.cargandoUbicacion = false;
            }
          });
        },
        (error) => {
          console.error("Error obteniendo ubicación: ", error);
          alert('No se pudo obtener la ubicación. Asegúrate de darle permisos al navegador.');
          this.cargandoUbicacion = false;  
        },
        { enableHighAccuracy: true }
      );
    }else{
      alert("La geolocalización no es soportada por este navegador.");
      this.cargandoUbicacion = false;     
    }
  }

  obtenerUrlImagen(ruta?: string | null): string | null {
    if (!ruta) return null;
    if (ruta.startsWith('http')) return ruta;
    return `${environment.serverUrl}${ruta}`;
  }

  registrarPago(instalacion: InstalacionDetallada) {
    this.router.navigate(['/pago/insertar']);
  }

  abrirMapa(instalacion: InstalacionDetallada): void {
    const coords = extraerCoordenadas(
      instalacion.Latitud,
      instalacion.Longitud,
      instalacion.Ubicacion_Maps || instalacion.Url_Maps
    );
    this.instalacionMapa.set({
      ...instalacion,
      Latitud: coords ? coords.lat : instalacion.Latitud,
      Longitud: coords ? coords.lng : instalacion.Longitud,
    });
  }

  cerrarMapa(): void {
    this.instalacionMapa.set(null);
  }

  extraerCoordenada(inst: InstalacionDetallada | null, eje: 'lat' | 'lng'): number | null {
    if (!inst) return null;
    const coords = extraerCoordenadas(
      inst.Latitud,
      inst.Longitud,
      inst.Ubicacion_Maps || inst.Url_Maps
    );
    if (!coords) return null;
    return eje === 'lat' ? coords.lat : coords.lng;
  }
}