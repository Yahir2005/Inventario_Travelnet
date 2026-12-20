import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { InstalacionService } from '../../services/instalacion';
import { filter, forkJoin, map, switchMap, tap } from 'rxjs';
import { MapaOfflineComponent } from '../../../../shared/components/mapa-offline/mapa-offline';

/**
 * COMPONENTE: ACTUALIZAR INSTALACIÓN (ActualizarInstalacion)
 * ----------------------------------------------------------
 * Permite modificar los datos de una instalación existente (tipo de conexión, OLT/Torre,
 * nombre/clave Wi-Fi, localidad, plan, modalidad y coordenadas de Google Maps).
 * Utiliza `forkJoin` para cargar en paralelo los datos actuales de la instalación
 * junto con todos los catálogos necesarios para los selectores del formulario.
 */
@Component({
  selector: 'app-actualizar-instalacion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, MapaOfflineComponent],
  templateUrl: './actualizar-instalacion.html',
  styleUrl: './actualizar-instalacion.scss',
})
export class ActualizarInstalacion implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private instalacionService = inject(InstalacionService);
  private destroyRef = inject(DestroyRef);

  instalacionId: number | null = null;
  cargando = true;
  cargandoUbicacion = false;
  mostrarMapaPreview = false;

  olts: any[] = [];
  torres: any[] = [];
  localidades: any[] = [];
  clientes: any[] = [];
  planesCatalogo: any[] = [];
  modalidadesDisponibles: { Modalidad: string; TarifaId: number | null; Precio: number | null }[] = [];

  readonly modalidadesBase = [
    'Mensual', 'Bimestral', 'Trimestral', 'Cuatrimestral',
    'Quinquemestral', 'Semestral', 'Heptamestral', 'Octomestral',
    'Nonamestral', 'Decamestral', 'Oncemestral', 'Anual'
  ];

  instalacion = {
    UsuarioId: null as number | null,
    ClienteId: null as number | null,
    TarifaId: null as number | null,
    InfraestructuraId: null as number | null,
    OLTId: null as number | null,
    TorreId: null as number | null,
    Latitud: null as number | null,
    Longitud: null as number | null,
    Url_Maps: '',
    Ubicacion_Maps: '',
    Nombre_Wifi: '',
    Password_Wifi: '',
    Tipo: '',
    LocalidadId: null as number | null,
    Plan: '20 MEGAS',
    Modalidad_Servicio: 'Mensual'
  };

  private planOriginal = '';
  private modalidadOriginal = '';

  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      tap(id => {
        if (!Number.isInteger(id) || id <= 0) {
          this.cargando = false;
        } else {
          this.instalacionId = id;
          this.cargando = true;
        }
      }),
      filter(id => Number.isInteger(id) && id > 0),
      switchMap(id => forkJoin({
        instalacionObj: this.instalacionService.getInstalacionPorId(id),
        oltsList: this.instalacionService.getOlts(),
        torresList: this.instalacionService.getTorre(),
        localidadesList: this.instalacionService.getLocalidades(),
        clientesList: this.instalacionService.getClientes(),
        planesList: this.instalacionService.getPlanes()
      })),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (resultados) => {
        this.olts = resultados.oltsList;
        this.torres = resultados.torresList;
        this.localidades = resultados.localidadesList;
        this.clientes = resultados.clientesList;
        const activos = (resultados.planesList || []).filter((p: any) => p.Active !== false && p.Active !== 0);
        this.planesCatalogo = activos.length > 0 ? activos : this.obtenerPlanesPorDefecto();

        const data = resultados.instalacionObj;
        this.planOriginal = data.Plan || '20 MEGAS';
        this.modalidadOriginal = data.Modalidad_Servicio || 'Mensual';
        if (!this.planesCatalogo.some((p: any) => p.Nombre === this.planOriginal)) {
          this.planesCatalogo.push({ Nombre: this.planOriginal, Velocidad_Mbps: data.Velocidad_Mbps || 0, Tarifas: [] });
        }

        const urlMaps = data.Url_Maps || data.Ubicacion_Maps || '';
        this.instalacion = {
          UsuarioId: data.UsuarioId ?? null,
          ClienteId: data.ClienteId ?? null,
          TarifaId: data.TarifaId ?? null,
          InfraestructuraId: data.InfraestructuraId ?? null,
          OLTId: data.OLTId ?? null,
          TorreId: data.TorreId ?? null,
          Latitud: data.Latitud !== undefined && data.Latitud !== null ? Number(data.Latitud) : null,
          Longitud: data.Longitud !== undefined && data.Longitud !== null ? Number(data.Longitud) : null,
          Url_Maps: urlMaps,
          Ubicacion_Maps: urlMaps,
          Nombre_Wifi: data.Nombre_Wifi || '',
          Password_Wifi: data.Password_Wifi || '',
          Tipo: data.Tipo || '',
          LocalidadId: data.LocalidadId ?? null,
          Plan: this.planOriginal,
          Modalidad_Servicio: this.modalidadOriginal
        };

        this.actualizarModalidadesDisponibles(true);
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar la información', err);
        alert('No se pudo cargar la información completa de la instalación');
        this.cargando = false;
        this.router.navigate(['/instalacion']);
      }
    });
  }

  private obtenerPlanesPorDefecto() {
    return [
      { PlanId: 1, Nombre: '20 MEGAS', Velocidad_Mbps: 20, Tarifas: [{ TarifaId: 1, Modalidad: 'Mensual', Precio: 300 }, { TarifaId: 2, Modalidad: 'Anual', Precio: 3000 }] },
      { PlanId: 2, Nombre: '40 MEGAS', Velocidad_Mbps: 40, Tarifas: [{ TarifaId: 3, Modalidad: 'Mensual', Precio: 500 }, { TarifaId: 4, Modalidad: 'Anual', Precio: 5000 }] },
      { PlanId: 3, Nombre: '60 MEGAS', Velocidad_Mbps: 60, Tarifas: [{ TarifaId: 5, Modalidad: 'Mensual', Precio: 700 }, { TarifaId: 6, Modalidad: 'Anual', Precio: 7000 }] },
      { PlanId: 4, Nombre: '80 MEGAS', Velocidad_Mbps: 80, Tarifas: [{ TarifaId: 7, Modalidad: 'Mensual', Precio: 900 }, { TarifaId: 8, Modalidad: 'Anual', Precio: 9000 }] },
      { PlanId: 5, Nombre: '100 MEGAS', Velocidad_Mbps: 100, Tarifas: [{ TarifaId: 9, Modalidad: 'Mensual', Precio: 1200 }, { TarifaId: 10, Modalidad: 'Anual', Precio: 12000 }] }
    ];
  }

  actualizarModalidadesDisponibles(preservarTarifaActual = false) {
    const planObj = this.planesCatalogo.find((p: any) => p.Nombre === this.instalacion.Plan);
    const tarifasActivas = (planObj?.Tarifas || []).filter((t: any) => t.Active !== false && t.Active !== 0);

    if (tarifasActivas.length > 0) {
      this.modalidadesDisponibles = tarifasActivas.map((t: any) => ({
        Modalidad: t.Modalidad || t.Nombre_Modalidad,
        TarifaId: t.TarifaId ?? null,
        Precio: Number(t.Precio) || null
      }));
    } else {
      this.modalidadesDisponibles = this.modalidadesBase.map(m => ({ Modalidad: m, TarifaId: null, Precio: null }));
    }

    if (!this.modalidadesDisponibles.some(m => m.Modalidad === this.instalacion.Modalidad_Servicio)) {
      if (preservarTarifaActual && this.instalacion.Modalidad_Servicio) {
        this.modalidadesDisponibles.push({
          Modalidad: this.instalacion.Modalidad_Servicio,
          TarifaId: this.instalacion.TarifaId,
          Precio: null
        });
      } else {
        this.instalacion.Modalidad_Servicio = this.modalidadesDisponibles[0]?.Modalidad || 'Mensual';
      }
    }
    this.onModalidadChange();
  }

  onPlanChange() {
    this.actualizarModalidadesDisponibles(false);
  }

  onModalidadChange() {
    const modObj = this.modalidadesDisponibles.find(m => m.Modalidad === this.instalacion.Modalidad_Servicio);
    this.instalacion.TarifaId = modObj?.TarifaId ?? null;
  }

  onUrlMapsChange() {
    this.instalacion.Url_Maps = this.instalacion.Ubicacion_Maps;
    const match = String(this.instalacion.Ubicacion_Maps || '').match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
    if (match) {
      this.instalacion.Latitud = parseFloat(match[1]);
      this.instalacion.Longitud = parseFloat(match[2]);
    }
  }

  obtenerNombreCliente(clienteId: number | null): string {
    if (!clienteId) return 'Sin cliente asignado';
    const cliente = this.clientes.find(c => Number(c.ClienteId) === Number(clienteId));
    return cliente ? `${cliente.Nombre_Cliente} (${cliente.Telefono})` : `Cliente #${clienteId}`;
  }

  obtenerUbicacion() {
    this.cargandoUbicacion = true;
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude.toFixed(8));
          const lng = Number(position.coords.longitude.toFixed(8));

          this.instalacion.Latitud = lat;
          this.instalacion.Longitud = lng;
          this.instalacion.Ubicacion_Maps = `https://maps.google.com?q=${lat},${lng}`;
          this.instalacion.Url_Maps = this.instalacion.Ubicacion_Maps;
          this.cargandoUbicacion = false;
        },
        (error) => {
          console.error("Error obteniendo ubicación: ", error);
          alert('No se pudo obtener la ubicación. Asegúrate de darle permisos al navegador.');
          this.cargandoUbicacion = false;
        }
      );
    } else {
      alert("La geolocalización no es soportada por este navegador.");
      this.cargandoUbicacion = false;
    }
  }

  guardarCambios() {
    if (!this.instalacionId) return;

    if (this.instalacion.Tipo === 'Fibra') {
      this.instalacion.TorreId = null;
      this.instalacion.InfraestructuraId = this.instalacion.OLTId ? Number(this.instalacion.OLTId) : null;
    } else if (this.instalacion.Tipo === 'Antena') {
      this.instalacion.OLTId = null;
      this.instalacion.InfraestructuraId = this.instalacion.TorreId ? Number(this.instalacion.TorreId) : null;
    }

    this.onModalidadChange();
    this.onUrlMapsChange();

    if (!this.instalacion.Ubicacion_Maps) {
      alert('Debes capturar la ubicación del dispositivo antes de guardar.');
      return;
    }

    this.instalacionService.putInstalaciones(this.instalacionId, this.instalacion).subscribe({
      next: () => {
        alert('Instalación actualizada correctamente');
        this.router.navigate(['/instalacion']);
      },
      error: (err) => {
        console.error('Error al actualizar la instalación', err);
        alert('Ocurrió un error al actualizar la instalación');
      }
    });
  }
}