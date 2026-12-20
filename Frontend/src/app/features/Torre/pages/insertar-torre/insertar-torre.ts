import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { TorreService } from '../../service/torre';

/**
 * ============================================================================
 * COMPONENTE: INSERTAR TORRE (insertar-torre.ts)
 * ============================================================================
 * Permite a un Administrador dar de alta una nueva torre de transmisión
 * especificando su nombre identificador y ubicación física.
 */
@Component({
  selector: 'app-insertar-torre',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './insertar-torre.html',
  styleUrl: './insertar-torre.scss',
})
export class InsertarTorre {
  private torreService = inject(TorreService);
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

  /** Valida que el nombre sea válido y guarda la nueva torre en el backend */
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
    this.torreService.crearTorre({
      Nombre: this.form.Nombre.trim(),
      Ubicacion: this.form.Ubicacion.trim(),
      Latitud: this.form.Latitud,
      Longitud: this.form.Longitud
    }).subscribe({
      next: () => {
        this.guardando.set(false);
        alert('Torre registrada correctamente.');
        this.router.navigate(['/Torre/listar-torres']);
      },
      error: (err) => {
        console.error('Error al registrar la torre', err);
        this.guardando.set(false);
        alert('Ocurrió un error al registrar la torre.');
      }
    });
  }

  cancelar(){
    this.router.navigate(['/Torre/listar-torres']);
  }
}
