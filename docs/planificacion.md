Ejercicio Práctico - Desarrollo Portafolio Módulo 6: Backend REST con Node.js/Express, manejo de archivos (File System) y estados HTTP
Portafolio — Módulo 6
Backend REST con Node.js/Express, manejo de archivos (File System) y estados HTTP

Introducción y objetivo
Esta actividad forma parte de tu Portafolio del curso PF1163. El objetivo es implementar un backend REST (API RESTful) en Node.js + Express que se comunique con tu frontend e-commerce del módulo anterior, utilizando el módulo File System (fs) para persistir datos en archivos JSON. Se evaluará el uso correcto de verbos HTTP, códigos de estado, manejo de errores y paquetes de npm.

Descripción de la actividad
1) API REST (endpoints)
Implementa las siguientes rutas:

GET /: sirve la aplicación cliente (página principal).

POST /producto: registra un nuevo producto y lo almacena.

GET /productos: retorna todos los productos con su inventario/stock.

PUT /producto: actualiza datos de un producto existente.

DELETE /producto: elimina un producto por id.

POST /venta: registra una nueva venta (actualiza inventario).

GET /ventas: retorna todas las ventas guardadas en ventas.json.

La compra desde el carrito debe:

calcular montos,

registrar la venta en ventas.json,

descontar stock en productos.json.

2) Interfaz de usuario (frontend)
Adapta las vistas para mostrar productos, carrito y confirmación de compra. El botón “Comprar ahora” debe generar una petición POST al backend para registrar la venta y actualizar el inventario.

Requerimientos por evaluar (pauta)
File System (fs) para manipulación de archivos en el servidor. (3 pts)

Manejo de errores con try/catch y respuestas claras. (1 pt)

POST /venta (sin payload adicional desde el botón “Comprar ahora”):

ejecuta lógica asíncrona que guarda la venta en ventas.json,

id de la venta generado con UUID (uuid). (2 pts)

API REST con las rutas:

GET /productos, POST /productos, PUT /producto, DELETE /producto, GET /ventas.

tras una venta, recalcular/actualizar inventario. (3 pts)

Códigos de estado HTTP correctos (201, 200, 400, 404, 409, 500, etc.). (1 pt)

Guías técnicas sugeridas (opcionales)
Estructura sugerida

m6-backend/
├─ public/                # frontend (estático)
├─ data/
│  ├─ productos.json
│  └─ ventas.json
├─ server.js
├─ package.json
└─ README.md
Inicialización

npm init -y
npm i express uuid
npm i -D nodemon
package.json:

{ "scripts": { "start": "node server.js", "dev": "nodemon server.js" } }
Servidor básico (extracto mínimo)

const express = require('express');
const path = require('path');
const { promises: fs } = require('fs');
const { v4: uuidv4 } = require('uuid');

const DATA_DIR = path.join(__dirname, 'data');
const FILE_PROD = path.join(DATA_DIR, 'productos.json');
const FILE_VENT = path.join(DATA_DIR, 'ventas.json');

const app = express();
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public'))); // GET /

const leerJson = async (file) => JSON.parse(await fs.readFile(file, 'utf-8'));
const escribirJson = async (file, data) =>
  fs.writeFile(file, JSON.stringify(data, null, 2), 'utf-8');

app.get('/productos', async (req, res) => {
  try { res.status(200).json(await leerJson(FILE_PROD)); }
  catch { res.status(500).json({ error: 'Error al leer productos' }); }
});

app.post('/producto', async (req, res) => {
  try {
    const { nombre, precio, stock } = req.body;
    if (!nombre || precio == null || stock == null)
      return res.status(400).json({ error: 'Datos incompletos' });
    const productos = await leerJson(FILE_PROD);
    const nuevo = { id: uuidv4(), nombre, precio, stock };
    productos.push(nuevo);
    await escribirJson(FILE_PROD, productos);
    res.status(201).json(nuevo);
  } catch {
    res.status(500).json({ error: 'Error al crear producto' });
  }
});

// Completar: PUT /producto, DELETE /producto, GET /ventas, POST /venta (descontar stock y guardar venta).
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}`));
Estados HTTP (sugerido)
201 Created (creación), 200 OK (consulta/actualización), 400 Bad Request, 404 Not Found, 409 Conflict (stock insuficiente), 500 Internal Server Error.

Entregables (Portafolio)
Repositorio GitHub con:

Código del backend (server.js), carpeta data/ con JSON, y public/ para el cliente.

README.md con instrucciones de ejecución (npm install, npm run dev / npm start) y descripción de endpoints.

En Moodle: link al repositorio GitHub. (Opcional) adjuntar un .zip del proyecto.

Recurso visual de apoyo (opcional): si adjuntas un PDF con mockups (bocetos) de “Listado de productos”, “Carrito” y “Confirmación de compra”, menciónalo en README y Moodle como apoyo visual.