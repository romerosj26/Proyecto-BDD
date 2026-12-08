
/**
 * Comprueba que un correo tenga una estructura básica válida.
 * @param {string} correo
 * @returns {boolean}
 */
export function validarCorreo(correo) {
    const expresion = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return expresion.test(correo);
}
