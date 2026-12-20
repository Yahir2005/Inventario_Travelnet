import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, from } from 'rxjs';
import { switchMap, catchError } from 'rxjs/operators';
import { Instalacion } from '../models/instalacion.model';
import { InstalacionDetallada } from '../models/instalacion-list-view.model';
import { Olt } from '../models/olt.model';
import { Torre } from '../models/torre.model';
import { Cliente } from '../models/cliente.model';
import { AppDB } from '../../../db/app.db';
import { environment } from '../../../../environments/environment';

/**
 * SERVICIO DE INSTALACIONES (InstalacionService)
 * ----------------------------------------------
 * Centraliza las peticiones HTTP relacionadas con instalaciones de clientes
 * y también consulta los catálogos auxiliares (Clientes, OLTs, Torres, Localidades, Planes y Tarifas).
 * Cada consulta guarda una copia en IndexedDB (`AppDB`) para que el instalador pueda trabajar sin internet.
 */
@Injectable({
  providedIn: 'root',
})
export class InstalacionService {
  private http = inject(HttpClient);
  private db = inject(AppDB);
  private apiUrl = `${environment.apiUrl}/instalacion`;
  private apiTorre = `${environment.apiUrl}/torre`;
  private apiOlt = `${environment.apiUrl}/olt`;
  private apiInfraestructura = `${environment.apiUrl}/infraestructura`;
  private apiPlan = `${environment.apiUrl}/plan`;
  private apiCliente = `${environment.apiUrl}/cliente`;
  private apiLocalidad = `${environment.apiUrl}/localidad`;

  private async reemplazarCache<T>(tabla: any, datos: T[], nombre: string): Promise<T[]> {
    try {
      await this.db.transaction('rw', tabla, async () => {
        await tabla.clear();
        await tabla.bulkAdd(datos);
      });
    } catch (cacheErr) {
      console.warn(`No se pudo actualizar ${nombre}:`, cacheErr);
    }
    return datos;
  }

  getInstalaciones(): Observable<Instalacion[]> {
    return this.http.get<Instalacion[]>(this.apiUrl).pipe(
      catchError(() => {
        console.warn('Sin red. Recuperando instalaciones básicas desde IndexedDB.');
        return from(this.db.cacheInstalaciones.toArray() as Promise<any[]>);
      })
    );
  }

  getInstalacionesDetalladas(): Observable<InstalacionDetallada[]> {
    return this.http.get<InstalacionDetallada[]>(`${this.apiUrl}/lista-detallada`).pipe(
      switchMap((instalaciones) => this.reemplazarCache(this.db.cacheInstalaciones, instalaciones, 'cacheInstalaciones')),
      catchError(() => {
        console.warn('Sin red. Recuperando instalaciones desde IndexedDB.');
        return from(this.db.cacheInstalaciones.toArray() as Promise<InstalacionDetallada[]>);
      })
    );
  }

  getInstalacionPorId(id: number): Observable<Instalacion>{
    return this.http.get<Instalacion>(`${this.apiUrl}/${id}`).pipe(
      catchError(() => {
        return from(
          this.db.cacheInstalaciones
            .filter((i: any) => Number(i.InstalacionId) === Number(id))
            .first() as Promise<Instalacion>
        );
      })
    );
  }

  putInstalaciones(id: number, datosActualizados: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/${id}`, datosActualizados);
  }

  crearInstalacion(datosInstalacion:any){
    return this.http.post(this.apiUrl,datosInstalacion);
  }

  getClientes(): Observable<Cliente[]> {
    return this.http.get<Cliente[]>(this.apiCliente).pipe(
      switchMap((clientes) => this.reemplazarCache(this.db.cacheClientesBasico, clientes, 'cacheClientesBasico')),
      catchError(() => {
        return from(
          this.db.cacheClientesBasico.toArray().then(async (basicos) => {
            if (basicos.length > 0) return basicos as Cliente[];
            return (await this.db.cacheClientes.toArray()) as Cliente[];
          })
        );
      })
    );
  }

  getOlts(): Observable<Olt[]> {
    return this.http.get<Olt[]>(this.apiOlt).pipe(
      switchMap((olts) => this.reemplazarCache(this.db.cacheOlts, olts, 'cacheOlts')),
      catchError(() => {
        console.warn('Sin red. Recuperando OLTs desde IndexedDB.');
        return from(this.db.cacheOlts.toArray() as Promise<Olt[]>);
      })
    );
  }

  getTorre(): Observable<Torre[]> {
    return this.http.get<Torre[]>(this.apiTorre).pipe(
      switchMap((torres) => this.reemplazarCache(this.db.cacheTorres, torres, 'cacheTorres')),
      catchError(() => {
        console.warn('Sin red. Recuperando Torres desde IndexedDB.');
        return from(this.db.cacheTorres.toArray() as Promise<Torre[]>);
      })
    );
  }

  getLocalidades(): Observable<any[]> {
    return this.http.get<any[]>(this.apiLocalidad).pipe(
      switchMap((localidades) => this.reemplazarCache(this.db.cacheLocalidades, localidades, 'cacheLocalidades')),
      catchError(() => {
        console.warn('Sin red. Recuperando Localidades desde IndexedDB.');
        return from(this.db.cacheLocalidades.toArray());
      })
    );
  }

  getInfraestructuras(tipo?: 'OLT' | 'Torre'): Observable<any[]> {
    const url = tipo ? `${this.apiInfraestructura}?tipo=${tipo}` : this.apiInfraestructura;
    return this.http.get<any[]>(url);
  }

  getPlanes(): Observable<any[]> {
    return this.http.get<any[]>(this.apiPlan).pipe(
      switchMap((planes) => this.reemplazarCache(this.db.cachePlanes, planes, 'cachePlanes')),
      catchError(() => {
        return from(this.db.cachePlanes.toArray());
      })
    );
  }

  getTarifas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiPlan}/tarifas`).pipe(
      switchMap((tarifas) => this.reemplazarCache(this.db.cacheTarifas, tarifas, 'cacheTarifas')),
      catchError(() => {
        return from(this.db.cacheTarifas.toArray());
      })
    );
  }

}