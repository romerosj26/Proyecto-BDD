
import { solicitarAPI } from "../shared/api.js";

/**
 * @param {string} correo
 * @param {string} contrasena
 * @returns {Promise<Object>} Respuesta HTTP y datos del usuario.
 */
export async function iniciarSesion(correo, contrasena) {
    return await solicitarAPI("/api/auth/login",
        {
            method: "POST",
            datos: {
                correo,
                contrasena
            }
        }
    );
}