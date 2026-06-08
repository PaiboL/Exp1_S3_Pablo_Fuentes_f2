/* app.js — Ludoteca Central Semana 3
   Proyecto actualizado desde Semanas 1 y 2: catálogo de juegos de mesa + flujo FrontEnd completo.
   Simulación académica: localStorage y sessionStorage no reemplazan backend ni seguridad real. */

const PRODUCTOS_BASE = [{"id": 1, "nombre": "Catan", "categoria": "Estrategia", "precio": 29990, "descuento": true, "stock": 8, "img": "catan.jpg", "desc": "Juego de comercio, expansión y administración de recursos. Ideal para quienes disfrutan planificar y negociar."}, {"id": 2, "nombre": "Risk", "categoria": "Estrategia", "precio": 24990, "descuento": false, "stock": 6, "img": "risk.jpg", "desc": "Juego de conquista territorial donde cada jugador busca dominar el mapa mediante estrategia."}, {"id": 3, "nombre": "Ajedrez", "categoria": "Estrategia", "precio": 18990, "descuento": true, "stock": 12, "img": "ajedrez.jpg", "desc": "Clásico juego de táctica y análisis para dos jugadores. Desarrolla concentración y pensamiento lógico."}, {"id": 4, "nombre": "UNO", "categoria": "Familiares", "precio": 9990, "descuento": false, "stock": 20, "img": "uno.jpg", "desc": "Juego de cartas familiar, rápido y entretenido, ideal para reuniones de todas las edades."}, {"id": 5, "nombre": "Jenga", "categoria": "Familiares", "precio": 16990, "descuento": true, "stock": 15, "img": "jenga.jpg", "desc": "Juego de habilidad y equilibrio donde cada movimiento puede cambiar la partida."}, {"id": 6, "nombre": "Dobble", "categoria": "Familiares", "precio": 14990, "descuento": false, "stock": 10, "img": "dobble.jpg", "desc": "Juego de observación y rapidez visual con partidas cortas, simples y muy dinámicas."}, {"id": 7, "nombre": "Exploding Kittens", "categoria": "Cartas", "precio": 19990, "descuento": true, "stock": 7, "img": "exploding-kittens.jpg", "desc": "Juego de cartas rápido, humorístico y muy dinámico, ideal para grupos pequeños."}, {"id": 8, "nombre": "Sushi Go", "categoria": "Cartas", "precio": 13990, "descuento": false, "stock": 9, "img": "sushi-go.jpg", "desc": "Juego ágil de draft de cartas con mecánicas simples, entretenidas y familiares."}, {"id": 9, "nombre": "Virus", "categoria": "Cartas", "precio": 12990, "descuento": true, "stock": 11, "img": "virus.jpg", "desc": "Juego de cartas de estrategia ligera y sabotaje entre jugadores."}, {"id": 10, "nombre": "Pictionary", "categoria": "Fiesta", "precio": 22990, "descuento": false, "stock": 5, "img": "pictionary.jpg", "desc": "Juego de dibujos y adivinanzas perfecto para reuniones y equipos."}, {"id": 11, "nombre": "Tabú", "categoria": "Fiesta", "precio": 21990, "descuento": true, "stock": 6, "img": "tabu.jpg", "desc": "Describe palabras sin usar términos prohibidos y gana puntos con tu equipo."}, {"id": 12, "nombre": "Time's Up", "categoria": "Fiesta", "precio": 23990, "descuento": false, "stock": 4, "img": "times-up.jpg", "desc": "Juego grupal de rapidez mental, mímica y pistas creativas."}];
const CLAVES = { usuarios: 'lc_usuarios', sesion: 'lc_sesion', carrito: 'lc_carrito', compras: 'lc_compras', tema: 'lc_modo_contraste' };

document.addEventListener('DOMContentLoaded', () => {
  inicializarDatos();
  aplicarTemaInicial();
  actualizarMensajeSesion();
  configurarTema();
  configurarBotonesCarrito();
  configurarFiltrosCatalogo();
  configurarRegistro();
  configurarLogin();
  configurarRecuperar();
  configurarPerfil();
  configurarCarrito();
  configurarCompras();
  configurarAdmin();
});

function obtener(clave, defecto) {
  const dato = localStorage.getItem(clave);
  return dato ? JSON.parse(dato) : defecto;
}
function guardar(clave, valor) { localStorage.setItem(clave, JSON.stringify(valor)); }
function sesionActual() { const dato = sessionStorage.getItem(CLAVES.sesion); return dato ? JSON.parse(dato) : null; }
function guardarSesion(usuario) { sessionStorage.setItem(CLAVES.sesion, JSON.stringify({ correo: usuario.correo, usuario: usuario.usuario, nombre: usuario.nombre, rol: usuario.rol })); }
function cerrarSesion() { sessionStorage.removeItem(CLAVES.sesion); window.location.href = 'login.html'; }
function usuarios() { return obtener(CLAVES.usuarios, []); }
function compras() { return obtener(CLAVES.compras, []); }
function carrito() { return obtener(CLAVES.carrito, []); }
function formatoPrecio(n) { return '$' + Number(n).toLocaleString('es-CL'); }
function mostrarAlerta(id, mensaje, tipo='info') {
  const cont = document.getElementById(id);
  if (!cont) return;
  cont.innerHTML = `<div class="alert alert-${tipo} alert-dismissible fade show" role="alert">${mensaje}<button type="button" class="btn-close" data-bs-dismiss="alert" aria-label="Cerrar"></button></div>`;
}
function marcarValido(input) { input.classList.remove('is-invalid'); input.classList.add('is-valid'); }
function marcarInvalido(input) { input.classList.remove('is-valid'); input.classList.add('is-invalid'); }
function limpiarEstados(form) { form.querySelectorAll('.is-valid,.is-invalid').forEach(el => el.classList.remove('is-valid','is-invalid')); }
function validarCorreo(correo) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo); }
function validarPassword(pass) { return pass.length >= 6 && pass.length <= 18 && /[A-Z]/.test(pass) && /[a-z]/.test(pass) && /[0-9]/.test(pass) && /[^A-Za-z0-9]/.test(pass); }
function calcularEdad(fecha) { const hoy=new Date(); const nac=new Date(fecha); let edad=hoy.getFullYear()-nac.getFullYear(); const m=hoy.getMonth()-nac.getMonth(); if (m<0 || (m===0 && hoy.getDate()<nac.getDate())) edad--; return edad; }
function validarEdad(fecha, min=13) { if (!fecha) return false; const f = new Date(fecha); if (f > new Date()) return false; return calcularEdad(fecha) >= min; }
function proteger(rolesPermitidos) { const s=sesionActual(); if(!s) { window.location.href='login.html'; return null; } if(rolesPermitidos && !rolesPermitidos.includes(s.rol)) { window.location.href='index.html'; return null; } return s; }

function inicializarDatos() {
  if (!localStorage.getItem(CLAVES.usuarios)) {
    guardar(CLAVES.usuarios, [
      { nombre:'Administrador Ludoteca', usuario:'admin', correo:'admin@ludoteca.cl', password:'Admin123*', fecha:'1990-01-01', direccion:'Casa matriz', rol:'admin' },
      { nombre:'Cliente de Prueba', usuario:'cliente', correo:'cliente@ludoteca.cl', password:'Cliente123*', fecha:'2000-05-15', direccion:'Valparaíso', rol:'cliente' }
    ]);
  }
  if (!localStorage.getItem(CLAVES.carrito)) guardar(CLAVES.carrito, []);
  if (!localStorage.getItem(CLAVES.compras)) guardar(CLAVES.compras, []);
}

function aplicarTemaInicial() { if (localStorage.getItem(CLAVES.tema) === 'true') document.body.classList.add('modo-contraste'); }
function configurarTema() {
  const btn = document.getElementById('btnTema'); if (!btn) return;
  btn.addEventListener('click', () => { document.body.classList.toggle('modo-contraste'); localStorage.setItem(CLAVES.tema, document.body.classList.contains('modo-contraste')); });
}
function actualizarMensajeSesion() {
  const s = sesionActual();
  const msg = document.getElementById('mensajeSesion');
  if (msg && s) { msg.className='alert alert-success mt-4'; msg.textContent = `Sesión activa: ${s.nombre} (${s.rol}).`; }
}

function configurarBotonesCarrito() {
  document.querySelectorAll('.btn-agregar-carrito').forEach(btn => btn.addEventListener('click', () => agregarAlCarrito(Number(btn.dataset.id))));
}
function agregarAlCarrito(id) {
  const prod = PRODUCTOS_BASE.find(p => p.id === id);
  if (!prod) return;
  const lista = carrito();
  const item = lista.find(i => i.id === id);
  if (item) { if (item.cantidad >= prod.stock) return alert('No hay más stock disponible.'); item.cantidad++; }
  else lista.push({ id: prod.id, nombre: prod.nombre, precio: prod.precio, img: prod.img, stock: prod.stock, cantidad: 1 });
  guardar(CLAVES.carrito, lista);
  alert(`${prod.nombre} agregado al carrito.`);
}

function configurarFiltrosCatalogo() {
  const cont = document.getElementById('contenedorCatalogo'); if (!cont) return;
  const busq = document.getElementById('busquedaCatalogo'); const cat = document.getElementById('filtroCategoria'); const limpiar = document.getElementById('btnLimpiarFiltros');
  const aplicar = () => {
    const texto = (busq.value || '').toLowerCase().trim(); const categoria = cat.value;
    cont.querySelectorAll('.col-12').forEach(card => {
      const titulo = card.querySelector('.card-title')?.textContent.toLowerCase() || '';
      const id = Number(card.querySelector('.btn-agregar-carrito')?.dataset.id);
      const producto = PRODUCTOS_BASE.find(p => p.id === id);
      const visible = titulo.includes(texto) && (categoria === 'Todos' || producto?.categoria === categoria);
      card.classList.toggle('d-none', !visible);
    });
  };
  busq.addEventListener('input', aplicar); cat.addEventListener('change', aplicar); limpiar.addEventListener('click', () => { busq.value=''; cat.value='Todos'; aplicar(); });
}

function configurarRegistro() {
  const form = document.getElementById('formRegistro'); if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault(); limpiarEstados(form);
    const nombre = regNombre.value.trim(); const usuario = regUsuario.value.trim(); const correo = regCorreo.value.trim().toLowerCase(); const fecha = regFecha.value; const pass = regPassword.value; const pass2 = regPassword2.value; const direccion = regDireccion.value.trim();
    let ok = true; const lista = usuarios();
    if (!nombre) { marcarInvalido(regNombre); ok=false; } else marcarValido(regNombre);
    if (usuario.length < 4 || lista.some(u => u.usuario.toLowerCase() === usuario.toLowerCase())) { marcarInvalido(regUsuario); ok=false; } else marcarValido(regUsuario);
    if (!validarCorreo(correo) || lista.some(u => u.correo === correo)) { marcarInvalido(regCorreo); ok=false; } else marcarValido(regCorreo);
    if (!validarEdad(fecha, 13)) { marcarInvalido(regFecha); ok=false; } else marcarValido(regFecha);
    if (!validarPassword(pass)) { marcarInvalido(regPassword); ok=false; } else marcarValido(regPassword);
    if (!pass2 || pass !== pass2) { marcarInvalido(regPassword2); ok=false; } else marcarValido(regPassword2);
    if (!ok) return mostrarAlerta('alertaRegistro','Revisa los campos marcados. Hay datos incompletos o inválidos.','danger');
    const nuevo = { nombre, usuario, correo, password: pass, fecha, direccion, rol:'cliente' };
    lista.push(nuevo); guardar(CLAVES.usuarios, lista); guardarSesion(nuevo);
    mostrarAlerta('alertaRegistro','Registro exitoso. Serás redirigido al perfil.','success');
    setTimeout(() => window.location.href='perfil.html', 900);
  });
  form.addEventListener('reset', () => setTimeout(() => limpiarEstados(form), 50));
}

function configurarLogin() {
  const form = document.getElementById('formLogin'); if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault(); limpiarEstados(form);
    const correo = loginCorreo.value.trim().toLowerCase(); const pass = loginPassword.value;
    let ok=true; if(!validarCorreo(correo)) { marcarInvalido(loginCorreo); ok=false; } else marcarValido(loginCorreo); if(!pass) { marcarInvalido(loginPassword); ok=false; } else marcarValido(loginPassword);
    if(!ok) return mostrarAlerta('alertaLogin','Completa correctamente los campos.','danger');
    const user = usuarios().find(u => u.correo === correo && u.password === pass);
    if(!user) return mostrarAlerta('alertaLogin','Correo o contraseña incorrectos.','danger');
    guardarSesion(user); mostrarAlerta('alertaLogin',`Bienvenido/a, ${user.nombre}.`, 'success');
    setTimeout(() => window.location.href = user.rol === 'admin' ? 'admin.html' : 'catalogo.html', 800);
  });
}

function configurarRecuperar() {
  const form = document.getElementById('formRecuperar'); if (!form) return;
  form.addEventListener('submit', e => {
    e.preventDefault(); limpiarEstados(form);
    const correo = recCorreo.value.trim().toLowerCase(); const pass = recPassword.value; const pass2 = recPassword2.value;
    const lista = usuarios(); const user = lista.find(u => u.correo === correo);
    let ok=true; if(!user) { marcarInvalido(recCorreo); ok=false; } else marcarValido(recCorreo); if(!validarPassword(pass)) { marcarInvalido(recPassword); ok=false; } else marcarValido(recPassword); if(!pass2 || pass!==pass2) { marcarInvalido(recPassword2); ok=false; } else marcarValido(recPassword2);
    if(!ok) return mostrarAlerta('alertaRecuperar','Revisa correo y contraseña.','danger');
    user.password = pass; guardar(CLAVES.usuarios, lista); mostrarAlerta('alertaRecuperar','Contraseña actualizada correctamente.','success');
    setTimeout(() => window.location.href='login.html', 1000);
  });
}

function configurarPerfil() {
  const form = document.getElementById('formPerfil'); if (!form) return;
  const s = proteger(['cliente','admin']); if (!s) return;
  const lista = usuarios(); const user = lista.find(u => u.correo === s.correo);
  perfilEstado.textContent = `Sesión activa como ${s.rol}.`; perfilNombre.value=user.nombre; perfilUsuario.value=user.usuario; perfilCorreo.value=user.correo; perfilFecha.value=user.fecha; perfilDireccion.value=user.direccion || '';
  btnCerrarSesion.addEventListener('click', cerrarSesion);
  form.addEventListener('submit', e => {
    e.preventDefault(); limpiarEstados(form);
    const nombre = perfilNombre.value.trim(); const correo = perfilCorreo.value.trim().toLowerCase(); const fecha = perfilFecha.value; let ok=true;
    if(!nombre) { marcarInvalido(perfilNombre); ok=false; } else marcarValido(perfilNombre);
    if(!validarCorreo(correo)) { marcarInvalido(perfilCorreo); ok=false; } else marcarValido(perfilCorreo);
    if(!validarEdad(fecha,13)) { marcarInvalido(perfilFecha); ok=false; } else marcarValido(perfilFecha);
    if(!ok) return mostrarAlerta('alertaPerfil','Revisa los campos marcados.','danger');
    user.nombre=nombre; user.correo=correo; user.fecha=fecha; user.direccion=perfilDireccion.value.trim(); guardar(CLAVES.usuarios, lista); guardarSesion(user); mostrarAlerta('alertaPerfil','Perfil actualizado correctamente.','success');
  });
}

function configurarCarrito() {
  const cont = document.getElementById('listaCarrito'); if (!cont) return;
  proteger(['cliente','admin']);
  const render = () => {
    const lista = carrito(); cont.innerHTML='';
    if(!lista.length) { cont.innerHTML='<div class="alert alert-info">El carrito está vacío.</div>'; actualizarTotales(); return; }
    lista.forEach(item => {
      const div=document.createElement('div'); div.className='item-carrito'; div.innerHTML=`<div class="row align-items-center"><div class="col-12 col-lg-5"><strong>${item.nombre}</strong><div class="small text-muted">${formatoPrecio(item.precio)} c/u</div></div><div class="col-12 col-lg-3 mt-2 mt-lg-0"><div class="btn-group"><button class="btn btn-outline-secondary btn-sm btn-restar" data-id="${item.id}">-</button><span class="btn btn-outline-dark btn-sm disabled">${item.cantidad}</span><button class="btn btn-outline-secondary btn-sm btn-sumar" data-id="${item.id}">+</button></div></div><div class="col-12 col-lg-2 mt-2 mt-lg-0">${formatoPrecio(item.precio*item.cantidad)}</div><div class="col-12 col-lg-2 mt-2 mt-lg-0 text-lg-end"><button class="btn btn-outline-danger btn-sm btn-eliminar" data-id="${item.id}">Eliminar</button></div></div>`; cont.appendChild(div);
    }); actualizarTotales();
  };
  const actualizar = (id, cambio) => { const lista=carrito(); const item=lista.find(i=>i.id===id); if(!item) return; const prod=PRODUCTOS_BASE.find(p=>p.id===id); item.cantidad += cambio; if(item.cantidad<=0) lista.splice(lista.indexOf(item),1); else if(item.cantidad>prod.stock) { item.cantidad=prod.stock; alert('No puedes superar el stock.'); } guardar(CLAVES.carrito, lista); render(); };
  cont.addEventListener('click', e => { const id=Number(e.target.dataset.id); if(e.target.classList.contains('btn-sumar')) actualizar(id,1); if(e.target.classList.contains('btn-restar')) actualizar(id,-1); if(e.target.classList.contains('btn-eliminar')) { guardar(CLAVES.carrito, carrito().filter(i=>i.id!==id)); render(); } });
  btnVaciarCarrito.addEventListener('click', () => { guardar(CLAVES.carrito, []); render(); });
  btnFinalizarCompra.addEventListener('click', () => { const s=sesionActual(); const lista=carrito(); if(!lista.length) return mostrarAlerta('alertaCarrito','El carrito está vacío.','warning'); const resumen=resumenCarrito(); const compra={ id:Date.now(), usuario:s.correo, nombre:s.nombre, fecha:new Date().toLocaleString('es-CL'), productos:lista, ...resumen }; const hist=compras(); hist.push(compra); guardar(CLAVES.compras,hist); guardar(CLAVES.carrito,[]); render(); mostrarAlerta('alertaCarrito','Pago simulado realizado con éxito. La compra quedó registrada.','success'); });
  render();
}
function resumenCarrito() { const subtotal=carrito().reduce((a,i)=>a+i.precio*i.cantidad,0); const descuento=sesionActual()?Math.round(subtotal*.10):0; return { subtotal, descuento, total: subtotal-descuento }; }
function actualizarTotales() { const r=resumenCarrito(); if(subtotalCarrito) subtotalCarrito.textContent=formatoPrecio(r.subtotal); if(descuentoCarrito) descuentoCarrito.textContent=formatoPrecio(r.descuento); if(totalCarrito) totalCarrito.textContent=formatoPrecio(r.total); if(mensajeDescuento) mensajeDescuento.textContent=sesionActual()?'Cliente logueado: se aplica 10% de descuento.':'Inicia sesión para aplicar descuento de cliente.'; }

function configurarCompras() {
  const cont=document.getElementById('listaCompras'); if(!cont) return; const s=proteger(['cliente','admin']); if(!s) return;
  const lista = compras().filter(c => s.rol==='admin' || c.usuario === s.correo);
  if(!lista.length) { cont.innerHTML='<div class="alert alert-info">No hay compras registradas para este usuario.</div>'; return; }
  lista.forEach(c => { const div=document.createElement('div'); div.className='border rounded p-3 mb-3'; div.innerHTML=`<strong>Compra #${c.id}</strong><div class="small text-muted">${c.fecha}</div><div>Cliente: ${c.nombre}</div><div>Total: <strong>${formatoPrecio(c.total)}</strong></div><div class="small">Productos: ${c.productos.map(p=>p.nombre+' x'+p.cantidad).join(', ')}</div>`; cont.appendChild(div); });
}

function configurarAdmin() {
  const tabla=document.getElementById('tablaInventario'); if(!tabla) return; const s=proteger(['admin']); if(!s) return;
  const us=usuarios(); const hist=compras(); statProductos.textContent=PRODUCTOS_BASE.length; statUsuarios.textContent=us.length; statVentas.textContent=hist.length;
  tabla.innerHTML=PRODUCTOS_BASE.map(p=>`<tr><td>${p.nombre}</td><td>${p.categoria}</td><td>${formatoPrecio(p.precio)}</td><td>${p.stock}</td><td>${p.descuento?'Sí':'No'}</td></tr>`).join('');
  listaUsuariosAdmin.innerHTML=us.map(u=>`<div class="border rounded p-2 mb-2"><strong>${u.nombre}</strong><br><span class="small">${u.correo} — rol: ${u.rol}</span></div>`).join('');
  listaVentasAdmin.innerHTML=hist.length ? hist.map(c=>`<div class="border rounded p-2 mb-2"><strong>${c.nombre}</strong><br><span class="small">${c.fecha} — Total: ${formatoPrecio(c.total)}</span></div>`).join('') : '<div class="alert alert-info">Sin ventas simuladas.</div>';
}
