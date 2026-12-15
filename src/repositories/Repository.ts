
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
        const actual = this.obtenerPorId(id);

        if (!actual) {
            throw new Error(`No existe un registro con el ID ${id}`);
        }

        Object.assign(actual, datosActualizados, { id });

        return actual;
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
