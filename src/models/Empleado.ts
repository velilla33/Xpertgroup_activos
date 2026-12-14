
import { Persona } from "./Persona.js";
import type { Empleado as EmpleadoInterface } from "../interfaces/Empleado.interface.js";

export class Empleado extends Persona implements EmpleadoInterface {
    constructor(
        public id: number,
        nombre: string,
        correo: string,
        public cargo: string,
        public idArea: number
    ) {
        super(nombre, correo);
    }

    obtenerInformacion(): string {
        return `${this.nombre} - ${this.cargo} - ${this.correo}`;
    }
}
