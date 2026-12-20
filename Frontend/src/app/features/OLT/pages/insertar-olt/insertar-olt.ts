import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { OltService } from '../../service/olt';

/**
 * ============================================================================
 * COMPONENTE: INSERTAR OLT (insertar-olt.ts)
 * ============================================================================
 * Formulario exclusivo para Administradores que permite registrar una nueva
 * terminal de fibra óptica (OLT) indicando su nombre y ubicación.
 */
@Component({
  selector: 'app-insertar-olt',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './insertar-olt.html',
  styleUrl: './insertar-olt.scss',
})
export class InsertarOLT {
  private oltService = inject(OltService);
  private router = inject(Router);

  esAdmin = false;
  guardando = signal(false);
  cargandoGps = false;

  form = {
    Nombre: '',
    Ubicacion: '',
    Latitud: null as number | null,
    Longitud: null as number | null
  };

  constructor() {
    const usuarioString = localStorage.getItem('usuario');
    if (usuarioString) {
      const usuario = JSON.parse(usuarioString);
      this.esAdmin = (usuario.Ocupacion === 'Administrador' || usuario.Rol === 'Administrador');
    }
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
      }
    );
  }

  /** Valida el nombre de la OLT y envía el registro al servidor */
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
    this.oltService.crearOlt({
      Nombre: this.form.Nombre.trim(),
      Ubicacion: this.form.Ubicacion.trim(),
      Latitud: this.form.Latitud,
      Longitud: this.form.Longitud
    }).subscribe({
      next: () => {
        this.guardando.set(false);
        alert('OLT registrada correctamente.');
        this.router.navigate(['/OLT/lista-olts']);
      },
      error: (err) => {
        console.error('Error al registrar la OLT', err);
        this.guardando.set(false);
        alert('Ocurrió un error al registrar la OLT.');
      }
    });
  }

  cancelar(){
    this.router.navigate(['/OLT/lista-olts']);
  }
}
