
import type { TipoActivo, EstadoActivo } from "../models/enums.js";

export interface Activo {
    id: number;
    nombre: string;
    tipo: TipoActivo;
    condicion: EstadoActivo;
    serial: string;
    valorCompra: number;
    idResponsable: number | null;
    idArea: number;
    obtenerResumen(): string;
}
