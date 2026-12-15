import { Router } from "express";
import { ReportController } from "../controllers/ReportController.js";

export function createReportRouter(controller: ReportController): Router {
    const router = Router();

    router.get("/valor-por-area", controller.valorInventarioPorArea);
    router.get("/empleados-sin-activos", controller.empleadosSinActivos);

    return router;
}
