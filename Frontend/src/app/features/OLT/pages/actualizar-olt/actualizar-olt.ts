import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { OltService } from '../../service/olt';

/**
 * ============================================================================
 * COMPONENTE: ACTUALIZAR OLT (actualizar-olt.ts)
 * ============================================================================
 * Permite a un Administrador modificar el nombre o la ubicación de una OLT
 * existente a partir del ID recibido en la ruta.
 */
@Component({
  selector: 'app-actualizar-olt',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './actualizar-olt.html',
  styleUrl: './actualizar-olt.scss',
})
export class ActualizarOLT implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private oltService = inject(OltService);

  esAdmin = false;
  loading = signal(true);
  guardando = signal(false);
  errorCarga = signal<string | null>(null);

  oltId = 0;
  cargandoGps = false;

  form = {
    Nombre: '',
    Ubicacion: '',
    Latitud: null as number | null,
    Longitud: null as number | null,
    Active: true
  };

  /** Verifica permisos de Administrador y carga los datos actuales de la OLT */
  ngOnInit(): void {
    const usuarioString = localStorage.getItem('usuario');
    if (usuarioString) {
      try {
        const usuario = JSON.parse(usuarioString);
        this.esAdmin = (usuario.Ocupacion === 'Administrador' || usuario.Rol === 'Administrador');
      } catch {
        this.esAdmin = false;
      }
    }

    if (!this.esAdmin) {
      this.loading.set(false);
      return;
    }

    const id = Number(this.route.snapshot.paramMap.get('id'));
    if (!id) {
      this.errorCarga.set('OLT no especificada.');
      this.loading.set(false);
      return;
    }
    this.oltId = id;

    this.oltService.getOltPorId(id).subscribe({
      next: (olt) => {
        this.form.Nombre = olt.Nombre ?? '';
        this.form.Ubicacion = olt.Ubicacion ?? '';
        this.form.Latitud = olt.Latitud !== undefined && olt.Latitud !== null ? Number(olt.Latitud) : null;
        this.form.Longitud = olt.Longitud !== undefined && olt.Longitud !== null ? Number(olt.Longitud) : null;
        this.form.Active = olt.Active !== undefined ? Boolean(olt.Active) : true;
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar la OLT', err);
        this.errorCarga.set('No se pudo cargar la OLT.');
        this.loading.set(false);
      }
    });
  }

  capturarGps() {
    if (!navigator.geolocation) {
      alert('La geolocalización no es soportada por este navegador.');
      return;
    }
    this.cargandoGps = true;
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        this.form.Latitud = Number(pos.coords.latitude.toFixed(8));
        this.form.Longitud = Number(pos.coords.longitude.toFixed(8));
        this.cargandoGps = false;
      },
      () => {
        alert('No se pudo obtener la ubicación GPS.');
        this.cargandoGps = false;
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 30000 }
    );
  }

  /** Valida el formulario y envía la actualización al servidor */
  guardar(){
    if (!this.form.Nombre.trim()) {
      alert('El nombre de la OLT es obligatorio.');
      return;
    }
    if (this.form.Nombre.trim().length > 50) {
      alert('El nombre no puede exceder 50 caracteres.');
      return;
    }

    this.guardando.set(true);
    this.oltService.actualizarOlt(this.oltId, {
      Nombre: this.form.Nombre.trim(),
      Ubicacion: this.form.Ubicacion.trim(),
      Latitud: this.form.Latitud,
      Longitud: this.form.Longitud,
      Active: this.form.Active
    }).subscribe({
      next: () => {
        this.guardando.set(false);
        alert('OLT actualizada correctamente.');
        this.router.navigate(['/OLT/lista-olts']);
      },
      error: (err) => {
        console.error('Error al actualizar la OLT', err);
        this.guardando.set(false);
        alert('Ocurrió un error al actualizar la OLT.');
      }
    });
  }

  cancelar(){
    this.router.navigate(['/OLT/lista-olts']);
  }
}
