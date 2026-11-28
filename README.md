# Gestor de Tareas (Tablero Kanban)

Una aplicación web sencilla e intuitiva diseñada para ayudarte a organizar tus actividades diarias de forma visual. Funciona como un tablero interactivo donde puedes crear tareas, hacerles seguimiento según su estado y mantener todo guardado automáticamente en tu navegador.

## ¿Qué puedes hacer con esta aplicación?

* **Crear tareas fácilmente:** Añade nuevas actividades indicando un título, descripción, persona responsable, fecha de entrega, prioridad y estado inicial.
* **Organización visual por columnas:** Visualiza tus pendientes divididos por etapas (por ejemplo: *Pendiente*, *En progreso* y *Completada*) junto con un contador automático de cuántas tareas tienes en cada columna y en total.
* **Completar o eliminar con un clic:** Marca tus tareas como terminadas para moverlas de estado o elimínalas cuando ya no las necesites.
* **Validación inteligente:** El formulario te avisa de forma clara y amigable si falta algún dato importante o si un texto es muy corto antes de guardar.
* **Guardado automático:** Tus tareas se almacenan localmente en tu navegador para que no pierdas tu progreso al cerrar o recargar la página.

## ¿Cómo usarla?

1. **Abre el proyecto** en tu navegador (usando un servidor local como *Live Server*).
2. **Añade una tarea:** Haz clic en el botón **"+ Añadir tarea"** en la columna donde quieras crearla.
3. **Completa los datos:** Rellena el formulario que aparece en pantalla y presiona guardar. Tu nueva tarjeta aparecerá al instante en el tablero.
4. **Gestiona tu avance:** Usa los botones de cada tarjeta para marcarla como completada o eliminarla cuando lo desees.

## Detalles técnicos (resumen)

Para quienes deseen explorar o modificar el código, la aplicación está construida sin frameworks pesados, utilizando estándares web modernos y una estructura organizada por responsabilidades:

* **Tecnologías:** HTML5, CSS3 (Bootstrap) y JavaScript moderno (ES Modules).
* **Almacenamiento:** Persistencia de datos en el navegador mediante `localStorage`.
* **Estructura de carpetas:**
  * `components/` — Partes reutilizables de la interfaz (barra de navegación, pie de página y ventana emergente del formulario).
  * `models/` — Lógica principal para administrar, guardar y cargar las tareas (`TaskManager.js`).
  * `ui/` — Construcción visual de las tarjetas y actualización del tablero (`board.js`, `taskCard.js`).
  * `validation/` — Reglas de comprobación del formulario (`validateTaskForm.js`).
  * `config/` — Valores y configuraciones generales (`constants.js`).
  * `app.js` e `includes.js` — Archivos encargados de cargar la interfaz y conectar las acciones del usuario.

> **Nota para ejecutarlo:** Como la aplicación carga partes de su interfaz de forma dinámica, es necesario abrirla a través de un servidor local (por ejemplo, la extensión *Live Server* en Visual Studio Code) y no haciendo doble clic directamente sobre el archivo `index.html`.