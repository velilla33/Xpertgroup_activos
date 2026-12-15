import { Repository } from "./Repository.js";
import type { Area } from "../interfaces/Area.interface.js";

export class AreaRepository extends Repository<Area> {
    constructor(datosIniciales: Area[] = []) {
        super(datosIniciales);
    }
}
