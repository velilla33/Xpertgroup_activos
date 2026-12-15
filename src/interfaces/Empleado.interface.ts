export interface Empleado {
    id: number;
    nombre: string;
    correo: string;
    cargo: string;
    idArea: number;
    obtenerInformacion(): string;
}

