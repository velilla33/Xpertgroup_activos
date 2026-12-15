
import type { Activo } from "../interfaces/Activo.interface.js";
import { TipoActivo, EstadoActivo } from "../models/enums.js";
import type {
    AssetStatus,
    AssetType,
    InventoryFilter,
    InventorySummary,
    InventoryPreview
} from "../models/Types.js";

// Filtrar activos usando una función personalizada y estados opcionales.
export function filterInventory(
    assets: Activo[],
    filter: InventoryFilter = () => true,
    ...conditions: EstadoActivo[]
): Activo[] {
    return assets.filter(asset => {
        const matchesFilter = filter(asset);

        const matchesCondition =
            conditions.length === 0 ||
            conditions.includes(asset.condicion);

        return matchesFilter && matchesCondition;
    });
}

// Buscar activos por estado.
export function getAssetsByStatus(
    assets: Activo[],
    status: AssetStatus
): Activo[] {
    if (status === "Todos") {
        return [...assets];
    }

    return assets.filter(asset => asset.condicion === status);
}

// Buscar activos por tipo.
export function getAssetsByType(
    assets: Activo[],
    type: AssetType
): Activo[] {
    if (type === "Todos") {
        return [...assets];
    }

    return assets.filter(asset => asset.tipo === type);
}

// Buscar activos por varios tipos usando parámetros rest.
export function getAssetsByTypes(
    assets: Activo[],
    ...types: TipoActivo[]
): Activo[] {
    return assets.filter(asset => types.includes(asset.tipo));
}

// Calcular el valor total del inventario.
// El parámetro areaId es opcional.
export function groupBy<T, Key extends PropertyKey>(
    items: readonly T[],
    keySelector: (item: T) => Key
): Map<Key, T[]> {
    const groups = new Map<Key, T[]>();

    for (const item of items) {
        const key = keySelector(item);
        const group = groups.get(key);
        if (group) {
            group.push(item);
        } else {
            groups.set(key, [item]);
        }
    }

    return groups;
}

export function calculateInventoryValue(
    assets: Activo[],
    areaId?: number
): number {
    let totalValue = 0;

    for (const asset of assets) {
        const { valorCompra, idArea } = asset;

        if (areaId === undefined || idArea === areaId) {
            totalValue += valorCompra;
        }
    }

    return totalValue;
}

// Calcular el valor del inventario por área.
export function calculateInventoryByArea(
    assets: Activo[]
): InventorySummary[] {
    const groups = groupBy(assets, asset => asset.idArea);
    const summaries: InventorySummary[] = [];

    for (const [areaId, areaAssets] of groups) {
        const totalValue = areaAssets.reduce(
            (total, asset) => total + asset.valorCompra,
            0
        );
        summaries.push([areaId, totalValue]);
    }

    return summaries;
}

// Obtener el primer activo y los demás mediante desestructuración.
export function getInventoryPreview(
    assets: Activo[]
): InventoryPreview {
    const [firstAsset, ...remainingAssets] = assets;

    return [firstAsset, remainingAssets];
}

// Obtener los activos disponibles.
export function getAvailableAssets(assets: Activo[]): Activo[] {
    return assets.filter(
        asset => asset.condicion === EstadoActivo.Disponible
    );
}
