export interface Olt {
    InfraestructuraId?: number;
    OLTId: number;
    Tipo?: 'OLT' | 'Torre';
    Nombre: string;
    Ubicacion: string;
    Latitud?: number | null;
    Longitud?: number | null;
    Active?: boolean;
}