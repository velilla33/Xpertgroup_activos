
export interface Asignacion {
    id: number;
    idActivo: number;
    idEmpleado: number;
    fechaAsignacion: string;
    fechaDevolucion: string | null;
    estaActiva(): boolean;
    devolver(fecha: string): void;
}
