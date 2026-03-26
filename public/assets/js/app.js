const API_URL = '';
const TOKEN_KEY = 'token';
const USER_KEY = 'user';

let catalogo = [];
let carrito = [];
let usuario = null;

function normalizeId(value) {
  return String(value || '');
}

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || '';
}

function saveSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token);
  localStorage.setItem(USER_KEY, JSON.stringify(user));
}

function clearSession() {
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  usuario = null;
  carrito = [];
}

function getStoredUser() {
  try {
    const raw = localStorage.getItem(USER_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function formatearPrecio(valor) {
  return Number(valor).toLocaleString('es-CL', {
    style: 'currency',
    currency: 'CLP',
    minimumFractionDigits: 0,
  });
}

function resolverRutaImagen(ruta) {
  if (!ruta || typeof ruta !== 'string') return '';
  if (ruta.startsWith('http://') || ruta.startsWith('https://') || ruta.startsWith('/')) {
    return ruta;
  }
  return `/${ruta.replace(/^\.?\//, '')}`;
}

function mostrarNotificacion({ titulo, lineas = [], tipo = 'info' }) {
  const existente = document.getElementById('notificacion-compra');
  if (existente) existente.remove();

  const panel = document.createElement('section');
  panel.id = 'notificacion-compra';
  panel.className = `notificacion-compra notificacion-compra--${tipo}`;
  panel.innerHTML = `
    <div class="notificacion-compra__head">
      <strong>${titulo}</strong>
      <button type="button" aria-label="Cerrar notificacion">x</button>
    </div>
    <div class="notificacion-compra__body">
      ${lineas.map((linea) => `<p>${linea}</p>`).join('')}
    </div>
  `;

  const cerrar = () => panel.remove();
  panel.querySelector('button').addEventListener('click', cerrar);
  document.body.appendChild(panel);
  window.setTimeout(cerrar, 6500);
}

function notificarExito(titulo, lineas = []) {
  mostrarNotificacion({ titulo, lineas, tipo: 'success' });
}

function notificarError(titulo, lineas = []) {
  mostrarNotificacion({ titulo, lineas, tipo: 'error' });
}

function notificarInfo(titulo, lineas = []) {
  mostrarNotificacion({ titulo, lineas, tipo: 'info' });
}

async function apiFetch(url, options = {}, auth = false) {
  const headers = { ...(options.headers || {}) };
  const isFormData = typeof FormData !== 'undefined' && options.body instanceof FormData;

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (auth) {
    const token = getToken();
    if (!token) throw new Error('Debes iniciar sesion para continuar.');
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${url}`, { ...options, headers });

  let data = {};
  try {
    data = await response.json();
  } catch {
    data = {};
  }

  if (!response.ok) {
    throw new Error(data.error || 'La solicitud no pudo completarse.');
  }

  return data;
}

async function cargarCatalogoDesdeApi() {
  const data = await apiFetch('/api/products');
  catalogo = Array.isArray(data) ? data : [];
}

async function cargarCarritoDesdeApi() {
  if (!getToken()) {
    carrito = [];
    return;
  }

  const data = await apiFetch('/api/cart', {}, true);
  carrito = Array.isArray(data.items) ? data.items : [];
}

function renderizarCatalogo() {
  const divCatalogo = document.getElementById('catalogo');
  if (!divCatalogo) return;

  const esPageProductos = window.location.pathname.includes('/tienda');

  const productos = catalogo
    .map((prod) => {
      const tarjeta = `
      <article class="producto-card-ui productos-index">
        <a class="producto-card-ui__media" href="/producto/${encodeURIComponent(prod.id)}">
          <img src="${resolverRutaImagen(prod.image)}" alt="${prod.name}">
        </a>
        <div class="producto-card-ui__body">
          <h3 class="producto-card-ui__title">${prod.name}</h3>
          <p class="producto-card-ui__desc">${prod.description || 'Sin descripcion'}</p>
          <div class="producto-card-ui__foot">
            <span class="producto-card-ui__price">${formatearPrecio(prod.price)}</span>
            <button class="enlaces producto-card-ui__btn" onclick="agregarProductos('${prod.id}')">
              Agregar <i class="fa-solid fa-cart-plus"></i>
            </button>
          </div>
        </div>
      </article>`;

      if (esPageProductos) {
        return `<div class="col-12 col-sm-6 col-md-4 col-lg-3 catalog-card-col">${tarjeta}</div>`;
      }
      return `<div class="item item-unified d-flex flex-column">${tarjeta}</div>`;
    })
    .join('');

  divCatalogo.innerHTML = productos;
}

function contadorCarrito() {
  const contador = document.getElementById('contador');
  const carritoIcon = document.querySelector('.fa-cart-shopping');
  if (!contador || !carritoIcon) return;

  const totalItems = carrito.reduce((acc, item) => acc + Number(item.quantity || 0), 0);
  contador.textContent = totalItems;

  if (totalItems > 0) {
    carritoIcon.classList.add('cart-animate');
    contador.classList.add('pulse');
    setTimeout(() => {
      carritoIcon.classList.remove('cart-animate');
      contador.classList.remove('pulse');
    }, 600);
  }
}

function calcularTotalCarrito() {
  return carrito.reduce((acc, item) => acc + Number(item.price) * Number(item.quantity), 0);
}

function renderizarCarritoEn(bodyId, totalId) {
  const contenedor = document.getElementById(bodyId);
  const totalSpan = document.getElementById(totalId);
  if (!contenedor || !totalSpan) return;

  contenedor.innerHTML = '';
  const esVistaCarrito = bodyId === 'carrito-page-body';

  if (!getToken()) {
    contenedor.innerHTML = '<p class="text-center text-white mb-0">Inicia sesion para ver tu carrito.</p>';
    totalSpan.textContent = formatearPrecio(0);
    return;
  }

  if (!carrito.length) {
    contenedor.innerHTML = '<p class="text-center text-white mb-0">Tu carrito esta vacio</p>';
    totalSpan.textContent = formatearPrecio(0);
    return;
  }

  if (esVistaCarrito) {
    contenedor.innerHTML = carrito
      .map((item) => {
        const imagen = resolverRutaImagen(item.image);
        const subtotal = Number(item.price) * Number(item.quantity);
        return `
          <article class="carrito-item-row">
            <img class="carrito-item-thumb" src="${imagen}" alt="${item.name}">
            <div class="carrito-item-main">
              <h3 class="carrito-item-title">${item.name}</h3>
              <p class="carrito-item-meta">${formatearPrecio(item.price)} x ${item.quantity}</p>
            </div>
            <div class="carrito-item-side">
              <span class="carrito-item-subtotal">${formatearPrecio(subtotal)}</span>
              <button class="btn btn-sm btn-danger" onclick="quitarProducto('${item.productId}')">Eliminar</button>
            </div>
          </article>
        `;
      })
      .join('');
  } else {
    carrito.forEach((item) => {
      contenedor.innerHTML += `
        <div class="d-flex justify-content-between align-items-center mb-2 border-bottom pb-2">
          <div>
            <strong>${item.name}</strong><br>
            <small>${formatearPrecio(item.price)} x ${item.quantity}</small>
          </div>
          <button class="btn btn-sm btn-danger" onclick="quitarProducto('${item.productId}')">Eliminar</button>
        </div>
      `;
    });
  }

  totalSpan.textContent = formatearPrecio(calcularTotalCarrito());
}

function renderizarCarrito() {
  renderizarCarritoEn('carrito-body', 'total');
  renderizarCarritoEn('carrito-page-body', 'carrito-page-total');
}

async function agregarProductos(id) {
  if (!getToken()) {
    notificarInfo('Necesitas iniciar sesion', ['Inicia sesion para agregar productos al carrito.']);
    window.location.href = '/login';
    return;
  }

  try {
    await apiFetch(
      '/api/cart',
      {
        method: 'POST',
        body: JSON.stringify({ productId: normalizeId(id), quantity: 1 }),
      },
      true
    );

    await cargarCarritoDesdeApi();
    contadorCarrito();
    renderizarCarrito();

    const modalElement = document.getElementById('modalConfirmacion');
    if (modalElement) {
      const modal = new bootstrap.Modal(modalElement);
      modal.show();
    }
  } catch (error) {
    notificarError('No se pudo agregar al carrito', [error.message]);
  }
}

async function quitarProducto(productId) {
  try {
    await apiFetch(`/api/cart/${encodeURIComponent(productId)}`, { method: 'DELETE' }, true);
    await cargarCarritoDesdeApi();
    contadorCarrito();
    renderizarCarrito();
  } catch (error) {
    notificarError('No se pudo eliminar el producto', [error.message]);
  }
}

function abrirCarrito() {
  window.location.href = '/carrito';
}

function irAlCarrito() {
  window.location.href = '/carrito';
}

function mostrarModal(tipo) {
  if (tipo === 'registro') {
    window.location.href = '/login#registro';
    return;
  }
  window.location.href = '/login';
}

function mostrarFormulario(tipo) {
  const formLogin = document.getElementById('form-login-container');
  const formRegistro = document.getElementById('form-registro-container');
  const btnLogin = document.getElementById('btn-mostrar-login');
  const btnRegistro = document.getElementById('btn-mostrar-registro');
  if (!formLogin || !formRegistro || !btnLogin || !btnRegistro) return;

  if (tipo === 'login') {
    formLogin.style.display = 'block';
    formRegistro.style.display = 'none';
    btnLogin.classList.add('active', 'btn-primary');
    btnLogin.classList.remove('btn-outline-primary');
    btnRegistro.classList.remove('active', 'btn-primary');
    btnRegistro.classList.add('btn-outline-primary');
  } else {
    formLogin.style.display = 'none';
    formRegistro.style.display = 'block';
    btnRegistro.classList.add('active', 'btn-primary');
    btnRegistro.classList.remove('btn-outline-primary');
    btnLogin.classList.remove('active', 'btn-primary');
    btnLogin.classList.add('btn-outline-primary');
  }
}

function actualizarEstadoLogin() {
  const btnLogin = document.getElementById('btn-login');
  const btnPerfil = document.getElementById('btn-perfil');
  if (!btnLogin || !btnPerfil) return;

  if (getToken() && usuario) {
    btnLogin.style.display = 'none';
    btnPerfil.style.display = 'block';
    btnPerfil.innerHTML = `
      <button class="btn btn-link nav-link text-white dropdown-toggle" data-bs-toggle="dropdown">
        <i class="fa-solid fa-user"></i> ${usuario.username || 'Usuario'}
      </button>
      <ul class="dropdown-menu dropdown-menu-end">
        <li><a class="dropdown-item" href="#" onclick="cerrarSesion()"><i class="fa-solid fa-right-from-bracket"></i> Cerrar sesion</a></li>
      </ul>
    `;
  } else {
    btnLogin.style.display = 'block';
    btnPerfil.style.display = 'none';
  }
}

async function manejarSubmitLogin(event) {
  event.preventDefault();
  const identifier = document.getElementById('login-usuario')?.value.trim();
  const password = document.getElementById('login-password')?.value;

  if (!identifier || !password) {
    notificarInfo('Datos incompletos', ['Completa usuario/email y contrasena.']);
    return;
  }

  try {
    const data = await apiFetch('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    });

    usuario = data.user;
    saveSession(data.token, data.user);
    actualizarEstadoLogin();

    document.getElementById('form-login')?.reset();
    await cargarCarritoDesdeApi();
    contadorCarrito();
    renderizarCarrito();
    notificarExito(`Bienvenido ${usuario.username}`, ['Sesion iniciada correctamente.']);

    setTimeout(() => {
      window.location.href = '/tienda';
    }, 350);
  } catch (error) {
    notificarError('No se pudo iniciar sesion', [error.message]);
  }
}

async function registrarUsuario(event) {
  event.preventDefault();
  const username = document.getElementById('registro-usuario')?.value.trim();
  const email = document.getElementById('registro-email')?.value.trim();
  const password = document.getElementById('registro-password')?.value;
  const confirmPassword = document.getElementById('registro-confirm-password')?.value;

  if (!username || !email || !password || !confirmPassword) {
    notificarInfo('Datos incompletos', ['Completa todos los campos.']);
    return;
  }
  if (password !== confirmPassword) {
    notificarError('Contrasenas distintas', ['Las contrasenas no coinciden.']);
    return;
  }

  try {
    await apiFetch('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify({ username, email, password }),
    });

    notificarExito('Cuenta creada', ['Ahora puedes iniciar sesion.']);
    document.getElementById('form-registro')?.reset();
    mostrarFormulario('login');
  } catch (error) {
    notificarError('No se pudo registrar', [error.message]);
  }
}

function cerrarSesion() {
  clearSession();
  actualizarEstadoLogin();
  contadorCarrito();
  renderizarCarrito();
  window.location.href = '/login';
}

async function obtenerUsuarioActual() {
  const token = getToken();
  if (!token) {
    usuario = null;
    return;
  }

  try {
    const data = await apiFetch('/api/auth/me', {}, true);
    usuario = data.user;
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
  } catch {
    usuario = getStoredUser();
    if (!usuario) clearSession();
  }
}

function obtenerIdProductoDesdeRuta() {
  const match = window.location.pathname.match(/\/producto\/([^/]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

function renderizarDetalleProducto() {
  const esDetalle = /^\/producto\/[^/]+$/.test(window.location.pathname);
  if (!esDetalle) return;

  const id = obtenerIdProductoDesdeRuta();
  const producto = catalogo.find((p) => normalizeId(p.id) === normalizeId(id));
  if (!producto) return;

  const nombre = document.getElementById('detalle-nombre');
  const precio = document.getElementById('detalle-precio');
  const descripcion = document.getElementById('detalle-descripcion');
  const descripcionLarga = document.getElementById('detalle-descripcion-larga');
  const carouselInner = document.getElementById('detalle-carousel-inner');
  const indicadores = document.getElementById('detalle-indicadores');
  const btnAgregarDetalle = document.getElementById('btn-agregar-detalle');

  if (nombre) nombre.textContent = producto.name;
  if (precio) precio.textContent = formatearPrecio(producto.price);
  if (descripcion) descripcion.textContent = producto.description || 'Sin descripcion disponible.';
  if (descripcionLarga) descripcionLarga.textContent = producto.description || 'Sin informacion disponible.';

  if (btnAgregarDetalle) {
    btnAgregarDetalle.setAttribute('data-producto-id', normalizeId(producto.id));
    btnAgregarDetalle.disabled = false;
  }

  const image = resolverRutaImagen(producto.image);
  const gallery = Array.isArray(producto.gallery) && producto.gallery.length
    ? producto.gallery.map((item) => resolverRutaImagen(item))
    : [image];

  if (carouselInner) {
    carouselInner.innerHTML = gallery
      .map(
        (img, index) => `
      <div class="carousel-item ${index === 0 ? 'active' : ''}">
        <div class="d-flex align-items-center justify-content-center">
          <img class="img-fluid m-3" src="${img}" alt="${producto.name}">
        </div>
      </div>
    `
      )
      .join('');
  }

  if (indicadores) {
    indicadores.innerHTML = gallery
      .map(
        (img, index) => `
      <button
        type="button"
        data-bs-target="#productCarousel"
        data-bs-slide-to="${index}"
        class="${index === 0 ? 'active' : ''}"
        ${index === 0 ? 'aria-current="true"' : ''}
        aria-label="Slide ${index + 1}"
        style="background-image: url('${img}'); background-size: cover; background-position: center;">
      </button>
    `
      )
      .join('');
  }

  document.title = `${producto.name} | Ecommerce Braderhud`;
}

function inicializarEventos() {
  const btnAgregarDetalle = document.getElementById('btn-agregar-detalle');
  if (btnAgregarDetalle) {
    btnAgregarDetalle.addEventListener('click', () => {
      const id = btnAgregarDetalle.getAttribute('data-producto-id');
      if (!id) return;
      agregarProductos(id);
    });
  }

  const btnComprarDesdeDetalle = document.getElementById('btn-comprar-desde-detalle');
  if (btnComprarDesdeDetalle) {
    btnComprarDesdeDetalle.addEventListener('click', async () => {
      const id = btnAgregarDetalle?.getAttribute('data-producto-id');
      if (!id) return;
      await agregarProductos(id);
      window.location.href = '/carrito';
    });
  }

  if (window.location.hash === '#registro') {
    mostrarFormulario('registro');
  } else {
    mostrarFormulario('login');
  }
}

async function initApp() {
  try {
    await cargarCatalogoDesdeApi();
    await obtenerUsuarioActual();
    await cargarCarritoDesdeApi();
  } catch (error) {
    notificarError('Error al iniciar', [error.message || 'No se pudo cargar la tienda.']);
  }

  renderizarCatalogo();
  renderizarDetalleProducto();
  actualizarEstadoLogin();
  contadorCarrito();
  renderizarCarrito();
  inicializarEventos();
}

window.addEventListener('DOMContentLoaded', () => {
  initApp().catch(() => {
    notificarError('No fue posible iniciar la tienda', ['Recarga la pagina e intenta nuevamente.']);
  });
});

window.agregarProductos = agregarProductos;
window.quitarProducto = quitarProducto;
window.abrirCarrito = abrirCarrito;
window.irAlCarrito = irAlCarrito;
window.mostrarModal = mostrarModal;
window.mostrarFormulario = mostrarFormulario;
window.manejarSubmitLogin = manejarSubmitLogin;
window.registrarUsuario = registrarUsuario;
window.cerrarSesion = cerrarSesion;

