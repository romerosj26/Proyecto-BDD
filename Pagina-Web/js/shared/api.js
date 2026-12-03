
const API_URL = "http://127.0.0.1:8000";

/**
 * Elimina los datos de sesión y devuelve al usuario al login.
 */
export function cerrarSesion() {
    sessionStorage.removeItem("access_token");
    sessionStorage.removeItem("usuario");
    sessionStorage.removeItem("modulo_actual");

    window.location.replace("../views/login.html");
}

/**
 * Envía peticiones HTTP al backend.
 * Adjunta automáticamente el JWT cuando existe.
 */
export async function solicitarAPI(
    ruta,
    {
        method = "GET",
        datos = null,
        headers = {}
    } = {}
) {
    const token = sessionStorage.getItem("access_token");

    const encabezados = {
        ...headers,
        ...(datos !== null ? {
            "Content-Type": "application/json"
        } : {}),
        ...(token ? {
            "Authorization": `Bearer ${token}`
        } : {})
    };

    const respuesta = await fetch(`${API_URL}${ruta}`, {
        method,
        headers: encabezados,
        ...(datos !== null ? {
            body: JSON.stringify(datos)
        } : {})
    });

    // La sesión ya no es válida.
    if (respuesta.status === 401 && token) {
        cerrarSesion();
        throw new Error("La sesión expiró o dejó de ser válida.");
    }

    // Procesar la respuesta.
    const contenido = await respuesta.text();

    let resultado = {};

    if (contenido) {
        try {
            resultado = JSON.parse(contenido);
        } catch {
            resultado = {
                detail: contenido
            };
        }
    }

    return {
        respuesta,
        datos: resultado
    };
}
