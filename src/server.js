const express = require('express');
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const multer = require('multer');
const { engine } = require('express-handlebars');
const { pool } = require('./db/pool');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_change_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '2h';
const MAX_UPLOAD_SIZE_MB = Number(process.env.MAX_UPLOAD_SIZE_MB || 3);

const ROOT_DIR = path.join(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const UPLOADS_DIR = path.join(PUBLIC_DIR, 'uploads');
const VIEWS_DIR = path.join(ROOT_DIR, 'views');

if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, UPLOADS_DIR),
  filename: (_, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9-_]/g, '-').slice(0, 40);
    cb(null, `${Date.now()}-${base || 'archivo'}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_UPLOAD_SIZE_MB * 1024 * 1024 },
  fileFilter: (_, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    const ext = path.extname(file.originalname || '').toLowerCase();
    if (!allowed.includes(ext)) {
      return cb(new HttpError(400, 'Extension no permitida. Usa JPG, PNG o WEBP.'));
    }
    cb(null, true);
  },
});

app.engine(
  'hbs',
  engine({
    extname: '.hbs',
    defaultLayout: 'main',
    layoutsDir: path.join(VIEWS_DIR, 'layouts'),
    partialsDir: path.join(VIEWS_DIR, 'partials'),
  })
);

app.set('view engine', 'hbs');
app.set('views', VIEWS_DIR);

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(PUBLIC_DIR, { index: false }));

function buildViewData(pageTitle, pageKey, extra = {}) {
  return {
    title: pageTitle,
    pageKey,
    isHome: pageKey === 'home',
    isTienda: pageKey === 'tienda',
    isProducto: pageKey === 'producto',
    isLogin: pageKey === 'login',
    isCarrito: pageKey === 'carrito',
    ...extra,
  };
}

function mapProduct(row) {
  const gallery = Array.isArray(row.gallery)
    ? row.gallery
    : typeof row.gallery === 'string'
      ? (() => {
          try {
            const parsed = JSON.parse(row.gallery);
            return Array.isArray(parsed) ? parsed : [];
          } catch {
            return [];
          }
        })()
      : [];

  return {
    id: String(row.id),
    name: row.name,
    description: row.description,
    price: Number(row.price),
    image: row.image,
    gallery: gallery.filter((item) => typeof item === 'string' && item.trim().length > 0),
  };
}

function createToken(userId) {
  return jwt.sign({ user_id: String(userId) }, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function authMiddleware(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const [scheme, token] = authHeader.split(' ');

    if (scheme !== 'Bearer' || !token) {
      return res.status(401).json({ error: 'Token requerido.' });
    }

    const payload = jwt.verify(token, JWT_SECRET);
    req.userId = String(payload.user_id || '');

    if (!req.userId) {
      return res.status(401).json({ error: 'Token invalido.' });
    }

    return next();
  } catch {
    return res.status(401).json({ error: 'Token invalido o expirado.' });
  }
}

async function getUserByIdentifier(identifier) {
  const query = `
    SELECT id, username, email, password_hash
    FROM users
    WHERE lower(username) = lower($1) OR lower(email) = lower($1)
    LIMIT 1
  `;
  const result = await pool.query(query, [String(identifier)]);
  return result.rows[0] || null;
}

app.get('/', (req, res) => {
  res.status(200).render('pages/home', buildViewData('BraderHud | Inicio', 'home'));
});

app.get('/tienda', (req, res) => {
  res.status(200).render('pages/tienda', buildViewData('BraderHud | Tienda', 'tienda'));
});

app.get('/carrito', (req, res) => {
  res.status(200).render('pages/carrito', buildViewData('BraderHud | Carrito', 'carrito'));
});

app.get('/login', (req, res) => {
  res.status(200).render('pages/login', buildViewData('BraderHud | Login', 'login'));
});

app.get('/producto/:id', (req, res) => {
  res.status(200).render('pages/producto', buildViewData('BraderHud | Producto', 'producto', {
    productId: String(req.params.id || ''),
  }));
});

app.get('/index.html', (_, res) => res.redirect(301, '/'));
app.get('/productos.html', (_, res) => res.redirect(301, '/tienda'));
app.get('/producto1.html', (req, res) => {
  const id = String(req.query.id || '').trim();
  if (id) return res.redirect(301, `/producto/${encodeURIComponent(id)}`);
  return res.redirect(301, '/tienda');
});

app.post('/api/auth/register', async (req, res) => {
  try {
    const username = String(req.body?.username || '').trim();
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');

    if (!username || !email || !password) {
      return res.status(400).json({ error: 'username, email y password son obligatorios.' });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: 'La password debe tener al menos 6 caracteres.' });
    }

    const exists = await pool.query(
      'SELECT id FROM users WHERE lower(username) = lower($1) OR lower(email) = lower($2) LIMIT 1',
      [username, email]
    );

    if (exists.rows[0]) {
      return res.status(400).json({ error: 'Usuario o email ya registrado.' });
    }

    const passwordHash = await bcrypt.hash(password, 10);

    const inserted = await pool.query(
      `
        INSERT INTO users (username, email, password_hash)
        VALUES ($1, $2, $3)
        RETURNING id, username, email
      `,
      [username, email, passwordHash]
    );

    return res.status(201).json({ user: inserted.rows[0] });
  } catch {
    return res.status(500).json({ error: 'No fue posible registrar el usuario.' });
  }
});

app.post('/api/auth/login', async (req, res) => {
  try {
    const identifier = String(req.body?.identifier || req.body?.username || req.body?.email || '').trim();
    const password = String(req.body?.password || '');

    if (!identifier || !password) {
      return res.status(400).json({ error: 'identifier y password son obligatorios.' });
    }

    const user = await getUserByIdentifier(identifier);
    if (!user) {
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const isValid = await bcrypt.compare(password, user.password_hash);
    if (!isValid) {
      return res.status(401).json({ error: 'Credenciales invalidas.' });
    }

    const token = createToken(user.id);

    return res.status(200).json({
      token,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
    });
  } catch {
    return res.status(500).json({ error: 'No fue posible iniciar sesion.' });
  }
});

app.get('/api/auth/me', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query('SELECT id, username, email FROM users WHERE id = $1 LIMIT 1', [req.userId]);
    const user = result.rows[0];
    if (!user) {
      return res.status(404).json({ error: 'Usuario no encontrado.' });
    }
    return res.status(200).json({ user });
  } catch {
    return res.status(500).json({ error: 'No fue posible obtener el perfil.' });
  }
});

app.get('/api/products', async (_, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, description, price, image, gallery FROM products ORDER BY created_at ASC'
    );
    return res.status(200).json(result.rows.map(mapProduct));
  } catch {
    return res.status(500).json({ error: 'No fue posible listar productos.' });
  }
});

app.post('/api/products', authMiddleware, async (req, res) => {
  try {
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const price = Number(req.body?.price);
    const image = String(req.body?.image || '').trim();
    const gallery = Array.isArray(req.body?.gallery)
      ? req.body.gallery.filter((item) => typeof item === 'string' && item.trim().length > 0)
      : [];

    if (!name || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Datos de producto invalidos.' });
    }

    const inserted = await pool.query(
      `
        INSERT INTO products (name, description, price, image, gallery)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING id, name, description, price, image, gallery
      `,
      [name, description, price, image, JSON.stringify(gallery)]
    );

    return res.status(201).json(mapProduct(inserted.rows[0]));
  } catch {
    return res.status(500).json({ error: 'No fue posible crear producto.' });
  }
});

app.put('/api/products/:id', authMiddleware, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    const name = String(req.body?.name || '').trim();
    const description = String(req.body?.description || '').trim();
    const price = Number(req.body?.price);
    const image = String(req.body?.image || '').trim();
    const gallery = Array.isArray(req.body?.gallery)
      ? req.body.gallery.filter((item) => typeof item === 'string' && item.trim().length > 0)
      : [];

    if (!id || !name || !Number.isFinite(price) || price < 0) {
      return res.status(400).json({ error: 'Datos de producto invalidos.' });
    }

    const result = await pool.query(
      `
        UPDATE products
        SET name = $1, description = $2, price = $3, image = $4, gallery = $5
        WHERE id = $6
        RETURNING id, name, description, price, image, gallery
      `,
      [name, description, price, image, JSON.stringify(gallery), id]
    );

    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    return res.status(200).json(mapProduct(result.rows[0]));
  } catch {
    return res.status(500).json({ error: 'No fue posible actualizar producto.' });
  }
});

app.delete('/api/products/:id', authMiddleware, async (req, res) => {
  try {
    const id = String(req.params.id || '').trim();
    if (!id) {
      return res.status(400).json({ error: 'ID de producto invalido.' });
    }

    const deleted = await pool.query(
      'DELETE FROM products WHERE id = $1 RETURNING id, name, description, price, image, gallery',
      [id]
    );

    if (!deleted.rows[0]) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    return res.status(200).json({ deleted: mapProduct(deleted.rows[0]) });
  } catch {
    return res.status(500).json({ error: 'No fue posible eliminar producto.' });
  }
});

app.post('/api/cart', authMiddleware, async (req, res) => {
  try {
    const productId = String(req.body?.productId || '').trim();
    const quantity = Number(req.body?.quantity || 1);

    if (!productId || !Number.isInteger(quantity) || quantity <= 0) {
      return res.status(400).json({ error: 'productId y quantity son obligatorios.' });
    }

    const product = await pool.query('SELECT id FROM products WHERE id = $1 LIMIT 1', [productId]);
    if (!product.rows[0]) {
      return res.status(404).json({ error: 'Producto no encontrado.' });
    }

    const upsert = await pool.query(
      `
        INSERT INTO cart_items (user_id, product_id, quantity)
        VALUES ($1, $2, $3)
        ON CONFLICT (user_id, product_id)
        DO UPDATE SET quantity = cart_items.quantity + EXCLUDED.quantity, updated_at = NOW()
        RETURNING id, user_id, product_id, quantity
      `,
      [req.userId, productId, quantity]
    );

    return res.status(201).json({ item: upsert.rows[0] });
  } catch {
    return res.status(500).json({ error: 'No fue posible actualizar el carrito.' });
  }
});

app.get('/api/cart', authMiddleware, async (req, res) => {
  try {
    const result = await pool.query(
      `
        SELECT
          ci.id,
          ci.product_id AS "productId",
          ci.quantity,
          p.name,
          p.description,
          p.price,
          p.image
        FROM cart_items ci
        INNER JOIN products p ON p.id = ci.product_id
        WHERE ci.user_id = $1
        ORDER BY ci.created_at ASC
      `,
      [req.userId]
    );

    return res.status(200).json({ items: result.rows });
  } catch {
    return res.status(500).json({ error: 'No fue posible listar el carrito.' });
  }
});

app.delete('/api/cart/:productId', authMiddleware, async (req, res) => {
  try {
    const productId = String(req.params.productId || '').trim();
    if (!productId) {
      return res.status(400).json({ error: 'productId invalido.' });
    }

    const deleted = await pool.query(
      'DELETE FROM cart_items WHERE user_id = $1 AND product_id = $2 RETURNING id',
      [req.userId, productId]
    );

    if (!deleted.rows[0]) {
      return res.status(404).json({ error: 'Item no encontrado en carrito.' });
    }

    return res.status(200).json({ message: 'Producto eliminado del carrito.' });
  } catch {
    return res.status(500).json({ error: 'No fue posible eliminar el item.' });
  }
});

app.post('/api/upload', authMiddleware, (req, res, next) => {
  upload.single('imagen')(req, res, (error) => {
    if (error) return next(error);
    if (!req.file) {
      return res.status(400).json({ error: 'Debe enviar un archivo en el campo imagen.' });
    }

    return res.status(201).json({
      filename: req.file.filename,
      path: `/uploads/${req.file.filename}`,
    });
  });
});

app.use('/api', (_, res) => {
  res.status(404).json({ error: 'Endpoint no encontrado.' });
});

app.use((req, res) => {
  res.status(404).render(
    'pages/not-found',
    buildViewData('Pagina no encontrada | BraderHud', 'not-found', {
      mensaje: 'La ruta solicitada no existe.',
    })
  );
});

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error instanceof HttpError) {
    return res.status(error.status).json({ error: error.message });
  }
  if (error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE') {
    return res.status(400).json({ error: `El archivo supera ${MAX_UPLOAD_SIZE_MB}MB.` });
  }
  return res.status(500).json({ error: 'Error interno del servidor.' });
});

async function boot() {
  await pool.query('SELECT 1');
  app.listen(PORT, () => {
    console.log(`Servidor en http://localhost:${PORT}`);
  });
}

boot().catch((error) => {
  console.error('No se pudo iniciar el servidor:', error.message);
  process.exit(1);
});
