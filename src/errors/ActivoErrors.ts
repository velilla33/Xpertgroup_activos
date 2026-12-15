export class ActivoNoEncontradoError extends Error {
    constructor(id: number) {
        super(`No existe un activo con el ID ${id}.`);
        this.name = "ActivoNoEncontradoError";
    }
}

export class ValidacionError extends Error {
    constructor(message: string) {
        super(message);
        this.name = "ValidacionError";
    }
}
