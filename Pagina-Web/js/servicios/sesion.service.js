
import { cerrarSesion } from "../shared/api.js";

/**
 * Comprueba si existe una sesión almacenada.
 */
export function existeSesion() {
    const token = sessionStorage.getItem("access_token");
    const usuario = sessionStorage.getItem("usuario");

    return Boolean(token && usuario);
}

/**
 * Recupera los datos del usuario autenticado.
 */
export function obtenerUsuarioSesion() {
    const usuario = sessionStorage.getItem("usuario");

    if (!usuario) {
        return null;
    }

    try {
        return JSON.parse(usuario);
    } catch {
        cerrarSesion();
        return null;
    }
}

/**
 * Finaliza la sesión actual.
 */
export function finalizarSesion() {
    cerrarSesion();
}
