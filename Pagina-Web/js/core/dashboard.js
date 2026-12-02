
import { inicializarEventos } from "./eventos.js";

import {
    inicializarNavegacionModulos,
    mostrarModulo,
    obtenerModuloInicial
} from "./navegacion.js";

import { cargarModulos } from "./cargar-modulos.js";

import {
    existeSesion,
    obtenerUsuarioSesion,
    finalizarSesion
} from "../servicios/sesion.service.js";


async function inicializarDashboard() {
    try {

        // 1. Comprobar que exista una sesión.
        if (!existeSesion()) {
            finalizarSesion();
            return;
        }

        // 2. Recuperar los datos del usuario.
        const usuario = obtenerUsuarioSesion();

        if (!usuario) {
            finalizarSesion();
            return;
        }

        // 3. Mostrar los datos reales del usuario.
        const nombreUsuario = document.querySelector( ".nombre-usuario");

        const rolUsuario = document.querySelector(
            ".rol-usuario"
        );

        if (nombreUsuario) {
            nombreUsuario.textContent = usuario.nombre;
        }

        if (rolUsuario) {
            rolUsuario.textContent = usuario.rol;
        }

        // 4. Identificar los permisos del usuario.
        const esAdministrador =
            String(usuario.rol ?? "").trim().toLowerCase() === "administrador";

        // 5. Controlar la visibilidad de la opción Empleados.
        const opcionEmpleados = document.querySelector(
            '[data-modulo="empleados"]'
        );

        if (opcionEmpleados) {
            opcionEmpleados.style.display = esAdministrador ? "" : "none";
        }

        // 6. Inicializar el dashboard.
        inicializarEventos();
        inicializarNavegacionModulos();

        await cargarModulos(esAdministrador);

        mostrarModulo(obtenerModuloInicial());
    } catch (error) {

        console.error(
            "Error al iniciar CONCESIONARIA IPN:",
            error
        );

    }
}


if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded",  inicializarDashboard);
} else {
    inicializarDashboard();
}
