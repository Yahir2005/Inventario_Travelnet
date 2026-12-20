import { Component, DestroyRef, OnInit, inject, signal } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { filter, map, switchMap, tap } from 'rxjs';
import { MensualidadService } from '../../services/mensualidad';

/**
 * ============================================================================
 * COMPONENTE: ACTUALIZAR MENSUALIDAD (actualizar-mensualidad.ts)
 * ============================================================================
 * Permite a un administrador corregir el mes, año, concepto, monto o estado
 * de una mensualidad específica.
 */
@Component({
  selector: 'app-actualizar-mensualidad',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './actualizar-mensualidad.html',
  styleUrl: './actualizar-mensualidad.scss',
})
export class ActualizarMensualidad implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private mensualidadService = inject(MensualidadService);
  private destroyRef = inject(DestroyRef);

  mensualidadId: number | null = null;
  
  cargando = signal(true);
  guardando = signal(false);

  mesesLista = [
    { id: 1, nombre: 'Enero' },
    { id: 2, nombre: 'Febrero' },
    { id: 3, nombre: 'Marzo' },
    { id: 4, nombre: 'Abril' },
    { id: 5, nombre: 'Mayo' },
    { id: 6, nombre: 'Junio' },
    { id: 7, nombre: 'Julio' },
    { id: 8, nombre: 'Agosto' },
    { id: 9, nombre: 'Septiembre' },
    { id: 10, nombre: 'Octubre' },
    { id: 11, nombre: 'Noviembre' },
    { id: 12, nombre: 'Diciembre' }
  ];

  estadosLista = ['Pendiente', 'Pagado', 'Vencido', 'Incompleto'];

  form = {
    InstalacionId: null as number | null,
    Mes: null as number | null,
    Anio: new Date().getFullYear(),
    Concepto: '',
    Monto: null as number | null,
    Descuento: 0 as number | null,
    Estado: 'Pendiente',
    Active: true
  };

  /** Lee el ID de la mensualidad desde la URL al cargar la pantalla */
  ngOnInit(): void {
    this.route.paramMap.pipe(
      map(params => Number(params.get('id'))),
      tap(id => {
        if (!Number.isInteger(id) || id <= 0) {
          this.cargando.set(false);
        } else {
          this.mensualidadId = id;
        }
      }),
      filter(id => Number.isInteger(id) && id > 0),
      switchMap(id => this.mensualidadService.getMensualidadPorId(id)),
      takeUntilDestroyed(this.destroyRef)
    ).subscribe({
      next: (data) => {
        this.form = {
          InstalacionId: data.InstalacionId ?? null,
          Mes: Number(data.Mes) || null,
          Anio: Number(data.Anio) || new Date().getFullYear(),
          Concepto: data.Concepto || '',
          Monto: data.Monto !== null && data.Monto !== undefined ? Number(data.Monto) : null,
          Descuento: data.Descuento !== null && data.Descuento !== undefined ? Number(data.Descuento) : 0,
          Estado: data.Estado || 'Pendiente',
          Active: Boolean(data.Active)
        };
        this.cargando.set(false);
      },
      error: (err) => {
        console.error('Error al cargar la mensualidad', err);
        alert('No se pudo cargar la información de la mensualidad');
        this.cargando.set(false);
        this.router.navigate(['/pago']);
      }
    });
  }

  /** Valida el formulario y envía los cambios al backend mediante `PUT /api/mensualidad/:id` */
  guardarCambios() {
    if (!this.mensualidadId) return;

    if (!this.form.Mes || !this.form.Anio || !this.form.Concepto.trim() || this.form.Monto === null || this.form.Monto <= 0) {
      alert('Completa todos los campos correctamente (el monto debe ser mayor a 0).');
      return;
    }

    const descuentoVal = Number(this.form.Descuento) || 0;
    if (descuentoVal < 0 || descuentoVal > Number(this.form.Monto)) {
      alert('El descuento no puede ser negativo ni mayor que el monto de la mensualidad.');
      return;
    }

    this.guardando.set(true);

    const datos = {
      InstalacionId: this.form.InstalacionId,
      Mes: Number(this.form.Mes),
      Anio: Number(this.form.Anio),
      Concepto: this.form.Concepto.trim(),
      Monto: Number(this.form.Monto),
      Descuento: descuentoVal,
      Estado: this.form.Estado,
      Active: this.form.Active
    };

    this.mensualidadService.actualizarMensualidad(this.mensualidadId, datos).subscribe({
      next: () => {
        this.guardando.set(false);
        alert('Mensualidad actualizada correctamente');
        this.router.navigate(['/pago']);
      },
      error: (err) => {
        this.guardando.set(false);
        console.error('Error al actualizar la mensualidad', err);
        alert('Ocurrió un error al actualizar la mensualidad');
      }
    });
  }
}