import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiResponse } from "./interfaces/ApiResponse.interface.js";
import { ActivoNoEncontradoError, ValidacionError } from "./errors/ActivoErrors.js";
import { ActivoController } from "./controllers/ActivoController.js";
import { ReportController } from "./controllers/ReportController.js";
import { AreaRepository } from "./repositories/AreaRepository.js";
import { ActivoRepository } from "./repositories/ActivoRepository.js";
import { EmpleadoRepository } from "./repositories/EmpleadoRepository.js";
import { createActivoRouter } from "./routes/activo.routes.js";
import { createReportRouter } from "./routes/report.routes.js";
import { ActivoService } from "./services/ActivoService.js";
import { initializeDemoAssets } from "./services/DemoDataService.js";
import { ReportService } from "./services/ReportService.js";
import { DEMO_AREAS, DEMO_EMPLEADOS } from "./data/DemoData.js";

type ActivoDomainError = ActivoNoEncontradoError | ValidacionError;

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isActivoDomainError(error: unknown): error is ActivoDomainError {
    return error instanceof ValidacionError || error instanceof ActivoNoEncontradoError;
}

function assertNever(value: never): never {
    throw new Error(`Error de dominio sin manejar: ${String(value)}`);
}

function mapDomainError(error: ActivoDomainError): { status: number; message: string } {
    if (error instanceof ValidacionError) {
        return { status: 400, message: error.message };
    }
    if (error instanceof ActivoNoEncontradoError) {
        return { status: 404, message: error.message };
    }
    return assertNever(error);
}

function errorResponse(message: string): ApiResponse<null> {
    return { success: false, message, data: null, errors: [message] };
}

const notFoundHandler: RequestHandler = (_request, response) => {
    response.status(404).json(errorResponse("La ruta solicitada no existe."));
};

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    if (isActivoDomainError(error)) {
        const mapped = mapDomainError(error);
        response.status(mapped.status).json(errorResponse(mapped.message));
        return;
    }

    if (isObject(error) && error.status === 400 && error.type === "entity.parse.failed") {
        response.status(400).json(errorResponse("El cuerpo JSON de la solicitud no es válido."));
        return;
    }

    console.error(error);
    response.status(500).json(errorResponse("Error interno del servidor."));
};

export function createApp(service?: ActivoService) {
    const activoService = service ?? new ActivoService(new ActivoRepository());
    if (!service) {
        initializeDemoAssets(activoService);
    }

    const empleados = new EmpleadoRepository([...DEMO_EMPLEADOS]);
    const areas = new AreaRepository([...DEMO_AREAS]);
    const reportService = new ReportService(activoService, empleados, areas);
    const app = express();

    app.use(express.json());
    app.use("/api/activos", createActivoRouter(new ActivoController(activoService)));
    app.use("/api/reportes", createReportRouter(new ReportController(reportService)));
    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
}

const app = createApp();

export { app };
export default app;
