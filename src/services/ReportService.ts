import { EstadoActivo } from "../models/enums.js";
import type { Activo as ActivoContract } from "../interfaces/Activo.interface.js";
import type { EmployeeWithoutAssetsReport, InventoryByAreaReport } from "../interfaces/Report.interface.js";
import { calculateInventoryByArea, groupBy } from "../utils/Inventory.utils.js";
import { ActivoService } from "./ActivoService.js";
import { AreaRepository } from "../repositories/AreaRepository.js";
import { EmpleadoRepository } from "../repositories/EmpleadoRepository.js";

function isAssignedAsset(asset: ActivoContract): asset is ActivoContract & { idResponsable: number } {
    return asset.idResponsable !== null && asset.condicion === EstadoActivo.Asignado;
}

export class ReportService {
    constructor(
        private readonly activos: ActivoService,
        private readonly empleados: EmpleadoRepository,
        private readonly areas: AreaRepository
    ) {}

    valorInventarioPorArea(): InventoryByAreaReport[] {
        const assets = this.activos.listar();
        const totalsByArea = new Map(calculateInventoryByArea(assets));
        const areaIds = new Set([
            ...this.areas.obtenerTodos().map(area => area.id),
            ...totalsByArea.keys()
        ]);

        return [...areaIds]
            .sort((left, right) => left - right)
            .map(areaId => ({
                areaId,
                areaName: this.areas.obtenerPorId(areaId)?.nombre ?? `Área ${areaId}`,
                totalValue: totalsByArea.get(areaId) ?? 0
            }));
    }

    empleadosSinActivos(): EmployeeWithoutAssetsReport[] {
        const assignedAssets = this.activos.listar().filter(isAssignedAsset);
        const assetsByEmployee = groupBy(assignedAssets, asset => asset.idResponsable);

        return this.empleados.obtenerTodos()
            .filter(employee => !assetsByEmployee.has(employee.id))
            .map(employee => ({
                id: employee.id,
                nombre: employee.nombre,
                correo: employee.correo,
                cargo: employee.cargo,
                idArea: employee.idArea
            }));
    }
}
