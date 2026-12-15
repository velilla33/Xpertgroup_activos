
import type { Asignacion as AsignacionInterface } from "../interfaces/Asignacion.interface.js";
import { Validations } from "../validations/Validations.js";
import { AuditAction, RegisterModel, TrackMethod } from "../decorators/Decorators.js";

@RegisterModel
export class Asignacion implements AsignacionInterface {
    constructor(
        public id: number,
        public idActivo: number,
        public idEmpleado: number,
        public fechaAsignacion: string,
        public fechaDevolucion: string | null
    ) {
        if (!Validations.isValidDate(fechaAsignacion)) {
            throw new Error("La fecha de asignación no es válida");
        }

        if (fechaDevolucion !== null && !Validations.isValidDate(fechaDevolucion)) {
            throw new Error("La fecha de devolución no es válida");
        }
    }

    @TrackMethod
    estaActiva(): boolean {
        return this.fechaDevolucion === null;
    }

    @AuditAction("Devolucion de activo")
    devolver(fecha: string): void {
        if (this.fechaDevolucion !== null) {
            throw new Error("Esta asignación ya fue devuelta");
        }

        if (!Validations.isValidDate(fecha)) {
            throw new Error("La fecha de devolución no es válida");
        }

        this.fechaDevolucion = fecha;
    }
}
