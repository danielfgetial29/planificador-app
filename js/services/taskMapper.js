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
