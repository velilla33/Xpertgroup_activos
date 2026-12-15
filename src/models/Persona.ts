
import { Validations } from "../validations/Validations.js";

export abstract class Persona {
    private _nombre: string;
    private _correo: string;

    constructor(nombre: string, correo: string) {
        this._nombre = nombre;
        this._correo = "";
        this.correo = correo;
    }

    get nombre(): string {
        return this._nombre;
    }

    get correo(): string {
        return this._correo;
    }

    set correo(nuevoCorreo: string) {
        if (!Validations.isValidEmail(nuevoCorreo)) {
            throw new Error("El correo electrónico no es válido");
        }

        this._correo = nuevoCorreo;
    }

    abstract obtenerInformacion(): string;
}
