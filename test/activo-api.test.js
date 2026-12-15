import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve, sep } from "node:path";
import { once } from "node:events";
import test from "node:test";
import { createApp } from "../dist/app.js";
import { DEMO_ACTIVOS } from "../dist/data/DemoData.js";
import { EstadoActivo, TipoActivo } from "../dist/models/enums.js";
import { ActivoRepository } from "../dist/repositories/ActivoRepository.js";
import { ActivoService } from "../dist/services/ActivoService.js";

test("API REST de activos, reportes y persistencia", async () => {
  const tempDirectory = mkdtempSync(join(tmpdir(), "xpertgroup-test-"));
  const dataPath = join(tempDirectory, "activos.json");
  let server;

  const startServer = async (service) => {
    server = createApp(service).listen(0);
    await once(server, "listening");
    const address = server.address();
    assert.ok(address && typeof address === "object");
    return `http://127.0.0.1:${address.port}`;
  };

  const stopServer = async () => {
    if (server) {
      server.close();
      await once(server, "close");
      server = undefined;
    }
  };

  const request = async (base, path, method = "GET", body, raw = false) => {
    const response = await fetch(`${base}${path}`, {
      method,
      headers: body === undefined ? undefined : { "content-type": "application/json" },
      body: body === undefined ? undefined : raw ? body : JSON.stringify(body)
    });
    return { status: response.status, body: await response.json() };
  };

  try {
    let service = new ActivoService(new ActivoRepository(dataPath));
    for (const payload of DEMO_ACTIVOS) service.crear(payload);
    let base = await startServer(service);

    const list = await request(base, "/api/activos");
    assert.equal(list.status, 200);
    assert.equal(list.body.data.length, 12);
    assert.equal((await request(base, "/api/activos/1")).status, 200);

    const areaReport = await request(base, "/api/reportes/valor-por-area");
    assert.deepEqual(areaReport.body.data.map((area) => area.totalValue), [7750000, 6320000, 7350000]);
    assert.equal(areaReport.body.data[0].areaName, "Tecnolog\u00eda");

    const employeesReport = await request(base, "/api/reportes/empleados-sin-activos");
    assert.deepEqual(
      employeesReport.body.data.map((employee) => employee.nombre).sort(),
      ["Carlos Rojas", "Sara G\u00f3mez"]
    );

    assert.equal((await request(base, "/api/activos", "POST", {
      ...DEMO_ACTIVOS[0], serial: "TEST-INVALID", valorCompra: -1
    })).status, 400);
    assert.equal((await request(base, "/api/activos", "POST", "{", true)).status, 400);
    assert.equal((await request(base, "/api/activos/9999")).status, 404);
    assert.equal((await request(base, "/api/ruta-inexistente")).status, 404);

    const created = await request(base, "/api/activos", "POST", {
      nombre: "Activo temporal de prueba",
      tipo: TipoActivo.Celular,
      condicion: EstadoActivo.Disponible,
      serial: "TEST-CRUD-001",
      valorCompra: 850000,
      idResponsable: null,
      idArea: 1
    });
    assert.equal(created.status, 201);
    const createdId = created.body.data.id;

    const updated = await request(base, `/api/activos/${createdId}`, "PUT", {
      nombre: "Activo temporal actualizado",
      tipo: TipoActivo.Celular,
      condicion: EstadoActivo.Disponible,
      serial: "TEST-CRUD-001",
      valorCompra: 900000,
      idResponsable: null,
      idArea: 1
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.body.data.valorCompra, 900000);
    assert.equal((await request(base, `/api/activos/${createdId}`, "DELETE")).status, 200);
    await stopServer();

    service = new ActivoService(new ActivoRepository(dataPath));
    const highestOne = service.crear({
      nombre: "Activo temporal alto 1", tipo: TipoActivo.Monitor, condicion: EstadoActivo.Disponible,
      serial: "TEST-HIGH-001", valorCompra: 10, idResponsable: null, idArea: 1
    });
    const highestTwo = service.crear({
      nombre: "Activo temporal alto 2", tipo: TipoActivo.Monitor, condicion: EstadoActivo.Disponible,
      serial: "TEST-HIGH-002", valorCompra: 10, idResponsable: null, idArea: 1
    });
    assert.ok(highestTwo.id > highestOne.id);
    service.eliminar(highestTwo.id);
    await stopServer();

    service = new ActivoService(new ActivoRepository(dataPath));
    base = await startServer(service);
    const afterRestart = await request(base, "/api/activos", "POST", {
      nombre: "Activo persistido tras reinicio",
      tipo: TipoActivo.Licencia,
      condicion: EstadoActivo.Disponible,
      serial: "TEST-RESTART-001",
      valorCompra: 120000,
      idResponsable: null,
      idArea: 1
    });
    assert.equal(afterRestart.status, 201);
    assert.equal(afterRestart.body.data.id, highestTwo.id + 1);

    const finalList = await request(base, "/api/activos");
    const ids = finalList.body.data.map((asset) => asset.id);
    assert.equal(new Set(ids).size, ids.length);
    assert.ok(JSON.parse(readFileSync(dataPath, "utf8")).some((asset) => asset.serial === "TEST-RESTART-001"));
  } finally {
    await stopServer();
    const safePath = resolve(tempDirectory);
    assert.ok(safePath.startsWith(resolve(tmpdir()) + sep));
    rmSync(safePath, { recursive: true, force: true });
  }
});
