export interface Servicio {
    ServicioId?: number;
    UsuarioId: number;
    ReporteId: number;
    Observaciones?: string | null;
    Estado: 'Realizado' | 'Pospuesto';
    Pago?: number | null;
    Fecha_Finalizado?: string;
    Uuid_local?: string | null;
    Sincronizado?: number | boolean;
    Nombre_Tecnico?: string;
    Tipo_Servicio?: 'Mantenimiento' | 'Migracion' | 'Soporte';
    Reporte_Detalles?: string;
    InstalacionId?: number;
}

export type Servicios = Servicio;
