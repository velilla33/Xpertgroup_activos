# XpertGroup Activos

## Descripción

API REST para registrar, consultar, actualizar y eliminar activos tecnológicos de XpertGroup. Los activos se guardan en JSON; el proyecto también incluye datos de demostración, reportes por área y empleados sin activos asignados.

## Tecnologías

- Node.js y TypeScript con `strict: true`
- Express 5
- `tsx` para desarrollo con recarga
- Archivos JSON para persistir activos e identificadores

## Instalación y ejecución

Requiere Node.js y npm instalados.

```powershell
npm install
npm run dev
```

El servidor usa `PORT` si está definido y, de lo contrario, escucha en `http://localhost:3000`.

Para compilar y ejecutar JavaScript:

```powershell
npm run build
npm run start
```

Para comprobar tipos:

```powershell
npm run typecheck
```

En el primer inicio se agregan datos de ejemplo solo si faltan activos para alcanzar el mínimo de 12. La inicialización se marca en `src/data/demo-seed.json`; reiniciar el servidor no borra ni vuelve a crear registros demo que hayan sido eliminados. Los activos y la secuencia de IDs se guardan en `src/data/activos.json` y `src/data/activo-sequence.json`.

## Endpoints

Todas las respuestas usan el formato `ApiResponse<T>`:

```json
{
  "success": true,
  "message": "...",
  "data": {}
}
```

Los errores devuelven `success: false`, `data: null` y detalles en `errors`.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/activos` | Lista activos |
| GET | `/api/activos/:id` | Consulta un activo |
| POST | `/api/activos` | Crea un activo; el ID se genera automáticamente |
| PUT | `/api/activos/:id` | Reemplaza un activo y requiere el payload completo |
| DELETE | `/api/activos/:id` | Elimina un activo |
| GET | `/api/reportes/valor-por-area` | Valor total del inventario por área |
| GET | `/api/reportes/empleados-sin-activos` | Empleados sin activos asignados |

Ejemplo de creación:

```powershell
$body = @{
  nombre = "Celular de pruebas"
  tipo = "Celular"
  condicion = "Disponible"
  serial = "XPG-MOV-100"
  valorCompra = 850000
  idResponsable = $null
  idArea = 1
} | ConvertTo-Json

$created = Invoke-RestMethod -Method Post -Uri http://localhost:3000/api/activos -ContentType "application/json" -Body $body
```

Ejemplos de consultas y cambios:

```powershell
# Listar y consultar por ID
Invoke-RestMethod http://localhost:3000/api/activos
$assetId = $created.data.id
Invoke-RestMethod "http://localhost:3000/api/activos/$assetId"

# PUT reemplaza el recurso y requiere todos los campos
$updateBody = @{
  nombre = "Celular de pruebas actualizado"
  tipo = "Celular"
  condicion = "Disponible"
  serial = "XPG-MOV-100"
  valorCompra = 900000
  idResponsable = $null
  idArea = 1
} | ConvertTo-Json
Invoke-RestMethod -Method Put -Uri "http://localhost:3000/api/activos/$assetId" -ContentType "application/json" -Body $updateBody

# Eliminar por ID
Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/api/activos/$assetId"
```

Ejemplos de consulta de reportes:

```powershell
Invoke-RestMethod http://localhost:3000/api/reportes/valor-por-area
Invoke-RestMethod http://localhost:3000/api/reportes/empleados-sin-activos
```

## Estructura de carpetas

```text
src/
  config/          Configuración de la aplicación
  controllers/     Adaptación HTTP y respuestas JSON
  data/            Datos persistidos y datos demo
  decorators/      Decoradores y auditoría
  errors/          Errores de dominio
  interfaces/      Contratos y respuestas tipadas
  mappers/         Conversión de modelos a registros JSON
  models/          Entidades, enums y tipos
  repositories/    Acceso y persistencia de datos
  routes/          Rutas Express
  services/        Lógica de negocio y reportes
  utils/           Funciones genéricas y cálculos de inventario
  validations/     Validaciones reutilizables
  app.ts           Configuración Express
  server.ts        Inicio del servidor
  index.ts         Barrel exports
```

## Funcionalidades principales

- CRUD de activos con validación en tiempo de ejecución.
- Persistencia atómica en JSON, reconstrucción de instancias y secuencia de IDs que sobrevive a reinicios.
- Datos demo: seis empleados (incluye Juan Velilla, Andrea Orozco y Lina Gallego), tres áreas y al menos doce activos.
- Reporte del valor por área y reporte de empleados sin activos asignados.
- Respuestas JSON tipadas y manejo de errores HTTP 400, 404 y 500.
- Modelos orientados a objetos, repositorio genérico, namespace de validaciones y decoradores.
