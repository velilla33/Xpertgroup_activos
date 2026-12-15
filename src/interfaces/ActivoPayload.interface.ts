import type { TipoActivo, EstadoActivo } from "../models/enums.js";

export interface ActivoPayload {
    nombre: string;
    tipo: TipoActivo;
    condicion: EstadoActivo;
    serial: string;
    valorCompra: number;
    idResponsable: number | null;
    idArea: number;
}

export interface ActivoRecord extends ActivoPayload {
    id: number;
}
