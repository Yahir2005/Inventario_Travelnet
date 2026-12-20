import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { TorreService } from '../../service/torre';

/**
 * ============================================================================
 * COMPONENTE: ACTUALIZAR TORRE (actualizar-torre.ts)
 * ============================================================================
 * Permite a un Administrador editar el nombre o la ubicación de una torre
 * existente a partir del parámetro `:id` de la URL.
 */
@Component({
  selector: 'app-actualizar-torre',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './actualizar-torre.html',
  styleUrl: './actualizar-torre.scss',
})
export class ActualizarTorre implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private torreService = inject(TorreService);

  esAdmin = false;
  loading = signal(true);
  guardando = signal(false);
  errorCarga = signal<string | null>(null);

  torreId = 0;
  cargandoGps = false;

  form = {
    Nombre: '',
    Ubicacion: '',
    Latitud: null as number | null,
    Longitud: null as number | null,
    Active: true
  };

  /** Verifica permisos de Administrador y carga los datos actuales de la torre */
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
      this.errorCarga.set('Torre no especificada.');
      this.loading.set(false);
      return;
    }
    this.torreId = id;

    this.torreService.getTorrePorId(id).subscribe({
      next: (torre) => {
        this.form.Nombre = torre.Nombre ?? '';
        this.form.Ubicacion = torre.Ubicacion ?? '';
        this.form.Latitud = torre.Latitud !== undefined && torre.Latitud !== null ? Number(torre.Latitud) : null;
        this.form.Longitud = torre.Longitud !== undefined && torre.Longitud !== null ? Number(torre.Longitud) : null;
        this.form.Active = torre.Active !== undefined ? Boolean(torre.Active) : true;
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar la torre', err);
        this.errorCarga.set('No se pudo cargar la torre.');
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

  /** Valida el formulario y envía la actualización al backend */
  guardar(){
    if (!this.form.Nombre.trim()) {
      alert('El nombre de la torre es obligatorio.');
      return;
    }
    if (this.form.Nombre.trim().length > 50) {
      alert('El nombre no puede exceder 50 caracteres.');
      return;
    }

    this.guardando.set(true);
    this.torreService.actualizarTorre(this.torreId, {
      Nombre: this.form.Nombre.trim(),
      Ubicacion: this.form.Ubicacion.trim(),
      Latitud: this.form.Latitud,
      Longitud: this.form.Longitud,
      Active: this.form.Active
    }).subscribe({
      next: () => {
        this.guardando.set(false);
        alert('Torre actualizada correctamente.');
        this.router.navigate(['/Torre/listar-torres']);
      },
      error: (err) => {
        console.error('Error al actualizar la torre', err);
        this.guardando.set(false);
        alert('Ocurrió un error al actualizar la torre.');
      }
    });
  }

  cancelar(){
    this.router.navigate(['/Torre/listar-torres']);
  }
}
