import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Router, ActivatedRoute, RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClienteService } from '../../../cliente/services/cliente';
import { InstalacionService } from '../../services/instalacion';
import { SyncService } from '../../../pago/services/sync.service';
import { MapaOfflineComponent } from '../../../../shared/components/mapa-offline/mapa-offline';


/**
 * COMPONENTE: INSERTAR INSTALACIÓN (InsertarInstalacionComponent)
 * ---------------------------------------------------------------
 * Formulario para registrar una nueva instalación de internet (Fibra o Antena) a un cliente.
 * - Si viene redirigido desde "Agregar Cliente" (`?clienteId=...`), preselecciona automáticamente a ese cliente.
 * - Obtiene las coordenadas GPS del navegador (`navigator.geolocation`) y genera el enlace de Google Maps.
 * - Soporta guardado en línea y en modo Offline (`guardarInstalacionOffline`), ofreciendo después
 *   pasar a la captura de la fotografía de evidencia.
 */
@Component({
  selector: 'app-insertar-instalacion',
  standalone: true,
  imports: [FormsModule, RouterModule, CommonModule, MapaOfflineComponent],
  templateUrl: './insertar-instalacion.html',
  styleUrl: './insertar-instalacion.scss',
})
export class InsertarInstalacionComponent implements OnInit{
  private instalacionService = inject(InstalacionService);
  private clienteService = inject(ClienteService);
  private syncService = inject(SyncService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private destroyRef = inject(DestroyRef);

  guardando = signal(false);

  clientes: any[] =[];
  olts: any[] = [];
  torres: any[] = [];
  localidades: any[] = [];
  planesCatalogo: any[] = [];
  modalidadesDisponibles: { Modalidad: string; TarifaId: number | null; Precio: number | null }[] = [];

  readonly modalidadesBase = [
    'Mensual', 'Bimestral', 'Trimestral', 'Cuatrimestral',
    'Quinquemestral', 'Semestral', 'Heptamestral', 'Octomestral',
    'Nonamestral', 'Decamestral', 'Oncemestral', 'Anual'
  ];

  esClientePreasignado: boolean = false;
  terminoBusquedaCliente: string = '';
  clientesFiltrados: any[] = [];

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
    Tipo: '', // 'Fibra' o 'Antena'
    LocalidadId: null as number | null,
    Plan: '20 MEGAS',
    Modalidad_Servicio: 'Mensual',
    Uuid_local: null as string | null
  };

  ubicacionObtenida: boolean = false;
  cargandoUbicacion: boolean = false;
  mostrarMapaPreview: boolean = false;

  ngOnInit(): void {
    this.obtenerUsuarioActual();
    this.cargarCatalogos();
    this.cargarOlts();
    this.cargarTorre();
    this.cargarLocalidades();
    this.cargarPlanes();
    this.obtenerClienteDeUrl();
  }

  obtenerClienteDeUrl() {
    this.route.queryParams.pipe(
      takeUntilDestroyed(this.destroyRef)
    ).subscribe(params => {
      if (params['clienteId']) {
        this.instalacion.ClienteId = Number(params['clienteId']);
        this.esClientePreasignado = true;
      } else {
        this.esClientePreasignado = false;
      }
    });
  }

  obtenerUsuarioActual() {
    const usuarioString = localStorage.getItem('usuario');
    if (usuarioString) {
      try {
        const usuario = JSON.parse(usuarioString);
        this.instalacion.UsuarioId = usuario.UsuarioId ?? null;
      } catch {
        this.instalacion.UsuarioId = null;
      }
    }
  }

  cargarCatalogos(){
    this.clienteService.getClientes().subscribe(res => {
      this.clientes = res;
      this.clientesFiltrados = res;
    });
  }

  filtrarClientes() {
    const termino = this.terminoBusquedaCliente.toLowerCase();
    this.clientesFiltrados = this.clientes.filter(cliente => 
      cliente.Nombre_Cliente.toLowerCase().includes(termino)
    );
  }

  cargarOlts(){
    
    this.instalacionService.getOlts().subscribe(res => this.olts = res);

  }

  cargarTorre(){
    this.instalacionService.getTorre().subscribe(res => this.torres = res);
  }

  cargarLocalidades(){
    this.instalacionService.getLocalidades().subscribe(res => this.localidades = res);
  }

  cargarPlanes() {
    this.instalacionService.getPlanes().subscribe({
      next: (res) => {
        const activos = (res || []).filter((p: any) => p.Active !== false && p.Active !== 0);
        this.planesCatalogo = activos.length > 0 ? activos : this.obtenerPlanesPorDefecto();
        if (!this.planesCatalogo.some((p: any) => p.Nombre === this.instalacion.Plan) && this.planesCatalogo.length > 0) {
          this.instalacion.Plan = this.planesCatalogo[0].Nombre;
        }
        this.onPlanChange();
      },
      error: () => {
        this.planesCatalogo = this.obtenerPlanesPorDefecto();
        this.onPlanChange();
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

  onPlanChange() {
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
      this.instalacion.Modalidad_Servicio = this.modalidadesDisponibles[0]?.Modalidad || 'Mensual';
    }
    this.onModalidadChange();
  }

  onModalidadChange() {
    const modObj = this.modalidadesDisponibles.find(m => m.Modalidad === this.instalacion.Modalidad_Servicio);
    this.instalacion.TarifaId = modObj?.TarifaId ?? null;
  }

  private sincronizarCoordenadasDesdeUrl(url: string) {
    if (!url) return;
    const match = String(url).match(/(-?\d+\.\d+)\s*,\s*(-?\d+\.\d+)/);
    if (match) {
      this.instalacion.Latitud = parseFloat(match[1]);
      this.instalacion.Longitud = parseFloat(match[2]);
    }
  }

  onUrlMapsChange() {
    this.instalacion.Url_Maps = this.instalacion.Ubicacion_Maps;
    this.sincronizarCoordenadasDesdeUrl(this.instalacion.Ubicacion_Maps);
  }

  obtenerUbicacion(){
    this.cargandoUbicacion = true; 
    if(navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = Number(position.coords.latitude.toFixed(8));
          const lng = Number(position.coords.longitude.toFixed(8));

          this.instalacion.Latitud = lat;
          this.instalacion.Longitud = lng;
          this.instalacion.Ubicacion_Maps = `https://maps.google.com?q=${lat},${lng}`;
          this.instalacion.Url_Maps = this.instalacion.Ubicacion_Maps;
          this.ubicacionObtenida = true;
          this.cargandoUbicacion = false;
        },
        (error) => {
          console.error("Error obteniendo ubicación: ", error);
          alert('No se pudo obtener la ubicación. Asegúrate de darle permisos al navegador.');
          this.cargandoUbicacion = false;          
        }
      );
    }else{
      alert("La geolocalización no es soportada por este navegador.");
      this.cargandoUbicacion = false;     
    }
  }

  async guardarInstalacion() {
    if (this.guardando()) return;

    if (this.instalacion.Tipo === 'Fibra') {
      this.instalacion.TorreId = null;
      this.instalacion.InfraestructuraId = this.instalacion.OLTId ? Number(this.instalacion.OLTId) : null;
    } else if (this.instalacion.Tipo === 'Antena') {
      this.instalacion.OLTId = null;
      this.instalacion.InfraestructuraId = this.instalacion.TorreId ? Number(this.instalacion.TorreId) : null;
    }

    this.onModalidadChange();
    this.onUrlMapsChange();

    if (!this.instalacion.Uuid_local) {
      this.instalacion.Uuid_local = this.syncService.generarUuid('inst');
    }

    if (!this.instalacion.Ubicacion_Maps) {
      alert('Debes obtener la ubicación del dispositivo antes de guardar.');
      return;
    }

    this.guardando.set(true);

    if (!this.syncService.estaEnLinea() || Number(this.instalacion.ClienteId) < 0) {
      await this.guardarInstalacionOffline();
      return;
    }

    this.instalacionService.crearInstalacion(this.instalacion).subscribe({
      next: (res: any) => {
        this.guardando.set(false);
        alert('Instalación guardada exitosamente');
        if (res && res.InstalacionId) {
          const agregarImagen = confirm('¿Deseas agregar una imagen de instalación para este cliente?');
          if (agregarImagen) {
            this.router.navigate(['/imagen-instalacion/insertar-imagen-instalacion'], {
              queryParams: { instalacionId: res.InstalacionId }
            });
            return;
          }
        }
        this.router.navigate(['/cliente']);
      },
      error: async (err) => {
        console.error(err);
        if (err.status === 0 || err.status === 502 || err.status === 503 || err.status === 504) {
          await this.guardarInstalacionOffline();
        } else {
          this.guardando.set(false);
          alert(err?.error?.error || 'Error al guardar la instalación');
        }
      }
    });
  }

  private async guardarInstalacionOffline(): Promise<void> {
    try {
      const tempInstalacionId = await this.syncService.encolarInstalacionOffline(this.instalacion, {
        clientes: this.clientes,
        localidades: this.localidades,
        olts: this.olts,
        torres: this.torres
      });
      this.guardando.set(false);
      alert('Sin conexión: Instalación guardada localmente. Se sincronizará cuando vuelva la red.');
      const agregarImagen = confirm('¿Deseas agregar una imagen de instalación para este cliente?');
      if (agregarImagen) {
        this.router.navigate(['/imagen-instalacion/insertar-imagen-instalacion'], {
          queryParams: { instalacionId: tempInstalacionId }
        });
        return;
      }
      this.router.navigate(['/cliente']);
    } catch (error) {
      this.guardando.set(false);
      console.error('Error guardando instalación offline:', error);
      alert('Error al guardar la instalación localmente.');
    }
  }
  
}
