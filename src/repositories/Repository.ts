
export class Repository<T extends { id: number }> {
    protected items: T[];

    constructor(datosIniciales: T[] = []) {
        this.items = datosIniciales;
    }

    obtenerTodos(): T[] {
        return [...this.items];
    }

    obtenerPorId(id: number): T | undefined {
        return this.items.find(item => item.id === id);
    }

    crear(item: T): T {
        const existe = this.obtenerPorId(item.id);

        if (existe) {
            throw new Error(`Ya existe un registro con el ID ${item.id}`);
        }

        this.items.push(item);
        return item;
    }

    actualizar(id: number, datosActualizados: Partial<T>): T {
        const indice = this.items.findIndex(item => item.id === id);

        if (indice === -1) {
            throw new Error(`No existe un registro con el ID ${id}`);
        }

        const actual = this.items[indice];

        if (!actual) {
            throw new Error("No se pudo encontrar el registro");
        }

        const actualizado = { ...actual, ...datosActualizados, id };

        this.items[indice] = actualizado;

        return actualizado;
    }

    eliminar(id: number): boolean {
        const indice = this.items.findIndex(item => item.id === id);

        if (indice === -1) {
            return false;
        }

        this.items.splice(indice, 1);
        return true;
    }
}
