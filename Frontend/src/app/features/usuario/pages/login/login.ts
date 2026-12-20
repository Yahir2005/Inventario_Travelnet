import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpErrorResponse } from '@angular/common/http';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { finalize } from 'rxjs';
import { UsuarioService } from '../../services/usuario';
import { SyncService } from '../../../pago/services/sync.service';

/**
 * ============================================================================
 * COMPONENTE: INICIO DE SESIÓN / LOGIN (login.ts)
 * ============================================================================
 * Pantalla de acceso al sistema TravelNet.
 * Permite ingresar usuario y contraseña, alternar la visibilidad de la contraseña,
 * y cambiar entre Modo Claro y Modo Oscuro antes de entrar a la plataforma.
 */
@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.scss',
})
export class Login implements OnInit {
  private authService = inject(UsuarioService);
  private router = inject(Router);
  private syncService = inject(SyncService);

  credenciales = { Usuario: '', Password: '' };
  mensajeError = signal('');
  loading = signal(false);

  mostrarPassword = false;
  isDarkMode = false;

  ngOnInit(): void {
    this.checkCurrentTheme();
  }

  /** Detecta si el documento HTML tiene activo el tema oscuro (`data-bs-theme="dark"`) */
  checkCurrentTheme(): void {
    const currentTheme = document.documentElement.getAttribute('data-bs-theme');
    this.isDarkMode = currentTheme === 'dark';
  }

  /** Alterna entre Modo Claro y Modo Oscuro y guarda la preferencia en `localStorage` */
  toggleTheme(): void {
    this.isDarkMode = !this.isDarkMode;
    const newTheme = this.isDarkMode ? 'dark' : 'light';
    document.documentElement.setAttribute('data-bs-theme', newTheme);
    localStorage.setItem('theme', newTheme);
  }

  /** Muestra u oculta los caracteres del campo de contraseña */
  togglePassword() {
    this.mostrarPassword = !this.mostrarPassword;
  }

  /** Envía las credenciales al backend; si son correctas redirige a `/home`, o muestra error */
  onLogin() {
    if (this.loading()) return;

    this.mensajeError.set('');
    this.loading.set(true);

    this.authService.login(this.credenciales)
      .pipe(finalize(() => this.loading.set(false)))
      .subscribe({
        next: () => {
          void this.syncService.sincronizarTodo();
          this.router.navigate(['/home']);
        },
        error: (err: HttpErrorResponse) => {
          if (err.status === 0) {
            this.mensajeError.set('No se pudo conectar con el servidor. Verifica tu conexión o configuración CORS.');
          } else if (err.status === 401) {
            this.mensajeError.set('Credenciales incorrectas. Intenta de nuevo.');
          } else {
            this.mensajeError.set('Ocurrió un error inesperado en el servidor. Intenta más tarde.');
          }
        }
      });
  }
}
