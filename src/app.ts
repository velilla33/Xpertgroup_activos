import express from "express";
import type { ErrorRequestHandler, RequestHandler } from "express";
import type { ApiResponse } from "./interfaces/ApiResponse.interface.js";
import { ActivoNoEncontradoError, ValidacionError } from "./errors/ActivoErrors.js";
import { ActivoController } from "./controllers/ActivoController.js";
import { ActivoRepository } from "./repositories/ActivoRepository.js";
import { createActivoRouter } from "./routes/activo.routes.js";
import { ActivoService } from "./services/ActivoService.js";

function isObject(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null;
}

function errorResponse(message: string): ApiResponse<null> {
    return { success: false, message, data: null, errors: [message] };
}

const notFoundHandler: RequestHandler = (_request, response) => {
    response.status(404).json(errorResponse("La ruta solicitada no existe."));
};

const errorHandler: ErrorRequestHandler = (error: unknown, _request, response, _next) => {
    if (error instanceof ValidacionError) {
        response.status(400).json(errorResponse(error.message));
        return;
    }

    if (error instanceof ActivoNoEncontradoError) {
        response.status(404).json(errorResponse(error.message));
        return;
    }

    if (isObject(error) && error.status === 400 && error.type === "entity.parse.failed") {
        response.status(400).json(errorResponse("El cuerpo JSON de la solicitud no es valido."));
        return;
    }

    console.error(error);
    response.status(500).json(errorResponse("Error interno del servidor."));
};

export function createApp(service: ActivoService = new ActivoService(new ActivoRepository())) {
    const app = express();
    const controller = new ActivoController(service);

    app.use(express.json());
    app.use("/api/activos", createActivoRouter(controller));
    app.use(notFoundHandler);
    app.use(errorHandler);

    return app;
}

const app = createApp();

export { app };
export default app;
