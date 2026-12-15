import type { RequestHandler } from "express";
import type { ApiResponse } from "../interfaces/ApiResponse.interface.js";
import type { ActivoRecord } from "../interfaces/ActivoPayload.interface.js";
import { ActivoNoEncontradoError, ValidacionError } from "../errors/ActivoErrors.js";
import { toActivoRecord } from "../mappers/ActivoMapper.js";
import { ActivoService } from "../services/ActivoService.js";

interface IdParams {
    id: string;
}

type ListHandler = RequestHandler<Record<string, string>, ApiResponse<ActivoRecord[]>, unknown>;
type RecordHandler = RequestHandler<IdParams, ApiResponse<ActivoRecord>, unknown>;
type DeleteHandler = RequestHandler<IdParams, ApiResponse<{ id: number }>, unknown>;
type CreateHandler = RequestHandler<Record<string, string>, ApiResponse<ActivoRecord>, unknown>;

function parseId(value: string): number {
    if (!/^\d+$/.test(value)) {
        throw new ValidacionError("El ID de la ruta debe ser un entero no negativo.");
    }
    const id = Number(value);
    if (!Number.isSafeInteger(id)) {
        throw new ValidacionError("El ID de la ruta excede el rango permitido.");
    }
    return id;
}

export class ActivoController {
    constructor(private readonly service: ActivoService) {}

    listar: ListHandler = (_request, response, next) => {
        try {
            const data = this.service.listar().map(toActivoRecord);
            response.status(200).json({ success: true, message: "Activos obtenidos.", data });
        } catch (error) {
            next(error);
        }
    };

    buscarPorId: RecordHandler = (request, response, next) => {
        try {
            const id = parseId(request.params.id);
            const asset = this.service.buscarPorId(id);
            if (!asset) {
                throw new ActivoNoEncontradoError(id);
            }
            response.status(200).json({
                success: true,
                message: "Activo obtenido.",
                data: toActivoRecord(asset)
            });
        } catch (error) {
            next(error);
        }
    };

    crear: CreateHandler = (request, response, next) => {
        try {
            const asset = this.service.crear(request.body);
            response.status(201).json({
                success: true,
                message: "Activo creado.",
                data: toActivoRecord(asset)
            });
        } catch (error) {
            next(error);
        }
    };

    reemplazar: RecordHandler = (request, response, next) => {
        try {
            const id = parseId(request.params.id);
            const asset = this.service.reemplazar(id, request.body);
            response.status(200).json({
                success: true,
                message: "Activo actualizado.",
                data: toActivoRecord(asset)
            });
        } catch (error) {
            next(error);
        }
    };

    eliminar: DeleteHandler = (request, response, next) => {
        try {
            const id = parseId(request.params.id);
            this.service.eliminar(id);
            response.status(200).json({
                success: true,
                message: "Activo eliminado.",
                data: { id }
            });
        } catch (error) {
            next(error);
        }
    };
}
