import { Area } from "../models/Area.js";
import { Empleado } from "../models/Empleado.js";
import { EstadoActivo, TipoActivo } from "../models/enums.js";
import type { ActivoPayload } from "../interfaces/ActivoPayload.interface.js";

export const DEMO_AREAS = [
    new Area(1, "Tecnología", "Soporte, equipos y plataformas."),
    new Area(2, "Finanzas", "Administración financiera y contable."),
    new Area(3, "Operaciones", "Operación diaria de la compañía.")
];

export const DEMO_EMPLEADOS = [
    new Empleado(1, "Juan Velilla", "juan.velilla@xpertgroup.com", "Analista de soporte", 1),
    new Empleado(2, "Andrea Orozco", "andrea.orozco@xpertgroup.com", "Desarrolladora", 1),
    new Empleado(3, "Lina Gallego", "lina.gallego@xpertgroup.com", "Analista financiera", 2),
    new Empleado(4, "Carlos Rojas", "carlos.rojas@xpertgroup.com", "Coordinador financiero", 2),
    new Empleado(5, "Mateo Torres", "mateo.torres@xpertgroup.com", "Ingeniero de operaciones", 3),
    new Empleado(6, "Sara Gómez", "sara.gomez@xpertgroup.com", "Auxiliar de operaciones", 3)
];

export const DEMO_ACTIVOS: ActivoPayload[] = [
    { nombre: "Portátil de Juan", tipo: TipoActivo.Computador, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-001", valorCompra: 4200000, idResponsable: 1, idArea: 1 },
    { nombre: "Monitor de Juan", tipo: TipoActivo.Monitor, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-002", valorCompra: 850000, idResponsable: 1, idArea: 1 },
    { nombre: "Celular de Andrea", tipo: TipoActivo.Celular, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-003", valorCompra: 1500000, idResponsable: 2, idArea: 1 },
    { nombre: "Licencia de desarrollo de Andrea", tipo: TipoActivo.Licencia, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-004", valorCompra: 1200000, idResponsable: 2, idArea: 1 },
    { nombre: "Portátil de Lina", tipo: TipoActivo.Computador, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-005", valorCompra: 4500000, idResponsable: 3, idArea: 2 },
    { nombre: "Monitor de Lina", tipo: TipoActivo.Monitor, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-006", valorCompra: 900000, idResponsable: 3, idArea: 2 },
    { nombre: "Licencia financiera", tipo: TipoActivo.Licencia, condicion: EstadoActivo.Disponible, serial: "DEMO-XPG-007", valorCompra: 800000, idResponsable: null, idArea: 2 },
    { nombre: "Teclado de repuesto", tipo: TipoActivo.Teclado, condicion: EstadoActivo.Disponible, serial: "DEMO-XPG-008", valorCompra: 120000, idResponsable: null, idArea: 2 },
    { nombre: "Impresora de Mateo", tipo: TipoActivo.Impresora, condicion: EstadoActivo.Asignado, serial: "DEMO-XPG-009", valorCompra: 1100000, idResponsable: 5, idArea: 3 },
    { nombre: "Portátil disponible", tipo: TipoActivo.Computador, condicion: EstadoActivo.Disponible, serial: "DEMO-XPG-010", valorCompra: 3900000, idResponsable: null, idArea: 3 },
    { nombre: "Celular disponible", tipo: TipoActivo.Celular, condicion: EstadoActivo.Disponible, serial: "DEMO-XPG-011", valorCompra: 1400000, idResponsable: null, idArea: 3 },
    { nombre: "Licencia disponible", tipo: TipoActivo.Licencia, condicion: EstadoActivo.Disponible, serial: "DEMO-XPG-012", valorCompra: 950000, idResponsable: null, idArea: 3 }
];
