import type { RequestHandler } from "express";
import type { ApiResponse } from "../interfaces/ApiResponse.interface.js";
import type { EmployeeWithoutAssetsReport, InventoryByAreaReport } from "../interfaces/Report.interface.js";
import { ReportService } from "../services/ReportService.js";

type ReportHandler<T> = RequestHandler<Record<string, string>, ApiResponse<T>, unknown>;

export class ReportController {
    constructor(private readonly service: ReportService) {}

    valorInventarioPorArea: ReportHandler<InventoryByAreaReport[]> = (_request, response) => {
        response.status(200).json({
            success: true,
            message: "Valor del inventario por área.",
            data: this.service.valorInventarioPorArea()
        });
    };

    empleadosSinActivos: ReportHandler<EmployeeWithoutAssetsReport[]> = (_request, response) => {
        response.status(200).json({
            success: true,
            message: "Empleados sin activos asignados.",
            data: this.service.empleadosSinActivos()
        });
    };
}
