# Uso de IA — Sistema de ingresos y egresos de barra

## Contexto del prompt

Este proyecto retoma la base de la clase (`npm create vite@latest` + React), y adapta el prompt original de OpenCode a un nuevo dominio. Luego se migró de React/Vite a **JavaScript vanilla** porque la entrega requiere que `index.html` funcione abriéndolo directo desde la carpeta (doble clic), sin servidor de desarrollo — algo que un proyecto Vite/React no puede hacer, ya que sus módulos ES quedan bloqueados por CORS al abrirse con `file://` en el navegador.

**Prompt original de clase (OpenCode):**
> "refactoriza la app reactjs de este directorio para desarrollar una app que permita gestionar ideas de negocio, además debe tener indicadores económicos obtenidos desde una api pública"

**Contextualización para este proyecto (con Claude):**
Se adaptó ese mismo enfoque (formulario → arreglo de objetos → DOM dinámico) a un sistema de control de caja para una barra de tragos, y luego se migró la implementación de React a vanilla JS manteniendo la misma lógica de validación y el mismo diseño visual.

## Mejoras aplicadas con apoyo de IA

1. **Prevención de XSS:** todo el contenido dinámico (producto, detalle, tipo de movimiento) se inserta con `textContent` usando `createElement`, nunca con `innerHTML` sobre datos ingresados por el usuario.
2. **Sanitización adicional:** `sanitizarTexto()` en `script.js` hace `trim()` y elimina `<` `>` antes de guardar el detalle en el estado, como capa extra sobre el uso de `textContent`.
3. **Validación con regex:** expresiones regulares para el campo `detalle` (`/^[A-Za-zÀ-ÿ0-9\s.,#-]{2,60}$/`) y para el formato de `monto` (`/^\d+(\.\d{1,2})?$/`).
4. **Funciones puras y reutilizables:** validaciones separadas por campo (`validarTipo`, `validarProducto`, `validarCantidad`, `validarMonto`, `validarDetalle`) y `calcularResumen()` como función pura que no depende de estado global, solo del arreglo que recibe.
5. **Migración React → Vanilla:** se le pidió a la IA reescribir los componentes de React (`MovimientoForm`, `MovimientoList`, `ResumenCaja`) como funciones de manipulación directa del DOM (`createElement`, `appendChild`, `addEventListener`), manteniendo la misma estructura de datos y validaciones.

## Herramientas usadas

- **OpenCode** — scaffolding inicial del proyecto en clase.
- **Claude** (Anthropic) — desarrollo de componentes, validaciones, seguridad, diseño visual, migración a vanilla JS y documentación.
