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

function mensajePorEstado(status) {
  if (status === 400) return "Los datos enviados no son válidos.";
  if (status === 404) return "La tarea ya no existe en el servidor.";
  if (status >= 500)
    return "El servidor tuvo un error. Inténtalo de nuevo en un momento.";
  return `El servidor respondió con un error (${status}).`;
}
