import {
    existsSync,
    mkdirSync,
    readFileSync,
    renameSync,
    unlinkSync,
    writeFileSync
} from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { Activo as ActivoModel } from "../models/Activo.js";
import { EstadoActivo, TipoActivo } from "../models/enums.js";
import type { Activo } from "../interfaces/Activo.interface.js";
import type { ActivoRecord } from "../interfaces/ActivoPayload.interface.js";
import { toActivoRecord } from "../mappers/ActivoMapper.js";
import { Validations } from "../validations/Validations.js";
import { Repository } from "./Repository.js";

const DEFAULT_DATA_FILE = fileURLToPath(
    new URL("../../src/data/activos.json", import.meta.url)
);

interface IdSequenceRecord {
    lastId: number;
}

function getErrorMessage(error: unknown): string {
    return error instanceof Error ? error.message : String(error);
}

function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isTipoActivo(value: unknown): value is TipoActivo {
    return Object.values(TipoActivo).some(tipo => tipo === value);
}

function isEstadoActivo(value: unknown): value is EstadoActivo {
    return Object.values(EstadoActivo).some(estado => estado === value);
}

function isActivoRecord(value: unknown): value is ActivoRecord {
    if (!isRecord(value)) {
        return false;
    }

    return (
        typeof value.id === "number" && Number.isSafeInteger(value.id) &&
        typeof value.nombre === "string" && value.nombre.trim().length > 0 &&
        isTipoActivo(value.tipo) &&
        isEstadoActivo(value.condicion) &&
        typeof value.serial === "string" && Validations.isValidSerial(value.serial) &&
        typeof value.valorCompra === "number" && Validations.isValidPurchaseValue(value.valorCompra) &&
        (value.idResponsable === null || (
            typeof value.idResponsable === "number" && Number.isSafeInteger(value.idResponsable)
        )) &&
        typeof value.idArea === "number" && Number.isSafeInteger(value.idArea)
    );
}

function ensureDataFile(filePath: string): void {
    try {
        mkdirSync(dirname(filePath), { recursive: true });
        if (!existsSync(filePath)) {
            writeFileSync(filePath, "[]\n", { flag: "wx" });
        }
    } catch (error) {
        throw new Error(`No se pudo preparar el archivo de activos "${filePath}": ${getErrorMessage(error)}`);
    }
}

function loadAssets(filePath: string): Activo[] {
    ensureDataFile(filePath);

    let content: string;
    try {
        content = readFileSync(filePath, "utf-8");
    } catch (error) {
        throw new Error(`No se pudo leer el archivo de activos "${filePath}": ${getErrorMessage(error)}`);
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(content) as unknown;
    } catch (error) {
        throw new Error(`El JSON de activos "${filePath}" esta danado: ${getErrorMessage(error)}`);
    }

    if (!Array.isArray(parsed)) {
        throw new Error(`El archivo de activos "${filePath}" debe contener un arreglo JSON.`);
    }

    const ids = new Set<number>();
    return parsed.map((value: unknown, index: number): Activo => {
        if (!isActivoRecord(value)) {
            throw new Error(`El registro ${index + 1} de "${filePath}" tiene datos invalidos.`);
        }
        if (ids.has(value.id)) {
            throw new Error(`El ID ${value.id} esta duplicado en "${filePath}".`);
        }
        ids.add(value.id);

        try {
            return new ActivoModel(
                value.id,
                value.nombre,
                value.tipo,
                value.condicion,
                value.serial,
                value.valorCompra,
                value.idResponsable,
                value.idArea
            );
        } catch (error) {
            throw new Error(`El registro ${index + 1} de "${filePath}" no se pudo reconstruir: ${getErrorMessage(error)}`);
        }
    });
}

function isIdSequenceRecord(value: unknown): value is IdSequenceRecord {
    return (
        isRecord(value) &&
        typeof value.lastId === "number" &&
        Number.isSafeInteger(value.lastId) &&
        value.lastId >= 0
    );
}

function saveLastId(filePath: string, lastId: number): void {
    const tempPath = `${filePath}.${process.pid}.tmp`;
    try {
        mkdirSync(dirname(filePath), { recursive: true });
        writeFileSync(tempPath, `${JSON.stringify({ lastId }, null, 2)}\n`, "utf-8");
        renameSync(tempPath, filePath);
    } catch (error) {
        try {
            if (existsSync(tempPath)) {
                unlinkSync(tempPath);
            }
        } catch {
            // Se conserva el error original.
        }
        throw new Error(`No se pudo guardar la secuencia de IDs "${filePath}": ${getErrorMessage(error)}`);
    }
}

function loadLastId(filePath: string, minimumId: number): number {
    try {
        mkdirSync(dirname(filePath), { recursive: true });
        if (!existsSync(filePath)) {
            saveLastId(filePath, minimumId);
        }
    } catch (error) {
        throw new Error(`No se pudo preparar la secuencia de IDs "${filePath}": ${getErrorMessage(error)}`);
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(readFileSync(filePath, "utf-8")) as unknown;
    } catch (error) {
        throw new Error(`La secuencia de IDs "${filePath}" esta danada: ${getErrorMessage(error)}`);
    }

    if (!isIdSequenceRecord(parsed)) {
        throw new Error(`La secuencia de IDs "${filePath}" tiene un formato invalido.`);
    }

    const lastId = Math.max(parsed.lastId, minimumId);
    if (lastId !== parsed.lastId) {
        saveLastId(filePath, lastId);
    }
    return lastId;
}

export class ActivoRepository extends Repository<Activo> {
    private readonly filePath: string;
    private readonly sequenceFilePath: string;

    constructor(filePath: string = DEFAULT_DATA_FILE) {
        const assets = loadAssets(filePath);
        super(assets);
        this.filePath = filePath;
        this.sequenceFilePath = join(dirname(filePath), "activo-sequence.json");
        const highestId = assets.reduce((highest, asset) => Math.max(highest, asset.id), 0);
        loadLastId(this.sequenceFilePath, highestId);
    }

    obtenerSiguienteId(): number {
        const highestId = this.items.reduce((highest, asset) => Math.max(highest, asset.id), 0);
        const lastId = loadLastId(this.sequenceFilePath, highestId);
        const nextId = lastId + 1;
        if (!Number.isSafeInteger(nextId)) {
            throw new Error("No hay identificadores seguros disponibles para nuevos activos.");
        }
        saveLastId(this.sequenceFilePath, nextId);
        return nextId;
    }

    obtenerPorResponsable(idResponsable: number): Activo[] {
        return this.items.filter(activo => activo.idResponsable === idResponsable);
    }

    obtenerDisponibles(): Activo[] {
        return this.items.filter(activo => activo.condicion === EstadoActivo.Disponible);
    }

    obtenerPorArea(idArea: number): Activo[] {
        return this.items.filter(activo => activo.idArea === idArea);
    }

    crear(item: Activo): Activo {
        const creado = super.crear(item);
        try {
            this.guardar();
        } catch (error) {
            super.eliminar(item.id);
            throw error;
        }
        return creado;
    }

    actualizar(id: number, datosActualizados: Partial<Activo>): Activo {
        const actual = this.obtenerPorId(id);
        if (!actual) {
            return super.actualizar(id, datosActualizados);
        }

        const anterior = toActivoRecord(actual);
        try {
            const actualizado = super.actualizar(id, datosActualizados);
            this.guardar();
            return actualizado;
        } catch (error) {
            Object.assign(actual, anterior);
            throw error;
        }
    }

    eliminar(id: number): boolean {
        const actual = this.obtenerPorId(id);
        if (!actual) {
            return super.eliminar(id);
        }

        const indice = this.items.indexOf(actual);
        const eliminado = super.eliminar(id);
        if (!eliminado) {
            return false;
        }

        try {
            this.guardar();
        } catch (error) {
            this.items.splice(indice, 0, actual);
            throw error;
        }
        return true;
    }

    private guardar(): void {
        const tempPath = `${this.filePath}.${process.pid}.tmp`;
        const records = this.items.map(toActivoRecord);
        const content = `${JSON.stringify(records, null, 2)}\n`;

        try {
            writeFileSync(tempPath, content, "utf-8");
            renameSync(tempPath, this.filePath);
        } catch (error) {
            try {
                if (existsSync(tempPath)) {
                    unlinkSync(tempPath);
                }
            } catch {
                // Se conserva el error original de escritura.
            }
            throw new Error(`No se pudieron guardar los activos en "${this.filePath}": ${getErrorMessage(error)}`);
        }
    }
}
