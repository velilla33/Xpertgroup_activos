
import type { Activo as ActivoInterface } from "../interfaces/Activo.interface.js";
import type { TipoActivo, EstadoActivo } from "./enums.js";

export class Activo implements ActivoInterface {
    private _valorCompra: number;

    constructor(
        public id: number,
        public nombre: string,
        public tipo: TipoActivo,
        public condicion: EstadoActivo,
        public serial: string,
        valorCompra: number,
        public idResponsable: number | null,
        public idArea: number
    ) {
        this._valorCompra = 0;
        this.valorCompra = valorCompra;
    }

    get valorCompra(): number {
        return this._valorCompra;
    }

    set valorCompra(nuevoValor: number) {
        if (!Number.isFinite(nuevoValor) || nuevoValor < 0) {
            throw new Error("El valor de compra debe ser válido y no negativo");
        }

        this._valorCompra = nuevoValor;
    }

    obtenerResumen(): string {
        return `${this.nombre} | ${this.tipo} | ${this.condicion} | $${this.valorCompra}`;
    }
}
