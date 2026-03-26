# Portafolio M8 - E-Commerce RESTful + JWT + PostgreSQL

Proyecto final del modulo 8: API RESTful en Node.js/Express conectada a PostgreSQL, con autenticacion JWT, carrito protegido, upload de archivos y frontend SSR (Handlebars + Bootstrap + Fetch).

## Stack

- Node.js + Express
- PostgreSQL (`pg`)
- JWT (`jsonwebtoken`)
- Hash de contrasenas (`bcryptjs`)
- Upload (`multer`)
- Handlebars + Bootstrap + Fetch

## Requisitos

- Node.js 18+
- PostgreSQL 13+

## Instalacion

```bash
npm install
```

## Variables de entorno

Crear `.env` desde `.env.example`.

```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=ecommerce
DB_USER=postgres
DB_PASS=postgres
DB_SSL=false
JWT_SECRET=super_secret_change_me
JWT_EXPIRES_IN=2h
MAX_UPLOAD_SIZE_MB=3
```

## Scripts

```bash
npm run dev      # nodemon
npm start        # node
npm run db:test  # prueba conexion a DB
npm run db:init  # crea/actualiza schema + seed
```

## Base de datos

Tablas implementadas:

- `users (id, username, email, password_hash)`
- `products (id, name, description, price, image, gallery)`
- `cart_items (id, user_id, product_id, quantity)`

Inicializacion:

```bash
npm run db:test
npm run db:init
```

## Ejecutar proyecto

```bash
npm run dev
```

Servidor: `http://localhost:3000`

## Rutas frontend

- `GET /` inicio
- `GET /tienda` catalogo
- `GET /producto/:id` detalle con carrusel/galeria
- `GET /login` registro + login
- `GET /carrito` carrito del usuario autenticado

## Tabla de endpoints API

| Metodo | Endpoint | JWT | Codigo esperado | Body ejemplo |
|---|---|---|---|---|
| POST | `/api/auth/register` | No | `201` | `{ "username": "ana", "email": "ana@mail.com", "password": "secret123" }` |
| POST | `/api/auth/login` | No | `200` | `{ "identifier": "ana", "password": "secret123" }` |
| GET | `/api/auth/me` | Si | `200` | - |
| GET | `/api/products` | No | `200` | - |
| POST | `/api/products` | Si | `201` | `{ "name": "Polera", "description": "Oversize", "price": 19990, "image": "img/6.png", "gallery": ["img/6.png","img/5.png"] }` |
| PUT | `/api/products/:id` | Si | `200` | `{ "name": "Polera 2", "description": "Nueva", "price": 20990, "image": "img/7.png", "gallery": ["img/7.png"] }` |
| DELETE | `/api/products/:id` | Si | `200` | - |
| POST | `/api/cart` | Si | `201` | `{ "productId": "uuid", "quantity": 1 }` |
| GET | `/api/cart` | Si | `200` | - |
| DELETE | `/api/cart/:productId` | Si | `200` | - |
| POST | `/api/upload` | Si | `201` | `form-data: imagen=<archivo>` |

## Header de autenticacion

```http
Authorization: Bearer <token>
```

## Codigos HTTP usados

- `200 OK`
- `201 Created`
- `400 Bad Request`
- `401 Unauthorized`
- `404 Not Found`
- `500 Internal Server Error`

## Notas de UI y assets

- Se mantiene la identidad visual del proyecto.
- Imagenes de vistas (home/tienda/producto/carrito/login) disponibles en `public/img`.
- La galeria de producto usa `products.gallery` (JSON).
- Uploads se guardan en `public/uploads`.
