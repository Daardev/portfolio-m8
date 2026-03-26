# Cierre Portafolio M7 - Checklist 100%

## Cumplimiento de requerimientos

- [x] API REST sobre PostgreSQL (no usa `fs` para productos/ventas).
- [x] Uso de `pg` con consultas parametrizadas (`$1`, `$2`, ...).
- [x] Uso de Sequelize con modelos y relaciones.
- [x] Transaccion TCL en `POST /venta` con `BEGIN/COMMIT/ROLLBACK`.
- [x] Manejo de errores con respuestas controladas.
- [x] Codigos HTTP esperados (`200/201/400/404/409/500`).
- [x] Flujo cliente (catalogo/carrito/compra) mantenido sin cambios de UI.

## Evidencias tecnicas

- Conexion DB:
  - `npm run db:test` OK (`pg` + Sequelize).
- Inicializacion DB:
  - `npm run db:init` OK (schema + seed).
- Pruebas HTTP smoke:
  - `GET /productos` => `200`
  - `POST /producto` invalido => `400`
  - `POST /producto` valido => `201`
  - `POST /producto` duplicado => `409`
  - `GET /producto/:id` inexistente => `404`
  - `POST /venta` valido => `201`
  - `POST /venta` stock insuficiente => `409`
  - `GET /ventas` => `200`

## Archivos clave de entrega

- Backend principal: `src/server.js`
- Modelos Sequelize:
  - `src/models/Producto.js`
  - `src/models/Venta.js`
  - `src/models/VentaItem.js`
  - `src/models/index.js`
- DB config:
  - `src/config/env.js`
  - `src/db/pool.js`
  - `src/db/sequelize.js`
- Scripts:
  - `src/scripts/db-test.js`
  - `src/scripts/db-init.js`
- SQL:
  - `docs/sql/001_init.sql`
  - `docs/sql/002_seed.sql`
- Documentacion:
  - `README.md`

## Estado final

Proyecto listo para ejecucion y evaluacion de Portafolio M7.
