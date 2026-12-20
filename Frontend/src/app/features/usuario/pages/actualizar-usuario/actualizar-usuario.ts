import { Component, DestroyRef, OnInit, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { filter, map, switchMap } from 'rxjs';
import { UsuarioService } from '../../services/usuario';
import { Usuario } from '../../models/usuario.model';

/**
 * ============================================================================
 * COMPONENTE: ACTUALIZAR USUARIO (actualizar-usuario.ts)
 * ============================================================================
 * Permite modificar la información de un empleado existente (nombre, correo,
 * teléfono, rol o restablecer su contraseña) a partir de su ID en la URL.
 */
@Component({
  selector: 'app-actualizar-usuario',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './actualizar-usuario.html',
  styleUrl: './actualizar-usuario.scss',
})
export class ActualizarUsuario implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private usuarioService = inject(UsuarioService);
  private destroyRef = inject(DestroyRef);

  usuarioForm: Partial<Usuario> = {};
  cargando = true;

  /** Lee el ID del usuario desde la URL (`/usuario/actualizar-usuario/:id`) al abrir la vista */
  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      filter(id => Number.isInteger(id) && id > 0),
      switchMap(id => this.usuarioService.getByIdUsuario(id)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (data) => {
        this.usuarioForm = {
          ...data,
          Ocupacion: (data.Rol || data.Ocupacion) as any,
          Password: ''
        };
        this.cargando = false;
      },
      error: (err) => {
        console.error('Error al cargar el usuario', err);
        alert('No se pudo cargar la información del usuario');
        this.router.navigate(['/usuario']);
      }
    });
  }

  /** Envía los datos actualizados del empleado al servidor mediante `PUT /api/usuarios/:id` */
  guardarCambios(){
    if(!this.usuarioForm.UsuarioId) return;
    const payload = {
      ...this.usuarioForm,
      Rol: this.usuarioForm.Ocupacion
    };
    this.usuarioService.putUsuario(this.usuarioForm.UsuarioId, payload).subscribe({
      next: () => {
        alert('Usuario actualizado correctamente')
        this.router.navigate(['/usuario']);
      },
      error: (err) => {
        console.error('Error al actualizar ',err);
        alert('Ocurrió un error al actualizar el usuario');
      }
    });
  }
}
