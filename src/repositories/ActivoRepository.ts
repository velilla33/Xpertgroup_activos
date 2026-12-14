
import { Repository } from "./Repository.js";
import type { Activo } from "../interfaces/Activo.interface.js";
import { EstadoActivo } from "../models/enums.js";

export class ActivoRepository extends Repository<Activo> {
    constructor() {
        super();
    }

    obtenerPorResponsable(idResponsable: number): Activo[] {
        return this.items.filter(
            activo => activo.idResponsable === idResponsable
        );
    }

    obtenerDisponibles(): Activo[] {
        return this.items.filter(
            activo => activo.condicion === EstadoActivo.Disponible
        );
    }

    obtenerPorArea(idArea: number): Activo[] {
        return this.items.filter(
            activo => activo.idArea === idArea
        );
    }
}
