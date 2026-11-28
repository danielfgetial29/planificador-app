import { ESTADO_COMPLETADA } from "./config/constants.js";
import { TaskManager } from "./models/TaskManager.js";
import {
  createTask,
  deleteTask,
  getTasks,
  updateTask,
} from "./services/api.js";
import { CAMPO_FORMULARIO } from "./services/taskMapper.js";
import {
  validateTaskForm,
  limpiarErrorCampo,
  limpiarValidacion,
  mostrarErrorCampo,
} from "./validation/validateTaskForm.js";
import { CLASE_BTN_COMPLETAR, CLASE_BTN_ELIMINAR } from "./ui/taskCard.js";
import { renderBoard } from "./ui/board.js";
import { showError } from "./ui/notifications.js";

const LIMITE_DESCRIPCION = 300;

// Lee los valores del formulario y arma el objeto de la tarea (sin id:
// el id lo genera la base de datos).
function leerFormulario(form) {
  return {
    nombre: form.elements.titulo.value.trim(),
    descripcion: form.elements.descripcion.value.trim(),
    asignadoA: form.elements.asignadoA.value.trim(),
    fechaDeEntrega: form.elements.fecha.value,
    estado: form.elements.estado.value,
    prioridad: form.elements.prioridad.value,
  };
}

// Se llama desde includes.js cuando los componentes HTML ya están cargados.
export async function iniciarApp() {
  const modalEl = document.getElementById("modalTarea");
  const form = document.getElementById("formTarea");
  const descripcion = document.getElementById("descripcion");
  const contador = document.getElementById("contadorDescripcion");
  const botonGuardar = form.querySelector('[type="submit"]');
  const tablero = document.querySelector(".tablero"); // contiene las 3 listas
  const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
  const taskManager = new TaskManager();

  const tareasEnProceso = new Set(); // ids con una petición en curso
  let guardando = false; // true mientras se envía el formulario

  // ----- Comunicación con el servidor -----

  // Trae las tareas de la base de datos y dibuja el tablero.
  async function cargarTareas() {
    try {
      taskManager.setTasks(await getTasks());
    } catch (error) {
      showError(error.message, {
        autoClose: 0, // se queda hasta que el usuario lo cierre
        accion: { texto: "Reintentar", onClick: cargarTareas },
      });
    }
    renderBoard(taskManager);
  }

  // Muestra el error de una operación. Si la tarea ya no existe en el
  // servidor (404), se vuelve a cargar la lista para quedar sincronizados.
  async function manejarError(error) {
    showError(error.message);
    if (error.status === 404) await cargarTareas();
  }

  // Marca una tarea como completada (PUT) y, si el servidor lo confirma,
  // actualiza la pantalla.
  async function completarTarea(taskId) {
    const tarea = taskManager.findTaskById(taskId);
    if (!tarea || tareasEnProceso.has(taskId)) return;

    tareasEnProceso.add(taskId);
    try {
      const actualizada = await updateTask(taskId, {
        ...tarea,
        estado: ESTADO_COMPLETADA,
      });
      taskManager.replaceTask(actualizada);
      renderBoard(taskManager);
    } catch (error) {
      await manejarError(error);
    } finally {
      tareasEnProceso.delete(taskId);
    }
  }

  // Elimina una tarea (DELETE) y, si el servidor lo confirma, actualiza la pantalla.
  async function eliminarTarea(taskId) {
    if (tareasEnProceso.has(taskId)) return;

    tareasEnProceso.add(taskId);
    try {
      await deleteTask(taskId);
      taskManager.deleteTask(taskId);
      renderBoard(taskManager);
    } catch (error) {
      await manejarError(error);
    } finally {
      tareasEnProceso.delete(taskId);
    }
  }

  // ----- Un único listener para todos los botones de las tarjetas -----
  // (delegación de eventos: funciona también con tarjetas creadas después)
  tablero.addEventListener("click", (event) => {
    // closest() sube por el DOM desde el elemento clicado hasta el botón.
    const botonCompletar = event.target.closest(`.${CLASE_BTN_COMPLETAR}`);
    const botonEliminar = event.target.closest(`.${CLASE_BTN_ELIMINAR}`);
    const boton = botonCompletar ?? botonEliminar;

    if (!boton) return; // Se hizo clic en otra cosa

    // Recorrido del DOM: del botón a la tarjeta que tiene data-task-id.
    const tarjeta = boton.closest("[data-task-id]");
    // El atributo de datos es un String: se convierte a Number.
    const taskId = Number(tarjeta.dataset.taskId);

    if (botonCompletar) {
      completarTarea(taskId);
    } else {
      eliminarTarea(taskId);
    }
  });

  // ----- Formulario -----

  // Contador de caracteres de la descripción.
  descripcion.addEventListener("input", () => {
    contador.textContent = `${descripcion.value.length} / ${LIMITE_DESCRIPCION}`;
  });

  // Quita el error de un campo en cuanto el usuario lo corrige.
  form.addEventListener("input", (e) => limpiarErrorCampo(e.target));

  // Al abrir: limpiar formulario y preseleccionar el estado de la columna
  // desde donde se pulsó "+ Añadir tarea".
  modalEl.addEventListener("show.bs.modal", (e) => {
    form.reset();
    limpiarValidacion(form);
    contador.textContent = `0 / ${LIMITE_DESCRIPCION}`;
    form.elements.estado.value = e.relatedTarget?.dataset.estado || "pendiente";
  });

  modalEl.addEventListener("shown.bs.modal", () =>
    form.elements.titulo.focus(),
  );

  // Si el servidor rechaza el formulario (400), muestra cada mensaje bajo su campo.
  // Devuelve true si pudo mostrar al menos uno.
  function mostrarErroresDelServidor(error) {
    let primerCampo = null;

    Object.entries(error.fieldErrors).forEach(([campoApi, mensaje]) => {
      const nombreCampo = CAMPO_FORMULARIO[campoApi];
      const campo =
        nombreCampo && mostrarErrorCampo(form, nombreCampo, mensaje);
      primerCampo ??= campo;
    });

    primerCampo?.focus();
    return Boolean(primerCampo);
  }

  // Guardar: validar -> POST al servidor -> si responde bien, agregar y dibujar.
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    if (guardando || !validateTaskForm(form)) return;

    guardando = true;
    botonGuardar.disabled = true;

    try {
      const creada = await createTask(leerFormulario(form));
      taskManager.addTask(creada);
      renderBoard(taskManager);
      modal.hide();
    } catch (error) {
      // El modal sigue abierto para que el usuario pueda corregir y reintentar.
      if (!mostrarErroresDelServidor(error)) showError(error.message);
    } finally {
      guardando = false;
      botonGuardar.disabled = false;
    }
  });

  // Al cargar la página: traer las tareas desde la base de datos.
  await cargarTareas();
}
