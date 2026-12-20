import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { OltService } from '../../service/olt';
import { Olt } from '../../model/olt.model';

/**
 * ============================================================================
 * COMPONENTE: LISTAR OLTs (listar-olt.ts)
 * ============================================================================
 * Muestra la tabla con todas las terminales de fibra óptica (OLT) registradas
 * y habilita los botones de creación/edición si el usuario es Administrador.
 */
@Component({
  selector: 'app-listar-olt',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './listar-olt.html',
  styleUrl: './listar-olt.scss',
})
export class ListarOLT implements OnInit {
  private oltService = inject(OltService);
  private router = inject(Router);

  olts = signal<Olt[]>([]);
  loading = signal(true);
  error = signal<string | null>(null);

  esAdmin = false;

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
    this.cargarOlts();
  }

  /** Consulta las OLTs al servidor y actualiza el signal `olts` */
  cargarOlts(){
    this.loading.set(true);
    this.oltService.getOlts().subscribe({
      next: (data) => {
        this.olts.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error al cargar las OLTs', err);
        this.error.set('No se pudieron cargar las OLTs.');
        this.loading.set(false);
      }
    });
  }

  /** Navega al formulario para dar de alta una nueva OLT */
  agregarOlt(){
    if (!this.esAdmin) return;
    this.router.navigate(['/OLT/insertar-olt']);
  }

  /** Navega al formulario para editar la OLT seleccionada */
  editarOlt(olt: Olt){
    if (!this.esAdmin) return;
    this.router.navigate(['/OLT/actualizar-olt', olt.OLTId]);
  }
}
