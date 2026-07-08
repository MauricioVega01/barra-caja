// ============================================================
// Sistema de ingresos y egresos de barra — Vanilla JS
// Cumple rúbrica: formulario + validación/regex + seguridad +
// arreglos de objetos + DOM dinámico + funciones modulares.
// ============================================================

// ---------- Estado ----------
// Arreglo de objetos: cada movimiento = { id, tipo, producto, cantidad, monto, detalle, fecha }
let movimientos = []

// ---------- Validaciones (funciones puras y reutilizables) ----------

const TIPOS_MOVIMIENTO = ['ingreso', 'egreso']
const PRODUCTOS = ['Cerveza', 'Whisky', 'Ron', 'Piscola', 'Vino', 'Agua', 'Energética', 'Cigarros', 'Gin']

// Detalle: letras, números, espacios y algunos signos comunes. 2-60 caracteres.
const REGEX_DETALLE = /^[A-Za-zÀ-ÿ0-9\s.,#-]{2,60}$/
// Monto: número positivo, con hasta 2 decimales.
const REGEX_MONTO = /^\d+(\.\d{1,2})?$/

/**
 * Quita espacios sobrantes y caracteres peligrosos básicos (< >)
 * antes de guardar el dato en el estado. Primera línea de defensa
 * contra XSS, junto con el uso de textContent al renderizar (nunca innerHTML
 * con datos del usuario).
 */
function sanitizarTexto(valor) {
  return valor.trim().replace(/[<>]/g, '')
}

function validarTipo(tipo) {
  return TIPOS_MOVIMIENTO.includes(tipo)
}

function validarProducto(producto) {
  return PRODUCTOS.includes(producto)
}

function validarCantidad(valor) {
  const numero = Number(valor)
  return valor !== '' && Number.isInteger(numero) && numero > 0
}

function validarMonto(valor) {
  if (valor === '' || valor === null) return false
  return REGEX_MONTO.test(String(valor).trim()) && Number(valor) > 0
}

function validarDetalle(detalle) {
  if (!detalle) return false
  return REGEX_DETALLE.test(detalle.trim())
}

/**
 * Valida el movimiento completo. Devuelve un objeto de errores por campo.
 * Objeto vacío = movimiento válido.
 */
function validarMovimiento(movimiento) {
  const errores = {}
  if (!validarTipo(movimiento.tipo)) errores.tipo = 'Selecciona si es un ingreso o un egreso.'
  if (!validarProducto(movimiento.producto)) errores.producto = 'Selecciona un producto de la lista.'
  if (!validarCantidad(movimiento.cantidad)) errores.cantidad = 'La cantidad debe ser un número entero mayor a 0.'
  if (!validarMonto(movimiento.monto)) errores.monto = 'El monto debe ser un número positivo (ej: 5000).'
  if (!validarDetalle(movimiento.detalle)) errores.detalle = 'El detalle debe tener entre 2 y 60 caracteres.'
  return errores
}

// ---------- Funciones de negocio (puras, reutilizables) ----------

function calcularResumen(lista) {
  const ingresos = lista.filter((m) => m.tipo === 'ingreso').reduce((acc, m) => acc + m.monto, 0)
  const egresos = lista.filter((m) => m.tipo === 'egreso').reduce((acc, m) => acc + m.monto, 0)
  return { ingresos, egresos, saldo: ingresos - egresos }
}

function formatearCLP(numero) {
  return numero.toLocaleString('es-CL', { style: 'currency', currency: 'CLP' })
}

function agregarMovimiento(movimiento) {
  movimientos = [movimiento, ...movimientos]
  render()
}

function eliminarMovimiento(id) {
  movimientos = movimientos.filter((m) => m.id !== id)
  render()
}

function generarId() {
  return 'mov-' + Date.now() + '-' + Math.floor(Math.random() * 10000)
}

// ---------- Manipulación del DOM ----------
// Todo el contenido dinámico se crea con createElement + textContent,
// nunca con innerHTML sobre datos del usuario. Esto previene XSS por diseño:
// aunque alguien escriba "<img src=x onerror=alert(1)>" como detalle,
// se muestra como texto plano, nunca se ejecuta.

function limpiarErrores() {
  document.querySelectorAll('.error').forEach((el) => (el.textContent = ''))
}

function mostrarErrores(errores) {
  limpiarErrores()
  Object.entries(errores).forEach(([campo, mensaje]) => {
    const el = document.getElementById('error-' + campo)
    if (el) el.textContent = mensaje
  })
}

function crearTicket(mov) {
  const li = document.createElement('li')
  li.className = `ticket ticket--${mov.tipo}`

  const encabezado = document.createElement('div')
  encabezado.className = 'ticket__encabezado'

  const tipoSpan = document.createElement('span')
  tipoSpan.className = 'ticket__tipo'
  tipoSpan.textContent = mov.tipo === 'ingreso' ? 'INGRESO' : 'EGRESO'

  const fechaSpan = document.createElement('span')
  fechaSpan.className = 'ticket__fecha'
  fechaSpan.textContent = mov.fecha

  encabezado.append(tipoSpan, fechaSpan)

  const cuerpo = document.createElement('div')
  cuerpo.className = 'ticket__cuerpo'

  const productoSpan = document.createElement('span')
  productoSpan.className = 'ticket__producto'
  productoSpan.textContent = mov.producto // texto plano, seguro ante XSS

  const cantidadSpan = document.createElement('span')
  cantidadSpan.className = 'ticket__cantidad'
  cantidadSpan.textContent = `x${mov.cantidad}`

  const montoSpan = document.createElement('span')
  montoSpan.className = 'ticket__monto'
  montoSpan.textContent = formatearCLP(mov.monto)

  cuerpo.append(productoSpan, cantidadSpan, montoSpan)

  const detalle = document.createElement('p')
  detalle.className = 'ticket__detalle'
  detalle.textContent = mov.detalle // texto plano, seguro ante XSS

  const botonEliminar = document.createElement('button')
  botonEliminar.className = 'boton-eliminar'
  botonEliminar.textContent = 'Eliminar'
  botonEliminar.setAttribute('aria-label', `Eliminar movimiento ${mov.producto}`)
  botonEliminar.addEventListener('click', () => eliminarMovimiento(mov.id))

  li.append(encabezado, cuerpo, detalle, botonEliminar)
  return li
}

function renderLista() {
  const lista = document.getElementById('lista-movimientos')
  const vacio = document.getElementById('lista-vacia')
  const contador = document.getElementById('contador-movimientos')

  lista.innerHTML = '' // seguro: solo limpiamos, no insertamos datos de usuario
  contador.textContent = movimientos.length

  if (movimientos.length === 0) {
    vacio.hidden = false
    return
  }

  vacio.hidden = true
  movimientos.forEach((mov) => lista.appendChild(crearTicket(mov)))
}

function renderResumen() {
  const { ingresos, egresos, saldo } = calcularResumen(movimientos)

  document.getElementById('total-ingresos').textContent = formatearCLP(ingresos)
  document.getElementById('total-egresos').textContent = formatearCLP(egresos)
  document.getElementById('total-saldo').textContent = formatearCLP(saldo)

  const itemSaldo = document.getElementById('item-saldo')
  itemSaldo.classList.toggle('resumen__item--negativo', saldo < 0)
}

function render() {
  renderLista()
  renderResumen()
}

// ---------- Formulario ----------

function mostrarToast(mensaje) {
  const toast = document.getElementById('toast')
  toast.textContent = mensaje
  toast.hidden = false
  setTimeout(() => {
    toast.hidden = true
  }, 2200)
}

function manejarEnvioFormulario(evento) {
  evento.preventDefault()

  const movimientoCrudo = {
    tipo: document.getElementById('tipo').value,
    producto: document.getElementById('producto').value,
    cantidad: document.getElementById('cantidad').value,
    monto: document.getElementById('monto').value,
    detalle: sanitizarTexto(document.getElementById('detalle').value),
  }

  const errores = validarMovimiento(movimientoCrudo)
  mostrarErrores(errores)

  if (Object.keys(errores).length > 0) return

  agregarMovimiento({
    id: generarId(),
    tipo: movimientoCrudo.tipo,
    producto: movimientoCrudo.producto,
    cantidad: Number(movimientoCrudo.cantidad),
    monto: Number(movimientoCrudo.monto),
    detalle: movimientoCrudo.detalle,
    fecha: new Date().toLocaleString('es-CL'),
  })

  document.getElementById('form-movimiento').reset()
  mostrarToast('Movimiento registrado')
}

// ---------- Inicialización ----------

document.getElementById('form-movimiento').addEventListener('submit', manejarEnvioFormulario)
render()
