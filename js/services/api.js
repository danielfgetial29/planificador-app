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
