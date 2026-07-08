# Barra Caja — Ingresos y Egresos

Sistema de control de caja para una barra de tragos: registra ingresos (ventas) y egresos (compras/gastos) por producto, con saldo calculado en tiempo real.

Proyecto académico — Evaluación Sumativa N°2, Desarrollo Front End, INACAP Maipú.

**JavaScript vanilla — sin frameworks, sin build, sin servidor.** Abre `index.html` directo con doble clic y funciona.

## Funcionalidades

- Formulario con validación: tipo (`select`: ingreso/egreso), producto (`select`: cerveza, whisky, ron, piscola, vino, agua, energética, cigarros, gin), cantidad y monto (números), detalle (texto con regex).
- Validación con expresiones regulares y sanitización antes de guardar los datos.
- Movimientos gestionados como arreglo de objetos: agregar y eliminar.
- Resumen de caja en vivo: total de ingresos, egresos y saldo.
- Prevención de XSS: todo el contenido dinámico se inserta con `textContent`/`createElement`, nunca con `innerHTML` sobre datos del usuario.

## Cómo abrir el proyecto

Solo haz doble clic en `index.html`. No necesita `npm install`, `npm run dev`, ni ningún servidor.

## Estructura del proyecto

```
index.html   # Estructura de la página
style.css    # Estilos (paleta concreto/rojo/blanco)
script.js    # Validaciones, estado y manipulación del DOM
```

## Uso de IA

Ver [`USO_IA.md`](./USO_IA.md) para el detalle de prompts usados y mejoras aplicadas con apoyo de IA.
