
import { Repository } from "./Repository.js";
import type { Empleado } from "../interfaces/Empleado.interface.js";

export class EmpleadoRepository extends Repository<Empleado> {
    constructor() {
        super();
    }

    buscarPorCorreo(correo: string): Empleado | undefined {
        return this.items.find(
            empleado => empleado.correo === correo
        );
    }

    obtenerPorArea(idArea: number): Empleado[] {
        return this.items.filter(
            empleado => empleado.idArea === idArea
        );
    }
}
