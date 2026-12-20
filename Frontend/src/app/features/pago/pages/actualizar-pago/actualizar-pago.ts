import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { filter, map, switchMap, tap } from 'rxjs';
import { PagoService } from '../../services/pago';

/**
 * ============================================================================
 * COMPONENTE: ACTUALIZAR PAGO (actualizar-pago.ts)
 * ============================================================================
 * Permite modificar los datos de un pago ya registrado (método de pago,
 * número de cuenta, descuento, monto o estado) a partir de su `PagoId`.
 */
@Component({
  selector: 'app-actualizar-pago',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './actualizar-pago.html',
  styleUrl: './actualizar-pago.scss',
})
export class ActualizarPago implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private pagoService = inject(PagoService);
  private destroyRef = inject(DestroyRef);

  pagoId: number | null = null;
  
  cargando = signal(true);
  guardando = signal(false);

  tiposPago = ['Efectivo', 'Transferencia', 'Cheque', 'Trueque', 'Paypal', 'MercadoPago', 'Pagaré'];
  estadosLista = ['Completado', 'Pendiente', 'Cancelado'];

  form = {
    InstalacionId: null as number | null,
    UsuarioId: null as number | null,
    Tipo_Pago: 'Efectivo' as string,
    Numero_cuenta: '',
    Referencia_Externa: '',
    Descuento: 0 as number | null,
    Monto: null as number | null,
    Estado_Pago: 'Completado' as string
  };

  requiereCuenta(tipo: string): boolean {
    return ['Transferencia', 'Cheque', 'Paypal', 'MercadoPago'].includes(tipo);
  }

  /** Al iniciar, lee el ID del pago desde la URL (`/pago/actualizar-pago/:id`) */
  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      tap(id => {
        if (!Number.isInteger(id) || id <= 0) {
          this.cargando.set(false);
        } else {
          this.pagoId = id;
        }
      }),
      filter(id => Number.isInteger(id) && id > 0),
      switchMap(id => this.pagoService.getPago(id)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (data) => {
        this.form = {
          InstalacionId: data.InstalacionId ?? null,
          UsuarioId: data.UsuarioId ?? null,
          Tipo_Pago: data.Tipo_Pago || data.Metodo_Pago || 'Efectivo',
          Numero_cuenta: data.Numero_cuenta || data.Numero_Cuenta || '',
          Referencia_Externa: data.Referencia_Externa || '',
          Descuento: data.Descuento !== null && data.Descuento !== undefined ? Number(data.Descuento) : 0,
          Monto: data.Monto !== null && data.Monto !== undefined ? Number(data.Monto) : null,
          Estado_Pago: data.Estado_Pago || 'Completado'
        };
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar el pago', err);
        alert('No se pudo cargar la información del pago');
        this.cargando.set(false);
        this.router.navigate(['/pago']);
      }
    });
  }

  /** Valida y envía los cambios del pago al backend mediante `PUT /api/pago/:id` */
  guardarCambios() {
    if (!this.pagoId) return;

    if (this.form.Monto === null || this.form.Monto <= 0) {
      alert('El monto debe ser mayor a cero.');
      return;
    }

    if (!this.form.InstalacionId) {
      alert('El pago no tiene una instalación asociada válida.');
      return;
    }

    if (this.requiereCuenta(this.form.Tipo_Pago) && !this.form.Numero_cuenta.trim()) {
      alert('Para este método de pago debes capturar el número de cuenta.');
      return;
    }

    this.guardando.set(true);

    const datos = {
      InstalacionId: this.form.InstalacionId,
      UsuarioId: this.form.UsuarioId,
      Tipo_Pago: this.form.Tipo_Pago,
      Numero_cuenta: this.form.Numero_cuenta.trim(),
      Referencia_Externa: this.form.Referencia_Externa.trim() || null,
      Descuento: this.form.Descuento || 0,
      Estado_Pago: this.form.Estado_Pago,
      Monto: Number(this.form.Monto)
    };

    this.pagoService.actualizarPago(this.pagoId, datos).subscribe({
      next: () => {
        this.guardando.set(false);
        alert('Pago actualizado correctamente');
        this.router.navigate(['/pago']);
      },
      error: (err) => {
        this.guardando.set(false);
        console.error('Error al actualizar el pago', err);
        alert('Ocurrió un error al actualizar el pago');
      }
    });
  }
}