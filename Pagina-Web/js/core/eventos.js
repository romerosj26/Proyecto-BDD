
import { finalizarSesion } from "../servicios/sesion.service.js";

export function inicializarEventos() {

    const contenedorDashboard = document.querySelector(
        ".contenedor-dashboard"
    );

    const btnMenu = document.getElementById("btn-menu");

    const btnCerrarSesion = document.querySelector(
        ".btn-cerrar-sesion"
    );

    if (!contenedorDashboard || !btnMenu) {
        console.warn(
            "No se pudo inicializar el menú lateral: faltan elementos del dashboard."
        );

        return;
    }

    // Contraer o expandir el menú lateral.
    btnMenu.addEventListener("click", () => {
        contenedorDashboard.classList.toggle(
            "sidebar-contraida"
        );
    });

    // Cerrar sesión.
    if (btnCerrarSesion) {
        btnCerrarSesion.addEventListener("click", () => {
            finalizarSesion();
        });
    }
}
