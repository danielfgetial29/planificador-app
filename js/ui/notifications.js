import { crearElemento } from "../utils/dom.js";

// Muestra avisos
function obtenerContenedor() {
  let contenedor = document.getElementById("notificaciones");

  if (!contenedor) {
    contenedor = crearElemento("div", "position-fixed top-0 end-0 p-3");
    contenedor.id = "notificaciones";
    // Por encima del modal de Bootstrap (z-index 1055).
    contenedor.style.zIndex = "2000";
    contenedor.style.width = "min(420px, 100%)";
    document.body.append(contenedor);
  }

  return contenedor;
}

// mensaje   -> texto a mostrar
// tipo      -> "danger", "success", "warning"... (colores de Bootstrap)
// autoClose -> milisegundos hasta que desaparece (0 = se queda hasta cerrarlo)
// accion    -> botón opcional: { texto: "Reintentar", onClick: () => ... }
export function showNotification(
  mensaje,
  tipo = "danger",
  { autoClose = 6000, accion } = {},
) {
  const contenedor = obtenerContenedor();

  // Evita apilar el mismo mensaje varias veces.
  contenedor
    .querySelectorAll("[data-mensaje]")
    .forEach((alerta) => alerta.dataset.mensaje === mensaje && alerta.remove());

  const alerta = crearElemento(
    "div",
    `alert alert-${tipo} alert-dismissible shadow mb-2`,
  );
  alerta.setAttribute("role", "alert");
  alerta.dataset.mensaje = mensaje;
  alerta.append(crearElemento("span", "", mensaje));

  if (accion) {
    const botonAccion = crearElemento(
      "button",
      `btn btn-sm btn-outline-${tipo} ms-2`,
      accion.texto,
    );
    botonAccion.type = "button";
    botonAccion.addEventListener("click", () => {
      alerta.remove();
      accion.onClick();
    });
    alerta.append(botonAccion);
  }

  const botonCerrar = crearElemento("button", "btn-close");
  botonCerrar.type = "button";
  botonCerrar.setAttribute("aria-label", "Cerrar");
  botonCerrar.addEventListener("click", () => alerta.remove());
  alerta.append(botonCerrar);

  contenedor.append(alerta);

  if (autoClose > 0) {
    setTimeout(() => alerta.remove(), autoClose);
  }

  return alerta;
}

export const showError = (mensaje, opciones) =>
  showNotification(mensaje, "danger", opciones);
