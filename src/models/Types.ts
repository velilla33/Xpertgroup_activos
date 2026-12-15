
import type { Activo } from "../interfaces/Activo.interface.js";
import type { TipoActivo, EstadoActivo } from "./enums.js";

// Tipo de unión para permitir un estado específico o todos.
export type AssetStatus = EstadoActivo | "Todos";

// Tipo de unión para permitir un tipo específico o todos.
export type AssetType = TipoActivo | "Todos";

// Tipo función para filtrar activos.
export type InventoryFilter = (asset: Activo) => boolean;

// Tupla para representar el valor del inventario por área.
export type InventorySummary = [
    areaId: number,
    totalValue: number
];

// Tupla para mostrar una vista previa del inventario.
export type InventoryPreview = [
    firstAsset: Activo | undefined,
    remainingAssets: Activo[]
];
