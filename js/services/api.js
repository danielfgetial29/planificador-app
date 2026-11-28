import { API_URL } from "../config/constants.js";
import { aTareaApi, deTareaApi } from "./taskMapper.js";

export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = {} } = {}) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors;
  }
}

// Traducir mensaje httpp
function mensajePorEstado(status) {
  if (status === 400) return "Los datos enviados no son válidos.";
  if (status === 404) return "La tarea ya no existe en el servidor.";
  if (status >= 500)
    return "El servidor tuvo un error. Inténtalo de nuevo en un momento.";
  return `El servidor respondió con un error (${status}).`;
}

// Único lugar donde se llama a fetch. Se encarga de:
//   - enviar/recibir JSON,
//   - revisar response.ok,
//   - convertir cualquier fallo en un ApiError con un mensaje claro.
async function request(ruta = "", { method = "GET", body } = {}) {
  const opciones = { method };

  if (body !== undefined) {
    opciones.headers = { "Content-Type": "application/json" };
    opciones.body = JSON.stringify(body);
  }

  let respuesta;
  try {
    respuesta = await fetch(`${API_URL}${ruta}`, opciones);
  } catch {
    // fetch solo rechaza si no hubo respuesta (servidor apagado, red caída, CORS).
    throw new ApiError(
      "No se pudo conectar con el servidor. Verifica que el backend esté encendido.",
    );
  }

  // 204 No Content (DELETE): no hay cuerpo que leer.
  if (respuesta.status === 204) return null;

  let datos = null;
  try {
    datos = await respuesta.json();
  } catch {
    // La respuesta no traía JSON.
  }

  if (!respuesta.ok) {
    throw new ApiError(datos?.message ?? mensajePorEstado(respuesta.status), {
      status: respuesta.status,
      fieldErrors: datos?.errors ?? {},
    });
  }

  return datos;
}

// GET /api/tasks
export async function getTasks() {
  const tareas = await request();
  return tareas.map(deTareaApi);
}

// POST /api/tasks
export async function createTask(tarea) {
  return deTareaApi(
    await request("", { method: "POST", body: aTareaApi(tarea) }),
  );
}

// PUT /api/tasks/{id}
export async function updateTask(taskId, tarea) {
  return deTareaApi(
    await request(`/${taskId}`, { method: "PUT", body: aTareaApi(tarea) }),
  );
}

// DELETE /api/tasks/{id}
export async function deleteTask(taskId) {
  await request(`/${taskId}`, { method: "DELETE" });
}
