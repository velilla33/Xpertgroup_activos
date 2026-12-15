import { existsSync, mkdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { DEMO_ACTIVOS } from "../data/DemoData.js";
import { ActivoService } from "./ActivoService.js";

const MINIMUM_DEMO_ASSETS = 12;
const SEED_STATE_FILE = fileURLToPath(new URL("../../src/data/demo-seed.json", import.meta.url));

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function wasSeedCompleted(filePath: string): boolean {
    if (!existsSync(filePath)) {
        return false;
    }

    let parsed: unknown;
    try {
        parsed = JSON.parse(readFileSync(filePath, "utf-8")) as unknown;
    } catch (error) {
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(`El marcador de datos demo está dañado: ${detail}`);
    }

    if (!isObject(parsed) || parsed.version !== 1 || typeof parsed.completed !== "boolean") {
        throw new Error("El marcador de datos demo tiene un formato inválido.");
    }
    return parsed.completed;
}

export function initializeDemoAssets(service: ActivoService): void {
    if (wasSeedCompleted(SEED_STATE_FILE)) {
        return;
    }

    const existingAssets = service.listar();
    const existingSerials = new Set(existingAssets.map(asset => asset.serial));
    let assetCount = existingAssets.length;

    for (const payload of DEMO_ACTIVOS) {
        if (assetCount >= MINIMUM_DEMO_ASSETS) {
            break;
        }
        if (existingSerials.has(payload.serial)) {
            continue;
        }

        service.crear(payload);
        existingSerials.add(payload.serial);
        assetCount += 1;
    }

    if (assetCount < MINIMUM_DEMO_ASSETS) {
        throw new Error(`No se pudo completar el mínimo de ${MINIMUM_DEMO_ASSETS} activos demo.`);
    }

    const tempPath = `${SEED_STATE_FILE}.${process.pid}.tmp`;
    try {
        mkdirSync(dirname(SEED_STATE_FILE), { recursive: true });
        writeFileSync(tempPath, `${JSON.stringify({ version: 1, completed: true }, null, 2)}\n`, "utf-8");
        renameSync(tempPath, SEED_STATE_FILE);
    } catch (error) {
        try {
            if (existsSync(tempPath)) {
                unlinkSync(tempPath);
            }
        } catch {
            // Preserve the original marker write error.
        }
        const detail = error instanceof Error ? error.message : String(error);
        throw new Error(`No se pudo guardar el marcador de datos demo: ${detail}`);
    }
}
