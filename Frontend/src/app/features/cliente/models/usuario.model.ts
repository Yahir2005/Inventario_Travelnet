export interface Usuario {
    UsuarioId: number;
    RolId?: number;
    Rol?: 'Administrador' | 'Instalador' | 'Mostrador' | 'Cliente';
    Nombre: string;
    Usuario: string;
    Password: string;
    Email: string;
    Telefono: string;
    Active?: boolean;
    Activo: boolean;
    accesos_count?: number;
    Accesos_Count?: number;
    ultimo_acceso?: string | null;
    Ultimo_Acceso?: string | null;
    Ocupacion?: 'Administrador' | 'Instalador' | 'Mostrador' | 'Cliente';
    ocupacion: 'Administrador' | 'Instalador' | 'Mostrador' | 'Cliente';
}