export interface InventoryByAreaReport {
    areaId: number;
    areaName: string;
    totalValue: number;
}

export interface EmployeeWithoutAssetsReport {
    id: number;
    nombre: string;
    correo: string;
    cargo: string;
    idArea: number;
}
