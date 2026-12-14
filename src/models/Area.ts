
import type { Area as AreaInterface } from "../interfaces/Area.interface.js";

export class Area implements AreaInterface {
    constructor(
        public id: number,
        public nombre: string,
        public descripcion: string
    ) {}

    obtenerInformacion(): string {
        return `${this.nombre}: ${this.descripcion}`;
    }
}
