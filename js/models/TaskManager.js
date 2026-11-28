import { ESTADOS } from "../config/constants.js";
import { Task } from "./Task.js";

// Obtener de manera el localStore
function obtenerLocalStorage() {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
}

// Comprobar que los datos leidos tengan forma de tarea
function tareaValida(dato) {
  return (
    dato !== null &&
    typeof dato === "object" &&
    Number.isInteger(dato.id) &&
    typeof dato.nombre === "string" &&
    typeof dato.descripcion === "string" &&
    typeof dato.asignadoA === "string" &&
    typeof dato.fechaDeEntrega === "string" &&
    ESTADOS.includes(dato.estado)
  );
}

export class TaskManager {
  #tasks = [];

  // Busca una tarea por su id y devuelve el objeto interno
  #findTask(taskId) {
    let tareaEncontrada = null;

    for (const task of this.#tasks) {
      if (task.id === taskId) {
        tareaEncontrada = task;
        break;
      }
    }

    return tareaEncontrada;
  }

  // Reemplaza toda la lista con las tareas recibidas del servidor.
  // Las que no tengan forma de tarea se descartan.
  setTasks(tareas) {
    this.#tasks = tareas.filter(tareaValida).map((t) => new Task(t));
  }

  // Devuelve la tarea con ese id (copia plana) o null si no existe.
  findTaskById(taskId) {
    const task = this.#findTask(taskId);
    return task ? task.toJSON() : null;
  }

  // Devuelve todas las tareas (copias planas, para no exponer el array interno).
  getAllTasks() {
    return this.#tasks.map((task) => task.toJSON());
  }

  // Devuelve las tareas que tienen el estado indicado.
  getTasksWithStatus(status) {
    return this.#tasks
      .filter((task) => task.estado === status)
      .map((task) => task.toJSON());
  }

  // Agrega una tarea que el servidor ya creó (ya trae su id).
  addTask(task) {
    if (!tareaValida(task)) {
      throw new Error("La tarea no tiene el formato esperado");
    }

    const nuevaTarea = new Task(task);
    this.#tasks.push(nuevaTarea);

    return nuevaTarea.toJSON();
  }

  // Reemplaza una tarea por la versión que devolvió el servidor.
  replaceTask(task) {
    const indice = this.#tasks.findIndex((t) => t.id === task.id);
    if (indice === -1 || !tareaValida(task)) return false;

    this.#tasks[indice] = new Task(task);
    return true;
  }

  // Elimina una tarea por ID. Devuelve true si existía.
  deleteTask(taskId) {
    const cantidadInicial = this.#tasks.length;
    this.#tasks = this.#tasks.filter((task) => task.id !== taskId);
    return this.#tasks.length < cantidadInicial;
  }

  // Actualiza el estado de una tarea. Devuelve true si se actualizó.
  updateTask(taskId, status) {
    if (!ESTADOS.includes(status)) return false;

    const task = this.#findTask(taskId);
    if (!task) return false;

    task.estado = status;
    return true;
  }

  // Cambia la persona asignada a una tarea.
  assignTask(taskId, assignee) {
    const responsable = String(assignee ?? "").trim();
    if (!responsable) return false;

    const task = this.#findTask(taskId);
    if (!task) return false;

    task.asignadoA = responsable;
    return true;
  }
}
