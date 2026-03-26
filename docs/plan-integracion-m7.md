# Plan de Integracion Portafolio M7 (PostgreSQL + pg + Sequelize)

## Objetivo
Migrar el backend actual (persistencia en `data/*.json` con `fs`) a una capa de datos en PostgreSQL, cumpliendo la pauta del Modulo 7: DML/TCL, API REST, Sequelize, codigos HTTP y vistas funcionales para compra.

## Requerimientos detectados desde `ejercicio.pdf`
1. Usar `pg` para conexion y consultas DML.
2. Implementar transacciones SQL (TCL) en `POST /venta`.
3. Servir API REST desde PostgreSQL.
4. Manejo de errores controlado (`try/catch`, respuestas claras).
5. Codigos HTTP correctos (`200/201/400/404/409/500`).
6. Usar ORM Sequelize para modelos/consultas.
7. Mantener vistas para interaccion de usuario (catalogo, carrito, compra).

## Diagnostico del estado actual (`portfolio-m7`)
- Backend Express + Handlebars: OK.
- API REST base: OK (rutas ya existen).
- Flujo carrito/compra frontend: OK.
- Persistencia: hoy en `fs` + JSON (NO cumple M7).
- Transacciones reales de BD: NO implementadas.
- Sequelize: NO implementado.

## Estrategia de integracion (sin romper frontend)
Mantener contratos HTTP actuales y reemplazar capa de persistencia por repositorios en PostgreSQL. Esto reduce cambios en UI y evita regresiones.

## Plan por fases

### Fase 1 - Base de datos y configuracion
- Instalar dependencias: `pg`, `sequelize`, `dotenv`, `pg-hstore`.
- Crear `src/config/env.js` para validar variables (`DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASS`).
- Crear conexiones:
  - `src/db/pool.js` (cliente `pg`, consultas parametrizadas).
  - `src/db/sequelize.js` (instancia Sequelize).
- Entregable: conexion a BD probada y script `npm run db:test`.

### Fase 2 - Modelo de datos (esquema SQL)
- Crear esquema minimo:
  - `productos(id UUID PK, nombre, precio, stock, img, descripcion, descripcion_larga, created_at, updated_at)`
  - `ventas(id UUID PK, fecha, subtotal, iva, total)`
  - `venta_items(id UUID PK, venta_id FK, producto_id FK, nombre, precio_unitario, cantidad, subtotal)`
- Crear script SQL inicial en `docs/sql/001_init.sql`.
- (Opcional recomendado) `docs/sql/002_seed.sql` para poblar productos iniciales.
- Entregable: BD lista para API.

### Fase 3 - Sequelize (requisito ORM)
- Crear modelos Sequelize:
  - `src/models/Producto.js`
  - `src/models/Venta.js`
  - `src/models/VentaItem.js`
  - `src/models/index.js` (asociaciones)
- Usar Sequelize para operaciones CRUD de productos y lectura de ventas.
- Entregable: endpoints funcionando con ORM.

### Fase 4 - `pg` + transaccion TCL en `POST /venta`
- Mantener `POST /venta` con transaccion manual via `pg`:
  - `BEGIN`
  - validacion de stock por item
  - descuento de stock (`UPDATE`)
  - insercion en `ventas` y `venta_items`
  - `COMMIT` o `ROLLBACK`
- Usar consultas parametrizadas (`$1, $2, ...`) para evidenciar prepared statements.
- Entregable: venta atomica y consistente (cumple TCL + pg).

### Fase 5 - Refactor de rutas/controladores
- Separar logica de `src/server.js` a capas:
  - `src/routes/*.js`
  - `src/controllers/*.js`
  - `src/services/*.js`
- Mantener respuestas HTTP ya usadas por frontend para no romper `public/assets/js/app.js`.
- Agregar validaciones de payload y errores uniformes (`{ error: string }`).
- Entregable: API limpia, mantenible, alineada a pauta.

### Fase 6 - Frontend y vistas
- Mantener HBS/JS actuales consumiendo `/productos` y `/venta`.
- Verificar post-compra: refresco de catalogo, stock y notificacion.
- Asegurar compatibilidad de campos (`descripcionLarga`, `galeria`, etc.).
- Entregable: UX intacta con backend en PostgreSQL.

### Fase 7 - Evidencias y entrega
- Actualizar `README.md`:
  - requisitos
  - variables de entorno
  - scripts
  - orden de ejecucion SQL
  - endpoints y ejemplos
- Crear `.env.example`.
- (Recomendado para pauta) agregar endpoint de evidencia raw con `pg`:
  - `GET /productos/raw` usando query parametrizada.
- Entregable: repo listo para Moodle/GitHub.

## Mapeo rapido pauta -> implementacion
- `pg` (3 pts): `src/db/pool.js` + consultas parametrizadas.
- TCL (2 pts): transaccion en `POST /venta` con `BEGIN/COMMIT/ROLLBACK`.
- REST sobre Postgres (3 pts): CRUD productos + ventas desde BD.
- Errores (1 pt): capa centralizada y mensajes controlados.
- HTTP codes (1 pt): mantener codigos actuales y validaciones.
- Sequelize (2 pts): modelos + operaciones ORM.
- Vistas (2 pts): mantener home/tienda/detalle/carrito funcionales.

## Riesgos y mitigaciones
- Riesgo: romper frontend por cambio de shape JSON.
  - Mitigacion: conservar contrato de respuesta actual.
- Riesgo: inconsistencia stock/venta.
  - Mitigacion: transaccion TCL y validacion de stock previa al descuento.
- Riesgo: errores por configuracion local de PostgreSQL.
  - Mitigacion: `.env.example`, script de prueba y SQL de inicializacion.

## Checklist de aceptacion
- [ ] API no usa `fs` para productos/ventas.
- [ ] `POST /venta` opera dentro de transaccion SQL.
- [ ] Hay uso comprobable de `pg` (consultas parametrizadas).
- [ ] Hay uso comprobable de Sequelize (modelos + CRUD).
- [ ] Frontend compra y descuenta stock correctamente.
- [ ] `README` + `.env.example` + SQL inicial listos para entrega.
