
(function () {
    const datosCompartidos = {};

    /**
     * @param {string} nombre - Nombre de la operación.
     * @param {Function} operacion - Función que se compartirá.
     */
    function registrar(nombre, operacion) {

        if (
            typeof nombre !== "string" ||
            nombre.trim() === ""
        ) {
            throw new TypeError(
                "El nombre de la operación debe ser una cadena válida."
            );
        }

        if (nombre === "registrar") {
            throw new Error(
                'El nombre "registrar" está reservado.'
            );
        }

        if (typeof operacion !== "function") {
            throw new TypeError(
                `La operación "${nombre}" debe ser una función.`
            );
        }

        if (
            Object.prototype.hasOwnProperty.call(
                datosCompartidos,
                nombre
            )
        ) {
            throw new Error(
                `La operación "${nombre}" ya fue registrada.`
            );
        }

        datosCompartidos[nombre] = operacion;
    }
    datosCompartidos.registrar = registrar;

    window.AutomeriDatos = datosCompartidos;
})();
