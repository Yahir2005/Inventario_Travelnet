import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Servicio } from '../models/servicios.model';
import { environment } from '../../../../environments/environment';

/**
 * ============================================================================
 * SERVICIO DE SERVICIOS TÉCNICOS (servicios.ts)
 * ============================================================================
 * Gestiona las peticiones HTTP hacia `/api/servicio` para consultar y administrar
 * los servicios técnicos realizados sobre reportes.
 */
@Injectable({
  providedIn: 'root',
})
export class Servicios {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = `${environment.apiUrl}/servicio`;

  getServicios(): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(this.apiUrl);
  }

  getServicioPorId(id: number): Observable<Servicio> {
    return this.http.get<Servicio>(`${this.apiUrl}/${id}`);
  }

  getServiciosPorReporte(reporteId: number): Observable<Servicio[]> {
    return this.http.get<Servicio[]>(`${this.apiUrl}/reporte/${reporteId}`);
  }

  crearServicio(datos: Servicio): Observable<Servicio> {
    return this.http.post<Servicio>(this.apiUrl, datos);
  }

  actualizarServicio(id: number, datos: Partial<Servicio>): Observable<Servicio> {
    return this.http.put<Servicio>(`${this.apiUrl}/${id}`, datos);
  }

  eliminarServicio(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`);
  }
}
export { Servicios as ServicioService };
