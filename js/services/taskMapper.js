// Para traducir los estados del backend para que el resto
//  de la app no necesite saber como se llaman los campos

const ESTADO_A_API = {
  pendiente: "PENDIENTE",
  progreso: "EN_PROGRESO",
  completada: "COMPLETADA",
};

const PRIORIDAD_A_API = {
  baja: "BAJA",
  media: "MEDIA",
  alta: "ALTA",
};

// Funcion para invertir sus claves
const invertir = (objeto) =>
  Object.fromEntries(Object.entries(objeto).map(([k, v]) => [v, k]));

const ESTADO_DESDE_API = invertir(ESTADO_A_API);
const PRIORIDAD_DESDE_API = invertir(PRIORIDAD_A_API);

// Para mostrar los errores de validación del servidor bajo el input correcto.
export const CAMPO_FORMULARIO = {
  name: "titulo",
  description: "descripcion",
  assignedTo: "asignadoA",
  dueDate: "fecha",
  status: "estado",
};

function normalizarFecha(fecha) {
  if (Array.isArray(fecha)) {
    const [anio, mes, dia] = fecha;
    return [
      anio,
      String(mes).padStart(2, "0"),
      String(dia).padStart(2, "0"),
    ].join("-");
  }
  return fecha;
}

// Cuerpo JSON que espera la API
export function aTareaApi(tarea) {
  return {
    name: tarea.nombre,
    description: tarea.descripcion,
    assignedTo: tarea.asignadoA,
    dueDate: tarea.fechaDeEntrega,
    status: ESTADO_A_API[tarea.estado],
    priority: PRIORIDAD_A_API[tarea.prioridad],
  };
}

// Lo que devuelve la API
export function deTareaApi(tareaApi) {
  return {
    id: tareaApi.id,
    nombre: tareaApi.name,
    descripcion: tareaApi.description,
    asignadoA: tareaApi.assignedTo,
    fechaDeEntrega: normalizarFecha(tareaApi.dueDate),
    estado: ESTADO_DESDE_API[tareaApi.status],
    prioridad: PRIORIDAD_DESDE_API[tareaApi.priority] ?? "media",
  };
}
