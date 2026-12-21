const categorias = {
  todas: 'Todas', nocturna: 'Nocturna', personajes: 'Personajes y expresiones', logos: 'Logos', escenarios: 'Escenarios y edificios',
  objetos: 'Armas y objetos', interfaces: 'Interfaces', fotogramas: 'Fotogramas y cinemáticas',
  enemigos: 'Enemigos', autos: 'Autos', carteles: 'Carteles', referencias: 'Referencias'
}
const $ = selector => document.querySelector(selector)
const visor = $('dialog')
const obra = $('#obra')
const lienzo = $('#lienzo')
let lista, indice, escala

function filtrar(clave) {
  for (const boton of $('nav').children)
    boton.setAttribute('aria-pressed', boton.value === clave)
  lista = catalogo.filter(item => clave === 'nocturna'
    ? item.original.startsWith('arte/nocturna/')
    : clave === 'todas' || item.categoria === clave)
  $('#total').textContent = lista.length === 1 ? '1 imagen' : lista.length + ' imágenes'
  $('#vacio').hidden = lista.length > 0
  $('#vacio h2').textContent = catalogo.length ? 'Categoría vacía' : 'El archivo está vacío'
  $('#vacio p').textContent = catalogo.length ? 'Elegí otra categoría para ver más imágenes.' : 'Las primeras imágenes de Nocturna aparecerán acá.'
  $('#grilla').replaceChildren(...lista.map((item, i) => {
    const boton = document.createElement('button')
    const imagen = new Image()
    imagen.loading = 'lazy'
    imagen.alt = ''
    imagen.onerror = () => {
      imagen.onerror = null
      imagen.alt = 'Vista previa no disponible'
      if (item.miniatura) imagen.src = item.original
    }
    imagen.src = item.miniatura || item.original
    const nombre = document.createElement('span')
    nombre.textContent = item.titulo
    boton.append(imagen, nombre)
    boton.onclick = () => mostrar(i)
    return boton
  }))
}

function zoom(valor) {
  escala = valor
  obra.style.width = obra.style.height = valor * 100 + '%'
  $('#ajuste').textContent = valor * 100 + '%'
  $('#menos').disabled = valor <= 1
  $('#mas').disabled = valor >= 4
  lienzo.scrollTo((lienzo.scrollWidth - lienzo.clientWidth)/2, (lienzo.scrollHeight - lienzo.clientHeight)/2)
}

function mostrar(i) {
  indice = (i + lista.length) % lista.length
  const item = lista[indice]
  $('#titulo').textContent = item.titulo
  $('dialog a').href = item.original
  $('#prev').disabled = $('#sig').disabled = lista.length === 1
  $('#lienzo span').hidden = true
  obra.style.display = 'block'
  obra.alt = item.titulo
  obra.src = item.original
  if (!visor.open) visor.showModal()
  zoom(1)
}

obra.onerror = () => {
  obra.style.display = 'none'
  $('#lienzo span').hidden = false
}
$('#cerrar').onclick = () => visor.close()
$('#mas').onclick = () => zoom(escala + .5)
$('#menos').onclick = () => zoom(escala - .5)
$('#ajuste').onclick = () => zoom(1)
$('#prev').onclick = () => mostrar(indice - 1)
$('#sig').onclick = () => mostrar(indice + 1)
visor.onkeydown = e => {
  if (escala !== 1) return
  if (e.key === 'ArrowRight') $('#sig').click()
  if (e.key === 'ArrowLeft') $('#prev').click()
}

for (const [clave, nombre] of Object.entries(categorias)) {
  const boton = document.createElement('button')
  boton.value = clave
  boton.textContent = nombre
  boton.onclick = () => { location.hash = clave }
  $('nav').append(boton)
}
function mostrarCategoria() {
  if (visor.open) visor.close()
  const clave = location.hash === '#autos-v2' ? 'autos' : location.hash.slice(1)
  filtrar(Object.hasOwn(categorias, clave) ? clave : 'todas')
}
window.addEventListener('hashchange', mostrarCategoria)
mostrarCategoria()
