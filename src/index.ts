export {
    AuditAction,
    RegisterModel,
    TrackMethod,
    getAuditRecords,
    getRegisteredModels
} from "./decorators/Decorators.js";
export type { AuditRecord } from "./decorators/Decorators.js";

export { default } from "./config/AppConfig.js";
export { AppConfig } from "./config/AppConfig.js";

export type { Activo as ActivoContract } from "./interfaces/Activo.interface.js";
export type { Area as AreaContract } from "./interfaces/Area.interface.js";
export type { Asignacion as AsignacionContract } from "./interfaces/Asignacion.interface.js";
export type { Empleado as EmpleadoContract } from "./interfaces/Empleado.interface.js";
export type { ActivoPayload, ActivoRecord } from "./interfaces/ActivoPayload.interface.js";
export type { ApiResponse } from "./interfaces/ApiResponse.interface.js";
export type { EmployeeWithoutAssetsReport, InventoryByAreaReport } from "./interfaces/Report.interface.js";

export { Activo } from "./models/Activo.js";
export { Area } from "./models/Area.js";
export { Asignacion } from "./models/Asignacion.js";
export { Empleado } from "./models/Empleado.js";
export { Persona } from "./models/Persona.js";
export { EstadoActivo, TipoActivo } from "./models/enums.js";
export type {
    AssetStatus,
    AssetType,
    InventoryFilter,
    InventoryPreview,
    InventorySummary
} from "./models/Types.js";

export { ActivoNoEncontradoError, ValidacionError } from "./errors/ActivoErrors.js";
export { toActivoRecord } from "./mappers/ActivoMapper.js";
export { Repository } from "./repositories/Repository.js";
export { ActivoRepository } from "./repositories/ActivoRepository.js";
export { AreaRepository } from "./repositories/AreaRepository.js";
export { AsignacionRepository } from "./repositories/AsignacionRepository.js";
export { EmpleadoRepository } from "./repositories/EmpleadoRepository.js";
export { ActivoService } from "./services/ActivoService.js";
export { ReportService } from "./services/ReportService.js";
export { ActivoController } from "./controllers/ActivoController.js";
export { ReportController } from "./controllers/ReportController.js";
export { createActivoRouter } from "./routes/activo.routes.js";
export { createReportRouter } from "./routes/report.routes.js";

export { Validations } from "./validations/Validations.js";

export {
    calculateInventoryByArea,
    calculateInventoryValue,
    filterInventory,
    getAvailableAssets,
    getAssetsByStatus,
    getAssetsByType,
    getAssetsByTypes,
    getInventoryPreview,
    groupBy
} from "./utils/Inventory.utils.js";
