import { ActivoNoEncontradoError, ValidacionError } from "../errors/ActivoErrors.js";
import type { ActivoPayload } from "../interfaces/ActivoPayload.interface.js";
import type { Activo as ActivoContract } from "../interfaces/Activo.interface.js";
import { Activo } from "../models/Activo.js";
import { EstadoActivo, TipoActivo } from "../models/enums.js";
import { ActivoRepository } from "../repositories/ActivoRepository.js";

const payloadFields = [
    "nombre",
    "tipo",
    "condicion",
    "serial",
    "valorCompra",
    "idResponsable",
    "idArea"
] as const;

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTipoActivo(value: unknown): value is TipoActivo {
    return Object.values(TipoActivo).some(tipo => tipo === value);
}

function isEstadoActivo(value: unknown): value is EstadoActivo {
    return Object.values(EstadoActivo).some(estado => estado === value);
}

function validatePayloadShape(value: unknown, partial: boolean): void {
    if (!isObject(value)) {
        throw new ValidacionError("Los datos del activo deben ser un objeto.");
    }

    const keys = Object.keys(value);
    if (partial && keys.length === 0) {
        throw new ValidacionError("Debe indicar al menos un campo para actualizar.");
    }

    for (const key of keys) {
        if (!payloadFields.some(field => field === key)) {
            throw new ValidacionError(`El campo "${key}" no se puede modificar.`);
        }
    }

    if (!partial) {
        for (const field of payloadFields) {
            if (!(field in value)) {
                throw new ValidacionError(`Falta el campo requerido "${field}".`);
            }
        }
    }

    for (const [key, fieldValue] of Object.entries(value)) {
        switch (key) {
            case "nombre":
                if (typeof fieldValue !== "string" || fieldValue.trim().length === 0) {
                    throw new ValidacionError("El nombre del activo debe ser texto no vacio.");
                }
                break;
            case "tipo":
                if (!isTipoActivo(fieldValue)) {
                    throw new ValidacionError("El tipo de activo no es valido.");
                }
                break;
            case "condicion":
                if (!isEstadoActivo(fieldValue)) {
                    throw new ValidacionError("La condicion del activo no es valida.");
                }
                break;
            case "serial":
                if (typeof fieldValue !== "string") {
                    throw new ValidacionError("El serial del activo debe ser texto.");
                }
                break;
            case "valorCompra":
                if (typeof fieldValue !== "number") {
                    throw new ValidacionError("El valor de compra debe ser numerico.");
                }
                break;
            case "idResponsable":
                if (fieldValue !== null && (
                    typeof fieldValue !== "number" || !Number.isSafeInteger(fieldValue)
                )) {
                    throw new ValidacionError("El ID del responsable debe ser un entero o null.");
                }
                break;
            case "idArea":
                if (typeof fieldValue !== "number" || !Number.isSafeInteger(fieldValue)) {
                    throw new ValidacionError("El ID del area debe ser un entero seguro.");
                }
                break;
        }
    }
}

function validateCreatePayload(value: unknown): asserts value is ActivoPayload {
    validatePayloadShape(value, false);
}

function validateUpdatePayload(value: unknown): asserts value is Partial<ActivoPayload> {
    validatePayloadShape(value, true);
}

function validateId(id: number): void {
    if (!Number.isSafeInteger(id) || id < 0) {
        throw new ValidacionError("El ID del activo debe ser un entero seguro no negativo.");
    }
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

function createModel(id: number, payload: ActivoPayload): Activo {
    try {
        return new Activo(
            id,
            payload.nombre,
            payload.tipo,
            payload.condicion,
            payload.serial,
            payload.valorCompra,
            payload.idResponsable,
            payload.idArea
        );
    } catch (error) {
        throw new ValidacionError(getErrorMessage(error));
    }
}

function buildUpdatedModel(id: number, current: ActivoContract, changes: Partial<ActivoPayload>): Activo {
    return createModel(id, {
        nombre: changes.nombre ?? current.nombre,
        tipo: changes.tipo ?? current.tipo,
        condicion: changes.condicion ?? current.condicion,
        serial: changes.serial ?? current.serial,
        valorCompra: changes.valorCompra ?? current.valorCompra,
        idResponsable: changes.idResponsable === undefined ? current.idResponsable : changes.idResponsable,
        idArea: changes.idArea ?? current.idArea
    });
}

export class ActivoService {
    constructor(private readonly repository: ActivoRepository) {}

    listar(): ActivoContract[] {
        return this.repository.obtenerTodos();
    }

    buscarPorId(id: number): ActivoContract | undefined {
        validateId(id);
        return this.repository.obtenerPorId(id);
    }

    crear(payload: unknown): ActivoContract {
        validateCreatePayload(payload);
        const id = this.repository.obtenerSiguienteId();
        return this.repository.crear(createModel(id, payload));
    }

    actualizar(id: number, changes: unknown): ActivoContract {
        validateId(id);
        const current = this.repository.obtenerPorId(id);
        if (!current) {
            throw new ActivoNoEncontradoError(id);
        }

        validateUpdatePayload(changes);
        const candidate = buildUpdatedModel(id, current, changes);
        return this.repository.actualizar(id, {
            nombre: candidate.nombre,
            tipo: candidate.tipo,
            condicion: candidate.condicion,
            serial: candidate.serial,
            valorCompra: candidate.valorCompra,
            idResponsable: candidate.idResponsable,
            idArea: candidate.idArea
        });
    }

    reemplazar(id: number, payload: unknown): ActivoContract {
        validateId(id);
        const current = this.repository.obtenerPorId(id);
        if (!current) {
            throw new ActivoNoEncontradoError(id);
        }

        validateCreatePayload(payload);
        const candidate = buildUpdatedModel(id, current, payload);
        return this.repository.actualizar(id, {
            nombre: candidate.nombre,
            tipo: candidate.tipo,
            condicion: candidate.condicion,
            serial: candidate.serial,
            valorCompra: candidate.valorCompra,
            idResponsable: candidate.idResponsable,
            idArea: candidate.idArea
        });
    }

    eliminar(id: number): boolean {
        validateId(id);
        if (!this.repository.eliminar(id)) {
            throw new ActivoNoEncontradoError(id);
        }
        return true;
    }
}
