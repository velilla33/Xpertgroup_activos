
import type { Activo as ActivoInterface } from "../interfaces/Activo.interface.js";
import type { TipoActivo, EstadoActivo } from "./enums.js";
import { Validations } from "../validations/Validations.js";

export class Activo implements ActivoInterface {
    private _valorCompra: number;
    private _serial: string;

    constructor(
        public id: number,
        public nombre: string,
        public tipo: TipoActivo,
        public condicion: EstadoActivo,
        serial: string,
        valorCompra: number,
        public idResponsable: number | null,
        public idArea: number
    ) {
        this._serial = "";
        this.serial = serial;
        this._valorCompra = 0;
        this.valorCompra = valorCompra;
    }

    get serial(): string {
        return this._serial;
    }

    set serial(nuevoSerial: string) {
        if (!Validations.isValidSerial(nuevoSerial)) {
            throw new Error("El serial no puede estar vacio");
        }

        this._serial = nuevoSerial;
    }

    get valorCompra(): number {
        return this._valorCompra;
    }

    set valorCompra(nuevoValor: number) {
        if (!Validations.isValidPurchaseValue(nuevoValor)) {
            throw new Error("El valor de compra debe ser válido y no negativo");
        }

        this._valorCompra = nuevoValor;
    }

    obtenerResumen(): string {
        return `${this.nombre} | ${this.tipo} | ${this.condicion} | $${this.valorCompra}`;
    }
}
