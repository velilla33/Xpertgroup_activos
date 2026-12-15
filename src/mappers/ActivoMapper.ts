import type { ActivoRecord } from "../interfaces/ActivoPayload.interface.js";
import type { Activo } from "../interfaces/Activo.interface.js";

export function toActivoRecord(activo: Activo): ActivoRecord {
    return {
        id: activo.id,
        nombre: activo.nombre,
        tipo: activo.tipo,
        condicion: activo.condicion,
        serial: activo.serial,
        valorCompra: activo.valorCompra,
        idResponsable: activo.idResponsable,
        idArea: activo.idArea
    };
}
