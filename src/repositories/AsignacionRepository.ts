
import { Repository } from "./Repository.js";
import type { Asignacion } from "../interfaces/Asignacion.interface.js";

export class AsignacionRepository extends Repository<Asignacion> {
    constructor() {
        super();
    }

    obtenerPorEmpleado(idEmpleado: number): Asignacion[] {
        return this.items.filter(
            asignacion => asignacion.idEmpleado === idEmpleado
        );
    }

    obtenerPorActivo(idActivo: number): Asignacion[] {
        return this.items.filter(
            asignacion => asignacion.idActivo === idActivo
        );
    }

    obtenerActivas(): Asignacion[] {
        return this.items.filter(
            asignacion => asignacion.fechaDevolucion === null
        );
    }
}
