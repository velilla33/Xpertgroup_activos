
import type { Asignacion as AsignacionInterface } from "../interfaces/Asignacion.interface.js";

export class Asignacion implements AsignacionInterface {
    constructor(
        public id: number,
        public idActivo: number,
        public idEmpleado: number,
        public fechaAsignacion: string,
        public fechaDevolucion: string | null
    ) {}

    estaActiva(): boolean {
        return this.fechaDevolucion === null;
    }

    devolver(fecha: string): void {
        if (this.fechaDevolucion !== null) {
            throw new Error("Esta asignación ya fue devuelta");
        }

        if (Number.isNaN(Date.parse(fecha))) {
            throw new Error("La fecha de devolución no es válida");
        }

        this.fechaDevolucion = fecha;
    }
}
